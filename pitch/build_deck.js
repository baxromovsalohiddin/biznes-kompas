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

STATUS.faraz = { label: "FARAZ", color: "B0602A" };
STATUS.tekshirilmagan = { label: "TEKSHIRILMAGAN", color: BRAND.grey };
STATUS.namuna = { label: "NAMUNA · BUYRUQ QATORI, ILOVADA HALI YOʻQ", color: BRAND.red };
STATUS.yangi = { label: "YANGI FUNKSIYA · ISHLAYDI", color: BRAND.gold };

// =====================================================================
// 1. Title
// =====================================================================
pres.addSection({ title: "Kirish" });
{
  const s = pres.addSlide({ masterName: "BK_TITLE_DARK", sectionTitle: "Kirish" });
  s.addImage({ path: path.join(__dirname, "assets/bk-lockup-reversed.png"), x: 0.6, y: 0.55, w: 3.2, h: 0.7, altText: "Biznes Kompas logotipi" });
  T(s, "Biznes ochishdan oldin raqamni tekshiring", { x: 0.6, y: 1.7, w: 5.7, h: 2.2, fontFace: "Arial", fontSize: 38, bold: true, color: "FFFFFF", valign: "top" });
  T(s, [
    { text: "1. Rasmiy korxonalar statistikasi nimani anglatadi: raqam va uning taʼrifi yonma-yon.", options: { breakLine: true } },
    { text: "2. Yangi funksiya: biznes ochish qancha turadi, manbali maʼlumot va ochiq formulalar bilan." },
  ], { x: 0.6, y: 4.0, w: 5.5, h: 1.6, fontSize: 17, color: "D6DEE2", valign: "top", paraSpaceAfter: 8 });
  T(s, [
    { text: "20-dekabr 2026 · Toshkent", options: { breakLine: true } },
    { text: "Maʼlumot: SIAT ochiq portali (siat.stat.uz), CC BY 4.0 va tadqiqotdagi manbalar" },
  ], { x: 0.6, y: 6.2, w: 6.0, h: 0.7, fontSize: 13, color: "A9B8BF" });
  frameImage(s, SHOT("01-planner-hero.png"), 6.6, 1.55, 6.2, 3.4875, "Ilova: IT korxona ochish qancha turadi?", { frame: BRAND.dark, line: "3A5560" });
  T(s, "Ishlayotgan ilova (React + Django API), oʻzbek tilida. Skrinshot 19-dekabr 2026.", { x: 6.6, y: 5.2, w: 6.2, h: 0.35, fontSize: 12, italic: true, color: "A9B8BF" });
  s.addNotes("0:00–0:15. Salom, biz Biznes Kompas. Ikki narsani koʻrsatamiz: rasmiy korxonalar statistikasi aslida nimani anglatadi va yangi funksiyamiz: biznes ochish qancha turishini manbali maʼlumotdan hisoblash.");
}

// =====================================================================
// 2. Problem: one figure, three ways
// =====================================================================
pres.addSection({ title: "1-qism: statistika" });
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "1-qism: statistika" });
  s.addText("2026-yilda bitta koʻrsatkich uch xil raqam bilan chiqdi", { placeholder: "title" });
  T(s, "“Faoliyat yuritayotgan korxonalar soni” OAVda. Har bir raqam rasmiy SIAT seriyasiga birma-bir teng, lekin taʼriflar har xil.", { x: 0.6, y: 1.2, w: 11.5, h: 0.5, fontSize: 16, color: BRAND.grey });
  const cards = [
    { v: "474 899", d: "1-yanvar 2026", src: "IntelliNews", basis: "Fermer xoʻjaliklarisiz", ser: "SIAT 2138" },
    { v: "601 276", d: "1-avgust 2026", src: "Trend", basis: "Asosi koʻrsatilmagan", ser: "SIAT 2148 ga teng (fermerlar bilan)" },
    { v: "678 323", d: "1-dekabr 2026", src: "UzDaily", basis: "Fermer xoʻjaliklari bilan", ser: "SIAT 2148" },
  ];
  cards.forEach((c, i) => {
    const x = 0.6 + i * 4.1, y = 1.95, w = 3.8, h = 3.35;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: i === 0 ? BRAND.dark : "FFFFFF" }, line: { color: i === 0 ? BRAND.dark : "D9CFBE", width: 0.75 }, shadow: { type: "outer", color: "000000", opacity: 0.12, blur: 6, offset: 2, angle: 90 }, objectName: `card ${c.v}` });
    const fg = i === 0 ? "FFFFFF" : BRAND.ink, sub = i === 0 ? "B8C6CC" : BRAND.grey;
    T(s, c.d + " · " + c.src, { x: x + 0.3, y: y + 0.3, w: w - 0.6, h: 0.35, fontSize: 14, color: sub });
    T(s, c.v, { x: x + 0.3, y: y + 0.75, w: w - 0.6, h: 0.95, fontFace: "Arial", fontSize: 46, bold: true, color: i === 0 ? BRAND.gold : fg });
    T(s, c.basis, { x: x + 0.3, y: y + 1.85, w: w - 0.6, h: 0.4, fontSize: 17, bold: true, color: fg });
    T(s, c.ser, { x: x + 0.3, y: y + 2.3, w: w - 0.6, h: 0.6, fontSize: 14, color: sub, valign: "top" });
  });
  pill(s, "tasdiqlangan", 0.6, 5.62);
  T(s, [
    { text: "Birinchi raqam fermer xoʻjaliklarisiz, qolgan ikkitasi ular bilan. Ularni solishtirsangiz, yil davomida “oʻsish” chiqadi, lekin uning katta qismi taʼrif oʻzgarishidan. " },
    { text: "IntelliNews va UzDaily asosini aytadi, Trend aytmaydi. Hech biri rasmiy taʼrif oʻzgarganini yozmagan.", options: { color: BRAND.grey } },
  ], { x: 2.7, y: 5.5, w: 10.0, h: 1.0, fontSize: 15, color: BRAND.ink, valign: "top" });
  T(s, "Manbalar: intellinews.com, trend.az, uzdaily.uz (tekshirilgan 19-dekabr 2026); jurnal yozuvi BK-013.", { x: 0.6, y: 6.6, w: 11.5, h: 0.3, fontSize: 11, color: BRAND.grey });
  s.addNotes("0:15–0:40. Oʻzbekistonda nechta faol korxona bor? 2026-yilda OAV uch xil raqam berdi: 474 899, 601 276 va 678 323. Har birini SIAT seriyasi bilan solishtirdik: birinchisi fermerlarsiz (2138), qolganlari fermerlar bilan (2148). Holat: tasdiqlangan, BK-013.");
}

