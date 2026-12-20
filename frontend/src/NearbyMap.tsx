import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";

/* Places like the visitor's, mapped on OpenStreetMap.
   They come from a dated snapshot saved in the site (public/places/tashkent.json, built by
   scripts/collect_osm_places.py), so the map works when the free Overpass servers are busy.
   Only if that file cannot be read does the browser ask Nominatim and Overpass live.
   Every count here is "observed on OpenStreetMap", never an official statistic. */

type Lang = "en" | "uz" | "ru";
export type MapConfig = { osm: string[]; radius_m: number; district_query: string; district_name?: { en: string; uz: string; ru: string }; district_code?: string };
type Snapshot = {
  date: string;
  districts: Record<string, { centre: [number, number]; osm_relation: number; outline: GeoJSON.Polygon | GeoJSON.MultiPolygon }>;
  places: [string, number, number, string | null, string][];
};
let snapshot: Promise<Snapshot | null> | null = null;
function loadSnapshot(): Promise<Snapshot | null> {
  if (!snapshot)
    snapshot = fetch(`${import.meta.env.BASE_URL}places/tashkent.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Snapshot>) : null))
      .then((j) => (j && j.districts && Array.isArray(j.places) ? j : null))
      .catch(() => null);
  return snapshot;
}
type Place = { id: string; lat: number; lon: number; name: string | null; kind: string; dist: number };

const NOMINATIM = "https://nominatim.openstreetmap.org/search";
// Public Overpass servers listed on the OpenStreetMap wiki. All are asked at once and the first good
// answer wins, because any single free server can be slow or busy.
const OVERPASS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
const PER_SERVER_TIMEOUT_MS = 20000;
const cache = new Map<string, Place[]>();
// Map viewport only (not data): Tashkent city centre, used until the district outline loads or if it fails.
const TASHKENT: L.LatLngTuple = [41.3111, 69.2797];
const RADII = [500, 1000, 2000];

const KIND: Record<string, [string, string, string]> = {
  "amenity=cafe": ["Cafe", "Kafe", "Кафе"],
  "amenity=fast_food": ["Fast food", "Fastfud", "Фастфуд"],
  "amenity=restaurant": ["Restaurant", "Restoran", "Ресторан"],
  "amenity=food_court": ["Food court", "Fudkort", "Фудкорт"],
  "shop=bakery": ["Bakery", "Novvoyxona", "Пекарня"],
  "shop=confectionery": ["Confectionery", "Qandolat", "Кондитерская"],
  "shop=pastry": ["Pastry shop", "Shirinliklar", "Кондитерская"],
  "shop=convenience": ["Mini-market", "Mini-market", "Минимаркет"],
  "shop=supermarket": ["Supermarket", "Supermarket", "Супермаркет"],
  "shop=greengrocer": ["Greengrocer", "Meva-sabzavot", "Овощи и фрукты"],
  "shop=clothes": ["Clothing", "Kiyim", "Одежда"],
  "shop=shoes": ["Shoes", "Poyabzal", "Обувь"],
  "shop=mobile_phone": ["Phones", "Telefonlar", "Телефоны"],
  "shop=electronics": ["Electronics", "Elektronika", "Электроника"],
  "shop=gift": ["Gifts", "Sovg'alar", "Подарки"],
  "shop=florist": ["Flowers", "Gullar", "Цветы"],
  "shop=cosmetics": ["Cosmetics", "Kosmetika", "Косметика"],
  "amenity=pharmacy": ["Pharmacy", "Dorixona", "Аптека"],
  "shop=hairdresser": ["Hairdresser", "Sartaroshxona", "Парикмахерская"],
  "shop=beauty": ["Beauty salon", "Go'zallik saloni", "Салон красоты"],
  "office=it": ["IT office", "IT ofis", "IT-офис"],
  "office=telecommunication": ["Telecom office", "Telekom ofis", "Телеком-офис"],
  "amenity=language_school": ["Language school", "Til markazi", "Языковая школа"],
  "amenity=training": ["Training centre", "O'quv markazi", "Учебный центр"],
  "amenity=prep_school": ["Tutoring centre", "Tayyorlov markazi", "Подготовительные курсы"],
  "amenity=music_school": ["Music school", "Musiqa maktabi", "Музыкальная школа"],
  "amenity=clinic": ["Clinic", "Klinika", "Клиника"],
  "amenity=dentist": ["Dentist", "Stomatologiya", "Стоматология"],
  "amenity=doctors": ["Doctor's office", "Shifokor", "Врач"],
  "healthcare=laboratory": ["Laboratory", "Laboratoriya", "Лаборатория"],
  "tourism=hotel": ["Hotel", "Mehmonxona", "Гостиница"],
  "tourism=hostel": ["Hostel", "Hostel", "Хостел"],
  "tourism=guest_house": ["Guesthouse", "Mehmon uyi", "Гостевой дом"],
  "tourism=motel": ["Motel", "Motel", "Мотель"],
  "shop=car_repair": ["Car repair", "Avtoservis", "Автосервис"],
  "amenity=car_wash": ["Car wash", "Avtomoyka", "Автомойка"],
  "shop=tyres": ["Tyres", "Shinomontaj", "Шиномонтаж"],
  "craft=tailor": ["Tailor", "Tikuvchi", "Ателье"],
  "craft=dressmaker": ["Dressmaker", "Tikuvchi", "Портной"],
  "craft=carpenter": ["Carpenter", "Duradgor", "Столярная мастерская"],
  "craft=upholsterer": ["Upholsterer", "Mebel qoplash", "Перетяжка мебели"],
  "shop=tailor": ["Tailor", "Tikuvchi", "Ателье"],
};

const C = {
  en: {
    ask: "Do you know your exact location?",
    askYes: "Yes, I'll mark it",
    askNo: "No, show the whole district",
    district: (n: number, d: string) => `${n} similar ${n === 1 ? "place" : "places"} mapped across ${d}`,
    within: (n: number, r: string) => `${n} similar ${n === 1 ? "place" : "places"} mapped within ${r} of your spot`,
    named: "Some of them",
    nearest: "Nearest to your spot",
    noneDistrict: "None mapped in this district. That can mean a gap or just a gap in the map: check on foot.",
    none: "None mapped within this distance. That can mean a gap or just a gap in the map: check on foot.",
    unnamed: "No name on the map",
    radius: "Distance",
    clickToMark: "Click the map where you plan to open.",
    hint: "Click the map to move your spot.",
    loading: "Finding similar places on the map…",
    loadingSlow: "Still loading. The free map servers can take up to half a minute.",
    error: "The map servers did not answer. Try again in a minute.",
    retry: "Try again",
    source: "OpenStreetMap contributors, live via Overpass API (ODbL). Observed, not an official count.",
    saved: (d: string) => `OpenStreetMap contributors, saved ${d} (ODbL). Observed, not an official count.`,
    more: (n: number) => `and ${n} more on the map`,
  },
  uz: {
    ask: "Joyingiz aniq ma'lummi?",
    askYes: "Ha, xaritada belgilayman",
    askNo: "Yo'q, butun tumanni ko'rsat",
    district: (n: number, d: string) => `${d} bo'ylab xaritada ${n} ta o'xshash joy`,
    within: (n: number, r: string) => `Joyingizdan ${r} ichida xaritada ${n} ta o'xshash joy`,
    named: "Ulardan ba'zilari",
    nearest: "Joyingizga eng yaqinlari",
    noneDistrict: "Bu tumanda xaritada hech narsa yo'q. Bu bo'sh o'rin yoki xaritadagi kamchilik bo'lishi mumkin: joyida tekshiring.",
    none: "Bu masofada xaritada hech narsa yo'q. Bu bo'sh o'rin yoki xaritadagi kamchilik bo'lishi mumkin: joyida tekshiring.",
    unnamed: "Xaritada nomi yo'q",
    radius: "Masofa",
    clickToMark: "Ochmoqchi bo'lgan joyingizni xaritada bosing.",
    hint: "Joyingizni o'zgartirish uchun xaritani bosing.",
    loading: "Xaritadan o'xshash joylar qidirilmoqda…",
    loadingSlow: "Hali yuklanmoqda. Bepul xarita serverlari yarim daqiqagacha vaqt olishi mumkin.",
    error: "Xarita serverlari javob bermadi. Bir daqiqadan keyin qayta urinib ko'ring.",
    retry: "Qayta urinish",
    source: "OpenStreetMap ishtirokchilari, Overpass API orqali jonli (ODbL). Kuzatuv, rasmiy son emas.",
    saved: (d: string) => `OpenStreetMap ishtirokchilari, ${d} holatiga saqlangan (ODbL). Kuzatuv, rasmiy son emas.`,
    more: (n: number) => `va xaritada yana ${n} ta`,
  },
  ru: {
    ask: "Вы знаете точное место?",
    askYes: "Да, отмечу на карте",
    askNo: "Нет, показать весь район",
    district: (n: number, d: string) => `Похожих мест на карте по всему району (${d}): ${n}`,
    within: (n: number, r: string) => `Похожих мест на карте в радиусе ${r} от вашей точки: ${n}`,
    named: "Некоторые из них",
    nearest: "Ближайшие к вашей точке",
    noneDistrict: "В этом районе на карте ничего нет. Это может быть свободная ниша или пробел карты: проверьте на месте.",
    none: "В этом радиусе на карте ничего нет. Это может быть свободная ниша или пробел карты: проверьте на месте.",
    unnamed: "Без названия на карте",
    radius: "Радиус",
    clickToMark: "Нажмите на карту там, где хотите открыться.",
    hint: "Нажмите на карту, чтобы сдвинуть свою точку.",
    loading: "Ищем похожие места на карте…",
    loadingSlow: "Ещё загружается. Бесплатным серверам карт может понадобиться до полминуты.",
    error: "Серверы карт не ответили. Попробуйте через минуту.",
    retry: "Повторить",
    source: "Участники OpenStreetMap, онлайн через Overpass API (ODbL). Наблюдение, не официальный подсчёт.",
    saved: (d: string) => `Участники OpenStreetMap, сохранено ${d} (ODbL). Наблюдение, не официальный подсчёт.`,
    more: (n: number) => `и ещё ${n} на карте`,
  },
} as const;

