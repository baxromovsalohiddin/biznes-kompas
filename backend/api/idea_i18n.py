"""Uzbek and Russian text for the idea report.

The report is built in English, then translate_report() swaps every string
the code writes (titles, labels, notes, summaries, steps) for its Uzbek or
Russian form. Text copied from the data files (names of laws and measures,
their notes, tariff bases) is source text and stays as recorded.
Numbers are never translated or changed: patterns capture them as they are.
"""
from __future__ import annotations

import re

# ---------------------------------------------------------------------------
# Terms used inside longer strings (names, units, activities, posts)
# ---------------------------------------------------------------------------
TERMS = {
    # districts
    "Uchtepa": ("Uchtepa", "Учтепинский район"), "Bektemir": ("Bektemir", "Бектемирский район"),
    "Yunusabad": ("Yunusobod", "Юнусабадский район"), "Mirzo Ulugbek": ("Mirzo Ulug'bek", "Мирзо-Улугбекский район"),
    "Mirabad": ("Mirobod", "Мирабадский район"), "Shaykhantakhur": ("Shayxontohur", "Шайхантахурский район"),
    "Almazar": ("Olmazor", "Алмазарский район"), "Sergeli": ("Sergeli", "Сергелийский район"),
    "Yakkasaray": ("Yakkasaroy", "Яккасарайский район"), "Yashnabad": ("Yashnobod", "Яшнабадский район"),
    "Yangikhayot": ("Yangihayot", "Янгихаётский район"), "Chilanzar": ("Chilonzor", "Чиланзарский район"),
    # business types (lower case, as used in next steps)
    "cafe or coffee shop": ("kafe yoki qahvaxona", "кафе или кофейни"),
    "restaurant or canteen": ("restoran yoki oshxona", "ресторана или столовой"),
    "bakery or confectionery": ("novvoyxona yoki qandolatchilik", "пекарни или кондитерской"),
    "grocery or mini-market": ("oziq-ovqat do'koni", "продуктового магазина"),
    "clothing, phone or other non-food shop": ("nooziq-ovqat do'koni", "непродовольственного магазина"),
    "pharmacy": ("dorixona", "аптеки"),
    "barbershop or beauty salon": ("sartaroshxona yoki go'zallik saloni", "парикмахерской или салона красоты"),
    "it or software company": ("IT kompaniya", "IT-компании"),
    "training or tutoring centre": ("o'quv markazi", "учебного центра"),
    "private clinic or dental office": ("xususiy klinika", "частной клиники"),
    "hotel, hostel or guesthouse": ("mehmonxona yoki hostel", "гостиницы или хостела"),
    "car repair or car wash": ("avtoservis yoki avtomoyka", "автосервиса или автомойки"),
    "sewing, furniture or other small workshop": ("kichik ustaxona", "небольшого цеха"),
    # SIAT activities
    "Accommodation and food services": ("Yashash va ovqatlanish xizmatlari", "Услуги по проживанию и питанию"),
    "Manufacturing": ("Ishlab chiqarish", "Обрабатывающая промышленность"),
    "Wholesale and retail trade; repair of motor vehicles": ("Ulgurji va chakana savdo; avtomobillarni ta'mirlash", "Оптовая и розничная торговля; ремонт автомобилей"),
    "Wholesale and retail trade; repair of motor vehicles and motorcycles": ("Ulgurji va chakana savdo; avtomobil va mototsikllarni ta'mirlash", "Оптовая и розничная торговля; ремонт автомобилей и мотоциклов"),
    "Information and communication": ("Axborot va aloqa", "Информация и связь"),
    "Education": ("Ta'lim", "Образование"),
    "Health and social services": ("Sog'liqni saqlash va ijtimoiy xizmatlar", "Здравоохранение и социальные услуги"),
    "Health and Social Service Delivery": ("Sog'liqni saqlash va ijtimoiy xizmatlar", "Здравоохранение и социальные услуги"),
    "Other services": ("Boshqa xizmatlar", "Прочие услуги"),
    "Industrial production": ("Sanoat ishlab chiqarishi", "Промышленное производство"),
    # rent uses
    "catering": ("umumiy ovqatlanish", "общепит"), "trade": ("savdo", "торговля"), "services": ("xizmatlar", "услуги"),
    "office": ("ofis", "офис"), "production": ("ishlab chiqarish", "производство"), "other": ("boshqa", "прочее"),
    "warehouse": ("ombor", "склад"),
    # posts
    "Barista / cook": ("Barista / oshpaz", "Бариста / повар"), "Cashier / server": ("Kassir / ofitsiant", "Кассир / официант"),
    "Cook": ("Oshpaz", "Повар"), "Waiter": ("Ofitsiant", "Официант"), "Cashier": ("Kassir", "Кассир"),
    "Dishwasher": ("Idish yuvuvchi", "Посудомойщик"), "Baker": ("Novvoy", "Пекарь"), "Seller": ("Sotuvchi", "Продавец"),
    "Seller / cashier": ("Sotuvchi / kassir", "Продавец / кассир"), "Pharmacist": ("Farmatsevt", "Фармацевт"),
    "Hairdresser / master": ("Sartarosh / usta", "Парикмахер / мастер"), "Developer": ("Dasturchi", "Разработчик"),
    "Teacher": ("O'qituvchi", "Преподаватель"), "Administrator": ("Administrator", "Администратор"),
    "Doctor": ("Shifokor", "Врач"), "Nurse": ("Hamshira", "Медсестра"), "Receptionist": ("Qabulxona xodimi", "Администратор ресепшн"),
    "Mechanic / washer": ("Usta / yuvuvchi", "Механик / мойщик"), "Machine operator": ("Stanok operatori", "Оператор станка"),
    "Staff": ("Xodim", "Сотрудник"),
    # job offers
    "hospitality catering all roles": ("mehmondo'stlik va ovqatlanish, barcha lavozimlar", "гостеприимство и общепит, все должности"),
    "sales manager": ("savdo menejeri", "менеджер по продажам"),
    "seller consultant cashier": ("sotuvchi-maslahatchi, kassir", "продавец-консультант, кассир"),
    "call centre operator": ("call-markaz operatori", "оператор колл-центра"),
    # utilities
    "Electricity": ("Elektr energiyasi", "Электроэнергия"), "Natural gas": ("Tabiiy gaz", "Природный газ"),
    "Drinking water": ("Ichimlik suvi", "Питьевая вода"), "Sewerage": ("Kanalizatsiya", "Канализация"),
    "Heating": ("Issiqlik", "Отопление"), "Waste solid": ("Qattiq chiqindi", "Твёрдые отходы"),
    "Waste liquid": ("Suyuq chiqindi", "Жидкие отходы"), "Gas": ("Gaz", "Газ"), "Water": ("Suv", "Вода"),
    "Solid waste": ("Qattiq chiqindi", "Твёрдые отходы"),
    "assumption": ("taxmin", "допущение"), "user": ("siz kiritgan", "введено вами"),
    "observed asking price": ("e'londagi narx", "цена в объявлении"),
    "sole proprietor": ("YaTT", "ИП"), "LLC": ("MChJ", "ООО"),
    "fit-out and repairs": ("ta'mir", "ремонт"), "equipment": ("jihozlar", "оборудование"),
    "initial stock": ("boshlang'ich tovar", "начальный товар"), "cash reserve months": ("zaxira oylari", "месяцы резерва"),
}

UNITS = {
    "people": ("kishi", "чел."), "soum": ("so'm", "сум"), "firms": ("firma", "фирм"), "% of city": ("% shahar o'rtachasidan", "% от города"),
    "per 1,000": ("1000 kishiga", "на 1000"), "bn soum": ("mlrd so'm", "млрд сум"), "m²": ("m²", "м²"),
    "USD per m² per month": ("USD/m² oyiga", "USD/м² в месяц"), "soum per USD": ("so'm / USD", "сум за USD"),
    "soum per month": ("so'm oyiga", "сум в месяц"), "months": ("oy", "мес."), "% of revenue": ("% tushumdan", "% от выручки"),
    "soum a year": ("so'm yiliga", "сум в год"), "per 100": ("100 taga", "на 100"),
}

