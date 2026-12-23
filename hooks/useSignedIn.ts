import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

// Only answers "is someone signed in?". null means we don't know yet.
export function useSignedIn(): boolean | null {
  const [isSignedIn, setIsSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    // Supabase calls this once at the start, and again after signing in or out.
    const {
      data: { subscription },
    } = getSupabase().auth.onAuthStateChange((_event, session) => {
      setIsSignedIn(!!session);
    });
    return () => subscription.unsubscribe();
  }, []);

  return isSignedIn;
}