export const UZ_MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
export function longDate(iso: string, lang: "en" | "uz" | "ru") {
  const d = new Date(iso + "T00:00:00");
  // Browsers have no Uzbek month names for uz-Latn, so they are written out here.
  if (lang === "uz") return `${d.getFullYear()}-yil ${d.getDate()}-${UZ_MONTHS[d.getMonth()]}`;
  return d.toLocaleDateString(lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
}

const LI = { en: 0, uz: 1, ru: 2 } as const;

function metres(m: number, lang: Lang) {
  const km = lang === "en" ? "km" : lang === "uz" ? "km" : "км";
  const mm = lang === "ru" ? "м" : "m";
  return m >= 1000 ? `${(m / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })} ${km}` : `${Math.round(m)} ${mm}`;
}

function haversine(a: L.LatLngTuple, b: L.LatLngTuple) {
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLon = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

type Scope = { kind: "area"; areaId: number } | { kind: "around"; at: L.LatLngTuple; r: number };

function overpassQuery(tags: string[], scope: Scope) {
  const filt = scope.kind === "area" ? "(area.a)" : `(around:${scope.r},${scope.at[0].toFixed(5)},${scope.at[1].toFixed(5)})`;
  const parts = tags
    .map((t) => {
      const [k, v] = t.split("=");
      return `nwr["${k}"="${v}"]${filt};`;
    })
    .join("");
  const pre = scope.kind === "area" ? `area(id:${scope.areaId})->.a;` : "";
  return `[out:json][timeout:25];${pre}(${parts});out center tags;`;
}

type OverpassJson = { remark?: string; elements: { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[] };

async function askOne(url: string, body: string, signal: AbortSignal): Promise<OverpassJson> {
  const ctl = new AbortController();
  const stop = () => ctl.abort();
  signal.addEventListener("abort", stop);
  const timer = setTimeout(stop, PER_SERVER_TIMEOUT_MS);
  try {
    const res = await fetch(url, { method: "POST", body, signal: ctl.signal, headers: { "Content-Type": "application/x-www-form-urlencoded" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as OverpassJson;
    if (!Array.isArray(json.elements)) throw new Error("bad answer");
    // Some servers answer 200 with a remark when their database is missing or the query timed out.
    if (json.remark && /error|no such file|timed out|out of memory/i.test(json.remark)) throw new Error(json.remark);
    return json;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}

async function fetchPlaces(tags: string[], scope: Scope, from: L.LatLngTuple, signal: AbortSignal): Promise<Place[]> {
  const q = overpassQuery(tags, scope);
  let raw = cache.get(q);
  if (!raw) {
    const body = "data=" + encodeURIComponent(q);
    const race = new AbortController();
    const stopAll = () => race.abort();
    signal.addEventListener("abort", stopAll);
    let json: OverpassJson;
    try {
      json = await Promise.any(OVERPASS.map((u) => askOne(u, body, race.signal)));
    } finally {
      race.abort(); // cancel the slower servers
      signal.removeEventListener("abort", stopAll);
    }
    raw = [];
    for (const e of json.elements) {
      const lat = e.lat ?? e.center?.lat;
      const lon = e.lon ?? e.center?.lon;
      if (lat === undefined || lon === undefined) continue;
      const tg = e.tags ?? {};
      const kind = tags.find((t) => {
        const [k, v] = t.split("=");
        return tg[k] === v;
      });
      raw.push({ id: `${e.type}/${e.id}`, lat, lon, name: tg.name ?? tg["name:uz"] ?? tg["name:ru"] ?? tg["name:en"] ?? tg.brand ?? null, kind: kind ?? tags[0], dist: 0 });
    }
    cache.set(q, raw);
  }
  return raw.map((p) => ({ ...p, dist: haversine(from, [p.lat, p.lon]) })).sort((a, b) => a.dist - b.dist);
}

export function NearbyMap({ cfg, lang }: { cfg: MapConfig; lang: Lang }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const tiles = useRef<L.TileLayer | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const outline = useRef<L.GeoJSON | null>(null);
  const modeRef = useRef<"district" | "spot">("district");
  const [mode, setMode] = useState<"district" | "spot">("district");
  const [district, setDistrict] = useState<{ centre: L.LatLngTuple; areaId: number | null; name: string } | null>(null);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [spot, setSpot] = useState<L.LatLngTuple | null>(null);
  const [radius, setRadius] = useState(cfg.radius_m);
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "slow" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const c = C[lang];
  const li = LI[lang];
  const tagsKey = cfg.osm.join("|");

  // Create the map once. Clicks only place a spot in "I know my location" mode.
  useEffect(() => {
    if (!box.current || map.current) return;
    const m = L.map(box.current, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView(TASHKENT, 12);
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    m.on("click", (e: L.LeafletMouseEvent) => {
      if (modeRef.current === "spot") setSpot([e.latlng.lat, e.latlng.lng]);
    });
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  // OpenStreetMap's own tiles: no API key (CARTO's free tiles now show an "API key required" watermark).
  // Dark theme is done with a CSS filter on the tile pane (see .nm-map in idea.css).
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    tiles.current = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(m);
    return () => {
      tiles.current?.remove();
    };
  }, []);

  // Find the district: outline, centre and the OSM area id used to search the whole district.
  useEffect(() => {
    const ctl = new AbortController();
    const m = map.current;
    setPlaces(null);
    setDistrict(null);
    setState("loading");
    const draw = (gj: GeoJSON.GeoJsonObject) => {
      outline.current?.remove();
      outline.current = m ? L.geoJSON(gj, { style: { color: "#c9a86a", weight: 2, fillOpacity: 0.05, dashArray: "4 4" }, interactive: false }).addTo(m) : null;
    };
    loadSnapshot().then((sn) => {
      if (ctl.signal.aborted) return;
      const sd = sn && cfg.district_code ? sn.districts[cfg.district_code] : undefined;
      if (sn && sd) {
        setSnap(sn);
        draw(sd.outline);
        setDistrict({ centre: sd.centre, areaId: 3600000000 + sd.osm_relation, name: cfg.district_query });
        return;
      }
      setSnap(null);
      live();
    });
    const live = () => {
    const url = `${NOMINATIM}?format=jsonv2&limit=1&polygon_geojson=1&countrycodes=uz&q=${encodeURIComponent(cfg.district_query)}`;
    fetch(url, { signal: ctl.signal, headers: { "Accept-Language": lang } })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: { lat: string; lon: string; osm_type?: string; osm_id?: number; name?: string; geojson?: GeoJSON.GeoJsonObject }[]) => {
        if (!m) return;
        outline.current?.remove();
        outline.current = null;
        const row = rows[0];
        if (!row) {
          setDistrict({ centre: TASHKENT, areaId: null, name: cfg.district_query });
          return;
        }
        if (row.geojson && (row.geojson.type === "Polygon" || row.geojson.type === "MultiPolygon")) draw(row.geojson);
        const areaId = row.osm_type === "relation" && row.osm_id ? 3600000000 + row.osm_id : null;
        setDistrict({ centre: [parseFloat(row.lat), parseFloat(row.lon)], areaId, name: row.name ?? cfg.district_query });
      })
      .catch(() => {
        if (!ctl.signal.aborted) setDistrict({ centre: TASHKENT, areaId: null, name: cfg.district_query });
      });
    };
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.district_query]);

  // Load places: the whole district by default, or around the visitor's spot.
  useEffect(() => {
    if (!district) return;
    if (mode === "spot" && !spot) {
      setState("idle");
      return;
    }
    const scope: Scope =
      mode === "spot" && spot
        ? { kind: "around", at: spot, r: radius }
        : district.areaId
          ? { kind: "area", areaId: district.areaId }
          : { kind: "around", at: district.centre, r: 3000 };
    if (snap) {
      const want = new Set(cfg.osm);
      const from: L.LatLngTuple = mode === "spot" && spot ? spot : district.centre;
      const out: Place[] = [];
      snap.places.forEach(([tag, lat, lon, name, code], i) => {
        if (!want.has(tag)) return;
        if (mode !== "spot" && code !== cfg.district_code) return;
        const dist = haversine(from, [lat, lon]);
        if (mode === "spot" && dist > radius) return;
        out.push({ id: `s${i}`, lat, lon, name, kind: tag, dist });
      });
      out.sort((a, b) => a.dist - b.dist);
      setPlaces(out);
      setState("idle");
      return;
    }
    const ctl = new AbortController();
    setState("loading");
    const slow = setTimeout(() => setState((s) => (s === "loading" ? "slow" : s)), 6000);
    fetchPlaces(cfg.osm, scope, mode === "spot" && spot ? spot : district.centre, ctl.signal)
      .then((p) => {
        setPlaces(p);
        setState("idle");
      })
      .catch(() => {
        if (!ctl.signal.aborted) setState("error");
      })
      .finally(() => clearTimeout(slow));
    return () => {
      clearTimeout(slow);
      ctl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [district, mode, spot, radius, tagsKey, attempt, snap]);

  // Draw.
  useEffect(() => {
    const m = map.current;
    const g = layer.current;
    if (!m || !g) return;
    g.clearLayers();
    for (const p of places ?? []) {
      const label = `${p.name ?? c.unnamed}<br><span>${KIND[p.kind]?.[li] ?? p.kind}${mode === "spot" ? ` · ${metres(p.dist, lang)}` : ""}</span>`;
      L.circleMarker([p.lat, p.lon], { radius: 6, color: "#0e0e10", weight: 1.5, fillColor: "#e07a5f", fillOpacity: 0.95 })
        .bindTooltip(label, { direction: "top", className: "nm-tip" })
        .addTo(g);
    }
    if (mode === "spot" && spot) {
      const circle = L.circle(spot, { radius, color: "#c9a86a", weight: 1, fillColor: "#c9a86a", fillOpacity: 0.06, interactive: false }).addTo(g);
      L.marker(spot, {
        icon: L.divIcon({ className: "nm-you", html: '<span class="nm-you-dot"></span>', iconSize: [22, 22], iconAnchor: [11, 11] }),
        keyboard: false,
        interactive: false,
      }).addTo(g);
      m.fitBounds(circle.getBounds(), { padding: [12, 12], animate: false });
    } else if (outline.current) {
      m.fitBounds(outline.current.getBounds(), { padding: [8, 8], animate: false });
    } else if (district) {
      m.setView(district.centre, 13, { animate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places, spot, radius, lang, mode, district]);

  const choose = (m: "district" | "spot") => {
    modeRef.current = m;
    setMode(m);
    if (m === "district") setSpot(null);
  };
  const busy = state === "loading" || state === "slow";
  const top = (places ?? []).filter((p) => mode === "spot" || p.name).slice(0, 6);
  const dname = cfg.district_name?.[lang] ?? cfg.district_query.split(",")[0];
  return (
    <div className="nm">
      <div className="nm-ask">
        <strong>{c.ask}</strong>
        <div className="nm-ask-btns" role="group" aria-label={c.ask}>
          <button className={mode === "spot" ? "on" : ""} onClick={() => choose("spot")}>
            {c.askYes}
          </button>
          <button className={mode === "district" ? "on" : ""} onClick={() => choose("district")}>
            {c.askNo}
          </button>
        </div>
      </div>
      {mode === "spot" && (
        <div className="nm-bar">
          <span className="nm-bar-label">{c.radius}</span>
          <div className="nm-radii" role="group" aria-label={c.radius}>
            {RADII.map((r) => (
              <button key={r} className={r === radius ? "on" : ""} onClick={() => setRadius(r)}>
                {metres(r, lang)}
              </button>
            ))}
          </div>
          <span className="nm-hint">
            <MapPin size={13} /> {spot ? c.hint : c.clickToMark}
          </span>
        </div>
      )}
      <div className={`nm-map-wrap${mode === "spot" ? " nm-picking" : ""}`}>
        <div className="nm-map" ref={box} aria-label={cfg.district_query} />
        {busy && (
          <div className="nm-loading" role="status" aria-live="polite">
            <span className="nm-spinner" aria-hidden="true" />
            <span>{state === "slow" ? c.loadingSlow : c.loading}</span>
          </div>
        )}
        {mode === "spot" && !spot && !busy && (
          <div className="nm-pick-hint">
            <MapPin size={16} /> {c.clickToMark}
          </div>
        )}
      </div>
      <div className="nm-result" aria-live="polite">
        {state === "error" && (
          <p className="nm-status nm-error">
            {c.error}{" "}
            <button className="nm-retry" onClick={() => setAttempt(attempt + 1)}>
              {c.retry}
            </button>
          </p>
        )}
        {state === "idle" && places && !(mode === "spot" && !spot) && (
          <>
            <div className="ir-item">
              <div className="ir-item-main">
                <div className="ir-item-label">{mode === "spot" ? c.within(places.length, metres(radius, lang)) : c.district(places.length, dname)}</div>
                <div className="ir-item-value">{places.length}</div>
              </div>
              <div className="ir-item-meta">
                <span className="ir-tag ir-tag-cited">{lang === "en" ? "observed" : lang === "uz" ? "kuzatuv" : "наблюдение"}</span>
                <span className="ir-source">{snap ? c.saved(longDate(snap.date, lang)) : c.source}</span>
              </div>
            </div>
            {places.length === 0 ? (
              <p className="nm-status">{mode === "spot" ? c.none : c.noneDistrict}</p>
            ) : (
              top.length > 0 && (
                <>
                  <h4 className="nm-h">{mode === "spot" ? c.nearest : c.named}</h4>
                  <ol className="nm-list">
                    {top.map((p) => (
                      <li key={p.id}>
                        <span className="nm-name">{p.name ?? <em>{c.unnamed}</em>}</span>
                        <span className="nm-kind">{KIND[p.kind]?.[li] ?? p.kind}</span>
                        <span className="nm-dist">{mode === "spot" ? metres(p.dist, lang) : ""}</span>
                      </li>
                    ))}
                  </ol>
                  {places.length > top.length && <p className="nm-more">{c.more(places.length - top.length)}</p>}
                </>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
