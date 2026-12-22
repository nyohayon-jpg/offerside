-- What the player tells us about themselves. Kept apart from "profiles" because the
-- player may change everything here, and nothing there.
create table public.player_profiles (
  user_id uuid primary key default auth.uid()
    references public.profiles(user_id) on delete cascade,
  team text not null default 'men' check (team in ('men', 'women')),
  position text not null default 'midfielder'
    check (position in ('goalkeeper', 'defender', 'midfielder', 'forward')),
  -- 1 = local club ... 5 = professional academy or youth national team.
  soccer_level integer not null default 3 check (soccer_level between 1 and 5),
  -- 1 = just passing ... 5 = top of the class.
  grades_level integer not null default 3 check (grades_level between 1 and 5),
  -- 1 = beginner ... 5 = fluent.
  english_level integer not null default 3 check (english_level between 1 and 5),
  -- What the family can pay each year, in US dollars.
  budget_per_year numeric(10, 2) not null default 0 check (budget_per_year >= 0),
  currency text not null default 'USD',
  -- The language the AI explains offers in.
  language text not null default 'English',
  updated_at timestamptz not null default now()
);

alter table public.player_profiles enable row level security;

create policy "Users can manage own player profile"
on public.player_profiles for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
