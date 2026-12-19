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
  dark: "0E0E10", ink: "0E0E10", paper: "F4F1EA", paper2: "FBF9F4", gold: "C9A86A",
  goldDeep: "8C6A43", slate: "9A9388", red: "C8553D", green: "5E7F5F", blue: "3E7391", grey: "5B6770",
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
    { text: { text: FOOT, options: { x: 0.6, y: 7.05, w: 10.5, h: 0.3, fontSize: 10, color: "A8A298", margin: 0 } } },
  ],
  slideNumber: { x: 12.3, y: 7.05, w: 0.45, h: 0.3, fontSize: 10, color: "A8A298", align: "right" },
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
STATUS.muammo = { label: "MUAMMO", color: BRAND.gold };

STATUS.nomalum = { label: "NOMAʼLUM", color: BRAND.grey };
STATUS.ishlaydi = { label: "SAYTDA ISHLAYDI", color: BRAND.green };

// =====================================================================
// 1. Title
// =====================================================================
pres.addSection({ title: "Kirish" });
{
  const s = pres.addSlide({ masterName: "BK_TITLE_DARK", sectionTitle: "Kirish" });
  s.addImage({ path: path.join(__dirname, "assets/bk-lockup-reversed.png"), x: 0.6, y: 0.55, w: 3.2, h: 3.2 * 64 / 337, altText: "Biznes Kompas logotipi" });
  T(s, "Biznesingizni yozing, toʻliq hisobot oling", { x: 0.6, y: 1.7, w: 5.7, h: 2.2, fontFace: "Arial", fontSize: 38, bold: true, color: "FFFFFF", valign: "top" });
  T(s, [
    { text: "Toshkentda biznes ochmoqchimisiz? Xarajat, xodimlar, ijara, kommunal, soliq va davlat choralari bitta hisobotda.", options: { breakLine: true } },
    { text: "Har bir raqam manbasi va belgisi bilan: manbali, hosila yoki faraz." },
  ], { x: 0.6, y: 3.3, w: 5.5, h: 1.8, fontSize: 17, color: "E4DFD4", valign: "top", paraSpaceAfter: 8 });
  T(s, [
    { text: "20-dekabr 2026 · Toshkent", options: { breakLine: true } },
    { text: "Maʼlumot: SIAT ochiq portali (siat.stat.uz), CC BY 4.0 va tadqiqotdagi manbalar" },
  ], { x: 0.6, y: 6.2, w: 6.0, h: 0.7, fontSize: 13, color: "A8A298" });
  frameImage(s, SHOT("01-report-search.png"), 6.6, 1.55, 6.2, 3.4875, "Sayt: Biznesingizni yozing. Toʻliq hisobot oling", { frame: BRAND.dark, line: "3A3A3F" });
  T(s, "Ishlayotgan sayt (React + Django API). Skrinshot 19-dekabr 2026.", { x: 6.6, y: 5.2, w: 6.2, h: 0.35, fontSize: 12, italic: true, color: "A8A298" });
  s.addNotes("0:00–0:20. Salom, biz Biznes Kompas. Gʻoya oddiy: saytga qanday biznes ochmoqchi ekaningizni yozasiz va toʻliq hisobot olasiz: tuman, raqobat, ijara, xodimlar, budjet, soliq, roʻyxatdan oʻtish va davlat yordami. Har bir raqamning manbasi koʻrsatiladi.");
}

