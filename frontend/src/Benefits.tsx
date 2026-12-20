import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ListChecks, X } from "lucide-react";

/* Benefits (imtiyozlar / льготы): the report's support section grouped by kind,
   and the full list of every measure in research/data/tashkent/government_measures.csv. */

type Lang = "en" | "uz" | "ru";
export type BenefitItem = {
  label: string;
  value: number | string | null;
  tag: string;
  status?: string;
  note?: string;
  url?: string;
  source?: string;
  kind?: string;
  where?: string;
  types?: string[];
  who?: string;
  when?: string;
  check?: boolean;
  tashkent_fit?: string;
};
type L3 = Record<Lang, string>;

export const KINDS: Record<string, L3> = {
  tax: { en: "Tax breaks", uz: "Soliq imtiyozlari", ru: "Налоговые льготы" },
  loan: { en: "Preferential loans and funding", uz: "Imtiyozli kreditlar va moliyalash", ru: "Льготные кредиты и финансирование" },
  interest: { en: "Interest paid by the state", uz: "Foiz kompensatsiyasi", ru: "Компенсация процентов" },
  guarantee: { en: "Loan guarantees", uz: "Kredit kafolatlari", ru: "Гарантии по кредитам" },
  grant: { en: "Grants, subsidies and cost refunds", uz: "Grant, subsidiya va xarajatlarni qoplash", ru: "Гранты, субсидии и возмещение расходов" },
  space: { en: "Free or cheaper premises and land", uz: "Bepul yoki arzon bino va yer", ru: "Бесплатные или дешёвые помещения и земля" },
  rules: { en: "Simpler rules and fewer inspections", uz: "Soddaroq qoidalar va kamroq tekshiruv", ru: "Упрощённые правила и меньше проверок" },
  obligation: { en: "New duties and cost rises (not benefits)", uz: "Yangi majburiyat va xarajat oshishi (imtiyoz emas)", ru: "Новые обязанности и рост расходов (не льготы)" },
  info: { en: "Reference", uz: "Ma'lumot uchun", ru: "Для справки" },
  other: { en: "Other", uz: "Boshqa", ru: "Прочее" },
};
const KIND_ORDER = Object.keys(KINDS);

export const WHERE: Record<string, L3> = {
  national: { en: "Whole country", uz: "Butun respublika", ru: "Вся страна" },
  tashkent_city: { en: "Tashkent city only", uz: "Faqat Toshkent shahri", ru: "Только город Ташкент" },
  outside_tashkent: { en: "Outside Tashkent city", uz: "Toshkent shahridan tashqarida", ru: "Вне города Ташкента" },
  districts_cat4_5: { en: "Category 4 and 5 districts", uz: "4- va 5-toifali tumanlar", ru: "Районы 4-й и 5-й категорий" },
  districts_cat5: { en: "Category 5 districts", uz: "5-toifali tumanlar", ru: "Районы 5-й категории" },
  rural_remote: { en: "Rural, remote or mahalla areas", uz: "Qishloq, chekka yoki mahalla hududlari", ru: "Сельские, отдалённые районы и махалли" },
  special_zones: { en: "Free and special economic zones", uz: "Erkin va maxsus iqtisodiy zonalar", ru: "Свободные и специальные экономзоны" },
  listed_areas: { en: "Listed areas only", uz: "Faqat ro'yxatdagi hududlar", ru: "Только перечисленные территории" },
  by_location: { en: "Depends on location", uz: "Joylashuvga bog'liq", ru: "Зависит от места" },
};

