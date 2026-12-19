# Biznes Kompas: 2-nazorat nuqtasi (shanba, 16:00)

Holat 19-dekabr 2026, `main` tarmogʻi boʻyicha. Faqat repoda bor narsa yozilgan. Rus tilidagi nusxa pastda.

**Ochiq maʼlumot nima (bir qatorda):** bepul, kompyuter oʻqiy oladigan va CC BY 4.0 litsenziyasi bilan qayta ishlatish mumkin boʻlgan rasmiy maʼlumot; bizning manba: SIAT, Statistika agentligi portali (siat.stat.uz).

## 1. Holat: reja (PLAN.md, TIMETABLE.md) va amalda

| 2-nazorat uchun reja | Holat | Dalil |
|---|---|---|
| Django API haqiqiy maʼlumot beradi | **Bajarildi** | 7 ta endpoint: meta, regions, annual, districts, national/monthly, changelog, reported-figures (PR #3) |
| `manage.py test` oʻtadi | **Bajarildi** | 15 test, OK (1 tasi oʻtkazib yuborilgan), 19-dekabr |
| `scripts/check_data.py` oʻtadi | **Bajarildi** | Hududlar = respublika; roʻyxatdagi = faol + nofaol; tumanlar = viloyat |
| React: bosh koʻrsatkich, hudud grafigi, oʻzgarishlar jurnali API dan | **Bajarildi** | PR #5, #8: bosh sahifa (fermerlarsiz va fermerlar bilan), “Bu qaysi raqam?” dekoderi, hudud zaxira va oqim grafiklari, jurnal BK-001…BK-014, uz/ru/en |
| “Bu qaysi raqam?” ekrani (rejada kechki 18:30) | **Oldinroq bajarildi** | `data/reported-figures.json` (PR #4) + dekoder |
| Yangi SIAT surati (2026-M12) | **Bajarildi** | PR #7: 678 323 = 2148-seriya, 2026-M12 |
| Oylik milliy grafik (2138 va 2148) | **Hali yoʻq** | API tayyor, frontendda grafik yoʻq |
| Tumanlar jadvali React da | **Hali yoʻq** | API tayyor; zaxira sahifa `site/index.html` da bor |
| Xosting | **Hali yoʻq** | |
| Pitch deck qoralamasi, `research/mentor-feedback.md` | **Hali yoʻq** | Mentor savollari tayyor (4-boʻlim) |
| Foydalanuvchilar bilan suhbat (R5) | **Hali yoʻq** | “Foydalanuvchilarga kerak” hali isbotlanmagan |
| Zaxira demo | **Ishlaydi** | `site/index.html` oflayn ochiladi |

## 2. Asosiy holatlar (oddiy soʻzlar bilan)

Belgilar: **tasdiqlangan** (rasmiy hujjat oʻqilgan), **xabar qilingan** (ikkilamchi manba), **kuzatilgan** (maʼlumotda koʻrinadi, sababi nomaʼlum), **isbotlanmagan**.

1. **Bosh raqam ogohlantirishsiz fermerlarni qoʻsha boshladi (BK-013, tasdiqlangan).** 1-yanvar 2026 relizida faol korxonalar 474,9 ming, “fermer va dehqon xoʻjaliklarisiz”. 1-fevral relizida 572 666, endi fermerlar bilan (shundan 90 313 ta fermer xoʻjaligi), ammo oʻzgarish haqida izoh yoʻq. Shuning uchun 2026-yildagi OAV raqamlari (474 899, 601 276, 678 323) bir-biri bilan solishtirib boʻlmaydi. Manba: stat.uz relizlari [1-yanvar](https://stat.uz/img/news/registr-press-reliz-01_01_26-eng-_p76397.pdf), [1-fevral](https://stat.uz/img/news/registr-press-reliz-01_02_26-eng_p72363.pdf); SIAT 2138, 2148.
2. **2023-yil mart: bir oyda 76 325 ta faol korxona “yoʻqoldi” (BK-004, kuzatilgan).** 1-fevral 572 021, 1-mart 495 696, roʻyxatdagilar esa oʻsishda davom etgan. Bu yopilish emas, korxonalarning “nofaol” deb qayta belgilanishi koʻrinadi. Sababi: **isbotlanmagan**, SIAT izoh bermagan. Manba: SIAT 2138, 256, 257, 3370.
3. **2025-yil: tugatishlar 3,8 baravar oshdi (BK-007, xabar qilingan).** 2024-yilda 37 708, 2025-yilda 142 811. Vazirlar Mahkamasining 18.03.2025 dagi 170-sonli qarori bir yildan ortiq nofaol korxonalarni soddalashtirilgan tartibda oʻchirishni belgilagan, deb xabar qilingan. Qaror lex.uz da eʼlon qilinmagan. Bu reyestrni tozalash, ommaviy bankrotlik emas. Manba: [buxgalter.uz, 30.09.2025](https://buxgalter.uz/publish/doc/text210820_pochemu_s_1_sentyabrya_okazalis_likvidirovannymi_nerabotayushchie_hozsubekty); SIAT 3371.
4. **2026-yil noyabr sakrashi (BK-011, kuzatilgan; izoh xabar qilingan).** Fermerlarsiz faol korxonalar bir oyda 30 443 ga oshdi (528 848 dan 559 291 ga), odatdagi oy 4–11 ming. Qoʻmita buni “asosan 34 910 ta korxona faoliyatini qayta tiklagani” bilan izohlagan ([UzDaily](https://www.uzdaily.uz/uz/özbekistonda-korxonalar-soni-bir-yilda-19-foizga-oşdi/)). Nega qayta tiklagani: **isbotlanmagan**.

Qoʻshimcha (maʼlumot sifati): 2148-seriya 2026-yil yanvar va fevral uchun barcha hududlarda bir xil qiymat beradi (572 666) (BK-010).

## 3. 1 daqiqalik demo (mavjud ekranlar)

| Vaqt | Ekran | Nima deymiz |
|---|---|---|
| 0:00–0:10 | Bosh sahifa | “Oʻzbekistonda nechta faol korxona bor? Ikki rasmiy javob bor: fermerlarsiz 571 716, fermerlar bilan 678 323 (1-dekabr 2026, SIAT 2138 va 2148).” |
| 0:10–0:25 | “Bu qaysi raqam?” dekoderi | “OAVdagi uch raqam: har biri qaysi seriyaga mos kelishini koʻrsatamiz. Fevralda rasmiy bosh raqam ogohlantirishsiz fermerlarni qoʻshgan.” |
| 0:25–0:40 | Hududlar: zaxira va oqim grafiklari | “Hududni tanlang: 2023-yilda nofaol korxonalar keskin oshdi, 2025-yilda tugatishlar 3,8 baravar. Bu qoida oʻzgarishi, inqiroz emas.” |
| 0:40–0:55 | Oʻzgarishlar jurnali | “Har bir uzilish manbasi va holati bilan: tasdiqlangan, xabar qilingan, kuzatilgan.” |
| 0:55–1:00 | Til tugmasi, manbalar | “Oʻzbek, rus, ingliz. Barcha raqamlar SIAT ochiq maʼlumotidan, CC BY 4.0.” |

Agar ilova ishlamasa: `site/index.html` ni oflayn oching, xuddi shu tartibda.

## 4. Mentorlar uchun 7 ta ochiq savol

1. Shu hafta 2–3 ta jurnalist, tahlilchi yoki bank/vazirlik xodimi bilan tanishtira olasizmi? Korxonalar soni statistikasidan ishda foydalanadiganlar kerak.
2. Bilasizmi, kimdir 2026-yildagi korxonalar soni rasmiy koʻrsatkichini notoʻgʻri talqin qilganmi? 1-yanvar relizida fermer xoʻjaliklarisiz 474,9 ming, 1-fevraldan boshlab esa fermerlar bilan 572,7 ming berilgan va bu oʻzgarish eʼlon qilinmagan.
3. Banklar, vazirliklar yoki investorlar korxonalar soni boʻyicha qaror qabul qilishda bugun qaysi maʼlumotdan foydalanadi?
4. Milliy statistika qoʻmitasining registr boʻlimiga qanday yondashgan maʼqul, ular taʼriflar oʻzgarishi jurnalini yordam deb qabul qiladimi yoki tanqid deb? Rasmiy xat yozish kerakmi yoki tanish orqali borish yaxshiroqmi?
5. “Rasmiy koʻrsatkich taʼrifi eʼlonsiz oʻzgargan” degan faktni ommaga qanday ohangda yetkazish kerak, toki bu statistika idorasiga hujum boʻlib koʻrinmasin?
6. Foydalanuvchilar uchun qaysi biri foydaliroq: veb-sahifa, taʼrif oʻzgarganda ogohlantirish yoki API?
7. Bunday vositani kim moliyalashtirishi mumkin: President Tech Award, IT Park, xalqaro donorlar yoki ommaviy axborot vositalari? Ariza berish tajribangiz bormi?

---

# Русская версия

**Открытые данные (одной строкой):** бесплатные, машиночитаемые официальные данные, которые можно повторно использовать по лицензии CC BY 4.0; наш источник: SIAT, портал Агентства статистики (siat.stat.uz).

## 1. Статус: план и факт

| План к чекпоинту 2 | Статус | Подтверждение |
|---|---|---|
| Django API отдаёт реальные данные | **Готово** | 7 эндпоинтов (PR #3) |
| `manage.py test` проходит | **Готово** | 15 тестов, OK (1 пропущен), 19 дек. |
| `scripts/check_data.py` проходит | **Готово** | Регионы = республика; зарегистрированные = действующие + недействующие; районы = область |
| React: заголовок, график по регионам, журнал изменений из API | **Готово** | PR #5, #8: главная (без фермеров и с ними), декодер «Какое это число?», графики запасов и потоков, журнал BK-001…BK-014, uz/ru/en |
| Экран «Какое это число?» | **Готово раньше плана** | `data/reported-figures.json` (PR #4) |
| Новый снимок SIAT (2026-M12) | **Готово** | PR #7: 678 323 = ряд 2148, 2026-M12 |
| Месячный национальный график (2138 и 2148) | **Ещё нет** | API готов, графика нет |
| Таблица районов в React | **Ещё нет** | API готов; есть в резервной `site/index.html` |
| Хостинг | **Ещё нет** | |
| Черновик презентации, `research/mentor-feedback.md` | **Ещё нет** | Вопросы менторам готовы |
| Интервью с пользователями (R5) | **Ещё нет** | Спрос не доказан |
| Резервное демо | **Работает** | `site/index.html` открывается офлайн |

## 2. Ключевые случаи

1. **Официальный заголовок без объявления стал включать фермеров (BK-013, подтверждено).** 1 янв. 2026: 474,9 тыс. «без фермерских и дехканских хозяйств»; 1 фев.: 572 666 с ними (из них 90 313 фермерских хозяйств), без пояснения. Поэтому цифры СМИ 2026 года (474 899, 601 276, 678 323) несопоставимы. Источник: релизы stat.uz за 1 янв. и 1 фев. 2026; SIAT 2138, 2148.
2. **Март 2023: минус 76 325 действующих за месяц (BK-004, наблюдается).** 572 021 → 495 696, зарегистрированных при этом больше. Похоже на перевод в «недействующие», а не на закрытия. Причина **не доказана**, SIAT не объясняет.
3. **2025: ликвидаций в 3,8 раза больше (BK-007, сообщается).** 37 708 в 2024 г., 142 811 в 2025 г. По сообщению buxgalter.uz (30.09.2025), Постановление КМ № 170 от 18.03.2025 упростило исключение компаний, неактивных более года. На lex.uz постановление не опубликовано. Это чистка реестра, а не волна банкротств.
4. **Скачок в ноябре 2026 (BK-011, наблюдается; объяснение сообщается).** Действующих без фермеров +30 443 за месяц (528 848 → 559 291) при обычных 4–11 тыс. Комитет объясняет это «в основном» возобновлением деятельности 34 910 предприятий (UzDaily). Почему они возобновили, **не доказано**.

Дополнительно (качество данных): ряд 2148 даёт одинаковое значение за январь и февраль 2026 во всех регионах (572 666) (BK-010).

## 3. Демо за 1 минуту

| Время | Экран | Что говорим |
|---|---|---|
| 0:00–0:10 | Главная | «Сколько в Узбекистане действующих предприятий? Два официальных ответа: 571 716 без фермеров, 678 323 с фермерами (1 дек. 2026, SIAT 2138 и 2148).» |
| 0:10–0:25 | Декодер «Какое это число?» | «Три цифры из СМИ и ряд, которому соответствует каждая. В феврале официальный заголовок без объявления включил фермеров.» |
| 0:25–0:40 | Регионы: запасы и потоки | «Выберите регион: в 2023 г. резко выросли недействующие, в 2025 г. ликвидаций в 3,8 раза больше. Это смена правил, а не кризис.» |
| 0:40–0:55 | Журнал изменений | «Каждый разрыв с источником и статусом: подтверждено, сообщается, наблюдается.» |
| 0:55–1:00 | Переключатель языка, источники | «Узбекский, русский, английский. Все цифры из открытых данных SIAT, CC BY 4.0.» |

Если приложение не работает: открыть `site/index.html` офлайн в том же порядке.

## 4. Семь открытых вопросов менторам

1. Можете ли вы на этой неделе познакомить нас с 2–3 журналистами, аналитиками или сотрудниками банков или министерств, которые используют статистику по числу предприятий в работе?
2. Знаете ли вы случаи, когда кто-то неверно истолковал официальный показатель числа предприятий в 2026 году? В релизе на 1 января было 474,9 тыс. без фермерских и дехканских хозяйств, а с 1 февраля 572,7 тыс. с ними, и это изменение не объявлялось.
3. Какие данные банки, министерства или инвесторы сегодня используют, когда принимают решения на основе числа предприятий?
4. Как лучше выйти на отдел регистра Национального статистического комитета, и воспримут ли они публичный журнал изменений определений как помощь или как критику? Официальное письмо или через знакомых?
5. Как подать публике факт «определение официального показателя изменилось без объявления», чтобы это не выглядело как нападка на статистическое ведомство?
6. Что полезнее пользователям: веб-страница, оповещения при изменении определений или API?
7. Кто может финансировать такой инструмент: President Tech Award, IT Park, международные доноры или СМИ? Есть ли у вас опыт подачи заявок?
