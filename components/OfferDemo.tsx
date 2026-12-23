import { useEffect, useState } from "react";
import { CostChart } from "@/components/CostChart";
import { Verdict } from "@/components/Verdict";
import { local, usd } from "@/lib/format";
import { CURRENCIES, fetchLiveRates } from "@/lib/liveRates";
import { shortfall, trueCost } from "@/lib/trueCost";
import { ExchangeRate } from "@/types/models";

// An invented offer, the same as samples/1-clear-offer.pdf.
const COST = trueCost({
  cost_per_year: 48000,
  extras_per_year: 2500,
  athletic_per_year: 18000,
  academic_per_year: 10000,
  other_aid_per_year: 0,
  years_guaranteed: 1,
  cost_growth_pct: 3,
});

// The example on the home page. Visitors can change it without signing in.
export function OfferDemo() {
  const [budget, setBudget] = useState(15000);
  const [stops, setStops] = useState(false);
  const [currency, setCurrency] = useState("EUR");
  const [rates, setRates] = useState<ExchangeRate[]>([]);

  useEffect(() => {
    fetchLiveRates().then(setRates);
  }, []);

  const total = stops ? COST.totalNotRenewed : COST.totalRenewed;
  const rate = rates.find((r) => r.currency === currency) ?? null;

  return (
    <div className="rounded-2xl bg-white p-5 text-foreground sm:p-7">
      <p className="text-sm">
        <span className="font-semibold">A coach offers $28,000 a year.</span>{" "}
        <span className="text-muted-foreground">
          An invented example. Move the budget and see what happens.
        </span>
      </p>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div aria-live="polite">
          <p className="text-sm text-muted-foreground">Your family pays over four years</p>
          <p className="display text-4xl tabular-nums sm:text-5xl">{usd(total)}</p>
          <p className="mt-1 h-5 text-sm tabular-nums text-muted-foreground">
            {local(total, rate)}
          </p>
        </div>
        {rates.length > 0 && (
          <label className="text-xs text-muted-foreground">
            <span className="sr-only">Currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="h-9 rounded-lg border bg-white px-2 text-sm font-semibold text-foreground"
            >
              {CURRENCIES.filter((c) => c !== "USD").map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="mb-6 mt-3">
        <Verdict missing={shortfall(total, budget)} />
      </div>

      <CostChart cost={COST} budgetPerYear={budget} showIfStops={stops} />

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Family budget: {usd(budget)} a year
          <input
            type="range"
            min={5000}
            max={60000}
            step={1000}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="mt-2 block w-full accent-pitch-900"
          />
        </label>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm font-medium">
          <input
            type="checkbox"
            checked={stops}
            onChange={(e) => setStops(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-pitch-900"
          />
          The scholarships stop after year 1
        </label>
      </div>
      {rate && (
        <p className="mt-5 border-t pt-3 text-xs text-muted-foreground">
          Live rate from the European Central Bank, {rate.rate_date}: 1 USD ={" "}
          {rate.per_usd.toLocaleString("en-US", { maximumFractionDigits: 4 })} {currency}
        </p>
      )}
    </div>
  );
}
