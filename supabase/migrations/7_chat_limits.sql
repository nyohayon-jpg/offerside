-- Counts the chat questions of each user in each month, next to the offers read.
alter table public.usage_tracking
  add column chat_messages integer not null default 0;

-- Uses up one chat question, if the user has one left this month. Works like
-- use_offer_read in 4_init_usage_limits.sql.
create or replace function public.use_chat_message(p_user_id uuid)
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
  select case subscription_plan when 'premium' then 200 else 10 end
    into v_limit from public.profiles where user_id = p_user_id;
  if v_limit is null then
    return false;
  end if;

  insert into public.usage_tracking as u (user_id, year_month, chat_messages)
  values (p_user_id, v_month, 1)
  on conflict (user_id, year_month)
  do update set chat_messages = u.chat_messages + 1
    where u.chat_messages < v_limit
  returning chat_messages into v_count;

  return v_count is not null;
end;
$$;

-- Gives the question back when the AI failed.
create or replace function public.return_chat_message(p_user_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.usage_tracking
  set chat_messages = greatest(chat_messages - 1, 0)
  where user_id = p_user_id
    and year_month = to_char(now() at time zone 'utc', 'YYYY-MM');
$$;

-- Only our Edge Functions (service_role) may call these two, never the browser.
revoke execute on function public.use_chat_message(uuid) from public, anon, authenticated;
revoke execute on function public.return_chat_message(uuid) from public, anon, authenticated;
grant execute on function public.use_chat_message(uuid) to service_role;
grant execute on function public.return_chat_message(uuid) to service_role;
