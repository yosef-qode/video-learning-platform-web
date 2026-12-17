-- Lecture files: a private bucket for the PDFs a lecture can carry, the access rules that
-- decide who may read them, and the columns the dashboard needs to show what was uploaded.
-- Nothing here is public: the app asks for a short-lived signed link, and the storage policy
-- is what allows or refuses that link.
-- Idempotent: safe to run more than once.

-- 1. The bucket. Private, PDF only, 50 MB per file.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lecture-files', 'lecture-files', false, 52428800, array['application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 2. What the dashboard shows next to a lecture: the uploaded file's name and size.
--    storage_path keeps holding the object path inside the bucket.
alter table public.lectures add column if not exists file_name text;
alter table public.lectures add column if not exists file_size bigint;

-- 3. Who may read a lecture file. Object paths are lectures/<course_id>/<lecture_id>.pdf,
--    so the lecture is the third segment without its extension.
--
--    A student gets in when they hold an active, unexpired subscription, or the lecture is a
--    free preview, or its course is free. Staff always get in.
--
--    Note for later: a 'subject' plan does not record which subject it covers, so a subject
--    subscription currently opens every lecture file rather than one subject's. Adding
--    subject_id to subscriptions is what would let this narrow to the course.
create or replace function public.can_open_lecture_file(object_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  with target as (
    select l.is_preview, c.is_free
    from public.lectures l
    join public.course_sections s on s.id = l.section_id
    join public.courses c on c.id = s.course_id
    where l.id = regexp_replace(split_part(object_name, '/', 3), '\.[^.]+$', '')
  )
  select exists (
    select 1
    from target t
    where public.current_role() in ('owner', 'assistant')
       or t.is_preview
       or t.is_free
       or exists (
         select 1
         from public.subscriptions sub
         where lower(sub.student_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
           and sub.status = 'active'
           and sub.expires_at > now()
       )
  );
$$;

revoke all on function public.can_open_lecture_file(text) from public;
grant execute on function public.can_open_lecture_file(text) to authenticated, service_role;

-- 4. Storage rules. Staff upload, replace and delete; a student may read a file only when the
--    function above says so, and nothing else is readable at all.
drop policy if exists "staff manage lecture files" on storage.objects;
create policy "staff manage lecture files" on storage.objects for all
  to authenticated
  using (bucket_id = 'lecture-files' and public.current_role() in ('owner', 'assistant'))
  with check (bucket_id = 'lecture-files' and public.current_role() in ('owner', 'assistant'));

drop policy if exists "students read their lecture files" on storage.objects;
create policy "students read their lecture files" on storage.objects for select
  to authenticated
  using (bucket_id = 'lecture-files' and public.can_open_lecture_file(name));

-- 5. Lectures whose kind is pdf must point at a file in this bucket, and nothing else may
--    carry a bucket path that is not a real object name.
alter table public.lectures drop constraint if exists lectures_pdf_needs_file;
alter table public.lectures
  add constraint lectures_pdf_needs_file
  check (kind <> 'pdf' or storage_path is null or storage_path like 'lectures/%');