// =====================================================================
// 5. New function: the problem for a starter (dark divider with flow)
// =====================================================================
pres.addSection({ title: "Vosita" });
{
  const s = pres.addSlide({ masterName: "BK_TITLE_DARK", sectionTitle: "Vosita" });
  pill(s, "muammo", 0.6, 0.55, { w: 1.5, dark: true });
  T(s, "Biznes ochish qancha turadi? Javob tarqoq", { x: 0.6, y: 1.0, w: 12.1, h: 0.8, fontFace: "Arial", fontSize: 32, bold: true, color: "FFFFFF", valign: "top" });
  const pts = [
    ["Manba yoʻq", "Toshkentda biznes turi boʻyicha boshlangʻich xarajat yoki xodimlar soni uchun ochiq manba topilmadi."],
    ["Boʻlaklar alohida", "Kompaniya qidiruvi (orginfo.uz), firmalar xaritasi (2GIS Pro, pullik), kreditlar (TadbirCore), roʻyxatdan oʻtish (my.gov.uz)."],
    ["Bir joyda yoʻq", "Hammasini birlashtirgan vosita qidiruvimizda topilmadi. Davlat 2026-yil mayda “AI maslahatchi” eʼlon qilgan; ishga tushgani nomaʼlum."],
  ];
  pts.forEach(([h, t], i) => {
    const x = 0.6 + i * 4.1;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 2.0, w: 3.85, h: 2.05, fill: { color: "1A1A1D" }, line: { color: "2C2C30", width: 0.75 }, objectName: h });
    T(s, h, { x: x + 0.25, y: 2.2, w: 3.35, h: 0.4, fontSize: 17, bold: true, color: BRAND.gold });
    T(s, t, { x: x + 0.25, y: 2.65, w: 3.35, h: 1.35, fontSize: 13, color: "E4DFD4", valign: "top" });
  });
  T(s, "Bizning yondashuv: har bir raqam belgilangan", { x: 0.6, y: 4.4, w: 12, h: 0.4, fontSize: 17, bold: true, color: "FFFFFF" });
  const flow = [
    ["Sizning kiritmangiz", "biznes turi va tuman; xohlasangiz savdo, maydon, xodimlar"],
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
  T(s, "Manbalar: research/data/tashkent/FORMULAS.md; “Similar tools scan”, 19-dekabr 2026 (~30 daqiqalik qidiruv, toʻliq emas).", { x: 0.6, y: 6.6, w: 12.1, h: 0.35, fontSize: 11, color: "A8A298" });
  s.addNotes("0:20–0:50. Toshkentda kafe ochmoqchisiz. Qancha pul kerak? Biznes turi boʻyicha bunday ochiq manba topmadik. Maʼlumot tarqoq: kompaniya qidiruvi bir joyda, firmalar xaritasi pullik, kreditlar boshqa saytda. Bizning yondashuv: siz kiritgan raqam, manbali maʼlumot va ochiq formula. Har bir natija belgilanadi: siz kiritgan, manbali, hosila yoki faraz.");
}

// =====================================================================
// R1. Report: type an idea
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_DARK", sectionTitle: "Vosita" });
  s.addText("Yozing: “Chilonzorda kafe”. Hisobot darhol chiqadi", { placeholder: "title" });
  const iw = 8.4, ih = iw * 839 / 2376;
  frameImage(s, SHOT("02-report-header.png"), 0.6, 1.45, iw, ih, "Hisobot sarlavhasi: Kafe yoki qahvaxona, Chilonzor", { frame: "0E0E10", line: "3A3A3F" });
  const x = 9.35, w = 3.4;
  pill(s, "ishlaydi", x, 1.45, { w: 2.2, dark: true });
  T(s, "Raqam kiritmasdan oldin:", { x, y: 1.9, w, h: 0.35, fontSize: 14, bold: true, color: "FFFFFF" });
  T(s, [
    { text: "Oylik xarajat 47,4 mln soʻm, faqat maʼlum qismlar", options: { bullet: true, breakLine: true } },
    { text: "Zararsizlik nuqtasi: nomaʼlum, marja kiritilmagan", options: { bullet: true, breakLine: true } },
    { text: "40 ta mos davlat chorasi", options: { bullet: true, breakLine: true } },
    { text: "12 ta qiymat nomaʼlum: taxmin qilinmaydi, boʻsh qoladi", options: { bullet: true } },
  ], { x, y: 2.3, w, h: 2.4, fontSize: 12.5, color: "E4DFD4", paraSpaceAfter: 4, valign: "top" });
  T(s, "Hisobotning 12 boʻlimi", { x: 0.6, y: 4.65, w: 8, h: 0.35, fontSize: 14, bold: true, color: BRAND.gold });
  const secs = ["Tuman profili", "Raqobatchilar va firmalar", "Ijara", "Kommunal xizmatlar", "Xodimlar va ish haqi", "Boshlangʻich budjet va zaxira", "Soliq va tashkiliy shakl", "Roʻyxatdan oʻtish va yigʻimlar", "Litsenziya va qoidalar", "Mos davlat yordami", "Keyingi qadamlar", "Maʼlumot ogohlantirishlari"];
  secs.forEach((t, i) => {
    const col = Math.floor(i / 4), row = i % 4;
    T(s, [{ text: String(i + 1).padStart(2, "0") + "  ", options: { color: BRAND.gold, bold: true } }, { text: t }], { x: 0.6 + col * 4.1, y: 5.1 + row * 0.38, w: 3.9, h: 0.34, fontSize: 13, color: "FFFFFF", valign: "middle" });
  });
  s.addNotes("0:50–1:20. Saytga kiramiz va yozamiz: Chilonzorda kafe. Sayt biznes turini va tumanni tushunadi va 12 boʻlimli hisobot beradi: tuman, raqobat, ijara, kommunal, xodimlar, budjet, soliq, roʻyxatdan oʻtish, litsenziya, davlat yordami. Siz hali raqam kiritmagan boʻlsangiz, nomaʼlum narsa boʻsh qoladi: biz taxmin qilmaymiz.");
}

