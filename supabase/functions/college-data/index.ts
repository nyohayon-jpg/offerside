// college-data: real numbers about American colleges, from the US government's College
// Scorecard (https://collegescorecard.ed.gov). The browser sends { search: "tulsa" }.
// This runs here, and not in the browser, so that visitors can't copy our key.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { SUPABASE_PUBLISHABLE_KEY } from "../_shared/supabaseKeys.ts";
import { corsHeaders, errorResponse, jsonResponse, UserError } from "../_shared/http.ts";
import { SCORECARD_FIELDS, toCollege } from "../_shared/collegeRules.ts";

const SCORECARD_URL =
  Deno.env.get("SCORECARD_URL") ?? "https://api.data.gov/ed/collegescorecard/v1/schools";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      SUPABASE_PUBLISHABLE_KEY,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const {
      data: { user },
    } = await supabase.auth.getUser(token);
    if (!user) throw new UserError("Please sign in first.", 401);

    const { search } = await req.json();
    if (typeof search !== "string" || search.trim().length < 3 || search.length > 80) {
      throw new UserError("Type at least 3 letters of the college's name.");
    }

    const query = new URLSearchParams({
      api_key: Deno.env.get("SCORECARD_API_KEY") ?? "",
      "school.search": search.trim(),
      // 2 and 3 = colleges that mostly give two-year and four-year degrees.
      "school.degrees_awarded.predominant": "2,3",
      "school.operating": "1",
      fields: SCORECARD_FIELDS,
      per_page: "12",
    });
    const response = await fetch(`${SCORECARD_URL}?${query}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (response.status === 429) {
      throw new UserError("Too many searches right now. Please try again in an hour.", 429);
    }
    // Only the status goes to the log: the address contains our key.
    if (!response.ok) throw new Error(`College Scorecard answered ${response.status}`);

    const { results } = await response.json();
    return jsonResponse({ colleges: results.map(toCollege) });
  } catch (error) {
    return errorResponse("college-data", error);
  }
});
