-- Subscription management from the dashboard: activate a plan for a student, extend it,
-- move its expiry, and cancel it, without running SQL by hand.
-- Write access is owner and support only, enforced here in the database: the table itself
-- takes no writes from the app, and every change goes through one of the functions below,
-- which check the caller's role first.
-- Idempotent: safe to run more than once.

-- 1. One active subscription per student, so "the plan" is a single answer everywhere.
--    Collapse any duplicates first, or the index cannot be created.
with ranked as (
  select id,
         row_number() over (
           partition by lower(student_email)
           order by expires_at desc, started_at desc, id
         ) as place
  from public.subscriptions
  where status = 'active'
)
update public.subscriptions s
set status = 'expired'
from ranked r
where r.id = s.id and r.place > 1;

create unique index if not exists subscriptions_one_active_idx
  on public.subscriptions (lower(student_email))
  where status = 'active';

create index if not exists subscriptions_email_idx
  on public.subscriptions (lower(student_email));

-- 2. Support needs to read the profile rows behind the student list.
drop policy if exists "staff reads profiles" on public.profiles;
create policy "staff reads profiles" on public.profiles for select
  using (public.current_role() in ('owner', 'support'));

-- 3. The role check every write goes through.
create or replace function public.require_subscription_staff()
returns void
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if coalesce(public.current_role(), '') not in ('owner', 'support') then
    raise exception 'staff_only' using errcode = '42501';
  end if;
end;
$$;

-- 4. Activate: make this plan the student's active subscription until the given day.
create or replace function public.activate_subscription(
  p_email text,
  p_plan_slug text,
  p_expires_on date default null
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
begin
  perform public.require_subscription_staff();

  if v_email = '' or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'invalid_email' using errcode = '22023';
  end if;

  select * into v_plan from public.plans where slug = p_plan_slug and is_active;
  if not found then
    raise exception 'unknown_plan' using errcode = '22023';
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

  -- The app reads plan and status from the student row, so keep it in step.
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

  insert into public.subscriptions (student_email, plan_slug, started_at, expires_at, status)
  values (v_email, v_plan.slug, now(), v_expires, 'active')
  returning * into v_row;

  return v_row;
end;
$$;

-- 5. Extend: add days to the active subscription, counting from today if it already ran out.
create or replace function public.extend_subscription(p_email text, p_days int)
returns public.subscriptions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_row public.subscriptions;
begin
  perform public.require_subscription_staff();

  if p_days is null or p_days < 1 or p_days > 1095 then
    raise exception 'invalid_days' using errcode = '22023';
  end if;

  select * into v_row
  from public.subscriptions
  where lower(student_email) = v_email and status = 'active'
  order by expires_at desc
  limit 1
  for update;
  if not found then
    raise exception 'no_active_subscription' using errcode = 'P0002';
  end if;

  update public.subscriptions
     set expires_at = greatest(v_row.expires_at, now()) + make_interval(days => p_days)
   where id = v_row.id
  returning * into v_row;

  update public.students set plan_slug = v_row.plan_slug, status = 'active' where lower(email) = v_email;
  return v_row;
end;
$$;

-- 6. Set expiry: move the active subscription's end date to a chosen day.
create or replace function public.set_subscription_expiry(p_email text, p_expires_on date)
returns public.subscriptions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_expires timestamptz;
  v_row public.subscriptions;
begin
  perform public.require_subscription_staff();

  if p_expires_on is null then
    raise exception 'invalid_expiry' using errcode = '22023';
  end if;

  v_expires := (p_expires_on + 1)::timestamptz;
  if v_expires <= now() then
    raise exception 'expiry_in_past' using errcode = '22023';
  end if;

  select * into v_row
  from public.subscriptions
  where lower(student_email) = v_email and status = 'active'
  order by expires_at desc
  limit 1
  for update;
  if not found then
    raise exception 'no_active_subscription' using errcode = 'P0002';
  end if;

  update public.subscriptions set expires_at = v_expires where id = v_row.id returning * into v_row;
  update public.students set plan_slug = v_row.plan_slug, status = 'active' where lower(email) = v_email;
  return v_row;
end;
$$;

-- 7. Cancel: access ends now, and the student row goes back to pending with no plan.
create or replace function public.cancel_subscription(p_email text)
returns public.subscriptions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_row public.subscriptions;
begin
  perform public.require_subscription_staff();

  select * into v_row
  from public.subscriptions
  where lower(student_email) = v_email and status = 'active'
  order by expires_at desc
  limit 1
  for update;
  if not found then
    raise exception 'no_active_subscription' using errcode = 'P0002';
  end if;

  update public.subscriptions
     set status = 'expired',
         expires_at = least(expires_at, now())
   where id = v_row.id
  returning * into v_row;

  update public.students set plan_slug = null, status = 'pending' where lower(email) = v_email;
  return v_row;
end;
$$;

-- 8. The table takes no writes from the app: every change goes through the functions above,
--    which check the role. Reading stays as it was (staff, and a student's own row).
revoke insert, update, delete on public.subscriptions from anon, authenticated;
revoke insert, update, delete on public.students from anon, authenticated;
grant select on public.subscriptions to authenticated;
grant select on public.students to authenticated;

revoke all on function public.require_subscription_staff() from public;
revoke all on function public.activate_subscription(text, text, date) from public;
revoke all on function public.extend_subscription(text, int) from public;
revoke all on function public.set_subscription_expiry(text, date) from public;
revoke all on function public.cancel_subscription(text) from public;

grant execute on function public.require_subscription_staff() to authenticated, service_role;
grant execute on function public.activate_subscription(text, text, date) to authenticated, service_role;
grant execute on function public.extend_subscription(text, int) to authenticated, service_role;
grant execute on function public.set_subscription_expiry(text, date) to authenticated, service_role;
grant execute on function public.cancel_subscription(text) to authenticated, service_role;
