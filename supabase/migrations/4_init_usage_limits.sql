-- Counts how many offers the AI read for each user in each month.
create table public.usage_tracking (
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  year_month text not null, -- for example 2026-12
  offers_read integer not null default 0,
  primary key (user_id, year_month)
);

alter table public.usage_tracking enable row level security;

create policy "Users can read own usage"
on public.usage_tracking for select to authenticated
using (auth.uid() = user_id);

-- Uses up one offer read, if the user has one left this month. Returns true or false.
-- Checking and counting happen in one step, so clicking twice quickly can't get past
-- the limit.
create or replace function public.use_offer_read(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_limit integer;
  v_month text := to_char(now() at time zone 'utc', 'YYYY-MM');
  v_count integer;
begin
  select offers_limit into v_limit from public.profiles where user_id = p_user_id;
  if v_limit is null or v_limit < 1 then
    return false;
  end if;

  insert into public.usage_tracking as u (user_id, year_month, offers_read)
  values (p_user_id, v_month, 1)
  on conflict (user_id, year_month)
  do update set offers_read = u.offers_read + 1
    where u.offers_read < v_limit
  returning offers_read into v_count;

  return v_count is not null;
end;
$$;

-- Gives the read back when the AI failed, so the user doesn't pay for our error.
create or replace function public.return_offer_read(p_user_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.usage_tracking
  set offers_read = greatest(offers_read - 1, 0)
  where user_id = p_user_id
    and year_month = to_char(now() at time zone 'utc', 'YYYY-MM');
$$;

-- Only our Edge Functions (service_role) may call these two, never the browser.
revoke execute on function public.use_offer_read(uuid) from public, anon, authenticated;
revoke execute on function public.return_offer_read(uuid) from public, anon, authenticated;
grant execute on function public.use_offer_read(uuid) to service_role;
grant execute on function public.return_offer_read(uuid) to service_role;

-- When the plan changes, change the limit with it: free = 1 a month, premium = 30.
create or replace function public.update_limit_on_plan_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.subscription_plan is distinct from old.subscription_plan then
    new.offers_limit := case new.subscription_plan when 'premium' then 30 else 1 end;
  end if;
  return new;
end;
$$;

create trigger update_limit_on_plan_change
  before update on public.profiles
  for each row execute function public.update_limit_on_plan_change();