// =====================================================================
// 3. Headline switch (native chart)
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "1-qism: statistika" });
  s.addText("Fevralda bosh raqam izohsiz fermerlarni qoʻsha boshladi", { placeholder: "title" });
  const labels = m2026.map((r) => ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"][Number(r.month.slice(-2)) - 1]);
  s.addChart(pres.charts.LINE, [
    { name: "Fermerlarsiz (SIAT 2138)", labels, values: m2026.map((r) => Number(r.operating_excl_farms)) },
    { name: "Fermerlar bilan (SIAT 2148)", labels, values: m2026.map((r) => Number(r.operating_incl_farms)) },
  ], {
    x: 0.5, y: 1.35, w: 7.6, h: 5.15, chartColors: [BRAND.slate, BRAND.gold], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 7,
    showLegend: true, legendPos: "b", legendFontSize: 13, legendFontFace: "+mn-lt", legendColor: BRAND.ink,
    valAxisMinVal: 400000, valAxisMaxVal: 700000, valAxisMajorUnit: 100000, valAxisLabelFormatCode: "#,##0",
    valAxisLabelColor: BRAND.grey, catAxisLabelColor: BRAND.grey, valAxisLabelFontSize: 12, catAxisLabelFontSize: 12, valAxisLabelFontFace: "+mn-lt", catAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: "D9CFBE", size: 0.75 }, catGridLine: { style: "none" },
    showTitle: true, title: "Faol korxonalar, har oy 1-sanasi, 2026", titleFontSize: 14, titleColor: BRAND.ink, titleFontFace: "+mn-lt", objectName: "chart 2138 vs 2148, 2026",
  });
  const rx = 8.5, rw = 4.25;
  [
    { h: "1-yanvar relizi", v: "474,9 ming", t: "“fermer va dehqon xoʻjaliklarisiz” deb yozilgan (= SIAT 2138)" },
    { h: "1-fevral relizi", v: "572 666", t: "endi fermerlar bilan, shundan 90 313 fermer xoʻjaligi (= SIAT 2148). Oʻzgarish haqida izoh yoʻq." },
  ].forEach((r, i) => {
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
  s.addNotes("0:40–1:00. Nega? Qoʻmita relizi 1-yanvarda 474,9 ming deb, fermerlarsiz deb yozgan. 1-fevral relizi esa 572 666 beradi, fermerlar bilan, shundan 90 313 fermer xoʻjaligi, va bu oʻzgarish haqida izoh yoʻq. Grafikda ikkala rasmiy seriya.");
}

// =====================================================================
// 4. Explorer (first version) screenshots
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_DARK", sectionTitle: "1-qism: statistika" });
  s.addText("Birinchi versiya: raqamni tanlang, taʼrifi va manbasi chiqadi", { placeholder: "title" });
  const w1 = 6.9, h1 = w1 * 1154 / 2256;
  frameImage(s, SHOT("05-explorer-decoder.png"), 0.6, 1.45, w1, h1, "Dekoder: 572 666 tanlangan, mos seriya 2148", { frame: BRAND.paper, line: "3A5560" });
  const w2 = 4.9, h2 = w2 * 1570 / 2480;
  frameImage(s, SHOT("06-explorer-changelog.png"), 7.85, 1.45, w2, h2, "Oʻzgarishlar jurnali, holat belgilari bilan", { frame: BRAND.paper, line: "3A5560" });
  T(s, [
    { text: "“Bu qaysi raqam?” dekoderi: ", options: { bold: true, color: "FFFFFF" } },
    { text: "OAVdagi 5 ta raqam, har biriga mos SIAT seriyasi, manba va holat." },
  ], { x: 0.6, y: 5.25, w: w1, h: 0.7, fontSize: 13, color: "C7D2D7", valign: "top" });
  T(s, [
    { text: "Oʻzgarishlar jurnali: ", options: { bold: true, color: "FFFFFF" } },
    { text: "14 yozuv: 8 tasdiqlangan, 1 xabar qilingan, 3 kuzatilgan, 2 maʼlumot sifati. Sabab faqat manba aytsa yoziladi." },
  ], { x: 7.85, y: 5.0, w: w2, h: 1.0, fontSize: 13, color: "C7D2D7", valign: "top" });
  T(s, "Shuningdek: 14 hudud boʻyicha 2010–2026 grafiklar. Uch tilda (uz/ru/en). Skrinshotlar 19-dekabr; bu koʻrinish endi ilovaning ikkinchi sahifasi (LegacyApp).", { x: 0.6, y: 6.25, w: 12.1, h: 0.55, fontSize: 11.5, italic: true, color: "A9B8BF", valign: "top" });
  s.addNotes("1:00–1:20. Birinchi versiya: OAVdagi raqamni tanlaysiz, ilova qaysi rasmiy seriyaga mosligini, taʼrifini va manbasini koʻrsatadi. Har bir uzilish jurnalda, holat belgisi bilan. Lekin mentorlar soʻradi: buni kim ishlatadi? Javob: biznes ochmoqchi boʻlgan odam. Shuning uchun yangi funksiya.");
}

