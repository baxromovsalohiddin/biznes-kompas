import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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
  Bookmark,
  BookmarkCheck,
  FileDown,
  Columns3,
  FileText,
  Link2,
  Check,
  ShieldCheck,
  CircleHelp,
} from "lucide-react";
import { GirihField } from "./components/Girih";
import mark from "./assets/bk-mark-reversed.svg";
import "./idea.css";
import { NearbyMap, type MapConfig } from "./NearbyMap";
import { SupportBody } from "./Benefits";
import { ComparePanel, SavedList, loadSaved, removeSaved, saveReport, type Saved } from "./ProFeatures";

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
  source_lang?: string;
  average?: boolean;
  kind?: string;
  where?: string;
  types?: string[];
  who?: string;
  when?: string;
  check?: boolean;
  tashkent_fit?: string;
};
type Section = {
  id: string;
  title: string;
  summary: string;
  items: Item[];
  warnings?: string[];
  note?: string;
  map?: MapConfig;
  catalog_total?: number;
};
type Post = { title: string; at_once: number; wage?: number | null };
type Inputs = Record<string, number | string | Post[] | undefined>;
type Option = { key: string; en: string; uz: string; ru: string };
type District = { code: string; en: string; uz: string; ru: string };
type Report = {
  status: "ok" | "need_type" | "need_district";
  query: string;
  message?: string;
  type?: { key: string; en: string; uz: string; ru: string; sector: string } | string;
  district?: { code: string; en: string; uz: string; ru: string };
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
    rent_month: number;
    rent_basis: string;
    rent_usd_m2?: number | null;
    area_m2?: number;
    startup_known: number;
    startup_complete: boolean;
    break_even: number | null;
    measures: number;
    unknowns: number;
  };
  fx?: { usd_to_soum: number; source: string; status: string; date?: string };
  tag_counts?: Partial<Record<Tag, number>>;
  sections?: Section[];
  generated?: string;
  options?: { types: Option[]; districts: District[]; examples: string[] };
};
type Lang = "en" | "uz" | "ru";

/* ---------- Copy ---------- */
const T = {
  en: {
    kicker: "Tashkent city · data snapshot 19 Dec 2026",
    title: "Know what your business will cost before you spend a soum.",
    lede: "Type your idea. See rent, staff, taxes, licences and the similar places already near you, each number with its source.",
    trust: "Free · No sign-up · Data: SIAT, lex.uz, stat.uz",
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
    measures: "Benefits and support that fit",
    unknowns: "Values left unknown",
    yourNumbers: "Your numbers",
    yourNumbersHint: "Blank fields use the tagged starting values or stay unknown.",
    update: "Update report",
    reset: "Clear my numbers",
    showAll: "Show all",
    showLess: "Show fewer",
    source: "Source",
    loading: "Building your report…",
    error: "Could not reach the report service. Is the backend running?",
    nav: { report: "Report", it: "IT planner" },
    contents: "Contents",
    print: "Save as PDF",
    disclaimer: "Not financial or legal advice. Check rules with the agency before you sign or pay.",
  },
  uz: {
    kicker: "Toshkent shahri · ma'lumotlar 2026-yil 19-dekabr holatiga",
    title: "Pul sarflashdan oldin biznesingiz qanchaga tushishini biling.",
    lede: "G'oyangizni yozing. Ijara, xodimlar, soliq, litsenziya va yaqin atrofdagi o'xshash joylarni ko'ring, har bir raqam manbasi bilan.",
    trust: "Bepul · Ro'yxatdan o'tish shart emas · Ma'lumot: SIAT, lex.uz, stat.uz",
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
    measures: "Mos imtiyozlar va davlat yordami",
    unknowns: "Noma'lum qiymatlar",
    yourNumbers: "Sizning raqamlaringiz",
    yourNumbersHint: "Bo'sh maydonlar belgilangan boshlang'ich qiymatni oladi yoki noma'lum qoladi.",
    update: "Hisobotni yangilash",
    reset: "Raqamlarni tozalash",
    showAll: "Hammasini ko'rsatish",
    showLess: "Kamroq",
    source: "Manba",
    loading: "Hisobot tayyorlanmoqda…",
    error: "Hisobot xizmatiga ulanib bo'lmadi. Backend ishlayaptimi?",
    nav: { report: "Hisobot", it: "IT rejalashtirish" },
    contents: "Mundarija",
    print: "PDF saqlash",
    disclaimer: "Moliyaviy yoki yuridik maslahat emas. To'lash yoki imzolashdan oldin idorada tekshiring.",
  },
  ru: {
    kicker: "Ташкент · данные на 19 декабря 2026",
    title: "Узнайте, во сколько обойдётся ваш бизнес, до того как потратите первый сум.",
    lede: "Напишите идею. Увидите аренду, персонал, налоги, лицензии и похожие места рядом, у каждого числа есть источник.",
    trust: "Бесплатно · Без регистрации · Данные: SIAT, lex.uz, stat.uz",
    placeholder: "например: кофейня в Чиланзаре",
    go: "Отчёт",
    try: "Примеры",
    legend: "Что значат метки",
    tags: {
      cited: "Из названного источника",
      derived: "Посчитано из источников и ваших чисел",
      assumption: "Начальное значение, не данные: измените",
      user: "Введено вами",
      unknown: "Источника нет: оставлено пустым",
    },
    pickType: "Какой это бизнес?",
    pickDistrict: "Какой район Ташкента?",
    monthly: "Расходы в месяц, которые можно посчитать",
    monthlyNoUtil: "без коммунальных",
    startup: "Стартовый бюджет",
    startupPartial: "только известные части",
    breakEven: "Безубыточность, продажи в месяц",
    breakEvenNeed: "введите маржу",
    measures: "Подходящие льготы и меры поддержки",
    unknowns: "Неизвестных значений",
    yourNumbers: "Ваши числа",
    yourNumbersHint: "Пустые поля берут отмеченные начальные значения или остаются неизвестными.",
    update: "Обновить отчёт",
    reset: "Очистить мои числа",
    showAll: "Показать все",
    showLess: "Свернуть",
    source: "Источник",
    loading: "Готовим отчёт…",
    error: "Не удалось связаться с сервисом отчётов. Бэкенд запущен?",
    nav: { report: "Отчёт", it: "IT-планировщик" },
    contents: "Содержание",
    print: "Сохранить PDF",
    disclaimer: "Не финансовая и не юридическая консультация. Проверяйте правила в ведомстве до оплаты или подписания.",
  },
} as const;

