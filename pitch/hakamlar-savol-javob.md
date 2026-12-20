# Hakamlar savollari va javoblar (Team Newgen, 20-dekabr 2026)

Savol-javob 2 daqiqa davom etadi, shuning uchun har javob 2–3 gapdan oshmasin. Avval javob, keyin dalil. Bilmasangiz «bu hali tekshirilmagan» deng: hakamlar halollikni qadrlaydi.

Baholash mezonlari: A loyiha toʻliqligi, B amalga oshirish sifati, C texnik daraja, D originallik, E materiallar. Har savol yonida qaysi mezonga taalluqli ekani yozilgan.

## Maʼlumot va ishonch

**1. Raqamlar qayerdan olingan, ularga ishonsa boʻladimi? (A, B)**
Har bir qatorda manba va holat yozilgan: manba, hosila, faraz yoki nomaʼlum. Rasmiy maʼlumot SIAT, lex.uz va stat.uz dan. Bilmagan raqamni toʻqimaymiz, «nomaʼlum» deb qoldiramiz: masalan, marja kiritilmaguncha zararsizlik nuqtasi nomaʼlum.

**2. Ijara narxi qanchalik aniq? (B)**
19-dekabrdagi 57 ta HATA eʼloni, Toshkent medianasi 18,75 USD/m². Bu soʻralgan narx, kelishilgan narx emas. Median faqat 5 tumanda bor, qolganida Toshkent oʻrtachasi olinadi va «oʻrtacha» deb belgilanadi. Foydalanuvchi oʻz narxini kiritsa, oʻsha ishlatiladi.

**3. Xaritadagi 210 ta joy toʻliq roʻyxatmi? (B)**
Yoʻq. OpenStreetMap ni koʻngillilar toʻldiradi va ayrim joylar tushib qoladi. Shuning uchun biz uni «kuzatuv» deb belgilaymiz, rasmiy son emas. Tuman va faoliyat turi kesimida rasmiy son yoʻq: SIAT bu qatorlarni faqat respublika boʻyicha beradi.

**4. Imtiyozlar roʻyxati qanchalik ishonchli? (A, B)**
Jami 99 ta chora, har birida manba havolasi va holat bor. Kafe uchun Toshkentda 34 tasi mos, 24 tasi lex.uz da tasdiqlangan; qolganlari «xabar qilingan» deb turadi. Biznes turiga moslash bizning bahoimiz, buni saytning oʻzi yozadi.

**5. Maʼlumot qanchalik yangi? (C)**
SIAT maʼlumotlari 19-dekabr 2026 holatida. Yangilash skripti bor (`fetch_siat.py`), lekin hozircha qoʻlda ishga tushiriladi; avtomatik yangilash hali yoʻq.

## Foydalanuvchi va biznes

**6. Bu kimga kerakligini tekshirdingizmi? (A)**
Hali yoʻq, buni ochiq aytamiz: tadbirkorlar bilan suhbat yoki soʻrovnoma oʻtkazilmagan. Keyingi qadam: Toshkentda biznes ochgan 3–5 kishi bilan hisobni real xarajatlariga solishtirish.

**7. Hisob real xarajatga qanchalik yaqin? (A, B)**
Bilmaymiz, hali solishtirilmagan. Shuning uchun natija «kamida» deb yoziladi va qaysi qismlar hisobga kirmagani koʻrsatiladi (masalan, kommunal isteʼmoli).

**8. Biznes modelingiz qanday? (A)**
Hozir bepul, toʻlov yoʻq. Gʻoyalar: bank va mikromoliya tashkilotlari uchun kredit arizasiga tayyor hisobot, tadbirkorlik markazlari va hokimliklar bilan hamkorlik. Bular hali sinalmagan gʻoyalar.

**9. Nega faqat Toshkent? (A)**
Tuman boʻyicha ijara, aholi va ish haqi maʼlumotini avval Toshkent uchun yigʻdik. IFUT katalogi esa 683 faoliyat turi va 14 hudud boʻyicha ish haqi va ijarani koʻrsatadi. Boshqa shaharlarga toʻliq hisobot uchun oʻsha hudud maʼlumotini yigʻish kerak.

**10. IFUT sahifasi nima? (B, D)**
Jamoadoshimiz qurgan katalog: IFUT-2 boʻyicha 683 faoliyat turi, 14 hudud kesimida ish haqi va ijara taqqoslash. Hisobotdan bevosita shu faoliyat turiga oʻtish mumkin.

**11. Sizdan oldin bunaqa vosita yoʻqmidi? 2GIS, orginfo? (D)**
Ular firma qidiruvi yoki xarita. Biz xarajat, qonun, imtiyoz va atrofdagi joylarni bitta hisobotda, har raqam manbasi bilan beramiz. Bizning qidiruvimizda (19-dekabr, toʻliq emas) bularni birlashtirgan ochiq vosita topilmadi.

## Texnik va huquqiy

**12. Texnik jihatdan qanday ishlaydi? (C)**
Frontend React 19 + Vite + TypeScript, backend Django. Maʼlumot fayllardan xotiraga yuklanadi, baza kerak emas. Sinov saytida Python hisob kodi brauzerning oʻzida Pyodide orqali ishlaydi, Cloudflare Pages da. 40 ta backend testi va maʼlumot tekshiruvlari (yigʻindilar mos kelishi) oʻtadi.

**13. Ochiq maʼlumotdan foydalanish qonuniymi? (C)**
Ha. SIAT CC BY 4.0, OpenStreetMap ODbL litsenziyasida: ikkalasi ham manba koʻrsatilsa foydalanishga ruxsat beradi, biz koʻrsatamiz. Qonun matnlari lex.uz dan havola bilan. Kompaniya qidiruvi va shaxsiy maʼlumot yoʻq.

**14. Hisob xato chiqsa, kim javob beradi? (B)**
Sayt moliyaviy yoki yuridik maslahat emasligini va toʻlashdan oldin tekshirishni ochiq yozadi. Har qatorda manba havolasi bor, foydalanuvchi oʻzi tekshira oladi.

**15. AI qayerda? (D)**
Hisob-kitobda AI yoʻq, ataylab: raqamlar ochiq formulalar va manbalardan chiqadi. AI izohi ixtiyoriy va derived deb belgilanadi; sinov saytida oʻchirilgan.

**16. Sayt telefonda ishlaydimi? Tezligi qanday? (C)**
Ha, telefonda ishlaydi, oʻzbek, rus, ingliz tilida, soʻm yoki USD da. Birinchi ochilishda Python muhiti yuklanadi, shuning uchun biroz kutish mumkin; taqdimotdan oldin saytni ochib qoʻying.

**17. Keyingi 3 oyda nima qilasiz? (A)**
Tadbirkorlar bilan sinov, hisobni real xarajatlar bilan solishtirish, qolgan 7 tumanda ijara maʼlumotini toʻldirish, imtiyozlarni lex.uz da birma-bir tasdiqlash.