// =====================================================================
// 5. New function: the problem for a starter (dark divider with flow)
// =====================================================================
pres.addSection({ title: "2-qism: biznes ochish" });
{
  const s = pres.addSlide({ masterName: "BK_TITLE_DARK", sectionTitle: "2-qism: biznes ochish" });
  pill(s, "yangi", 0.6, 0.55, { w: 3.1, dark: true });
  T(s, "Biznes ochish qancha turadi? Javob tarqoq", { x: 0.6, y: 1.0, w: 12.1, h: 0.8, fontFace: "Arial", fontSize: 32, bold: true, color: "FFFFFF", valign: "top" });
  const pts = [
    ["Manba yoʻq", "Toshkentda biznes turi boʻyicha boshlangʻich xarajat yoki xodimlar soni uchun ochiq manba topilmadi."],
    ["Boʻlaklar alohida", "Kompaniya qidiruvi (orginfo.uz), firmalar xaritasi (2GIS Pro, pullik), kreditlar (TadbirCore), roʻyxatdan oʻtish (my.gov.uz)."],
    ["Bir joyda yoʻq", "Hammasini birlashtirgan vosita qidiruvimizda topilmadi. Davlat 2026-yil mayda “AI maslahatchi” eʼlon qilgan; ishga tushgani nomaʼlum."],
  ];
  pts.forEach(([h, t], i) => {
    const x = 0.6 + i * 4.1;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 2.0, w: 3.85, h: 2.05, fill: { color: "1E3F4B" }, line: { color: "2E5160", width: 0.75 }, objectName: h });
    T(s, h, { x: x + 0.25, y: 2.2, w: 3.35, h: 0.4, fontSize: 17, bold: true, color: BRAND.gold });
    T(s, t, { x: x + 0.25, y: 2.65, w: 3.35, h: 1.35, fontSize: 13, color: "D6DEE2", valign: "top" });
  });
  T(s, "Bizning yondashuv: har bir raqam belgilangan", { x: 0.6, y: 4.4, w: 12, h: 0.4, fontSize: 17, bold: true, color: "FFFFFF" });
  const flow = [
    ["Sizning kiritmangiz", "budjet, yoʻnalish, hudud, maydon, xodimlar"],
    ["Manbali maʼlumot", "SIAT, qarorlar, tariflar, ijara eʼlonlari"],
    ["Ochiq formula", "formula va kiritmalar natija yonida"],
    ["Belgilangan natija", "foydalanuvchi · manbali · hosila · faraz"],
  ];
  flow.forEach(([h, t], i) => {
    const x = 0.6 + i * 3.1, w = 2.7;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 4.95, w, h: 1.35, rectRadius: 0.08, fill: { color: i === 3 ? BRAND.gold : "FFFFFF" }, line: { color: BRAND.gold, width: 1 }, objectName: `flow ${h}` });
    T(s, h, { x: x + 0.2, y: 5.08, w: w - 0.4, h: 0.4, fontSize: 15, bold: true, color: BRAND.ink });
    T(s, t, { x: x + 0.2, y: 5.5, w: w - 0.4, h: 0.75, fontSize: 12, color: BRAND.ink, valign: "top" });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + w + 0.08, y: 5.47, w: 0.24, h: 0.3, fill: { color: BRAND.gold }, line: { color: BRAND.gold, width: 0 }, objectName: "arrow" });
  });
  T(s, "Manbalar: research/data/tashkent/FORMULAS.md; “Similar tools scan”, 19-dekabr 2026 (~30 daqiqalik qidiruv, toʻliq emas).", { x: 0.6, y: 6.6, w: 12.1, h: 0.35, fontSize: 11, color: "A9B8BF" });
  s.addNotes("1:20–1:45. Toshkentda biznes ochmoqchisiz. Qancha pul kerak? Biznes turi boʻyicha bunday ochiq manba topmadik. Maʼlumot tarqoq: kompaniya qidiruvi bir joyda, firmalar xaritasi pullik, kreditlar boshqa saytda. Bizning yondashuv: siz kiritgan raqam, manbali maʼlumot va ochiq formula. Har bir natija belgilanadi: siz kiritgan, manbali, hosila yoki faraz.");
}

