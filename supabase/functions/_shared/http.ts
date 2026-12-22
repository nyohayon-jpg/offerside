// Small helpers that every Edge Function called by the browser uses.

// CORS: lets the website (on Vercel) call these functions (on Supabase).
export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

export function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// An error whose message is safe and useful to show to the user.
export class UserError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

// Shows UserErrors as they are, and hides the details of any other error.
export function errorResponse(where: string, error: unknown) {
  if (error instanceof UserError) {
    return jsonResponse({ error: error.message }, error.status);
  }
  const message = (error as { message?: string })?.message ?? String(error);
  console.error(`Error in ${where}:`, message);
  return jsonResponse({ error: "Something went wrong. Please try again." }, 500);
}
