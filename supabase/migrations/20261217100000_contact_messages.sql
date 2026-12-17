-- Contact form enquiries.
--
-- Security model
--   * Visitors can NOT insert into the table directly. Even though anyone holds the publishable key, the only
--     way to add a row is the submit function below, and it needs a private shared secret that only our server
--     knows (stored here as a SHA-256 hash, never in this file). So every spam check in the server route is
--     impossible to bypass by calling the database API directly.
--   * Only admins can read, update or delete enquiries (Row Level Security + is_admin()).
--   * The function also enforces a per-visitor rate limit, using a salted hash of the IP address (the address
--     itself is never stored).

create table if not exists private.contact_config (
  id          integer primary key default 1 check (id = 1),
  secret_hash text not null
);
alter table private.contact_config enable row level security;
revoke all on private.contact_config from public, anon, authenticated;

create table public.contact_messages (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  name          text not null check (char_length(btrim(name)) between 1 and 100),
  email         text not null check (char_length(email) between 3 and 254),
  phone         text check (char_length(phone) <= 40),
  service       text check (char_length(service) <= 120),
  reason        text not null check (reason in ('project', 'offering', 'other')),
  message       text not null check (char_length(btrim(message)) between 1 and 4000),
  -- new: waiting in the inbox · handled: dealt with · filtered: looked like a sales pitch or spam
  status        text not null default 'new' check (status in ('new', 'handled', 'filtered')),
  spam_score    integer not null default 0,
  spam_reasons  text[] not null default '{}',
  ip_hash       text,
  notified_at   timestamptz,
  notify_error  text
);

create index contact_messages_status_created_idx on public.contact_messages (status, created_at desc);
create index contact_messages_ip_created_idx on public.contact_messages (ip_hash, created_at desc);

alter table public.contact_messages enable row level security;

create policy "Admins can read enquiries"
  on public.contact_messages for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can update enquiries"
  on public.contact_messages for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete enquiries"
  on public.contact_messages for delete to authenticated
  using ((select public.is_admin()));

-- No insert policy and no insert grant: rows are added only through submit_contact_message().
revoke all on public.contact_messages from public, anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

-- ---------------------------------------------------------------------------
-- Submit function: called by our server with the shared secret.
-- ---------------------------------------------------------------------------
create function public.submit_contact_message(
  p_secret       text,
  p_name         text,
  p_email        text,
  p_phone        text,
  p_service      text,
  p_reason       text,
  p_message      text,
  p_status       text,
  p_spam_score   integer,
  p_spam_reasons text[],
  p_ip_hash      text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if p_secret is null
     or not exists (
       select 1 from private.contact_config c
       where c.secret_hash = encode(extensions.digest(p_secret, 'sha256'), 'hex')
     ) then
    raise exception 'not authorised' using errcode = '42501';
  end if;

  if p_status not in ('new', 'filtered') then
    raise exception 'invalid status' using errcode = '22023';
  end if;

  -- Per-visitor limits (salted IP hash): 3 per hour, 8 per day.
  if p_ip_hash is not null then
    if (select count(*) from public.contact_messages
         where ip_hash = p_ip_hash and created_at > now() - interval '1 hour') >= 3
       or (select count(*) from public.contact_messages
            where ip_hash = p_ip_hash and created_at > now() - interval '1 day') >= 8 then
      raise exception 'rate_limited' using errcode = 'P0001';
    end if;
  end if;

  insert into public.contact_messages
    (name, email, phone, service, reason, message, status, spam_score, spam_reasons, ip_hash)
  values
    (btrim(p_name), btrim(p_email), nullif(btrim(p_phone), ''), nullif(btrim(p_service), ''), p_reason,
     btrim(p_message), p_status, coalesce(p_spam_score, 0), coalesce(p_spam_reasons, '{}'), p_ip_hash)
  returning id into new_id;

  return new_id;
end;
$$;

-- Records whether the notification email went out (also secret-protected).
create function public.mark_contact_notified(p_secret text, p_id uuid, p_error text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_secret is null
     or not exists (
       select 1 from private.contact_config c
       where c.secret_hash = encode(extensions.digest(p_secret, 'sha256'), 'hex')
     ) then
    raise exception 'not authorised' using errcode = '42501';
  end if;

  update public.contact_messages
     set notified_at = case when p_error is null then now() else null end,
         notify_error = left(p_error, 300)
   where id = p_id;
end;
$$;

revoke execute on function public.submit_contact_message(text, text, text, text, text, text, text, text, integer, text[], text) from public;
revoke execute on function public.mark_contact_notified(text, uuid, text) from public;
-- The server calls these with the publishable key (role anon); the secret is what authorises them.
grant execute on function public.submit_contact_message(text, text, text, text, text, text, text, text, integer, text[], text) to anon, authenticated;
grant execute on function public.mark_contact_notified(text, uuid, text) to anon, authenticated;
