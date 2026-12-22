import { useEffect, useState } from "react";
import { callFunction, getSupabase } from "@/lib/supabase";
import { Offer, Program } from "@/types/models";

const BUCKET = "offer-files";
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB, the same as in 3_init_storage.sql
const EXTENSIONS: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Uploads the file, then asks the read-offer function to read it. Returns the offer's ID.
export async function uploadOffer(file: File): Promise<string> {
  const extension = EXTENSIONS[file.type];
  if (!extension) throw new Error("Choose a PDF, JPG, PNG or WebP file.");
  if (file.size > MAX_FILE_SIZE) throw new Error("The file must be smaller than 5 MB.");

  const supabase = getSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in again.");

  // The folder name is the user's ID: Storage's rules check it.
  const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type });
  if (error) throw error;

  try {
    const { offer_id } = await callFunction<{ offer_id: string }>("read-offer", {
      file_path: path,
    });
    return offer_id;
  } catch (error) {
    // Don't keep a private file that no offer uses.
    await supabase.storage.from(BUCKET).remove([path]);
    throw error;
  }
}

// An empty offer that the family fills in by hand. Doesn't use the AI.
export async function createEmptyOffer(): Promise<string> {
  const { data, error } = await getSupabase()
    .from("offers")
    .insert({})
    .select("offer_id")
    .single();
  if (error) throw error;
  return data.offer_id;
}

// All offers and programs, for the dashboard.
export function useDashboard() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabase();
      const [offersResult, programsResult] = await Promise.all([
        supabase.from("offers").select("*").order("created_at", { ascending: false }),
        supabase.from("programs").select("*"),
      ]);
      const failed = offersResult.error ?? programsResult.error;
      if (failed) setError(failed.message);
      setOffers(offersResult.data ?? []);
      setPrograms(programsResult.data ?? []);
      setIsLoading(false);
    };
    load();
  }, []);

  return { offers, programs, isLoading, error };
}

// One offer, for the offer page.
export function useOffer(offerId: string) {
  const [offer, setOffer] = useState<Offer | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("offers")
        .select("*")
        .eq("offer_id", offerId)
        .maybeSingle();
      if (error) setError(error.message);
      setOffer(data);
      setIsLoading(false);
      if (data?.file_path) {
        // The file is private, so ask for a link that works for one hour.
        const { data: link } = await supabase.storage
          .from(BUCKET)
          .createSignedUrl(data.file_path, 3600);
        setFileUrl(link?.signedUrl ?? null);
      }
    };
    load();
  }, [offerId]);

  const saveOffer = async (changes: Partial<Offer>) => {
    const { data, error } = await getSupabase()
      .from("offers")
      .update({ ...changes, updated_at: new Date().toISOString() })
      .eq("offer_id", offerId)
      .select()
      .single();
    if (error) throw error;
    setOffer(data);
  };

  const deleteOffer = async () => {
    const supabase = getSupabase();
    if (offer?.file_path) {
      const { error } = await supabase.storage.from(BUCKET).remove([offer.file_path]);
      if (error) throw error;
    }
    const { error } = await supabase.from("offers").delete().eq("offer_id", offerId);
    if (error) throw error;
  };

  return { offer, fileUrl, isLoading, error, saveOffer, deleteOffer };
}
