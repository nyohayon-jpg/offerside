# Oral exam study guide

Everyone should be able to answer every question here. Ask each other in a random order. After each answer, open the file named beside it and point to the place.

## The project in 30 seconds

Offerside helps soccer families outside the United States understand an American college scholarship offer. They upload the offer. AI finds the amounts and explains it in their language. They check the numbers. Our code calculates the cost over four years, in dollars and in their currency. We earn money from a $15 monthly plan.

## Words to know

| Word | Meaning |
|---|---|
| Frontend | The pages that run in the visitor's browser |
| Backend | The parts that run on Supabase: database, files, sign-in, functions |
| Edge Function | A small program of ours that runs on Supabase's servers |
| Secret key | A password that lets our program use OpenAI or Stripe |
| Row Level Security | Database rules that decide which rows each user may see or change |
| Table permissions (grants) | Which tables signed-in users may use at all, and whether they may only read or also change them (`6_table_permissions.sql`) |
| OAuth | Signing in through Google, so we never see the person's password |
| Webhook | A message that another service, here Stripe, sends to our app |
| Migration | A numbered file that creates or changes database tables |
| Deploy | Put the newest version online |

## Business questions

**Who is the customer?** The player uses the app. Usually a parent pays, because the parent carries the risk.

**What exists already, and what is new?** AthlyAI matches international athletes with colleges. FUSE-ID and Recruit90 compare or analyze offers, but their pages do not mention international families. We explain an offer to families abroad, in their language and currency. We found no service that does all of this, but a short search cannot prove it.

**Why $15 a month?** A similar service, FUSE-ID, charges $14.99. Personal help can cost thousands. We have not tested the price with customers.

**Why not take 10% of the scholarship?** Under NCAA rules, that could make us an agent and put the player's eligibility at risk. We would check the current rules before a real launch.

**What is the biggest weakness?** A family needs the app for only a few months, so we must keep finding new customers. That is why clubs and academies are in a later version.

## App questions

**What does the AI do, and what does it not do?** It copies amounts from the offer, explains it and lists what is missing. It does not calculate. (`supabase/functions/read-offer/prompt.ts`)

**Why not let the AI calculate?** It can make arithmetic mistakes. Code gives the same answer every time, and we test it. (`offerRules.ts`, `trueCost.ts`)

**What if the coach writes only "60%"?** The app counts 0, shows a warning and tells the family to ask. It does not guess.

**What if the offer does not say how many years?** We show two totals: renewed every year, and only the first year.

**Where does the 3% price rise come from?** It is our assumption. The user can change it.

**How is the shortlist score made?** Money 40, soccer 35, studies 25. (`lib/shortlist.ts`)

**Where do the college prices come from?** Ten come from college websites and two from College Board. Each has a link. The soccer and study levels are our own estimates. (`5_init_programs.sql`)

**Which data is live?** Exchange rates come from the European Central Bank each time a page opens. College prices and graduation rates come from the US Department of Education each time someone searches. (`lib/liveRates.ts`, `supabase/functions/college-data/`)

**What if a live service is down?** For exchange rates we use the rates saved in our database. The college search shows an error message, and the rest of the app still works.

**How does the chat know about my offer?** Our function loads the user's own offers, calculates the cost with our code, and gives both to the AI as facts. (`supabase/functions/chat/prompt.ts`)

**Can the chat be wrong?** Yes. We tell it to use only the facts and not to calculate, but AI can still make mistakes. The page says so.

**What does "offside" mean in the app?** The four-year price is above the family's budget line.

## Technology questions

**What happens when someone uploads an offer?**
1. The browser saves the file in private storage.
2. It calls our function `read-offer`.
3. The function checks who the user is and whether they have a read left this month.
4. It sends the file to OpenAI and gets the amounts back.
5. Our code turns them into yearly dollars and saves them as "needs check".

**How do you stop one user opening another user's offer?** Row Level Security. Each row and each file belongs to a user ID, and the database compares it with the signed-in user. (`2_init_offers.sql`, `3_init_storage.sql`)

**Can a user give themselves Premium?** No. Users can read the `profiles` table but have no rule that lets them change it. Only our functions can. (`0_init_profiles.sql`)

**How does the app know that someone paid?** Stripe sends a message to `stripe-webhook`. The function checks Stripe's signature, so a false message is refused.

**Does the app see the card number?** No. The person types it on Stripe's own page.

**Where are the secret keys?** In Supabase, never in the website or on GitHub.

**What came from the class task app?** The structure, sign-in code and interface components. The tables, functions, calculations and pages for offers are new.

**How did you use AI to build it?** Claude Code wrote much of the code and the first drafts of the documents. Say honestly what each of you checked, changed and decided.

## Check the app by hand

| Sample | Cost a year | Extras | Scholarships a year | Family pays over 4 years |
|---|---|---|---|---|
| `1-clear-offer` | $48,000 | $2,500 | $18,000 + $10,000 | $99,273 if renewed, $183,273 if not |
| `2-unclear-percentage` | $41,500 | $0 | Warning: 60% of what? | Depends on the answer |
| `3-four-year-offer` | $37,000 | $900 | $18,450 + $4,000 | $68,759 |

Try the first year of sample 1 yourself: 48,000 + 2,500 − 18,000 − 10,000 = **22,500**.
