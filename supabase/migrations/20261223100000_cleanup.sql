-- Least-privilege clean-up. Nothing here changes what the site or the dashboard can do.

-- 1. projects and project_media still carried default table privileges the API never needs. TRUNCATE matters most:
--    it ignores Row Level Security. Start from nothing and grant back exactly what is used.
revoke all on public.projects, public.project_media from public, anon, authenticated;
grant select on public.projects, public.project_media to anon, authenticated;
grant insert, update, delete on public.projects, public.project_media to authenticated;

-- 2. Leftovers from the email notifications that were dropped: enquiries are only read in the dashboard.
drop function if exists public.mark_contact_notified(text, uuid, text);
alter table public.contact_messages
  drop column if exists notified_at,
  drop column if exists notify_error;

-- 3. Photos and videos live in Cloudflare R2, so the old Supabase bucket is unused. Close it: no public reads, no
--    uploads. (Supabase blocks deleting buckets from SQL; the empty bucket can be deleted in Dashboard → Storage.)
drop policy if exists "Admins can read project media objects" on storage.objects;
drop policy if exists "Admins can upload project media" on storage.objects;
drop policy if exists "Admins can update project media objects" on storage.objects;
drop policy if exists "Admins can delete project media" on storage.objects;
update storage.buckets set public = false where id = 'project-media';