// =====================================================================
// R2. Report: district + rivals
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_DARK", sectionTitle: "Vosita" });
  s.addText("Har bir qatorda manba: SIAT seriyasi yoki hujjat", { placeholder: "title" });
  const h = 5.25, w1 = h * 1672 / 2158, w2 = h * 1672 / 1910;
  frameImage(s, SHOT("03-report-district.png"), 0.6, 1.4, w1, h, "01 Tuman profili: Chilonzor", { frame: "0E0E10", line: "3A3A3F" });
  frameImage(s, SHOT("04-report-rivals.png"), 0.6 + w1 + 0.3, 1.4, w2, h, "02 Raqobatchilar va firmalar", { frame: "0E0E10", line: "3A3A3F" });
  const x = 0.6 + w1 + w2 + 0.65, w = 12.75 - x;
  T(s, "Chilonzor, 2026:", { x, y: 1.45, w, h: 0.35, fontSize: 14, bold: true, color: BRAND.gold });
  T(s, [
    { text: "263 700 aholi (SIAT 246)", options: { bullet: true, breakLine: true } },
    { text: "oʻrtacha ish haqi 10 676 878 soʻm, yan–sen (SIAT 522)", options: { bullet: true, breakLine: true } },
    { text: "11 043 faol firma (SIAT 2044)", options: { bullet: true } },
  ], { x, y: 1.85, w, h: 1.7, fontSize: 12.5, color: "E4DFD4", paraSpaceAfter: 4, valign: "top" });
  pill(s, "nomalum", x, 3.75, { w: 1.6, dark: true });
  T(s, "Tumanda nechta kafe bor? Rasmiy manba yoʻq: SIAT faoliyat turi boʻyicha faqat milliy raqam beradi. Hisobot buni “nomaʼlum” deydi.", { x, y: 4.15, w, h: 1.6, fontSize: 12.5, color: "E4DFD4", valign: "top" });
  T(s, "Belgilar: CITED manbadan, DERIVED hisoblangan, ASSUMPTION boshlangʻich qiymat, USER siz kiritgan, UNKNOWN boʻsh.", { x, y: 5.75, w, h: 0.9, fontSize: 11, italic: true, color: "A8A298", valign: "top" });
  s.addNotes("1:20–1:45. Har bir qatorda manba bor. Chilonzor: 263 700 aholi, oʻrtacha ish haqi, 11 043 faol firma, hammasi SIAT seriyalaridan. Tumanda nechta kafe borligi esa rasmiy manbada yoʻq, shuning uchun hisobot “nomaʼlum” deydi va xaritada sanashni maslahat beradi.");
}