const STATUS: Record<Lang, Record<string, string>> = {
  en: {},
  uz: { confirmed: "tasdiqlangan", reported: "xabar qilingan", observed: "kuzatilgan", draft: "loyiha", unknown: "noma'lum", derived: "hisoblangan" },
  ru: { confirmed: "подтверждено", reported: "по сообщениям", observed: "наблюдение", draft: "проект", unknown: "неизвестно", derived: "расчёт" },
};

const W = {
  en: { optional: "optional", avg: "average", skipAvg: "skip = average", rentAvg: "rent is an average", rentYours: "your rent", save: "Save", savedOk: "Saved", copyLink: "Copy link", copied: "Link copied", pdf: "PDF", tabReport: "Report", tabCompare: "Compare districts", unknown: "unknown", soum: "soum", bn: "bn", mn: "mn", srcEn: "source text in English", activity: "SIAT activity", fit: "fit Tashkent",
        notGuessed: "not guessed", left: "Left unknown in this report", legal: "Legal form", spStart: "Sole proprietor (starting value)",
        sp: "Sole proprietor", llc: "LLC", post: "Post", atOnce: "At once", wage: "Gross wage", addPost: "Add post", staff: "Staff",
        tag: { cited: "cited", derived: "derived", assumption: "assumption", user: "you", unknown: "unknown" } },
  uz: { optional: "ixtiyoriy", avg: "o'rtacha", skipAvg: "bo'sh = o'rtacha", rentAvg: "ijara o'rtacha qiymat", rentYours: "sizning ijarangiz", save: "Saqlash", savedOk: "Saqlandi", copyLink: "Havolani nusxalash", copied: "Havola nusxalandi", pdf: "PDF", tabReport: "Hisobot", tabCompare: "Tumanlarni solishtirish", unknown: "noma'lum", soum: "so'm", bn: "mlrd", mn: "mln", srcEn: "manba matni inglizcha", activity: "SIAT faoliyat turi", fit: "Toshkentga mos",
        notGuessed: "taxmin qilinmagan", left: "Hisobotda noma'lum qoldirilgan", legal: "Tashkiliy shakl", spStart: "YaTT (boshlang'ich)",
        sp: "YaTT", llc: "MChJ", post: "Lavozim", atOnce: "Bir vaqtda", wage: "Ish haqi", addPost: "Lavozim qo'shish", staff: "Xodim",
        tag: { cited: "manba", derived: "hisob", assumption: "taxmin", user: "siz", unknown: "noma'lum" } },
  ru: { optional: "необязательно", avg: "среднее", skipAvg: "пусто = среднее", rentAvg: "аренда — среднее", rentYours: "ваша аренда", save: "Сохранить", savedOk: "Сохранено", copyLink: "Скопировать ссылку", copied: "Ссылка скопирована", pdf: "PDF", tabReport: "Отчёт", tabCompare: "Сравнить районы", unknown: "неизвестно", soum: "сум", bn: "млрд", mn: "млн", srcEn: "текст источника на английском", activity: "Вид деятельности SIAT", fit: "подходят Ташкенту",
        notGuessed: "не угаданы", left: "Оставлено неизвестным в отчёте", legal: "Правовая форма", spStart: "ИП (начальное значение)",
        sp: "ИП", llc: "ООО", post: "Должность", atOnce: "Одновременно", wage: "Зарплата брутто", addPost: "Добавить должность", staff: "Сотрудник",
        tag: { cited: "источник", derived: "расчёт", assumption: "допущение", user: "вы", unknown: "неизвестно" } },
} as const;


