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

const FOOT = `Biznes Kompas · Team Newgen · ${URL} · maʼlumot va skrinshotlar 20-dekabr 2026`;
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
function point(s, x, y, w, head, body, kind) {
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
  title(s, "Muammo: javob bor, lekin har xil joyda sochilgan", "Ijara eʼlonlarda, soliq lex.uz da, ish haqi SIAT da, imtiyozlar oʻnlab qaror va farmonlarda");
  const y = 2.3, w = 3.75;
  point(s, 0.6, y, w, "Bitta joyda yoʻq", "Toshkentda biznes turi boʻyicha boshlangʻich xarajatni koʻrsatadigan ochiq manba topmadik (19-dekabrdagi qidiruv, toʻliq emas).", "qidiruv");
  point(s, 4.75, y, w, "Rasmiy raqam ham oʻzgaradi", "1-yanvar relizi: 474,9 ming faol korxona, fermer xoʻjaliklarisiz. 1-fevral relizi: 572,7 ming, fermerlar bilan. Izohsiz (stat.uz, BK-013).", "tasdiq");
  point(s, 8.9, y, w, "Natija", "Tadbirkor hammasini oʻzi yigʻishi kerak, va qaysi raqamga ishonish kerakligi koʻrinmaydi.", null);
  s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 5.25, w: 12.1, h: 1.25, fill: { color: C.panel }, line: { color: C.bronze } });
  T(s, "Shuning uchun Biznes Kompasda har bir raqamning yonida yoziladi: qayerdan olingan, qachon va qanchalik ishonchli.", { x: 0.9, y: 5.45, w: 11.5, h: 0.9, fontSize: 19, bold: true, color: C.gold, valign: "middle" });
  s.addNotes("0:20–0:45. Muammo shundaki, javob bor, lekin hammasi sochilgan. Ijara narxi eʼlonlarda, soliq lex.uz da, ish haqi statistika portalida, imtiyozlar esa oʻnlab farmon va qarorlarda. Biz bularning hammasini bir joyga yigʻadigan ochiq vosita topmadik. Yana bir narsa: rasmiy raqamlar ham oʻzgarib turadi. Masalan, faol korxonalar soni fevralda fermerlarni qoʻshib hisoblana boshladi, hech qanday izohsiz. Shuning uchun bizda har bir raqamning yonida manbasi turadi.");
}

// ---------- 3. Demo: the report ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Yozasiz «Chilonzorda kafe», hisobot darhol chiqadi");
  const h = shotW(s, "02-report-hook-rent.png", 0.6, 1.6, 8.1, "Report header: cost sentence, rent question, four key numbers");
  const x = 9.1, w = 3.6;
  tag(s, "hosila", x, 1.6);
  T(s, "Birinchi gap: kamida 23,2 mln soʻm boshlangʻich va oyiga 47,4 mln soʻm (kommunalsiz).", { x, y: 2.0, w, h: 1.2, fontSize: 15, bold: true });
  tag(s, "kuzatuv", x, 3.25);
  T(s, "Ijarangiz yoʻqmi? Toshkent oʻrtachasi olinadi: 18,75 USD/m², 57 ta HATA eʼloni medianasi, 19-dekabr. Ekranda «bu sizning ijarangiz emas» deb yoziladi.", { x, y: 3.65, w, h: 1.5, fontSize: 13, color: C.mute });
  T(s, "11 boʻlim: ijara, budjet, xodimlar, kommunal, soliq, roʻyxatdan oʻtish, litsenziya, imtiyozlar. Soʻm yoki USD; oʻzbek, rus, ingliz tilida.", { x, y: 5.2, w, h: 1.3, fontSize: 13, color: C.mute });
  const ty = 1.6 + h + 0.25;
  let tx = 0.6;
  T(s, "Har bir qator belgisi bilan:", { x: tx, y: ty, w: 2.6, h: 0.3, fontSize: 13, color: C.mute });
  tx += 2.55;
  for (const k of ["manba", "hosila", "faraz", "nomalum"]) tx += tag(s, k, tx, ty) + 0.15;
  T(s, "Maʼlumot boʻlmasa, raqam toʻqib chiqarilmaydi: «nomaʼlum» deb qoladi (masalan, zararsizlik nuqtasi, marja kiritilmaguncha).", { x: 0.6, y: ty + 0.45, w: 8.1, h: 0.7, fontSize: 13, color: C.mute });
  s.addNotes("0:45–1:25. Mana ishlab turgan sayt. «Chilonzorda kafe» deb yozaman, va birinchi gapda javob: kamida 23,2 million soʻm boshlangʻich pul va oyiga 47,4 million soʻm xarajat. Keyin sayt soʻraydi: sizda ijara narxi bormi? Agar yoʻq boʻlsa, Toshkent boʻyicha oʻrtacha narxni oladi va ochiq aytadi: bu oʻrtacha, sizning ijarangiz emas. Har bir qatorda belgi bor: manbadan olinganmi, hisoblanganmi, taxminmi. Bilmagan narsamizni esa nomaʼlum deb qoldiramiz, raqam toʻqimaymiz.");
}

