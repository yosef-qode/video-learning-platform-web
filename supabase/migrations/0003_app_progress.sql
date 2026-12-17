-- What the student app needs on top of 0001/0002: a student can read their own
-- subscription and student row, and can track which lectures they watched.
-- Idempotent: safe to run more than once.

drop policy if exists "read own subscription" on public.subscriptions;
create policy "read own subscription" on public.subscriptions for select
  using (lower(student_email) = lower(coalesce(auth.jwt() ->> 'email', '')));

drop policy if exists "read own student row" on public.students;
create policy "read own student row" on public.students for select
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

create table if not exists public.lecture_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  lecture_id text not null references public.lectures (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lecture_id)
);

alter table public.lecture_progress enable row level security;

drop policy if exists "own progress read" on public.lecture_progress;
create policy "own progress read" on public.lecture_progress for select
  using (user_id = auth.uid());

drop policy if exists "own progress insert" on public.lecture_progress;
create policy "own progress insert" on public.lecture_progress for insert
  with check (user_id = auth.uid());

drop policy if exists "own progress update" on public.lecture_progress;
create policy "own progress update" on public.lecture_progress for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own progress delete" on public.lecture_progress;
create policy "own progress delete" on public.lecture_progress for delete
  using (user_id = auth.uid());

grant select, insert, update, delete on public.lecture_progress to authenticated;
