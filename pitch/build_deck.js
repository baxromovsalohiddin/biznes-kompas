// Builds pitch/biznes-kompas-taqdimot.pptx (Uzbek, Latin script).
// Every number on the slides comes from data/ (SIAT snapshot 2026-12-19),
// data/definition-log.json, research/data/tashkent/ or a cited source.
// Run from the repo root:  node pitch/build_deck.js
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");

const SKILL_THEME = process.env.APPLY_THEME_JS; // optional path to apply_theme.js
const ROOT = path.resolve(__dirname, "..");
const SHOT = (f) => path.join(__dirname, "screenshots", f);
const OUT = path.join(__dirname, "biznes-kompas-taqdimot.pptx");

// ---------- data read from the repo, not typed in ----------
function readCsv(file) {
  const [head, ...rows] = fs.readFileSync(file, "utf8").trim().split(/\r?\n/);
  const cols = head.split(",");
  return rows.map((r) => {
    const v = r.match(/("([^"]*)"|[^,]*)(,|$)/g).map((x) => x.replace(/,$/, "").replace(/^"|"$/g, ""));
    return Object.fromEntries(cols.map((c, i) => [c, v[i]]));
  });
}
const monthly = readCsv(path.join(ROOT, "data/siat/operating_monthly_national.csv"));
const m2026 = monthly.filter((r) => r.month.startsWith("2026-"));
const annual = readCsv(path.join(ROOT, "data/siat/enterprise_counts_regional_annual.csv"));
const liq = annual.filter((r) => r.series === "liquidated" && r.region_code === "1700");

const BRAND = {
  dark: "15313B", ink: "0B1F2A", paper: "EFE8DC", paper2: "F7F3EC", gold: "C9A24B",
  goldDeep: "8A6A1F", slate: "6E8F9C", red: "C8553D", green: "5E7F5F", blue: "3E7391", grey: "5B6770",
};
const THEME = {
  name: "Biznes Kompas",
  headFontFace: "Arial",
  bodyFontFace: "Calibri",
  colors: {
    dk1: BRAND.ink, lt1: "FFFFFF", dk2: BRAND.dark, lt2: BRAND.paper,
    accent1: BRAND.gold, accent2: BRAND.slate, accent3: BRAND.red, accent4: BRAND.green,
    accent5: BRAND.blue, accent6: BRAND.goldDeep, hlink: BRAND.blue, folHlink: BRAND.goldDeep,
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.author = "Biznes Kompas jamoasi";
pres.title = "Biznes Kompas: taqdimot";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

// numbers with a non-breaking thin space, Uzbek style: 474 899
const n = (x) => Number(x).toLocaleString("en-US").replace(/,/g, "\u00A0");

// ---------- layouts ----------
const FOOT = "Manba: SIAT, Statistika agentligi (siat.stat.uz), CC BY 4.0 · surat 19-dekabr 2026";
pres.defineSlideMaster({
  title: "BK_TITLE_DARK",
  background: { color: BRAND.dark },
  objects: [],
});
pres.defineSlideMaster({
  title: "BK_CONTENT_LIGHT",
  background: { color: BRAND.paper },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.95, fontFace: "Arial", fontSize: 28, bold: true, color: BRAND.ink, valign: "top", align: "left", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 7.05, w: 10.5, h: 0.3, fontSize: 10, color: BRAND.grey, margin: 0 } } },
  ],
  slideNumber: { x: 12.3, y: 7.05, w: 0.45, h: 0.3, fontSize: 10, color: BRAND.grey, align: "right" },
});
pres.defineSlideMaster({
  title: "BK_CONTENT_DARK",
  background: { color: BRAND.dark },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.95, fontFace: "Arial", fontSize: 28, bold: true, color: "FFFFFF", valign: "top", align: "left", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 7.05, w: 10.5, h: 0.3, fontSize: 10, color: "A9B8BF", margin: 0 } } },
  ],
  slideNumber: { x: 12.3, y: 7.05, w: 0.45, h: 0.3, fontSize: 10, color: "A9B8BF", align: "right" },
});