const FIELDS: { key: string; en: string; uz: string; ru: string; step?: string; group: string }[] = [
  { key: "area_m2", en: "Floor area, m²", uz: "Maydon, m²", ru: "Площадь, м²", group: "place" },
  { key: "rent_month", en: "Monthly rent", uz: "Oylik ijara", ru: "Аренда в месяц", group: "place" },
  { key: "open_hours", en: "Open hours a day", uz: "Kunlik ish soati", ru: "Часов работы в день", group: "staff" },
  { key: "open_days", en: "Open days a week", uz: "Haftalik ish kuni", ru: "Дней работы в неделю", group: "staff" },
  { key: "monthly_revenue", en: "Expected sales a month", uz: "Oylik savdo", ru: "Ожидаемые продажи в месяц", group: "money" },
  { key: "gross_margin", en: "Gross margin (0–1)", uz: "Yalpi marja (0–1)", ru: "Валовая маржа (0–1)", step: "0.01", group: "money" },
  { key: "cash", en: "Cash you have", uz: "Mavjud mablag'", ru: "Ваши деньги", group: "money" },
  { key: "fit_out", en: "Fit-out and repairs", uz: "Ta'mir", ru: "Ремонт и отделка", group: "money" },
  { key: "equipment", en: "Equipment", uz: "Jihozlar", ru: "Оборудование", group: "money" },
  { key: "initial_stock", en: "First stock", uz: "Boshlang'ich tovar", ru: "Первый товар", group: "money" },
];
const GROUPS: Record<string, { en: string; uz: string; ru: string }> = {
  place: { en: "Premises", uz: "Joy", ru: "Помещение" },
  staff: { en: "Hours and staff", uz: "Ish vaqti va xodimlar", ru: "Часы и персонал" },
  money: { en: "Money", uz: "Pul", ru: "Деньги" },
};

/* ---------- Helpers ---------- */
const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
function fmtValue(it: Item, lang: Lang): string {
  if (it.value === null || it.value === undefined) return W[lang].unknown;
  if (typeof it.value === "number") {
    const unit = it.unit ?? "";
    if (unit === "%" || unit.startsWith("% ")) return `${nf.format(it.value)}${unit}`;
    return unit ? `${nf.format(it.value)} ${unit}` : nf.format(it.value);
  }
  return it.unit ? `${it.value} ${it.unit}` : String(it.value);
}
function soum(n: number | null | undefined, lang: Lang = "en") {
  if (n === null || n === undefined) return "—";
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toLocaleString("en-US", { maximumFractionDigits: 2 })} ${W[lang].bn}`;
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 })} ${W[lang].mn}`;
  return n.toLocaleString("en-US");
}

