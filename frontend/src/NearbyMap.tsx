import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";

/* Places like the visitor's, mapped on OpenStreetMap, fetched live in the browser.
   Nominatim finds the district outline, Overpass finds the places around the chosen spot.
   Every count here is "observed on OpenStreetMap", never an official statistic. */

type Lang = "en" | "uz" | "ru";
export type MapConfig = { osm: string[]; radius_m: number; district_query: string };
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
    within: (n: number, r: string) => `${n} similar ${n === 1 ? "place" : "places"} mapped within ${r}`,
    nearest: "Nearest",
    none: "None mapped within this distance. That can mean a gap or just a gap in the map: check on foot.",
    unnamed: "No name on the map",
    radius: "Distance",
    you: "Your spot",
    hint: "Click the map to move your spot.",
    loading: "Looking up places on OpenStreetMap…",
    error: "OpenStreetMap did not answer. Try again in a minute.",
    retry: "Try again",
    source: "OpenStreetMap contributors, live via Overpass API (ODbL). Observed, not an official count.",
    more: (n: number) => `and ${n} more on the map`,
  },
  uz: {
    within: (n: number, r: string) => `${r} ichida xaritada ${n} ta o'xshash joy`,
    nearest: "Eng yaqinlari",
    none: "Bu masofada xaritada hech narsa yo'q. Bu bo'sh o'rin yoki xaritadagi kamchilik bo'lishi mumkin: joyida tekshiring.",
    unnamed: "Xaritada nomi yo'q",
    radius: "Masofa",
    you: "Sizning joyingiz",
    hint: "Joyingizni o'zgartirish uchun xaritani bosing.",
    loading: "OpenStreetMap'dan joylar qidirilmoqda…",
    error: "OpenStreetMap javob bermadi. Bir daqiqadan keyin qayta urinib ko'ring.",
    retry: "Qayta urinish",
    source: "OpenStreetMap ishtirokchilari, Overpass API orqali jonli (ODbL). Kuzatuv, rasmiy son emas.",
    more: (n: number) => `va xaritada yana ${n} ta`,
  },
  ru: {
    within: (n: number, r: string) => `Похожих мест на карте в радиусе ${r}: ${n}`,
    nearest: "Ближайшие",
    none: "В этом радиусе на карте ничего нет. Это может быть свободная ниша или пробел карты: проверьте на месте.",
    unnamed: "Без названия на карте",
    radius: "Радиус",
    you: "Ваша точка",
    hint: "Нажмите на карту, чтобы сдвинуть свою точку.",
    loading: "Ищем места в OpenStreetMap…",
    error: "OpenStreetMap не ответил. Попробуйте через минуту.",
    retry: "Повторить",
    source: "Участники OpenStreetMap, онлайн через Overpass API (ODbL). Наблюдение, не официальный подсчёт.",
    more: (n: number) => `и ещё ${n} на карте`,
  },
} as const;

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

function overpassQuery(tags: string[], at: L.LatLngTuple, r: number) {
  const parts = tags
    .map((t) => {
      const [k, v] = t.split("=");
      return `nwr["${k}"="${v}"](around:${r},${at[0]},${at[1]});`;
    })
    .join("");
  return `[out:json][timeout:25];(${parts});out center tags;`;
}

type OverpassJson = { elements: { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[] };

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
    return json;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}

async function fetchPlaces(tags: string[], at: L.LatLngTuple, r: number, signal: AbortSignal): Promise<Place[]> {
  const q = overpassQuery(tags, [Number(at[0].toFixed(5)), Number(at[1].toFixed(5))], r);
  const hit = cache.get(q);
  if (hit) return hit;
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
  const out: Place[] = [];
  for (const e of json.elements) {
    const lat = e.lat ?? e.center?.lat;
    const lon = e.lon ?? e.center?.lon;
    if (lat === undefined || lon === undefined) continue;
    const tg = e.tags ?? {};
    const kind = tags.find((t) => {
      const [k, v] = t.split("=");
      return tg[k] === v;
    });
    out.push({ id: `${e.type}/${e.id}`, lat, lon, name: tg.name ?? tg["name:uz"] ?? tg["name:ru"] ?? tg["name:en"] ?? tg.brand ?? null, kind: kind ?? tags[0], dist: haversine(at, [lat, lon]) });
  }
  out.sort((a, b) => a.dist - b.dist);
  cache.set(q, out);
  return out;
}

