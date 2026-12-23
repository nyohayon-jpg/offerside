"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, SelectInput } from "@/components/Field";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { Page } from "@/components/Page";
import { PlayerForm, usePlayer } from "@/hooks/usePlayer";
import { local } from "@/lib/format";

const EMPTY: PlayerForm = {
  team: "men",
  position: "midfielder",
  soccer_level: 3,
  grades_level: 3,
  english_level: 3,
  budget_per_year: 0,
  currency: "USD",
  language: "English",
};

const SOCCER_LEVELS = [
  { value: 1, label: "1: Local club, for fun" },
  { value: 2, label: "2: Regional league" },
  { value: 3, label: "3: Lower national league" },
  { value: 4, label: "4: National league or strong academy" },
  { value: 5, label: "5: Professional academy or youth national team" },
];
const GRADES_LEVELS = [
  { value: 1, label: "1: Just passing" },
  { value: 2, label: "2: Below average" },
  { value: 3, label: "3: Average" },
  { value: 4, label: "4: Above average" },
  { value: 5, label: "5: Top of the class" },
];
const ENGLISH_LEVELS = [
  { value: 1, label: "1: Beginner" },
  { value: 2, label: "2: Simple conversations" },
  { value: 3, label: "3: Intermediate" },
  { value: 4, label: "4: Can study in English" },
  { value: 5, label: "5: Fluent" },
];
const TEAMS = [
  { value: "men", label: "Men's soccer" },
  { value: "women", label: "Women's soccer" },
];
const POSITIONS = [
  { value: "goalkeeper", label: "Goalkeeper" },
  { value: "defender", label: "Defender" },
  { value: "midfielder", label: "Midfielder" },
  { value: "forward", label: "Forward" },
];
const LANGUAGES = [
  "English",
  "Arabic",
  "Dutch",
  "French",
  "German",
  "Hebrew",
  "Italian",
  "Japanese",
  "Korean",
  "Norwegian",
  "Portuguese",
  "Spanish",
  "Swedish",
].map((language) => ({ value: language, label: language }));

export default function PlayerPage() {
  const router = useRouter();
  const { player, rates, isLoading, error: loadError, savePlayer } = usePlayer();
  const [form, setForm] = useState<PlayerForm>(EMPTY);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!player) return;
    const { user_id, ...rest } = player;
    setForm(rest);
  }, [player]);

  if (isLoading) {
    return (
      <Page>
        <LoadingSkeleton />
      </Page>
    );
  }

  const set = (changes: Partial<PlayerForm>) => setForm({ ...form, ...changes });
  const rate = rates.find((r) => r.currency === form.currency) ?? null;
  const inLocal = local(form.budget_per_year, rate);
  const currencies = rates.length ? rates.map((r) => r.currency) : ["USD"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await savePlayer(form);
      router.push("/dashboard");
    } catch (error: any) {
      setError(error.message);
      setIsSaving(false);
    }
  };

  return (
    <Page>
      <form onSubmit={handleSubmit} className="space-y-6">
        <h1 className="display text-3xl sm:text-4xl">Player profile</h1>
        {loadError && <p className="text-sm text-red-700">{loadError}</p>}
        <Card>
          <CardHeader>
            <CardTitle>Soccer and studies</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field id="team" label="Team">
              <SelectInput
                id="team"
                value={form.team}
                onChange={(v) => set({ team: v as PlayerForm["team"] })}
                options={TEAMS}
              />
            </Field>
            <Field id="position" label="Position">
              <SelectInput
                id="position"
                value={form.position}
                onChange={(v) => set({ position: v as PlayerForm["position"] })}
                options={POSITIONS}
              />
            </Field>
            <Field id="soccer_level" label="Playing level">
              <SelectInput
                id="soccer_level"
                value={form.soccer_level}
                onChange={(v) => set({ soccer_level: Number(v) })}
                options={SOCCER_LEVELS}
              />
            </Field>
            <Field id="grades_level" label="School grades">
              <SelectInput
                id="grades_level"
                value={form.grades_level}
                onChange={(v) => set({ grades_level: Number(v) })}
                options={GRADES_LEVELS}
              />
            </Field>
            <Field id="english_level" label="English">
              <SelectInput
                id="english_level"
                value={form.english_level}
                onChange={(v) => set({ english_level: Number(v) })}
                options={ENGLISH_LEVELS}
              />
            </Field>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Family budget and language</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field
              id="budget"
              label="Budget a year, in US dollars"
              hint={inLocal ? `About ${inLocal}` : "What your family can pay each year"}
            >
              <Input
                id="budget"
                type="number"
                min={0}
                max={500000}
                required
                value={form.budget_per_year || ""}
                onChange={(e) => set({ budget_per_year: Number(e.target.value) })}
              />
            </Field>
            <Field id="currency" label="Your currency">
              <SelectInput
                id="currency"
                value={form.currency}
                onChange={(v) => set({ currency: v })}
                options={currencies.map((c) => ({ value: c, label: c }))}
              />
            </Field>
            <Field
              id="language"
              label="Explain offers in"
              hint="Used for offers you upload from now on"
            >
              <SelectInput
                id="language"
                value={form.language}
                onChange={(v) => set({ language: v })}
                options={LANGUAGES}
              />
            </Field>
          </CardContent>
        </Card>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save profile"}
        </Button>
      </form>
    </Page>
  );
}
