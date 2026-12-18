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