# Exact strings
EXACT = {
    # section titles
    "Similar places nearby": ("Yaqin atrofdagi o'xshash joylar", "Похожие места рядом"),
    "Rent": ("Ijara", "Аренда"), "Utilities": ("Kommunal xizmatlar", "Коммунальные услуги"),
    "Staff and wages": ("Xodimlar va ish haqi", "Персонал и зарплаты"),
    "Startup budget and runway": ("Boshlang'ich budjet va zaxira", "Стартовый бюджет и запас денег"),
    "Tax and legal form": ("Soliq va tashkiliy shakl", "Налоги и правовая форма"),
    "Registration steps and fees": ("Ro'yxatdan o'tish va yig'imlar", "Регистрация и сборы"),
    "Licences and rules": ("Litsenziya va qoidalar", "Лицензии и правила"),
    "Support measures that fit": ("Mos davlat yordami", "Подходящие меры поддержки"),
    "Benefits and support that fit": ("Mos imtiyozlar va davlat yordami", "Подходящие льготы и меры поддержки"),
    "Next steps": ("Keyingi qadamlar", "Следующие шаги"),
    "Data warnings and what is unknown": ("Ma'lumot ogohlantirishlari va noma'lum qiymatlar", "Предупреждения о данных и неизвестное"),
    # messages
    "We could not tell which kind of business this is. Pick the closest type.": (
        "Bu qanday biznes ekanini aniqlay olmadik. Eng yaqin turini tanlang.", "Не удалось понять вид бизнеса. Выберите ближайший."),
    "Which Tashkent district? Pick one to get the district profile and local rent.": (
        "Toshkentning qaysi tumani? Tuman profili va mahalliy ijara uchun tanlang.", "Какой район Ташкента? Выберите, чтобы получить профиль района и местную аренду."),
    # summaries
    "The register shows how many firms exist in this activity nationally and how many closed; it cannot tell how many are on your street.": (
        "Reestr bu faoliyatda butun mamlakatda nechta firma borligi va nechtasi yopilganini ko'rsatadi; ko'changizda nechta borligini ko'rsatmaydi.",
        "Реестр показывает, сколько фирм в этой деятельности по стране и сколько закрылось; сколько их на вашей улице, он не показывает."),
    "Tariffs are known; your bill is unknown until you enter expected usage.": (
        "Tariflar ma'lum; iste'molni kiritmaguningizcha to'lov noma'lum.", "Тарифы известны; счёт неизвестен, пока вы не введёте потребление."),
    "Self-employed status is closed to this activity, so start as a sole proprietor (1% turnover tax up to 1 bn soum) or an LLC (4%).": (
        "Bu faoliyat uchun o'zini o'zi band qilish yopiq, shuning uchun YaTT (1 mlrd so'mgacha 1% aylanma soliq) yoki MChJ (4%) sifatida boshlang.",
        "Самозанятость для этой деятельности закрыта, поэтому начните как ИП (1% с оборота до 1 млрд сум) или ООО (4%)."),
    "Sole proprietor pays 1% turnover tax up to 1 bn soum a year; an LLC pays 4% up to 5.28 bn soum.": (
        "YaTT yiliga 1 mlrd so'mgacha 1% aylanma soliq to'laydi; MChJ 5,28 mlrd so'mgacha 4% to'laydi.",
        "ИП платит 1% с оборота до 1 млрд сум в год; ООО — 4% до 5,28 млрд сум."),
    "Matching by business type and place is our own judgement from each measure's text, not a source.": (
        "Biznes turi va joy bo'yicha moslash har bir chora matnidan qilingan o'z bahoimiz, manba emas.",
        "Соответствие виду бизнеса и месту — наша оценка по тексту каждой меры, а не источник."),
    "All benefits and support measures": ("Barcha imtiyozlar va davlat yordami", "Все льготы и меры поддержки"),
    # labels
    "Share of Tashkent's population": ("Toshkent aholisidagi ulushi", "Доля в населении Ташкента"),
    "Wage compared with the Tashkent average": ("Ish haqi Toshkent o'rtachasiga nisbatan", "Зарплата к среднему по Ташкенту"),
    "Operating businesses registered in the district, 1 Jan 2026": ("Tumanda ro'yxatdagi faol korxonalar, 2026-yil 1-yanvar", "Действующие предприятия района, 1 янв. 2026"),
    "Registered businesses, 1 Jan 2026": ("Ro'yxatdan o'tgan korxonalar, 2026-yil 1-yanvar", "Зарегистрированные предприятия, 1 янв. 2026"),
    "New businesses in 2025": ("2025-yilda yangi korxonalar", "Новые предприятия в 2025 г."),
    "Operating businesses per 1,000 residents": ("1000 aholiga faol korxonalar", "Действующих предприятий на 1000 жителей"),
    "Rental services sold in the district, 2025": ("Tumanda sotilgan ijara xizmatlari, 2025", "Объём услуг аренды в районе, 2025"),
    "Inactive firms in the same activity, 1 Jan 2026": ("Shu faoliyatdagi nofaol firmalar, 2026-yil 1-yanvar", "Недействующие фирмы той же деятельности, 1 янв. 2026"),
    "Firms in the same activity liquidated in 2025": ("2025-yilda tugatilgan shu faoliyatdagi firmalar", "Ликвидировано фирм той же деятельности в 2025 г."),
    "Liquidated in 2025 per 100 operating on 1 Jan 2025": ("2025-yilda tugatilgan, 2025-yil 1-yanvardagi 100 ta faolga", "Ликвидировано в 2025 г. на 100 действующих на 1 янв. 2025"),
    "New small and medium businesses in Tashkent, Jan–Nov 2026": ("Toshkentda yangi kichik va o'rta korxonalar, 2026-yil yanvar–noyabr", "Новые малые и средние предприятия Ташкента, янв.–нояб. 2026"),
    "Floor area": ("Maydon", "Площадь"), "Rent rate": ("Ijara stavkasi", "Ставка аренды"), "Exchange rate": ("Valyuta kursi", "Курс валюты"),
    "Rent per month": ("Oylik ijara", "Аренда в месяц"), "Rent deposit": ("Ijara depoziti", "Депозит за аренду"),
    "Utilities per month": ("Oylik kommunal to'lov", "Коммунальные в месяц"),
    "Opening hours": ("Ish vaqti", "Часы работы"), "Total staff": ("Jami xodimlar", "Всего сотрудников"),
    "Gross payroll per month": ("Oylik ish haqi fondi (yalpi)", "Фонд оплаты труда в месяц (брутто)"),
    "Social tax (12%)": ("Ijtimoiy soliq (12%)", "Социальный налог (12%)"),
    "Employer cost per month": ("Ish beruvchining oylik xarajati", "Расходы работодателя в месяц"),
    "Net pay per employee after 12% income tax (at the wage above)": ("12% daromad solig'idan keyin xodimga qo'lga tegadigan (yuqoridagi ish haqida)", "На руки после 12% НДФЛ (при зарплате выше)"),
    "Minimum wage (reference)": ("Eng kam ish haqi (ma'lumot uchun)", "Минимальная зарплата (для справки)"),
    "Average wage in Tashkent, all activities (reference)": ("Toshkentda o'rtacha ish haqi, barcha faoliyatlar (ma'lumot uchun)", "Средняя зарплата в Ташкенте, все виды деятельности (для справки)"),
    "Self-employed status": ("O'zini o'zi band qilish maqomi", "Статус самозанятого"),
    "Legal form used in this report": ("Hisobotdagi tashkiliy shakl", "Правовая форма в отчёте"),
    "Turnover tax, sole proprietor (income up to 1 bn soum a year)": ("Aylanma soliq, YaTT (yiliga 1 mlrd so'mgacha)", "Налог с оборота, ИП (доход до 1 млрд сум в год)"),
    "Turnover tax, legal entity": ("Aylanma soliq, yuridik shaxs", "Налог с оборота, юрлицо"),
    "Turnover-tax ceiling (12,000 × BHM)": ("Aylanma soliq chegarasi (12 000 × BHM)", "Порог налога с оборота (12 000 × БРВ)"),
    "Above the ceiling: VAT + profit tax": ("Chegaradan yuqori: QQS + foyda solig'i", "Выше порога: НДС + налог на прибыль"),
    "Social tax on wages": ("Ish haqidan ijtimoiy soliq", "Социальный налог с зарплаты"),
    "Personal income tax on wages": ("Jismoniy shaxslar daromad solig'i", "НДФЛ с зарплаты"),
    "Optional simplified VAT for catering, trade, services": ("Ovqatlanish, savdo, xizmatlar uchun ixtiyoriy soddalashtirilgan QQS", "Добровольный упрощённый НДС для общепита, торговли, услуг"),
    "IT Park residents": ("IT Park rezidentlari", "Резиденты IT Park"),
    "Tax on your sales per month": ("Savdongizdan oylik soliq", "Налог с ваших продаж в месяц"),
    "Conflict in the rules": ("Qoidalarda ziddiyat", "Противоречие в правилах"),
    "BHM (base calculation amount)": ("BHM (bazaviy hisoblash miqdori)", "БРВ (базовая расчётная величина)"),
    "Step 1. Choose a legal form": ("1-qadam. Tashkiliy shaklni tanlang", "Шаг 1. Выберите правовую форму"),
    "Step 2. Register online": ("2-qadam. Onlayn ro'yxatdan o'ting", "Шаг 2. Зарегистрируйтесь онлайн"),
    "One-stop registration": ("Yagona darcha orqali ro'yxatdan o'tish", "Регистрация по принципу одного окна"),
    "State fee: sole proprietor (1 × BHM)": ("Davlat boji: YaTT (1 × BHM)", "Госпошлина: ИП (1 × БРВ)"),
    "State fee: LLC (1 × BHM)": ("Davlat boji: MChJ (1 × BHM)", "Госпошлина: ООО (1 × БРВ)"),
    "State fee: foreign-invested enterprise (10 × BHM)": ("Davlat boji: xorijiy investitsiyali korxona (10 × BHM)", "Госпошлина: предприятие с иностранными инвестициями (10 × БРВ)"),
    "Registration certificate issued in person (20% of BHM)": ("Ro'yxatdan o'tish guvohnomasi qog'ozda (BHM ning 20%)", "Свидетельство о регистрации лично (20% БРВ)"),
    "Maximum processing time, legal entity": ("Yuridik shaxs uchun eng uzoq ko'rib chiqish muddati", "Максимальный срок регистрации юрлица"),
    "Step 3. Bank account or e-wallet": ("3-qadam. Bank hisobi yoki elektron hamyon", "Шаг 3. Банковский счёт или электронный кошелёк"),
    "Step 4. Accept QR payments": ("4-qadam. QR to'lovlarni qabul qiling", "Шаг 4. Принимайте оплату по QR"),
    "Step 5. Licences or notices for your activity": ("5-qadam. Faoliyatingiz uchun litsenziya yoki xabarnoma", "Шаг 5. Лицензии или уведомления для вашей деятельности"),
    "Step 6. Choose the tax regime": ("6-qadam. Soliq rejimini tanlang", "Шаг 6. Выберите налоговый режим"),
    "Licence or permit for this activity": ("Bu faoliyat uchun litsenziya yoki ruxsatnoma", "Лицензия или разрешение для этой деятельности"),
    "Full licence list": ("Litsenziyalar to'liq ro'yxati", "Полный перечень лицензий"),
    "Utilities (not in the total above)": ("Kommunal (yuqoridagi jamiga kirmagan)", "Коммунальные (не входят в сумму выше)"),
    "Registration fee": ("Ro'yxatdan o'tish boji", "Сбор за регистрацию"),
    "Fit-out and repairs": ("Ta'mir va jihozlash", "Ремонт и отделка"), "Equipment": ("Jihozlar", "Оборудование"),
    "Initial stock": ("Boshlang'ich tovar", "Начальный товар"), "Cash reserve": ("Pul zaxirasi", "Денежный резерв"),
    "Startup budget": ("Boshlang'ich budjet", "Стартовый бюджет"),
    "Startup budget (known parts only)": ("Boshlang'ich budjet (faqat ma'lum qismlar)", "Стартовый бюджет (только известные части)"),
    "Break-even revenue per month": ("Zararsizlik uchun oylik tushum", "Выручка безубыточности в месяц"),
    "Monthly result at your revenue": ("Sizning tushumingizda oylik natija", "Результат в месяц при вашей выручке"),
    "Cash you have": ("Mavjud mablag'ingiz", "Ваши деньги"),
    "Cash left after the known startup costs": ("Ma'lum boshlang'ich xarajatlardan keyin qolgan pul", "Остаток после известных стартовых расходов"),
    "Months the money lasts at your revenue": ("Sizning tushumingizda pul necha oyga yetadi", "На сколько месяцев хватит денег при вашей выручке"),
    "Months the money lasts with no sales": ("Savdosiz pul necha oyga yetadi", "На сколько месяцев хватит денег без продаж"),
    "Runway": ("Pul yetadigan muddat", "Запас денег"),
    "Monthly costs we can count (payroll + rent + utilities)": ("Hisoblash mumkin bo'lgan oylik xarajat (ish haqi + ijara + kommunal)", "Расходы в месяц, которые можно посчитать (зарплаты + аренда + коммунальные)"),
    "Monthly costs we can count (payroll + rent)": ("Hisoblash mumkin bo'lgan oylik xarajat (ish haqi + ijara)", "Расходы в месяц, которые можно посчитать (зарплаты + аренда)"),
    "Your monthly rent": ("Sizning oylik ijarangiz", "Ваша аренда в месяц"),
    "Your rent per m²": ("Sizning 1 m² ijarangiz", "Ваша аренда за м²"),
    "your rent ÷ area ÷ exchange rate": ("ijarangiz ÷ maydon ÷ valyuta kursi", "ваша аренда ÷ площадь ÷ курс"),
    "Average rent rate (you did not enter a rent)": ("O'rtacha ijara stavkasi (siz ijara kiritmadingiz)", "Средняя ставка аренды (вы не ввели аренду)"),
    "Rent per month at the average rate": ("O'rtacha stavka bo'yicha oylik ijara", "Аренда в месяц по средней ставке"),
    "This is an average, not your rent. Enter your quote in 'Your numbers' to replace it.": (
        "Bu o'rtacha qiymat, sizning ijarangiz emas. Almashtirish uchun «Sizning raqamlaringiz»ga o'z narxingizni kiriting.",
        "Это среднее значение, а не ваша аренда. Введите свою цену в «Ваши числа», чтобы заменить его."),
    # values
    "Not available for this activity from 2026": ("2026-yildan bu faoliyat uchun mavjud emas", "С 2026 г. недоступен для этой деятельности"),
    "Sole proprietor": ("YaTT", "ИП"),
    "Sole proprietor or LLC (see Tax and legal form)": ("YaTT yoki MChJ (Soliq va tashkiliy shaklga qarang)", "ИП или ООО (см. «Налоги и правовая форма»)"),
    "my.gov.uz; sole proprietors can register remotely with biometrics": ("my.gov.uz; YaTT biometriya orqali masofadan ro'yxatdan o'tishi mumkin", "my.gov.uz; ИП может зарегистрироваться удалённо по биометрии"),
    "An e-wallet on the digital platform counts as a bank account for sole proprietors": ("YaTT uchun raqamli platformadagi elektron hamyon bank hisobi hisoblanadi", "Для ИП электронный кошелёк на цифровой платформе считается банковским счётом"),
    "Mandatory in retail from 1 Jan 2026; trade and services legal entities from 1 Jul 2026": ("Chakana savdoda 2026-yil 1-yanvardan, savdo va xizmat ko'rsatuvchi yuridik shaxslar uchun 2026-yil 1-iyuldan majburiy", "Обязательно в рознице с 1 янв. 2026, для юрлиц торговли и услуг — с 1 июля 2026"),
    "See Licences and rules": ("Litsenziya va qoidalarga qarang", "См. «Лицензии и правила»"),
    "Send notice to switch to 6% simplified VAT if it suits you (DP-100)": ("Mos bo'lsa, 6% soddalashtirilgan QQSga o'tish uchun xabarnoma yuboring (DP-100)", "Если подходит, подайте уведомление о переходе на упрощённый НДС 6% (DP-100)"),
    "12% VAT, 15% profit tax": ("12% QQS, 15% foyda solig'i", "НДС 12%, налог на прибыль 15%"),
    "6% of turnover, 0% profit tax": ("aylanmaning 6%, foyda solig'i 0%", "6% с оборота, налог на прибыль 0%"),
    "30 minutes": ("30 daqiqa", "30 минут"),
    "Sales cover costs: no burn": ("Savdo xarajatlarni qoplaydi", "Продажи покрывают расходы"),
    "Ask your bank about the confirmed support measures listed above; eligibility is decided by the bank or fund.": (
        "Yuqoridagi tasdiqlangan yordam choralari haqida bankingizdan so'rang; kim mos kelishini bank yoki jamg'arma hal qiladi.",
        "Спросите в банке о подтверждённых мерах поддержки выше; право на них определяет банк или фонд."),
    "Check the licence and notice rules for your activity on license.gov.uz before signing a lease.": (
        "Ijara shartnomasini imzolashdan oldin license.gov.uz da faoliyatingiz uchun litsenziya va xabarnoma qoidalarini tekshiring.",
        "Перед подписанием аренды проверьте правила лицензий и уведомлений для вашей деятельности на license.gov.uz."),
    "Collect equipment data sheets (kW, gas m³/h) and enter monthly kWh, gas and water to price utilities.": (
        "Jihozlar pasportlarini yig'ing (kVt, gaz m³/soat) va kommunal narxi uchun oylik kVt·soat, gaz va suvni kiriting.",
        "Соберите паспорта оборудования (кВт, газ м³/ч) и введите месячные кВт·ч, газ и воду, чтобы посчитать коммунальные."),
    "Estimate your gross margin and monthly revenue to see break-even and runway.": (
        "Zararsizlik va pul yetadigan muddatni ko'rish uchun yalpi marja va oylik tushumni baholang.",
        "Оцените валовую маржу и месячную выручку, чтобы увидеть безубыточность и запас денег."),
    "Get quotes for fit-out, equipment and first stock, and choose how many months of reserve you want.": (
        "Ta'mir, jihozlar va birinchi tovar uchun narx so'rang va necha oylik zaxira kerakligini tanlang.",
        "Запросите цены на ремонт, оборудование и первый товар и выберите, на сколько месяцев нужен резерв."),
    "Conflict in the rules ": ("Qoidalarda ziddiyat", "Противоречие в правилах"),
    # notes
    "2025 liquidations include a register clean-up of long-inactive firms (Resolution 170, log entry BK-007), not only failures.": (
        "2025-yilgi tugatishlarga uzoq vaqt nofaol firmalarni reestrdan tozalash ham kiradi (170-qaror, BK-007), faqat bankrotlik emas.",
        "Ликвидации 2025 г. включают чистку реестра от давно неактивных фирм (постановление 170, BK-007), а не только банкротства."),
    "40-hour week and 21 days minimum leave from the Labour Code (reported).": (
        "40 soatlik hafta va kamida 21 kunlik ta'til Mehnat kodeksidan (xabar qilingan).", "40-часовая неделя и минимум 21 день отпуска по Трудовому кодексу (по сообщениям)."),
    "A legal floor for leases, not market rent.": ("Ijara uchun qonuniy quyi chegara, bozor narxi emas.", "Законный минимум аренды, не рыночная цена."),
    "A legal floor, not market rent. No source maps districts to land-tax zones: ask the landlord for the zone and enter it.": (
        "Qonuniy quyi chegara, bozor narxi emas. Tumanlarni yer solig'i zonalariga bog'laydigan manba yo'q: zonani ijaraga beruvchidan so'rang va kiriting.",
        "Законный минимум, не рыночная цена. Нет источника, сопоставляющего районы с зонами земельного налога: узнайте зону у арендодателя и введите её."),
    "A loss: revenue is below break-even.": ("Zarar: tushum zararsizlik nuqtasidan past.", "Убыток: выручка ниже точки безубыточности."),
    "Check the 72-activity list (PQ-247 / PF-50); we could not read the full list.": (
        "72 ta faoliyat ro'yxatini tekshiring (PQ-247 / PF-50); to'liq ro'yxatni o'qiy olmadik.", "Проверьте список из 72 видов деятельности (PQ-247 / PF-50); полный список прочитать не удалось."),
    "Different definition from SIAT 697 (farms included). Nov–Dec 2026 jump is unexplained (log BK-011).": (
        "SIAT 697 dan boshqa ta'rif (fermerlar kiritilgan). 2026-yil noyabr–dekabrdagi sakrash izohsiz (BK-011).",
        "Другое определение, чем в SIAT 697 (фермерства включены). Скачок в нояб.–дек. 2026 не объяснён (BK-011)."),
    "Enter expected monthly revenue to compute it.": ("Hisoblash uchun kutilgan oylik tushumni kiriting.", "Введите ожидаемую месячную выручку, чтобы посчитать."),
    "Enter the cash you have to see how many months it lasts.": ("Necha oyga yetishini ko'rish uchun mavjud pulingizni kiriting.", "Введите сумму, которая у вас есть, чтобы увидеть, на сколько месяцев её хватит."),
    "Enter usage in the Utilities inputs.": ("Iste'molni kommunal maydonlariga kiriting.", "Введите потребление в полях «Коммунальные»."),
    "Enter your gross margin (share of each sale left after cost of goods).": (
        "Yalpi marjani kiriting (tovar tannarxidan keyin har bir savdodan qoladigan ulush).", "Введите валовую маржу (доля продажи после себестоимости товара)."),
    "OpenStreetMap is filled in by volunteers and misses places, so a low count is not proof of a gap. No official count of firms by activity per district exists (SIAT activity series are national only).": (
        "OpenStreetMap ko'ngillilar tomonidan to'ldiriladi va ba'zi joylar tushib qoladi, shuning uchun kam son bo'sh o'rin borligini isbotlamaydi. Tuman bo'yicha faoliyat turlari kesimida rasmiy son yo'q (SIAT faoliyat qatorlari faqat respublika bo'yicha).",
        "OpenStreetMap заполняют волонтёры, и часть мест пропущена, поэтому малое число не доказывает свободную нишу. Официального подсчёта фирм по видам деятельности в районах нет (ряды SIAT по видам деятельности только по республике)."),
    "Excludes small businesses and farms (SIAT note). A proxy for local spending power, not a wage for your staff.": (
        "Kichik biznes va fermer xo'jaliklari kirmaydi (SIAT izohi). Mahalliy xarid qobiliyatining ko'rsatkichi, xodimlaringiz ish haqi emas.",
        "Без малого бизнеса и фермерств (примечание SIAT). Показатель местной покупательной способности, а не зарплата ваших сотрудников."),
    "Job offers, not wages paid.": ("Vakansiyadagi taklif, to'langan ish haqi emas.", "Предложения в вакансиях, не выплаченные зарплаты."),
    "National, all firm sizes. Not a failure rate for new firms.": ("Respublika bo'yicha, barcha firmalar. Yangi firmalarning yopilish darajasi emas.", "По стране, все размеры фирм. Это не доля закрытия новых фирм."),
    "No official count of firms by activity per district exists (SIAT activity series are national only). Count rivals on a map or on foot.": (
        "Tuman bo'yicha faoliyat turidagi firmalar rasmiy soni yo'q (SIAT faoliyat qatorlari faqat respublika bo'yicha). Raqobatchilarni xaritada yoki piyoda sanang.",
        "Официального числа фирм по видам деятельности в районе нет (ряды SIAT по видам деятельности только по стране). Посчитайте конкурентов по карте или пешком."),
    "No public source gives this for a business type in Tashkent. Get quotes and enter them.": (
        "Toshkentda bu biznes turi uchun buni ochiq manba bermaydi. Narx so'rang va kiriting.", "Открытый источник не даёт эту сумму для такого бизнеса в Ташкенте. Запросите цены и введите их."),
    "No source gives typical electricity, gas or water use for this business type. Enter your expected monthly kWh, m³ of gas and water (from equipment data sheets or the landlord's past bills).": (
        "Bu biznes turi uchun odatiy elektr, gaz yoki suv iste'molini hech bir manba bermaydi. Kutilgan oylik kVt·soat, gaz va suv m³ ni kiriting (jihoz pasportlari yoki ijaraga beruvchining oldingi hisoblaridan).",
        "Ни один источник не даёт типичное потребление электроэнергии, газа или воды для такого бизнеса. Введите ожидаемые кВт·ч, м³ газа и воды в месяц (из паспортов оборудования или прошлых счетов арендодателя)."),
    "Not checked in our sources. Search the activity on license.gov.uz before you sign a lease.": (
        "Manbalarimizda tekshirilmagan. Ijarani imzolashdan oldin faoliyatni license.gov.uz da qidiring.", "В наших источниках не проверено. Найдите эту деятельность на license.gov.uz до подписания аренды."),
    "Only items 1–30 of Appendix 1 of Law ZRU-701 were read; appendices 2–3 and later amendments were not. Do not read 'no licence found' as 'no licence needed'.": (
        "ZRU-701 qonuni 1-ilovasining faqat 1–30-bandlari o'qildi; 2–3-ilovalar va keyingi o'zgarishlar o'qilmadi. «Litsenziya topilmadi» degani «litsenziya kerak emas» degani emas.",
        "Прочитаны только пункты 1–30 приложения 1 к закону ЗРУ-701; приложения 2–3 и поздние изменения — нет. «Лицензия не найдена» не значит «лицензия не нужна»."),
    "Removed activities include retail trade, hairdressing, drink preparation, home tutoring, auto repair. Register as a sole proprietor or LLC.": (
        "Chiqarilgan faoliyatlar orasida chakana savdo, sartaroshlik, ichimlik tayyorlash, uyda repetitorlik, avtota'mir bor. YaTT yoki MChJ sifatida ro'yxatdan o'ting.",
        "Среди исключённых: розничная торговля, парикмахерские услуги, приготовление напитков, репетиторство на дому, авторемонт. Регистрируйтесь как ИП или ООО."),
    "Sewerage volume taken equal to water volume (assumption). Missing usage counted as 0.": (
        "Kanalizatsiya hajmi suv hajmiga teng deb olingan (taxmin). Kiritilmagan iste'mol 0 deb hisoblangan.", "Объём канализации принят равным объёму воды (допущение). Невведённое потребление считается 0."),
    "Shopping centres typically ask 2–3 months (CMWP, reported); street premises vary.": (
        "Savdo markazlari odatda 2–3 oylik depozit so'raydi (CMWP, xabar qilingan); ko'chadagi binolarda turlicha.", "Торговые центры обычно просят 2–3 месяца (CMWP, по сообщениям); у уличных помещений по-разному."),
    "Starting value for this business type, not data. Change it.": ("Bu biznes turi uchun boshlang'ich qiymat, ma'lumot emas. O'zgartiring.", "Начальное значение для этого вида бизнеса, не данные. Измените его."),
    "Switch takes effect the month after notice; no input VAT credit.": ("O'tish xabarnomadan keyingi oydan kuchga kiradi; kirish QQS hisobga olinmaydi.", "Переход действует со следующего месяца после уведомления; без зачёта входящего НДС."),
    "Total value of rental services, not a rent per m². District values do not add up to the city total (gap 701.6 bn soum in 2025).": (
        "Ijara xizmatlarining umumiy qiymati, 1 m² ijara emas. Tumanlar yig'indisi shahar jamiga teng emas (2025-yilda farq 701,6 mlrd so'm).",
        "Общий объём услуг аренды, а не аренда за м². Сумма районов не равна итогу по городу (разрыв 701,6 млрд сум в 2025 г.)."),
    "Used as a starting value only. SIAT excludes small businesses, so small firms may pay less. Enter your own wage.": (
        "Faqat boshlang'ich qiymat. SIAT kichik biznesni hisobga olmaydi, kichik firmalar kamroq to'lashi mumkin. O'z ish haqingizni kiriting.",
        "Только начальное значение. SIAT не учитывает малый бизнес, малые фирмы могут платить меньше. Введите свою зарплату."),
    "Utilities not included, so the real break-even is higher.": ("Kommunal kirmagan, haqiqiy zararsizlik nuqtasi yuqoriroq.", "Коммунальные не включены, реальная безубыточность выше."),
    # sources
    "SIAT 246 district ÷ city": ("SIAT 246 tuman ÷ shahar", "SIAT 246 район ÷ город"),
    "your quote": ("sizning narxingiz", "ваша цена"),
    "cash left ÷ counted monthly costs": ("qolgan pul ÷ hisoblangan oylik xarajat", "остаток ÷ посчитанные расходы в месяц"),
    "revenue × margin − counted costs − sales tax": ("tushum × marja − hisoblangan xarajat − savdo solig'i", "выручка × маржа − посчитанные расходы − налог с продаж"),
    "your usage × tariff (+12% VAT where tariff excludes it)": ("iste'molingiz × tarif (tarifga kirmagan bo'lsa +12% QQS)", "ваше потребление × тариф (+12% НДС, если тариф без НДС)"),
    "Tashkent City Council 27 Dec 2025 × your area": ("Toshkent shahar Kengashi, 2025-yil 27-dekabr × maydoningiz", "Ташкентский городской Кенгаш, 27 дек. 2025 × ваша площадь"),
    "Central Bank of Uzbekistan official rate, 18 Dec 2026 (as used in planner.py); change it to the rate on your day": (
        "O'zbekiston Markaziy banki rasmiy kursi, 2026-yil 18-dekabr; o'z kuningizdagi kursga o'zgartiring", "Официальный курс ЦБ Узбекистана на 18 дек. 2026; замените на курс вашего дня"),
    # general warnings
    "SIAT wages exclude small businesses and farms, so the wage starting values may be higher than small firms pay.": (
        "SIAT ish haqlari kichik biznes va fermerlarni o'z ichiga olmaydi, shuning uchun boshlang'ich ish haqi kichik firmalar to'laydiganidan yuqori bo'lishi mumkin.",
        "Зарплаты SIAT не учитывают малый бизнес и фермерства, поэтому начальные зарплаты могут быть выше, чем платят малые фирмы."),
    "Commercial rents come from 70 HATA-entered listings on 19 Dec 2026 (asking prices; 289 OLX-imported listings dropped because OLX forbids reuse). Several come from the same agencies.": (
        "Tijorat ijarasi 2026-yil 19-dekabrdagi HATA'ning 70 ta e'lonidan olingan (so'ralgan narxlar; OLX qayta foydalanishni taqiqlagani uchun OLX'dan olingan 289 e'lon chiqarildi). Bir nechtasi bir xil agentliklardan.",
        "Коммерческая аренда взята из 70 объявлений HATA на 19 дек. 2026 (цены предложения; 289 объявлений из OLX исключены, так как OLX запрещает их использование). Несколько — от одних и тех же агентств."),
    "No official count of firms by activity per district exists; rival counts are national.": (
        "Tuman bo'yicha faoliyat turidagi firmalar rasmiy soni yo'q; raqobatchilar soni respublika bo'yicha.", "Официального числа фирм по видам деятельности в районах нет; данные о конкурентах — по стране."),
    "Utility tariffs are reported through one source (buxgalter.uz, 17 Dec 2026). The business heating tariff is about 2.2× its 2025 value; a newer water tariff may exist.": (
        "Kommunal tariflar bitta manbadan olingan (buxgalter.uz, 2026-yil 17-dekabr). Biznes uchun issiqlik tarifi 2025-yildagidan taxminan 2,2 baravar yuqori; yangiroq suv tarifi bo'lishi mumkin.",
        "Тарифы взяты из одного источника (buxgalter.uz, 17 дек. 2026). Тариф на отопление для бизнеса примерно в 2,2 раза выше уровня 2025 г.; может существовать более новый тариф на воду."),
    "The district category (1–5) of Tashkent districts is unknown, so category-based tax and loan benefits are not applied.": (
        "Toshkent tumanlarining toifasi (1–5) noma'lum, shuning uchun toifaga bog'liq soliq va kredit imtiyozlari qo'llanmagan.",
        "Категория (1–5) районов Ташкента неизвестна, поэтому льготы по налогам и кредитам по категориям не применены."),
    "Monthly operating-firm counts jump in Nov–Dec 2026 across activities; the cause is unconfirmed (log BK-011).": (
        "2026-yil noyabr–dekabrda faol firmalar oylik soni barcha faoliyatlarda sakraydi; sababi tasdiqlanmagan (BK-011).",
        "В нояб.–дек. 2026 месячное число действующих фирм скачет во всех видах деятельности; причина не подтверждена (BK-011)."),
    "SIAT 697 (without farms) and SIAT 2143 (with farms) use different definitions; do not compare them directly.": (
        "SIAT 697 (fermerlarsiz) va SIAT 2143 (fermerlar bilan) turli ta'riflarda; ularni to'g'ridan-to'g'ri solishtirmang.",
        "SIAT 697 (без фермерств) и SIAT 2143 (с фермерствами) используют разные определения; не сравнивайте их напрямую."),
    "Sole proprietors above 1 bn soum: ORQ-1108 (reported) and DP-100 conflict on which tax applies.": (
        "1 mlrd so'mdan oshgan YaTT: qaysi soliq qo'llanishi bo'yicha ORQ-1108 (xabar qilingan) va DP-100 bir-biriga zid.",
        "ИП с доходом выше 1 млрд сум: ORQ-1108 (по сообщениям) и DP-100 противоречат друг другу в том, какой налог применяется."),
    "Self-employed 100 mn soum exemption: Spot.uz says abolished, PQ-247 on lex.uz says it applies. Unresolved.": (
        "O'zini o'zi band qilganlar uchun 100 mln so'm imtiyozi: Spot.uz bekor qilingan deydi, lex.uz dagi PQ-247 amal qiladi deydi. Hal qilinmagan.",
        "Льгота 100 млн сум для самозанятых: Spot.uz пишет, что отменена, PQ-247 на lex.uz — что действует. Не решено."),
    "hh.uz's catering salary (2.65 mn soum, national, Jul–Sep 2025) is a weak source and far below SIAT's sector average.": (
        "hh.uz dagi ovqatlanish sohasi maoshi (2,65 mln so'm, respublika, 2025-yil iyul–sentabr) zaif manba va SIAT soha o'rtachasidan ancha past.",
        "Зарплата в общепите по hh.uz (2,65 млн сум, по стране, июль–сент. 2025) — слабый источник и намного ниже среднего по отрасли в SIAT."),
    "Sole proprietor above 1 bn soum: ORQ-1108 (as reported) moves them to VAT and profit tax, while DP-100 raised the general turnover ceiling to 12,000 x BHM. Which applies is unconfirmed.": (
        "1 mlrd so'mdan oshgan YaTT: ORQ-1108 (xabarlarga ko'ra) ularni QQS va foyda solig'iga o'tkazadi, DP-100 esa umumiy aylanma chegarasini 12 000 × BHM ga oshirgan. Qaysi biri qo'llanishi tasdiqlanmagan.",
        "ИП выше 1 млрд сум: ORQ-1108 (по сообщениям) переводит на НДС и налог на прибыль, а DP-100 поднял общий порог оборота до 12 000 × БРВ. Что применяется, не подтверждено."),
}