// =====================================================================
// 6. Planner: inputs and result
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_DARK", sectionTitle: "2-qism: biznes ochish" });
  s.addText("Ishlaydi: “IT korxona ochish qancha turadi?”", { placeholder: "title" });
  const iw = 8.0, ih = iw * 1375 / 2416;
  frameImage(s, SHOT("02-planner-inputs.png"), 0.6, 1.45, iw, ih, "Reja parametrlari va budjet tahlili", { frame: "0E0E10", line: "3A5560" });
  const x = 9.0, w = 3.75;
  T(s, "Kiritasiz", { x, y: 1.45, w, h: 0.35, fontSize: 15, bold: true, color: BRAND.gold });
  T(s, [
    { text: "Budjet (USD yoki soʻm)", options: { bullet: true, breakLine: true } },
    { text: "8 ta IT yoʻnalish", options: { bullet: true, breakLine: true } },
    { text: "Muddat 1–24 oy, jamoalar 1–10", options: { bullet: true, breakLine: true } },
    { text: "Ish joyi: masofadan yoki 18 hududdan biri", options: { bullet: true } },
  ], { x, y: 1.85, w, h: 1.55, fontSize: 13, color: "D6DEE2", paraSpaceAfter: 3, valign: "top" });
  T(s, "Olasiz", { x, y: 3.5, w, h: 0.35, fontSize: 15, bold: true, color: BRAND.gold });
  T(s, [
    { text: "Mablagʻ necha oyga yetadi", options: { bullet: true, breakLine: true } },
    { text: "Bir martalik va oylik xarajat", options: { bullet: true, breakLine: true } },
    { text: "Jamoa tarkibi va smeta", options: { bullet: true, breakLine: true } },
    { text: "Hududlar va yoʻnalishlar taqqoslovi", options: { bullet: true } },
  ], { x, y: 3.9, w, h: 1.55, fontSize: 13, color: "D6DEE2", paraSpaceAfter: 3, valign: "top" });
  pill(s, "hosila", 0.6, 6.15, { w: 1.3, dark: true });
  T(s, "Misol: 25 000 $, veb-studiya, 2 kishi, 6 oy, Yakkasaroyda ofis → mablagʻ 7,7 oyga yetadi; bir martalik $3 184, har oy $2 817, 6 oyga $20 087. Daromad va soliqlar hisobga olinmagan.", { x: 2.05, y: 6.08, w: 10.7, h: 0.75, fontSize: 12.5, color: "C7D2D7", valign: "top" });
  s.addNotes("1:45–2:10. Bu ilovada ishlaydi. Budjetni kiritasiz, masalan 25 ming dollar, yoʻnalish veb-studiya, 6 oy, ofis Yakkasaroyda. Ilova darhol aytadi: pul 7,7 oyga yetadi, boshida 3 184 dollar, har oy 2 817 dollar. Bu hosila hisob: daromad va soliqlar hali kiritilmagan.");
}

