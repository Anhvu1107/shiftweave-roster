import { test } from "node:test";
import assert from "node:assert/strict";
import * as d from "../src/domain";

test("automatic assignment preserves every existing shift and obeys limits", () => {
  const s = d.apply(d.initial, { type: "fill" }, 1);
  s.week.forEach((row, i) => {
    assert.ok(d.valid(row));
    row.forEach((v, j) => {
      if (d.initial.week[i][j]) assert.equal(v, d.initial.week[i][j]);
    });
  });
  assert.ok(
    d.report(s).shortfall.reduce((x, y) => x + y, 0) <
      d.report(d.initial).shortfall.reduce((x, y) => x + y, 0),
  );
});
test("rest rules are symmetric when editing a previous day", () => {
  assert.throws(() =>
    d.apply(d.initial, { type: "set", day: 0, person: 0, shift: "Late" }, 1),
  );
});
test("rejects a sixth shift and exports hours for every employee", () => {
  assert.throws(() =>
    d.apply(d.initial, { type: "set", day: 5, person: 0, shift: "Early" }, 1),
  );
  assert.equal(d.csv(d.initial).split("\r\n").length, 7);
});

test("stored snapshots reject malformed state", () => {
  assert.ok(d.savedState.safeParse(d.initial).success);
  assert.equal(d.savedState.safeParse({}).success, false);
});

test("approved leave survives filling, contributes zero hours and appears in the export", () => {
  const s = d.apply(
    d.initial,
    { type: "set", person: 0, day: 2, shift: "Leave" },
    1,
  );
  const next = d.apply(s, { type: "fill" }, 2);
  assert.equal(next.week[0][2], "Leave");
  assert.equal(d.report(s).hours[0], 32);
  assert.ok(d.csv(next).includes("Leave"));
});
test("a completely unavailable day stays visibly short", () => {
  const s = structuredClone(d.initial);
  for (const row of s.week) row[0] = "Leave";
  const next = d.apply(s, { type: "fill" }, 1);
  assert.equal(d.report(next).shortfall[0], 4);
  assert.ok(next.week.every(d.valid));
});
