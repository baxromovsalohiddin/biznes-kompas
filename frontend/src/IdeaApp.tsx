import { useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  Moon,
  Sun,
  Printer,
  Search,
  ExternalLink,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  Plus,
  Trash2,
} from "lucide-react";
import { GirihField } from "./components/Girih";
import mark from "./assets/bk-mark-reversed.svg";
import "./idea.css";

/* ---------- Types (mirror backend/api/idea_report.py) ---------- */
type Tag = "cited" | "derived" | "assumption" | "user" | "unknown";
type Item = {
  label: string;
  value: number | string | null;
  tag: Tag;
  unit?: string;
  source?: string;
  status?: string;
  note?: string;
  url?: string;
};
type Section = {
  id: string;
  title: string;
  summary: string;
  items: Item[];
  warnings?: string[];
  unknowns?: string[];
  note?: string;
};
type Post = { title: string; at_once: number; wage?: number | null };
type Inputs = Record<string, number | string | Post[] | undefined>;
type Option = { key: string; en: string; uz: string };
type District = { code: string; en: string; uz: string };
type Report = {
  status: "ok" | "need_type" | "need_district";
  query: string;
  message?: string;
  type?: { key: string; en: string; uz: string; sector: string } | string;
  district?: { code: string; en: string; uz: string };
  inputs?: Inputs;
  defaults?: {
    area_m2: number;
    open_hours: number;
    open_days: number;
    posts: Post[];
    deposit_months: number;
    usd_to_soum: number;
    legal_form: string;
  };
  headline?: {
    monthly_known: number;
    monthly_includes_utilities: boolean;
    startup_known: number;
    startup_complete: boolean;
    break_even: number | null;
    measures: number;
    unknowns: number;
  };
  tag_counts?: Partial<Record<Tag, number>>;
  sections?: Section[];
  generated?: string;
  options?: { types: Option[]; districts: District[]; examples: string[] };
};
type Lang = "en" | "uz";

