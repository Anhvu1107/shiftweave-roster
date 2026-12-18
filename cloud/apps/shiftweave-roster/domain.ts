import { z } from "zod";

export const team = [
  "An Tran",
  "Mai Le",
  "Alex Kim",
  "Ella Wu",
  "Sam Dao",
  "Linh Ho",
];
export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const shifts = ["Early", "Late"] as const;
type Shift = (typeof shifts)[number];
export type State = { week: (Shift | "Leave" | null)[][] };
export const initial: State = {
  week: ["EELL--E", "LL-EE--", "--ELL-E", "E--EELL", "-EE--LL", "L-L-EE-"].map(
    (row) =>
      [...row].map((c) => (c === "E" ? "Early" : c === "L" ? "Late" : null)),
  ),
};
export const count = (row: State["week"][number]) =>
  row.filter((x) => x === "Early" || x === "Late").length;
export function valid(row: State["week"][number]) {
  return (
    count(row) <= 5 &&
    !row.some((v, i) => v === "Early" && row[i - 1] === "Late")
  );
}
export const coverage = (s: State, j: number, v: Shift) =>
  s.week.filter((r) => r[j] === v).length;
export const schema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("fill") }),
  z.strictObject({
    type: z.literal("set"),
    person: z
      .int()
      .min(0)
      .max(team.length - 1),
    day: z.int().min(0).max(6),
    shift: z.enum(["Early", "Late", "Leave"]).nullable(),
  }),
]);
export function apply(
  s: State,
  a: z.infer<typeof schema>,
  _revision: number,
): State {
  const next = structuredClone(s);
  if (a.type === "set") {
    const row = next.week[a.person];
    row[a.day] = a.shift;
    if (!valid(row))
      throw new RangeError(
        "Max 40 hours per week. An early shift cannot follow a late shift.",
      );
  } else {
    return fillOpenShifts(next);
  }
  return next;
}
// Try the scarcest gaps first. Preserve the best feasible partial solution
// if headcount or the bounded search prevents complete coverage.
function fillOpenShifts(seed: State) {
  const current = structuredClone(seed);
  let best = seed;
  let fewest = Infinity;
  let budget = 2500;
  const skipped = new Set<string>();
  function search() {
    if (--budget < 0 || fewest === 0) return;
    const gaps = days
      .flatMap((_, day) =>
        shifts.map((shift) => ({
          day,
          shift,
          key: day + shift,
          need: 2 - coverage(current, day, shift),
        })),
      )
      .filter((g) => g.need > 0);
    const remaining = gaps.reduce((n, g) => n + g.need, 0);
    if (remaining < fewest) {
      best = structuredClone(current);
      fewest = remaining;
    }
    if (!remaining) return;
    const options = gaps
      .filter((g) => !skipped.has(g.key))
      .map((g) => ({
        ...g,
        people: current.week
          .map((row, i) => ({ i, row }))
          .filter(({ row }) => !row[g.day] && valid(row.with(g.day, g.shift)))
          .sort((a, b) => count(a.row) - count(b.row)),
      }))
      .sort((a, b) => a.people.length - a.need - (b.people.length - b.need));
    const next = options[0];
    if (!next) return;
    for (const { row } of next.people) {
      row[next.day] = next.shift;
      search();
      row[next.day] = null;
      if (fewest === 0 || budget <= 0) return;
    }
    skipped.add(next.key);
    search();
    skipped.delete(next.key);
  }
  search();
  return best;
}
export const report = (s: State) => ({
  hours: s.week.map((row) => count(row) * 8),
  shortfall: days.map((_, j) =>
    shifts.reduce((sum, v) => sum + Math.max(0, 2 - coverage(s, j, v)), 0),
  ),
});
export const csv = (s: State) =>
  [
    ["Employee", ...days, "Hours"],
    ...s.week.map((row, i) => [
      team[i],
      ...row.map((x) => x || "Off"),
      count(row) * 8,
    ]),
  ]
    .map((r) => r.join(","))
    .join("\r\n");

// Validate persisted data before it reaches a view.
export const savedState = z.object({
  week: z
    .array(
      z
        .array(z.enum(["Early", "Late", "Leave"]).nullable())
        .length(7)
        .refine(valid),
    )
    .length(team.length),
});