/* ---------- Soum or USD ---------- */
// Money can be typed in soum or USD. The report always works in soum: USD amounts are converted at the
// Central Bank's official rate that the report itself returns (report.fx), never at a rate made up here.
type Cur = "UZS" | "USD";
const MONEY = ["rent_month", "monthly_revenue", "cash", "fit_out", "equipment", "initial_stock"];
let FX_RATE: number | null = null;
const CUR = {
  en: { enterIn: "Amounts in", uzs: "soum", rate: (r: string, d: string) => `1 USD = ${r} soum, Central Bank of Uzbekistan official rate${d ? `, ${d}` : ""}. USD amounts are converted to soum at this rate.`, approx: (v: string) => `≈ ${v} soum` },
  uz: { enterIn: "Summalar", uzs: "so'm", rate: (r: string, d: string) => `1 USD = ${r} so'm, O'zbekiston Markaziy banki rasmiy kursi${d ? `, ${d}` : ""}. USD summalar shu kurs bo'yicha so'mga o'giriladi.`, approx: (v: string) => `≈ ${v} so'm` },
  ru: { enterIn: "Суммы в", uzs: "сумах", rate: (r: string, d: string) => `1 USD = ${r} сум, официальный курс Центрального банка Узбекистана${d ? `, ${d}` : ""}. Суммы в USD переводятся в сумы по этому курсу.`, approx: (v: string) => `≈ ${v} сум` },
} as const;
function curOf(inputs: Inputs): Cur {
  return inputs.currency === "USD" ? "USD" : "UZS";
}
function convertAmount(v: number, to: Cur, rate: number) {
  return to === "USD" ? Math.round((v / rate) * 100) / 100 : Math.round(v * rate);
}
/** Switch every money value in the inputs to the other currency at the official rate. */
function convertInputs(inputs: Inputs, to: Cur, rate: number): Inputs {
  if (curOf(inputs) === to) return inputs;
  const next: Inputs = { ...inputs, currency: to };
  for (const k of MONEY) {
    const v = Number(inputs[k]);
    if (inputs[k] !== undefined && inputs[k] !== "" && Number.isFinite(v)) next[k] = String(convertAmount(v, to, rate));
  }
  if (Array.isArray(inputs.posts))
    next.posts = (inputs.posts as Post[]).map((p) => ({ ...p, wage: p.wage === null || p.wage === undefined ? p.wage : convertAmount(Number(p.wage), to, rate) }));
  return next;
}
function fxDate(r: Report, lang: Lang) {
  const d = r.fx?.date;
  if (!d) return "";
  return new Date(d + "T00:00:00").toLocaleDateString(lang === "uz" ? "uz-Latn-UZ" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
}
function usd(n: number) {
  return "$" + Math.round(n / (FX_RATE ?? 1)).toLocaleString("en-US");
}

function CurrencySwitch({ report, inputs, setInputs, lang }: { report: Report; inputs: Inputs; setInputs: (v: Inputs) => void; lang: Lang }) {
  const rate = report.fx?.usd_to_soum;
  if (!rate) return null;
  const cur = curOf(inputs);
  const c = CUR[lang];
  return (
    <div className="ir-cur">
      <span>{c.enterIn}</span>
      <div className="ir-cur-btns" role="group" aria-label={c.enterIn}>
        {(["UZS", "USD"] as Cur[]).map((k) => (
          <button key={k} type="button" className={cur === k ? "on" : ""} aria-pressed={cur === k} onClick={() => setInputs(convertInputs(inputs, k, rate))}>
            {k === "UZS" ? c.uzs : "USD"}
          </button>
        ))}
      </div>
      <small title={report.fx?.source}>{c.rate(nf.format(rate), fxDate(report, lang))}</small>
    </div>
  );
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
      {W[lang].tag[tag]}
    </span>
  );
}

function ItemRow({ it, lang, extra }: { it: Item; lang: Lang; extra?: ReactNode }) {
  return (
    <div className={`ir-item ir-item-${it.tag}${it.average ? " ir-item-average" : ""}`}>
      <div className="ir-item-main">
        <div className="ir-item-label">{it.label}</div>
        <div className="ir-item-value">{fmtValue(it, lang)}</div>
      </div>
      <div className="ir-item-meta">
        <TagBadge tag={it.tag} lang={lang} />
        {it.average && <span className="ir-avg">{W[lang].avg}</span>}
        {it.status && <span className={`ir-status ir-status-${it.status}`}>{STATUS[lang][it.status] ?? it.status}</span>}
        {it.source && <span className="ir-source">{it.source}</span>}
        {it.source_lang === "en" && lang !== "en" && <span className="ir-srclang">{W[lang].srcEn}</span>}
        {it.url && (
          <a className="ir-link" href={it.url} target="_blank" rel="noreferrer">
            {T[lang].source} <ExternalLink size={12} />
          </a>
        )}
      </div>
      {extra}
      {it.note && <p className="ir-note">{it.note}</p>}
    </div>
  );
}

function SectionCard({ s, lang, index }: { s: Section; lang: Lang; index: number }) {
  const title = s.title;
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
      ) : s.id === "support" ? (
        <SupportBody items={s.items} lang={lang} total={s.catalog_total} renderItem={(it, extra) => <ItemRow it={it as Item} lang={lang} extra={extra} />} />
      ) : s.id === "nearby" && s.map ? (
        <NearbyMap cfg={s.map} lang={lang} />      ) : (
        <div className="ir-items">
          {s.items.map((it, i) => (
            <ItemRow key={it.label + i} it={it} lang={lang} />
          ))}
        </div>
      )}
    </section>
  );
}