/* ---------- Copy ---------- */
const T = {
  en: {
    kicker: "Tashkent city · data snapshot 19 Dec 2026",
    title: "Type a business. Get the full report.",
    lede: "District, rivals, rent, utilities, staff, startup budget, tax, registration, licences and support measures. Every number shows where it comes from, and what we don't know stays blank.",
    placeholder: "e.g. Coffee shop in Chilanzar",
    go: "Get report",
    try: "Try",
    legend: "How to read the tags",
    tags: {
      cited: "From a named source",
      derived: "Calculated from sources and your numbers",
      assumption: "Starting value, not data: change it",
      user: "You entered it",
      unknown: "No source: left blank",
    },
    pickType: "Which kind of business is it?",
    pickDistrict: "Which Tashkent district?",
    monthly: "Monthly costs we can count",
    monthlyNoUtil: "utilities not yet included",
    startup: "Startup budget",
    startupPartial: "known parts only",
    breakEven: "Break-even sales a month",
    breakEvenNeed: "enter margin",
    measures: "Support measures that fit",
    unknowns: "Values left unknown",
    yourNumbers: "Your numbers",
    yourNumbersHint: "Blank fields use the tagged starting values or stay unknown. Amounts in soum.",
    update: "Update report",
    reset: "Clear my numbers",
    showAll: "Show all",
    showLess: "Show fewer",
    source: "Source",
    loading: "Building your report…",
    error: "Could not reach the report service. Is the backend running?",
    nav: { report: "Report", it: "IT planner", stats: "Register statistics" },
    contents: "Contents",
    print: "Save as PDF",
    disclaimer: "Not financial or legal advice. Check rules with the agency before you sign or pay.",
  },
  uz: {
    kicker: "Toshkent shahri · ma'lumotlar 2026-yil 19-dekabr holatiga",
    title: "Biznesingizni yozing. To'liq hisobot oling.",
    lede: "Tuman, raqobatchilar, ijara, kommunal, xodimlar, boshlang'ich budjet, soliq, ro'yxatdan o'tish, litsenziya va davlat yordami. Har bir raqam manbasini ko'rsatadi; noma'lum narsa bo'sh qoladi.",
    placeholder: "masalan: Chilonzorda qahvaxona",
    go: "Hisobot",
    try: "Misollar",
    legend: "Belgilar ma'nosi",
    tags: {
      cited: "Manbadan olingan",
      derived: "Manba va sizning raqamlaringizdan hisoblangan",
      assumption: "Boshlang'ich qiymat, ma'lumot emas: o'zgartiring",
      user: "Siz kiritgansiz",
      unknown: "Manba yo'q: bo'sh qoldirildi",
    },
    pickType: "Bu qanday biznes?",
    pickDistrict: "Toshkentning qaysi tumani?",
    monthly: "Hisoblangan oylik xarajat",
    monthlyNoUtil: "kommunal hali kiritilmagan",
    startup: "Boshlang'ich budjet",
    startupPartial: "faqat ma'lum qismlar",
    breakEven: "Zararsizlik nuqtasi (oylik savdo)",
    breakEvenNeed: "marjani kiriting",
    measures: "Mos davlat yordami",
    unknowns: "Noma'lum qiymatlar",
    yourNumbers: "Sizning raqamlaringiz",
    yourNumbersHint: "Bo'sh maydonlar belgilangan boshlang'ich qiymatni oladi yoki noma'lum qoladi. Summalar so'mda.",
    update: "Hisobotni yangilash",
    reset: "Raqamlarni tozalash",
    showAll: "Hammasini ko'rsatish",
    showLess: "Kamroq",
    source: "Manba",
    loading: "Hisobot tayyorlanmoqda…",
    error: "Hisobot xizmatiga ulanib bo'lmadi. Backend ishlayaptimi?",
    nav: { report: "Hisobot", it: "IT rejalashtirish", stats: "Reestr statistikasi" },
    contents: "Mundarija",
    print: "PDF saqlash",
    disclaimer: "Moliyaviy yoki yuridik maslahat emas. To'lash yoki imzolashdan oldin idorada tekshiring.",
  },
} as const;

const SECTION_UZ: Record<string, string> = {
  district: "Tuman profili",
  rivals: "Raqobatchilar va firmalar",
  rent: "Ijara",
  utilities: "Kommunal xizmatlar",
  staff: "Xodimlar va ish haqi",
  budget: "Boshlang'ich budjet va zaxira",
  tax: "Soliq va tashkiliy shakl",
  registration: "Ro'yxatdan o'tish va yig'imlar",
  licences: "Litsenziya va qoidalar",
  support: "Mos davlat yordami",
  next: "Keyingi qadamlar",
  warnings: "Ma'lumot ogohlantirishlari",
};

const FIELDS: { key: string; en: string; uz: string; step?: string; group: string }[] = [
  { key: "area_m2", en: "Floor area, m²", uz: "Maydon, m²", group: "place" },
  { key: "rent_usd_m2", en: "Rent quote, USD per m²", uz: "Ijara, USD/m²", step: "0.1", group: "place" },
  { key: "rent_zone", en: "Land-tax zone (1–5)", uz: "Yer solig'i zonasi (1–5)", group: "place" },
  { key: "deposit_months", en: "Rent deposit, months", uz: "Depozit, oy", group: "place" },
  { key: "usd_to_soum", en: "Soum per USD", uz: "1 USD = so'm", step: "0.01", group: "place" },
  { key: "open_hours", en: "Open hours a day", uz: "Kunlik ish soati", group: "staff" },
  { key: "open_days", en: "Open days a week", uz: "Haftalik ish kuni", group: "staff" },
  { key: "monthly_revenue", en: "Expected sales a month", uz: "Oylik savdo", group: "money" },
  { key: "gross_margin", en: "Gross margin (0–1)", uz: "Yalpi marja (0–1)", step: "0.01", group: "money" },
  { key: "cash", en: "Cash you have", uz: "Mavjud mablag'", group: "money" },
  { key: "fit_out", en: "Fit-out and repairs", uz: "Ta'mir", group: "money" },
  { key: "equipment", en: "Equipment", uz: "Jihozlar", group: "money" },
  { key: "initial_stock", en: "First stock", uz: "Boshlang'ich tovar", group: "money" },
  { key: "reserve_months", en: "Cash reserve, months", uz: "Zaxira, oy", group: "money" },
  { key: "kwh", en: "Electricity, kWh a month", uz: "Elektr, kVt·soat/oy", group: "util" },
  { key: "gas_m3", en: "Gas, m³ a month", uz: "Gaz, m³/oy", group: "util" },
  { key: "water_m3", en: "Water, m³ a month", uz: "Suv, m³/oy", group: "util" },
  { key: "waste_m3", en: "Solid waste, m³ a month", uz: "Chiqindi, m³/oy", group: "util" },
];
const GROUPS: Record<string, { en: string; uz: string }> = {
  place: { en: "Premises", uz: "Joy" },
  staff: { en: "Hours and staff", uz: "Ish vaqti va xodimlar" },
  money: { en: "Money", uz: "Pul" },
  util: { en: "Utilities usage", uz: "Kommunal iste'mol" },
};