export const TYPES: Record<string, L3> = {
  all: { en: "All businesses", uz: "Barcha bizneslar", ru: "Все бизнесы" },
  catering: { en: "Cafes and restaurants", uz: "Kafe va restoranlar", ru: "Кафе и рестораны" },
  retail: { en: "Shops", uz: "Do'konlar", ru: "Магазины" },
  wholesale: { en: "Wholesale", uz: "Ulgurji savdo", ru: "Оптовая торговля" },
  services: { en: "Services", uz: "Xizmatlar", ru: "Услуги" },
  it: { en: "IT", uz: "IT", ru: "IT" },
  startup: { en: "Start-ups and new firms", uz: "Startap va yangi firmalar", ru: "Стартапы и новые фирмы" },
  manufacturing: { en: "Manufacturing and workshops", uz: "Ishlab chiqarish va ustaxonalar", ru: "Производство и цеха" },
  education: { en: "Education", uz: "Ta'lim", ru: "Образование" },
  tourism: { en: "Tourism and hotels", uz: "Turizm va mehmonxonalar", ru: "Туризм и гостиницы" },
  export: { en: "Exporters", uz: "Eksportchilar", ru: "Экспортёры" },
  franchise: { en: "Franchises", uz: "Franshizalar", ru: "Франшизы" },
  women: { en: "Women entrepreneurs", uz: "Ayol tadbirkorlar", ru: "Женщины-предприниматели" },
  youth: { en: "Young people (under 30–31)", uz: "Yoshlar (30–31 yoshgacha)", ru: "Молодёжь (до 30–31 лет)" },
  agriculture: { en: "Agriculture", uz: "Qishloq xo'jaligi", ru: "Сельское хозяйство" },
  creative: { en: "Culture and creative", uz: "Madaniyat va ijodiy soha", ru: "Культура и креатив" },
  social_care: { en: "Social and disability care", uz: "Ijtimoiy xizmat va parvarish", ru: "Социальные услуги и уход" },
  finance: { en: "Financial services", uz: "Moliyaviy xizmatlar", ru: "Финансовые услуги" },
  transport: { en: "Transport and taxi", uz: "Transport va taksi", ru: "Транспорт и такси" },
};

const FIT: Record<string, L3> = {
  yes: { en: "applies in Tashkent", uz: "Toshkentda amal qiladi", ru: "действует в Ташкенте" },
  unclear: { en: "Tashkent: check first", uz: "Toshkent: avval tekshiring", ru: "Ташкент: сначала проверьте" },
  no: { en: "not for Tashkent", uz: "Toshkent uchun emas", ru: "не для Ташкента" },
};

const C = {
  en: {
    for: "For", where: "Where", who: "Who exactly", when: "When", openAll: "See the full list of all benefits", close: "Close",
    allTitle: "All benefits and support measures", kind: "Kind", type: "Business type", place: "Place", any: "Any",
    tashkentOnly: "Only those that apply in Tashkent", search: "Search by name…", shown: "shown", none: "Nothing matches these filters.",
    loading: "Loading…", failed: "Could not load the list.", more: "Show all", less: "Show less",
    disclaimer: "Benefit names, business types and places are translated; figures and conditions are copied from the source in English. Eligibility is decided by the bank, fund or tax office.",
  },
  uz: {
    for: "Kim uchun", where: "Qayerda", who: "Aniq shartlar", when: "Qachon", openAll: "Barcha imtiyozlarning to'liq ro'yxati", close: "Yopish",
    allTitle: "Barcha imtiyozlar va davlat yordami", kind: "Turi", type: "Biznes turi", place: "Joy", any: "Hammasi",
    tashkentOnly: "Faqat Toshkentda amal qiladiganlar", search: "Nomi bo'yicha qidirish…", shown: "ta ko'rsatildi", none: "Bu filtrlarga mos narsa yo'q.",
    loading: "Yuklanmoqda…", failed: "Ro'yxatni yuklab bo'lmadi.", more: "Hammasini ko'rsatish", less: "Kamroq",
    disclaimer: "Imtiyoz nomlari, biznes turlari va joylar tarjima qilingan; raqamlar va shartlar manbadan inglizcha ko'chirilgan. Kim olishi mumkinligini bank, jamg'arma yoki soliq idorasi hal qiladi.",
  },
  ru: {
    for: "Для кого", where: "Где", who: "Точные условия", when: "Когда", openAll: "Полный список всех льгот", close: "Закрыть",
    allTitle: "Все льготы и меры поддержки", kind: "Вид", type: "Вид бизнеса", place: "Место", any: "Все",
    tashkentOnly: "Только действующие в Ташкенте", search: "Поиск по названию…", shown: "показано", none: "Ничего не подходит под фильтры.",
    loading: "Загрузка…", failed: "Не удалось загрузить список.", more: "Показать все", less: "Свернуть",
    disclaimer: "Названия льгот, виды бизнеса и места переведены; цифры и условия скопированы из источника на английском. Право на льготу решает банк, фонд или налоговая.",
  },
} as const;