/* ---------- Hook line and rent question ---------- */
function hookLine(r: Report, ty: { en: string; uz: string; ru: string }, lang: Lang, showUsd = false): string {
  const h = r.headline!;
  const d = r.district![lang];
  const amt = (n: number) => `${soum(n, lang)} ${W[lang].soum}${showUsd ? ` (${usd(n)})` : ""}`;
  const up = amt(h.startup_known);
  const mo = amt(h.monthly_known);
  const least = !h.startup_complete;
  if (lang === "uz")
    return `${d}da «${ty.uz}» ochish uchun ${least ? "kamida " : ""}${up} boshlang'ich mablag' va oyiga ${mo} kerak${h.monthly_includes_utilities ? "" : " (kommunal to'lovlarsiz)"}.`;
  if (lang === "ru")
    return `Чтобы открыть «${ty.ru}» (${d}), нужно ${least ? "минимум " : ""}${up} на старт и ${mo} в месяц${h.monthly_includes_utilities ? "" : " (без коммунальных)"}.`;
  return `To open a ${ty.en.toLowerCase()} in ${d} you need ${least ? "at least " : ""}${up} up front and ${mo} a month${h.monthly_includes_utilities ? "" : " before utilities"}.`;
}

const RA = {
  en: {
    q: "Do you already have a rent price?",
    avg: (where: string, rate: string, month: string, area: string) =>
      `Until you tell us, we use the ${where} average asking rent: ${rate} USD per m², so ${month} soum a month for ${area} m². It is not your rent.`,
    city: "Tashkent",
    yes: "Yes, I have a price",
    no: "No, keep the average",
    month: "Monthly rent",
    apply: "Use my price",
    yours: (month: string) => `Using your rent: ${month} soum a month.`,
    change: "Change",
    kept: "Using the average rent. You can enter your price any time.",
  },
  uz: {
    q: "Ijara narxingiz bormi?",
    avg: (where: string, rate: string, month: string, area: string) =>
      `Narxni kiritmaguningizcha ${where} bo'yicha o'rtacha so'ralayotgan ijara ishlatiladi: 1 m² uchun ${rate} USD, ya'ni ${area} m² uchun oyiga ${month} so'm. Bu sizning ijarangiz emas.`,
    city: "Toshkent",
    yes: "Ha, narxim bor",
    no: "Yo'q, o'rtacha qolsin",
    month: "Oylik ijara",
    apply: "Narximni qo'llash",
    yours: (month: string) => `Sizning ijarangiz: oyiga ${month} so'm.`,
    change: "O'zgartirish",
    kept: "O'rtacha ijara ishlatilmoqda. Narxingizni istalgan vaqtda kiritishingiz mumkin.",
  },
  ru: {
    q: "У вас уже есть цена аренды?",
    avg: (where: string, rate: string, month: string, area: string) =>
      `Пока вы её не ввели, мы берём среднюю запрашиваемую аренду (${where}): ${rate} USD за м², то есть ${month} сум в месяц за ${area} м². Это не ваша аренда.`,
    city: "Ташкент",
    yes: "Да, есть цена",
    no: "Нет, оставить среднюю",
    month: "Аренда в месяц",
    apply: "Применить мою цену",
    yours: (month: string) => `Ваша аренда: ${month} сум в месяц.`,
    change: "Изменить",
    kept: "Используется средняя аренда. Свою цену можно ввести в любой момент.",
  },
} as const;

