-- Phase 0 follow-up: show who is on the team and let the owner change roles from the dashboard.
-- Run this in the Supabase SQL editor after 0001_init.sql.

-- 1. profiles gets an email so the team page can name people and aim a role change at a row.
alter table public.profiles add column if not exists email text;

update public.profiles p
set email = u.email
from auth.users u
where u.id = p.id
  and coalesce(p.email, '') = '';

create index if not exists profiles_email_idx on public.profiles (lower(email));

-- 2. New signups keep copying the email; an address change in Auth follows through.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email)
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when public.profiles.full_name = '' then excluded.full_name
          else public.profiles.full_name
        end;
  return new;
end;
$$;

create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- 3. Role changes go through one function that only the owner can call, and never leave
--    the platform without an owner.
create or replace function public.set_profile_role(target_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  owners int;
  previous text;
begin
  if public.current_role() is distinct from 'owner' then
    raise exception 'owner_only' using errcode = '42501';
  end if;

  if new_role is null or new_role not in ('owner', 'assistant', 'support', 'student') then
    raise exception 'invalid_role' using errcode = '22023';
  end if;

  select role into previous from public.profiles where id = target_id;
  if previous is null then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;

  if previous = new_role then
    return;
  end if;

  if previous = 'owner' then
    select count(*) into owners from public.profiles where role = 'owner';
    if owners <= 1 then
      raise exception 'last_owner' using errcode = '23514';
    end if;
  end if;

  update public.profiles set role = new_role where id = target_id;
end;
$$;

revoke all on function public.set_profile_role(uuid, text) from public;
grant execute on function public.set_profile_role(uuid, text) to authenticated, service_role;

-- 4. Close the hole that let any signed-in user write their own role: the profile row can
--    still be edited (name, phone), but the role column is out of reach without the function.
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