// =====================================================================
// R3. Report: your numbers
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_DARK", sectionTitle: "Vosita" });
  s.addText("Oʻz raqamlaringizni kiriting, hisobot qayta hisoblanadi", { placeholder: "title" });
  const ph = 5.25, pw = ph * 672 / 956;
  frameImage(s, SHOT("05-report-your-numbers.png"), 0.6, 1.4, pw, ph, "Sizning raqamlaringiz paneli", { frame: "0E0E10", line: "3A3A3F" });
  const x = 0.6 + pw + 0.4, w = 12.75 - x;
  const ih = w * 839 / 2376;
  frameImage(s, SHOT("06-report-header-filled.png"), x, 1.4, w, ih, "Raqamlar kiritilgandan keyingi hisobot sarlavhasi", { frame: "0E0E10", line: "3A3A3F" });
  const y0 = 1.6 + ih;
  const stats = [["49,8 mln soʻm", "oylik xarajat"], ["472,8 mln soʻm", "boshlangʻich budjet"], ["89 mln soʻm", "zararsizlik uchun oylik savdo"]];
  stats.forEach(([v, l], i) => {
    const cx = x + i * (w / 3);
    T(s, v, { x: cx, y: y0 + 0.1, w: w / 3 - 0.2, h: 0.45, fontFace: "Arial", fontSize: 20, bold: true, color: BRAND.gold });
    T(s, l, { x: cx, y: y0 + 0.55, w: w / 3 - 0.2, h: 0.35, fontSize: 12, color: "E4DFD4" });
  });
  pill(s, "hosila", x, y0 + 1.15, { w: 1.3, dark: true });
  T(s, "Misol kiritmalar: oyiga 90 mln soʻm savdo, 60% marja, taʼmir 150 mln, jihoz 120 mln, tovar 30 mln, 3 oy zaxira, kommunal isteʼmol. Real biznes haqida maʼlumot emas.", { x: x + 1.45, y: y0 + 1.08, w: w - 1.45, h: 0.95, fontSize: 12, color: "CFC9BD", valign: "top" });
  s.addNotes("1:45–2:10. Oʻz raqamlaringizni kiritasiz: oylik savdo, marja, taʼmir, jihozlar. Hisobot darhol qayta hisoblanadi. Bu misolda boshlangʻich budjet 472,8 mln soʻm, zararsizlik uchun oyiga 89 mln soʻm savdo kerak. Kiritmalar misol, natija hosila.");
}

// =====================================================================
// R4. Report: budget + support measures
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_DARK", sectionTitle: "Vosita" });
  s.addText("Budjet qatorma-qator, mos davlat yordami havolasi bilan", { placeholder: "title" });
  const h = 5.25, w1 = h * 1672 / 2521, w2 = h * 1672 / 2227;
  frameImage(s, SHOT("07-report-budget.png"), 0.6, 1.4, w1, h, "06 Boshlangʻich budjet va zaxira", { frame: "0E0E10", line: "3A3A3F" });
  frameImage(s, SHOT("08-report-support.png"), 0.6 + w1 + 0.3, 1.4, w2, h, "10 Mos davlat yordami", { frame: "0E0E10", line: "3A3A3F" });
  const x = 0.6 + w1 + w2 + 0.65, w = 12.75 - x;
  T(s, "Budjet", { x, y: 1.45, w, h: 0.35, fontSize: 14, bold: true, color: BRAND.gold });
  T(s, "Roʻyxatdan oʻtish 440 000 soʻm (1 × BHM), depozit, taʼmir, jihoz, tovar, zaxira. Har qator USER yoki DERIVED.", { x, y: 1.85, w, h: 1.3, fontSize: 12.5, color: "E4DFD4", valign: "top" });
  T(s, "Davlat yordami", { x, y: 3.3, w, h: 0.35, fontSize: 14, bold: true, color: BRAND.gold });
  T(s, "Kafe uchun Toshkentda 40 ta chora, 25 tasi lex.uz da tasdiqlangan: masalan DP-100 boʻyicha ixtiyoriy 6% QQS. Loyihalar DRAFT deb belgilanadi. Qishloq sxemalari chiqarib tashlangan.", { x, y: 3.7, w, h: 2.2, fontSize: 12.5, color: "E4DFD4", valign: "top" });
  T(s, "Choralarni biznes turiga moslash bizning baholashimiz, manba emas.", { x, y: 5.95, w, h: 0.7, fontSize: 11, italic: true, color: "A8A298", valign: "top" });
  s.addNotes("2:10–2:35. Budjet qatorma-qator: roʻyxatdan oʻtish boji, depozit, taʼmir, jihozlar, zaxira. Har bir qatorda siz kiritganmi yoki hisoblanganmi yozilgan. Davlat yordami boʻlimida kafe uchun 40 ta chora, 25 tasi lex.uz da tasdiqlangan, har biri havola bilan.");
}

