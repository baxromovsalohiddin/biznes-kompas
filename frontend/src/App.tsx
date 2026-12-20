import { GirihField, GirihRosette } from "./components/Girih";
import mark from "./assets/bk-mark-reversed.svg";
import { useState, useEffect } from "react";
import {
  Moon,
  Sun,
  CodeXml,
  Smartphone,
  Cloud,
  BrainCircuit,
  PenTool,
  Gamepad2,
  Server,
  ListChecks,
  ArrowDownRight,
  ArrowUpRight,
  Sparkles,
  Printer,
  BookOpen,
  ChartNoAxesCombined,
  SlidersHorizontal,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";

const tracks = [
  [
    "web",
    "Veb-studiya",
    CodeXml,
    "Tayyor komponentlarni qayta ishlatib, keyingi saytlarni tezroq topshirish mumkin.",
  ],
  [
    "mobile",
    "Mobil ilovalar",
    Smartphone,
    "Flutter bilan iOS va Android uchun bitta kod bazasini yuritish mumkin.",
  ],
  [
    "saas",
    "SaaS",
    Cloud,
    "Obuna modeli takroriy tushum olish imkonini beradi.",
  ],
  [
    "ai",
    "AI va Data",
    BrainCircuit,
    "Tayyor model API orqali o‘z GPU serveringizni sotib olmasdan boshlash mumkin.",
  ],
  [
    "design",
    "UI/UX dizayn",
    PenTool,
    "Prototipni kod yozishdan oldin mijozlar bilan sinash mumkin.",
  ],
  [
    "game",
    "O‘yin yaratish",
    Gamepad2,
    "O‘yin mexanikasi va 3D modellarni keyingi loyihalarda qayta ishlatish mumkin.",
  ],
  [
    "cloud",
    "DevOps",
    Server,
    "Doimiy monitoring xizmatini oylik shartnoma bilan taklif qilish mumkin.",
  ],
  [
    "qa",
    "QA va test",
    ListChecks,
    "Avtomatlashtirilgan testlar har bir yangi versiyani tekshirish vaqtini qisqartiradi.",
  ],
] as const;
type Option = {
  track: string;
  office: string;
  count: number;
  start: number;
  burn: number;
  total: number;
  balance: number;
  runway: number;
  rent: number;
};
type Plan = {
  places: Option[];
  tracks: Option[];
  track: string;
  months: number;
  teams: number;
  office: string;
  budget: number;
  rate: number;
  wage: number;
  runway: number;
  balance: number;
  total: number;
  burn: number;
  start: number;
  count: number;
  ai: boolean;
  tip?: string;
  team: [string, number, number][];
  districts: Record<string, [string, number]>;
  monthly: Record<string, number>;
  initial: Record<string, number>;
};
const fmt = (n: number) => Math.round(n).toLocaleString("ru-RU");
async function calculate(body: string, signal?: AbortSignal): Promise<Plan> {
  const res = await fetch("/api/it-plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    signal,
  });
  if (!res.ok) throw Error();
  return res.json();
}
function Advice({ body }: { body: string }) {
  const [message, set] = useState("");
  return (
    <div>
      <button
        disabled={message === "Tahlil qilinmoqda…"}
        onClick={async () => {
          set("Tahlil qilinmoqda…");
          try {
            set(
              (
                await calculate(
                  JSON.stringify({ ...JSON.parse(body), advice: true }),
                )
              ).tip!,
            );
          } catch {
            set("AI javob bermadi. Qayta urinib ko‘ring.");
          }
        }}
      >
        <Sparkles size={16} /> AI maslahati
      </button>
      <p>{message}</p>
    </div>
  );
}
function Planner() {
  const [light, toggle] = useState(
    () => localStorage.getItem("bk-theme") === "light",
  );
  useEffect(() => {
    const theme = light ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("bk-theme", theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", light ? "#f7f5f0" : "#0e0e10");
  }, [light]);
  const [track, choose] = useState<string>("web");
  // Same soum/USD choice as the main page's header switch (localStorage "bk-cur").
  const savedCur = (() => { try { return localStorage.getItem("bk-cur") === "UZS" ? "UZS" : "USD"; } catch { return "USD"; } })();
  const [amount, input] = useState(savedCur === "UZS" ? "300000000" : "25000");
  const [currency, setCurrency] = useState(savedCur);
  const unit = (c: string) => { setCurrency(c); try { localStorage.setItem("bk-cur", c); } catch { /* private mode */ } };
  const [months, period] = useState(6);
  const [teams, size] = useState(1);
  const [office, place] = useState("remote");
  const [result, save] = useState<{ body: string; plan?: Plan }>({ body: "" });
  const body = JSON.stringify({
    track,
    budget: Number(amount),
    currency,
    months,
    teams,
    office,
  });
  const previous = result.plan;
  const rate = previous?.rate || 1;
  const valid =
    Number(amount) > 0 &&
    Number(amount) <= 1e8 * (currency === "USD" ? 1 : rate);
  useEffect(() => {
    if (!valid) return;
    const ctrl = new AbortController();
    const timer = setTimeout(
      () =>
        calculate(body, ctrl.signal)
          .then((plan) => save({ body, plan }))
          .catch(() => {
            if (!ctrl.signal.aborted) save({ body });
          }),
      120,
    );
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [body, valid]);
  const p = valid && result.body === body ? previous : undefined;
  const money = (n: number) =>
    currency === "USD" ? "$" + fmt(n) : fmt(n * rate) + " so‘m";
  const selected = tracks.find((t) => t[0] === track)!;
  return (
    <>
      <header className="site-header">
        <div className="wrap header-row">
          <a href="./" className="brand">
            <img
              className="brand-mark"
              width="32"
              height="32"
              src={mark}
              alt=""
            />
            <span className="brand-name">Biznes Kompas</span>
          </a>
          <nav className="site-nav">
            {[
              ["plan", "Hisob-kitob"],
              ["places", "Hududlar"],
              ["detail", "Smeta"],
              ["sources", "Manbalar"],
            ].map(([id, name], i) => (
              <a key={id} href={"#" + id}>
                <span className="nav-index">0{i + 1}</span>
                {name}
              </a>
            ))}
          </nav>
          <div className="header-controls">
            <button
              className="theme-toggle"
              aria-label="Rangni almashtirish"
              onClick={() => toggle(!light)}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            <button
              className="theme-toggle"
              disabled={!p}
              aria-label="PDF saqlash"
              title="PDF saqlash"
              onClick={() => window.print()}
            >
              <Printer />
            </button>
          </div>
        </div>
      </header>
      <main id="top">
        <section className="hero">
          <GirihField className="hero-field" />
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="hero-kicker">
                <span className="kicker-rule" />
                Toshkent shahri va viloyati
              </p>
              <h1 className="hero-title">IT korxona ochish qancha turadi?</h1>
              <p className="hero-lede">
                Budjetingizni kiriting. Jamoa, texnika va ijara xarajatlarini
                hududlar bo‘yicha hisoblaymiz.
              </p>
              <h3>
                <label htmlFor="budget">Boshlang‘ich budjet</label>
              </h3>
              <div className="input">
                <input
                  id="budget"
                  inputMode="numeric"
                  value={amount ? fmt(Number(amount)) : ""}
                  onChange={(e) =>
                    input(e.target.value.replace(/\D/g, "").slice(0, 13))
                  }
                />
                {["USD", "UZS"].map((c) => (
                  <button
                    key={c}
                    disabled={!previous}
                    aria-pressed={currency === c}
                    onClick={() => {
                      if (currency !== c) {
                        input(
                          String(
                            Math.round(
                              Number(amount) * (c === "USD" ? 1 / rate : rate),
                            ),
                          ),
                        );
                        unit(c);
                      }
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {!valid && (
                <p className="bad">
                  Budjet 0 dan katta va 100 mln USD doirasida bo‘lsin.
                </p>
              )}

              <div className="verdict" aria-live="polite">
                {p && (
                  <>
                    <strong>
                      {selected[1]} · {p.count} kishi · {months} oy
                    </strong>
                    <p>
                      Masofadan — {money(p.places[0].total)}. Eng arzon ofis
                      bilan — {money(p.places[1].total)} (
                      {p.districts[p.places[1].office][0]}).
                    </p>
                    <a href="#places">
                      {
                        p.places.filter((r) => r.rent > 0 && r.balance >= 0)
                          .length
                      }{" "}
                      ta hudud budjetga mos ↓
                    </a>{" "}
                    ·{" "}
                    <a href="#directions">
                      {p.tracks.filter((r) => r.balance >= 0).length} ta
                      yo‘nalish mos ↓
                    </a>
                  </>
                )}
              </div>
            </div>
            <div className="hero-visual">
              <GirihRosette>
                <span className="gap-label">Mablag‘ yetadi</span>
                <span className="gap-value">
                  {p ? Math.floor(p.runway * 10) / 10 : "—"}
                </span>
                <span className="gap-meta">
                  oy · {office === "remote" ? "masofadan" : "ofisda"}
                </span>
              </GirihRosette>
            </div>
          </div>
        </section>
        <div className="wrap planner">
          <div className="grid" id="plan">
            <article>
              <h2>
                <SlidersHorizontal /> Reja parametrlari
              </h2>
              <h3>IT yo‘nalishi</h3>
              <div className="tiles">
                {tracks.map(([id, name, Icon]) => (
                  <button
                    key={id}
                    aria-pressed={track === id}
                    onClick={() => choose(id)}
                  >
                    <Icon />
                    {name}
                  </button>
                ))}
              </div>
              <div className="pair">
                {[
                  [
                    "Reja muddati",
                    months,
                    period,
                    [1, 3, 6, 9, 12, 18, 24],
                    "oy",
                  ],
                  [
                    "Jamoalar",
                    teams,
                    size,
                    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
                    "ta",
                  ],
                ].map(([title, value, set, options, suffix]) => (
                  <label key={String(title)}>
                    {String(title)}
                    <select
                      value={Number(value)}
                      onChange={(e) => (set as typeof size)(+e.target.value)}
                    >
                      {(options as number[]).map((n) => (
                        <option value={n} key={n}>
                          {n} {String(suffix)}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <label>
                Ish joyi
                <select value={office} onChange={(e) => place(e.target.value)}>
                  <option value="remote">Masofadan ishlash</option>
                  {Object.entries(previous?.districts || {}).map(
                    ([id, [name]]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ),
                  )}
                </select>
              </label>
            </article>
            <article className="summary" aria-live="polite">
              <h2>
                <ChartNoAxesCombined /> Budjet tahlili
              </h2>
              {!p ? (
                <p>
                  {!valid
                    ? "Budjetni kiriting."
                    : result.body === body
                      ? "Hisoblashda xatolik. API ulanishini tekshiring."
                      : "Hisoblanmoqda…"}
                </p>
              ) : (
                <>
                  <div className="line">
                    <span>Mablag‘ yetadigan muddat</span>
                    <b className={p.balance < 0 ? "bad" : ""}>
                      {p.balance < 0 ? "Budjet yetmaydi" : "Budjet yetarli"}
                    </b>
                  </div>
                  <motion.strong
                    key={body}
                    initial={{ opacity: 0.4, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {Math.floor(p.runway * 10) / 10} <span>oy</span>
                  </motion.strong>
                  <div className="chart">
                    {Array.from({ length: months + 1 }, (_, i) => {
                      const cash = p.budget - p.start - p.burn * i;
                      return (
                        <motion.div
                          key={i}
                          title={i + " oy · " + money(Math.max(0, cash))}
                          animate={{
                            height: Math.max(2, (cash / p.budget) * 100) + "%",
                          }}
                          transition={{ duration: 0.4, delay: i * 0.015 }}
                          className={cash <= 0 ? "empty" : ""}
                        />
                      );
                    })}
                  </div>
                  <div className="line axis">
                    <span>Start</span>
                    <span>Pul qoldig‘i</span>
                    <span>{months}-oy</span>
                  </div>
                  <div className="pair stats">
                    <div>
                      <ArrowDownRight /> Bir martalik<h2>{money(p.start)}</h2>
                    </div>
                    <div>
                      <ArrowUpRight /> Har oy<h2>{money(p.burn)}</h2>
                    </div>
                  </div>
                  <div className="line">
                    {months} oyga jami xarajat <h2>{money(p.total)}</h2>
                  </div>
                  <div
                    className={"line balance " + (p.balance < 0 ? "bad" : "")}
                  >
                    {p.balance < 0 ? "Yetishmaydi" : "Qoladi"}
                    <h2>{money(Math.abs(p.balance))}</h2>
                  </div>
                  <p>
                    Daromad va soliqlarsiz taxminiy hisob. Summalar
                    yaxlitlangan.
                  </p>
                </>
              )}
            </article>
          </div>
          {p && (
            <>
              {[true, false].map((locations) => (
                <article
                  key={String(locations)}
                  className="wide"
                  id={locations ? "places" : "directions"}
                >
                  <h2>
                    {locations
                      ? "Hududlar · " + selected[1]
                      : "Yo‘nalishlar · " +
                        (office === "remote"
                          ? "Masofadan"
                          : p.districts[office][0])}
                  </h2>
                  <p>
                    {locations
                      ? "Bir kishiga 8 m². Ijara oylik sarfga, ikki oylik depozit boshlang‘ich xarajatga kiradi. Narxlar taxminiy."
                      : "Har bir yo‘nalish uchun jamoa tarkibi va texnika alohida hisoblanadi."}{" "}
                    Batafsil smeta uchun nomini tanlang.
                  </p>
                  <div className="scroll">
                    <table>
                      <thead>
                        <tr>
                          {[
                            locations ? "Hudud" : "Yo‘nalish",
                            locations ? "Ijara / oy" : "Kishi",
                            "Bir martalik",
                            "Har oy",
                            months + " oyga",
                            "Qoldiq / kamomad",
                          ].map((t) => (
                            <th key={t}>{t}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(locations ? p.places : p.tracks).map((r) => (
                          <tr key={locations ? r.office : r.track}>
                            <td>
                              <button
                                aria-pressed={
                                  locations
                                    ? r.office === office
                                    : r.track === track
                                }
                                onClick={() => {
                                  if (locations) place(r.office);
                                  else choose(r.track);
                                  document
                                    .getElementById("plan")
                                    ?.scrollIntoView();
                                }}
                              >
                                {locations
                                  ? r.office === "remote"
                                    ? "Masofadan"
                                    : p.districts[r.office][0]
                                  : tracks.find((t) => t[0] === r.track)?.[1]}
                              </button>
                            </td>
                            <td>{locations ? money(r.rent) : r.count}</td>
                            <td>{money(r.start)}</td>
                            <td>{money(r.burn)}</td>
                            <td>{money(r.total)}</td>
                            <td className={r.balance < 0 ? "bad" : "balance"}>
                              {r.balance < 0 ? "−" : "+"}
                              {money(Math.abs(r.balance))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              ))}
              <article className="wide" id="detail">
                <h2>
                  <Sparkles />
                  {selected[1]} · {p.count} kishi · {months} oy
                </h2>
                <p>
                  {selected[3]}{" "}
                  {office === "remote"
                    ? "Masofaviy ishda ijara, depozit va ofis mebeli uchun xarajat yo‘q."
                    : `Masofaviy ishga o‘tsangiz, ${money(p.initial.Mebel + p.initial.Depozit + months * (p.monthly["Ofis ijarasi"] + p.monthly["Kommunal xizmatlar"]))} tejaysiz.`}
                </p>
                {p.balance < 0 && (
                  <p>
                    {p.budget < p.start
                      ? "Budjet boshlang‘ich xarajatlarga ham yetmaydi."
                      : `Rejani saqlash uchun oylik sarfni ${money(Math.ceil(-p.balance / months))} ga kamaytirish kerak.`}
                  </p>
                )}
                {p.team.map(([role, pay, factor]) => (
                  <div className="line" key={role}>
                    {teams} × {role} (×{factor})
                    <span>{money(pay * teams)} / oy</span>
                  </div>
                ))}
                {p.ai ? (
                  <Advice key={body} body={body} />
                ) : (
                  <p>AI maslahati hozir ulanmagan.</p>
                )}
              </article>
              <div className="grid">
                {[p.initial, p.monthly].map((items, i) => (
                  <article key={i}>
                    <h2>
                      {i ? "Oylik xarajatlar" : "Boshlang‘ich xarajatlar"}
                    </h2>
                    {Object.entries(items).map(([name, value]) => (
                      <div className="line" key={name}>
                        {name}
                        <span>{money(value)}</span>
                      </div>
                    ))}
                  </article>
                ))}
              </div>
              <article className="wide" id="sources">
                <h2>
                  <BookOpen />
                  Manbalar va hisoblash usuli
                </h2>
                <p>
                  <a href="https://stat.uz/img/news/ish-haqi--uz-21_01_p64662.pdf#page=3">
                    Milliy statistika qo‘mitasi ↗
                  </a>{" "}
                  · 2025-yil, axborot va aloqa sohasidagi o‘rtacha oylik ish
                  haqi — {fmt(p.wage)} so‘m. Lavozim koeffitsiyentlari taxminiy.
                </p>
                <p>
                  <a href="https://cbu.uz/uz/arkhiv-kursov-valyut/2026-12-19/">
                    Markaziy bank ↗
                  </a>{" "}
                  · 19.12.2026 uchun saqlangan kurs — 1 USD = {rate} so‘m.
                </p>
                <p>
                  Jamoa tarkibi, jihoz, xizmat va ijara narxlari rejalashtirish
                  uchun taxmin.{" "}
                  {office !== "remote" &&
                    `Ofis har bir xodimga 8 m², ijara $\u0020${p.districts[office][1]}/m², depozit ikki oylik.`}{" "}
                  Muddat = (budjet − boshlang‘ich xarajat) / oylik sarf.
                  Soliqlar, imtiyozlar va marketing alohida hisoblanadi.
                </p>
              </article>
            </>
          )}
        </div>
      </main>
    </>
  );
}
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Planner />
    </MotionConfig>
  );
}
