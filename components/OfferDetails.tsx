"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CoachQuestions } from "@/components/CoachQuestions";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { OfferNumbersForm } from "@/components/OfferNumbersForm";
import { TrueCostCard } from "@/components/TrueCostCard";
import { useOffer } from "@/hooks/useOffers";
import { usePlayer } from "@/hooks/usePlayer";

function TextList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="font-bold">{title}</h3>
      {/* dir="auto" shows Hebrew and Arabic from right to left. */}
      <ul dir="auto" className="mt-1 list-disc space-y-1 ps-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function OfferDetails({ offerId }: { offerId: string }) {
  const router = useRouter();
  const { offer, fileUrl, isLoading, error, saveOffer, deleteOffer } = useOffer(offerId);
  const { player, rate, isLoading: isPlayerLoading } = usePlayer();
  const [isEditing, setIsEditing] = useState(false);
  const [askDelete, setAskDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (isLoading || isPlayerLoading) return <LoadingSkeleton />;
  if (!offer) {
    return (
      <div className="space-y-4">
        <p>{error ?? "We couldn't find this offer."}</p>
        <Button asChild variant="outline">
          <Link href="/dashboard">Back to your offers</Link>
        </Button>
      </div>
    );
  }

  const isConfirmed = offer.status === "confirmed";

  const handleDelete = async () => {
    try {
      await deleteOffer();
      router.push("/dashboard");
    } catch (error: any) {
      setDeleteError(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display text-3xl sm:text-4xl">{offer.college || "New offer"}</h1>
        {fileUrl && (
          <Button asChild variant="outline" size="sm">
            <a href={fileUrl} target="_blank" rel="noopener noreferrer">
              Open the file
            </a>
          </Button>
        )}
      </div>

      {isConfirmed && !isEditing ? (
        <>
          <TrueCostCard offer={offer} player={player} rate={rate} />
          <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
            Change the numbers
          </Button>
        </>
      ) : (
        <OfferNumbersForm
          offer={offer}
          onSave={async (changes) => {
            await saveOffer({ ...changes, status: "confirmed" });
            setIsEditing(false);
            window.scrollTo(0, 0);
          }}
        />
      )}

      {(offer.summary || offer.missing.length > 0 || offer.conditions.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>What the offer says</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {offer.summary && <p dir="auto">{offer.summary}</p>}
            <TextList title="What you must do to keep it" items={offer.conditions} />
            <TextList title="What the offer does not say" items={offer.missing} />
            <p className="text-xs text-muted-foreground">
              Written by AI. Check it against the offer itself.
            </p>
          </CardContent>
        </Card>
      )}

      {offer.coach_questions.length > 0 && (
        <CoachQuestions questions={offer.coach_questions} />
      )}

      <div className="border-t pt-4">
        {askDelete ? (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span>Delete this offer and its file for good?</span>
            <Button size="sm" variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
            <Button size="sm" variant="outline" onClick={() => setAskDelete(false)}>
              Keep
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => setAskDelete(true)}>
            Delete offer
          </Button>
        )}
        {deleteError && <p className="mt-2 text-sm text-red-700">{deleteError}</p>}
      </div>
    </div>
  );
}
