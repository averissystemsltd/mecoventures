-- Keep the counter and the insert trigger in sync during the one-time legacy reset.
lock table public.enquiries in share row exclusive mode;
lock table public.enquiry_reference_counters in share row exclusive mode;

-- Only clear the six inherited numbers if no enquiry has arrived since cleanup.
delete from public.enquiry_reference_counters
where year = 2026 and last_value = 6
  and not exists (select 1 from public.enquiries);

create or replace function public.generate_enquiry_reference_code(p_created_at timestamptz default now())
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_year integer;
  v_next integer;
begin
  v_year := extract(year from coalesce(p_created_at, now()) at time zone 'Africa/Nairobi')::integer;

  insert into public.enquiry_reference_counters (year, last_value)
  values (v_year, 1)
  on conflict (year) do update
  set last_value = enquiry_reference_counters.last_value + 1
  returning last_value into v_next;

  return 'ME-' || v_year::text || '-' || lpad(v_next::text, greatest(3, length(v_next::text)), '0');
end;
$$;

revoke all on function public.generate_enquiry_reference_code(timestamptz) from public;
grant execute on function public.generate_enquiry_reference_code(timestamptz) to service_role;
