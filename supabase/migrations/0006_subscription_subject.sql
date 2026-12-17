-- A subject plan now records which subject it covers, and a lecture file only opens when the
-- subscription actually covers that lecture's subject. The year plan still covers everything.
-- Run after 0004 and 0005. Idempotent: safe to run more than once.

-- 1. The column. Existing subject subscriptions have no subject yet; they keep working until
--    someone sets one (see the note at the end).
alter table public.subscriptions add column if not exists subject_id text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'subscriptions_subject_id_fkey'
  ) then
    alter table public.subscriptions
      add constraint subscriptions_subject_id_fkey
      foreign key (subject_id) references public.subjects (id) on delete set null;
  end if;
end $$;

-- 2. Activating a subject plan must name the subject; any other plan clears it.
drop function if exists public.activate_subscription(text, text, date);

create or replace function public.activate_subscription(
  p_email text,
  p_plan_slug text,
  p_expires_on date default null,
  p_subject_id text default null
)
returns public.subscriptions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_plan public.plans;
  v_expires timestamptz;
  v_row public.subscriptions;
  v_name text;
  v_phone text;
  v_subject text;
begin
  perform public.require_subscription_staff();

  if v_email = '' or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'invalid_email' using errcode = '22023';
  end if;

  select * into v_plan from public.plans where slug = p_plan_slug and is_active;
  if not found then
    raise exception 'unknown_plan' using errcode = '22023';
  end if;

  -- A subject plan needs a subject; anything else covers the lot.
  if v_plan.slug = 'subject' then
    if coalesce(trim(p_subject_id), '') = '' then
      raise exception 'subject_required' using errcode = '22023';
    end if;
    if not exists (select 1 from public.subjects where id = p_subject_id) then
      raise exception 'unknown_subject' using errcode = '22023';
    end if;
    v_subject := p_subject_id;
  else
    v_subject := null;
  end if;

  v_expires := coalesce(
    (p_expires_on + 1)::timestamptz,
    now() + case when v_plan.period = 'year' then interval '1 year' else interval '6 months' end
  );
  if v_expires <= now() then
    raise exception 'expiry_in_past' using errcode = '22023';
  end if;

  select coalesce(nullif(full_name, ''), split_part(v_email, '@', 1)), coalesce(phone, '')
    into v_name, v_phone
  from public.profiles
  where lower(email) = v_email
  limit 1;

  update public.students
     set plan_slug = v_plan.slug,
         status = 'active',
         name = case when name = '' then coalesce(v_name, name) else name end
   where lower(email) = v_email;

  if not found then
    insert into public.students (name, email, phone, plan_slug, status)
    values (coalesce(v_name, split_part(v_email, '@', 1)), v_email, coalesce(v_phone, ''), v_plan.slug, 'active');
  end if;

  update public.subscriptions
     set status = 'expired'
   where lower(student_email) = v_email and status = 'active';

  insert into public.subscriptions (student_email, plan_slug, subject_id, started_at, expires_at, status)
  values (v_email, v_plan.slug, v_subject, now(), v_expires, 'active')
  returning * into v_row;

  return v_row;
end;
$$;

revoke all on function public.activate_subscription(text, text, date, text) from public;
grant execute on function public.activate_subscription(text, text, date, text) to authenticated, service_role;

-- 3. The file check now respects the subject a subject plan covers.
create or replace function public.can_open_lecture_file(object_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  with target as (
    select l.is_preview, c.is_free, c.subject_id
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
           and (
             sub.subject_id is null              -- a plan that covers everything, such as the year plan
             or sub.subject_id = t.subject_id     -- a subject plan, for this lecture's subject only
           )
       )
  );
$$;

revoke all on function public.can_open_lecture_file(text) from public;
grant execute on function public.can_open_lecture_file(text) to authenticated, service_role;

-- 4. A subject subscription that has no subject yet is ambiguous. It keeps its access (the
--    check above treats a null subject as "covers everything") until someone sets it, and this
--    lists the rows that still need one.
create or replace view public.subscriptions_missing_subject as
  select id, student_email, plan_slug, expires_at
  from public.subscriptions
  where plan_slug = 'subject' and subject_id is null and status = 'active';

-- It names students, so it is for the SQL editor and service role only: the app must not be
-- able to list other people's rows through it.
revoke all on public.subscriptions_missing_subject from anon, authenticated;
grant select on public.subscriptions_missing_subject to service_role;
