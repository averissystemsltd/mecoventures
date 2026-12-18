-- Populate private.panel_domains through a trusted SQL connection before enabling signups.
create schema if not exists private;
create table if not exists private.panel_domains (domain text primary key);
revoke all on private.panel_domains from public, anon, authenticated;

create or replace function public.handle_new_portal_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.email is null or new.email !~ '^[^@[:space:]]+@[^@[:space:]]+$'
     or not exists (select 1 from private.panel_domains
                    where domain = lower(split_part(new.email, '@', 2))) then
    raise exception 'Account unavailable' using errcode = '42501';
  end if;
  if tg_op = 'INSERT' then
    insert into public.profiles (id, full_name, role, status)
    values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), 'admin', 'active')
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_portal_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_portal_profile on auth.users;
create trigger on_auth_user_created_portal_profile
after insert or update of email on auth.users
for each row execute function public.handle_new_portal_user();
