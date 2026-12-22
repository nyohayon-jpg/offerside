import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, SelectInput } from "@/components/Field";
import { Offer } from "@/types/models";

const AMOUNTS = [
  {
    key: "cost_per_year",
    label: "College cost a year",
    hint: "Tuition, fees, housing and meals, before scholarships",
  },
  {
    key: "extras_per_year",
    label: "Extra costs a year",
    hint: "Not on the college bill: insurance, books, flights",
  },
  { key: "athletic_per_year", label: "Athletic scholarship a year", hint: undefined },
  { key: "academic_per_year", label: "Academic scholarship a year", hint: undefined },
  { key: "other_aid_per_year", label: "Other aid a year", hint: undefined },
] as const;

type Changes = Pick<
  Offer,
  (typeof AMOUNTS)[number]["key"] | "college" | "years_guaranteed" | "cost_growth_pct"
>;

export function OfferNumbersForm({
  offer,
  onSave,
}: {
  offer: Offer;
  onSave: (changes: Changes) => Promise<void>;
}) {
  const [form, setForm] = useState<Changes>({
    college: offer.college,
    cost_per_year: offer.cost_per_year,
    extras_per_year: offer.extras_per_year,
    athletic_per_year: offer.athletic_per_year,
    academic_per_year: offer.academic_per_year,
    other_aid_per_year: offer.other_aid_per_year,
    years_guaranteed: offer.years_guaranteed,
    cost_growth_pct: offer.cost_growth_pct,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (changes: Partial<Changes>) => setForm({ ...form, ...changes });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.cost_per_year <= 0) {
      setError("Type in the college's cost a year. You can find it on the college's website.");
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await onSave(form);
    } catch (error: any) {
      setError(error.message);
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Check the numbers</CardTitle>
        <p className="text-sm text-muted-foreground">
          {offer.file_path
            ? "The AI can make mistakes. Compare each number with the offer and correct it if needed."
            : "Copy the numbers from the offer."}{" "}
          All amounts are US dollars for one school year.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {offer.warnings.length > 0 && (
            <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
              <p className="font-semibold">Look at these first</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {offer.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          )}
          <Field id="college" label="College">
            <Input
              id="college"
              required
              maxLength={200}
              value={form.college}
              onChange={(e) => set({ college: e.target.value })}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            {AMOUNTS.map(({ key, label, hint }) => (
              <Field key={key} id={key} label={label} hint={hint}>
                <Input
                  id={key}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={1000000}
                  step="0.01"
                  placeholder="0"
                  value={form[key] || ""}
                  onChange={(e) => set({ [key]: Number(e.target.value) })}
                />
              </Field>
            ))}
            <Field id="years_guaranteed" label="Years the scholarship is promised">
              <SelectInput
                id="years_guaranteed"
                value={form.years_guaranteed ?? ""}
                onChange={(v) => set({ years_guaranteed: v ? Number(v) : null })}
                options={[
                  { value: "", label: "The offer doesn't say" },
                  { value: 1, label: "1 year" },
                  { value: 2, label: "2 years" },
                  { value: 3, label: "3 years" },
                  { value: 4, label: "4 years" },
                ]}
              />
            </Field>
            <Field
              id="cost_growth_pct"
              label="Price rise each year (%)"
              hint="Our assumption is 3%. Nobody knows the real number yet."
            >
              <Input
                id="cost_growth_pct"
                type="number"
                min={0}
                max={15}
                step="0.1"
                required
                value={form.cost_growth_pct}
                onChange={(e) => set({ cost_growth_pct: Number(e.target.value) })}
              />
            </Field>
          </div>
          {offer.evidence.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer font-medium">
                Where the AI found these numbers
              </summary>
              <dl className="mt-2 space-y-2">
                {offer.evidence.map((e, i) => (
                  <div key={i}>
                    <dt className="font-medium">{e.label}</dt>
                    <dd className="text-muted-foreground">&ldquo;{e.quote}&rdquo;</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "The numbers are right"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