// ---------- 4. Map ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Atrofda shu ish bilan kim shugʻullanyapti?");
  shotH(s, "03-map-chilonzor.png", 0.6, 1.55, 5.3, "Map of 210 similar places in Chilanzar from OpenStreetMap");
  const x = 6.4, w = 6.3;
  T(s, "210", { x, y: 1.6, w, h: 1.1, fontFace: "Arial", fontSize: 60, bold: true, color: C.gold });
  T(s, "ta kafe va fastfud Chilonzor xaritasida (OpenStreetMap, 20-dekabr 2026)", { x, y: 2.75, w, h: 0.7, fontSize: 18, bold: true });
  tag(s, "kuzatuv", x, 3.55);
  T(s, "Tuman boʻyicha faoliyat turi kesimida rasmiy son yoʻq: SIAT bu qatorlarni faqat respublika boʻyicha beradi. Shuning uchun xarita kuzatuv deb belgilanadi, rasmiy son emas.", { x, y: 4.0, w, h: 1.2, fontSize: 15, color: C.mute });
  T(s, "Joyingizni bilsangiz, xaritaga bosasiz: 500 m, 1 km yoki 2 km ichidagi eng yaqin joylar masofasi bilan chiqadi.", { x, y: 5.3, w, h: 0.9, fontSize: 15, color: C.mute });
  s.addNotes("1:25–1:50. Keyingi savol: atrofda raqobat qanday? Xaritada Chilonzorda 210 ta kafe va fastfud koʻrinyapti. Bu OpenStreetMap maʼlumoti, shuning uchun biz uni kuzatuv deb belgilaymiz, rasmiy son emas. Rasmiy statistika tuman kesimida bunday sonni bermaydi. Agar joyingizni bilsangiz, xaritaga bosasiz va eng yaqinlarini masofasi bilan koʻrasiz.");
}

// ---------- 5. Benefits ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Davlat yordami: aniq, sizning biznesingiz uchun");
  shotH(s, "04-support.png", 0.6, 1.55, 5.3, "Benefits section with source and conditions for each measure");
  const x = 8.2, w = 4.5;
  T(s, "34", { x, y: 1.6, w, h: 1.0, fontFace: "Arial", fontSize: 54, bold: true, color: C.gold });
  T(s, "ta imtiyoz Toshkentdagi kafe uchun mos; 24 tasi lex.uz da tasdiqlangan", { x, y: 2.6, w, h: 0.9, fontSize: 17, bold: true });
  T(s, "Har birida: kim uchun, qayerda amal qiladi, aniq shartlar va manba havolasi. Yangi majburiyat va xarajatlar alohida, «imtiyoz emas» deb koʻrsatiladi.", { x, y: 3.6, w, h: 1.4, fontSize: 14, color: C.mute });
  T(s, "Toʻliq roʻyxat: 99 ta chora, filtrlar bilan. Qisqacha xulosa oʻzbek, rus, ingliz tilida.", { x, y: 5.05, w, h: 0.8, fontSize: 14, color: C.mute });
  T(s, "Biznes turiga moslash bizning bahoimiz, manba emas.", { x, y: 5.9, w, h: 0.5, fontSize: 12, color: C.mute, italic: true });
  s.addNotes("1:50–2:15. Endi eng koʻp soʻraladigan savol: davlat qanday yordam beradi? Kafe uchun Toshkentda 34 ta mos imtiyozni koʻrsatadi, 24 tasi lex.uz da tasdiqlangan. Har birida kim uchun, qayerda, qanday shart bilan va manba havolasi. Yangi majburiyatlarni ham alohida koʻrsatamiz, chunki bu ham pul. Jami roʻyxatda 99 ta chora bor.");
}

