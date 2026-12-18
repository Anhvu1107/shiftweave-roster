import { useCanEdit } from "../../shared/AccountPanel";
import { useState } from "react";
import type { Props } from "./main";

import {
  CalendarRange,
  Download,
  WandSparkles,
  Sun,
  Sunset,
} from "lucide-react";
import { team, days, shifts, report, csv, coverage } from "./domain";
export default function App({ state, send, saving }: Props) {
  const readOnly = !useCanEdit();
  const [day, select] = useState(0);
  const { hours, shortfall } = report(state);
  return (
    <main className="stack">
      <header className="spread">
        <div className="brand">
          <CalendarRange />
          Shiftweave
        </div>
        <span className="pill">Studio team · 6 members</span>
      </header>
      <div className="spread">
        <div>
          <p className="kicker">Weekly schedule · 14–20 Dec</p>
          <h1>Team roster</h1>
        </div>
        <div className="row">
          <a
            className="button"
            download="roster.csv"
            href={
              "data:text/csv;charset=utf-8," + encodeURIComponent(csv(state))
            }
          >
            <Download />
            Export CSV
          </a>
          <button
            disabled={readOnly || saving || !shortfall.some(Boolean)}
            className="primary"
            onClick={() => send({ type: "fill" })}
          >
            <WandSparkles />
            Fill gaps
          </button>
        </div>
      </div>
      <div className="spread notes">
        <div className="row">
          <span className="pill Early">
            <Sun size={15} /> Early · 06–14
          </span>
          <span className="pill Late">
            <Sunset size={15} /> Late · 14–22
          </span>
        </div>
        <b>
          {hours.reduce((a, b) => a + b, 0)} h planned &nbsp; · &nbsp;{" "}
          {shortfall.reduce((a, b) => a + b, 0)} open slots
        </b>
      </div>
      <div className="spread coverage">
        <b>
          {shortfall.some(Boolean) ? "Coverage gaps" : "All shifts covered"}
        </b>
        <div className="row">
          {days.map(
            (day, j) =>
              (shortfall[j] && (
                <span className="gap" key={day}>
                  {day} ·{" "}
                  {shifts
                    .filter((v) => coverage(state, j, v) < 2)
                    .map((v) => v + " × " + (2 - coverage(state, j, v)))
                    .join(", ")}
                </span>
              )) ||
              null,
          )}
        </div>
      </div>
      <div className="day-picker" aria-label="View day">
        {days.map((d, j) => (
          <button key={d} onClick={() => select(j)} aria-pressed={day === j}>
            {d}
            <small>{14 + j}</small>
          </button>
        ))}
      </div>
      <section className="panel scroll">
        <table>
          <thead>
            <tr>
              <th>Team member</th>
              {days.map((d, j) => (
                <th key={d} className={day === j ? "" : "other"}>
                  {d} <b>{j + 14}</b>
                </th>
              ))}
              <th>Hours</th>
            </tr>
          </thead>
          <tbody>
            {state.week.map((row, i) => (
              <tr key={i}>
                <td>
                  <div className="row">
                    <i>{team[i].split(" ").map((w) => w[0])}</i>
                    <b>{team[i]}</b>
                  </div>
                </td>
                {row.map((v, j) => (
                  <td key={j} className={day === j ? "" : "other"}>
                    <select
                      disabled={readOnly || saving}
                      className={v || ""}
                      aria-label={team[i] + " " + days[j]}
                      value={v || "Off"}
                      onChange={(e) =>
                        send({
                          type: "set",
                          day: j,
                          person: i,
                          shift:
                            e.target.value === "Early"
                              ? "Early"
                              : e.target.value === "Late"
                                ? "Late"
                                : e.target.value === "Leave"
                                  ? "Leave"
                                  : null,
                        })
                      }
                    >
                      {["Off", ...shifts, "Leave"].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </td>
                ))}
                <td>
                  <b>{hours[i]}h</b>
                </td>
              </tr>
            ))}
            {shifts.map((v) => (
              <tr className="totals" key={v}>
                <td>{v} coverage</td>
                {days.map((d, j) => (
                  <td
                    key={d}
                    className={
                      (day === j ? "" : "other ") +
                      (coverage(state, j, v) < 2 ? "low" : "")
                    }
                  >
                    {coverage(state, j, v)} / 2
                  </td>
                ))}
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <small>
        Two people per shift · 40 hours maximum · No early shift immediately
        after a late shift. Mark approved leave to protect a day. Off cells can
        be assigned automatically.
      </small>
    </main>
  );
}
