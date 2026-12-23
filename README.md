# Offerside

Offerside helps international soccer players and their families see what an American college scholarship offer will really cost, before they say yes. A family uploads an offer. AI finds the amounts and explains the offer in the family's language. The family checks the numbers, and the app calculates the cost over four years in dollars and in their own currency.

Class project by Nadav Yehuda Ohayon, Rafi Cornick and Noach Beitler. The business side is in [docs/design-document.md](docs/design-document.md).

## How it is built

| Part | Tool | Where |
|---|---|---|
| Pages (frontend) | Next.js on Vercel | `app/`, `components/`, `hooks/` |
| Calculations | TypeScript | `supabase/functions/_shared/trueCost.ts`, `lib/shortlist.ts` |
| Database and access rules | Supabase | `supabase/migrations/` |
| Files | Supabase Storage, private | `supabase/migrations/3_init_storage.sql` |
| Sign-in | Google, or email and password | `hooks/useAuth.ts` |
| AI offer reader | OpenAI | `supabase/functions/read-offer/` |
| AI chat | OpenAI | `supabase/functions/chat/`, `components/Chat.tsx` |
| Live exchange rates | European Central Bank, through Frankfurter | `lib/liveRates.ts` |
| Live college data | College Scorecard, US Department of Education | `supabase/functions/college-data/` |
| Payments | Stripe, test mode only | `supabase/functions/create-stripe-session/`, `stripe-webhook/` |

## Set it up

You need Node.js and accounts at Supabase, Google Cloud, OpenAI, Stripe and Vercel. Run these commands in the project folder.

1. Install the code libraries, then make your settings file:

   ```bash
   npm install
   cp .env.example .env.local
   ```

   Fill in the two values in `.env.local`. The comments in the file say where to find them.

2. Connect to your Supabase project, then create the tables and upload the functions:

   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR-PROJECT-REF
   npx supabase db push
   npx supabase functions deploy
   ```

   Or connect this repository in Supabase under **Project Settings > Integrations > GitHub** and turn on **Deploy to production**. Supabase then creates the tables and uploads the functions on every push to `main`.

3. In Supabase, under **Edge Functions > Secrets**, add:

   | Name | Value |
   |---|---|
   | `OPENAI_API_KEY` | Your OpenAI key |
   | `SCORECARD_API_KEY` | A free key from https://api.data.gov/signup/ |
   | `STRIPE_SECRET_KEY` | Your Stripe **test** key, `sk_test_...` |
   | `STRIPE_PRICE_ID` | The $15 monthly price, `price_...` |
   | `STRIPE_WEBHOOK_SECRET` | The webhook's signing secret, `whsec_...` |

   The Stripe webhook address is `https://YOUR-PROJECT-REF.supabase.co/functions/v1/stripe-webhook`. Its events are `checkout.session.completed`, `customer.subscription.updated` and `customer.subscription.deleted`.

4. Start the app and open http://localhost:3000:

   ```bash
   npm run dev
   ```

## Test it

`npm test` checks the calculations and needs no keys. To try the offer reader, upload the invented letters in `samples/`.

## Credit and license

Based on [Task App by Pixegami](https://github.com/pixegami/task-app), in the version maintained by Y. Rosenthal for the course. We kept its structure, sign-in code and interface components, and replaced the tables, functions and pages. Licensed under [CC BY-NC 4.0](LICENSE.md): credit is required and commercial use is not allowed.
