// chat: answers questions about the signed-in player's own offers.
//
// 1. The browser sends the last messages: { messages: [{ role, content }], offer_id? }.
// 2. We check who the user is and whether they have a chat question left this month.
// 3. We load their offers and work out the true cost with our own code.
// 4. OpenAI writes the answer from those facts. We don't save the conversation.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import OpenAI from "npm:openai@6";
import {
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_SECRET_KEY,
} from "../_shared/supabaseKeys.ts";
import { corsHeaders, errorResponse, jsonResponse, UserError } from "../_shared/http.ts";
import { chatPrompt } from "./prompt.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const OPENAI_MODEL = "gpt-6-luna";
const MAX_MESSAGES = 12;
const MAX_LETTERS = 2000;
const MAX_OFFERS = 5;

interface Message {
  role: "user" | "assistant";
  content: string;
}

// The browser can send anything, so keep only what we expect.
function readMessages(input: unknown): Message[] {
  if (!Array.isArray(input)) throw new UserError("Type a question first.");
  const messages = input
    .filter(
      (m) =>
        (m?.role === "user" || m?.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_LETTERS) }));
  if (messages.at(-1)?.role !== "user") throw new UserError("Type a question first.");
  return messages;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  // The secret key skips Row Level Security. We use it only for the monthly limit.
  const admin = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  let userId: string | null = null;
  let questionUsed = false;

  try {
    const body = await req.json();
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

    const messages = readMessages(body.messages);

    // On an offer's page, the chat is about that offer. Elsewhere it knows the newest.
    let offersQuery = supabase
      .from("offers")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(MAX_OFFERS);
    if (typeof body.offer_id === "string") {
      offersQuery = offersQuery.eq("offer_id", body.offer_id);
    }
    const [offersResult, playerResult] = await Promise.all([
      offersQuery,
      supabase.from("player_profiles").select("*").maybeSingle(),
    ]);
    if (offersResult.error) throw offersResult.error;
    if (playerResult.error) throw playerResult.error;

    // Use up one question. If none is left, stop before paying for the AI.
    const { data: allowed, error: limitError } = await admin.rpc("use_chat_message", {
      p_user_id: user.id,
    });
    if (limitError) throw limitError;
    if (!allowed) {
      throw new UserError(
        "You have used all your chat questions this month. Premium has 200 a month.",
        402
      );
    }
    questionUsed = true;

    const openai = new OpenAI({ apiKey: Deno.env.get("OPENAI_API_KEY") });
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      reasoning_effort: "low",
      max_completion_tokens: 2000,
      messages: [
        { role: "system", content: chatPrompt(playerResult.data, offersResult.data) },
        ...messages,
      ],
    });

    const answer = completion.choices[0]?.message?.content?.trim();
    if (!answer) throw new UserError("The AI had no answer. Please ask again.");
    return jsonResponse({ answer });
  } catch (error) {
    if (questionUsed && userId) {
      await admin.rpc("return_chat_message", { p_user_id: userId });
    }
    return errorResponse("chat", error);
  }
});
