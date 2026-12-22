-- One row per signed-up user: name, plan and monthly limit.
-- (Adapted from the class task app.)
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text,
  subscription_plan text not null default 'free'
    check (subscription_plan in ('free', 'premium')),
  -- How many offers the AI may read for this user each month.
  offers_limit integer not null default 1,
  stripe_customer_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- When someone signs up (with Google or email), create their profile automatically.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Row Level Security: users can READ their own profile. There is deliberately no rule
-- that lets them change it. Otherwise a user could give themselves Premium for free.
alter table public.profiles enable row level security;

create policy "Users can read own profile"
on public.profiles for select to authenticated
using (auth.uid() = user_id);