// ---------- helpers ----------
const STATUS = {
  tasdiqlangan: { label: "TASDIQLANGAN", color: BRAND.goldDeep },
  xabar: { label: "XABAR QILINGAN", color: BRAND.blue },
  kuzatilgan: { label: "KUZATILGAN", color: BRAND.green },
  hosila: { label: "HOSILA", color: BRAND.grey },
  isbotlanmagan: { label: "ISBOTLANMAGAN", color: BRAND.red },
  sifat: { label: "MAʼLUMOT SIFATI", color: BRAND.red },
  roadmap: { label: "YOʻL XARITASI · HALI ILOVA EMAS", color: BRAND.red },
};
// status pill: the deck's repeated motif (same labels as the app's change log)
function pill(slide, kind, x, y, opts = {}) {
  const s = STATUS[kind];
  const w = opts.w || Math.max(1.2, 0.115 * s.label.length + 0.45);
  slide.addText(s.label, {
    shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, x, y, w, h: 0.3,
    fill: { color: opts.fill || "FFFFFF", transparency: opts.dark ? 100 : 0 },
    line: { color: s.color, width: 1.25 }, color: opts.dark ? "FFFFFF" : s.color,
    fontSize: 10, bold: true, align: "center", valign: "middle", margin: 0, charSpacing: 1,
    objectName: `status ${s.label}`,
  });
  return w;
}
function frameImage(slide, file, x, y, w, h, alt, opts = {}) {
  slide.addShape(pres.shapes.RECTANGLE, {
    x: x - 0.04, y: y - 0.04, w: w + 0.08, h: h + 0.08,
    fill: { color: opts.frame || "FFFFFF" }, line: { color: opts.line || "D9CFBE", width: 0.75 },
    shadow: { type: "outer", color: "000000", opacity: 0.18, blur: 8, offset: 2, angle: 90 },
    objectName: "image frame",
  });
  slide.addImage({ path: file, x, y, w, h, altText: alt, objectName: alt.slice(0, 40) });
}
const T = (slide, text, o) => slide.addText(text, { isTextBox: true, margin: 0, fontFace: "Calibri", ...o });

// =====================================================================
// 1. Title
// =====================================================================
pres.addSection({ title: "Muammo" });
{
  const s = pres.addSlide({ masterName: "BK_TITLE_DARK", sectionTitle: "Muammo" });
  s.addImage({ path: path.join(__dirname, "assets/bk-lockup-reversed.png"), x: 0.6, y: 0.55, w: 3.2, h: 0.7, altText: "Biznes Kompas logotipi" });
  T(s, "Bir mamlakat.\nIkki xil hisob.", { x: 0.6, y: 1.75, w: 5.6, h: 2.1, fontFace: "Arial", fontSize: 44, bold: true, color: "FFFFFF", valign: "top" });
  T(s, "Oʻzbekiston biznes reyestri statistikasini taʼrif va qoida oʻzgarishlari bilan yonma-yon koʻrsatadigan vosita. Haqiqiy oʻzgarishni qayta tasniflashdan ajratishga yordam beradi.", {
    x: 0.6, y: 3.95, w: 5.4, h: 1.5, fontSize: 18, color: "D6DEE2", valign: "top", paraSpaceAfter: 6,
  });
  T(s, [
    { text: "20-dekabr 2026 · Toshkent", options: { breakLine: true } },
    { text: "Maʼlumot: SIAT ochiq portali (siat.stat.uz), CC BY 4.0" },
  ], { x: 0.6, y: 6.2, w: 5.6, h: 0.7, fontSize: 13, color: "A9B8BF" });
  frameImage(s, SHOT("01-hero.png"), 6.6, 1.55, 6.2, 3.4875, "Ilova bosh sahifasi: 571 716 va 678 323", { frame: BRAND.dark, line: "3A5560" });
  T(s, "Ishlayotgan ilova (React + Django API), oʻzbek tilida. Skrinshot 19-dekabr 2026.", { x: 6.6, y: 5.2, w: 6.2, h: 0.35, fontSize: 12, italic: true, color: "A9B8BF" });
  s.addNotes(
    "0:00–0:20. Salom. Biz Biznes Kompas jamoasimiz. Savol oddiy: Oʻzbekistonda nechta faol korxona bor? 1-dekabr 2026 holatiga rasmiy javob ikkita: fermer xoʻjaliklarisiz 571 716 va ular bilan 678 323 (SIAT 2138 va 2148). Bizning vosita shu raqamlar ortidagi taʼrif oʻzgarishlarini koʻrsatadi."
  );
}

