"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Page } from "@/components/Page";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { AddOffer } from "@/components/AddOffer";
import { OfferDetails } from "@/components/OfferDetails";

// /offer adds a new offer. /offer?id=... shows one.
function OfferContent() {
  const id = useSearchParams().get("id");
  return id ? <OfferDetails key={id} offerId={id} /> : <AddOffer />;
}

export default function OfferPage() {
  return (
    <Page>
      <Suspense fallback={<LoadingSkeleton />}>
        <OfferContent />
      </Suspense>
    </Page>
  );
}
