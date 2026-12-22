"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { Shortlist } from "@/components/Shortlist";
import { useDashboard } from "@/hooks/useOffers";
import { usePlayer } from "@/hooks/usePlayer";
import { local, usd } from "@/lib/format";
import { trueCost } from "@/lib/trueCost";

export default function Dashboard() {
  const { offers, programs, isLoading, error } = useDashboard();
  const { player, rate, isLoading: isPlayerLoading } = usePlayer();

  if (isLoading || isPlayerLoading) return <LoadingSkeleton />;

  // Checked offers first, cheapest at the top. Then the ones that still need a check.
  const rows = offers
    .map((offer) => ({ offer, cost: trueCost(offer) }))
    .sort((a, b) => {
      if (a.offer.status !== b.offer.status) return a.offer.status === "confirmed" ? -1 : 1;
      return a.cost.totalRenewed - b.cost.totalRenewed;
    });

  return (
    <div className="space-y-10">
      {error && <p className="text-sm text-red-700">{error}</p>}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Your offers</h1>
          <Button asChild>
            <Link href="/offer">Add an offer</Link>
          </Button>
        </div>
        {rows.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              No offers yet. Add one to see what it would cost your family over four years.
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-3">
            {rows.map(({ offer, cost }) => (
              <li key={offer.offer_id}>
                <Link href={`/offer?id=${offer.offer_id}`} className="block">
                  <Card className="hover:border-green-900">
                    <CardContent className="flex items-center justify-between gap-4 p-4">
                      <p className="font-medium">{offer.college || "Unnamed college"}</p>
                      {offer.status === "confirmed" ? (
                        <div className="shrink-0 text-right">
                          <p className="font-semibold">{usd(cost.totalRenewed)}</p>
                          <p className="text-xs text-muted-foreground">
                            {local(cost.totalRenewed, rate) || "your family pays, 4 years"}
                          </p>
                        </div>
                      ) : (
                        <p className="shrink-0 text-sm font-medium text-amber-800">
                          Check the numbers
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {rows.some((r) => r.offer.status === "confirmed") && (
          <p className="text-xs text-muted-foreground">
            Amounts are what your family pays over four years if every scholarship is
            renewed. Cheapest first.
          </p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold">Colleges that may fit you</h2>
        {player ? (
          <Shortlist player={player} programs={programs} />
        ) : (
          <Card>
            <CardContent className="space-y-3 p-6 text-sm text-muted-foreground">
              <p>Fill in the player profile to see a shortlist.</p>
              <Button asChild variant="outline">
                <Link href="/player">Fill in profile</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