function RentAsk({ report, inputs, lang, busy, onApply }: { report: Report; inputs: Inputs; lang: Lang; busy: boolean; onApply: (v: Inputs) => void }) {
  const h = report.headline!;
  const c = RA[lang];
  const [mode, setMode] = useState<"ask" | "form" | "kept">("ask");
  const [month, setMonth] = useState("");
  const [cur, setCur] = useState<Cur>(curOf(inputs));
  const rate = report.fx?.usd_to_soum;
  const isAvg = h.rent_basis.startsWith("average");
  if (!isAvg) {
    return (
      <div className="ir-rent ir-rent-done">
        <Check size={16} /> <span>{c.yours(nf.format(h.rent_month))}</span>
        <button className="ir-linkbtn" onClick={() => onApply({ ...inputs, rent_month: undefined, rent_usd_m2: undefined })}>
          {c.change}
        </button>
      </div>
    );
  }
  if (mode === "kept") {
    return (
      <div className="ir-rent ir-rent-done">
        <span className="ir-avg">{W[lang].avg}</span> <span>{c.kept}</span>
        <button className="ir-linkbtn" onClick={() => setMode("form")}>
          {c.yes}
        </button>
      </div>
    );
  }
  const where = h.rent_basis === "average_city" ? c.city : report.district![lang];
  return (
    <div className="ir-rent">
      <div className="ir-rent-q">
        <strong>{c.q}</strong>
        <p>{c.avg(where, nf.format(h.rent_usd_m2 ?? 0), nf.format(h.rent_month), nf.format(h.area_m2 ?? 0))}</p>
      </div>
      {mode === "ask" ? (
        <div className="ir-rent-actions">
          <button className="ir-btn" onClick={() => setMode("form")}>
            {c.yes}
          </button>
          <button className="ir-btn ir-btn-ghost" onClick={() => setMode("kept")}>
            {c.no}
          </button>
        </div>
      ) : (
        <form
          className="ir-rent-form"
          onSubmit={(e) => {
            e.preventDefault();
            const next: Inputs = { ...inputs };
            delete next.rent_month;
            delete next.rent_usd_m2;
            if (!month) return;
            // Typed in soum or USD; stored in the currency the other amounts use.
            const typedSoum = cur === "USD" && rate ? convertAmount(Number(month), "UZS", rate) : Number(month);
            next.rent_month = String(curOf(inputs) === "USD" && rate ? convertAmount(typedSoum, "USD", rate) : typedSoum);
            onApply(next);
          }}
        >
          <label className="ir-field">
            <span>
              {c.month}, {cur === "USD" ? "USD" : W[lang].soum}
            </span>
            <input type="number" inputMode="decimal" min={0} value={month} autoFocus onChange={(e) => setMonth(e.target.value)} />
            {cur === "USD" && rate && month !== "" && <em className="ir-approx">{CUR[lang].approx(soum(convertAmount(Number(month), "UZS", rate), lang))}</em>}
          </label>
          {rate && (
            <div className="ir-cur-btns ir-cur-mini" role="group" aria-label={CUR[lang].enterIn}>
              {(["UZS", "USD"] as Cur[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={cur === k ? "on" : ""}
                  aria-pressed={cur === k}
                  onClick={() => {
                    if (k !== cur && month !== "") setMonth(String(convertAmount(Number(month), k, rate)));
                    setCur(k);
                  }}
                >
                  {k === "UZS" ? CUR[lang].uzs : "USD"}
                </button>
              ))}
            </div>
          )}
          <button type="submit" className="ir-btn" disabled={busy || !month}>
            {c.apply}
          </button>
        </form>
      )}
    </div>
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
  const cur = curOf(inputs);
  const rate = report.fx?.usd_to_soum;
  const placeholder = (k: string) => {
    const map: Record<string, number | string | undefined> = {
      area_m2: d.area_m2,
      open_hours: d.open_hours,
      open_days: d.open_days,
      deposit_months: d.deposit_months,
      usd_to_soum: d.usd_to_soum,
    };
    if (k === "rent_month" || k === "rent_usd_m2") return W[lang].skipAvg;
    return map[k] !== undefined ? String(map[k]) : W[lang].unknown;
  };
  return (
    <details className="ir-panel-wrap">
    <summary className="ir-panel-toggle">
      <SlidersHorizontal size={16} /> {T[lang].yourNumbers} <span>{W[lang].optional}</span> <ChevronDown size={14} className="ir-panel-chev" />
    </summary>
    <form
      className="ir-panel"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(inputs);
      }}
    >
      <p className="ir-panel-hint">{T[lang].yourNumbersHint}</p>
      <CurrencySwitch report={report} inputs={inputs} setInputs={setInputs} lang={lang} />
      <label className="ir-field">
        <span>{W[lang].legal}</span>
        <select value={(inputs.legal_form as string) ?? ""} onChange={(e) => setField("legal_form", e.target.value)}>
          <option value="">{W[lang].spStart}</option>
          <option value="sole_proprietor">{W[lang].sp}</option>
          <option value="llc">{W[lang].llc}</option>
        </select>
      </label>
      {Object.entries(GROUPS).map(([g, gl]) => (
        <fieldset key={g} className="ir-group">
          <legend>{gl[lang]}</legend>
          {FIELDS.filter((f) => f.group === g).map((f) => (
            <label key={f.key} className="ir-field">
              <span>
                {f[lang]}
                {MONEY.includes(f.key) && `, ${cur === "USD" ? "USD" : W[lang].soum}`}
              </span>
              <input
                type="number"
                inputMode="decimal"
                step={f.step ?? "any"}
                value={(inputs[f.key] as string | undefined) ?? ""}
                placeholder={placeholder(f.key)}
                onChange={(e) => setField(f.key, e.target.value)}
              />
              {cur === "USD" && MONEY.includes(f.key) && rate && inputs[f.key] !== undefined && inputs[f.key] !== "" && (
                <em className="ir-approx">{CUR[lang].approx(soum(convertAmount(Number(inputs[f.key]), "UZS", rate), lang))}</em>
              )}
            </label>
          ))}
          {g === "staff" && (
            <div className="ir-posts">
              <div className="ir-posts-head">
                <span>{W[lang].post}</span>
                <span>{W[lang].atOnce}</span>
                <span>
                  {W[lang].wage}, {cur === "USD" ? "USD" : W[lang].soum}
                </span>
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
                onClick={() => setPosts([...posts, { title: W[lang].staff, at_once: 1, wage: null }])}
              >
                <Plus size={14} /> {W[lang].addPost}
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
    </details>
  );
}

/** Inputs as the report expects them: blanks dropped, every amount in soum. */
function cleanInputs(inputs: Inputs) {
  const src = curOf(inputs) === "USD" && FX_RATE ? convertInputs(inputs, "UZS", FX_RATE) : inputs;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(src)) {
    if (v === undefined || v === "" || k === "currency") continue;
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
  const langRef = useRef<Lang>(lang);
  const [view, setView] = useState<"report" | "compare">("report");
  const [saved, setSaved] = useState<Saved[]>(() => loadSaved());
  const [copied, setCopied] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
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
    const changed = langRef.current !== lang;
    langRef.current = lang;
    // Re-fetch the open report in the new language.
    if (changed && report && report.query) run(report.query, pick, inputs, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  async function run(q: string, sel: { type?: string; district?: string }, inp: Inputs, scroll = false) {
    setBusy(true);
    setError(null);
    try {
      const r = await fetchReport({ query: q, type: sel.type, district: sel.district, inputs: cleanInputs(inp), lang: langRef.current });
      if (r.fx?.usd_to_soum) FX_RATE = r.fx.usd_to_soum;
      setReport(r);
      if (r.status === "ok") {
        setPick({ type: (r.type as { key: string }).key, district: r.district!.code });
        const url = new URL(window.location.href);
        url.searchParams.set("q", q);
        url.searchParams.set("type", (r.type as { key: string }).key);
        url.searchParams.set("district", r.district!.code);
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
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) {
      setQuery(q);
      run(q, { type: params.get("type") || undefined, district: params.get("district") || undefined }, {}, true);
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
  const showUsd = curOf(inputs) === "USD" && !!FX_RATE;
  const examples = useMemo(
    () =>
      lang === "ru"
        ? ["Кофейня в Чиланзаре", "Парикмахерская в Юнусабаде", "Аптека в Мирзо-Улугбеке", "Продуктовый магазин в Яккасарае", "IT-компания в Мирабаде", "Курсы английского в Сергели"]
        : lang === "uz"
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
          </nav>
          <div className="header-controls">
            <div className="ir-lang" role="group" aria-label="Language">
              {(["uz", "ru", "en"] as Lang[]).map((l) => (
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
            <a href="?view=ifut" style={{display:"inline-block", marginBottom:20, color:"inherit"}}>
              {lang === "uz" ? "O‘zbekiston bo‘yicha biznes turlari" : lang === "ru" ? "Виды деятельности Узбекистана" : "Business activities in Uzbekistan"} · IFUT-2 (UZ) →
            </a>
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
            <p className="ir-trust">
              <ShieldCheck size={14} /> {t.trust}
            </p>
            <div className="ir-examples">
              <span>{t.try}:</span>
              {examples.slice(0, 4).map((ex) => (
                <button key={ex} onClick={() => submit(ex)}>
                  {ex}
                </button>
              ))}
            </div>
            <SavedList
              items={saved}
              lang={lang}
              onOpen={(sv) => {
                setQuery(sv.query);
                setInputs(sv.inputs as Inputs);
                setView("report");
                run(sv.query, { type: sv.type, district: sv.district }, sv.inputs as Inputs, true);
              }}
              onRemove={(id) => setSaved(removeSaved(id))}
            />
          </div>
        </section>

        <div ref={reportRef} className="wrap ir-body">
          {busy && <div className="ir-progress" role="progressbar" aria-label={t.loading} />}
          {busy && !ok && (
            <div className="skeleton" aria-live="polite">
              <p className="ir-loading">{t.loading}</p>
              <span className="sk sk-title" />
              <div className="sk-cards">{Array.from({ length: 5 }, (_, i) => <span key={i} className="sk sk-card" />)}</div>
              <span className="sk sk-line" />
              <span className="sk sk-line short" />
            </div>
          )}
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
                    {W[lang].activity}: {typeObj.sector}
                  </p>
                </div>
                <div className="ir-actions">
                  <button
                    className="ir-btn ir-btn-ghost"
                    onClick={() => {
                      setSaved(
                        saveReport({
                          query: ok.query,
                          type: pick.type,
                          district: pick.district,
                          inputs: cleanInputs(inputs),
                          title: `${typeObj[lang]} · ${ok.district![lang]}`,
                        }),
                      );
                      setJustSaved(true);
                      setTimeout(() => setJustSaved(false), 1800);
                    }}
                  >
                    {justSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />} {justSaved ? W[lang].savedOk : W[lang].save}
                  </button>
                  <button
                    className="ir-btn ir-btn-ghost"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(window.location.href);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1800);
                      } catch {
                        window.prompt(W[lang].copyLink, window.location.href);
                      }
                    }}
                  >
                    {copied ? <Check size={15} /> : <Link2 size={15} />} {copied ? W[lang].copied : W[lang].copyLink}
                  </button>
                  <button className="ir-btn ir-btn-ghost" onClick={() => window.print()}>
                    <FileDown size={15} /> {W[lang].pdf}
                  </button>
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

              <p className="ir-hook">{hookLine(ok, typeObj, lang, showUsd)}</p>
              <RentAsk key={`${ok.query}-${pick.type}-${pick.district}`} report={ok} inputs={inputs} lang={lang} busy={busy}
                onApply={(v) => { setInputs(v); run(ok.query, pick, v); }} />

              <div className="ir-cards">
                <div className="ir-card">
                  <span>{t.monthly}</span>
                  <strong>{soum(ok.headline.monthly_known, lang)}</strong>
                  <em>
                    {W[lang].soum}
                    {showUsd && ` · ${usd(ok.headline.monthly_known)}`}
                    {!ok.headline.monthly_includes_utilities && ` · ${t.monthlyNoUtil}`}
                    {ok.headline.rent_basis.startsWith("average") && <b className="ir-avg"> {W[lang].rentAvg}</b>}
                  </em>
                </div>
                <div className="ir-card">
                  <span>{t.startup}</span>
                  <strong>{soum(ok.headline.startup_known, lang)}</strong>
                  <em>{W[lang].soum}{showUsd && ` · ${usd(ok.headline.startup_known)}`}{!ok.headline.startup_complete && ` · ${t.startupPartial}`}</em>
                </div>
                <div className="ir-card">
                  <span>{t.breakEven}</span>
                  <strong>{ok.headline.break_even ? soum(ok.headline.break_even, lang) : W[lang].unknown}</strong>
                  <em>{ok.headline.break_even ? `${W[lang].soum}${showUsd ? ` · ${usd(ok.headline.break_even)}` : ""}` : t.breakEvenNeed}</em>
                </div>
                <div className="ir-card">
                  <span>{t.measures}</span>
                  <strong>{ok.headline.measures}</strong>
                  <em>{W[lang].fit}</em>
                </div>
              </div>

              <div className="ir-tabs" role="tablist">
                <button role="tab" aria-selected={view === "report"} className={view === "report" ? "on" : ""} onClick={() => setView("report")}>
                  <FileText size={15} /> {W[lang].tabReport}
                </button>
                <button role="tab" aria-selected={view === "compare"} className={view === "compare" ? "on" : ""} onClick={() => setView("compare")}>
                  <Columns3 size={15} /> {W[lang].tabCompare}
                </button>
              </div>

              <details className="ir-legend-box" hidden={view !== "report"}>
                <summary>
                  <CircleHelp size={14} /> {t.legend}
                </summary>
                <div className="ir-legend">
                  {(Object.keys(t.tags) as Tag[]).map((k) => (
                    <span key={k}>
                      <TagBadge tag={k} lang={lang} /> {t.tags[k]}
                    </span>
                  ))}
                </div>
              </details>

              {view === "compare" && (
                <ComparePanel
                  type={pick.type!}
                  inputs={cleanInputs(inputs)}
                  current={pick.district!}
                  lang={lang}
                  onPick={(code) => {
                    const sel = { ...pick, district: code };
                    setPick(sel);
                    setView("report");
                    run(ok.query, sel, inputs, true);
                  }}
                />
              )}

              <div className="ir-layout" hidden={view !== "report"}>
                <aside className="ir-aside">
                  <nav className="ir-toc" aria-label={t.contents}>
                    <h3>{t.contents}</h3>
                    {ok.sections!.map((s, i) => (
                      <a key={s.id} href={`#s-${s.id}`}>
                        <span>{String(i + 1).padStart(2, "0")}</span> {s.title}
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
                    {t.kicker}. {t.disclaimer}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

        </div>
      </main>
      <footer className="ir-footer">
        <div className="wrap">
          <p>
            Biznes Kompas · {lang === "uz" ? "Ma'lumotlar" : lang === "ru" ? "Данные" : "Data"}: SIAT (siat.stat.uz, CC BY 4.0), lex.uz, stat.uz, buxgalter.uz, hata.uz,
            hh.uz. {t.disclaimer}
          </p>
        </div>
      </footer>
    </MotionConfig>
  );
}

