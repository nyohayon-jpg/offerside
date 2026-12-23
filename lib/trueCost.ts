// The calculation lives with the backend, because the AI chat uses it too. The website
// and the chat can then never show two different answers.
export * from "@/supabase/functions/_shared/trueCost";
