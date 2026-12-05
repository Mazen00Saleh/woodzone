-- Follow-up to 20261205000000_init.sql, addressing Supabase advisor findings.

-- 1. is_admin(): move the privileged (security definer) check into a schema the API does not expose.
--    public.is_admin() keeps its name and signature, so existing policies and the app still use it,
--    but it now runs with the caller's rights and simply asks private.is_admin().
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select private.is_admin();
$$;

-- 2. Supabase's own "enable RLS automatically" event-trigger function is exposed as an RPC.
--    Event-trigger functions cannot be called directly anyway; remove API access to silence the advisor.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- 3. Index covering the composite cover-image foreign key (used when media is deleted).
create index projects_cover_media_idx on public.projects (cover_media_id, id);

-- 4. Column default for qr_token so inserts need not supply it (the trigger still always overwrites it).
alter table public.projects
  alter column qr_token set default translate(encode(extensions.gen_random_bytes(9), 'base64'), '+/', '-_');
