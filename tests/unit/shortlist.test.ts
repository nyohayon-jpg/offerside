import { matchProgram, shortlist } from "@/lib/shortlist";
import { PlayerProfile, Program } from "@/types/models";

const player: PlayerProfile = {
  user_id: "u", team: "women", position: "forward",
  soccer_level: 3, grades_level: 3, english_level: 4,
  budget_per_year: 20000, currency: "EUR", language: "German",
};
const program: Program = {
  program_id: 1, name: "Example", state: "TX", division: "NAIA", athletic_aid: true,
  cost_per_year: 40000, cost_school_year: "2026-27", soccer_level: 3, study_level: 3,
  source_url: "", checked_on: "2026-12-22",
};

test("a perfect fit that costs twice the budget scores 80", () => {
  // Money 40 x 50% = 20, soccer 35, studies 25.
  const match = matchProgram(player, program);
  expect(match.score).toBe(80);
  expect(match.neededPercent).toBe(50);
});

test("an affordable perfect fit scores 100", () => {
  expect(matchProgram({ ...player, budget_per_year: 40000 }, program).score).toBe(100);
});

test("a team above the player's level costs more points than one below", () => {
  const above = matchProgram(player, { ...program, soccer_level: 4 }).score;
  const below = matchProgram(player, { ...program, soccer_level: 2 }).score;
  expect(above).toBeLessThan(below);
});

test("the best match comes first", () => {
  const cheap = { ...program, program_id: 2, name: "Cheap", cost_per_year: 20000 };
  expect(shortlist(player, [program, cheap])[0].program.name).toBe("Cheap");
});
