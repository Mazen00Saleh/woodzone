-- Project photos and videos move from Cloudflare R2 to Supabase Storage. Reopens the project-media bucket:
-- anyone can view a file by its address; only admins can list, add or delete files.
-- Files are never overwritten (a replacement gets a new name), so there is no update policy.

update storage.buckets
set public = true,
    file_size_limit = 52428800, -- 50 MB, the most the Free plan allows per file
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4']
where id = 'project-media';

create policy "Admins can read project media objects"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'project-media' and (select public.is_admin()));

create policy "Admins can upload project media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'project-media'
    and name ~ '^projects/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp|avif|mp4)$'
    and (select public.is_admin())
  );

create policy "Admins can delete project media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'project-media' and (select public.is_admin()));
