import { usd } from "@/lib/format";
import { TrueCost } from "@/lib/trueCost";

// Four columns, one for each year, with the family's budget as a line across them.
// Everything above the line is money the family doesn't have.
export function CostChart({
  cost,
  budgetPerYear,
  showIfStops,
}: {
  cost: TrueCost;
  budgetPerYear: number;
  showIfStops: boolean;
}) {
  const highest = Math.max(
    ...cost.years.map((y) => (showIfStops ? y.notRenewed : y.renewed)),
    budgetPerYear
  );
  const percent = (amount: number) =>
    highest > 0 ? `${(amount / (highest * 1.12)) * 100}%` : "0%";
  const hasBudget = budgetPerYear > 0;

  return (
    <figure>
      <div className="relative h-44 border-b border-foreground/20 sm:h-52">
        <div className="absolute inset-0 grid grid-cols-4">
          {cost.years.map((y) => {
            const total = showIfStops ? y.notRenewed : y.renewed;
            const extra = total - y.renewed;
            const title = [
              `Year ${y.year}: you pay ${usd(y.renewed)}`,
              extra > 0 ? `${usd(total)} if the scholarships stop` : "",
              hasBudget ? `Budget ${usd(budgetPerYear)}` : "",
            ];
            return (
              <div
                key={y.year}
                title={title.filter(Boolean).join(". ")}
                className="group relative hover:bg-foreground/5"
              >
                <div
                  className="absolute bottom-0 left-1/2 w-6 -translate-x-1/2 rounded-t bg-pitch-600 transition-all duration-500"
                  style={{ height: percent(y.renewed) }}
                />
                {/* The 2px gap separates the two colors. */}
                <div
                  className="absolute left-1/2 mb-0.5 w-6 -translate-x-1/2 rounded-t bg-stops transition-all duration-500"
                  style={{ bottom: percent(y.renewed), height: percent(extra) }}
                />
                <p
                  className="absolute inset-x-0 mb-1 text-center text-xs font-semibold tabular-nums transition-all duration-500"
                  style={{ bottom: percent(total) }}
                >
                  <span className="rounded bg-white px-1">{usd(total)}</span>
                </p>
              </div>
            );
          })}
        </div>
        {hasBudget && (
          <div
            className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-foreground/70 transition-all duration-300"
            style={{ bottom: percent(budgetPerYear) }}
          />
        )}
      </div>
      <div className="mt-1 grid grid-cols-4 text-center text-xs text-muted-foreground">
        {cost.years.map((y) => (
          <span key={y.year}>Year {y.year}</span>
        ))}
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs">
        <span className="flex items-center gap-1.5">
          <i className="h-2.5 w-2.5 rounded-sm bg-pitch-600" /> You pay
        </span>
        {showIfStops && (
          <span className="flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-sm bg-stops" /> Extra if the scholarships stop
          </span>
        )}
        {hasBudget && (
          <span className="flex items-center gap-1.5">
            <i className="w-4 border-t-[1.5px] border-dashed border-foreground/70" /> Your
            budget, {usd(budgetPerYear)} a year
          </span>
        )}
      </figcaption>
    </figure>
  );
}
