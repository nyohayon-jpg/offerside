# Working on Offerside with Claude Code

Offerside is a class project: a Next.js app that explains American college soccer scholarship offers to families abroad. See `README.md` for the parts and `docs/design-document.md` for the business.

## How to work with the team

- The team are business students. Explain steps in plain English, one at a time, and explain a technical term the first time you use it.
- They must understand the whole project for an oral exam. Prefer simple code over clever code.
- Ask before deleting files, changing accounts or spending money.
- When the app changes, update `docs/design-document.md` so that it describes the real app.

## Secret keys

- Never ask for a key in the chat, print one or commit one. Keys belong only in `.env.local` and in Supabase's Edge Function secrets.
- Use only Stripe test keys (`sk_test_`).
- Never commit a real person's offer. Use the invented ones in `samples/`.

## Rules in the code

- The AI copies amounts from the offer. Only `offerRules.ts` and `trueCost.ts` in `supabase/functions/_shared/` calculate. The chat gets their results as facts.
- Users must never be able to change `profiles`: it holds their plan. What the player may edit is in `player_profiles`.
- Every new table needs Row Level Security and its own `grant` lines (see `6_table_permissions.sql`). Without them, Supabase answers "permission denied".
- Don't edit a migration that has already been pushed to Supabase. Add a new one with the next number.
- Run the Supabase CLI as `npx supabase ...`. Don't run `supabase init` or `supabase start`.

## Checks

`npm test`, `npm run lint` and `npm run build` must pass before a push.
