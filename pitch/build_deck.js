// Builds pitch/biznes-kompas-taqdimot.pptx: the 3-minute final pitch (Uzbek, Latin script)
// for Team Newgen, 20 Dec 2026. Jury questions live in pitch/hakamlar-savol-javob.md, not in the deck.
// Every number on a slide is taken from the live site (screenshots in
// pitch/screenshots-2026-12-20/, captured 20 Dec 2026) or from the repo's data files.
// Run from the repo root with pptxgenjs installed:  node pitch/build_deck.js
const path = require("path");
const pptxgen = require("pptxgenjs");

const HERE = __dirname;
const SHOT = (f) => path.join(HERE, "screenshots-2026-12-20", f);
const ASSET = (f) => path.join(HERE, "assets", f);
const OUT = path.join(HERE, "biznes-kompas-taqdimot.pptx");
const URL = "bk-preview-uz7k.pages.dev";

const C = {
  ink: "0E0E10", panel: "17171A", line: "2A2A2E", bone: "F4F1EA", mute: "A8A298",
  gold: "C9A86A", bronze: "8C6A43", green: "7FA07F", blue: "6E9FC0", red: "D9735B", grey: "8C8C8C",
};
const TAG = {
  manba: ["MANBA", C.gold], tasdiq: ["TASDIQLANGAN", C.gold], kuzatuv: ["KUZATUV", C.green],
  hosila: ["HOSILA", C.blue], faraz: ["FARAZ", C.red], nomalum: ["NOMAʼLUM", C.grey],
  yoq: ["HALI ISBOTLANMAGAN", C.red], qidiruv: ["BIZNING QIDIRUV", C.mute],
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.author = "Team Newgen";
pres.title = "Biznes Kompas · Team Newgen";
pres.theme = { headFontFace: "Arial", bodyFontFace: "Calibri" };

const FOOT = `Biznes Kompas · Team Newgen · ${URL}`;
pres.defineSlideMaster({
  title: "BK",
  background: { color: C.ink },
  objects: [
    { rect: { x: 0.6, y: 0.42, w: 0.5, h: 0.05, fill: { color: C.gold } } },
    { text: { text: FOOT, options: { x: 0.6, y: 7.05, w: 10.8, h: 0.3, fontSize: 10, color: C.mute, margin: 0, fontFace: "Calibri" } } },
  ],
  slideNumber: { x: 12.3, y: 7.05, w: 0.45, h: 0.3, fontSize: 10, color: C.mute, align: "right" },
});

const T = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: "Calibri", color: C.bone, valign: "top", ...o });
function title(s, text, sub) {
  T(s, text, { x: 0.6, y: 0.6, w: 12.1, h: 0.8, fontFace: "Arial", fontSize: 30, bold: true });
  if (sub) T(s, sub, { x: 0.6, y: 1.38, w: 12.1, h: 0.45, fontSize: 16, color: C.mute });
}
function tag(s, kind, x, y) {
  const [label, color] = TAG[kind];
  const w = 0.11 * label.length + 0.4;
  s.addText(label, { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.05, x, y, w, h: 0.28,
    fill: { color: C.ink }, line: { color, width: 1 }, color, fontSize: 9.5, bold: true,
    align: "center", valign: "middle", margin: 0, charSpacing: 1, fontFace: "Calibri" });
  return w;
}
function shot(s, file, x, y, w, h, alt) {
  s.addShape(pres.shapes.RECTANGLE, { x: x - 0.03, y: y - 0.03, w: w + 0.06, h: h + 0.06, fill: { color: C.line }, line: { color: C.line } });
  s.addImage({ path: SHOT(file), x, y, w, h, altText: alt });
}
// image box with the picture's own aspect ratio (px sizes of the saved screenshots)
const SIZE = {
  "01-home-budget.png": [2880, 1800], "02-report-hook-rent.png": [2376, 1164], "03-map-chilonzor.png": [1552, 1520],
  "04-support.png": [1552, 1120], "05-compare-districts.png": [2256, 1200], "06-budget-100mln.png": [2320, 1320],
};
function shotW(s, file, x, y, w, alt) { const [pw, ph] = SIZE[file]; const h = (w * ph) / pw; shot(s, file, x, y, w, h, alt); return h; }
function shotH(s, file, x, y, h, alt) { const [pw, ph] = SIZE[file]; const w = (h * pw) / ph; shot(s, file, x, y, w, h, alt); return w; }
function point(s, x, y, w, head, body, kind) { // kind optional
  let yy = y;
  if (kind) { tag(s, kind, x, yy); yy += 0.38; }
  T(s, head, { x, y: yy, w, h: 0.4, fontSize: 19, bold: true, fontFace: "Arial" });
  T(s, body, { x, y: yy + 0.45, w, h: 2.0, fontSize: 16, color: C.mute });
}

