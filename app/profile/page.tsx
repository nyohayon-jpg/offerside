"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { Page } from "@/components/Page";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";

export default function Profile() {
  const { user, isLoading, signOut } = useAuth();
  const { manageSubscription, isOpening, error } = useSubscription();
  const [justPaid, setJustPaid] = useState(false);

  // Stripe sends people back to /profile?success=true after they pay.
  useEffect(() => {
    setJustPaid(new URLSearchParams(window.location.search).get("success") === "true");
  }, []);

  if (isLoading || !user) {
    return (
      <Page>
        <LoadingSkeleton />
      </Page>
    );
  }
  const isPremium = user.subscription_plan === "premium";

  return (
    <Page>
      <div className="space-y-6">
        <h1 className="display text-3xl sm:text-4xl">Account</h1>
        {justPaid && (
          <p className="rounded-md border border-pitch-300 bg-pitch-50 p-3 text-sm">
            {isPremium
              ? "Thank you. You are on Premium now."
              : "Payment received. Your plan changes in a few seconds. Reload this page to see it."}
          </p>
        )}
        <Card>
          <CardHeader>
            <CardTitle>{isPremium ? "Premium plan" : "Free plan"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p>
              Offers read by AI this month: {user.offers_read} of {user.offers_limit}
            </p>
            <p>
              Chat questions this month: {user.chat_messages} of {isPremium ? 200 : 10}
            </p>
            {!isPremium && (
              <p>
                Premium costs $15 a month and reads 30 offers a month, with 200 chat
                questions. Cancel any time.
              </p>
            )}
            <Button onClick={manageSubscription} disabled={isOpening}>
              {isOpening
                ? "Opening Stripe..."
                : isPremium
                  ? "Manage subscription"
                  : "Upgrade to Premium"}
            </Button>
            {error && <p className="text-red-700">{error}</p>}
            <p className="text-xs text-muted-foreground">
              Class project in Stripe test mode. Nobody is charged. Use card number 4242
              4242 4242 4242 with any future date and any security code.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Signed in as</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p>
              {user.name && <>{user.name}, </>}
              {user.email}
            </p>
            <Button variant="outline" onClick={signOut}>
              Sign out
            </Button>
          </CardContent>
        </Card>
      </div>
    </Page>
  );
}
