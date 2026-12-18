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
            disabled={saving}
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
      <section className="panel scroll">
        <table>
          <thead>
            <tr>
              <th>Team member</th>
              {days.map((d, j) => (
                <th key={d}>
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
                  <td key={j}>
                    <select
                      disabled={saving}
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
                                : null,
                        })
                      }
                    >
                      {["Off", ...shifts].map((o) => (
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
                    className={coverage(state, j, v) < 2 ? "low" : ""}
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
        after a late shift. Select any cell to edit.
      </small>
    </main>
  );
}