// ---------- 1. Title ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  s.addImage({ path: ASSET("bk-lockup-reversed.png"), x: 0.6, y: 0.75, w: 3.2, h: 0.84, sizing: { type: "contain", w: 3.2, h: 0.84 }, altText: "Biznes Kompas logo" });
  T(s, "Biznesingiz qancha turishini bir soʻm sarflashdan oldin biling", { x: 0.6, y: 2.0, w: 8.0, h: 2.0, fontFace: "Arial", fontSize: 38, bold: true });
  T(s, "Toshkent uchun hisobot: ijara, xodimlar, soliq, imtiyozlar va yaqin atrofdagi oʻxshash joylar. Har bir raqam manbasi bilan.", { x: 0.6, y: 4.15, w: 7.6, h: 1.0, fontSize: 18, color: C.mute });
  T(s, "Team Newgen", { x: 0.6, y: 5.55, w: 6, h: 0.5, fontFace: "Arial", fontSize: 22, bold: true, color: C.gold });
  T(s, "Open Data Challenge Hackathon 2026–2027 · 20-dekabr 2026", { x: 0.6, y: 6.05, w: 7, h: 0.4, fontSize: 14, color: C.mute });
  s.addShape(pres.shapes.RECTANGLE, { x: 9.15, y: 1.6, w: 3.6, h: 4.5, fill: { color: C.panel }, line: { color: C.line } });
  s.addImage({ path: ASSET("qr-live-site.png"), x: 9.45, y: 1.9, w: 3.0, h: 3.0, altText: "QR code to the live site" });
  T(s, "Hoziroq sinab koʻring", { x: 9.15, y: 5.05, w: 3.6, h: 0.4, fontSize: 16, bold: true, align: "center" });
  T(s, URL, { x: 9.15, y: 5.45, w: 3.6, h: 0.4, fontSize: 14, color: C.gold, align: "center" });
  s.addNotes("0:00–0:20. Salom! Tasavvur qiling, siz Chilonzorda kichik kafe ochmoqchisiz. Birinchi savol: bu menga qanchaga tushadi? Ijara qancha, nechta odam kerak, qanaqa soliq, davlat qanday yordam beradi? Biz, Team Newgen, shu savolga bitta sahifada javob beradigan Biznes Kompasni qildik.");
}

// ---------- 2. Problem ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Muammo: kerakli maʼlumot har xil joyda", "Biznes ochmoqchi boʻlgan odam hammasini oʻzi qidirib, oʻzi yigʻishi kerak");
  const y = 2.4, w = 3.75;
  point(s, 0.6, y, w, "Ijara", "Narxlar koʻplab eʼlonlar ichida tarqoq.");
  point(s, 4.75, y, w, "Soliq va imtiyozlar", "Oʻnlab farmon, qaror va qonunlarda, har biri oʻz shartlari bilan.");
  point(s, 8.9, y, w, "Ish haqi va statistika", "Statistika portalida, jadval va seriyalar koʻrinishida.");
  s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 4.9, w: 12.1, h: 1.5, fill: { color: C.panel }, line: { color: C.bronze } });
  T(s, "Biznes Kompas bularni bitta hisobotga yigʻadi: har bir raqam yonida qayerdan olingani va qachonligi yoziladi.", { x: 0.9, y: 5.1, w: 11.5, h: 1.1, fontSize: 20, bold: true, color: C.gold, valign: "middle" });
  s.addNotes("0:20–0:45. Bunga javob aslida bor, lekin hammasi har xil joyda. Ijara narxi eʼlonlarda, soliq va imtiyozlar oʻnlab farmon va qarorlarda, ish haqi statistika portalida. Odam bularning hammasini oʻzi qidirib, oʻzi yigʻishi kerak. Biznes Kompas shularni bitta hisobotga yigʻadi, va har bir raqamning yonida manbasi turadi.");
}

