import { ExchangeRate } from "@/types/models";

// Today's exchange rates from the European Central Bank, through the free Frankfurter
// service (https://frankfurter.dev). The bank publishes new rates every working day.
export const CURRENCIES = [
  "AUD", "BRL", "CAD", "DKK", "EUR", "GBP", "ILS",
  "JPY", "KRW", "MXN", "NOK", "SEK", "USD", "ZAR",
];

interface FrankfurterRate {
  date: string;
  quote: string;
  rate: number;
}

// Turns Frankfurter's answer into our own form. Skips anything that isn't a real rate.
export function toRates(answer: FrankfurterRate[]): ExchangeRate[] {
  return answer
    .filter((r) => CURRENCIES.includes(r.quote) && r.rate > 0)
    .map((r) => ({ currency: r.quote, per_usd: r.rate, rate_date: r.date }));
}

// The page never waits for this: the service is sometimes slow.
// Returns an empty list if the service doesn't answer. The page then uses the rates
// saved in our database.
export async function fetchLiveRates(): Promise<ExchangeRate[]> {
  try {
    const quotes = CURRENCIES.filter((c) => c !== "USD").join(",");
    const response = await fetch(
      `https://api.frankfurter.dev/v2/rates?base=USD&providers=ECB&quotes=${quotes}`,
      { signal: AbortSignal.timeout(20000) }
    );
    if (!response.ok) return [];
    return toRates(await response.json());
  } catch {
    return [];
  }
}

// Live rates win. A currency without a live rate keeps the saved one.
export function mergeRates(saved: ExchangeRate[], live: ExchangeRate[]): ExchangeRate[] {
  return saved.map((s) => live.find((l) => l.currency === s.currency) ?? s);
}