// =====================================================================
// R5. Report: what is missing
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Vosita" });
  s.addText("Nima yoʻq: hisobotning oʻzi aytadi", { placeholder: "title" });
  const h = 5.25, w1 = h * 1672 / 1624;
  frameImage(s, SHOT("09-report-warnings.png"), 0.6, 1.4, w1, h, "12 Maʼlumot ogohlantirishlari", { frame: "0E0E10", line: "0E0E10" });
  const x = 0.6 + w1 + 0.45, w = 12.75 - x;
  const gaps = [
    ["nomalum", "Tuman boʻyicha raqobatchilar soni: rasmiy manba yoʻq."],
    ["nomalum", "Baʼzi kiritmalar (taʼmir, jihoz, savdo, kommunal isteʼmol) siz kiritmaguncha boʻsh."],
    ["kuzatilgan", "Ijara: HATA eʼlonlari, soʻralgan narx. Medianasi faqat 5 tumanda, qolganida Toshkent medianasi."],
    ["tekshirilmagan", "USD kursi 12 168,34 (CBU, 18.12.2026) cbu.uz bilan qayta solishtirilmagan."],
    ["faraz", "Hisobot oʻzbek, rus va ingliz tilida, lekin baʼzi qiymat va manba matnlari hali inglizcha: hisobot ularni “manba matni inglizcha” deb belgilaydi."],
  ];
  gaps.forEach(([k, t], i) => {
    const y = 1.45 + i * 0.98;
    if (k === "faraz") { s.addText("TIL", { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, x, y: y + 0.03, w: 1.75, h: 0.3, fill: { color: "FFFFFF" }, line: { color: BRAND.red, width: 1.25 }, color: BRAND.red, fontSize: 10, bold: true, align: "center", valign: "middle", margin: 0, charSpacing: 1, objectName: "status TIL" }); }
    else pill(s, k, x, y + 0.03, { w: 1.75 });
    T(s, t, { x: x + 1.9, y, w: w - 1.9, h: 0.9, fontSize: 12.5, color: BRAND.ink, valign: "top" });
  });
  s.addNotes("2:35–2:50. Nima yoʻqligini hisobotning oʻzi aytadi: tuman boʻyicha raqobatchilar soni manbasi yoʻq, baʼzi kiritmalar siz kiritmaguncha boʻsh, ijara soʻralgan narxlardan. Hisobot uch tilda, lekin baʼzi qiymat va manba matnlari hali inglizcha, va hisobot buni belgilaydi.");
}

// =====================================================================
// R6. Rent average + save / copy link on mobile
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_DARK", sectionTitle: "Vosita" });
  s.addText("Ijarani bilmasangiz: tuman oʻrtachasi, belgisi bilan", { placeholder: "title" });
  const iw = 7.0, ih = iw * 900 / 1360;
  frameImage(s, SHOT("10-rent-average.png"), 0.6, 1.4, iw, ih, "03 Ijara: ijara kiritilmagan, Yakkasaroy oʻrtachasi ishlatilgan", { frame: "0E0E10", line: "3A3A3F" });
  const mh = 5.25, mw = mh * 780 / 1688, mx = 0.6 + iw + 0.3;
  frameImage(s, SHOT("11-mobile-uz.png"), mx, 1.4, mw, mh, "Telefonda oʻzbekcha hisobot: Saqlash, Havolani nusxalash, PDF", { frame: "0E0E10", line: "3A3A3F" });
  T(s, "Yakkasaroy, 50 m² misol: 20,84 USD/m² (14 ta HATA eʼlonining medianasi, 19.12.2026) → oyiga 12 679 410 soʻm.", { x: 0.6, y: 1.55 + ih, w: iw, h: 0.6, fontSize: 12.5, color: "E4DFD4", valign: "top" });
  const x = mx + mw + 0.35, w = 12.75 - x;
  pill(s, "kuzatilgan", x, 1.45, { w: 1.75, dark: true });
  T(s, "Soʻralgan narx, kelishilgan ijara emas. Hisobotda AVERAGE belgisi turadi; oʻz narxingizni kiritsangiz almashadi.", { x, y: 1.9, w, h: 1.9, fontSize: 12.5, color: "E4DFD4", valign: "top" });
  pill(s, "ishlaydi", x, 3.95, { w: 1.75, dark: true });
  T(s, "Telefonda ham: Saqlash, Havolani nusxalash, PDF. Oʻzbek, rus, ingliz tilida.", { x, y: 4.4, w, h: 1.6, fontSize: 12.5, color: "E4DFD4", valign: "top" });
  s.addNotes("2:50–3:10. Ijarani bilmasangiz, hisobot boʻsh qolmaydi: tumandagi eʼlonlar medianasini oladi va buni AVERAGE deb aniq belgilaydi. Yakkasaroyda 20,84 dollar kvadrat metriga, 14 ta eʼlon. Bu soʻralgan narx, kelishilgan emas. Oʻz narxingizni kiritsangiz, u almashadi. Telefonda ham ishlaydi: saqlash, havolani nusxalash, PDF.");
}

