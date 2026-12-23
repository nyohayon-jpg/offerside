"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BudgetBar } from "@/components/BudgetBar";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { Page } from "@/components/Page";
import { Shortlist } from "@/components/Shortlist";
import { Verdict } from "@/components/Verdict";
import { useDashboard } from "@/hooks/useOffers";
import { usePlayer } from "@/hooks/usePlayer";
import { local, usd } from "@/lib/format";
import { shortfall, trueCost } from "@/lib/trueCost";

export default function Dashboard() {
  const { offers, programs, isLoading, error } = useDashboard();
  const { player, rate, isLoading: isPlayerLoading } = usePlayer();

  if (isLoading || isPlayerLoading) {
    return (
      <Page>
        <LoadingSkeleton />
      </Page>
    );
  }

  // Checked offers first, cheapest at the top. Then the ones that still need a check.
  const rows = offers
    .map((offer) => ({ offer, cost: trueCost(offer) }))
    .sort((a, b) => {
      if (a.offer.status !== b.offer.status) return a.offer.status === "confirmed" ? -1 : 1;
      return a.cost.totalRenewed - b.cost.totalRenewed;
    });
  const confirmed = rows.filter((r) => r.offer.status === "confirmed");
  const budget = (player?.budget_per_year ?? 0) * 4;
  const highest = Math.max(budget, ...confirmed.map((r) => r.cost.totalRenewed)) * 1.05;

  return (
    <Page>
      <div className="space-y-16">
        {error && <p className="text-sm text-red-700">{error}</p>}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="display text-3xl sm:text-4xl">Your offers</h1>
            <Button asChild>
              <Link href="/offer">Add an offer</Link>
            </Button>
          </div>
          {rows.length === 0 ? (
            <Card className="mt-6">
              <CardContent className="p-8">
                <p className="text-lg font-bold">No offers yet</p>
                <p className="mt-1 text-muted-foreground">
                  Add one to see what it would cost your family over four years.
                </p>
              </CardContent>
            </Card>
          ) : (
            <ul className="mt-6 space-y-3">
              {rows.map(({ offer, cost }) => (
                <li key={offer.offer_id}>
                  <Link
                    href={`/offer?id=${offer.offer_id}`}
                    className="block rounded-2xl border bg-white p-5 transition-colors hover:border-pitch-600 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-2">
                        <p className="text-lg font-bold">
                          {offer.college || "Unnamed college"}
                        </p>
                        {offer.status !== "confirmed" ? (
                          <span className="inline-block rounded-md bg-yellowcard px-2.5 py-1 text-sm font-bold">
                            Check the numbers
                          </span>
                        ) : (
                          budget > 0 && (
                            <Verdict
                              missing={shortfall(
                                cost.totalRenewed,
                                player!.budget_per_year
                              )}
                            />
                          )
                        )}
                      </div>
                      {offer.status === "confirmed" && (
                        <div className="sm:text-right">
                          <p className="display text-3xl tabular-nums">
                            {usd(cost.totalRenewed)}
                          </p>
                          <p className="text-sm tabular-nums text-muted-foreground">
                            {local(cost.totalRenewed, rate) || "your family pays, 4 years"}
                          </p>
                        </div>
                      )}
                    </div>
                    {offer.status === "confirmed" && (
                      <div className="mt-5">
                        <BudgetBar
                          total={cost.totalRenewed}
                          budget={budget}
                          highest={highest}
                        />
                      </div>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {confirmed.length > 0 && (
            <p className="mt-3 text-xs text-muted-foreground">
              What your family pays over four years if every scholarship is renewed.
              Cheapest first.
              {budget > 0 && ` The dashed line is your budget, ${usd(budget)}.`}
            </p>
          )}
        </section>

        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="display text-2xl sm:text-3xl">Colleges that may fit you</h2>
            <Button asChild variant="outline" size="sm">
              <Link href="/colleges">Search every US college</Link>
            </Button>
          </div>
          <div className="mt-6">
            {player ? (
              <Shortlist player={player} programs={programs} />
            ) : (
              <Card>
                <CardContent className="space-y-4 p-8">
                  <p>Fill in the player profile to see a shortlist.</p>
                  <Button asChild variant="outline">
                    <Link href="/player">Fill in profile</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </div>
    </Page>
  );
}
