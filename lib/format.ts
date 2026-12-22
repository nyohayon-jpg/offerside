import { ExchangeRate } from "@/types/models";

export function usd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

// The amount in the family's currency, or "" if that is US dollars.
export function local(amount: number, rate: ExchangeRate | null): string {
  if (!rate || rate.currency === "USD") return "";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: rate.currency,
    currencyDisplay: "code",
    maximumFractionDigits: 0,
  }).format(amount * rate.per_usd);
}
