// read-offer: the main AI feature. Reads an uploaded scholarship offer.
//
// 1. The browser has already uploaded the file to Storage. It sends { file_path }.
// 2. We check who the user is and whether they have an offer read left this month.
// 3. We send the file to OpenAI, which copies out the amounts and explains the offer.
// 4. Our own code (offerRules.ts) turns the amounts into dollars per year.
// 5. We save the offer as "needs_check". The family checks the numbers next.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { encodeBase64 } from "jsr:@std/encoding@1/base64";
import OpenAI from "npm:openai@6";
import {
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_SECRET_KEY,
} from "../_shared/supabaseKeys.ts";
import { corsHeaders, errorResponse, jsonResponse, UserError } from "../_shared/http.ts";
import { type AiOffer, toOfferNumbers } from "../_shared/offerRules.ts";
import { offerPrompt, offerSchema } from "./prompt.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
// OpenAI's replacement for gpt-4o-mini, which shuts down on January 14, 2027.
const OPENAI_MODEL = "gpt-6-luna";
const BUCKET = "offer-files";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  // The secret key skips Row Level Security. We use it only for the monthly limit.
  const admin = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  let userId: string | null = null;
  let readUsed = false;

  try {
    const { file_path } = await req.json();
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new UserError("Please sign in first.", 401);

    // This client acts as the signed-in user, so Row Level Security applies.
    const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      global: { headers: { Authorization: authHeader } },
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const {
      data: { user },
    } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
    if (!user) throw new UserError("Please sign in first.", 401);
    userId = user.id;

    if (typeof file_path !== "string" || !file_path.startsWith(`${user.id}/`)) {
      throw new UserError("This file is not yours.", 403);
    }

    // Storage's own rules also refuse files of other users.
    const { data: file, error: fileError } = await supabase.storage
      .from(BUCKET)
      .download(file_path);
    if (fileError || !file) throw new UserError("We couldn't open the uploaded file.");

    const { data: player } = await supabase
      .from("player_profiles")
      .select("language")
      .eq("user_id", user.id)
      .maybeSingle();

    // Use up one offer read. If none is left, stop before paying for the AI.
    const { data: allowed, error: limitError } = await admin.rpc("use_offer_read", {
      p_user_id: user.id,
    });
    if (limitError) throw limitError;
    if (!allowed) {
      throw new UserError(
        "You have used all your offer reads this month. Upgrade to Premium, or type the numbers in yourself.",
        402
      );
    }
    readUsed = true;

    // Send the file to OpenAI. PDFs and pictures are sent in slightly different ways.
    const dataUrl = `data:${file.type};base64,${encodeBase64(await file.arrayBuffer())}`;
    const filePart =
      file.type === "application/pdf"
        ? { type: "file" as const, file: { filename: "offer.pdf", file_data: dataUrl } }
        : { type: "image_url" as const, image_url: { url: dataUrl } };

    const openai = new OpenAI({ apiKey: Deno.env.get("OPENAI_API_KEY") });
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      reasoning_effort: "low",
      messages: [
        { role: "system", content: offerPrompt(player?.language ?? "English") },
        {
          role: "user",
          content: [filePart, { type: "text", text: "Read this scholarship offer." }],
        },
      ],
      // The answer must have exactly the fields in offerSchema.
      response_format: { type: "json_schema", json_schema: offerSchema },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) throw new UserError("The AI couldn't read this file. Try a clearer copy.");
    const ai = JSON.parse(content) as AiOffer;
    if (!ai.is_offer) {
      throw new UserError("This doesn't look like a scholarship offer. Try another file.");
    }

    const { data: offer, error: insertError } = await supabase
      .from("offers")
      .insert({
        ...toOfferNumbers(ai),
        file_path,
        status: "needs_check",
        summary: ai.summary,
        conditions: ai.conditions,
        missing: ai.missing,
        coach_questions: ai.coach_questions,
      })
      .select("offer_id")
      .single();
    if (insertError) throw insertError;

    return jsonResponse({ offer_id: offer.offer_id });
  } catch (error) {
    if (readUsed && userId) {
      await admin.rpc("return_offer_read", { p_user_id: userId });
    }
    return errorResponse("read-offer", error);
  }
});
