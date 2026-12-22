import { PlayerProfile, Program } from "@/types/models";

// Ranks the programs for one player. The score has three parts, 100 points together.
export const POINTS = { money: 40, soccer: 35, studies: 25 };

export interface Match {
  program: Program;
  score: number;
  // The share of the yearly cost that scholarships would have to cover, 0 to 100.
  neededPercent: number;
  neededAmount: number;
  reasons: string[];
}

export function matchProgram(player: PlayerProfile, program: Program): Match {
  // Money: the smaller the scholarship the player needs, the more points.
  const neededAmount = Math.max(program.cost_per_year - player.budget_per_year, 0);
  const needed = program.cost_per_year > 0 ? neededAmount / program.cost_per_year : 0;
  const money = POINTS.money * (1 - needed);

  // Soccer: full points when the player is at the program's level. Being one level
  // below costs more than being one level above.
  const soccerGap = player.soccer_level - program.soccer_level;
  const soccerLoss = soccerGap < 0 ? -soccerGap * 0.4 : soccerGap * 0.15;
  const soccer = POINTS.soccer * Math.max(1 - soccerLoss, 0);

  // Studies: grades count for 15 points and English for 10.
  const gradesGap = Math.max(program.study_level - player.grades_level, 0);
  const grades = 15 * Math.max(1 - gradesGap * 0.4, 0);
  const english = 10 * Math.min(player.english_level / 4, 1);

  const neededPercent = Math.round(needed * 100);
  const reasons = [
    neededAmount === 0
      ? "Fits your budget without a scholarship."
      : `You would need scholarships covering ${neededPercent}% of the yearly cost.`,
    soccerGap === 0
      ? "Your playing level matches our estimate for this team."
      : soccerGap < 0
        ? "The team's level is probably above yours today."
        : "Your level is probably above this team's.",
  ];
  if (gradesGap > 0) reasons.push("Your grades may need to be higher.");
  if (player.english_level < 4) reasons.push("You may need to improve your English.");
  if (!program.athletic_aid) {
    reasons.push("No athletic scholarships in this division. Ask about academic aid.");
  }

  if (program.division.startsWith("NJCAA")) {
    reasons.push("Two years only. You would move to another college for years 3 and 4.");
  }

  return {
    program,
    score: Math.round(money + soccer + grades + english),
    neededPercent,
    neededAmount,
    reasons,
  };
}

export function shortlist(player: PlayerProfile, programs: Program[]): Match[] {
  return programs
    .map((program) => matchProgram(player, program))
    .sort((a, b) => b.score - a.score || a.program.name.localeCompare(b.program.name));
}
