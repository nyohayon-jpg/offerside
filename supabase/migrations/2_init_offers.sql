-- One row per scholarship offer. All money is US dollars per school year.
create table public.offers (
  offer_id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references public.profiles(user_id) on delete cascade,
  college text not null default '' check (char_length(college) <= 200),
  -- Where the uploaded file is in Storage. Empty if the numbers were typed in by hand.
  file_path text,
  -- needs_check = the AI filled in the numbers; confirmed = the family checked them.
  status text not null default 'needs_check' check (status in ('needs_check', 'confirmed')),

  -- The numbers. The family can correct each one.
  cost_per_year numeric(10, 2) not null default 0 check (cost_per_year >= 0),
  extras_per_year numeric(10, 2) not null default 0 check (extras_per_year >= 0),
  athletic_per_year numeric(10, 2) not null default 0 check (athletic_per_year >= 0),
  academic_per_year numeric(10, 2) not null default 0 check (academic_per_year >= 0),
  other_aid_per_year numeric(10, 2) not null default 0 check (other_aid_per_year >= 0),
  -- For how many years the offer promises the money. Empty = the offer doesn't say.
  years_guaranteed integer check (years_guaranteed between 1 and 4),
  -- How much the college's cost is assumed to rise each year, in percent.
  cost_growth_pct numeric(4, 2) not null default 3 check (cost_growth_pct between 0 and 15),

  -- What the AI wrote.
  summary text not null default '',
  -- Lists of short texts.
  conditions jsonb not null default '[]',
  missing jsonb not null default '[]',
  coach_questions jsonb not null default '[]',
  -- Notes about numbers our code could not work out, for example "60% of what?".
  warnings jsonb not null default '[]',
  -- The words in the offer that each number came from: [{"label": ..., "quote": ...}]
  evidence jsonb not null default '[]',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_offers_user_created on public.offers (user_id, created_at desc);

-- Row Level Security: each user sees and changes only their own offers.
alter table public.offers enable row level security;

create policy "Users can manage own offers"
on public.offers for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
