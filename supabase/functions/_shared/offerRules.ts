// Turns what the AI read in an offer into yearly dollar amounts.
//
// The AI only copies what the document says ("60% of tuition", "$9,000 per semester").
// This ordinary code does all the arithmetic, so the same offer always gives the same
// numbers and we can test it (tests/unit/offerRules.test.ts).

export type Period = "year" | "semester" | "four_years" | "one_time" | "unclear";

export interface AiCost {
  kind: "total" | "tuition" | "fees" | "housing_meals" | "insurance" | "books" | "travel" | "other";
  amount: number;
  period: Period;
  // Is this cost already part of a total that the offer gives?
  included_in_total: boolean;
  quote: string;
}

export interface AiAid {
  kind: "athletic" | "academic" | "other";
  // An offer gives an amount or a percentage. The other one is null.
  amount: number | null;
  percent: number | null;
  percent_of: "tuition" | "total" | "unclear" | null;
  period: Period;
  quote: string;
}

export interface AiOffer {
  is_offer: boolean;
  college: string;
  currency: string;
  costs: AiCost[];
  aid: AiAid[];
  years_guaranteed: number | null;
  summary: string;
  conditions: string[];
  missing: string[];
  coach_questions: string[];
}

export interface OfferNumbers {
  college: string;
  cost_per_year: number;
  extras_per_year: number;
  athletic_per_year: number;
  academic_per_year: number;
  other_aid_per_year: number;
  years_guaranteed: number | null;
  warnings: string[];
  evidence: { label: string; quote: string }[];
}

const MAX_AMOUNT = 1_000_000;

function money(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? value : 0;
  return Math.round(Math.min(Math.max(n, 0), MAX_AMOUNT) * 100) / 100;
}

// How much is this per school year?
export function perYear(amount: number, period: Period): number {
  if (period === "semester") return money(amount * 2);
  if (period === "four_years") return money(amount / 4);
  if (period === "one_time") return 0; // not a yearly amount: reported as a warning
  return money(amount);
}

const COST_LABELS: Record<AiCost["kind"], string> = {
  total: "Total cost",
  tuition: "Tuition",
  fees: "Fees",
  housing_meals: "Housing and meals",
  insurance: "Health insurance",
  books: "Books",
  travel: "Travel",
  other: "Other cost",
};
const AID_LABELS: Record<AiAid["kind"], string> = {
  athletic: "Athletic scholarship",
  academic: "Academic scholarship",
  other: "Other aid",
};
// Costs that belong to the college bill. The rest are "extras".
const COLLEGE_BILL = ["tuition", "fees", "housing_meals"];

export function toOfferNumbers(ai: AiOffer): OfferNumbers {
  const warnings: string[] = [];
  const evidence: { label: string; quote: string }[] = [];

  if (ai.currency && ai.currency.toUpperCase() !== "USD") {
    warnings.push(
      `The offer seems to use ${ai.currency}, not US dollars. Change the amounts to US dollars.`
    );
  }

  const note = (label: string, quote: string) => {
    if (quote) evidence.push({ label, quote: quote.slice(0, 300) });
  };
  const checkPeriod = (label: string, period: Period) => {
    if (period === "one_time") {
      warnings.push(`${label}: this is paid once, so it is not in the yearly numbers.`);
    }
    if (period === "unclear") {
      warnings.push(`${label}: the offer doesn't say for what period. We counted it per year.`);
    }
  };

  // --- Costs ---
  const total = ai.costs.find((c) => c.kind === "total");
  let cost = total ? perYear(total.amount, total.period) : 0;
  let tuition = 0;
  let extras = 0;
  for (const c of ai.costs) {
    const label = COST_LABELS[c.kind];
    const yearly = perYear(c.amount, c.period);
    note(label, c.quote);
    checkPeriod(label, c.period);
    if (c.kind === "tuition") tuition += yearly;
    if (c.kind === "total") continue;
    if (total && c.included_in_total) continue; // already counted in the total
    if (!total && COLLEGE_BILL.includes(c.kind)) cost += yearly;
    else extras += yearly;
  }
  if (cost === 0) {
    warnings.push("The offer doesn't give the college's yearly cost. Look it up and type it in.");
  }

  // --- Scholarships ---
  const aid = { athletic: 0, academic: 0, other: 0 };
  for (const a of ai.aid) {
    const label = AID_LABELS[a.kind];
    note(label, a.quote);
    if (a.amount !== null) {
      checkPeriod(label, a.period);
      aid[a.kind] += perYear(a.amount, a.period);
    } else if (a.percent !== null) {
      const percent = Math.min(Math.max(a.percent, 0), 100);
      const base =
        a.percent_of === "tuition" ? tuition : a.percent_of === "total" ? cost : 0;
      if (base > 0) {
        aid[a.kind] += (base * percent) / 100;
      } else {
        const what = a.percent_of === "tuition" ? "tuition" : "the total cost";
        warnings.push(
          a.percent_of === "unclear" || a.percent_of === null
            ? `${label}: the offer says ${percent}%, but not of what. Ask the coach, then type in the amount.`
            : `${label}: the offer says ${percent}% of ${what}, but doesn't give that price. Type in the amount.`
        );
      }
    }
  }

  const years = ai.years_guaranteed;
  return {
    college: (ai.college ?? "").trim().slice(0, 200),
    cost_per_year: money(cost),
    extras_per_year: money(extras),
    athletic_per_year: money(aid.athletic),
    academic_per_year: money(aid.academic),
    other_aid_per_year: money(aid.other),
    years_guaranteed:
      typeof years === "number" && years >= 1 ? Math.min(Math.floor(years), 4) : null,
    warnings,
    evidence,
  };
}