// =====================================================================
// R7. Plans: Free and Pro (no price, no payment)
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Vosita" });
  s.addText("Bepul hisobot va Pro: 12 tumanni yonma-yon solishtirish", { placeholder: "title" });
  const iw = 5.85, ih = iw * 900 / 1360;
  frameImage(s, SHOT("12-pro-compare-districts.png"), 0.6, 1.4, iw, ih, "Pro: 12 tumanni solishtirish jadvali", { frame: "0E0E10", line: "0E0E10" });
  frameImage(s, SHOT("13-pro-plans.png"), 0.6 + iw + 0.3, 1.4, iw, ih, "Tariflar: Bepul va Pro", { frame: "0E0E10", line: "0E0E10" });
  const y = 1.65 + ih, cw = (12.15 - 0.3) / 2;
  T(s, "Bepul", { x: 0.6, y, w: cw, h: 0.35, fontSize: 14, bold: true, color: BRAND.goldDeep });
  T(s, "12 boʻlimli toʻliq hisobot, har raqam manbasi bilan, 3 tilda, oʻz raqamlaringiz bilan qayta hisob.", { x: 0.6, y: y + 0.38, w: cw, h: 0.8, fontSize: 12.5, color: BRAND.ink, valign: "top" });
  T(s, "Pro (sinov davrida hammaga ochiq)", { x: 0.9 + cw, y, w: cw, h: 0.35, fontSize: 14, bold: true, color: BRAND.goldDeep });
  T(s, "12 tumanni solishtirish (reyting emas, har ustun manbasi bilan), qurilmada saqlash, PDF. Narx hali belgilanmagan, toʻlov qurilmagan; jamoa maydoni faqat rejada.", { x: 0.9 + cw, y: y + 0.38, w: cw, h: 0.8, fontSize: 12.5, color: BRAND.ink, valign: "top" });
  s.addNotes("3:10–3:30. Hisobot bepul. Pro joy tanlayotgan va qaytib keladigan odam uchun: bir xil biznesni 12 tumanda yonma-yon solishtiradi, bu reyting emas, har ustun manbasi bilan. Hisobotni qurilmada saqlash va PDF. Narx hali belgilanmagan, toʻlov qurilmagan, sinov davrida hammasi hammaga ochiq. Pullik foydalanuvchimiz yoʻq.");
}

// =====================================================================
// 9. Research data layer
// =====================================================================
pres.addSection({ title: "Maʼlumot" });
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Maʼlumot" });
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
  s.addNotes("3:30–3:45. Tadqiqotda Toshkent uchun manbali maʼlumot yigʻdik: tumanlar aholisi, ish haqi, faoliyat turi boʻyicha korxonalar, ijara eʼlonlari, kommunal tariflar, minimal ijara, roʻyxatdan oʻtish boji va 82 ta davlat chorasi. Har birining manbasi va holati bor.");
}

// =====================================================================
// 10. Formulas
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Maʼlumot" });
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
  s.addNotes("3:45–4:00. Raqamni ixtiro qilmaymiz: hammasi ochiq formula. Boshlangʻich budjet, xodimlar soni Mehnat kodeksidagi 40 soatlik hafta va 21 kunlik taʼtildan, kommunal sarf rasmiy tariflardan, kredit foizi kompensatsiyasi PQ-322 qaroridan. Natija doim hosila deb belgilanadi.");
}

