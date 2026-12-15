-- Phase 0 schema for the Minhaj web app.
-- The public site reads published courses, plans and site texts; the dashboard writes them.
-- Video is never served by this schema: lectures hold metadata only, and storage_path is a
-- bucket path the mobile app resolves through its own signed URL endpoint.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'student' check (role in ('owner', 'assistant', 'support', 'student')),
  phone text,
  created_at timestamptz not null default now()
);

create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table if not exists public.subjects (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  year int not null check (year between 1 and 7),
  created_at timestamptz not null default now()
);

create table if not exists public.instructors (
  id text primary key default gen_random_uuid()::text,
  name_ar text not null,
  name_en text not null,
  title_ar text not null default '',
  title_en text not null default '',
  bio_ar text not null default '',
  bio_en text not null default ''
);

create table if not exists public.courses (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  subject_id text not null references public.subjects (id) on delete restrict,
  instructor_id text not null references public.instructors (id) on delete restrict,
  title_ar text not null,
  title_en text not null,
  year int not null,
  level_ar text not null default '',
  level_en text not null default '',
  summary_ar text not null default '',
  summary_en text not null default '',
  description_ar text not null default '',
  description_en text not null default '',
  price_egp numeric(10, 2) not null default 0,
  is_free boolean not null default false,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.course_sections (
  id text primary key default gen_random_uuid()::text,
  course_id text not null references public.courses (id) on delete cascade,
  title_ar text not null,
  title_en text not null,
  position int not null default 1
);

create table if not exists public.lectures (
  id text primary key default gen_random_uuid()::text,
  section_id text not null references public.course_sections (id) on delete cascade,
  title_ar text not null,
  title_en text not null,
  kind text not null default 'video' check (kind in ('video', 'pdf', 'exam')),
  duration_minutes int not null default 0,
  is_preview boolean not null default false,
  position int not null default 1,
  storage_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.plans (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  price_egp numeric(10, 2) not null default 0,
  period text not null default 'term' check (period in ('term', 'year')),
  description_ar text not null default '',
  description_en text not null default '',
  features_ar text[] not null default '{}',
  features_en text[] not null default '{}',
  is_active boolean not null default true
);

create table if not exists public.students (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  email text not null unique,
  phone text not null default '',
  plan_slug text,
  status text not null default 'pending' check (status in ('active', 'pending')),
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id text primary key default gen_random_uuid()::text,
  student_email text not null,
  plan_slug text not null,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  status text not null default 'pending' check (status in ('active', 'pending', 'expired'))
);

create table if not exists public.contact_messages (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  phone text not null,
  email text not null default '',
  topic text not null default 'other',
  body text not null,
  status text not null default 'new' check (status in ('new', 'answered')),
  created_at timestamptz not null default now()
);

create table if not exists public.site_texts (
  key text primary key,
  group_key text not null default 'general',
  ar text not null default '',
  en text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create index if not exists courses_subject_idx on public.courses (subject_id);
create index if not exists sections_course_idx on public.course_sections (course_id);
create index if not exists lectures_section_idx on public.lectures (section_id);
create index if not exists messages_created_idx on public.contact_messages (created_at desc);

alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.instructors enable row level security;
alter table public.courses enable row level security;
alter table public.course_sections enable row level security;
alter table public.lectures enable row level security;
alter table public.plans enable row level security;
alter table public.students enable row level security;
alter table public.subscriptions enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_texts enable row level security;

create policy "public reads subjects" on public.subjects for select using (true);
create policy "public reads instructors" on public.instructors for select using (true);
create policy "public reads published courses" on public.courses for select
  using (is_published or public.current_role() in ('owner', 'assistant'));
create policy "public reads sections" on public.course_sections for select using (true);
create policy "public reads lectures" on public.lectures for select using (true);
create policy "public reads active plans" on public.plans for select
  using (is_active or public.current_role() in ('owner', 'assistant'));
create policy "public reads site texts" on public.site_texts for select using (true);

create policy "anyone sends a message" on public.contact_messages for insert with check (true);
create policy "staff reads messages" on public.contact_messages for select
  using (public.current_role() in ('owner', 'support'));

create policy "content inserts site texts" on public.site_texts for insert
  with check (public.current_role() in ('owner', 'assistant'));
create policy "content updates site texts" on public.site_texts for update
  using (public.current_role() in ('owner', 'assistant'));
create policy "content deletes site texts" on public.site_texts for delete
  using (public.current_role() in ('owner', 'assistant'));

create policy "content writes courses" on public.courses for all
  using (public.current_role() in ('owner', 'assistant'))
  with check (public.current_role() in ('owner', 'assistant'));
create policy "content writes sections" on public.course_sections for all
  using (public.current_role() in ('owner', 'assistant'))
  with check (public.current_role() in ('owner', 'assistant'));
create policy "content writes lectures" on public.lectures for all
  using (public.current_role() in ('owner', 'assistant'))
  with check (public.current_role() in ('owner', 'assistant'));
create policy "content writes plans" on public.plans for all
  using (public.current_role() in ('owner', 'assistant'))
  with check (public.current_role() in ('owner', 'assistant'));

create policy "staff reads students" on public.students for select
  using (public.current_role() in ('owner', 'support'));
create policy "staff reads subscriptions" on public.subscriptions for select
  using (public.current_role() in ('owner', 'support'));

create policy "read own profile" on public.profiles for select
  using (id = auth.uid() or public.current_role() = 'owner');
create policy "update own profile" on public.profiles for update using (id = auth.uid());