// =====================================================================
// 7. Planner: districts + estimate
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_DARK", sectionTitle: "2-qism: biznes ochish" });
  s.addText("18 hudud taqqoslanadi, har biri toʻliq smetaga ochiladi", { placeholder: "title" });
  const h = 4.0;
  const w1 = h * 2416 / 1440, w2 = h * 2416 / 1944;
  frameImage(s, SHOT("03-planner-districts.png"), 0.6, 1.4, w1, h, "Hududlar jadvali: ijara, bir martalik, oylik, 6 oyga, qoldiq", { frame: "0E0E10", line: "3A5560" });
  frameImage(s, SHOT("04-planner-estimate.png"), 0.6 + w1 + 0.35, 1.4, w2, h, "Smeta: jamoa, boshlangʻich va oylik xarajatlar, manbalar", { frame: "0E0E10", line: "3A5560" });
  T(s, [
    { text: "25 000 $ bilan, 6 oyga: ", options: { bold: true, color: "FFFFFF" } },
    { text: "masofadan $16 351, Olmaliqda ofis bilan $17 719, Mirobodda $20 343 (hosila). Ijara narxlari ilovada taxminiy." },
  ], { x: 0.6, y: 5.6, w: w1, h: 0.85, fontSize: 12.5, color: "C7D2D7", valign: "top" });
  T(s, [
    { text: "Smeta: ", options: { bold: true, color: "FFFFFF" } },
    { text: "texnika, mebel, depozit, ish haqi, xizmatlar, ijara, kommunal. Pastda manbalar va hisob usuli." },
  ], { x: 0.6 + w1 + 0.35, y: 5.6, w: w2, h: 0.85, fontSize: 12.5, color: "C7D2D7", valign: "top" });
  s.addNotes("2:10–2:30. Ilova bir vaqtda 18 hududni taqqoslaydi: masofadan ishlash eng arzon, Mirobodda ofis eng qimmat. Har bir qatorni bossangiz, toʻliq smeta chiqadi: texnika, depozit, ish haqi, ijara. Pastda har bir raqamning manbasi yozilgan.");
}

// =====================================================================
// 8. Planner: what each number rests on (honest labels)
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "2-qism: biznes ochish" });
  s.addText("Ilovadagi har bir kiritma nimaga tayanadi", { placeholder: "title" });
  const rows = [
    ["tasdiqlangan", "Ish haqi asosi: 15 298 100 soʻm/oy", "SIAT 506, axborot va aloqa, 2025-yil yanvar–dekabr, milliy. Kichik biznes kirmaydi."],
    ["tekshirilmagan", "USD kursi: 12 168,34 soʻm", "Ilovada Markaziy bank, 18.12.2026 deb koʻrsatilgan; biz hali solishtirmadik."],
    ["faraz", "Hudud boʻyicha ofis ijarasi ($/m²)", "Kodda manba yoʻq. Solishtirish uchun HATA eʼlonlari: Yakkasaroy medianasi 20,84 $/m² (14 eʼlon, kuzatilgan); ilovada 22."],
    ["faraz", "Lavozim koeffitsiyentlari (×0,7…×1,6)", "Ilovaning oʻz taxmini; manba yoʻq."],
    ["faraz", "8 m²/kishi, texnika, internet, buxgalteriya", "Rejalashtirish uchun taxmin; ilovada “taxminiy” deb yozilgan."],
  ];
  rows.forEach(([k, h, t], i) => {
    const y = 1.45 + i * 0.93;
    s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y, w: 12.15, h: 0.8, fill: { color: "FFFFFF" }, line: { color: "D9CFBE", width: 0.75 }, objectName: h });
    pill(s, k, 0.82, y + 0.25, { w: 2.0 });
    T(s, h, { x: 3.05, y: y + 0.1, w: 3.9, h: 0.6, fontSize: 14, bold: true, color: BRAND.ink, valign: "middle" });
    T(s, t, { x: 7.05, y: y + 0.08, w: 5.55, h: 0.66, fontSize: 12, color: BRAND.ink, valign: "middle" });
  });
  T(s, [
    { text: "Hisoblanmaydi: ", options: { bold: true } },
    { text: "daromad, soliqlar, imtiyozlar, marketing. Keyingi qadam: faraz qatorlarni tadqiqotdagi manbali maʼlumot bilan almashtirish (keyingi slayd)." },
  ], { x: 0.6, y: 6.15, w: 12.1, h: 0.65, fontSize: 13, color: BRAND.ink, valign: "top" });
  s.addNotes("2:30–2:50. Halol boʻlamiz: ilovadagi raqamlar har xil darajada. Ish haqi asosi rasmiy SIAT seriyasiga teng, biz tekshirdik. Kurs ilovada Markaziy bankdan deb yozilgan. Ofis ijarasi va lavozim koeffitsiyentlari hozircha faraz. Shuning uchun keyingi qadam: ularni tadqiqotdagi manbali maʼlumot bilan almashtirish.");
}

