import { local, usd } from "@/lib/format";
import { College, ExchangeRate, PlayerProfile } from "@/types/models";

const percent = (part: number) => `${Math.round(part * 100)}%`;

export function CollegeCard({
  college,
  player,
  rate,
}: {
  college: College;
  player: PlayerProfile | null;
  rate: ExchangeRate | null;
}) {
  const cost = college.cost_per_year;
  const needed = cost && player ? cost - player.budget_per_year : null;

  // Leave out every fact the government doesn't know.
  const facts = [
    {
      label: "Finish their degree",
      value: college.graduation_rate && percent(college.graduation_rate),
    },
    {
      label: "Applicants accepted",
      value: college.admission_rate && percent(college.admission_rate),
    },
    { label: "Students", value: college.students?.toLocaleString("en-US") },
    {
      label: "Typical pay, 10 years after starting",
      value: college.earnings && usd(college.earnings),
    },
  ].filter((fact) => fact.value);

  return (
    <article className="flex h-full flex-col rounded-2xl border bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold leading-tight">{college.name}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {college.city}, {college.state}
      </p>

      {cost ? (
        <div className="mt-5">
          <p className="display text-4xl tabular-nums">{usd(cost)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            a year before scholarships
            {rate && rate.currency !== "USD" && `, ${local(cost, rate)}`}
          </p>
          <p className="mt-3 text-sm">
            Tuition {usd(college.tuition!)}, housing and meals {usd(college.housing!)}
            {college.books && `, books ${usd(college.books)}`}
          </p>
          {needed !== null && (
            <p className="mt-3 rounded-lg bg-pitch-50 px-3 py-2 text-sm font-semibold">
              {needed > 0
                ? `You would need ${usd(needed)} a year in scholarships.`
                : "Fits your budget without a scholarship."}
            </p>
          )}
        </div>
      ) : (
        <p className="mt-5 text-sm">
          The full price is not published here.
          {college.tuition && ` Tuition alone is ${usd(college.tuition)} a year.`}
        </p>
      )}

      {facts.length > 0 && (
        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-4">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse justify-end">
              <dt className="text-xs text-muted-foreground">{fact.label}</dt>
              <dd className="text-lg font-bold tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {college.website && (
        <a
          href={college.website}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto pt-5 text-sm font-semibold text-pitch-900 underline"
        >
          Open the college&apos;s website
        </a>
      )}
    </article>
  );
}