const l = (m: Record<string, L3>, k: string | undefined, lang: Lang) => (k && m[k] ? m[k][lang] : k ?? "");

/** "For / Where / Who exactly" lines under one benefit. */
export function BenefitMeta({ it, lang, showFit }: { it: BenefitItem; lang: Lang; showFit?: boolean }) {
  const c = C[lang];
  return (
    <div className="bn-meta">
      <div className="bn-row">
        <span className="bn-k">{c.for}</span>
        <span className="bn-chips">
          {(it.types ?? []).map((t) => (
            <span key={t} className={`bn-chip bn-type${t === "all" ? " bn-all" : ""}`}>{l(TYPES, t, lang)}</span>
          ))}
        </span>
      </div>
      <div className="bn-row">
        <span className="bn-k">{c.where}</span>
        <span className="bn-chips">
          <span className={`bn-chip bn-where bn-where-${it.where}`}>{l(WHERE, it.where, lang)}</span>
          {showFit && it.tashkent_fit && <span className={`bn-chip bn-fit bn-fit-${it.tashkent_fit}`}>{l(FIT, it.tashkent_fit, lang)}</span>}
          {it.when && <span className="bn-when">{c.when}: {it.when}</span>}
        </span>
      </div>
      {it.who && (
        <div className="bn-row">
          <span className="bn-k">{c.who}</span>
          <span className="bn-who">{it.who}</span>
        </div>
      )}
    </div>
  );
}

function groupByKind(items: BenefitItem[]) {
  const g = new Map<string, BenefitItem[]>();
  for (const it of items) {
    const k = it.kind ?? "other";
    if (!g.has(k)) g.set(k, []);
    g.get(k)!.push(it);
  }
  return [...g.entries()].sort((a, b) => KIND_ORDER.indexOf(a[0]) - KIND_ORDER.indexOf(b[0]));
}