from .idea_i18n_titles import TITLES  # noqa: E402

EXACT.update(TITLES)

# Patterns with named groups. Group values are translated through TERMS when found there.
PATTERNS = [
    (r"District profile: (?P<d>.+)", "Tuman profili: {d}", "Профиль района: {d}"),
    (r"About (?P<d>[A-Z][\w' ]+)$", "{d} haqida", "Справка о районе: {d}"),
    (r"Population of (?P<d>.+), 1 Jan 2026", "{d} aholisi, 2026-yil 1-yanvar", "Население: {d}, 1 янв. 2026"),
    (r"Population, (?P<q>\d{4}-Q\d)", "Aholi, {q}", "Население, {q}"),
    (r"Average monthly wage, (?P<d>.+), Jan–Sep 2026", "O'rtacha oylik ish haqi, {d}, 2026-yil yanvar–sentabr", "Средняя зарплата, {d}, янв.–сент. 2026"),
    (r"(?P<p>\d+)% of the Tashkent average, rank (?P<n>\d+) of 12\. Excludes small businesses and farms \(SIAT note\)\. A proxy for local spending power, not a wage for your staff\.",
     "Toshkent o'rtachasining {p}%, 12 tumandan {n}-o'rin. Kichik biznes va fermer xo'jaliklari kirmaydi (SIAT izohi). Mahalliy xarid qobiliyati ko'rsatkichi, xodimlaringiz maoshi emas.",
     "{p}% от среднего по Ташкенту, {n}-е место из 12. Без малого бизнеса и фермерских хозяйств (примечание SIAT). Показатель местной покупательной способности, а не зарплата ваших сотрудников."),
    (r"Places already doing this across (?P<d>.+), as mapped on OpenStreetMap\. Mark your spot to see the nearest ones\.",
     "{d} bo'ylab shu ish bilan shug'ullanayotgan joylar, OpenStreetMap xaritasi bo'yicha. Eng yaqinlarini ko'rish uchun joyingizni belgilang.",
     "Места по всему району ({d}), которые уже этим занимаются, по данным OpenStreetMap. Отметьте свою точку, чтобы увидеть ближайшие."),
    (r"Walk past the places marked on the map in (?P<d>.+) and note what they charge; the map misses some places\.",
     "{d}da xaritada belgilangan joylarni aylanib chiqing va narxlarini yozib oling; xaritada ba'zi joylar yo'q.",
     "Обойдите отмеченные на карте места ({d}) и запишите их цены; на карте отмечены не все места."),
    (r"Rank (?P<n>\d+) of 12 districts by average wage\.", "O'rtacha ish haqi bo'yicha 12 tumandan {n}-o'rin.", "{n}-е место из 12 районов по средней зарплате."),
    (r"Tashkent average (?P<a>[\d.]+)\. Rank (?P<n>\d+) of 12 \(1 = most businesses per resident\)\. Counts where firms are registered, not where they trade\.",
     "Toshkent o'rtachasi {a}. 12 tumandan {n}-o'rin (1 = aholiga eng ko'p korxona). Firmalar ro'yxatdan o'tgan joy bo'yicha, savdo qiladigan joy bo'yicha emas.",
     "Среднее по Ташкенту {a}. {n}-е место из 12 (1 = больше всего фирм на жителя). Учитывается место регистрации, а не место работы."),
    (r"(?P<d>.+) has (?P<p>[\d,]+) residents \((?P<s>[\d.]+)% of Tashkent\) and (?P<o>[\d,]+) operating businesses on 1 Jan 2026\.",
     "{d}da {p} kishi yashaydi (Toshkentning {s}%) va 2026-yil 1-yanvarda {o} ta faol korxona bor.",
     "{d}: {p} жителей ({s}% Ташкента) и {o} действующих предприятий на 1 янв. 2026."),
    (r"Businesses like yours in (?P<d>.+)", "{d}da siznikiga o'xshash bizneslar", "Похожие бизнесы: {d}"),
    (r"Operating firms in '(?P<s>.+)', Uzbekistan, 1 Jan 2026", "'{s}' faoliyatidagi faol firmalar, O'zbekiston, 2026-yil 1-yanvar",
     "Действующие фирмы «{s}», Узбекистан, 1 янв. 2026"),
    (r"Operating firms, group '(?P<s>.+)', 1 Dec 2026 \(with farms\)", "Faol firmalar, '{s}' guruhi, 2026-yil 1-dekabr (fermerlar bilan)",
     "Действующие фирмы, группа «{s}», 1 дек. 2026 (с фермерствами)"),
    (r"People employed in '(?P<s>.+)' in Tashkent, 2025", "Toshkentda '{s}' sohasida bandlar, 2025", "Занятые в «{s}» в Ташкенте, 2025"),
    (r"Jan–Nov 2025: (?P<n>[\d,]+)\. All activities\.", "2025-yil yanvar–noyabr: {n}. Barcha faoliyatlar.", "Янв.–нояб. 2025: {n}. Все виды деятельности."),
    (r"(?P<a>[\d.]+) m² at (?P<r>[\d.]+) USD/m² comes to (?P<s>[\d,]+) soum a month \((?P<t>.+)\)\.",
     "{a} m², {r} USD/m² dan, oyiga {s} so'm ({t}).", "{a} м² по {r} USD/м² — {s} сум в месяц ({t})."),
    (r"HATA listings sample, 19 Dec 2026: median of (?P<n>\d+) (?P<d>.+) listings", "HATA e'lonlari, 2026-yil 19-dekabr: {d} bo'yicha {n} ta e'lon medianasi",
     "Выборка объявлений HATA, 19 дек. 2026: медиана {n} объявлений, {d}"),
    (r"HATA listings sample, 19 Dec 2026: Tashkent-wide median of (?P<n>\d+) listings", "HATA e'lonlari, 2026-yil 19-dekabr: Toshkent bo'yicha {n} ta e'lon medianasi",
     "Выборка объявлений HATA, 19 дек. 2026: медиана {n} объявлений по Ташкенту"),
    (r"Asking prices, not agreed rents\. Range (?P<a>[\d.]+)–(?P<b>[\d.]+) USD/m²\. Mixes shops, offices and warehouses\.",
     "So'ralgan narxlar, kelishilgan ijara emas. Oralig'i {a}–{b} USD/m². Do'kon, ofis va omborlar aralash.",
     "Цены предложения, а не согласованная аренда. Диапазон {a}–{b} USD/м². Магазины, офисы и склады вместе."),
    (r"Only (?P<n>\d+) listing\(s\) in this district, too few for a district median, so the city median is used\. Asking prices, not agreed rents\.",
     "Bu tumanda faqat {n} ta e'lon bor, tuman medianasi uchun kam, shuning uchun shahar medianasi olingan. So'ralgan narxlar, kelishilgan ijara emas.",
     "В районе только {n} объявл., слишком мало для медианы по району, поэтому взята медиана по городу. Цены предложения, не согласованная аренда."),
    (r"State minimum rent for '(?P<u>.+)' use, zones 1–5", "'{u}' uchun davlat belgilagan eng kam ijara, 1–5-zonalar", "Минимальная аренда для «{u}», зоны 1–5"),
    (r"State minimum rent, zone (?P<z>\d), use '(?P<u>.+)'", "Davlat belgilagan eng kam ijara, {z}-zona, '{u}'", "Минимальная аренда, зона {z}, «{u}»"),
    (r"A legal floor for leases, not market rent\. Your rent is below this floor: check the lease\.",
     "Ijara uchun qonuniy quyi chegara, bozor narxi emas. Ijarangiz bu chegaradan past: shartnomani tekshiring.",
     "Законный минимум аренды, не рыночная цена. Ваша аренда ниже минимума: проверьте договор."),
    (r"(?P<u>Electricity|Natural gas|Drinking water|Sewerage|Heating|Waste solid|Waste liquid) tariff, from (?P<d>[\d-]+)", "{u} tarifi, {d} dan", "Тариф: {u}, с {d}"),
    (r"(?P<u>Electricity|Natural gas|Drinking water|Sewerage|Heating|Waste solid|Waste liquid) tariff", "{u} tarifi", "Тариф: {u}"),
    (r"(?P<u>Electricity|Gas|Water|Sewerage|Solid waste) cost per month", "{u}, oyiga", "{u}, в месяц"),
    (r"You entered (?P<s>[\d,]+) soum a month for (?P<a>[\d.]+) m²\.", "Siz {a} m² uchun oyiga {s} so'm kiritdingiz.", "Вы ввели {s} сум в месяц за {a} м²."),
    (r"You did not enter a rent, so we used the average for (?P<d>.+): (?P<a>[\d.]+) m² at (?P<r>[\d.]+) USD/m² comes to (?P<s>[\d,]+) soum a month\.",
     "Siz ijara kiritmadingiz, shuning uchun {d} bo'yicha o'rtacha olindi: {a} m², {r} USD/m² dan, oyiga {s} so'm.",
     "Вы не ввели аренду, поэтому взято среднее по району ({d}): {a} м² по {r} USD/м² — {s} сум в месяц."),
    (r"You did not enter a rent, so we used the Tashkent average: (?P<a>[\d.]+) m² at (?P<r>[\d.]+) USD/m² comes to (?P<s>[\d,]+) soum a month\.",
     "Siz ijara kiritmadingiz, shuning uchun Toshkent bo'yicha o'rtacha olindi: {a} m², {r} USD/m² dan, oyiga {s} so'm.",
     "Вы не ввели аренду, поэтому взято среднее по Ташкенту: {a} м² по {r} USD/м² — {s} сум в месяц."),
    (r"Utilities come to (?P<s>[\d,]+) soum a month from the usage you entered\.", "Kiritgan iste'molingiz bo'yicha kommunal oyiga {s} so'm.",
     "По введённому потреблению коммунальные — {s} сум в месяц."),
    (r"(?P<h>[\d.]+) h × (?P<d>[\d.]+) days a week", "{h} soat × haftada {d} kun", "{h} ч × {d} дн. в неделю"),
    (r"(?P<p>.+): staff needed", "{p}: kerakli xodimlar", "{p}: нужно сотрудников"),
    (r"(?P<p>.+): gross wage each", "{p}: har biriga yalpi ish haqi", "{p}: зарплата брутто каждому"),
    (r"(?P<p>.+): wage below the minimum wage \((?P<m>[\d,]+) soum\)\.", "{p}: ish haqi eng kam ish haqidan past ({m} so'm).", "{p}: зарплата ниже минимальной ({m} сум)."),
    (r"(?P<n>\d+) at once \((?P<t>\w+)\) × (?P<h>[\d.]+) h × (?P<d>[\d.]+) days ÷ \(40 h × \(1 − 21/365 leave\)\)",
     "bir vaqtda {n} ({t}) × {h} soat × {d} kun ÷ (40 soat × (1 − 21/365 ta'til))", "{n} одновременно ({t}) × {h} ч × {d} дн. ÷ (40 ч × (1 − 21/365 отпуск))"),
    (r"SIAT 506, (?P<q>\d{4}-Q\d), national average for '(?P<s>.+)'", "SIAT 506, {q}, '{s}' bo'yicha respublika o'rtachasi", "SIAT 506, {q}, среднее по стране для «{s}»"),
    (r"Advertised salary on hh\.uz: (?P<j>.+) \(reference\)", "hh.uz dagi taklif qilingan maosh: {j} (ma'lumot uchun)", "Предлагаемая зарплата на hh.uz: {j} (для справки)"),
    (r"(?P<n>\d+) people to cover (?P<h>[\d.]+) h × (?P<d>[\d.]+) days; employer cost (?P<s>[\d,]+) soum a month\.",
     "{h} soat × {d} kunni qoplash uchun {n} kishi; ish beruvchi xarajati oyiga {s} so'm.",
     "{n} чел., чтобы закрыть {h} ч × {d} дн.; расходы работодателя {s} сум в месяц."),
    (r"turnover tax (?P<r>\d+)% on (?P<s>[\d,]+) soum revenue", "{s} so'm tushumdan {r}% aylanma soliq", "налог с оборота {r}% с выручки {s} сум"),
    (r"general regime \(VAT 12% without input credit \+ 15% profit tax\) - simplified on (?P<s>[\d,]+) soum revenue",
     "umumiy rejim (kirish QQS hisobisiz 12% QQS + 15% foyda solig'i), soddalashtirilgan, {s} so'm tushumdan",
     "общий режим (НДС 12% без зачёта + налог на прибыль 15%), упрощённо, с выручки {s} сум"),
    (r"Registering as an? (?P<f>sole proprietor|LLC) costs (?P<s>[\d,]+) soum in state fee \(1 × BHM\)\.",
     "{f} sifatida ro'yxatdan o'tish davlat boji {s} so'm (1 × BHM).", "Регистрация как {f} стоит {s} сум госпошлины (1 × БРВ)."),
    (r"(?P<n>\d+) sourced rules found for this activity; gaps are listed as unknown\.", "Bu faoliyat uchun manbali {n} ta qoida topildi; bo'shliqlar noma'lum deb ko'rsatilgan.",
     "Найдено правил с источниками: {n}; пробелы отмечены как неизвестные."),
    (r"(?P<a>\d+) benefits fit this activity in Tashkent \((?P<b>\d+) confirmed on lex\.uz\), plus (?P<d>\d+) rule or cost changes to know; (?P<c>\d+) more may not apply and are marked 'check first'\.",
     "Toshkentda bu faoliyatga {a} ta imtiyoz mos ({b} tasi lex.uz da tasdiqlangan), yana {d} ta qoida yoki xarajat o'zgarishini bilish kerak; yana {c} tasi mos kelmasligi mumkin va «avval tekshiring» deb belgilangan.",
     "Подходят льгот: {a} ({b} подтверждены на lex.uz), плюс изменений правил и расходов: {d}; ещё {c} могут не применяться и помечены «сначала проверьте»."),
    (r"(?P<a>\d+) benefits and (?P<b>\d+) rule or cost changes, each with who it is for, where it applies and its source\.",
     "{a} ta imtiyoz va {b} ta qoida yoki xarajat o'zgarishi: har biri kim uchun, qayerda amal qilishi va manbasi bilan.",
     "Льгот: {a}, изменений правил и расходов: {b}; у каждой указано, для кого, где действует и источник."),
    (r"CHECK FIRST: may not apply in Tashkent\. (?P<r>.*)", "AVVAL TEKSHIRING: Toshkentga tegishli bo'lmasligi mumkin. {r}", "СНАЧАЛА ПРОВЕРЬТЕ: может не действовать в Ташкенте. {r}"),
    (r"Cash reserve \((?P<n>[\d.]+) months of counted costs\)", "Pul zaxirasi (hisoblangan xarajatning {n} oyi)", "Денежный резерв ({n} мес. посчитанных расходов)"),
    (r"Missing: (?P<l>.+)\. The real total is higher\.", "Yetishmaydi: {l}. Haqiqiy jami yuqoriroq.", "Не хватает: {l}. Реальная сумма выше."),
    (r"counted costs ÷ \(gross margin (?P<m>\d+)% − sales tax (?P<t>[\d.]+)%\)", "hisoblangan xarajat ÷ (yalpi marja {m}% − savdo solig'i {t}%)",
     "посчитанные расходы ÷ (валовая маржа {m}% − налог с продаж {t}%)"),
    (r"Known one-off costs (?P<a>[\d,]+) soum and counted monthly costs (?P<b>[\d,]+) soum\.(?: Break-even at (?P<c>[\d,]+) soum of sales a month\.)?",
     "Ma'lum bir martalik xarajat {a} so'm, hisoblangan oylik xarajat {b} so'm.{c_uz}", "Известные разовые расходы {a} сум, посчитанные расходы в месяц {b} сум.{c_ru}"),
    (r"Get 3 rent quotes for (?P<t>.+) premises in (?P<d>.+) and enter the best rate\. Ask the landlord for the land-tax zone\.",
     "{d}da {t} uchun 3 ta ijara taklifini oling va eng yaxshi stavkani kiriting. Ijaraga beruvchidan yer solig'i zonasini so'rang.",
     "Получите 3 предложения аренды для {t} в районе {d} и введите лучшую ставку. Спросите у арендодателя зону земельного налога."),
    (r"Count rivals within walking distance in (?P<d>.+): no official district count by activity exists\.",
     "{d}da piyoda masofadagi raqobatchilarni sanang: tuman bo'yicha rasmiy son yo'q.", "Посчитайте конкурентов в пешей доступности ({d}): официального подсчёта по районам нет."),
    (r"Register on my\.gov\.uz \(1 × BHM = (?P<s>[\d,]+) soum\) and set up QR payments\.", "my.gov.uz da ro'yxatdan o'ting (1 × BHM = {s} so'm) va QR to'lovni sozlang.",
     "Зарегистрируйтесь на my.gov.uz (1 × БРВ = {s} сум) и подключите оплату по QR."),
    (r"(?P<n>\d+) things to do, starting with the gaps this report could not fill\.", "{n} ta ish, hisobot to'ldira olmagan bo'shliqlardan boshlab.",
     "Дел: {n}, начиная с пробелов, которые отчёт не смог заполнить."),
    (r"(?P<n>\d+) values in this report are unknown and were left empty rather than guessed\.", "Hisobotdagi {n} ta qiymat noma'lum va taxmin qilinmay bo'sh qoldirildi.",
     "Значений неизвестно: {n}; они оставлены пустыми, а не угаданы."),
    (r"(?P<a>[\d,]+) – (?P<b>[\d,]+)", "{a} – {b}", "{a} – {b}"),
]
_COMPILED = [(re.compile("^" + p + "$", re.S), uz, ru) for p, uz, ru in PATTERNS]


