-- Table permissions. Supabase checks two things before it answers a request:
--   1. May this role use the table at all? (the "grant" lines here)
--   2. Which rows may it see or change? (the Row Level Security rules in the other files)
-- New Supabase projects don't give out number 1 automatically, so we do it here.
--
-- "authenticated" is a signed-in user. "anon" is a visitor who isn't signed in: they get
-- nothing. "service_role" is our own Edge Functions.

-- Start from nothing, so that every project ends up with exactly the list below.
revoke all on public.profiles, public.player_profiles, public.offers,
  public.usage_tracking, public.programs, public.exchange_rates
  from anon, authenticated;

-- Signed-in users can only read these. They must never change their own plan or limit.
grant select on public.profiles, public.usage_tracking, public.programs,
  public.exchange_rates to authenticated;

-- Signed-in users can fill in their own player profile and manage their own offers.
grant select, insert, update on public.player_profiles to authenticated;
grant select, insert, update, delete on public.offers to authenticated;

-- The Stripe functions save the customer ID and the plan. The monthly limit functions
-- in 4_init_usage_limits.sql already have their own permission.
grant select, update on public.profiles to service_role;
