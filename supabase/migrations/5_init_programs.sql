-- Twelve college soccer programs, spread over the divisions. All have a men's and a
-- women's team. Only the team changes this table (in the Supabase dashboard).
create table public.programs (
  program_id bigint generated always as identity primary key,
  name text not null unique,
  state text not null,
  division text not null,
  -- NCAA Division III colleges give no athletic scholarships, only other kinds of aid.
  athletic_aid boolean not null,
  -- Tuition, fees, housing and meals for one school year, before any scholarship, in US
  -- dollars. Uses the price for international or out-of-state students where it differs.
  -- Flights, insurance and books are not included.
  cost_per_year integer not null,
  cost_school_year text not null,
  -- OUR OWN ESTIMATES, from 1 to 5. Not official ratings.
  soccer_level integer not null check (soccer_level between 1 and 5),
  study_level integer not null check (study_level between 1 and 5),
  source_url text not null,
  checked_on date not null
);

-- How much one US dollar is worth in other currencies.
create table public.exchange_rates (
  currency text primary key,
  per_usd numeric not null check (per_usd > 0),
  rate_date date not null
);

alter table public.programs enable row level security;
alter table public.exchange_rates enable row level security;

-- Signed-in users can read these tables. No rule lets them change anything.
create policy "Signed-in users can read programs"
on public.programs for select to authenticated using (true);
create policy "Signed-in users can read exchange rates"
on public.exchange_rates for select to authenticated using (true);

insert into public.programs
  (name, state, division, athletic_aid, cost_per_year, cost_school_year,
   soccer_level, study_level, source_url, checked_on)
values
  ('University of Akron', 'OH', 'NCAA Division I', true, 34902, '2025-26', 5, 3,
   'https://www.uakron.edu/international/scholarships/index.dot', '2026-12-22'),
  ('Saint Louis University', 'MO', 'NCAA Division I', true, 76320, '2026-27', 5, 4,
   'https://www.slu.edu/financial-aid/tuition-and-costs/cost-of-attendance.php', '2026-12-22'),
  ('University of Denver', 'CO', 'NCAA Division I', true, 84119, '2026-27', 5, 4,
   'https://www.du.edu/admission-aid/undergraduate/international-applicants/tuition', '2026-12-22'),
  ('University of Evansville', 'IN', 'NCAA Division I', true, 63319, '2026-27', 4, 3,
   'https://www.evansville.edu/student-financial-services/tuition-and-direct-costs-international-2026-2027.cfm', '2026-12-22'),
  ('University of Tulsa', 'OK', 'NCAA Division I', true, 70946, '2026-27', 4, 4,
   'https://utulsa.edu/tuition-aid/tuition-costs/cost-international/', '2026-12-22'),
  ('Rollins College', 'FL', 'NCAA Division II', true, 83570, '2026-27', 3, 4,
   'https://rollins.edu/scholarships-aid/tuition/', '2026-12-22'),
  ('Franklin Pierce University', 'NH', 'NCAA Division II', true, 67500, '2026-27', 4, 2,
   'https://franklinpierce.edu/admissions/tuition-fees-financial-aid/tuition-fees.html', '2026-12-22'),
  ('University of Texas at Tyler', 'TX', 'NCAA Division II', true, 38940, '2026-27', 3, 3,
   'https://www.uttyler.edu/financialaid/costs/coa-odd/', '2026-12-22'),
  ('Messiah University', 'PA', 'NCAA Division III', false, 58055, '2026-27', 3, 3,
   'https://www.messiah.edu/international-students/cost-and-aid/', '2026-12-22'),
  ('University of Mobile', 'AL', 'NAIA', true, 40704, '2026-27', 3, 2,
   'https://umobile.edu/wp-content/uploads/2026/08/26-27-Tuition-and-Fees-Doc.pdf', '2026-12-22'),
  ('Lindsey Wilson University', 'KY', 'NAIA', true, 39246, 'not stated', 4, 2,
   'https://bigfuture.collegeboard.org/colleges/lindsey-wilson-college/tuition-and-costs', '2026-12-22'),
  ('Tyler Junior College', 'TX', 'NJCAA (two-year college)', true, 15210, 'not stated', 3, 1,
   'https://bigfuture.collegeboard.org/colleges/tyler-junior-college/tuition-and-costs', '2026-12-22');

-- Worked out from the European Central Bank's reference rates.
insert into public.exchange_rates (currency, per_usd, rate_date) values
  ('AUD', 1.539570, '2026-12-22'),
  ('BRL', 5.676894, '2026-12-22'),
  ('CAD', 1.435454, '2026-12-22'),
  ('DKK', 6.993171, '2026-12-22'),
  ('EUR', 0.935454, '2026-12-22'),
  ('GBP', 0.782123, '2026-12-22'),
  ('ILS', 3.350795, '2026-12-22'),
  ('JPY', 161.683817, '2026-12-22'),
  ('KRW', 1338.877456, '2026-12-22'),
  ('MXN', 20.031525, '2026-12-22'),
  ('NOK', 9.924228, '2026-12-22'),
  ('SEK', 10.528999, '2026-12-22'),
  ('USD', 1.000000, '2026-12-22'),
  ('ZAR', 17.865949, '2026-12-22');
