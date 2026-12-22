// stripe-webhook: Stripe calls this after a payment or a cancellation, and we switch the
// user's plan. Adapted from the class task app.
//
// No user is signed in here, so "verify_jwt" is off for this function in config.toml.
// Instead we check Stripe's signature, which proves that the message came from Stripe.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import Stripe from "npm:stripe@17";
import { SUPABASE_SECRET_KEY } from "../_shared/supabaseKeys.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const cryptoProvider = Stripe.createSubtleCryptoProvider();

Deno.serve(async (req) => {
  const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
    httpClient: Stripe.createFetchHttpClient(),
  });

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      await req.text(),
      req.headers.get("Stripe-Signature") ?? "",
      Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "",
      undefined,
      cryptoProvider
    );
  } catch (error) {
    console.error("Not a valid Stripe message:", (error as Error).message);
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    let customer: unknown = null;
    let plan: "free" | "premium" | null = null;

    if (event.type === "checkout.session.completed") {
      customer = event.data.object.customer;
      plan = "premium";
    } else if (event.type === "customer.subscription.updated") {
      const { status } = event.data.object;
      customer = event.data.object.customer;
      plan = status === "active" || status === "trialing" ? "premium" : "free";
    } else if (event.type === "customer.subscription.deleted") {
      customer = event.data.object.customer;
      plan = "free";
    }

    if (plan) {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { error } = await supabase
        .from("profiles")
        .update({ subscription_plan: plan, updated_at: new Date().toISOString() })
        .eq("stripe_customer_id", customer);
      if (error) throw error;
    }
    return new Response(JSON.stringify({ received: true }));
  } catch (error) {
    // Status 500 tells Stripe to send the message again later.
    console.error("Error in stripe-webhook:", (error as Error).message);
    return new Response("Could not update the plan", { status: 500 });
  }
});