// =====================================================================
// T. Data trust: why every number carries a label
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_CONTENT_LIGHT", sectionTitle: "Maʼlumot" });
  s.addText("Nega har bir raqamga belgi qoʻyamiz", { placeholder: "title" });
  const labels = m2026.map((r) => ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"][Number(r.month.slice(-2)) - 1]);
  s.addChart(pres.charts.LINE, [
    { name: "Fermerlarsiz (SIAT 2138)", labels, values: m2026.map((r) => Number(r.operating_excl_farms)) },
    { name: "Fermerlar bilan (SIAT 2148)", labels, values: m2026.map((r) => Number(r.operating_incl_farms)) },
  ], {
    x: 0.5, y: 1.35, w: 6.9, h: 5.1, chartColors: [BRAND.slate, BRAND.gold], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 7,
    showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "+mn-lt", legendColor: BRAND.ink,
    valAxisMinVal: 400000, valAxisMaxVal: 700000, valAxisMajorUnit: 100000, valAxisLabelFormatCode: "#,##0",
    valAxisLabelColor: BRAND.grey, catAxisLabelColor: BRAND.grey, valAxisLabelFontSize: 12, catAxisLabelFontSize: 12, valAxisLabelFontFace: "+mn-lt", catAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: "D9CFBE", size: 0.75 }, catGridLine: { style: "none" },
    showTitle: true, title: "Faol korxonalar, har oy 1-sanasi, 2026", titleFontSize: 14, titleColor: BRAND.ink, titleFontFace: "+mn-lt", objectName: "chart 2138 vs 2148, 2026",
  });
  const x = 7.75, w = 5.0;
  T(s, "Rasmiy raqam ham taʼrifi bilan oʻzgaradi. 2026-yilda “faol korxonalar” OAVda uch xil chiqdi:", { x, y: 1.4, w, h: 0.75, fontSize: 14, color: BRAND.ink, valign: "top" });
  [["474\u00A0899", "1-yan · IntelliNews · fermerlarsiz (2138)"], ["601\u00A0276", "1-avg · Trend · asosi aytilmagan (= 2148)"], ["678\u00A0323", "1-dek · UzDaily · fermerlar bilan (2148)"]].forEach(([v, l], i) => {
    const y = 2.25 + i * 0.62;
    T(s, v, { x, y, w: 1.55, h: 0.45, fontFace: "Arial", fontSize: 19, bold: true, color: i ? BRAND.ink : BRAND.goldDeep, valign: "middle" });
    T(s, l, { x: x + 1.6, y, w: w - 1.6, h: 0.45, fontSize: 12, color: BRAND.grey, valign: "middle" });
  });
  pill(s, "tasdiqlangan", x, 4.25, { w: 2.0 });
  T(s, "Fevralda rasmiy bosh raqam izohsiz fermerlarni qoʻsha boshladi: 474,9 ming → 572 666, shundan 90 313 fermer (stat.uz relizlari, BK-013).", { x, y: 4.65, w, h: 0.85, fontSize: 12.5, color: BRAND.ink, valign: "top" });
  T(s, [{ text: "Shuning uchun hisobotda: ", options: { bold: true } }, { text: "har bir raqam manba, sana va holat bilan. Taʼrif oʻzgarishlari jurnalida 14 yozuv (BK-001…BK-014)." }], { x, y: 5.55, w, h: 0.9, fontSize: 12.5, color: BRAND.ink, valign: "top" });
  s.addNotes("4:00–4:20. Nega hammasini belgilaymiz? Chunki rasmiy raqam ham oʻzgaradi. 2026-yilda faol korxonalar soni OAVda uch xil chiqdi, chunki fevralda rasmiy bosh raqam izohsiz fermer xoʻjaliklarini qoʻsha boshladi. Biz buni topdik va jurnalga yozdik. Hisobotdagi har bir raqam ham shunday: manba, sana va holat bilan.");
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
    ["tasdiqlangan", "Hisobotdagi tuman maʼlumotlari SIAT seriyalariga bogʻlangan (246, 522, 2044, 2046, 2049)."],
    ["tasdiqlangan", "PQ-322: kredit foizi asosiy stavka + 4 pp dan yuqori qismi, 10 pp gacha qoplanadi (lex.uz)."],
    ["hosila", "Tekshiruvlar oʻtadi: maʼlumot yigʻindilari mos; 35 ta backend testi (19-dekabr)."],
  ];
  const right = [
    "Bu vosita foydalanuvchilarga kerakligi: hali suhbat yoki soʻrov yoʻq.",
    "Hisob natijasi haqiqiy xarajatga yaqinligi: real biznes bilan solishtirilmagan.",
    "Biznes turi boʻyicha boshlangʻich qiymatlar (maydon, lavozimlar): faraz, oʻzgartirish mumkin.",
    "Raqobatchilar soni tuman boʻyicha: manba topilmagan.",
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
  s.addNotes("4:20–4:35. Dalil bor: rasmiy bosh raqamning izohsiz oʻzgargani, hisobotdagi raqamlar SIAT seriyalariga bogʻlangani, PQ-322 qoidasi. Hali isbotlanmagan: odamlarga kerakligi, hisob haqiqiy xarajatga qanchalik yaqinligi. Buni ochiq aytamiz.");
}

