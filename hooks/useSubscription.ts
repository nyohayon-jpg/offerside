import { useState } from "react";
import { callFunction } from "@/lib/supabase";

// Opens Stripe: the payment page for free users, "manage subscription" for Premium.
export function useSubscription() {
  const [error, setError] = useState<string | null>(null);
  const [isOpening, setIsOpening] = useState(false);

  const manageSubscription = async () => {
    setError(null);
    setIsOpening(true);
    try {
      const { url } = await callFunction<{ url: string }>("create-stripe-session");
      window.location.href = url;
    } catch (error: any) {
      setError(error.message);
      setIsOpening(false);
    }
  };

  return { manageSubscription, isOpening, error };
}