// =====================================================================
// 2. Problem: one figure, three ways
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Muammo" });
  s.addText("2026-yilda bitta koʻrsatkich uch xil raqam bilan chiqdi", { placeholder: "title" });
  T(s, "“Faoliyat yuritayotgan korxonalar soni” OAVda. Har bir raqam rasmiy SIAT seriyasiga birma-bir teng, lekin taʼriflar har xil.", {
    x: 0.6, y: 1.2, w: 11.5, h: 0.5, fontSize: 16, color: BRAND.grey,
  });
  const cards = [
    { v: "474 899", d: "1-yanvar 2026", src: "IntelliNews", basis: "Fermer xoʻjaliklarisiz", ser: "SIAT 2138", hl: false },
    { v: "601 276", d: "1-avgust 2026", src: "Trend", basis: "Asosi koʻrsatilmagan", ser: "SIAT 2148 ga teng (fermerlar bilan)", hl: false },
    { v: "678 323", d: "1-dekabr 2026", src: "UzDaily", basis: "Fermer xoʻjaliklari bilan", ser: "SIAT 2148", hl: true },
  ];
  cards.forEach((c, i) => {
    const x = 0.6 + i * 4.1, y = 1.95, w = 3.8, h = 3.35;
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w, h, fill: { color: i === 0 ? BRAND.dark : "FFFFFF" }, line: { color: i === 0 ? BRAND.dark : "D9CFBE", width: 0.75 },
      shadow: { type: "outer", color: "000000", opacity: 0.12, blur: 6, offset: 2, angle: 90 }, objectName: `card ${c.v}`,
    });
    const fg = i === 0 ? "FFFFFF" : BRAND.ink, sub = i === 0 ? "B8C6CC" : BRAND.grey;
    T(s, c.d + " · " + c.src, { x: x + 0.3, y: y + 0.3, w: w - 0.6, h: 0.35, fontSize: 14, color: sub });
    T(s, c.v, { x: x + 0.3, y: y + 0.75, w: w - 0.6, h: 0.95, fontFace: "Arial", fontSize: 46, bold: true, color: i === 0 ? BRAND.gold : fg });
    T(s, c.basis, { x: x + 0.3, y: y + 1.85, w: w - 0.6, h: 0.4, fontSize: 17, bold: true, color: fg });
    T(s, c.ser, { x: x + 0.3, y: y + 2.3, w: w - 0.6, h: 0.6, fontSize: 14, color: sub, valign: "top" });
  });
  pill(s, "tasdiqlangan", 0.6, 5.62);
  T(s, [
    { text: "Birinchi raqam fermer xoʻjaliklarisiz, qolgan ikkitasi ular bilan. Ularni solishtirsangiz, yil davomida “oʻsish” chiqadi, lekin uning katta qismi taʼrif oʻzgarishidan. ", options: {} },
    { text: "IntelliNews va UzDaily asosini aytadi, Trend aytmaydi. Hech biri rasmiy taʼrif oʻzgarganini yozmagan.", options: { color: BRAND.grey } },
  ], { x: 2.7, y: 5.5, w: 10.0, h: 1.0, fontSize: 15, color: BRAND.ink, valign: "top" });
  T(s, "Manbalar: intellinews.com, trend.az, uzdaily.uz (tekshirilgan 19-dekabr 2026); jurnal yozuvi BK-013.", { x: 0.6, y: 6.6, w: 11.5, h: 0.3, fontSize: 11, color: BRAND.grey });
  s.addNotes(
    "0:20–0:50. 2026-yilda OAV bitta koʻrsatkichni uch xil berdi: 474 899 (IntelliNews, 1-yanvar), 601 276 (Trend, 1-avgust), 678 323 (UzDaily, 1-dekabr). Biz har birini SIAT seriyasi bilan solishtirdik: birinchisi 2138 (fermerlarsiz), qolgan ikkitasi 2148 (fermerlar bilan). Holat: tasdiqlangan, BK-013."
  );
}

// =====================================================================
// 3. Cause: headline switched without notice (native line chart)
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Muammo" });
  s.addText("Fevralda bosh raqam izohsiz fermerlarni qoʻsha boshladi", { placeholder: "title" });
  const labels = m2026.map((r) => ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"][Number(r.month.slice(-2)) - 1]);
  s.addChart(pres.charts.LINE, [
    { name: "Fermerlarsiz (SIAT 2138)", labels, values: m2026.map((r) => Number(r.operating_excl_farms)) },
    { name: "Fermerlar bilan (SIAT 2148)", labels, values: m2026.map((r) => Number(r.operating_incl_farms)) },
  ], {
    x: 0.5, y: 1.35, w: 7.6, h: 5.15, chartColors: [BRAND.slate, BRAND.gold], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 7,
    showLegend: true, legendPos: "b", legendFontSize: 13, legendFontFace: "+mn-lt", legendColor: BRAND.ink,
    valAxisMinVal: 400000, valAxisMaxVal: 700000, valAxisMajorUnit: 100000, valAxisLabelFormatCode: "#,##0",
    valAxisLabelColor: BRAND.grey, catAxisLabelColor: BRAND.grey, valAxisLabelFontSize: 12, catAxisLabelFontSize: 12,
    valAxisLabelFontFace: "+mn-lt", catAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: "D9CFBE", size: 0.75 }, catGridLine: { style: "none" },
    showTitle: true, title: "Faol korxonalar, har oy 1-sanasi, 2026", titleFontSize: 14, titleColor: BRAND.ink, titleFontFace: "+mn-lt",
    objectName: "chart 2138 vs 2148, 2026",
  });
  // two release cards
  const rx = 8.5, rw = 4.25;
  const rel = [
    { h: "1-yanvar relizi", v: "474,9 ming", t: "“fermer va dehqon xoʻjaliklarisiz” deb yozilgan (= SIAT 2138)" },
    { h: "1-fevral relizi", v: "572 666", t: "endi fermerlar bilan, shundan 90 313 fermer xoʻjaligi (= SIAT 2148). Oʻzgarish haqida izoh yoʻq." },
  ];
  rel.forEach((r, i) => {
    const y = 1.4 + i * 1.95;
    s.addShape(pres.shapes.RECTANGLE, { x: rx, y, w: rw, h: 1.75, fill: { color: "FFFFFF" }, line: { color: "D9CFBE", width: 0.75 }, objectName: r.h });
    T(s, r.h, { x: rx + 0.25, y: y + 0.18, w: 2.3, h: 0.3, fontSize: 13, color: BRAND.grey });
    T(s, r.v, { x: rx + 0.25, y: y + 0.45, w: rw - 0.5, h: 0.55, fontFace: "Arial", fontSize: 26, bold: true, color: i ? BRAND.goldDeep : BRAND.ink });
    T(s, r.t, { x: rx + 0.25, y: y + 1.0, w: rw - 0.5, h: 0.7, fontSize: 13, color: BRAND.ink, valign: "top" });
  });
  pill(s, "tasdiqlangan", rx, 5.38, { w: 2.0 });
  T(s, "stat.uz relizlari, uz/ru/en: 1-yanvar va 1-fevral 2026 (BK-013)", { x: rx + 2.15, y: 5.36, w: rw - 2.15, h: 0.4, fontSize: 11, color: BRAND.grey, valign: "middle" });
  pill(s, "sifat", rx, 5.9, { w: 2.0 });
  T(s, "2148 yanvar va fevral uchun bir xil 572 666 beradi (BK-010)", { x: rx + 2.15, y: 5.88, w: rw - 2.15, h: 0.4, fontSize: 11, color: BRAND.grey, valign: "middle" });
  s.addNotes(
    "0:50–1:20. Nega? Statistika qoʻmitasining oylik relizi 1-yanvarda 474,9 ming deb, “fermer va dehqon xoʻjaliklarisiz” deb yozgan. 1-fevral relizi esa 572 666 beradi, endi fermerlar bilan, shundan 90 313 fermer xoʻjaligi, va bu oʻzgarish haqida bir ogʻiz soʻz yoʻq. Grafikda ikkala rasmiy seriya: pastdagi fermerlarsiz, yuqoridagi fermerlar bilan. Maʼlumot sifati: 2148 yanvar uchun fevral qiymatini takrorlaydi (BK-010)."
  );
}