def _term(v: str | None, i: int) -> str:
    if v is None:
        return ""
    if v in TERMS:
        return TERMS[v][i]
    if ", " in v and all(x in TERMS for x in v.split(", ")):  # lists like "equipment, initial stock"
        return ", ".join(TERMS[x][i] for x in v.split(", "))
    return v


def tr(text, lang: str):
    if not isinstance(text, str) or lang not in ("uz", "ru") or not text:
        return text
    i = 0 if lang == "uz" else 1
    if text in EXACT:
        return EXACT[text][i]
    if text in TERMS:
        return TERMS[text][i]
    for rx, uz, ru in _COMPILED:
        m = rx.match(text)
        if m:
            g = {k: _term(v, i) for k, v in m.groupdict().items()}
            c = m.groupdict().get("c")
            g["c_uz"] = f" Zararsizlik nuqtasi oyiga {c} so'm savdo." if c else ""
            g["c_ru"] = f" Безубыточность при продажах {c} сум в месяц." if c else ""
            return (uz if i == 0 else ru).format(**g)
    if re.match(r"^[\d.,]+ ", text):
        out = _inline(text, i)
        # Only use it when no English words remain; a half-translated line reads worse.
        if not re.search(r"\b[a-z]{3,}\b", out.replace("so'm", "").replace("soat", "").replace("kVt", "").replace("oyiga", "").replace("tonna", "")
                         .replace("kun", "").replace("bilan", "").replace("QQSsiz", "").replace("ekspluatatsiya", "").replace("xarajatlarisiz", "")):
            return out
    return text