// ---------- 3. Demo: the report ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Yozasiz «Chilonzorda kafe», hisobot darhol chiqadi");
  const h = shotW(s, "02-report-hook-rent.png", 0.6, 1.6, 8.1, "Report header: cost sentence, rent question, four key numbers");
  const x = 9.1, w = 3.6;
  T(s, "Birinchi gapda javob: kamida 23,2 mln soʻm boshlangʻich va oyiga 47,4 mln soʻm.", { x, y: 1.6, w, h: 1.2, fontSize: 16, bold: true });
  T(s, "Ijara narxingizni kiritasiz yoki oʻrtacha narx bilan davom etasiz.", { x, y: 3.0, w, h: 1.0, fontSize: 15, color: C.mute });
  T(s, "11 boʻlim: ijara, budjet, xodimlar, kommunal, soliq, roʻyxatdan oʻtish, litsenziya, imtiyozlar.", { x, y: 4.1, w, h: 1.2, fontSize: 15, color: C.mute });
  T(s, "Soʻm yoki USD; oʻzbek, rus, ingliz tilida.", { x, y: 5.4, w, h: 0.6, fontSize: 15, color: C.mute });
  const ty = 1.6 + h + 0.3;
  let tx = 0.6;
  T(s, "Har bir raqam belgisi bilan:", { x: tx, y: ty, w: 2.6, h: 0.3, fontSize: 14, color: C.mute });
  tx += 2.6;
  for (const k of ["manba", "hosila", "faraz"]) tx += tag(s, k, tx, ty) + 0.15;
  s.addNotes("0:45–1:25. Mana sayt. «Chilonzorda kafe» deb yozaman, va birinchi gapning oʻzida javob: kamida 23,2 million soʻm boshlangʻich pul va oyiga 47,4 million soʻm xarajat. Sayt soʻraydi: ijara narxingiz bormi? Bor boʻlsa kiritasiz, boʻlmasa oʻrtacha narx bilan hisoblaydi. Pastda 11 ta boʻlim: ijara, xodimlar, soliq, litsenziya va hokazo. Har bir raqamning yonida belgi bor: manbadan olinganmi yoki hisoblanganmi. Shuning uchun raqamga ishonsa boʻladi.");
}

// ---------- 4. Map ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Atrofda shu ish bilan kim shugʻullanyapti?");
  shotH(s, "03-map-chilonzor.png", 0.6, 1.55, 5.3, "Map of 210 similar places in Chilanzar from OpenStreetMap");
  const x = 6.4, w = 6.3;
  T(s, "210", { x, y: 1.6, w, h: 1.1, fontFace: "Arial", fontSize: 60, bold: true, color: C.gold });
  T(s, "ta kafe va fastfud Chilonzor xaritasida", { x, y: 2.75, w, h: 0.5, fontSize: 20, bold: true });
  T(s, "Manba: OpenStreetMap, 20-dekabr 2026", { x, y: 3.25, w, h: 0.4, fontSize: 13, color: C.mute });
  T(s, "Butun tuman boʻyicha koʻrasiz yoki joyingizni xaritada belgilaysiz: 500 m, 1 km yoki 2 km ichidagi eng yaqinlari masofasi bilan chiqadi.", { x, y: 4.1, w, h: 1.3, fontSize: 16, color: C.mute });
  s.addNotes("1:25–1:50. Keyingi savol: atrofda shu ish bilan kim shugʻullanyapti? Xaritada Chilonzorda 210 ta kafe va fastfud koʻrinyapti, OpenStreetMap maʼlumoti boʻyicha. Joyingizni bilsangiz, xaritaga bosasiz va eng yaqinlarini masofasi bilan koʻrasiz.");
}

// ---------- 5. Benefits ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Davlat yordami: aniq, sizning biznesingiz uchun");
  shotH(s, "04-support.png", 0.6, 1.55, 5.3, "Benefits section with source and conditions for each measure");
  const x = 8.2, w = 4.5;
  T(s, "34", { x, y: 1.6, w, h: 1.0, fontFace: "Arial", fontSize: 54, bold: true, color: C.gold });
  T(s, "ta imtiyoz Toshkentdagi kafe uchun mos", { x, y: 2.6, w, h: 0.9, fontSize: 18, bold: true });
  T(s, "Har birida: kim uchun, qayerda amal qiladi, aniq shartlar va lex.uz havolasi.", { x, y: 3.5, w, h: 1.0, fontSize: 15, color: C.mute });
  T(s, "Toʻliq roʻyxat: 99 ta chora, filtrlar bilan. Oʻzbek, rus, ingliz tilida.", { x, y: 4.6, w, h: 0.9, fontSize: 15, color: C.mute });
  s.addNotes("1:50–2:15. Endi eng koʻp beriladigan savol: davlat qanday yordam beradi? Kafe uchun Toshkentda 34 ta mos imtiyozni koʻrsatadi. Har birida kim uchun, qayerda, qanday shart bilan va lex.uz dagi havolasi. Toʻliq roʻyxatda 99 ta chora bor.");
}