// =====================================================================
// 4. Other breaks: liquidations chart + 3 cards
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Muammo" });
  s.addText("Har bir katta sakrash inqiroz emas: baʼzilari qoida oʻzgarishi", { placeholder: "title" });
  s.addChart(pres.charts.BAR, [
    { name: "Tugatilgan korxonalar (SIAT 3371)", labels: liq.map((r) => r.year), values: liq.map((r) => Number(r.value)) },
  ], {
    x: 0.5, y: 1.35, w: 6.6, h: 5.15, barDir: "col", barGapWidthPct: 40,
    chartColors: liq.map((r) => (r.year === "2025" ? BRAND.gold : r.year === "2021" ? BRAND.red : BRAND.slate)), invertedColors: false,
    showValue: false, showLegend: false,
    valAxisLabelFormatCode: "#,##0", valAxisLabelColor: BRAND.grey, catAxisLabelColor: BRAND.grey,
    valAxisLabelFontSize: 12, catAxisLabelFontSize: 11, valAxisLabelFontFace: "+mn-lt", catAxisLabelFontFace: "+mn-lt", catAxisLabelRotate: -45,
    valGridLine: { color: "D9CFBE", size: 0.75 }, catGridLine: { style: "none" },
    showTitle: true, title: "Tugatilgan korxonalar, yanvar–dekabr, Oʻzbekiston", titleFontSize: 14, titleColor: BRAND.ink, titleFontFace: "+mn-lt",
    objectName: "chart liquidations 2010-2025",
  });
  T(s, [
    { text: "2021: 48 676", options: { bold: true, color: BRAND.red } },
    { text: " · sababi nomaʼlum (BK-006)", options: { color: BRAND.grey } },
  ], { x: 0.75, y: 6.5, w: 6.3, h: 0.35, fontSize: 12 });
  const cards = [
    { st: "kuzatilgan", h: "2023-yil mart: −76 325 bir oyda", t: "Faol korxonalar 572 021 dan 495 696 ga tushdi, roʻyxatdagilar esa oʻsdi. Nofaol deb qayta belgilash koʻrinadi. Sababi isbotlanmagan (BK-004).", ref: "SIAT 2138, 256, 257, 3370" },
    { st: "xabar", h: "2025: tugatishlar 142 811 (2024: 37 708)", t: "VM 170-son qarori (18.03.2025) bir yildan ortiq nofaol korxonalarni soddalashtirilgan tartibda oʻchirishni belgilagan. Bu reyestr tozalash, bankrotlik toʻlqini emas (BK-007).", ref: "buxgalter.uz, 30.09.2025; qaror lex.uz da yoʻq" },
    { st: "kuzatilgan", h: "2026-yil noyabr: +30 443 bir oyda", t: "528 848 dan 559 291 ga; odatdagi oy 4–11 ming. Qoʻmita izohi (xabar qilingan): asosan 34 910 korxona faoliyatini tiklagan. Nega tiklagani isbotlanmagan (BK-011).", ref: "SIAT 2138; UzDaily" },
  ];
  cards.forEach((c, i) => {
    const x = 7.45, y = 1.35 + i * 1.78, w = 5.3, h = 1.62;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: "FFFFFF" }, line: { color: "D9CFBE", width: 0.75 }, objectName: c.h });
    const pw = pill(s, c.st, x + 0.22, y + 0.17);
    T(s, c.ref, { x: x + 0.32 + pw, y: y + 0.17, w: w - pw - 0.5, h: 0.3, fontSize: 10, color: BRAND.grey, valign: "middle" });
    T(s, c.h, { x: x + 0.22, y: y + 0.52, w: w - 0.44, h: 0.32, fontSize: 15, bold: true, color: BRAND.ink });
    T(s, c.t, { x: x + 0.22, y: y + 0.84, w: w - 0.44, h: 0.74, fontSize: 11.5, color: BRAND.ink, valign: "top" });
  });
  s.addNotes(
    "1:20–1:50. Faqat fermerlar emas. 2023-yil martda bir oyda 76 325 faol korxona “yoʻqoldi”, lekin roʻyxatdagilar oʻsishda davom etdi: bu yopilish emas, qayta belgilash koʻrinadi, sababi isbotlanmagan. 2025-yilda tugatishlar 3,8 baravar oshdi: 142 811. Xabar qilinishicha, sabab 170-son qaror: nofaol korxonalarni reyestrdan oʻchirish. Bu reyestr tozalash. Noyabr 2026 sakrashini Qoʻmita asosan 34 910 korxona faoliyatini tiklashi bilan izohlagan. Biz sabab haqida faqat manba aytganini aytamiz."
  );
}

