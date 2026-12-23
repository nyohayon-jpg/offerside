import { useState } from "react";
import { Button } from "@/components/ui/button";
import { usd } from "@/lib/format";
import { shortlist } from "@/lib/shortlist";
import { PlayerProfile, Program } from "@/types/models";

const FIRST = 4;

export function Shortlist({
  player,
  programs,
}: {
  player: PlayerProfile;
  programs: Program[];
}) {
  const [showAll, setShowAll] = useState(false);
  const matches = shortlist(player, programs);

  return (
    <div className="space-y-4">
      <ol className="grid gap-3 md:grid-cols-2">
        {matches.slice(0, showAll ? undefined : FIRST).map((match) => (
          <li
            key={match.program.program_id}
            className="flex gap-5 rounded-2xl border bg-white p-5"
          >
            <div className="w-14 shrink-0">
              <p className="display text-4xl tabular-nums text-pitch-900">{match.score}</p>
              <p className="text-xs text-muted-foreground">of 100</p>
            </div>
            <div className="min-w-0 text-sm">
              <p className="text-base font-bold">
                {match.program.name}, {match.program.state}
              </p>
              <p className="text-muted-foreground">
                {match.program.division}, {usd(match.program.cost_per_year)} a year{" "}
                <a
                  href={match.program.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  source
                </a>
              </p>
              <ul className="mt-2 list-disc space-y-0.5 pl-4">
                {match.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      {matches.length > FIRST && (
        <Button variant="outline" size="sm" onClick={() => setShowAll(!showAll)}>
          {showAll ? "Show fewer" : `Show all ${matches.length}`}
        </Button>
      )}
      <p className="text-xs text-muted-foreground">
        The score counts money (40), soccer (35) and studies (25). Prices are tuition, fees,
        housing and meals before scholarships, checked in December 2026. The soccer and
        study levels of the colleges are our own estimates.
      </p>
    </div>
  );
}