// ---------- 6. Budget, districts, open data, tech ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Budjetdan boshlash yoki 12 tumanni solishtirish mumkin");
  const w1 = 5.6;
  const h1 = shotW(s, "06-budget-100mln.png", 0.6, 1.5, w1, "Budget of 100 million soum: 6 of 13 options fit");
  T(s, "100 mln soʻm budjet: 13 variantdan 6 tasi mos (namunaviy reja asosida)", { x: 0.6, y: 1.5 + h1 + 0.12, w: w1, h: 0.35, fontSize: 12.5, color: C.mute });
  tag(s, "faraz", 0.6, 1.5 + h1 + 0.48);
  const h2 = shotW(s, "05-compare-districts.png", 6.5, 1.5, 6.2, "Twelve districts side by side");
  T(s, "Bir biznes, 12 tuman: aholi, ish haqi, ijara, xarajat. Reyting emas, har ustun manbasi bilan.", { x: 6.5, y: 1.5 + h2 + 0.12, w: 6.2, h: 0.6, fontSize: 12.5, color: C.mute });
  const y = 5.55;
  s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y, w: 12.1, h: 1.3, fill: { color: C.panel }, line: { color: C.line } });
  T(s, [
    { text: "Ochiq maʼlumot: ", options: { bold: true, color: C.gold } },
    { text: "SIAT (CC BY 4.0), lex.uz, stat.uz, OpenStreetMap (ODbL), HATA ijara eʼlonlari, hh.uz. IFUT katalogi: 683 faoliyat turi, 14 hudud.", options: {} },
    { text: "\nTexnik: ", options: { bold: true, color: C.gold, breakLine: false } },
    { text: "React 19 + Django; Python hisob-kitobi brauzerda ishlaydi (Pyodide, Cloudflare). 40 ta backend testi va maʼlumot tekshiruvlari oʻtadi.", options: {} },
  ], { x: 0.85, y: y + 0.15, w: 11.6, h: 1.0, fontSize: 13.5, valign: "middle" });
  s.addNotes("2:15–2:35. Agar sizda faqat budjet boʻlsa, masalan 100 million, sayt 13 ta variantni solishtirib, qaysilari sigʻishini koʻrsatadi. Yoki bitta biznesni 12 tumanda yonma-yon solishtirasiz. Hammasi ochiq maʼlumotda: SIAT, lex.uz, OpenStreetMap. Texnik tomondan React va Django, hammasi testlar bilan tekshirilgan.");
}

// ---------- 7. Honesty + close ----------
{
  const s = pres.addSlide({ masterName: "BK" });
  title(s, "Nima isbotlangan, nima hali yoʻq");
  const col = (x, head, rows, kind) => {
    T(s, head, { x, y: 1.5, w: 5.4, h: 0.4, fontSize: 18, bold: true, fontFace: "Arial", color: C.gold });
    let y = 2.05;
    for (const r of rows) { tag(s, kind, x, y + 0.03); T(s, r, { x: x + (kind === "yoq" ? 2.55 : 1.95), y, w: kind === "yoq" ? 3.0 : 3.6, h: 0.8, fontSize: 14 }); y += 0.85; }
  };
  col(0.6, "Ishlaydi va tekshirilgan", [
    "Sayt ishlab turibdi: hisobot, xarita, imtiyozlar, budjet, 12 tuman.",
    "Har raqam manba va holat bilan; maʼlumot yigʻindilari mos keladi.",
    "Rasmiy bosh raqam 2026-yil fevralda izohsiz oʻzgargan (BK-013).",
  ], "tasdiq");
  col(6.2, "Hali isbotlanmagan", [
    "Haqiqiy tadbirkorlar bilan sinov oʻtkazilmagan.",
    "Hisob real xarajat bilan solishtirilmagan.",
    "Ijara medianasi faqat 5 tumanda; qolganida Toshkent oʻrtachasi.",
  ], "yoq");
  s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 4.75, w: 12.1, h: 1.95, fill: { color: C.panel }, line: { color: C.bronze } });
  s.addImage({ path: ASSET("qr-live-site.png"), x: 0.85, y: 4.95, w: 1.55, h: 1.55, altText: "QR code to the live site" });
  T(s, "Keyingi qadam: Toshkentda biznes ochgan 3–5 kishi bilan hisobni real xarajatga solishtirish.", { x: 2.7, y: 5.0, w: 9.8, h: 0.8, fontSize: 17, bold: true });
  T(s, `Bepul, roʻyxatdan oʻtish shart emas: ${URL}`, { x: 2.7, y: 5.85, w: 9.8, h: 0.5, fontSize: 17, color: C.gold });
  s.addNotes("2:35–3:00. Halol aytamiz: sayt ishlaydi va har raqam manbasi bilan, lekin uni haqiqiy tadbirkorlar bilan hali sinamadik va hisobni real xarajat bilan solishtirmadik. Keyingi qadamimiz aynan shu. Sayt bepul, roʻyxatdan oʻtish shart emas, QR kodni skanerlab hoziroq sinab koʻring. Rahmat!");
}

pres.writeFile({ fileName: OUT }).then((f) => console.log("wrote", f));