// =====================================================================
// 5. Product: decoder
// =====================================================================
pres.addSection({ title: "Mahsulot" });
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_DARK", sectionTitle: "Mahsulot" });
  s.addText("Ilova ishlaydi: “Qaysi raqamni eshitdingiz?”", { placeholder: "title" });
  const iw = 8.4, ih = iw * 1154 / 2256;
  frameImage(s, SHOT("02-decoder.png"), 0.6, 1.45, iw, ih, "Dekoder: 572 666 tanlangan, mos seriya 2148", { frame: BRAND.paper, line: "3A5560" });
  const items = [
    ["1", "OAVdagi raqamni tanlang", "2026-yildagi 5 ta eʼlon qilingan raqam roʻyxati"],
    ["2", "Mos SIAT seriyasini koʻring", "fermerlarsiz 2138 yoki fermerlar bilan 2148"],
    ["3", "Manba va holat yonida", "maqola havolasi, tekshirilgan sana, holat belgisi"],
  ];
  items.forEach(([k, h, t], i) => {
    const y = 1.5 + i * 1.3;
    s.addText(k, { shape: pres.shapes.OVAL, x: 9.4, y, w: 0.5, h: 0.5, fill: { color: BRAND.gold }, color: BRAND.ink, fontSize: 16, bold: true, align: "center", valign: "middle", margin: 0, objectName: `step ${k}` });
    T(s, h, { x: 10.05, y: y - 0.02, w: 2.75, h: 0.35, fontSize: 15, bold: true, color: "FFFFFF" });
    T(s, t, { x: 10.05, y: y + 0.36, w: 2.75, h: 0.75, fontSize: 12.5, color: "C7D2D7", valign: "top" });
  });
  T(s, "React 19 + Vite frontend, Django JSON API, barcha raqamlar API dan. Oʻzbek, rus, ingliz tillarida.", { x: 9.4, y: 5.45, w: 3.4, h: 0.9, fontSize: 12.5, italic: true, color: "A9B8BF", valign: "top" });
  T(s, "Skrinshot: localhost, 19-dekabr 2026. Jurnal matnlari manba tilida (inglizcha) koʻrsatiladi.", { x: 0.6, y: 6.05, w: 8.4, h: 0.35, fontSize: 11, color: "A9B8BF" });
  s.addNotes(
    "1:50–2:15. Demo yoki skrinshot. OAVda raqam koʻrdingizmi? Uni tanlang: ilova qaysi rasmiy seriyaga mosligini, taʼrifini, manbasini va holatini koʻrsatadi. Bu yerda 572 666, 1-fevral relizi: seriya 2148, fermerlar bilan. Ilova React va Django API da ishlaydi, uch tilda."
  );
}

