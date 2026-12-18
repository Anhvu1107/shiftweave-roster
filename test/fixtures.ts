import type { apply } from "../src/domain";
type Action = Parameters<typeof apply>[1];
export const example: Action = { type: "fill" };
export const rejected: Action = {
  type: "set",
  person: 1,
  day: 2,
  shift: "Early",
};
