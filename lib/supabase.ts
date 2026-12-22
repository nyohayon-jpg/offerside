import { createBrowserClient } from "@supabase/ssr";

// The browser's connection to Supabase. Both values are public: what a user may see is
// decided by Row Level Security in the database, not by hiding this key.
export function getSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}

// Calls one of our Edge Functions as the signed-in user.
export async function callFunction<T>(name: string, body: object = {}): Promise<T> {
  const {
    data: { session },
  } = await getSupabase().auth.getSession();
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/${name}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.access_token ?? ""}`,
      },
      body: JSON.stringify(body),
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error) {
    throw new Error(data.error ?? "Something went wrong. Please try again.");
  }
  return data as T;
}