export function NearbyMap({ cfg, lang }: { cfg: MapConfig; lang: Lang }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const tiles = useRef<L.TileLayer | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const outline = useRef<L.GeoJSON | null>(null);
  const [spot, setSpot] = useState<L.LatLngTuple | null>(null);
  const [radius, setRadius] = useState(cfg.radius_m);
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [attempt, setAttempt] = useState(0);
  const c = C[lang];
  const li = LI[lang];
  const tagsKey = cfg.osm.join("|");

  // Create the map once.
  useEffect(() => {
    if (!box.current || map.current) return;
    const m = L.map(box.current, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView(TASHKENT, 12);
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    m.on("click", (e: L.LeafletMouseEvent) => setSpot([e.latlng.lat, e.latlng.lng]));
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  // Tiles follow the site theme.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const apply = () => {
      const light = document.documentElement.dataset.theme === "light";
      tiles.current?.remove();
      tiles.current = L.tileLayer(`https://{s}.basemaps.cartocdn.com/${light ? "light_all" : "dark_all"}/{z}/{x}/{y}{r}.png`, {
        maxZoom: 19,
        subdomains: "abcd",
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      }).addTo(m);
    };
    apply();
    const obs = new MutationObserver(apply);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  // Find the district: outline + starting spot.
  useEffect(() => {
    const ctl = new AbortController();
    const m = map.current;
    setPlaces(null);
    const url = `${NOMINATIM}?format=jsonv2&limit=1&polygon_geojson=1&countrycodes=uz&q=${encodeURIComponent(cfg.district_query)}`;
    fetch(url, { signal: ctl.signal, headers: { "Accept-Language": lang } })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: { lat: string; lon: string; geojson?: GeoJSON.GeoJsonObject }[]) => {
        if (!m) return;
        outline.current?.remove();
        outline.current = null;
        const row = rows[0];
        if (!row) {
          setSpot(TASHKENT);
          return;
        }
        if (row.geojson && (row.geojson.type === "Polygon" || row.geojson.type === "MultiPolygon")) {
          outline.current = L.geoJSON(row.geojson, { style: { color: "#c9a86a", weight: 1.5, fillOpacity: 0.04, dashArray: "4 4" }, interactive: false }).addTo(m);
        }
        setSpot([parseFloat(row.lat), parseFloat(row.lon)]);
      })
      .catch(() => {
        if (!ctl.signal.aborted) setSpot(TASHKENT);
      });
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.district_query]);

  // Load places around the spot.
  useEffect(() => {
    if (!spot) return;
    const ctl = new AbortController();
    setState("loading");
    fetchPlaces(cfg.osm, spot, radius, ctl.signal)
      .then((p) => {
        setPlaces(p);
        setState("idle");
      })
      .catch(() => {
        if (!ctl.signal.aborted) setState("error");
      });
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spot, radius, tagsKey, attempt]);

  // Draw.
  useEffect(() => {
    const m = map.current;
    const g = layer.current;
    if (!m || !g || !spot) return;
    g.clearLayers();
    const circle = L.circle(spot, { radius, color: "#c9a86a", weight: 1, fillColor: "#c9a86a", fillOpacity: 0.06, interactive: false }).addTo(g);
    for (const p of places ?? []) {
      const label = `${p.name ?? c.unnamed}<br><span>${KIND[p.kind]?.[li] ?? p.kind} · ${metres(p.dist, lang)}</span>`;
      L.circleMarker([p.lat, p.lon], { radius: 6, color: "#0e0e10", weight: 1.5, fillColor: "#e07a5f", fillOpacity: 0.95 })
        .bindTooltip(label, { direction: "top", className: "nm-tip" })
        .addTo(g);
    }
    L.marker(spot, {
      icon: L.divIcon({ className: "nm-you", html: '<span class="nm-you-dot"></span>', iconSize: [22, 22], iconAnchor: [11, 11] }),
      keyboard: false,
      interactive: false,
    }).addTo(g);
    m.fitBounds(circle.getBounds(), { padding: [12, 12], animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places, spot, radius, lang]);

  const top = (places ?? []).slice(0, 6);
  return (
    <div className="nm">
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
          <MapPin size={13} /> {c.hint}
        </span>
      </div>
      <div className="nm-map" ref={box} aria-label={cfg.district_query} />
      <div className="nm-result" aria-live="polite">
        {state === "loading" && <p className="nm-status">{c.loading}</p>}
        {state === "error" && (
          <p className="nm-status nm-error">
            {c.error}{" "}
            <button className="nm-retry" onClick={() => setAttempt(attempt + 1)}>
              {c.retry}
            </button>
          </p>
        )}
        {state === "idle" && places && (
          <>
            <div className="ir-item">
              <div className="ir-item-main">
                <div className="ir-item-label">{c.within(places.length, metres(radius, lang))}</div>
                <div className="ir-item-value">{places.length}</div>
              </div>
              <div className="ir-item-meta">
                <span className="ir-tag ir-tag-cited">{lang === "en" ? "observed" : lang === "uz" ? "kuzatuv" : "наблюдение"}</span>
                <span className="ir-source">{c.source}</span>
              </div>
            </div>
            {places.length === 0 ? (
              <p className="nm-status">{c.none}</p>
            ) : (
              <>
                <h4 className="nm-h">{c.nearest}</h4>
                <ol className="nm-list">
                  {top.map((p) => (
                    <li key={p.id}>
                      <span className="nm-name">{p.name ?? <em>{c.unnamed}</em>}</span>
                      <span className="nm-kind">{KIND[p.kind]?.[li] ?? p.kind}</span>
                      <span className="nm-dist">{metres(p.dist, lang)}</span>
                    </li>
                  ))}
                </ol>
                {places.length > top.length && <p className="nm-more">{c.more(places.length - top.length)}</p>}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