// =====================================================================
// 9. Research data layer
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "2-qism: biznes ochish" });
  s.addText("Toshkent uchun manbali maʼlumot yigʻildi", { placeholder: "title" });
  const cards = [
    ["3 222,3 ming", "Toshkent aholisi, 1-yan 2026, 12 tuman boʻyicha", "SIAT 246", "tasdiqlangan"],
    ["12 300 801 soʻm", "oʻrtacha ish haqi, Toshkent, yan–sen 2026 (kichik biznessiz)", "SIAT 522", "tasdiqlangan"],
    ["21 boʻlim", "korxonalar faoliyat turi boʻyicha: faol, nofaol, tugatilgan (milliy)", "SIAT 697, 3374, 3375", "tasdiqlangan"],
    ["18,75 $/m²", "ijara eʼlonlari medianasi, 57 eʼlon, 19-dek 2026", "HATA namunasi", "kuzatilgan"],
    ["1 100 soʻm", "elektr, kVt·soat; gaz 2 000 soʻm/m³ (QQS bilan), yuridik shaxslar", "VM 243-son qarori, buxgalter.uz", "xabar"],
    ["48 000 × koeff.", "davlat minimal ijarasi, soʻm/m² oyiga, 5 zona", "Toshkent shahar Kengashi, buxgalter.uz", "xabar"],
    ["440 000 soʻm", "YaTT roʻyxatdan oʻtish boji (1 × BHM)", "Adliya vazirligi xizmatlar roʻyxati", "tasdiqlangan"],
    ["82 ta", "davlat chorasi: farmon, qaror, qonun; har biri havola va holat bilan", "lex.uz va boshqalar", "hosila"],
  ];
  const cw = (12.15 - 3 * 0.25) / 4, ch = 2.45;
  cards.forEach(([v, l, src, st], i) => {
    const x = 0.6 + (i % 4) * (cw + 0.25), y = 1.4 + Math.floor(i / 4) * (ch + 0.25);
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: cw, h: ch, fill: { color: "FFFFFF" }, line: { color: "D9CFBE", width: 0.75 }, objectName: l.slice(0, 30) });
    T(s, v, { x: x + 0.2, y: y + 0.2, w: cw - 0.4, h: 0.5, fontFace: "Arial", fontSize: 21, bold: true, color: BRAND.goldDeep });
    T(s, l, { x: x + 0.2, y: y + 0.75, w: cw - 0.4, h: 0.8, fontSize: 12.5, color: BRAND.ink, valign: "top" });
    T(s, src, { x: x + 0.2, y: y + 1.55, w: cw - 0.4, h: 0.35, fontSize: 10.5, color: BRAND.grey, valign: "top" });
    if (st === "hosila") T(s, "aralash holat", { x: x + 0.2, y: y + 1.97, w: cw - 0.4, h: 0.3, fontSize: 11, bold: true, color: BRAND.grey, valign: "middle" });
    else pill(s, st, x + 0.2, y + 1.97);
  });
  T(s, "Fayllar: research/data/tashkent/ (15 ta SIAT jadvali, 55 ta qoʻlda tekshirilgan fakt, 82 ta chora). check_research.py har bir qatorda holat va https manba borligini tekshiradi.", { x: 0.6, y: 6.55, w: 12.1, h: 0.4, fontSize: 11, color: BRAND.grey });
  s.addNotes("2:50–3:10. Tadqiqotda Toshkent uchun manbali maʼlumot yigʻdik: tumanlar aholisi, ish haqi, faoliyat turi boʻyicha korxonalar, ijara eʼlonlari, kommunal tariflar, minimal ijara, roʻyxatdan oʻtish boji va 82 ta davlat chorasi. Har birining manbasi va holati bor.");
}

// =====================================================================
// 10. Formulas
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "2-qism: biznes ochish" });
  s.addText("Ochiq formulalar: natija yonida formula va manba", { placeholder: "title" });
  const rows = [
    ["Boshlangʻich budjet", "roʻyxat + ijara × depozit oylari + taʼmir + jihoz + tovar + oylik doimiy × zaxira oylari", "roʻyxat 1 × BHM (tasdiqlangan); qolgani foydalanuvchi"],
    ["Xodimlar soni", "⌈bir vaqtdagi kishi × haftalik ish soati ÷ (40 × (1 − 21/365))⌉", "40 soat/hafta, 21 kun taʼtil: Mehnat kodeksi (xabar qilingan)"],
    ["Kommunal sarf", "kVt·soat × 1 100 + gaz m³ × 2 000 + suv m³ × (3 000 + 2 200) × 1,12 + chiqindi m³ × 89 977,57 × 1,12", "tariflar (xabar qilingan); kVt va m³ jihoz pasportidan"],
    ["Foiz kompensatsiyasi", "min(max(stavka − (asosiy stavka + 4 pp), 0), 10 pp)", "PQ-322 (lex.uz, tasdiqlangan); asosiy stavka 14% (xabar qilingan)"],
    ["Zararsizlik nuqtasi", "oylik doimiy xarajat ÷ (yalpi marja − soliq ulushi)", "aylanma soligʻi 4% yoki 1% (DP-100, PQ-247)"],
  ];
  T(s, [{ text: "Natija" }], { x: 0.8, y: 1.35, w: 2.4, h: 0.3, fontSize: 11, bold: true, color: BRAND.grey });
  T(s, "Formula", { x: 3.3, y: 1.35, w: 5.4, h: 0.3, fontSize: 11, bold: true, color: BRAND.grey });
  T(s, "Manbali kiritmalar", { x: 8.9, y: 1.35, w: 3.7, h: 0.3, fontSize: 11, bold: true, color: BRAND.grey });
  rows.forEach(([n_, f, src], i) => {
    const y = 1.7 + i * 0.88;
    s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y, w: 12.15, h: 0.78, fill: { color: "FFFFFF" }, line: { color: "D9CFBE", width: 0.75 }, objectName: n_ });
    T(s, n_, { x: 0.8, y, w: 2.4, h: 0.78, fontSize: 14, bold: true, color: BRAND.ink, valign: "middle" });
    T(s, f, { x: 3.3, y, w: 5.45, h: 0.78, fontFace: "Courier New", fontSize: 11, color: BRAND.ink, valign: "middle" });
    T(s, src, { x: 8.9, y, w: 3.7, h: 0.78, fontSize: 11.5, color: BRAND.grey, valign: "middle" });
  });
  pill(s, "hosila", 0.6, 6.22, { w: 1.3 });
  T(s, "Har bir natija “hosila” deb belgilanadi. Kiritma boʻsh boʻlsa, natija “nomaʼlum” chiqadi, nol emas. Kod: formulas.py (Python, standart kutubxona).", { x: 2.05, y: 6.15, w: 10.7, h: 0.6, fontSize: 13, color: BRAND.ink, valign: "top" });
  s.addNotes("3:10–3:30. Raqamni ixtiro qilmaymiz: hammasi ochiq formula. Boshlangʻich budjet, xodimlar soni Mehnat kodeksidagi 40 soatlik hafta va 21 kunlik taʼtildan, kommunal sarf rasmiy tariflardan, kredit foizi kompensatsiyasi PQ-322 qaroridan. Natija doim hosila deb belgilanadi.");
}

