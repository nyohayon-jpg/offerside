import { shortfall, trueCost } from "@/lib/trueCost";

// The invented example in the design document.
const offer = {
  cost_per_year: 48000,
  extras_per_year: 0,
  athletic_per_year: 18000,
  academic_per_year: 10000,
  other_aid_per_year: 0,
  years_guaranteed: null,
  cost_growth_pct: 3,
};

test("matches the example in the design document", () => {
  const result = trueCost(offer);
  expect(Math.round(result.totalRenewed)).toBe(88814);
  expect(Math.round(shortfall(result.totalRenewed, 15000))).toBe(28814);
});

test("counts one year of scholarship if the offer doesn't say how long", () => {
  const result = trueCost(offer);
  expect(result.promisedYears).toBe(1);
  // 200,814 in costs minus one year of 28,000.
  expect(Math.round(result.totalNotRenewed)).toBe(172814);
});

test("both cases are the same when four years are promised", () => {
  const result = trueCost({ ...offer, years_guaranteed: 4 });
  expect(result.totalNotRenewed).toBe(result.totalRenewed);
});

test("extra costs are added, and also rise", () => {
  const result = trueCost({ ...offer, extras_per_year: 1000, cost_growth_pct: 0 });
  expect(result.totalRenewed).toBe(4 * (48000 + 1000 - 28000));
});

test("a scholarship bigger than the cost doesn't make the cost negative", () => {
  const result = trueCost({ ...offer, athletic_per_year: 90000 });
  expect(result.totalRenewed).toBe(0);
});
