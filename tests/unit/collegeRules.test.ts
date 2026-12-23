import { toCollege } from "@/supabase/functions/_shared/collegeRules";

const row = {
  id: 200800,
  "school.name": "University of Akron Main Campus",
  "school.city": "Akron",
  "school.state": "OH",
  "school.school_url": "www.uakron.edu/",
  "latest.cost.tuition.out_of_state": 21210,
  "latest.cost.roomboard.oncampus": 13162,
  "latest.cost.booksupply": 1200,
  "latest.completion.completion_rate_4yr_150nt": 0.5323,
};

test("adds tuition, housing and books", () => {
  const college = toCollege(row);
  expect(college.cost_per_year).toBe(21210 + 13162 + 1200);
  expect(college.graduation_rate).toBe(0.5323);
  expect(college.website).toBe("https://www.uakron.edu/");
});

test("shows no total price when a main part is missing", () => {
  const college = toCollege({ ...row, "latest.cost.roomboard.oncampus": null });
  expect(college.cost_per_year).toBeNull();
  expect(college.tuition).toBe(21210);
});

test("a website link always starts with https", () => {
  const college = toCollege({ ...row, "school.school_url": "javascript://alert(1)" });
  expect(college.website).toBe("https://alert(1)");
});
