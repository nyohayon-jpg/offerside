import { AiOffer, perYear, toOfferNumbers } from "@/supabase/functions/_shared/offerRules";

const base: AiOffer = {
  is_offer: true,
  college: " Example College ",
  currency: "USD",
  costs: [],
  aid: [],
  years_guaranteed: null,
  summary: "",
  conditions: [],
  missing: [],
  coach_questions: [],
};
const cost = (c: Partial<AiOffer["costs"][0]>) => ({
  kind: "total" as const, amount: 0, period: "year" as const,
  included_in_total: false, quote: "", ...c,
});
const aid = (a: Partial<AiOffer["aid"][0]>) => ({
  kind: "athletic" as const, amount: null, percent: null, percent_of: null,
  period: "year" as const, quote: "", ...a,
});

test("changes other periods to one year", () => {
  expect(perYear(9000, "semester")).toBe(18000);
  expect(perYear(40000, "four_years")).toBe(10000);
  expect(perYear(500, "one_time")).toBe(0);
});

test("uses the total and doesn't count its parts twice", () => {
  const n = toOfferNumbers({
    ...base,
    costs: [
      cost({ amount: 48000 }),
      cost({ kind: "tuition", amount: 30000, included_in_total: true }),
      cost({ kind: "insurance", amount: 2500 }),
    ],
  });
  expect(n.college).toBe("Example College");
  expect(n.cost_per_year).toBe(48000);
  expect(n.extras_per_year).toBe(2500);
});

test("adds up the college bill when there is no total", () => {
  const n = toOfferNumbers({
    ...base,
    costs: [
      cost({ kind: "tuition", amount: 15000, period: "semester" }),
      cost({ kind: "housing_meals", amount: 12000 }),
      cost({ kind: "books", amount: 800 }),
    ],
  });
  expect(n.cost_per_year).toBe(42000);
  expect(n.extras_per_year).toBe(800);
});

test("works out a percentage of tuition, not of the whole cost", () => {
  const n = toOfferNumbers({
    ...base,
    costs: [
      cost({ amount: 48000 }),
      cost({ kind: "tuition", amount: 30000, included_in_total: true }),
    ],
    aid: [aid({ percent: 60, percent_of: "tuition" })],
  });
  expect(n.athletic_per_year).toBe(18000);
  expect(n.warnings).toEqual([]);
});

test("warns instead of guessing when the offer doesn't say 60% of what", () => {
  const n = toOfferNumbers({
    ...base,
    costs: [cost({ amount: 48000 })],
    aid: [aid({ percent: 60, percent_of: "unclear" })],
  });
  expect(n.athletic_per_year).toBe(0);
  expect(n.warnings[0]).toContain("60%, but not of what");
});

test("warns about a missing cost and about another currency", () => {
  const n = toOfferNumbers({ ...base, currency: "EUR" });
  expect(n.warnings).toHaveLength(2);
});
