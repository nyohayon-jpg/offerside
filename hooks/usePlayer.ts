import { useEffect, useState } from "react";
import { fetchLiveRates, mergeRates } from "@/lib/liveRates";
import { getSupabase } from "@/lib/supabase";
import { ExchangeRate, PlayerProfile } from "@/types/models";

export type PlayerForm = Omit<PlayerProfile, "user_id">;

// The player's own profile and the exchange rates.
export function usePlayer() {
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabase();
      const [playerResult, ratesResult] = await Promise.all([
        // Row Level Security returns only the signed-in user's row.
        supabase.from("player_profiles").select("*").maybeSingle(),
        supabase.from("exchange_rates").select("*").order("currency"),
      ]);
      const failed = playerResult.error ?? ratesResult.error;
      if (failed) setError(failed.message);
      setPlayer(playerResult.data);
      const saved = ratesResult.data ?? [];
      setRates(saved);
      setIsLoading(false);
      // The page is already usable. Swap in today's rates when they arrive.
      setRates(mergeRates(saved, await fetchLiveRates()));
    };
    load();
  }, []);

  const savePlayer = async (form: PlayerForm) => {
    const supabase = getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Please sign in again.");
    // upsert = update the row, or create it the first time.
    const { data, error } = await supabase
      .from("player_profiles")
      .upsert({ ...form, user_id: user.id, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw error;
    setPlayer(data);
  };

  const rate = rates.find((r) => r.currency === player?.currency) ?? null;
  return { player, rates, rate, isLoading, error, savePlayer };
}
