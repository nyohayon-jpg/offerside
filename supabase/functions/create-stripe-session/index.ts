// create-stripe-session: opens Stripe's payment page (free users) or Stripe's page for
// managing a subscription (Premium users). Adapted from the class task app.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import Stripe from "npm:stripe@17";
import { SUPABASE_SECRET_KEY } from "../_shared/supabaseKeys.ts";
import { corsHeaders, errorResponse, jsonResponse, UserError } from "../_shared/http.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
    // This is a class project: refuse to work with a key that takes real money.
    if (!stripeKey.startsWith("sk_test_")) {
      throw new Error("STRIPE_SECRET_KEY must be a test key (sk_test_...)");
    }
    const stripe = new Stripe(stripeKey, {
      httpClient: Stripe.createFetchHttpClient(),
    });

    const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const {
      data: { user },
    } = await supabase.auth.getUser(token);
    if (!user) throw new UserError("Please sign in first.", 401);

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("name, stripe_customer_id, subscription_plan")
      .eq("user_id", user.id)
      .single();
    if (profileError) throw profileError;

    // The first time, create a customer in Stripe and remember its ID. The webhook
    // uses this ID to know which user paid.
    let customerId = profile.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create(
        {
          email: user.email,
          name: profile.name ?? undefined,
          metadata: { user_id: user.id },
        },
        // If the user clicks twice, Stripe still creates only one customer.
        { idempotencyKey: `customer-${user.id}` }
      );
      customerId = customer.id;
      const { error } = await supabase
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("user_id", user.id);
      if (error) throw error;
    }

    const origin = req.headers.get("origin") ?? "http://localhost:3000";
    const session =
      profile.subscription_plan === "premium"
        ? await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: `${origin}/profile`,
          })
        : await stripe.checkout.sessions.create({
            customer: customerId,
            line_items: [{ price: Deno.env.get("STRIPE_PRICE_ID"), quantity: 1 }],
            mode: "subscription",
            success_url: `${origin}/profile?success=true`,
            cancel_url: `${origin}/profile?canceled=true`,
          });

    return jsonResponse({ url: session.url });
  } catch (error) {
    return errorResponse("create-stripe-session", error);
  }
});