/* ---------- Helpers ---------- */
const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
function fmtValue(it: Item): string {
  if (it.value === null || it.value === undefined) return "unknown";
  if (typeof it.value === "number") {
    const unit = it.unit ?? "";
    if (unit === "%" || unit.startsWith("% ")) return `${nf.format(it.value)}${unit}`;
    return unit ? `${nf.format(it.value)} ${unit}` : nf.format(it.value);
  }
  return it.unit ? `${it.value} ${it.unit}` : String(it.value);
}
function soum(n: number | null | undefined) {
  if (n === null || n === undefined) return "—";
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toLocaleString("en-US", { maximumFractionDigits: 2 })} bn`;
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 })} mn`;
  return n.toLocaleString("en-US");
}

async function fetchReport(body: object): Promise<Report> {
  const res = await fetch("/api/idea/report", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json as Report;
}

function TagBadge({ tag, lang }: { tag: Tag; lang: Lang }) {
  return (
    <span className={`ir-tag ir-tag-${tag}`} title={T[lang].tags[tag]}>
      {tag}
    </span>
  );
}

function ItemRow({ it, lang }: { it: Item; lang: Lang }) {
  return (
    <div className={`ir-item ir-item-${it.tag}`}>
      <div className="ir-item-main">
        <div className="ir-item-label">{it.label}</div>
        <div className="ir-item-value">{fmtValue(it)}</div>
      </div>
      <div className="ir-item-meta">
        <TagBadge tag={it.tag} lang={lang} />
        {it.status && <span className={`ir-status ir-status-${it.status}`}>{it.status}</span>}
        {it.source && <span className="ir-source">{it.source}</span>}
        {it.url && (
          <a className="ir-link" href={it.url} target="_blank" rel="noreferrer">
            {T[lang].source} <ExternalLink size={12} />
          </a>
        )}
      </div>
      {it.note && <p className="ir-note">{it.note}</p>}
    </div>
  );
}

function SectionCard({ s, lang, index }: { s: Section; lang: Lang; index: number }) {
  const long = s.id === "support" || s.id === "warnings";
  const [open, setOpen] = useState(false);
  const shown = long && !open ? s.items.slice(0, 8) : s.items;
  const title = lang === "uz" ? SECTION_UZ[s.id] ?? s.title : s.title;
  return (
    <section className="ir-section" id={`s-${s.id}`}>
      <header className="ir-section-head">
        <span className="ir-section-index">{String(index + 1).padStart(2, "0")}</span>
        <div>
          <h2>{title}</h2>
          <p className="ir-summary">{s.summary}</p>
          {s.note && <p className="ir-section-note">{s.note}</p>}
        </div>
      </header>
      {s.warnings && s.warnings.length > 0 && (
        <ul className="ir-warnings">
          {s.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}
      {s.id === "next" ? (
        <ol className="ir-steps">
          {s.items.map((it) => (
            <li key={it.label}>{String(it.value)}</li>
          ))}
        </ol>
      ) : s.id === "warnings" ? (
        <>
          <ul className="ir-warn-list">
            {shown.map((it) => (
              <li key={it.label}>
                {it.label} <span className="ir-source">({String(it.value)})</span>
              </li>
            ))}
          </ul>
          {s.unknowns && s.unknowns.length > 0 && (
            <div className="ir-unknowns">
              <h3>{lang === "uz" ? "Noma'lum qoldirilgan qiymatlar" : "Left unknown in this report"}</h3>
              <ul>
                {s.unknowns.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <div className="ir-items">
          {shown.map((it, i) => (
            <ItemRow key={it.label + i} it={it} lang={lang} />
          ))}
        </div>
      )}
      {long && s.items.length > 8 && (
        <button className="ir-more" onClick={() => setOpen(!open)}>
          {open ? T[lang].showLess : `${T[lang].showAll} (${s.items.length})`} <ChevronDown size={14} className={open ? "flip" : ""} />
        </button>
      )}
    </section>
  );
}

function NumbersPanel({
  report,
  inputs,
  setInputs,
  onSubmit,
  lang,
  busy,
}: {
  report: Report;
  inputs: Inputs;
  setInputs: (v: Inputs) => void;
  onSubmit: (v: Inputs) => void;
  lang: Lang;
  busy: boolean;
}) {
  const d = report.defaults!;
  const posts: Post[] = (inputs.posts as Post[] | undefined) ?? d.posts.map((p) => ({ ...p, wage: null }));
  const setField = (k: string, v: string) => {
    const next = { ...inputs };
    if (v === "") delete next[k];
    else next[k] = v;
    setInputs(next);
  };
  const setPosts = (p: Post[]) => setInputs({ ...inputs, posts: p });
  const placeholder = (k: string) => {
    const map: Record<string, number | string | undefined> = {
      area_m2: d.area_m2,
      open_hours: d.open_hours,
      open_days: d.open_days,
      deposit_months: d.deposit_months,
      usd_to_soum: d.usd_to_soum,
    };
    return map[k] !== undefined ? String(map[k]) : lang === "uz" ? "noma'lum" : "unknown";
  };
  return (
    <form
      className="ir-panel"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(inputs);
      }}
    >
      <h3>
        <SlidersHorizontal size={16} /> {T[lang].yourNumbers}
      </h3>
      <p className="ir-panel-hint">{T[lang].yourNumbersHint}</p>
      <label className="ir-field">
        <span>{lang === "uz" ? "Tashkiliy shakl" : "Legal form"}</span>
        <select value={(inputs.legal_form as string) ?? ""} onChange={(e) => setField("legal_form", e.target.value)}>
          <option value="">{lang === "uz" ? "YaTT (boshlang'ich)" : "Sole proprietor (starting value)"}</option>
          <option value="sole_proprietor">{lang === "uz" ? "YaTT" : "Sole proprietor"}</option>
          <option value="llc">{lang === "uz" ? "MChJ" : "LLC"}</option>
        </select>
      </label>
      {Object.entries(GROUPS).map(([g, gl]) => (
        <fieldset key={g} className="ir-group">
          <legend>{gl[lang]}</legend>
          {FIELDS.filter((f) => f.group === g).map((f) => (
            <label key={f.key} className="ir-field">
              <span>{f[lang]}</span>
              <input
                type="number"
                inputMode="decimal"
                step={f.step ?? "any"}
                value={(inputs[f.key] as string | undefined) ?? ""}
                placeholder={placeholder(f.key)}
                onChange={(e) => setField(f.key, e.target.value)}
              />
            </label>
          ))}
          {g === "staff" && (
            <div className="ir-posts">
              <div className="ir-posts-head">
                <span>{lang === "uz" ? "Lavozim" : "Post"}</span>
                <span>{lang === "uz" ? "Bir vaqtda" : "At once"}</span>
                <span>{lang === "uz" ? "Ish haqi" : "Gross wage"}</span>
                <span />
              </div>
              {posts.map((p, i) => (
                <div className="ir-post" key={i}>
                  <input
                    value={p.title}
                    aria-label="Post"
                    onChange={(e) => setPosts(posts.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                  />
                  <input
                    type="number"
                    min={0}
                    value={p.at_once}
                    aria-label="People at once"
                    onChange={(e) => setPosts(posts.map((x, j) => (j === i ? { ...x, at_once: Number(e.target.value) } : x)))}
                  />
                  <input
                    type="number"
                    min={0}
                    value={p.wage ?? ""}
                    placeholder="SIAT avg"
                    aria-label="Gross wage"
                    onChange={(e) =>
                      setPosts(posts.map((x, j) => (j === i ? { ...x, wage: e.target.value === "" ? null : Number(e.target.value) } : x)))
                    }
                  />
                  <button type="button" className="ir-icon" aria-label="Remove" onClick={() => setPosts(posts.filter((_, j) => j !== i))}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="ir-add"
                onClick={() => setPosts([...posts, { title: lang === "uz" ? "Xodim" : "Staff", at_once: 1, wage: null }])}
              >
                <Plus size={14} /> {lang === "uz" ? "Lavozim qo'shish" : "Add post"}
              </button>
            </div>
          )}
        </fieldset>
      ))}
      <div className="ir-panel-actions">
        <button type="submit" className="ir-btn" disabled={busy}>
          {T[lang].update}
        </button>
        <button
          type="button"
          className="ir-btn ir-btn-ghost"
          onClick={() => {
            setInputs({});
            onSubmit({});
          }}
        >
          <RotateCcw size={14} /> {T[lang].reset}
        </button>
      </div>
    </form>
  );
}

function cleanInputs(inputs: Inputs) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(inputs)) {
    if (v === undefined || v === "") continue;
    out[k] = v;
  }
  return out;
}

export default function IdeaApp() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("bk-idea-lang") as Lang) || "en");
  const [light, setLight] = useState(() => localStorage.getItem("bk-theme") === "light");
  const [query, setQuery] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [inputs, setInputs] = useState<Inputs>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pick, setPick] = useState<{ type?: string; district?: string }>({});
  const reportRef = useRef<HTMLDivElement>(null);
  const [opts, setOpts] = useState<{ types: Option[]; districts: District[] }>({ types: [], districts: [] });
  const t = T[lang];

  useEffect(() => {
    fetch("/api/idea/options")
      .then((r) => r.json())
      .then((o) => setOpts({ types: o.types, districts: o.districts }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const theme = light ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("bk-theme", theme);
  }, [light]);
  useEffect(() => {
    localStorage.setItem("bk-idea-lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  async function run(q: string, sel: { type?: string; district?: string }, inp: Inputs, scroll = false) {
    setBusy(true);
    setError(null);
    try {
      const r = await fetchReport({ query: q, type: sel.type, district: sel.district, inputs: cleanInputs(inp) });
      setReport(r);
      if (r.status === "ok") {
        setPick({ type: (r.type as { key: string }).key, district: r.district!.code });
        const url = new URL(window.location.href);
        url.searchParams.set("q", q);
        window.history.replaceState(null, "", url);
      }
      if (scroll) setTimeout(() => reportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    } catch (e) {
      setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : t.error);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      setQuery(q);
      run(q, {}, {}, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (q: string) => {
    if (!q.trim()) return;
    setQuery(q);
    setInputs({});
    setPick({});
    run(q, {}, {}, true);
  };

  const ok = report?.status === "ok" ? report : null;
  const typeObj = ok && typeof ok.type === "object" ? ok.type : null;
  const examples = useMemo(
    () =>
      lang === "uz"
        ? ["Chilonzorda qahvaxona", "Yunusobodda sartaroshxona", "Mirzo Ulug'bekda dorixona", "Yakkasaroyda oziq-ovqat do'koni", "Mirobodda IT kompaniya", "Sergelida ingliz tili kurslari"]
        : ["Coffee shop in Chilanzar", "Barbershop in Yunusabad", "Pharmacy in Mirzo Ulugbek", "Grocery store in Yakkasaray", "IT company in Mirabad", "English courses in Sergeli"],
    [lang],
  );

  return (
    <MotionConfig reducedMotion="user">
      <header className="site-header">
        <div className="wrap header-row">
          <a href="./" className="brand">
            <img className="brand-mark" width="32" height="32" src={mark} alt="" />
            <span className="brand-name">Biznes Kompas</span>
          </a>
          <nav className="site-nav">
            <a href="./" className="active">
              <span className="nav-index">01</span>
              {t.nav.report}
            </a>
            <a href="?view=it-planner">
              <span className="nav-index">02</span>
              {t.nav.it}
            </a>
            <a href="?view=stats">
              <span className="nav-index">03</span>
              {t.nav.stats}
            </a>
          </nav>
          <div className="header-controls">
            <div className="ir-lang" role="group" aria-label="Language">
              {(["en", "uz"] as Lang[]).map((l) => (
                <button key={l} className={l === lang ? "on" : ""} onClick={() => setLang(l)}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <button className="theme-toggle" aria-label="Theme" onClick={() => setLight(!light)}>
              {light ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <button className="theme-toggle" aria-label={t.print} title={t.print} disabled={!ok} onClick={() => window.print()}>
              <Printer size={16} />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="ir">
        <section className="hero ir-hero">
          <GirihField className="hero-field" />
          <div className="wrap ir-hero-inner">
            <p className="hero-kicker">
              <span className="kicker-rule" />
              {t.kicker}
            </p>
            <h1 className="hero-title">{t.title}</h1>
            <p className="hero-lede">{t.lede}</p>
            <form
              className="ir-search"
              onSubmit={(e) => {
                e.preventDefault();
                submit(query);
              }}
            >
              <Search size={20} className="ir-search-icon" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.placeholder}
                aria-label={t.placeholder}
                maxLength={300}
                autoFocus
              />
              <button type="submit" className="ir-btn" disabled={busy || !query.trim()}>
                {t.go} <ArrowRight size={16} />
              </button>
            </form>
            <div className="ir-examples">
              <span>{t.try}:</span>
              {examples.map((ex) => (
                <button key={ex} onClick={() => submit(ex)}>
                  {ex}
                </button>
              ))}
            </div>
            <div className="ir-legend" aria-label={t.legend}>
              {(Object.keys(t.tags) as Tag[]).map((k) => (
                <span key={k}>
                  <TagBadge tag={k} lang={lang} /> {t.tags[k]}
                </span>
              ))}
            </div>
          </div>
        </section>

        <div ref={reportRef} className="wrap ir-body">
          {busy && !report && <p className="ir-loading">{t.loading}</p>}
          {error && <p className="ir-error">{error}</p>}

          {report && report.status !== "ok" && report.options && (
            <div className="ir-pick">
              <p className="ir-pick-msg">{report.message}</p>
              <h3>{report.status === "need_type" ? t.pickType : t.pickDistrict}</h3>
              <div className="ir-chips">
                {report.status === "need_type"
                  ? report.options.types.map((o) => (
                      <button
                        key={o.key}
                        onClick={() => {
                          const sel = { ...pick, type: o.key };
                          setPick(sel);
                          run(report.query, sel, inputs, false);
                        }}
                      >
                        {o[lang]}
                      </button>
                    ))
                  : report.options.districts.map((o) => (
                      <button
                        key={o.code}
                        onClick={() => {
                          const sel = { type: typeof report.type === "string" ? report.type : pick.type, district: o.code };
                          setPick(sel);
                          run(report.query, sel, inputs, false);
                        }}
                      >
                        {o[lang]}
                      </button>
                    ))}
              </div>
            </div>
          )}

          {ok && typeObj && ok.headline && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className={busy ? "ir-busy" : ""}>
              <div className="ir-title-row">
                <div>
                  <p className="ir-for">“{ok.query}”</p>
                  <h2 className="ir-title">
                    {typeObj[lang]} · {ok.district![lang]}
                  </h2>
                  <p className="ir-sub">
                    {lang === "uz" ? "SIAT faoliyat turi" : "SIAT activity"}: {typeObj.sector}
                  </p>
                </div>
                <div className="ir-switch">
                  <select
                    value={pick.type}
                    aria-label="Business type"
                    onChange={(e) => {
                      const sel = { ...pick, type: e.target.value };
                      setPick(sel);
                      const ni = { ...inputs };
                      delete ni.posts;
                      setInputs(ni);
                      run(ok.query, sel, ni);
                    }}
                  >
                    {opts.types.map((o) => (
                      <option key={o.key} value={o.key}>
                        {o[lang]}
                      </option>
                    ))}
                  </select>
                  <select
                    value={pick.district}
                    aria-label="District"
                    onChange={(e) => {
                      const sel = { ...pick, district: e.target.value };
                      setPick(sel);
                      run(ok.query, sel, inputs);
                    }}
                  >
                    {opts.districts.map((o) => (
                      <option key={o.code} value={o.code}>
                        {o[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="ir-cards">
                <div className="ir-card">
                  <span>{t.monthly}</span>
                  <strong>{soum(ok.headline.monthly_known)}</strong>
                  <em>soum{!ok.headline.monthly_includes_utilities && ` · ${t.monthlyNoUtil}`}</em>
                </div>
                <div className="ir-card">
                  <span>{t.startup}</span>
                  <strong>{soum(ok.headline.startup_known)}</strong>
                  <em>soum{!ok.headline.startup_complete && ` · ${t.startupPartial}`}</em>
                </div>
                <div className="ir-card">
                  <span>{t.breakEven}</span>
                  <strong>{ok.headline.break_even ? soum(ok.headline.break_even) : "unknown"}</strong>
                  <em>{ok.headline.break_even ? "soum" : t.breakEvenNeed}</em>
                </div>
                <div className="ir-card">
                  <span>{t.measures}</span>
                  <strong>{ok.headline.measures}</strong>
                  <em>{lang === "uz" ? "Toshkentga mos" : "fit Tashkent"}</em>
                </div>
                <div className="ir-card ir-card-unknown">
                  <span>{t.unknowns}</span>
                  <strong>{ok.headline.unknowns}</strong>
                  <em>{lang === "uz" ? "taxmin qilinmagan" : "not guessed"}</em>
                </div>
              </div>

              <div className="ir-tagbar">
                {(["cited", "derived", "assumption", "user", "unknown"] as Tag[]).map((k) =>
                  ok.tag_counts?.[k] ? (
                    <span key={k}>
                      <TagBadge tag={k} lang={lang} /> {ok.tag_counts[k]}
                    </span>
                  ) : null,
                )}
              </div>

              <div className="ir-layout">
                <aside className="ir-aside">
                  <nav className="ir-toc" aria-label={t.contents}>
                    <h3>{t.contents}</h3>
                    {ok.sections!.map((s, i) => (
                      <a key={s.id} href={`#s-${s.id}`}>
                        <span>{String(i + 1).padStart(2, "0")}</span> {lang === "uz" ? SECTION_UZ[s.id] ?? s.title : s.title}
                      </a>
                    ))}
                  </nav>
                  <NumbersPanel
                    report={ok}
                    inputs={inputs}
                    setInputs={setInputs}
                    onSubmit={(v) => run(ok.query, pick, v)}
                    lang={lang}
                    busy={busy}
                  />
                </aside>
                <div className="ir-sections">
                  {ok.sections!.map((s, i) => (
                    <SectionCard key={s.id} s={s} lang={lang} index={i} />
                  ))}
                  <p className="ir-foot">
                    {ok.generated} {t.disclaimer}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}