INLINE = [  # unit phrases inside sourced values such as "1,100.00 soum per kWh incl. VAT"
    ("USD per m2 per month", "USD/m² oyiga", "USD/м² в месяц"), (", excl. VAT and operating costs", ", QQS va ekspluatatsiya xarajatlarisiz", ", без НДС и эксплуатационных расходов"),
    ("incl. VAT", "QQS bilan", "с НДС"), ("excl. VAT", "QQSsiz", "без НДС"), (" to ", " – ", " – "),
    ("soum per kWh", "so'm/kVt·soat", "сум/кВт·ч"), ("soum per m3", "so'm/m³", "сум/м³"), ("soum per tonne", "so'm/tonna", "сум/т"),
    ("soum per Gcal", "so'm/Gkal", "сум/Гкал"), ("soum", "so'm", "сум"), ("times BHM", "× BHM", "× БРВ"), ("days", "kun", "дн."),
]


def _inline(text: str, i: int) -> str:
    for en, uz, ru in INLINE:
        text = text.replace(en, uz if i == 0 else ru)
    return text


def tr_unit(unit, lang):
    if lang in ("uz", "ru") and unit in UNITS:
        return UNITS[unit][0 if lang == "uz" else 1]
    return unit


_EN = re.compile(r"\b(the|and|of|for|with|not|from|per|only|are|by)\b")


def translate_report(report: dict, lang: str) -> dict:
    if lang not in ("uz", "ru"):
        return report
    if "message" in report:
        report["message"] = tr(report["message"], lang)
    for s in report.get("sections", []):
        for k in ("title", "summary", "note"):
            if s.get(k):
                s[k] = tr(s[k], lang)
        if s.get("warnings"):
            s["warnings"] = [tr(w, lang) for w in s["warnings"]]
        if s.get("unknowns"):
            s["unknowns"] = [": ".join(tr(p, lang) for p in u.split(": ", 1)) for u in s["unknowns"]]
        for it in s["items"]:
            for k in ("label", "value", "source", "note"):
                if isinstance(it.get(k), str):
                    it[k] = tr(it[k], lang)
            # Text copied from laws and data files stays in English; flag it so the page can say so.
            if any(isinstance(it.get(k), str) and _EN.search(it[k]) for k in ("label", "value", "note", "who")):
                it["source_lang"] = "en"
            if it.get("unit"):
                it["unit"] = tr_unit(it["unit"], lang)
    return report
