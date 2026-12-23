// The shape of each database table. Keep in step with supabase/migrations.

export interface Profile {
  user_id: string;
  name: string | null;
  subscription_plan: "free" | "premium";
  offers_limit: number;
  stripe_customer_id: string | null;
}

// The profile plus things that are stored elsewhere.
export type User = Profile & {
  email: string;
  offers_read: number;
  chat_messages: number;
};

export interface PlayerProfile {
  user_id: string;
  team: "men" | "women";
  position: "goalkeeper" | "defender" | "midfielder" | "forward";
  soccer_level: number;
  grades_level: number;
  english_level: number;
  budget_per_year: number;
  currency: string;
  language: string;
}

export interface Program {
  program_id: number;
  name: string;
  state: string;
  division: string;
  athletic_aid: boolean;
  cost_per_year: number;
  cost_school_year: string;
  soccer_level: number;
  study_level: number;
  source_url: string;
  checked_on: string;
}

export interface ExchangeRate {
  currency: string;
  per_usd: number;
  rate_date: string;
}

export interface Offer {
  offer_id: string;
  user_id: string;
  college: string;
  file_path: string | null;
  status: "needs_check" | "confirmed";
  cost_per_year: number;
  extras_per_year: number;
  athletic_per_year: number;
  academic_per_year: number;
  other_aid_per_year: number;
  years_guaranteed: number | null;
  cost_growth_pct: number;
  summary: string;
  conditions: string[];
  missing: string[];
  coach_questions: string[];
  warnings: string[];
  evidence: { label: string; quote: string }[];
  created_at: string;
}

// One college from the US government's data. Comes from the college-data function.
export type { College } from "@/supabase/functions/_shared/collegeRules";
