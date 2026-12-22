# Offerside: build plan

This plan is based on Nadav's copy of the class task app, [nyohayon-jpg/task-app](https://github.com/nyohayon-jpg/task-app). Offerside keeps the same structure and tools. The code is in [nyohayon-jpg/offerside](https://github.com/nyohayon-jpg/offerside).

## How the parts fit together

- **Frontend:** the pages people see. Built with Next.js, hosted on Vercel. Folders: `app/`, `components/`, `hooks/`.
- **Backend:** Supabase. It holds the database, sign-in, files, and Edge Functions, which are small programs that run on Supabase's servers. Folder: `supabase/`.
- **Outside services:** Google for sign-in, OpenAI for reading offers, Stripe for test payments.

Secret keys stay in the backend, because anything in the frontend can be read by any visitor.

## The six requirements

| Requirement | Feature in Offerside | Starts from this part of the task app | How we show it works |
|---|---|---|---|
| Database | Profiles, programs, offers | `supabase/migrations/` | An offer is still there after signing out and in |
| Hosting | Public Vercel address | Same setup | Opens on a phone that is not signed in |
| Payments | $15 Premium plan, test mode | `create-stripe-session`, `stripe-webhook` | Pay with Stripe's test card, plan changes to Premium |
| AI feature | Offer reader, with questions for the coach | `create-task-with-ai` | Upload an invented offer, see amounts and missing points |
| Google sign-in | "Continue with Google" | `hooks/useAuth.ts` | Sign in with two accounts, each sees only its own offers |
| File storage | Uploaded offer files | `3_init_storage_schema.sql` | File opens for its owner and is refused for the other account |

## Database tables

| Table | Holds | Who can change it |
|---|---|---|
| `profiles` | Name, plan, monthly limit, Stripe customer | Only the backend, so users cannot give themselves Premium |
| `player_profiles` | Position, level, grades, budget, currency, language | The player |
| `programs` | About 12 colleges: division, yearly cost, level, source link, date checked | Only the team |
| `offers` | College, amounts, conditions, missing points, file location, confirmed or not | The player |
| `exchange_rates` | Currency, rate, date | Only the team |
| `usage_tracking` | Offers read this month | Only the backend |

## Pages

| Page | Purpose |
|---|---|
| `/` | Explains the app, sign-in button |
| `/dashboard` | My offers with what each would cost, and the shortlist |
| `/player` | Player profile form |
| `/offer` | Upload, check the numbers, see true cost, copy questions for the coach |
| `/profile` | Plan, usage, sign out |

## Edge Functions

| Function | What it does |
|---|---|
| `read-offer` | Checks the user and monthly limit, sends the file to OpenAI, saves the amounts and coach questions as "needs check" |
| `create-stripe-session` | Opens Stripe's payment page |
| `stripe-webhook` | Stripe calls it after payment, and it switches the plan |

## Two calculations to know by heart

**True cost over four years**

> family pays = (each year's college cost + extras not covered) − (each year's scholarships)

College cost rises by an assumed 3% a year, and the user can change that. If the offer covers one year only, the app shows two results: renewed every year, and not renewed.

**Shortlist score, out of 100**

| Part | Points | Meaning |
|---|---|---|
| Money | 40 | Fewer points when a bigger scholarship is needed to fit the budget |
| Soccer | 35 | Player's level (1 to 5) compared with the program's level |
| Studies | 25 | Grades compared with our estimate of the college's study level (15), and English (10) |

These weights are our choice. Money comes first because an offer the family cannot afford is not useful. The program levels are also our own estimates, and the app says so.

## What must differ from the task app

1. **AI model.** The task app uses `gpt-4o-mini`. OpenAI [shuts it down on January 14, 2027](https://developers.openai.com/api/docs/deprecations) and recommends `gpt-6-luna`, which [accepts images](https://developers.openai.com/api/docs/models/gpt-6-luna). Offerside starts with that one.
2. **Private files.** The task app's file bucket is public, so anyone with a link can open a file. Offers need a private bucket.
3. **File types.** The task app accepts images up to 1 MB. Offerside also needs PDFs, and a limit of about 5 MB.
4. **Payment errors.** The task app's webhook answers "OK" even when it fails, so Stripe does not try again. Offerside will report the error.
5. **Stripe customers.** The task app's database creates a Stripe customer at sign-up, so sign-up fails if the Stripe key is missing. Offerside creates the customer when someone first clicks "Upgrade".
6. **Credit.** The task app's license, [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), requires credit to Pixegami and does not allow commercial use. The README will give credit. A real business would need permission or new code.

## Build order

The project is due on Thursday, December 24, 2026. The first version is therefore smaller than the full idea: 12 programs, no separate compare page and no full coach emails. Those moved to "future versions" in the design document.

| When | Backend | Frontend | Finished when |
|---|---|---|---|
| Tuesday night | Tables, access rules, private storage | App renamed, sign-in page | Accounts in the setup list exist |
| Wednesday morning | `read-offer`, 12 programs with sources | Put online on Vercel, profile form | Google sign-in works at the public address |
| Wednesday afternoon | Exchange rates, monthly limit | Upload, check numbers, true cost | Three invented offers are read correctly |
| Wednesday evening | Stripe functions | Upgrade button, shortlist, phone layout | All six requirement checks pass online |
| Thursday morning | Fix bugs only | PowerPoint with screenshots, video | Every item in the submission checklist is ready |
| Thursday, before the deadline | | Practice the oral exam questions together | Submitted |

No new features on Thursday. If Wednesday runs late, make the shortlist simpler first. None of the six requirements depends on it.

**Suggested split, for the team to change:** one person sets up the accounts, one collects the 12 programs and writes the three invented offers, and one starts the PowerPoint and video script. Everyone tests the app and practices the questions below.

The account steps are in `setup-checklist.md`.

## Submission checklist

- [ ] Team members' names: Nadav Yehuda Ohayon, Rafi Cornick, Noach Beitler
- [ ] Design document, updated to match the final app
- [ ] PowerPoint with screenshots
- [ ] Demo video, 5 minutes or less
- [ ] GitHub repository address, which the instructor can open
- [ ] Vercel address

## Oral exam practice

**Why is this original?** Matching and coach emails already exist. We focus on understanding an offer, for families abroad.

**Why doesn't the AI calculate the cost?** AI can make arithmetic mistakes. Ordinary code gives the same answer every time, and we can check it by hand.

**What if the AI reads a number wrongly?** The family sees every number beside the file and confirms it before the app calculates.

**How does the app stop one user seeing another's offers?** The database checks the signed-in user on every request. This is called Row Level Security. The files have the same kind of rule.

**What happens when someone pays?** Stripe's page takes the card. Stripe then calls our `stripe-webhook` function, which checks the message really came from Stripe and changes the plan to Premium. Our app never sees the card number.

**Why not charge a share of the scholarship?** It could make us an agent under NCAA rules and put the player's eligibility at risk.

**What is the difference between frontend and backend here?** The frontend is what runs in the visitor's browser. The backend runs on Supabase, where the secret keys and rules are.
