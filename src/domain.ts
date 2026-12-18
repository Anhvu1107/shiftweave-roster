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
export type State = { week: (Shift | null)[][] };
export const initial: State = {
  week: ["EELL--E", "LL-EE--", "--ELL-E", "E--EELL", "-EE--LL", "L-L-EE-"].map(
    (row) =>
      [...row].map((c) => (c === "E" ? "Early" : c === "L" ? "Late" : null)),
  ),
};
export const count = (row: State["week"][number]) => row.filter(Boolean).length;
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
    shift: z.enum(shifts).nullable(),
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
    // Assign only empty cells and prefer the lightest workload.
    days.forEach((_, day) =>
      shifts.forEach((shift) => {
        const candidates = next.week
          .filter((r) => !r[day] && valid(r.with(day, shift)))
          .sort((a, b) => count(a) - count(b));
        while (coverage(next, day, shift) < 2 && candidates.length)
          candidates.shift()![day] = shift;
      }),
    );
  }
  return next;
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