// =====================================================================
// 11. Sample cafe report
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "2-qism: biznes ochish" });
  s.addText("Namuna hisobot: Yakkasaroyda kichik kafe", { placeholder: "title" });
  pill(s, "namuna", 0.6, 1.3, { w: 4.6 });
  const iw = 6.6, ih = iw * 1500 / 2740;
  frameImage(s, SHOT("07-sample-cafe-report.png"), 0.6, 1.8, iw, ih, "report.py chiqishi: kafe namunasi", { frame: "06141C", line: "06141C" });
  T(s, "Kiritmalar misol (80 m², kuniga 12 soat, oyiga 90 mln soʻm savdo), real biznes haqida maʼlumot emas. Har bir qator belgilangan: [user], [cited], [derived], [ASSUMPTION].", { x: 0.6, y: 1.95 + ih, w: iw, h: 0.75, fontSize: 11.5, italic: true, color: BRAND.grey, valign: "top" });
  const x = 7.6, w = 5.15;
  const stats = [
    ["75 415 647 soʻm", "oylik doimiy xarajat"],
    ["567 033 181 soʻm", "boshlangʻich budjet"],
    ["134 670 798 soʻm", "zararsizlik uchun oylik savdo; 90 mln da kafe zarar koʻradi"],
  ];
  stats.forEach(([v, l], i) => {
    const y = 1.3 + i * 0.82;
    T(s, v, { x, y, w, h: 0.42, fontFace: "Arial", fontSize: 20, bold: true, color: BRAND.goldDeep });
    T(s, l, { x, y: y + 0.4, w, h: 0.35, fontSize: 12, color: BRAND.ink });
  });
  pill(s, "hosila", x, 3.82, { w: 1.3 });
  T(s, "39 ta mos davlat chorasi topildi, masalan:", { x, y: 4.25, w, h: 0.35, fontSize: 13.5, bold: true, color: BRAND.ink });
  const ms = [
    "DP-100: aylanma soligʻi chegarasi 12 000 × BHM, ixtiyoriy 6% QQS",
    "PF-175: kredit va lizingga 75% gacha kafolat",
    "PF-95: yangi biznesga dastlabki 6 oy soliq hisoboti bepul",
  ];
  ms.forEach((t, i) => {
    const y = 4.7 + i * 0.62;
    pill(s, "tasdiqlangan", x, y + 0.04, { w: 1.85 });
    T(s, t, { x: x + 2.0, y, w: w - 2.0, h: 0.55, fontSize: 11.5, color: BRAND.ink, valign: "middle" });
  });
  s.addNotes("3:30–3:55. Formulalar ishlashini namunada koʻrsatamiz. Yakkasaroyda kichik kafe: kiritmalar misol. Natija: oylik doimiy xarajat 75 mln soʻm, boshlangʻich budjet 567 mln, zararsizlik uchun oyiga 135 mln savdo kerak, 90 mln da kafe zarar koʻradi va hisobot buni ochiq aytadi. Yana 39 ta mos davlat chorasi, masalan DP-100 va PF-175. Bu hozircha buyruq qatorida; ilovaga qoʻshish keyingi qadam.");
}