// =====================================================================
// 6. Product: regions
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_DARK", sectionTitle: "Mahsulot" });
  s.addText("14 hudud, 2010–2026: zaxira va oqim grafiklari", { placeholder: "title" });
  const h = 4.55;
  const w1 = h * 2256 / 1572, w2 = h * 1580 / 1452;
  frameImage(s, SHOT("03-regions-stock.png"), 0.6, 1.4, w1, h, "Respublika: faol va nofaol korxonalar, 2010-2026", { frame: BRAND.dark, line: "3A5560" });
  frameImage(s, SHOT("04-tashkent-flows.png"), 0.6 + w1 + 0.35, 1.4, w2, h, "Toshkent shahri: yangi va tugatilgan korxonalar", { frame: BRAND.dark, line: "3A5560" });
  T(s, [
    { text: "Respublika, 1-yanvar 2026: ", options: { bold: true, color: "FFFFFF" } },
    { text: "671 664 roʻyxatda = 474 899 faol + 196 765 nofaol (SIAT 257, 256, 3370). Oltin qatlam 2024–2025 da nofaol korxonalar." },
  ], { x: 0.6, y: 6.15, w: w1, h: 0.7, fontSize: 12.5, color: "C7D2D7", valign: "top" });
  T(s, [
    { text: "Toshkent shahri, 2025: ", options: { bold: true, color: "FFFFFF" } },
    { text: "19 180 yangi, 26 373 tugatilgan (SIAT 259, 3371)." },
  ], { x: 0.6 + w1 + 0.35, y: 6.15, w: w2, h: 0.7, fontSize: 12.5, color: "C7D2D7", valign: "top" });
  s.addNotes(
    "2:15–2:35. Hudud tanlang: respublika boʻyicha 2024–2025 yillarda nofaol korxonalar keskin oshgani koʻrinadi. Toshkent shahrida 2025-yilda tugatilganlar (26 373) yangi ochilganlardan (19 180) koʻp. Bu 170-son qaror bilan bir yilga toʻgʻri keladi; sabab-oqibatni biz isbotlamaymiz. Maʼlumot tekshiruvlari oʻtadi: hududlar respublikaga teng, roʻyxatdagi = faol + nofaol."
  );
}

// =====================================================================
// 7. Product: change log
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Mahsulot" });
  s.addText("Oʻzgarishlar jurnali: 14 yozuv, har biri manba va holat bilan", { placeholder: "title" });
  const h = 5.2, w = h * 2480 / 1570;
  frameImage(s, SHOT("05-changelog.png"), 0.6, 1.4, w, h, "Oʻzgarishlar jurnali: holat belgilari va BK-001..BK-004");
  const x2 = 0.6 + w + 0.45, w2 = 12.75 - x2;
  T(s, "Har bir yozuv: sana, turi, taʼsiri, manbasi va SIAT seriyalari. Holat belgisi bilan:", { x: x2, y: 1.45, w: w2, h: 0.9, fontSize: 15, color: BRAND.ink, valign: "top" });
  const rows = [["tasdiqlangan", "8"], ["xabar", "1"], ["kuzatilgan", "3"], ["sifat", "2"]];
  rows.forEach(([k, c], i) => {
    const y = 2.55 + i * 0.6;
    pill(s, k, x2, y, { w: 2.0 });
    T(s, c + " ta yozuv", { x: x2 + 2.2, y, w: 1.6, h: 0.3, fontSize: 14, bold: true, color: BRAND.ink, valign: "middle" });
  });
  T(s, [{ text: "Asosiy yozuv BK-013: ", options: { bold: true } }, { text: "bosh raqam 2026-yil fevralda fermerlarni qoʻshgan; stat.uz relizlariga havolalar bilan." , options: { breakLine: true } }, { text: " ", options: { breakLine: true } }, { text: "Qoida: sabab faqat manba aytsa yoziladi. Korrelyatsiya sabab emas." }], { x: x2, y: 5.0, w: w2, h: 1.5, fontSize: 13, color: BRAND.ink, valign: "top" });
  s.addNotes(
    "2:35–2:55. Har bir uzilish jurnalda: sana, turi, taʼsiri va manbasi. Har biriga holat beriladi: 8 tasi tasdiqlangan, 1 tasi xabar qilingan, 3 tasi kuzatilgan, 2 tasi maʼlumot sifati muammosi. Sababini faqat manba aytsa yozamiz."
  );
}