/** The report's support section: matched measures grouped by kind, then the button to the full list. */
export function SupportBody({ items, lang, renderItem, total }: {
  items: BenefitItem[];
  lang: Lang;
  renderItem: (it: BenefitItem, extra: ReactNode) => ReactNode;
  total?: number;
}) {
  const c = C[lang];
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const main = items.filter((i) => !i.check);
  const check = items.filter((i) => i.check);
  const groups = groupByKind(main);
  const LIMIT = 4;
  return (
    <>
      <div className="bn-groups">
        {groups.map(([kind, list]) => (
          <div key={kind} className={`bn-group bn-group-${kind}`}>
            <h3 className="bn-group-title">
              {l(KINDS, kind, lang)} <span className="bn-count">{list.length}</span>
            </h3>
            <div className="ir-items">
              {(open ? list : list.slice(0, LIMIT)).map((it, i) => (
                <div key={it.label + i}>{renderItem(it, <BenefitMeta it={it} lang={lang} />)}</div>
              ))}
            </div>
          </div>
        ))}
        {check.length > 0 && (open || groups.length === 0) && (
          <div className="bn-group bn-group-check">
            <h3 className="bn-group-title">
              {l(FIT, "unclear", lang)} <span className="bn-count">{check.length}</span>
            </h3>
            <div className="ir-items">
              {check.map((it, i) => (
                <div key={it.label + i}>{renderItem(it, <BenefitMeta it={it} lang={lang} />)}</div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="bn-actions">
        {(groups.some(([, list]) => list.length > LIMIT) || check.length > 0) && (
          <button className="ir-more" onClick={() => setOpen(!open)}>
            {open ? c.less : `${c.more} (${items.length})`} <ChevronDown size={14} className={open ? "flip" : ""} />
          </button>
        )}
        <button className="ir-more bn-open" onClick={() => setAll(true)}>
          <ListChecks size={14} /> {c.openAll}{total ? ` (${total})` : ""}
        </button>
      </div>
      {all && <BenefitsCatalog lang={lang} renderItem={renderItem} onClose={() => setAll(false)} />}
    </>
  );
}

/** Every measure, with filters by kind, business type and place. */
export function BenefitsCatalog({ lang, renderItem, onClose }: {
  lang: Lang;
  renderItem: (it: BenefitItem, extra: ReactNode) => ReactNode;
  onClose: () => void;
}) {
  const c = C[lang];
  const [items, setItems] = useState<BenefitItem[] | null>(null);
  const [summary, setSummary] = useState("");
  const [err, setErr] = useState(false);
  const [kind, setKind] = useState("");
  const [type, setType] = useState("");
  const [place, setPlace] = useState("");
  const [tashkent, setTashkent] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    let live = true;
    setItems(null);
    setErr(false);
    fetch(`/api/idea/benefits?lang=${lang}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => {
        if (!live) return;
        setItems(j.sections[0].items);
        setSummary(j.sections[0].summary);
      })
      .catch(() => live && setErr(true));
    return () => {
      live = false;
    };
  }, [lang]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const usedTypes = useMemo(() => Object.keys(TYPES).filter((t) => items?.some((i) => i.types?.includes(t))), [items]);
  const usedPlaces = useMemo(() => Object.keys(WHERE).filter((w) => items?.some((i) => i.where === w)), [items]);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (items ?? []).filter(
      (i) =>
        (!kind || i.kind === kind) &&
        (!type || i.types?.includes(type) || (type !== "all" && i.types?.includes("all"))) &&
        (!place || i.where === place) &&
        (!tashkent || i.tashkent_fit === "yes") &&
        (!needle || `${i.label} ${i.who ?? ""} ${i.value ?? ""} ${i.source ?? ""}`.toLowerCase().includes(needle)),
    );
  }, [items, kind, type, place, tashkent, q]);

  return (
    <div className="bn-overlay" role="dialog" aria-modal="true" aria-label={c.allTitle} onClick={onClose}>
      <div className="bn-panel" onClick={(e) => e.stopPropagation()}>
        <header className="bn-head">
          <div>
            <h2>{c.allTitle}</h2>
            {summary && <p className="ir-summary">{summary}</p>}
          </div>
          <button className="bn-close" onClick={onClose} aria-label={c.close}>
            <X size={18} />
          </button>
        </header>
        <div className="bn-filters">
          <input className="bn-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.search} />
          <label>
            <span>{c.kind}</span>
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="">{c.any}</option>
              {KIND_ORDER.filter((k) => items?.some((i) => i.kind === k)).map((k) => (
                <option key={k} value={k}>{KINDS[k][lang]}</option>
              ))}
            </select>
          </label>
          <label>
            <span>{c.type}</span>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">{c.any}</option>
              {usedTypes.map((t) => (
                <option key={t} value={t}>{TYPES[t][lang]}</option>
              ))}
            </select>
          </label>
          <label>
            <span>{c.place}</span>
            <select value={place} onChange={(e) => setPlace(e.target.value)}>
              <option value="">{c.any}</option>
              {usedPlaces.map((w) => (
                <option key={w} value={w}>{WHERE[w][lang]}</option>
              ))}
            </select>
          </label>
          <label className="bn-check">
            <input type="checkbox" checked={tashkent} onChange={(e) => setTashkent(e.target.checked)} />
            <span>{c.tashkentOnly}</span>
          </label>
        </div>
        <p className="bn-disclaimer">{c.disclaimer}</p>
        <div className="bn-body">
          {err && <p>{c.failed}</p>}
          {!err && !items && <p>{c.loading}</p>}
          {items && (
            <>
              <p className="bn-shown">
                {shown.length} / {items.length} {c.shown}
              </p>
              {shown.length === 0 && <p>{c.none}</p>}
              {groupByKind(shown).map(([k, list]) => (
                <div key={k} className={`bn-group bn-group-${k}`}>
                  <h3 className="bn-group-title">
                    {l(KINDS, k, lang)} <span className="bn-count">{list.length}</span>
                  </h3>
                  <div className="ir-items">
                    {list.map((it, i) => (
                      <div key={it.label + i}>{renderItem(it, <BenefitMeta it={it} lang={lang} showFit />)}</div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