// =====================================================================
// 12. Proven / unproven
// =====================================================================
pres.addSection({ title: "Xulosa" });
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Xulosa" });
  s.addText("Nima isbotlangan, nima hali isbotlanmagan", { placeholder: "title" });
  const colW = 5.9;
  const left = [
    ["tasdiqlangan", "Rasmiy bosh raqam 2026-yil fevralda izohsiz fermerlarni qoʻshgan (BK-013)."],
    ["tasdiqlangan", "Ilovadagi ish haqi asosi SIAT 506 ga teng (15 298 086 → 15 298 100)."],
    ["tasdiqlangan", "PQ-322: kredit foizi asosiy stavka + 4 pp dan yuqori qismi, 10 pp gacha qoplanadi (lex.uz)."],
    ["hosila", "Tekshiruvlar oʻtadi: hududlar = respublika, roʻyxatdagi = faol + nofaol, sektorlar = respublika."],
  ];
  const right = [
    "Bu vosita foydalanuvchilarga kerakligi: hali suhbat yoki soʻrov yoʻq.",
    "Hisob natijasi haqiqiy xarajatga yaqinligi: real biznes bilan solishtirilmagan.",
    "Ilovadagi hudud ijaralari va lavozim koeffitsiyentlari: hozircha faraz.",
    "Raqobatchilar soni tuman boʻyicha, biznes turi boʻyicha boshlangʻich xarajat: manba topilmagan.",
  ];
  const drawCol = (x, title, list, isLeft) => {
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.4, w: colW, h: 5.35, fill: { color: "FFFFFF" }, line: { color: "D9CFBE", width: 0.75 }, objectName: title });
    T(s, title, { x: x + 0.3, y: 1.6, w: colW - 0.6, h: 0.4, fontSize: 18, bold: true, color: BRAND.ink });
    list.forEach((it, i) => {
      const y = 2.2 + i * 1.1;
      pill(s, isLeft ? it[0] : "isbotlanmagan", x + 0.3, y + 0.02, { w: 1.85 });
      T(s, isLeft ? it[1] : it, { x: x + 2.3, y, w: colW - 2.55, h: 0.95, fontSize: 13, color: BRAND.ink, valign: "top" });
    });
  };
  drawCol(0.6, "Dalil bor", left, true);
  drawCol(6.85, "Hali isbotlanmagan", right, false);
  s.addNotes("3:55–4:15. Dalil bor: bosh raqamning izohsiz oʻzgargani, ilovadagi ish haqi asosi va PQ-322 qoidasi. Hali isbotlanmagan: foydalanuvchiga kerakligi, hisob haqiqiy xarajatga qanchalik yaqinligi, ilovadagi ijara faraz ekani. Buni ochiq aytamiz.");
}

// =====================================================================
// 13. Next steps
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_TITLE_DARK", sectionTitle: "Xulosa" });
  s.addImage({ path: path.join(__dirname, "assets/bk-mark-reversed.png"), x: 0.6, y: 0.55, w: 0.8, h: 0.8, altText: "Biznes Kompas belgisi" });
  T(s, "Keyingi qadamlar", { x: 1.6, y: 0.6, w: 8, h: 0.7, fontFace: "Arial", fontSize: 30, bold: true, color: "FFFFFF", valign: "middle" });
  const steps = [
    ["Faraz oʻrniga manba", "Ilovadagi ijarani HATA eʼlonlari, kommunalni rasmiy tariflar bilan almashtirish; soliqlarni qoʻshish."],
    ["Boshqa biznes turlari", "Kafe va savdo hisobotini ilovaga qoʻshish: formulalar va 82 ta chora tayyor."],
    ["Odamlarda sinash", "Toshkentda biznes ochgan 3–5 kishi bilan: hisob real xarajatga mosmi?"],
    ["Sabablarni tasdiqlash", "Statistika agentligidan BK-004, BK-006, BK-011 sababini soʻrash (registr@stat.uz)."],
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
    { text: "Toshkentda biznes ochgan yoki ochmoqchi boʻlgan odamlar va korxonalar statistikasidan foydalanadigan tahlilchilar bilan tanishuv." },
  ], { x: 0.6, y: 5.4, w: 12.1, h: 0.8, fontSize: 17, color: "FFFFFF", valign: "top" });
  T(s, "Raqamlar: SIAT ochiq maʼlumotlari (siat.stat.uz), CC BY 4.0, surat 19-dekabr 2026, va research/data/tashkent/ dagi manbalar. Kompaniya qidiruvi yoʻq.", { x: 0.6, y: 6.6, w: 12.1, h: 0.35, fontSize: 12, color: "A9B8BF" });
  s.addNotes("4:15–4:40. Keyingi qadamlar: ilovadagi faraz raqamlarni manbali maʼlumot bilan almashtirish, kafe va savdo hisobotini ilovaga qoʻshish, Toshkentda biznes ochgan odamlarda sinash, va Statistika agentligidan sabablarni soʻrash. Bizga shunday odamlar bilan tanishuv kerak. Rahmat.");
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  if (SKILL_THEME) {
    const { applyTheme } = require(SKILL_THEME);
    await applyTheme(OUT, THEME);
  }
  console.log("wrote", OUT);
})();
