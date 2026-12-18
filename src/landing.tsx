import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  CalendarHeart as Brand,
  Moon,
  Sun,
  WandSparkles,
  Umbrella,
  Flower2,
  Clock3,
  FileDown,
} from "lucide-react";
import "@fontsource-variable/plus-jakarta-sans";
import "./landing.css";
import { initial, apply, team, days, count } from "./domain";

const params = new URLSearchParams(location.search);
const vi = params.has("lang")
  ? params.get("lang") === "vi"
  : document.referrer.split("?")[0].endsWith("/vi.html") ||
    navigator.language.startsWith("vi");
const t = (en: string, vn: string) => (vi ? vn : en);
document.documentElement.lang = t("en", "vi");
const source = "https://github.com/Anhvu1107/shiftweave-roster";
const guide = source + "#run-locally";
const publicPage = import.meta.env.MODE === "overview";
const enter = publicPage ? guide : "./app.html";
const flip = () => {
  const url = new URL(location.href);
  url.searchParams.set("lang", vi ? "en" : "vi");
  location.assign(url);
};
const product = "Shiftweave";
const openText = t("Plan the week", "Lập lịch tuần");
function Action() {
  return (
    <a className="action" data-open href={enter}>
      {publicPage ? t("Run locally", "Hướng dẫn chạy") : openText}
      <ArrowRight size={19} />
    </a>
  );
}
const mark = (
  <a href="#start" className="wordmark">
    <Brand size={28} strokeWidth={2.25} />
    {product}
  </a>
);
function Header() {
  return (
    <header id="start">
      <nav className="wrap" aria-label={t("Main", "Điều hướng")}>
        {mark}
        <div className="links">
          <a href="#features">{t("Scheduling", "Xếp lịch")}</a>
          <button
            className="lang"
            onClick={flip}
            aria-label={t("Tiếng Việt", "English")}
          >
            {t("VI", "EN")}
          </button>
          <a className="sign" href={publicPage ? source : enter}>
            {publicPage ? t("Source", "Mã nguồn") : t("Sign in", "Đăng nhập")}
            <ArrowUpRight size={16} />
          </a>
        </div>
      </nav>
    </header>
  );
}
function Foot() {
  return (
    <footer className="wrap">
      {mark}
      <span>
        {t("Interactive preview · Sample data", "Xem thử · Dữ liệu mẫu")}
      </span>
      <a href={source}>
        GitHub <ArrowUpRight size={15} />
      </a>
    </footer>
  );
}
const sample = apply(
  initial,
  { type: "set", person: 0, day: 0, shift: "Leave" },
  1,
);
const filled = apply(sample, { type: "fill" }, 2);
const early = t("Early", "Ca sớm"),
  late = t("Late", "Ca muộn"),
  leave = t("Leave", "Nghỉ phép");
function Landing() {
  const [on, set] = useState(false);
  const { week } = on ? filled : sample;
  return (
    <>
      <Header />
      <main>
        <div className="hero wrap">
          <div className="intro">
            <div className="flag">
              <Flower2 />
              {t("Team scheduling", "Lịch làm việc nhóm")}
            </div>
            <h1>
              {t("Make room for", "Xếp ca cho")}{" "}
              <em>{t("everyone.", "cả đội.")}</em>
            </h1>
            <p>
              {t(
                "See who’s in, who’s away and where you need an extra pair of hands. Fill open shifts around your team’s time off.",
                "Xem ai đi làm, ai nghỉ phép và ca nào đang thiếu người. Tự động xếp ca trống theo lịch nghỉ của cả đội.",
              )}
            </p>
            <Action />
          </div>
          <figure>
            <figcaption>
              {t("Weekly roster", "Lịch tuần")}
              <span data-result aria-live="polite">
                {week.reduce((n, row) => n + count(row), 0)} {t("shifts", "ca")}
              </span>
            </figcaption>
            <div className="week">
              <div>
                <span />
                {days.map((d, i) => (
                  <strong key={d}>
                    {vi ? ["T2", "T3", "T4", "T5", "T6", "T7", "CN"][i] : d}
                  </strong>
                ))}
              </div>
              {week.map((row, i) => (
                <div key={i}>
                  <b>
                    <i>{team[i][0]}</i>
                    {team[i].split(" ")[0]}
                  </b>
                  {row.map((s, j) => (
                    <span key={j} className={s || "free"}>
                      {s === "Early" ? (
                        <Sun aria-label={early} />
                      ) : s === "Late" ? (
                        <Moon aria-label={late} />
                      ) : s === "Leave" ? (
                        <Umbrella aria-label={leave} />
                      ) : null}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <div className="legend">
              <Sun />
              {early}
              <Moon />
              {late}
              <Umbrella />
              {leave}
            </div>
            <button data-try aria-pressed={on} onClick={() => set(!on)}>
              <WandSparkles size={17} />
              {on
                ? t("Undo auto-fill", "Hoàn tác")
                : t("Auto-fill shifts", "Tự xếp ca")}
            </button>
          </figure>
        </div>
        <section className="wrap" id="features">
          <article>
            <Umbrella />
            <h2>{t("Save days off", "Giữ ngày nghỉ")}</h2>
            <p>
              {t(
                "Mark leave first. Auto-fill leaves those days untouched.",
                "Đánh dấu ngày nghỉ trước. Lịch tự động sẽ giữ nguyên các ngày này.",
              )}
            </p>
          </article>
          <article>
            <Clock3 />
            <h2>{t("Protect rest time", "Đảm bảo giờ nghỉ")}</h2>
            <p>
              {t(
                "Limit each person to five shifts a week and avoid early starts after a late shift.",
                "Tối đa năm ca mỗi tuần cho mỗi người. Không xếp ca sớm ngay sau ca muộn.",
              )}
            </p>
          </article>
          <article>
            <FileDown />
            <h2>{t("Pass it on", "Chia sẻ lịch")}</h2>
            <p>
              {t(
                "Check coverage for each shift, then download the week as a CSV.",
                "Kiểm tra đủ người cho từng ca rồi tải lịch cả tuần dưới dạng CSV.",
              )}
            </p>
          </article>
        </section>
      </main>
      <Foot />
    </>
  );
}

createRoot(document.getElementById("root")!).render(<Landing />);
