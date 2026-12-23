"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { FileUp, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createEmptyOffer, uploadOffer } from "@/hooks/useOffers";

export function AddOffer() {
  const router = useRouter();
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Runs an action that returns an offer's ID, then opens that offer.
  const openAfter = async (action: () => Promise<string>) => {
    setIsWorking(true);
    setError(null);
    try {
      router.push(`/offer?id=${await action()}`);
    } catch (error: any) {
      setError(error.message);
      setIsWorking(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    disabled: isWorking,
    onDrop: ([file]) => {
      if (file) openAfter(() => uploadOffer(file));
      else
        setError("Choose one PDF, JPG, PNG or WebP file, smaller than 5 MB.");
    },
    maxSize: 5 * 1024 * 1024,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="display text-3xl sm:text-4xl">Add an offer</h1>
      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed bg-white p-12 text-center transition-colors hover:border-pitch-600 ${
          isDragActive ? "border-pitch-600 bg-pitch-50" : "border-input"
        }`}
      >
        <input {...getInputProps()} aria-label="Offer file" />
        {isWorking ? (
          <div role="status">
            <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-pitch-600" />
            <p className="mt-3 font-medium">Reading the offer</p>
            <p className="text-sm text-muted-foreground">
              This can take up to a minute.
            </p>
          </div>
        ) : (
          <>
            <FileUp className="mx-auto h-8 w-8 text-pitch-600" />
            <p className="mt-3 font-medium">Choose a file or drop it here</p>
            <p className="text-sm text-muted-foreground">
              PDF, photo or screenshot, up to 5 MB
            </p>
          </>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        Other users cannot open the file. We send it to OpenAI so that its AI
        can read it. If you are under 18, ask a parent before you upload.
      </p>
      <Button
        variant="outline"
        disabled={isWorking}
        onClick={() => openAfter(createEmptyOffer)}
      >
        Type the numbers in instead
      </Button>
    </div>
  );
}
