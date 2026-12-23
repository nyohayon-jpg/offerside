import { usd } from "@/lib/format";

// One horizontal bar: the four-year price, with the family's budget as a line across it.
export function BudgetBar({
  total,
  budget,
  highest,
}: {
  total: number;
  budget: number;
  highest: number; // The longest bar on the page, so that all bars can be compared.
}) {
  const percent = (amount: number) => `${highest > 0 ? (amount / highest) * 100 : 0}%`;
  return (
    <div
      role="img"
      aria-label={`${usd(total)} over four years${budget > 0 ? `, budget ${usd(budget)}` : ""}`}
      className="relative h-3 rounded-r bg-foreground/5"
    >
      <div className="h-3 rounded-r bg-pitch-600" style={{ width: percent(total) }} />
      {budget > 0 && (
        <div
          className="absolute -inset-y-1.5 border-l-[1.5px] border-dashed border-foreground/80"
          style={{ left: percent(budget) }}
        />
      )}
    </div>
  );
}
