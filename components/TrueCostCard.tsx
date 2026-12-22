import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { local, usd } from "@/lib/format";
import { shortfall, trueCost } from "@/lib/trueCost";
import { ExchangeRate, Offer, PlayerProfile } from "@/types/models";

export function TrueCostCard({
  offer,
  player,
  rate,
}: {
  offer: Offer;
  player: PlayerProfile | null;
  rate: ExchangeRate | null;
}) {
  const result = trueCost(offer);
  // The two cases are the same when the money is promised for all four years.
  const showBoth = result.promisedYears < 4 && result.aidPerYear > 0;
  const missing = player ? shortfall(result.totalRenewed, player.budget_per_year) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>What your family pays over four years</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <p className="text-4xl font-bold text-green-900">{usd(result.totalRenewed)}</p>
          <p className="text-muted-foreground">{local(result.totalRenewed, rate)}</p>
          {showBoth && (
            <p className="mt-2 text-sm">
              This is only true if the scholarships are renewed every year. If they stop
              after year {result.promisedYears}, your family pays{" "}
              <strong>{usd(result.totalNotRenewed)}</strong>.
              {offer.years_guaranteed === null &&
                " The offer doesn't say how long the money is promised, so ask the coach."}
            </p>
          )}
        </div>

        {player ? (
          <p
            className={`rounded-md border p-3 text-sm ${
              missing > 0 ? "border-red-300 bg-red-50" : "border-green-300 bg-green-50"
            }`}
          >
            Your budget is {usd(player.budget_per_year * 4)} over four years.{" "}
            <strong>
              {missing > 0
                ? `You would be ${usd(missing)} short${
                    rate && rate.currency !== "USD" ? ` (${local(missing, rate)})` : ""
                  }.`
                : "This offer fits your budget, if it is renewed."}
            </strong>
          </p>
        ) : (
          <p className="text-sm">
            <Link href="/player" className="underline">
              Add your family budget
            </Link>{" "}
            to see whether this offer fits.
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th className="py-2 text-left font-medium">Year</th>
                <th className="py-2 pl-3 font-medium">Cost</th>
                <th className="py-2 pl-3 font-medium">You pay</th>
                {showBoth && <th className="py-2 pl-3 font-medium">If not renewed</th>}
              </tr>
            </thead>
            <tbody>
              {result.years.map((y) => (
                <tr key={y.year} className="border-b">
                  <td className="py-2 text-left">{y.year}</td>
                  <td className="py-2 pl-3">{usd(y.cost)}</td>
                  <td className="py-2 pl-3">{usd(y.renewed)}</td>
                  {showBoth && <td className="py-2 pl-3">{usd(y.notRenewed)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          Scholarships counted: {usd(result.aidPerYear)} a year. We assume the college&apos;s
          cost rises {offer.cost_growth_pct}% a year and the scholarships stay the same.
          {rate &&
            rate.currency !== "USD" &&
            ` Exchange rate from ${rate.rate_date}. It will change.`}
        </p>
      </CardContent>
    </Card>
  );
}