// ---------- 6. Budget, districts, open data ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Budjetdan boshlash yoki 12 tumanni solishtirish mumkin");
  const w1 = 5.6;
  const h1 = shotW(s, "06-budget-100mln.png", 0.6, 1.5, w1, "Budget of 100 million soum: 6 of 13 options fit");
  T(s, "100 mln soʻm budjet: 13 variantdan qaysilari sigʻishi", { x: 0.6, y: 1.5 + h1 + 0.12, w: w1, h: 0.35, fontSize: 13, color: C.mute });
  const h2 = shotW(s, "05-compare-districts.png", 6.5, 1.5, 6.2, "Twelve districts side by side");
  T(s, "Bir biznes, 12 tuman: aholi, ish haqi, ijara, xarajat yonma-yon.", { x: 6.5, y: 1.5 + h2 + 0.12, w: 6.2, h: 0.4, fontSize: 13, color: C.mute });
  const y = 5.55;
  s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y, w: 12.1, h: 1.2, fill: { color: C.panel }, line: { color: C.line } });
  T(s, [
    { text: "Ochiq maʼlumot: ", options: { bold: true, color: C.gold } },
    { text: "SIAT, lex.uz, stat.uz, OpenStreetMap. IFUT katalogi: 683 faoliyat turi, 14 hudud.", options: {} },
    { text: "\nTexnologiya: ", options: { bold: true, color: C.gold } },
    { text: "React + Django, avtomatik testlar bilan.", options: {} },
  ], { x: 0.85, y: y + 0.12, w: 11.6, h: 0.95, fontSize: 15, valign: "middle" });
  s.addNotes("2:15–2:35. Agar sizda faqat budjet boʻlsa, masalan 100 million, sayt 13 ta variantni solishtirib, qaysilari sigʻishini koʻrsatadi. Yoki bitta biznesni 12 tumanda yonma-yon koʻrasiz. Hammasi ochiq maʼlumotda: SIAT, lex.uz, OpenStreetMap.");
}

// ---------- 7. Close ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Bugun ishlaydi, ertaga kengayadi");
  const col = (x, head, rows) => {
    T(s, head, { x, y: 1.5, w: 5.6, h: 0.4, fontSize: 19, bold: true, fontFace: "Arial", color: C.gold });
    let y = 2.05;
    for (const r of rows) { s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.12, w: 0.12, h: 0.12, fill: { color: C.gold }, line: { color: C.gold } }); T(s, r, { x: x + 0.3, y, w: 5.3, h: 0.7, fontSize: 16 }); y += 0.75; }
  };
  col(0.6, "Bugun saytda", [
    "Toshkentning 12 tumani uchun hisobot",
    "Xarita, imtiyozlar, budjet va tumanlar taqqoslash",
    "Har raqam manbasi bilan, 3 tilda",
  ]);
  col(6.7, "Keyingi qadamlar", [
    "Toshkentdagi tadbirkorlar bilan pilot",
    "Barcha tumanlar boʻyicha ijara maʼlumotini toʻldirish",
    "Boshqa shaharlarga kengaytirish",
  ]);
  s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 4.6, w: 12.1, h: 2.05, fill: { color: C.panel }, line: { color: C.bronze } });
  s.addImage({ path: ASSET("qr-live-site.png"), x: 0.85, y: 4.85, w: 1.6, h: 1.6, altText: "QR code to the live site" });
  T(s, "Bepul, roʻyxatdan oʻtish shart emas. Hoziroq sinab koʻring:", { x: 2.8, y: 5.05, w: 9.6, h: 0.5, fontSize: 19, bold: true });
  T(s, URL, { x: 2.8, y: 5.65, w: 9.6, h: 0.5, fontSize: 22, color: C.gold, bold: true });
  s.addNotes("2:35–3:00. Bugun sayt Toshkentning 12 tumani uchun ishlaydi: hisobot, xarita, imtiyozlar, budjet. Keyingi qadamimiz: tadbirkorlar bilan pilot va boshqa shaharlarga kengayish. Sayt bepul, roʻyxatdan oʻtish shart emas. QR kodni skanerlang va hoziroq sinab koʻring. Rahmat!");
}

pres.writeFile({ fileName: OUT }).then((f) => console.log("wrote", f));