// =====================================================================
// 8. What is proven / unproven
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Mahsulot" });
  s.addText("Nima isbotlangan, nima hali isbotlanmagan", { placeholder: "title" });
  const colW = 5.9;
  const left = [
    ["tasdiqlangan", "Rasmiy bosh raqam 2026-yil fevralda izohsiz fermerlarni qoʻshgan (BK-013)."],
    ["tasdiqlangan", "678 323 = SIAT 2148, 1-dekabr 2026; reliz ham fermerlar bilan deydi."],
    ["tasdiqlangan", "VM 709-son qarori “nofaol”ni taʼriflaydi: bank hisobi yoki operatsiya yoʻq (lex.uz, BK-008)."],
    ["tasdiqlangan", "Qoʻmita raisi: reyestr yozuvlari biznes amalda qanday ishlashini koʻrsatmaydi (yuz.uz, 1-dek 2026)."],
    ["hosila", "Maʼlumot tekshiruvlari oʻtadi: hududlar = respublika, roʻyxatdagi = faol + nofaol, tumanlar = viloyat."],
  ];
  const right = [
    "Bu vosita foydalanuvchilarga kerakligi: hali suhbat yoki soʻrov oʻtkazilmagan.",
    "Kimdir shu raqamlar sabab notoʻgʻri qaror qilgani.",
    "2023-yil martda ~76 ming korxona nega qayta belgilangani (BK-004).",
    "2021-yil tugatishlar (BK-006) va 2026-yil noyabr sakrashi (BK-011) sababi.",
  ];
  const drawCol = (x, title, list, isLeft) => {
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.4, w: colW, h: 5.35, fill: { color: "FFFFFF" }, line: { color: "D9CFBE", width: 0.75 }, objectName: title });
    T(s, title, { x: x + 0.3, y: 1.6, w: colW - 0.6, h: 0.4, fontSize: 18, bold: true, color: BRAND.ink });
    list.forEach((it, i) => {
      const y = 2.15 + i * (isLeft ? 0.88 : 0.9);
      const kind = isLeft ? it[0] : "isbotlanmagan";
      const text = isLeft ? it[1] : it;
      pill(s, kind, x + 0.3, y + 0.02, { w: 1.85 });
      T(s, text, { x: x + 2.3, y, w: colW - 2.55, h: 0.8, fontSize: 13, color: BRAND.ink, valign: "top" });
    });
  };
  drawCol(0.6, "Dalil bor", left, true);
  drawCol(6.85, "Hali isbotlanmagan", right, false);
  T(s, "Oʻxshash vosita: 19-dekabrdagi qisqa qidiruvimizda (~30 daqiqa) Oʻzbekiston reyestr raqamlarini taʼrif oʻzgarishlari jurnali bilan beradigan vosita topilmadi. Bu “yoʻq” degani emas.", {
    x: 7.15, y: 5.85, w: 5.3, h: 0.7, fontSize: 11, italic: true, color: BRAND.grey, valign: "top",
  });
  s.addNotes(
    "2:55–3:20. Halol boʻlamiz. Dalil bor: bosh raqamning izohsiz oʻzgargani, 678 323 ning seriyasi, 709-son qaror taʼrifi. Hali isbotlanmagan: foydalanuvchilarga kerakligi (hali suhbat oʻtkazmadik), kimdir notoʻgʻri qaror qilgani, va uchta uzilishning sababi. Shuning uchun ularni “isbotlanmagan” deb belgilaymiz."
  );
}

// =====================================================================
// 9. Roadmap: Tashkent report (what exists)
// =====================================================================
pres.addSection({ title: "Keyingi qadam" });
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Keyingi qadam" });
  s.addText("Keyingi qadam: “gʻoyangizni yozing, manbali hisobot oling”", { placeholder: "title" });
  pill(s, "roadmap", 0.6, 1.35, { w: 3.6 });
  T(s, "Bugun bor narsa (repoda):", { x: 0.6, y: 1.85, w: 5.2, h: 0.35, fontSize: 15, bold: true, color: BRAND.ink });
  T(s, [
    { text: "15 ta SIAT jadvali: Toshkent, uning 12 tumani va respublika (aholi, ish haqi, bandlik, narxlar, korxonalar)", options: { bullet: true, breakLine: true } },
    { text: "82 ta davlat chorasi va 55 ta fakt, har biri manba va holat bilan", options: { bullet: true, breakLine: true } },
    { text: "Formulalar: xodimlar, ish haqi fondi, ijara, kommunal, soliq, boshlangʻich byudjet, zararsizlik nuqtasi", options: { bullet: true, breakLine: true } },
    { text: "Namuna hisobot, buyruq qatorida (veb-sahifa hali yoʻq)", options: { bullet: true } },
  ], { x: 0.6, y: 2.25, w: 5.2, h: 2.35, fontSize: 13, color: BRAND.ink, paraSpaceAfter: 5, valign: "top" });
  const stats = [
    ["3 222,3 ming", "Toshkent aholisi, 1-yan 2026", "SIAT 246"],
    ["12 300 801 soʻm", "oʻrtacha ish haqi, yan–sen 2026, kichik biznessiz", "SIAT 522"],
    ["18 419", "yangi kichik va oʻrta biznes, yan–noy 2026", "SIAT 2117"],
  ];
  stats.forEach(([v, l, src], i) => {
    const y = 4.45 + i * 0.72;
    T(s, v, { x: 0.6, y, w: 2.4, h: 0.4, fontFace: "Arial", fontSize: 17, bold: true, color: BRAND.goldDeep, valign: "middle" });
    T(s, [{ text: l, options: { breakLine: true } }, { text: src, options: { color: BRAND.grey, fontSize: 10 } }], { x: 3.05, y: y - 0.04, w: 2.8, h: 0.6, fontSize: 11.5, color: BRAND.ink, valign: "top" });
  });
  const iw = 6.6, ih = iw * 1500 / 2740;
  frameImage(s, SHOT("06-sample-report.png"), 6.15, 1.4, iw, ih, "report.py chiqishi: Yakkasaroyda kichik kafe namunasi", { frame: "06141C", line: "06141C" });
  T(s, [
    { text: "Namuna: Yakkasaroyda kichik kafe. ", options: { bold: true } },
    { text: "Kiritmalar misol, real biznes haqida maʼlumot emas. Har bir raqam belgilangan: foydalanuvchi, manbali, hosila yoki FARAZ. Shu kiritmalar bilan: oylik doimiy xarajat 75 415 647 soʻm, zararsizlik 134 670 798 soʻm/oy (hosila)." },
  ], { x: 6.15, y: 1.55 + ih, w: iw, h: 1.0, fontSize: 12, color: BRAND.ink, valign: "top" });
  T(s, "Manba topilmagan: tuman boʻyicha raqobatchilar soni, biznes turi boʻyicha boshlangʻich xarajat. Ular faqat foydalanuvchi kiritmasi boʻladi.", { x: 6.15, y: 6.35, w: iw, h: 0.5, fontSize: 11, italic: true, color: BRAND.red, valign: "top" });
  s.addNotes(
    "3:20–3:50. Keyingi qadam, hali ilova emas. Mentorlar va oʻzimizning tadqiqotimizdan keyin Toshkent uchun “gʻoyangizni yozing, manbali hisobot oling” vositasini koʻryapmiz. Hozir bor: 15 ta SIAT jadvali Toshkent va tumanlari boʻyicha, 82 ta davlat chorasi, formulalar va namuna hisobot. Har bir raqam belgilangan: foydalanuvchi kiritgan, manbali, hosila yoki faraz. Rasmiy manbasi yoʻq narsalar, masalan tuman boʻyicha raqobatchilar soni, “nomaʼlum” deb koʻrsatiladi."
  );
}

