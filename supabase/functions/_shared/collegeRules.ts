// Turns one college from the US government's College Scorecard into our own form.
// The Scorecard is updated about once a year, so its prices can be a year or two old.

// The Scorecard's own names for the numbers we ask for.
const FIELDS = {
  id: "id",
  name: "school.name",
  city: "school.city",
  state: "school.state",
  website: "school.school_url",
  students: "latest.student.size",
  tuition: "latest.cost.tuition.out_of_state",
  housing: "latest.cost.roomboard.oncampus",
  books: "latest.cost.booksupply",
  graduate4: "latest.completion.completion_rate_4yr_150nt",
  graduate2: "latest.completion.completion_rate_less_than_4yr_150nt",
  admitted: "latest.admissions.admission_rate.overall",
  earnings: "latest.earnings.10_yrs_after_entry.median",
};

export const SCORECARD_FIELDS = Object.values(FIELDS).join(",");

export interface College {
  id: number;
  name: string;
  city: string;
  state: string;
  website: string | null;
  students: number | null;
  tuition: number | null;
  housing: number | null;
  books: number | null;
  // Tuition, housing, meals and books for one year. null if a main part is unknown.
  cost_per_year: number | null;
  // From 0 to 1.
  graduation_rate: number | null;
  admission_rate: number | null;
  earnings: number | null;
}

// deno-lint-ignore no-explicit-any
export function toCollege(row: Record<string, any>): College {
  // The Scorecard writes 0 or nothing when it doesn't know an amount.
  const number = (field: string): number | null => Number(row[field]) || null;

  const tuition = number(FIELDS.tuition);
  const housing = number(FIELDS.housing);
  const books = number(FIELDS.books);
  const website = row[FIELDS.website] ? String(row[FIELDS.website]) : null;

  return {
    id: Number(row[FIELDS.id]),
    name: String(row[FIELDS.name] ?? ""),
    city: String(row[FIELDS.city] ?? ""),
    state: String(row[FIELDS.state] ?? ""),
    // Always https, so that the link can't be anything but a web page.
    website: website && `https://${website.replace(/^\w+:\/\//, "")}`,
    students: number(FIELDS.students),
    tuition,
    housing,
    books,
    cost_per_year: tuition && housing ? tuition + housing + (books ?? 0) : null,
    graduation_rate: number(FIELDS.graduate4) ?? number(FIELDS.graduate2),
    admission_rate: number(FIELDS.admitted),
    earnings: number(FIELDS.earnings),
  };
}
