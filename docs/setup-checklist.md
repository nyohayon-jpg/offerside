# Offerside: account setup checklist

Only the team can do these steps, because they use your accounts and secret keys. You did the same steps for the task app, so the class notes help if a screen looks different.

**Keep keys safe.** Save them in a private place on your computer. Never paste them into chat, GitHub or a shared document. Names in `code` are the exact names the app expects.

## Do these now

### 1. Supabase (database, sign-in, files)
- [ ] Create a new project called `offerside`. The free plan [allows 2 active projects](https://supabase.com/pricing.md). If you already have 2, pause one that you do not need for class.
- [ ] Save the database password.
- [ ] Save the project address, `https://PROJECT.supabase.co`, and the publishable key, which starts with `sb_publishable_`. You find the key in **Project Settings > API Keys**.

### 2. Google (sign-in)
- [ ] In [Google Cloud](https://console.cloud.google.com), create a project called `offerside`.
- [ ] Fill in the app name and your email, and choose **External** as the audience.
- [ ] Create an OAuth client of type **Web application**.
- [ ] As the redirect address, enter `https://PROJECT.supabase.co/auth/v1/callback`, with your own project address.
- [ ] In the audience settings, choose **Publish app**, so [any Google account can sign in](https://support.google.com/cloud/answer/15549945?hl=en), including your instructor's.
- [ ] In Supabase, open **Authentication > Providers > Google**, turn it on, and paste the client ID and client secret.

### 3. OpenAI (offer reader)
- [ ] Create a new API key called `offerside`.
- [ ] Check that the account has credit. Without credit, the main feature fails.
- [ ] In Supabase, open **Edge Functions > Secrets** and add it as `OPENAI_API_KEY`.

### 4. Stripe (test payments)
- [ ] Switch to **test mode** first. Test keys start with `sk_test_`. Never use a key that starts with `sk_live_`.
- [ ] Create a product called "Offerside Premium" with a price of $15 every month.
- [ ] In the Supabase secrets, add the test key as `STRIPE_SECRET_KEY` and the price ID, which starts with `price_`, as `STRIPE_PRICE_ID`.

### 5. Vercel (public website)
- [ ] Check that you can sign in with your GitHub account.

## Do these after the code exists

- [ ] **Vercel:** import the new GitHub repository. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, then deploy.
- [ ] **Supabase:** in **Authentication > URL Configuration**, set the site address to your Vercel address. Add `http://localhost:3000/**` and your Vercel address followed by `/**` as redirect addresses.
- [ ] **Stripe:** in test mode, add a webhook to `https://PROJECT.supabase.co/functions/v1/stripe-webhook` with the events `checkout.session.completed`, `customer.subscription.updated` and `customer.subscription.deleted`. Save its signing secret in Supabase as `STRIPE_WEBHOOK_SECRET`.
- [ ] **Stripe:** save the customer portal settings once in test mode, so that "Manage subscription" opens.

## Before and after you submit

- [ ] Sign in on a phone with an account that is not on the team.
- [ ] Make sure your instructor can open the GitHub repository. If it is private, invite them or make it public.
- [ ] Open and use the app every few days until it is graded. Supabase [pauses free projects after one week without activity](https://supabase.com/pricing.md), and the app stops working while paused.