// =====================================================================
// 10. Close
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_TITLE_DARK", sectionTitle: "Keyingi qadam" });
  s.addImage({ path: path.join(__dirname, "assets/bk-mark-reversed.png"), x: 0.6, y: 0.55, w: 0.8, h: 0.8, altText: "Biznes Kompas belgisi" });
  T(s, "Keyingi qadamlar", { x: 1.6, y: 0.6, w: 8, h: 0.7, fontFace: "Arial", fontSize: 30, bold: true, color: "FFFFFF", valign: "middle" });
  const steps = [
    ["Sabablarni tasdiqlash", "Statistika agentligidan BK-004, BK-006, BK-011 sababini soʻrash (registr@stat.uz)."],
    ["Muammoni foydalanuvchida sinash", "2–3 jurnalist va tahlilchi bilan suhbat: raqamni qanday ishlatishadi?"],
    ["Ilovani tugatish", "React da tumanlar jadvali va oylik grafik, keyin xosting."],
    ["Toshkent hisobotini sinash", "Namuna hisobotni veb-sahifaga chiqarish, maʼlumotsiz joylarni “nomaʼlum” qoldirish."],
  ];
  steps.forEach(([h, t], i) => {
    const x = 0.6 + (i % 2) * 6.2, y = 1.75 + Math.floor(i / 2) * 1.75;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 5.9, h: 1.5, fill: { color: "1E3F4B" }, line: { color: "2E5160", width: 0.75 }, objectName: h });
    s.addText(String(i + 1), { shape: pres.shapes.OVAL, x: x + 0.25, y: y + 0.3, w: 0.5, h: 0.5, fill: { color: BRAND.gold }, color: BRAND.ink, fontSize: 16, bold: true, align: "center", valign: "middle", margin: 0, objectName: `next ${i + 1}` });
    T(s, h, { x: x + 0.95, y: y + 0.25, w: 4.7, h: 0.4, fontSize: 17, bold: true, color: "FFFFFF" });
    T(s, t, { x: x + 0.95, y: y + 0.67, w: 4.7, h: 0.75, fontSize: 13, color: "C7D2D7", valign: "top" });
  });
  T(s, [
    { text: "Bizga kerak: ", options: { bold: true, color: BRAND.gold } },
    { text: "korxonalar statistikasidan ishda foydalanadigan jurnalist, tahlilchi va bank xodimlari bilan tanishuv." },
  ], { x: 0.6, y: 5.45, w: 12.1, h: 0.5, fontSize: 17, color: "FFFFFF" });
  T(s, "Barcha raqamlar: SIAT ochiq maʼlumotlari (siat.stat.uz), CC BY 4.0, surat 19-dekabr 2026. Kompaniya qidiruvi yoʻq.", { x: 0.6, y: 6.6, w: 12.1, h: 0.35, fontSize: 12, color: "A9B8BF" });
  s.addNotes(
    "3:50–4:20. Keyingi qadamlar: Statistika agentligidan uchta uzilish sababini soʻrash, 2–3 jurnalist va tahlilchi bilan muammoni sinash, ilovaga tumanlar jadvali va xosting qoʻshish, Toshkent hisobotini veb-sahifada sinash. Bizga yordam kerak: korxonalar statistikasidan foydalanadigan odamlar bilan tanishuv. Rahmat."
  );
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  if (SKILL_THEME) {
    const { applyTheme } = require(SKILL_THEME);
    await applyTheme(OUT, THEME);
  }
  console.log("wrote", OUT);
})();
