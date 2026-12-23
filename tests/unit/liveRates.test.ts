import { mergeRates, toRates } from "@/lib/liveRates";

const saved = [
  { currency: "EUR", per_usd: 0.9, rate_date: "2026-12-01" },
  { currency: "USD", per_usd: 1, rate_date: "2026-12-01" },
];

test("live rates replace the saved ones", () => {
  const live = toRates([{ date: "2026-12-22", quote: "EUR", rate: 0.93545 }]);
  expect(mergeRates(saved, live)).toEqual([
    { currency: "EUR", per_usd: 0.93545, rate_date: "2026-12-22" },
    saved[1],
  ]);
});

test("without live rates, the saved ones stay", () => {
  expect(mergeRates(saved, [])).toEqual(saved);
});
