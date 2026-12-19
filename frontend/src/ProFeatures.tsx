import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Check, Bookmark, Trash2, FileDown, Columns3, Lock } from "lucide-react";

export type Lang = "en" | "uz" | "ru";

/* ---------- Saved reports (this device only) ---------- */
export type Saved = {
  id: string;
  query: string;
  type?: string;
  district?: string;
  inputs: Record<string, unknown>;
  title: string;
  savedAt: string;
};
const KEY = "bk-saved-reports";
export function loadSaved(): Saved[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}
export function saveReport(s: Omit<Saved, "id" | "savedAt">): Saved[] {
  const list = loadSaved();
  const entry: Saved = { ...s, id: String(Date.now()), savedAt: new Date().toISOString() };
  const next = [entry, ...list.filter((x) => !(x.query === s.query && x.type === s.type && x.district === s.district))].slice(0, 20);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
export function removeSaved(id: string): Saved[] {
  const next = loadSaved().filter((x) => x.id !== id);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

const P = {
  en: {
    saved: "Saved reports",
    savedHint: "Stored in this browser only.",
    open: "Open",
    compareTitle: "Compare all 12 districts",
    compareLede: "The same business and your numbers, run in every Tashkent district. Click a column to sort. Nothing here is a score or ranking: each column keeps its source.",
    loading: "Running the report in 12 districts…",
    district: "District",
    population: "Population",
    wage: "Avg wage, soum",
    firms: "Firms per 1,000",
    newFirms: "New firms 2025",
    rent: "Rent, USD/m²",
    rentMonth: "Rent / month",
    monthly: "Counted monthly cost",
    startup: "Known startup cost",
    avgCity: "Tashkent average (district has too few listings)",
    avgDistrict: "district average",
    yours: "your rent",
    sources: "Sources",
    current: "current",
    pricingTitle: "Plans",
    pricingLede: "The free report stays free. Pro adds tools for people who compare places and come back to their plans. Payment is not built yet: during the pilot every Pro feature is open to everyone.",
    free: "Free",
    pro: "Pro",
    freePrice: "0 soum",
    proPrice: "Price not set yet",
    pilot: "Open to everyone during the pilot",
    freeList: ["Full 12-section report for any idea in Tashkent", "Every number tagged with its source", "Uzbek, Russian and English", "Your own numbers recalculate the report"],
    proList: ["Compare all 12 districts side by side", "Save reports on this device and reopen them", "Export the report as PDF", "Planned: shared team workspace (not built)"],
    tryCompare: "Try district comparison",
  },
  uz: {
    saved: "Saqlangan hisobotlar",
    savedHint: "Faqat shu brauzerda saqlanadi.",
    open: "Ochish",
    compareTitle: "12 tumanni solishtirish",
    compareLede: "Xuddi shu biznes va raqamlaringiz Toshkentning har bir tumanida. Saralash uchun ustunni bosing. Bu reyting yoki ball emas: har bir ustun o'z manbasiga ega.",
    loading: "Hisobot 12 tumanda hisoblanmoqda…",
    district: "Tuman",
    population: "Aholi",
    wage: "O'rt. ish haqi, so'm",
    firms: "1000 kishiga firma",
    newFirms: "Yangi firmalar 2025",
    rent: "Ijara, USD/m²",
    rentMonth: "Ijara / oy",
    monthly: "Hisoblangan oylik xarajat",
    startup: "Ma'lum boshlang'ich xarajat",
    avgCity: "Toshkent o'rtachasi (tumanda e'lonlar kam)",
    avgDistrict: "tuman o'rtachasi",
    yours: "sizning ijarangiz",
    sources: "Manbalar",
    current: "joriy",
    pricingTitle: "Tariflar",
    pricingLede: "Bepul hisobot bepul qoladi. Pro joylarni solishtiradigan va rejasiga qaytadiganlar uchun vositalar qo'shadi. To'lov hali yo'q: pilot davrida barcha Pro imkoniyatlari hammaga ochiq.",
    free: "Bepul",
    pro: "Pro",
    freePrice: "0 so'm",
    proPrice: "Narx hali belgilanmagan",
    pilot: "Pilot davrida hammaga ochiq",
    freeList: ["Toshkentdagi istalgan g'oya uchun 12 bo'limli to'liq hisobot", "Har bir raqam manbasi bilan", "O'zbek, rus va ingliz tillarida", "O'z raqamlaringiz hisobotni qayta hisoblaydi"],
    proList: ["12 tumanni yonma-yon solishtirish", "Hisobotlarni shu qurilmada saqlash va qayta ochish", "Hisobotni PDF qilib saqlash", "Rejada: jamoa uchun umumiy ish joyi (hali yo'q)"],
    tryCompare: "Tumanlarni solishtirib ko'ring",
  },
  ru: {
    saved: "Сохранённые отчёты",
    savedHint: "Хранятся только в этом браузере.",
    open: "Открыть",
    compareTitle: "Сравнить все 12 районов",
    compareLede: "Тот же бизнес и ваши числа в каждом районе Ташкента. Нажмите на столбец, чтобы отсортировать. Это не рейтинг и не оценка: у каждого столбца свой источник.",
    loading: "Считаем отчёт в 12 районах…",
    district: "Район",
    population: "Население",
    wage: "Ср. зарплата, сум",
    firms: "Фирм на 1000",
    newFirms: "Новые фирмы 2025",
    rent: "Аренда, USD/м²",
    rentMonth: "Аренда / мес.",
    monthly: "Посчитанные расходы в месяц",
    startup: "Известные стартовые расходы",
    avgCity: "среднее по Ташкенту (в районе мало объявлений)",
    avgDistrict: "среднее по району",
    yours: "ваша аренда",
    sources: "Источники",
    current: "текущий",
    pricingTitle: "Тарифы",
    pricingLede: "Бесплатный отчёт остаётся бесплатным. Pro добавляет инструменты для тех, кто сравнивает места и возвращается к своим планам. Оплаты пока нет: на время пилота все функции Pro открыты всем.",
    free: "Бесплатно",
    pro: "Pro",
    freePrice: "0 сум",
    proPrice: "Цена ещё не установлена",
    pilot: "Открыто всем на время пилота",
    freeList: ["Полный отчёт из 12 разделов по любой идее в Ташкенте", "У каждого числа указан источник", "Узбекский, русский и английский", "Ваши числа пересчитывают отчёт"],
    proList: ["Сравнение всех 12 районов рядом", "Сохранение отчётов на этом устройстве", "Экспорт отчёта в PDF", "В планах: общее пространство для команды (не готово)"],
    tryCompare: "Попробовать сравнение районов",
  },
} as const;

type Row = {
  code: string;
  en: string;
  uz: string;
  ru: string;
  population: number | null;
  wage: number | null;
  firms_per_1000: number | null;
  new_firms_2025: number | null;
  rent_usd_m2: number | null;
  rent_basis: string;
  rent_month: number;
  monthly_known: number;
  startup_known: number;
};
type Col = "population" | "wage" | "firms_per_1000" | "new_firms_2025" | "rent_usd_m2" | "rent_month" | "monthly_known" | "startup_known";

const nf = (n: number | null, d = 0) => (n === null || n === undefined ? "—" : n.toLocaleString("en-US", { maximumFractionDigits: d }));
const mn = (n: number | null) => (n === null ? "—" : (n / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 }));

export function ComparePanel({
  type,
  inputs,
  current,
  lang,
  onPick,
}: {
  type: string;
  inputs: Record<string, unknown>;
  current: string;
  lang: Lang;
  onPick: (code: string) => void;
}) {
  const t = P[lang];
  const [rows, setRows] = useState<Row[] | null>(null);
  const [sources, setSources] = useState<Record<string, string>>({});
  const [err, setErr] = useState<string | null>(null);
  const [sort, setSort] = useState<{ col: Col; dir: 1 | -1 }>({ col: "monthly_known", dir: 1 });
  const body = JSON.stringify({ type, inputs });

  useEffect(() => {
    let live = true;
    fetch("/api/idea/compare", { method: "POST", headers: { "Content-Type": "application/json" }, body })
      .then((r) => r.json())
      .then((d) => {
        if (!live) return;
        if (d.rows) {
          setRows(d.rows);
          setSources(d.sources);
          setErr(null);
        } else setErr(d.error || "error");
      })
      .catch((e) => live && setErr(String(e)));
    return () => {
      live = false;
    };
  }, [body]);

  const sorted = useMemo(() => {
    if (!rows) return [];
    return [...rows].sort((a, b) => ((a[sort.col] ?? 0) - (b[sort.col] ?? 0)) * sort.dir);
  }, [rows, sort]);
  const max = useMemo(() => {
    const m: Partial<Record<Col, number>> = {};
    for (const c of ["population", "wage", "firms_per_1000", "rent_usd_m2", "monthly_known"] as Col[]) m[c] = Math.max(...(rows ?? []).map((r) => r[c] ?? 0));
    return m;
  }, [rows]);

  const cols: [Col, string, (r: Row) => string][] = [
    ["population", t.population, (r) => nf(r.population)],
    ["wage", t.wage, (r) => nf(r.wage)],
    ["firms_per_1000", t.firms, (r) => nf(r.firms_per_1000, 1)],
    ["new_firms_2025", t.newFirms, (r) => nf(r.new_firms_2025)],
    ["rent_usd_m2", t.rent, (r) => nf(r.rent_usd_m2, 2)],
    ["rent_month", t.rentMonth, (r) => mn(r.rent_month)],
    ["monthly_known", t.monthly, (r) => mn(r.monthly_known)],
    ["startup_known", t.startup, (r) => mn(r.startup_known)],
  ];
  const bar = (c: Col, r: Row) =>
    max[c] ? <span className="cmp-bar" style={{ width: `${Math.max(4, ((r[c] ?? 0) / (max[c] || 1)) * 100)}%` }} /> : null;

  return (
    <section className="ir-section cmp" id="s-compare">
      <header className="ir-section-head">
        <span className="ir-section-index">
          <Columns3 size={16} />
        </span>
        <div>
          <h2>
            {t.compareTitle} <span className="pro-pill">PRO</span>
          </h2>
          <p className="ir-summary">{t.compareLede}</p>
        </div>
      </header>
      {err && <p className="ir-error">{err}</p>}
      {!rows && !err && <div className="skeleton-table" aria-label={t.loading}>{Array.from({ length: 6 }, (_, i) => <span key={i} />)}</div>}
      {rows && (
        <div className="cmp-scroll">
          <table className="cmp-table">
            <thead>
              <tr>
                <th>{t.district}</th>
                {cols.map(([c, label]) => (
                  <th key={c}>
                    <button onClick={() => setSort({ col: c, dir: sort.col === c ? (-sort.dir as 1 | -1) : 1 })}>
                      {label} {sort.col === c && (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.code} className={r.code === current ? "on" : ""} onClick={() => onPick(r.code)}>
                  <th>
                    {r[lang]} {r.code === current && <em>{t.current}</em>}
                  </th>
                  {cols.map(([c, , f]) => (
                    <td key={c}>
                      <span className={c === "rent_usd_m2" && r.rent_basis === "average_city" ? "cmp-city" : ""}>{f(r)}</span>
                      {bar(c, r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows && (
        <details className="cmp-sources">
          <summary>{t.sources}</summary>
          <ul>
            <li>
              <span className="cmp-city">12.34</span> = {t.avgCity}
            </li>
            {Object.entries(sources).map(([k, v]) => (
              <li key={k}>
                <b>{k}</b>: {v}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

export function SavedList({ items, lang, onOpen, onRemove }: { items: Saved[]; lang: Lang; onOpen: (s: Saved) => void; onRemove: (id: string) => void }) {
  const t = P[lang];
  if (!items.length) return null;
  return (
    <div className="saved">
      <h3>
        <Bookmark size={14} /> {t.saved} <span>{t.savedHint}</span>
      </h3>
      <ul>
        {items.map((s) => (
          <li key={s.id}>
            <button className="saved-open" onClick={() => onOpen(s)}>
              {s.title}
              <small>{new Date(s.savedAt).toLocaleString(lang === "en" ? "en-GB" : lang === "ru" ? "ru-RU" : "uz-UZ")}</small>
            </button>
            <button className="ir-icon" aria-label="Remove" onClick={() => onRemove(s.id)}>
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Pricing({ lang, onCompare }: { lang: Lang; onCompare?: () => void }) {
  const t = P[lang];
  return (
    <section className="pricing" id="plans">
      <h2>{t.pricingTitle}</h2>
      <p className="pricing-lede">{t.pricingLede}</p>
      <div className="pricing-grid">
        <article className="plan">
          <h3>{t.free}</h3>
          <p className="plan-price">{t.freePrice}</p>
          <ul>
            {t.freeList.map((x) => (
              <li key={x}>
                <Check size={14} /> {x}
              </li>
            ))}
          </ul>
        </article>
        <article className="plan plan-pro">
          <h3>
            {t.pro} <span className="pro-pill">PRO</span>
          </h3>
          <p className="plan-price">{t.proPrice}</p>
          <p className="plan-pilot">{t.pilot}</p>
          <ul>
            {t.proList.map((x, i) => (
              <li key={x} className={i === 3 ? "planned" : ""}>
                {i === 3 ? <Lock size={14} /> : i === 2 ? <FileDown size={14} /> : <Check size={14} />} {x}
              </li>
            ))}
          </ul>
          {onCompare && (
            <button className="ir-btn" onClick={onCompare}>
              <Columns3 size={16} /> {t.tryCompare}
            </button>
          )}
        </article>
      </div>
    </section>
  );
}