// =====================================================================
// 13. Next steps
// =====================================================================
{
  const s = pres.addSlide({ masterName: "BK_TITLE_DARK", sectionTitle: "Xulosa" });
  s.addImage({ path: path.join(__dirname, "assets/bk-mark-reversed.png"), x: 0.6, y: 0.55, w: 0.8, h: 0.8, altText: "Biznes Kompas belgisi" });
  T(s, "Keyingi qadamlar", { x: 1.6, y: 0.6, w: 8, h: 0.7, fontFace: "Arial", fontSize: 30, bold: true, color: "FFFFFF", valign: "middle" });
  const steps = [
    ["Manba matnlarini tarjima qilish", "Hisobot uch tilda; baʼzi manba matnlari hali inglizcha. Pro narxini foydalanuvchilar bilan sinab koʻrish."],
    ["Raqobatchilar soni", "Tuman boʻyicha kafe, doʻkon sonini ochiq xarita maʼlumotidan olishni sinash (litsenziyasini tekshirib)."],
    ["Odamlarda sinash", "Toshkentda biznes ochgan 3–5 kishi bilan: hisob real xarajatga mosmi?"],
    ["Sabablarni tasdiqlash", "Statistika agentligidan BK-004, BK-006, BK-011 sababini soʻrash (registr@stat.uz)."],
  ];
  steps.forEach(([h, t], i) => {
    const x = 0.6 + (i % 2) * 6.2, y = 1.75 + Math.floor(i / 2) * 1.75;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 5.9, h: 1.5, fill: { color: "1A1A1D" }, line: { color: "2C2C30", width: 0.75 }, objectName: h });
    s.addText(String(i + 1), { shape: pres.shapes.OVAL, x: x + 0.25, y: y + 0.3, w: 0.5, h: 0.5, fill: { color: BRAND.gold }, color: BRAND.ink, fontSize: 16, bold: true, align: "center", valign: "middle", margin: 0, objectName: `next ${i + 1}` });
    T(s, h, { x: x + 0.95, y: y + 0.25, w: 4.7, h: 0.4, fontSize: 17, bold: true, color: "FFFFFF" });
    T(s, t, { x: x + 0.95, y: y + 0.67, w: 4.7, h: 0.75, fontSize: 13, color: "CFC9BD", valign: "top" });
  });
  T(s, [
    { text: "Bizga kerak: ", options: { bold: true, color: BRAND.gold } },
    { text: "Toshkentda biznes ochgan yoki ochmoqchi boʻlgan odamlar bilan tanishuv: hisobotni ularda sinaymiz." },
  ], { x: 0.6, y: 5.4, w: 12.1, h: 0.8, fontSize: 17, color: "FFFFFF", valign: "top" });
  T(s, "Raqamlar: SIAT ochiq maʼlumotlari (siat.stat.uz), CC BY 4.0, surat 19-dekabr 2026, va research/data/tashkent/ dagi manbalar. Kompaniya qidiruvi yoʻq.", { x: 0.6, y: 6.6, w: 12.1, h: 0.35, fontSize: 12, color: "A8A298" });
  s.addNotes("4:35–4:55. Keyingi qadamlar: manba matnlarini tarjima qilish, raqobatchilar sonini ochiq xarita maʼlumotidan olishni sinash, Toshkentda biznes ochgan odamlarda sinash, va Statistika agentligidan sabablarni soʻrash. Bizga shunday odamlar bilan tanishuv kerak. Rahmat.");
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  if (SKILL_THEME) {
    const { applyTheme } = require(SKILL_THEME);
    await applyTheme(OUT, THEME);
  }
  console.log("wrote", OUT);
})();
