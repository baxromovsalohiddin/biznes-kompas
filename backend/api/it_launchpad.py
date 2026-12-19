"""IT Launchpad calculation engine for Biznes Kompas.

Provides accurate, sourced calculations for launching an IT company in
Tashkent City and Tashkent Region:
  1. Office rental vs 0-to-1 construction costs by district (OLX/market medians).
  2. Monthly utility rates (Electricity, Heating, Water, B2B Internet, Cleaning).
  3. Team planning: key IT roles, realistic market salaries (Tashkent 2025-2026),
     and optimal team composition for a given budget.
  4. Government tax benefits & legal exemptions (IT Park vs Regular LLC: VAT 0% vs 12%,
     Social Tax 0% vs 12%, PIT 7.5% vs 12%, Corp Tax 0% vs 15%) with lex.uz citations.
  5. Full startup budget smeta (CAPEX + OPEX + Runway simulation).
  6. Verified references and sources cited for user trust.
"""
from __future__ import annotations

import os
from typing import Any

USD_TO_UZS = 12850  # Central Bank of Uzbekistan baseline rate

# Official legal & regulatory citations
SOURCES = [
    {
        "id": "pf-5099",
        "title_uz": "O'zbekiston Respublikasi Prezidentining PF-5099-son Farmoni",
        "title_ru": "Указ Президента Республики Узбекистан № УП-5099",
        "title_en": "Decree of the President of Uzbekistan No. UP-5099",
        "details_uz": "Axborot texnologiyalari sohasini tubdan rivojlantirish va IT Park rezidentlari uchun soliq va bojxona imtiyozlari.",
        "details_ru": "Коренное развитие сферы информационных технологий и налоговые/таможенные льготы для резидентов IT Park.",
        "details_en": "Comprehensive development of IT sector and tax/customs exemptions for IT Park residents.",
        "url": "https://lex.uz/docs/3252542",
        "type": "law",
    },
    {
        "id": "pf-25",
        "title_uz": "O'zbekiston Respublikasi Prezidentining PF-25-son Farmoni (01.02.2024)",
        "title_ru": "Указ Президента Республики Узбекистан № УП-25 (01.02.2024)",
        "title_en": "Decree of the President of Uzbekistan No. UP-25 (01.02.2024)",
        "details_uz": "IT Park rezidentligi imtiyozlarini 2040-yilgacha uzaytirish va eksport qiluvchi IT kompaniyalarni qo'llab-quvvatlash.",
        "details_ru": "Продление льгот резидентов IT Park до 2040 года и поддержка экспортирующих IT-компаний.",
        "details_en": "Extension of IT Park resident incentives until 2040 and support for exporting IT enterprises.",
        "url": "https://lex.uz/docs/6786043",
        "type": "law",
    },
    {
        "id": "soliq-code",
        "title_uz": "O'zbekiston Respublikasi Soliq Kodeksi (380, 483-moddalar)",
        "title_ru": "Налоговый Кодекс Республики Узбекистан (Статьи 380, 483)",
        "title_en": "Tax Code of the Republic of Uzbekistan (Articles 380, 483)",
        "details_uz": "IT Park rezident xodimlari uchun JShODS stavkasini 7.5% qilib belgilash hamda foyda va QQSdan ozod qilish.",
        "details_ru": "Установление ставки НДФЛ 7.5% для сотрудников резидентов IT Park, освобождение от налога на прибыль и НДС.",
        "details_en": "7.5% flat PIT rate for IT Park resident employees, zero corporate income tax and VAT exemptions.",
        "url": "https://lex.uz/docs/4674902",
        "type": "law",
    },
    {
        "id": "vmq-589",
        "title_uz": "Vazirlar Mahkamasining 589-son Qarori (15.07.2019)",
        "title_ru": "Постановление Кабинета Министров № 589 (15.07.2019)",
        "title_en": "Cabinet of Ministers Resolution No. 589 (15.07.2019)",
        "details_uz": "IT Park rezidenti maqomini olish tartibi hamda rezidentlarning 1% miqdoridagi ajratma to'lash shartlari.",
        "details_ru": "Порядок получения статуса резидента IT Park и условия уплаты 1% отчисления резидентами.",
        "details_en": "Procedure for acquiring IT Park residency status and 1% gross revenue contribution terms.",
        "url": "https://lex.uz/docs/4422227",
        "type": "law",
    },
    {
        "id": "energy-tariffs",
        "title_uz": "O'zbekiston Respublikasi Energetika vazirligi yuridik shaxslar tarifi (2024-2026)",
        "title_ru": "Тарифы Министерства энергетики РУз для юридических лиц (2024-2026)",
        "title_en": "Ministry of Energy of Uzbekistan legal entity utility tariffs (2024-2026)",
        "details_uz": "Yuridik shaxslar uchun 1 kVt/soat elektr energiyasi narxi 1 000 so'm (II guruh).",
        "details_ru": "Стоимость электроэнергии для юридических лиц 1 000 сум за 1 кВт·ч (II группа).",
        "details_en": "Electricity tariff for legal entities set at 1,000 UZS per kWh (Group II).",
        "url": "https://minenergy.uz",
        "type": "utility_tariff",
    },
    {
        "id": "real-estate-market",
        "title_uz": "Toshkent shahri va viloyati tijorat ko'chmas mulk bozor statistikasi (OLX, Uybor medianalari)",
        "title_ru": "Статистика коммерческой недвижимости Ташкента и области (медианы OLX, Uybor)",
        "title_en": "Tashkent City & Region commercial real estate market median data (OLX, Uybor aggregators)",
        "details_uz": "2025–2026 yillardagi yuridik ofislar ijarasi va tijorat yer maydonlari bo'yicha real bozor ko'rsatkichlari.",
        "details_ru": "Реальные рыночные показатели аренды офисов и коммерческой земли за 2025–2026 гг.",
        "details_en": "Actual 2025–2026 market statistics for office space leases and commercial land auctions.",
        "url": "https://olx.uz/nedvizhimost/arenda-pomesheniy/tashkent/",
        "type": "market_data",
    },
    {
        "id": "it-salaries-stats",
        "title_uz": "O'zbekiston IT mehnat bozori maoshlar statistikasi (Tashkent IT Market 2025-2026)",
        "title_ru": "Статистика зарплат IT-рынка Узбекистана (Tashkent IT Market 2025-2026)",
        "title_en": "Uzbekistan IT labor market salary statistics (Tashkent IT Market 2025-2026)",
        "details_uz": "Toshkent shahridagi Senior, Middle, Junior dasturchilar hamda IT mutaxassislarning o'rtacha sof oylik maoshlari.",
        "details_ru": "Средние чистые месячные зарплаты Senior, Middle, Junior разработчиков и IT-специалистов в Ташкенте.",
        "details_en": "Average net monthly salaries for Senior, Middle, Junior software engineers and IT staff in Tashkent.",
        "url": "https://it-park.uz",
        "type": "market_data",
    },
]

# Office real estate rates for Tashkent City and Tashkent Region
DISTRICT_OFFICE_RATES = [
    # Tashkent City Central / Financial Districts
    {
        "code": "1726266",  # Mirobod
        "region_code": "1726",
        "name_uz": "Mirobod tumani",
        "name_ru": "Мирабадский район",
        "name_en": "Mirabad District",
        "category": "city_center",
        "class": "A / B+",
        "rent_usd_m2": 24.0,
        "fitout_usd_m2": 160.0,
        "land_sotix_usd": 32000.0,
        "description_uz": "Toshkentning asosiy moliyaviy markazi. A-klass biznes markazlar va elita ofislar.",
        "description_ru": "Главный финансовый центр Ташкента. Бизнес-центры класса A и элитные офисы.",
        "description_en": "Primary financial hub of Tashkent. Class A business centers and prime spaces.",
    },
    {
        "code": "1726287",  # Yakkasaroy
        "region_code": "1726",
        "name_uz": "Yakkasaroy tumani",
        "name_ru": "Яккасарайский район",
        "name_en": "Yakkasaray District",
        "category": "city_center",
        "class": "A / B+",
        "rent_usd_m2": 22.0,
        "fitout_usd_m2": 150.0,
        "land_sotix_usd": 28000.0,
        "description_uz": "Rivojlangan infratuzilma va biznes markazlar konsentratsiyasi yuqori hudud.",
        "description_ru": "Развитая инфраструктура и высокая концентрация бизнес-центров.",
        "description_en": "Highly developed infrastructure with high concentration of business centers.",
    },
    {
        "code": "1726294",  # Shayxontohur
        "region_code": "1726",
        "name_uz": "Shayxontohur tumani",
        "name_ru": "Шайхантахурский район",
        "name_en": "Shaykhantakhur District",
        "category": "city_center",
        "class": "A / B+",
        "rent_usd_m2": 21.0,
        "fitout_usd_m2": 145.0,
        "land_sotix_usd": 26000.0,
        "description_uz": "Tashkent City hududiga tutash markaziy biznes rayoni.",
        "description_ru": "Центральный деловой район, прилегающий к зоне Tashkent City.",
        "description_en": "Central business district adjacent to Tashkent City zone.",
    },
    # Tashkent City Tech / Active Hubs
    {
        "code": "1726269",  # Mirzo Ulug'bek
        "region_code": "1726",
        "name_uz": "Mirzo Ulug'bek tumani",
        "name_ru": "Мирзо-Улугбекский район",
        "name_en": "Mirzo Ulugbek District",
        "category": "city_tech_hub",
        "class": "B / B+",
        "rent_usd_m2": 16.0,
        "fitout_usd_m2": 130.0,
        "land_sotix_usd": 22000.0,
        "description_uz": "O'zbekistonning asosiy IT klasteri! IT Park qarargohi va texnoparklar markazi.",
        "description_ru": "Главный IT-кластер Узбекистана! Штаб-квартира IT Park и центр технопарков.",
        "description_en": "Uzbekistan's primary IT cluster! IT Park headquarters and tech park center.",
    },
    {
        "code": "1726273",  # Yunusobod
        "region_code": "1726",
        "name_uz": "Yunusobod tumani",
        "name_ru": "Юнусабадский район",
        "name_en": "Yunusabad District",
        "category": "city_tech_hub",
        "class": "B / B+",
        "rent_usd_m2": 15.0,
        "fitout_usd_m2": 125.0,
        "land_sotix_usd": 20000.0,
        "description_uz": "Metro infratuzilmasi a'lo darajada bo'lgan va IT mutaxassislar gavjum tuman.",
        "description_ru": "Район с отличной инфраструктурой метро и высокой плотностью IT-кадров.",
        "description_en": "District with excellent metro connectivity and high density of IT talent.",
    },
    {
        "code": "1726277",  # Chilonzor
        "region_code": "1726",
        "name_uz": "Chilonzor tumani",
        "name_ru": "Чиланзарский район",
        "name_en": "Chilanzar District",
        "category": "city_tech_hub",
        "class": "B / B-",
        "rent_usd_m2": 14.0,
        "fitout_usd_m2": 120.0,
        "land_sotix_usd": 18000.0,
        "description_uz": "Hamyonbop ijaralar va transport qulayligiga ega yirik tuman.",
        "description_ru": "Крупный район с доступной арендой и хорошей транспортной связностью.",
        "description_en": "Large district offering affordable office space and great transport access.",
    },
    # Tashkent City Secondary / Outer Districts
    {
        "code": "1726290",  # Yashnobod
        "region_code": "1726",
        "name_uz": "Yashnobod tumani",
        "name_ru": "Яшнабадский район",
        "name_en": "Yashnabad District",
        "category": "city_outer",
        "class": "B- / C",
        "rent_usd_m2": 11.0,
        "fitout_usd_m2": 110.0,
        "land_sotix_usd": 15000.0,
        "description_uz": "Tez rivojlanayotgan yangi sanoat va IT ofis zonalari.",
        "description_ru": "Быстро развивающиеся новые офисные и индустриальные зоны.",
        "description_en": "Rapidly growing office and light tech spaces with lower rent rates.",
    },
    {
        "code": "1726284",  # Sergeli
        "region_code": "1726",
        "name_uz": "Sergeli tumani",
        "name_ru": "Сергелийский район",
        "name_en": "Sergeli District",
        "category": "city_outer",
        "class": "B- / C",
        "rent_usd_m2": 10.0,
        "fitout_usd_m2": 100.0,
        "land_sotix_usd": 14000.0,
        "description_uz": "Ustki metro liniyasi va yangi binolar tufayli samarali variant.",
        "description_ru": "Эффективный вариант благодаря надземному метро и новым зданиям.",
        "description_en": "Cost-effective location with overground metro access and modern spaces.",
    },
    {
        "code": "1726280",  # Olmazor
        "region_code": "1726",
        "name_uz": "Olmazor tumani",
        "name_ru": "Алмазарский район",
        "name_en": "Olmazar District",
        "category": "city_outer",
        "class": "B- / C",
        "rent_usd_m2": 10.0,
        "fitout_usd_m2": 100.0,
        "land_sotix_usd": 13500.0,
        "description_uz": "Universitetlar va OTMlarga yaqin hamyonbop joylashuv.",
        "description_ru": "Доступное расположение рядом с ведущими вузами города.",
        "description_en": "Affordable district near major universities and talent pools.",
    },
    {
        "code": "1726262",  # Uchtepa
        "region_code": "1726",
        "name_uz": "Uchtepa tumani",
        "name_ru": "Учтепинский район",
        "name_en": "Uchtepa District",
        "category": "city_outer",
        "class": "C",
        "rent_usd_m2": 9.5,
        "fitout_usd_m2": 95.0,
        "land_sotix_usd": 13000.0,
        "description_uz": "Aholi zich joylashgan, kichik IT jamoalar uchun mos tinch tuman.",
        "description_ru": "Густонаселенный район, подходящий для небольших IT-команд.",
        "description_en": "Quiet residential district suitable for small IT teams.",
    },
    {
        "code": "1726260",  # Bektemir
        "region_code": "1726",
        "name_uz": "Bektemir tumani",
        "name_ru": "Бектемирский район",
        "name_en": "Bektemir District",
        "category": "city_outer",
        "class": "C",
        "rent_usd_m2": 8.0,
        "fitout_usd_m2": 90.0,
        "land_sotix_usd": 10000.0,
        "description_uz": "Toshkent shahri tarkibidagi eng arzon ijara narxiga ega sanoat zonasi.",
        "description_ru": "Индустриальная зона с наиболее доступными ценами на аренду в Ташкенте.",
        "description_en": "Industrial zone with the most affordable rental prices in Tashkent City.",
    },
    {
        "code": "1726296",  # Yangihayot
        "region_code": "1726",
        "name_uz": "Yangihayot tumani",
        "name_ru": "Янгихаётский район",
        "name_en": "Yangihayot District",
        "category": "city_outer",
        "class": "C",
        "rent_usd_m2": 8.5,
        "fitout_usd_m2": 90.0,
        "land_sotix_usd": 11000.0,
        "description_uz": "Yangi tashkil etilgan tuman, arzon ijara va yangi tijorat maydonlari.",
        "description_ru": "Новый район с доступной арендой и свежими коммерческими площадями.",
        "description_en": "Newly established district offering affordable rent and fresh spaces.",
    },
    # Tashkent Region Suburbs & Cities
    {
        "code": "1727248",  # Qibray
        "region_code": "1727",
        "name_uz": "Qibray tumani (Toshkent viloyati)",
        "name_ru": "Кибрайский район (Ташкентская область)",
        "name_en": "Qibray District (Tashkent Region)",
        "category": "region_suburb",
        "class": "B- / C",
        "rent_usd_m2": 7.0,
        "fitout_usd_m2": 85.0,
        "land_sotix_usd": 7500.0,
        "description_uz": "Toshkent shahriga bevosita tutash. IT Park 'Zero Risk' imtiyozlari ishlaydi.",
        "description_ru": "Непосредственно прилегает к Ташкенту. Действуют льготы IT Park 'Zero Risk'.",
        "description_en": "Adjacent to Tashkent City. Eligible for IT Park Zero Risk program.",
    },
    {
        "code": "1727224",  # Zangiota
        "region_code": "1727",
        "name_uz": "Zangiota tumani (Toshkent viloyati)",
        "name_ru": "Зангиатинский район (Ташкентская область)",
        "name_en": "Zangiata District (Tashkent Region)",
        "category": "region_suburb",
        "class": "C",
        "rent_usd_m2": 6.5,
        "fitout_usd_m2": 80.0,
        "land_sotix_usd": 6500.0,
        "description_uz": "Shahar chetidagi qulay logistika va arzon ijara hududi.",
        "description_ru": "Удобная пригородная локация с низкой стоимостью аренды.",
        "description_en": "Convenient suburban location with low rental overheads.",
    },
    {
        "code": "1727265",  # Toshkent tumani
        "region_code": "1727",
        "name_uz": "Toshkent tumani (Toshkent viloyati)",
        "name_ru": "Ташкентский район (Ташкентская область)",
        "name_en": "Tashkent District (Tashkent Region)",
        "category": "region_suburb",
        "class": "C",
        "rent_usd_m2": 6.0,
        "fitout_usd_m2": 80.0,
        "land_sotix_usd": 6000.0,
        "description_uz": "Shahar chegarasidagi tuman, arzon ofis va kottej turidagi IT ofislar.",
        "description_ru": "Район на границе города, доступные офисы и коттеджные IT-офисы.",
        "description_en": "District on city border, affordable for cottage-style IT spaces.",
    },
    {
        "code": "1727404",  # Chirchiq shahri
        "region_code": "1727",
        "name_uz": "Chirchiq shahri",
        "name_ru": "Город Чирчик",
        "name_en": "Chirchiq City",
        "category": "region_city",
        "class": "C / Industrial",
        "rent_usd_m2": 4.5,
        "fitout_usd_m2": 70.0,
        "land_sotix_usd": 4000.0,
        "description_uz": "Yirik sanoat shahri. Davlat tomonidan IT kompaniyalarga bepul joy ajratish dasturlari mavjud.",
        "description_ru": "Крупный промышленный город. Есть программы государственного выделения бесплатных помещений.",
        "description_en": "Major regional city with government programs offering subsidized IT spaces.",
    },
    {
        "code": "1727410",  # Yangiyo'l shahri
        "region_code": "1727",
        "name_uz": "Yangiyo'l shahri",
        "name_ru": "Город Янгиюль",
        "name_en": "Yangiyul City",
        "category": "region_city",
        "class": "C",
        "rent_usd_m2": 4.0,
        "fitout_usd_m2": 65.0,
        "land_sotix_usd": 3500.0,
        "description_uz": "Toshkentdan 25 km masofada joylashgan hamyonbop hudud.",
        "description_ru": "Доступный город в 25 км от Ташкента с низкими затратами.",
        "description_en": "Affordable city located 25 km from Tashkent with minimal overhead.",
    },
    {
        "code": "1727407",  # Olmaliq shahri
        "region_code": "1727",
        "name_uz": "Olmaliq shahri",
        "name_ru": "Город Алмалык",
        "name_en": "Olmaliq City",
        "category": "region_city",
        "class": "C",
        "rent_usd_m2": 3.5,
        "fitout_usd_m2": 60.0,
        "land_sotix_usd": 3000.0,
        "description_uz": "Regional autsorsing markazi uchun mos minimal ijara narxlari.",
        "description_ru": "Минимальная арендная ставка, подходит для региональных аутсорс-центров.",
        "description_en": "Minimal rental rate, highly suitable for regional IT outsourcing hubs.",
    },
]

# IT Roles & Market Monthly Salary Rates (Net USD in Tashkent 2025-2026)
IT_ROLES = [
    {
        "role_id": "senior_dev",
        "title_uz": "Senior / Lead Dasturchi",
        "title_ru": "Senior / Lead Разработчик",
        "title_en": "Senior / Lead Engineer",
        "salary_usd": 2500,
        "min_salary": 2000,
        "max_salary": 3500,
        "tier": "core_tech",
        "priority": 1,
        "description_uz": "Tizim me'morchiligini quradi, murakkab kod yozadi va jamoani boshqaradi.",
        "description_ru": "Строит архитектуру системы, пишет сложный код и руководит командой.",
        "description_en": "Architects code solutions, handles complex tasks, and leads tech team.",
    },
    {
        "role_id": "middle_dev",
        "title_uz": "Middle Dasturchi (Backend/Frontend)",
        "title_ru": "Middle Разработчик (Backend/Frontend)",
        "title_en": "Middle Developer (Backend/Frontend)",
        "salary_usd": 1400,
        "min_salary": 1000,
        "max_salary": 1800,
        "tier": "core_tech",
        "priority": 2,
        "description_uz": "Asosiy funksional va loyiha vazifalarini avtonom bajaradi.",
        "description_ru": "Автономно выполняет основной функционал и задачи проекта.",
        "description_en": "Autonomously builds core product features and APIs.",
    },
    {
        "role_id": "junior_dev",
        "title_uz": "Junior / Associate Dasturchi",
        "title_ru": "Junior Разработчик",
        "title_en": "Junior Developer",
        "salary_usd": 550,
        "min_salary": 400,
        "max_salary": 750,
        "tier": "tech_support",
        "priority": 4,
        "description_uz": "Kichik vazifalarni bajaradi, Senior/Middle nazoratida rivojlanadi.",
        "description_ru": "Выполняет базовые задачи под руководством Senior/Middle.",
        "description_en": "Executes routine coding tasks under Senior mentorship.",
    },
    {
        "role_id": "ui_ux_designer",
        "title_uz": "UI/UX Dizayner",
        "title_ru": "UI/UX Дизайнер",
        "title_en": "UI/UX Designer",
        "salary_usd": 1100,
        "min_salary": 800,
        "max_salary": 1500,
        "tier": "design_product",
        "priority": 3,
        "description_uz": "Foydalanuvchi interfeysi, prototip va dizayn tizimini yaratadi.",
        "description_ru": "Создает пользовательские интерфейсы, прототипы и дизайн-системы.",
        "description_en": "Designs product UX flows, UI interfaces, and design systems.",
    },
    {
        "role_id": "project_manager",
        "title_uz": "Proyekt Menedjer (PM / Product)",
        "title_ru": "Менеджер Проекта (PM / Product)",
        "title_en": "Project Manager / Product Owner",
        "salary_usd": 1300,
        "min_salary": 1000,
        "max_salary": 1800,
        "tier": "management",
        "priority": 3,
        "description_uz": "Loyiha muddatlari, sprintlar va mijoz/jamoa aloqalarini boshqaradi.",
        "description_ru": "Управляет сроками проекта, спринтами и коммуникацией с клиентами.",
        "description_en": "Manages project deadlines, Agile sprints, and stakeholder communication.",
    },
    {
        "role_id": "qa_engineer",
        "title_uz": "QA Engineer (Testchi)",
        "title_ru": "QA Инженер (Тестировщик)",
        "title_en": "QA Engineer (Tester)",
        "salary_usd": 900,
        "min_salary": 650,
        "max_salary": 1300,
        "tier": "quality",
        "priority": 4,
        "description_uz": "Dasturdagi xatoliklarni aniqlaydi va sifat nazoratini ta'minlaydi.",
        "description_ru": "Тестирует программное обеспечение и обеспечивает контроль качества.",
        "description_en": "Performs manual and automated testing to ensure product stability.",
    },
    {
        "role_id": "devops_sysadmin",
        "title_uz": "DevOps / Tizim administratori",
        "title_ru": "DevOps / Системный Администратор",
        "title_en": "DevOps / Infrastructure Engineer",
        "salary_usd": 1400,
        "min_salary": 1000,
        "max_salary": 1900,
        "tier": "infra",
        "priority": 5,
        "description_uz": "Serverlar, CI/CD va bulutli infratuzilma xavfsizligini ta'minlaydi.",
        "description_ru": "Настраивает сервера, CI/CD пайплайны и облачную инфраструктуру.",
        "description_en": "Manages servers, CI/CD pipelines, and cloud security.",
    },
    {
        "role_id": "office_hr_accountant",
        "title_uz": "Ofis menedjer / HR & Buxgalter",
        "title_ru": "Офис-менеджер / HR и Бухгалтер",
        "title_en": "Office Manager / HR & Operations",
        "salary_usd": 650,
        "min_salary": 500,
        "max_salary": 900,
        "tier": "operations",
        "priority": 2,
        "description_uz": "Ofis uzluksizligini, kadrlar hisobini va hisobotlarni yuritiadi.",
        "description_ru": "Обеспечивает работу офиса, кадровый учет и первичную отчетность.",
        "description_en": "Ensures office operations, recruitment support, and bookkeeping.",
    },
]


def calculate_it_launchpad(
    budget_input: float,
    currency: str = "USD",
    district_code: str | None = None,
    runway_months: int = 6,
    target_market: str = "local",
    unlock_code: str | None = None,
    lang: str = "uz",
) -> dict[str, Any]:
    """Calculate comprehensive IT launchpad setup costs, team composition, tax savings,

    and district comparison for Tashkent City and Tashkent Region.
    """
    # Normalize currency to USD for calculations
    if currency.upper() == "UZS":
        budget_usd = budget_input / USD_TO_UZS
        budget_uzs = budget_input
    else:
        budget_usd = float(budget_input)
        budget_uzs = budget_usd * USD_TO_UZS

    # Validate runway months (3 to 18 months allowed)
    runway_months = max(3, min(18, int(runway_months)))

    # Determine Pro status
    expected_pro_code = os.environ.get("BK_DEMO_CODE", "KOMPAS-2026")
    is_pro = bool(unlock_code and unlock_code.strip() == expected_pro_code)

    # Find target district or default to Mirzo Ulug'bek (IT Park central district)
    selected_district = next(
        (d for d in DISTRICT_OFFICE_RATES if d["code"] == district_code),
        DISTRICT_OFFICE_RATES[3],  # Mirzo Ulug'bek as default
    )

    # ---------------------------------------------------------
    # 1. Staffing Recommendation Engine based on Budget & Runway
    # ---------------------------------------------------------
    # Monthly operational budget allocated for Team Payroll (~65% of monthly OPEX)
    # Total available monthly burn = (budget_usd - initial_capex) / runway_months
    # Initial estimated CAPEX: ~$4,000 base + furniture/computers
    estimated_base_capex = min(budget_usd * 0.25, 8000.0)
    monthly_budget_available = max(
        500.0, (budget_usd - estimated_base_capex) / runway_months
    )
    monthly_payroll_allocation = monthly_budget_available * 0.68

    recommended_team = _build_recommended_team(monthly_payroll_allocation)
    total_monthly_payroll_usd = sum(
        r["count"] * r["salary_usd"] for r in recommended_team
    )
    total_team_members = sum(r["count"] for r in recommended_team)

    # ---------------------------------------------------------
    # 2. Office Space Requirement & District Analysis
    # ---------------------------------------------------------
    # Standard IT workspace norm: 8 m² per person (desks + meeting room + break area)
    recommended_office_m2 = max(35, total_team_members * 8)
    monthly_rent_usd = recommended_office_m2 * selected_district["rent_usd_m2"]

    # Generate full District Rent Comparison Table for Tashkent City & Region
    district_comparisons = []
    for dist in DISTRICT_OFFICE_RATES:
        rent_cost = recommended_office_m2 * dist["rent_usd_m2"]
        fitout_cost = recommended_office_m2 * dist["fitout_usd_m2"]
        affordable_m2 = int(monthly_budget_available * 0.20 / dist["rent_usd_m2"])
        district_comparisons.append(
            {
                "code": dist["code"],
                "region_code": dist["region_code"],
                "name_uz": dist["name_uz"],
                "name_ru": dist["name_ru"],
                "name_en": dist["name_en"],
                "category": dist["category"],
                "class": dist["class"],
                "rent_usd_m2": dist["rent_usd_m2"],
                "rent_monthly_total_usd": round(rent_cost, 2),
                "fitout_one_time_usd": round(fitout_cost, 2),
                "affordable_m2_for_budget": max(15, affordable_m2),
                "max_capacity_people": max(2, affordable_m2 // 8),
                "land_sotix_usd": dist["land_sotix_usd"],
                "description_uz": dist["description_uz"],
                "description_ru": dist["description_ru"],
                "description_en": dist["description_en"],
            }
        )

    # Sort districts by monthly rent cost ascending
    district_comparisons.sort(key=lambda x: x["rent_usd_m2"])

    # ---------------------------------------------------------
    # 3. Monthly Utilities & Office OPEX
    # ---------------------------------------------------------
    # Electricity: ~130 kWh/person/month at 1,000 UZS/kWh
    total_kwh_monthly = total_team_members * 130 + (recommended_office_m2 * 2)
    electricity_uzs = total_kwh_monthly * 1000
    electricity_usd = round(electricity_uzs / USD_TO_UZS, 2)

    # Heating: ~18,000 UZS / m² / month
    heating_uzs = recommended_office_m2 * 18000
    heating_usd = round(heating_uzs / USD_TO_UZS, 2)

    # Water & Drainage: ~15,000 UZS / person / month
    water_uzs = total_team_members * 15000
    water_usd = round(water_uzs / USD_TO_UZS, 2)

    # Dedicated B2B Fiber Internet with static IP
    internet_usd = 140.0

    # Office Cleaning & Maintenance ($1.80/m²)
    cleaning_usd = round(recommended_office_m2 * 1.80, 2)

    total_monthly_utilities_usd = round(
        electricity_usd + heating_usd + water_usd + internet_usd + cleaning_usd, 2
    )
    total_monthly_office_opex_usd = round(
        monthly_rent_usd + total_monthly_utilities_usd, 2
    )

    # ---------------------------------------------------------
    # 4. CAPEX (One-time Startup Setup Costs)
    # ---------------------------------------------------------
    legal_registration_usd = 120.0  # State fee + e-signature + IT Park registration
    office_deposit_usd = round(monthly_rent_usd * 2.0, 2)  # 2 months lease deposit
    furniture_workstations_usd = round(
        total_team_members * 280.0, 2
    )  # $280 per person
    it_infra_usd = round(
        800.0 + (total_team_members * 45.0), 2
    )  # Router, UPS, Access points, racks
    cosmetic_fitout_usd = round(
        recommended_office_m2 * selected_district["fitout_usd_m2"] * 0.4, 2
    )  # Minor adjustments

    total_capex_usd = round(
        legal_registration_usd
        + office_deposit_usd
        + furniture_workstations_usd
        + it_infra_usd
        + cosmetic_fitout_usd,
        2,
    )

    # ---------------------------------------------------------
    # 5. Total Monthly OPEX & Runway Simulation
    # ---------------------------------------------------------
    total_monthly_opex_usd = round(
        total_monthly_payroll_usd
        + total_monthly_office_opex_usd
        + (total_monthly_payroll_usd * 0.02),
        2,
    )  # +2% bank/misc fees
    total_monthly_opex_uzs = round(total_monthly_opex_usd * USD_TO_UZS, 2)

    remaining_cash_after_capex = budget_usd - total_capex_usd
    calculated_runway_months = (
        round(remaining_cash_after_capex / total_monthly_opex_usd, 1)
        if total_monthly_opex_usd > 0
        else 0
    )

    # ---------------------------------------------------------
    # 6. Government Tax Incentive & Benefit Engine
    # ---------------------------------------------------------
    tax_comparison = _calculate_tax_savings(
        total_monthly_payroll_usd, estimated_monthly_revenue_usd=total_monthly_opex_usd * 1.35
    )

    # ---------------------------------------------------------
    # 7. 0-to-1 Construction vs Rent TCO (Total Cost of Ownership)
    # ---------------------------------------------------------
    construction_m2_cost = 650.0  # Turnkey construction $/m²
    land_sotix_needed = max(1.5, recommended_office_m2 / 100.0)
    land_cost_usd = land_sotix_needed * selected_district["land_sotix_usd"]
    total_construction_capex = (
        recommended_office_m2 * construction_m2_cost
    ) + land_cost_usd

    payback_years = (
        round(total_construction_capex / (monthly_rent_usd * 12), 1)
        if monthly_rent_usd > 0
        else 15.0
    )

    construction_vs_rent = {
        "recommended_action": "rent",
        "rent_vs_build_verdict_uz": (
            f"Boshlang'ich bosqichda binoni ijaraga olish mantiqan to'g'ri. "
            f"0 dan qurish uchun kamida ${total_construction_capex:,.0f} va 14-18 oy vaqt talab etiladi. "
            f"Ijaraga olish esa bir martalik CAPEX'ni ${total_capex_usd:,.0f} ga qisqartiradi."
        ),
        "rent_vs_build_verdict_ru": (
            f"На старте выгодно арендовать готовый офис. "
            f"Строительство с 0 потребует минимум ${total_construction_capex:,.0f} и 14-18 месяцев. "
            f"Аренда сокращает начальный CAPEX до ${total_capex_usd:,.0f}."
        ),
        "rent_vs_build_verdict_en": (
            f"Leasing an office is strongly recommended at launch. "
            f"Building from scratch requires at least ${total_construction_capex:,.0f} and 14-18 months. "
            f"Renting reduces launch CAPEX down to ${total_capex_usd:,.0f}."
        ),
        "land_cost_total_usd": round(land_cost_usd, 2),
        "building_construction_cost_usd": round(
            recommended_office_m2 * construction_m2_cost, 2
        ),
        "total_construction_capex_usd": round(total_construction_capex, 2),
        "payback_period_years": payback_years,
    }

    # ---------------------------------------------------------
    # 8. Smeta & Cash-Flow Projection
    # ---------------------------------------------------------
    smeta = {
        "capex_items": [
            {
                "name_uz": "Yuridik ro'yxatdan o'tish va IT Park arizasi",
                "name_ru": "Юридическая регистрация и заявка в IT Park",
                "name_en": "Legal registration & IT Park application",
                "amount_usd": legal_registration_usd,
            },
            {
                "name_uz": "Ofis garov depoziti (2 oylik ijara)",
                "name_ru": "Залоговый депозит офиса (2 месяца)",
                "name_en": "Office lease deposit (2 months)",
                "amount_usd": office_deposit_usd,
            },
            {
                "name_uz": f"Mebel va ish o'rinlari ({total_team_members} kishi uchun)",
                "name_ru": f"Мебель и рабочие места (для {total_team_members} человек)",
                "name_en": f"Furniture & desks (for {total_team_members} people)",
                "amount_usd": furniture_workstations_usd,
            },
            {
                "name_uz": "IT tarmoq va server shkafi jihozlari",
                "name_ru": "Сетевое оборудование и серверный шкаф",
                "name_en": "IT networking, UPS & rack hardware",
                "amount_usd": it_infra_usd,
            },
            {
                "name_uz": "Ofisni moslashtirish va kosmetik fit-out",
                "name_ru": "Косметический фит-аут и брендинг",
                "name_en": "Office fit-out & space adjustments",
                "amount_usd": cosmetic_fitout_usd,
            },
        ],
        "total_capex_usd": total_capex_usd,
        "total_capex_uzs": round(total_capex_usd * USD_TO_UZS, 2),
        "opex_monthly_items": [
            {
                "name_uz": "Jamoa oylik maoshlari (Sof NDFL 7.5% bilan)",
                "name_ru": "Чистая зарплата команды (с НДФЛ 7.5%)",
                "name_en": "Net team payroll (with 7.5% PIT)",
                "amount_usd": total_monthly_payroll_usd,
            },
            {
                "name_uz": f"Ofis ijarasi ({selected_district['name_uz']}, {recommended_office_m2} m²)",
                "name_ru": f"Аренда офиса ({selected_district['name_ru']}, {recommended_office_m2} м²)",
                "name_en": f"Office lease ({selected_district['name_en']}, {recommended_office_m2} sq m)",
                "amount_usd": monthly_rent_usd,
            },
            {
                "name_uz": "Kommunal xizmatlar (Svet, Isitish, Suv)",
                "name_ru": "Коммунальные услуги (Свет, Отопление, Вода)",
                "name_en": "Utilities (Electricity, Heating, Water)",
                "amount_usd": round(
                    electricity_usd + heating_usd + water_usd, 2
                ),
            },
            {
                "name_uz": "B2B Optik Internet va Korporativ aloqa",
                "name_ru": "B2B Оптический интернет и связь",
                "name_en": "B2B Dedicated Fiber Internet",
                "amount_usd": internet_usd,
            },
            {
                "name_uz": "Tozalash (Cleaning) va maishiy ofis xarajatlari",
                "name_ru": "Клининг и хозяйственные расходы",
                "name_en": "Cleaning & office consumables",
                "amount_usd": cleaning_usd,
            },
        ],
        "total_monthly_opex_usd": total_monthly_opex_usd,
        "total_monthly_opex_uzs": total_monthly_opex_uzs,
        "runway_months_projected": calculated_runway_months,
    }

    # Pro Feature: 12-month Cashflow projection
    cashflow_12m = []
    if is_pro:
        current_balance = budget_usd - total_capex_usd
        for m in range(1, 13):
            # Ramp up estimated revenue from month 3 onwards
            est_rev = 0.0 if m < 3 else (monthly_budget_available * 0.4 * (m - 2))
            net_cashflow = est_rev - total_monthly_opex_usd
            current_balance += net_cashflow
            cashflow_12m.append(
                {
                    "month": m,
                    "revenue_usd": round(est_rev, 2),
                    "opex_usd": total_monthly_opex_usd,
                    "net_cashflow_usd": round(net_cashflow, 2),
                    "ending_balance_usd": round(current_balance, 2),
                }
            )

    return {
        "is_pro": is_pro,
        "currency_rates": {
            "usd_to_uzs": USD_TO_UZS,
        },
        "input_summary": {
            "budget_usd": round(budget_usd, 2),
            "budget_uzs": round(budget_uzs, 2),
            "requested_runway_months": runway_months,
            "target_market": target_market,
            "selected_district": selected_district,
        },
        "summary": {
            "recommended_team_size": total_team_members,
            "recommended_office_m2": recommended_office_m2,
            "total_capex_usd": total_capex_usd,
            "total_monthly_opex_usd": total_monthly_opex_usd,
            "calculated_runway_months": calculated_runway_months,
            "annual_tax_savings_usd": tax_comparison["annual_tax_savings_usd"],
        },
        "team_planning": {
            "total_team_members": total_team_members,
            "total_monthly_payroll_usd": total_monthly_payroll_usd,
            "total_monthly_payroll_uzs": round(
                total_monthly_payroll_usd * USD_TO_UZS, 2
            ),
            "roles": recommended_team,
        },
        "selected_district_detail": {
            "code": selected_district["code"],
            "name_uz": selected_district["name_uz"],
            "name_ru": selected_district["name_ru"],
            "name_en": selected_district["name_en"],
            "rent_usd_m2": selected_district["rent_usd_m2"],
            "monthly_rent_usd": monthly_rent_usd,
            "fitout_one_time_usd": round(
                recommended_office_m2 * selected_district["fitout_usd_m2"], 2
            ),
        },
        "utilities_breakdown": {
            "electricity": {
                "tariff_uzs_per_kwh": 1000,
                "monthly_kwh": total_kwh_monthly,
                "monthly_cost_usd": electricity_usd,
                "monthly_cost_uzs": electricity_uzs,
            },
            "heating": {
                "monthly_cost_usd": heating_usd,
                "monthly_cost_uzs": heating_uzs,
            },
            "water": {
                "monthly_cost_usd": water_usd,
                "monthly_cost_uzs": water_uzs,
            },
            "internet": {
                "monthly_cost_usd": internet_usd,
                "details": "100-200 Mbps SLA dedicated line",
            },
            "cleaning": {
                "monthly_cost_usd": cleaning_usd,
            },
            "total_monthly_utilities_usd": total_monthly_utilities_usd,
        },
        "district_comparison": district_comparisons,
        "construction_vs_rent": construction_vs_rent,
        "tax_benefits": tax_comparison,
        "smeta": smeta,
        "cashflow_12m": cashflow_12m if is_pro else None,
        "sources": SOURCES,
    }


def _build_recommended_team(monthly_payroll_budget: float) -> list[dict[str, Any]]:
    """Generates an optimal team composition tailored to the available payroll budget."""
    roles = []

    # Priority 1: Senior/Lead Engineer (Anchor)
    if monthly_payroll_budget >= 1800:
        roles.append(
            {
                "role_id": "senior_dev",
                "title_uz": "Senior / Lead Dasturchi",
                "title_ru": "Senior / Lead Разработчик",
                "title_en": "Senior / Lead Engineer",
                "count": 1,
                "salary_usd": 2400,
                "total_cost_usd": 2400,
                "why_needed_uz": "Texnik arxitektura va loyiha sifatining kafolati.",
                "why_needed_ru": "Гарантия технической архитектуры и качества проекта.",
                "why_needed_en": "Ensures technical architecture and code quality.",
            }
        )
        remaining = monthly_payroll_budget - 2400
    else:
        # Micro team anchor
        roles.append(
            {
                "role_id": "middle_dev",
                "title_uz": "Middle Fullstack Dasturchi",
                "title_ru": "Middle Fullstack Разработчик",
                "title_en": "Middle Fullstack Developer",
                "count": 1,
                "salary_usd": 1400,
                "total_cost_usd": 1400,
                "why_needed_uz": "Asosiy funksionallikni tezkor ishlab chiqish uchun.",
                "why_needed_ru": "Для быстрой разработки основного функционала.",
                "why_needed_en": "Builds key product functionality efficiently.",
            }
        )
        remaining = monthly_payroll_budget - 1400

    # Fill remaining budget with balanced roles
    if remaining >= 1300:
        roles.append(
            {
                "role_id": "middle_dev",
                "title_uz": "Middle Dasturchi (Backend/Frontend)",
                "title_ru": "Middle Разработчик",
                "title_en": "Middle Developer",
                "count": 1,
                "salary_usd": 1350,
                "total_cost_usd": 1350,
                "why_needed_uz": "Mahsulot imkoniyatlarini kengaytirish va kod yozish.",
                "why_needed_ru": "Для расширения функционала и реализации задач.",
                "why_needed_en": "Scales feature development.",
            }
        )
        remaining -= 1350

    if remaining >= 1100:
        roles.append(
            {
                "role_id": "ui_ux_designer",
                "title_uz": "UI/UX Dizayner",
                "title_ru": "UI/UX Дизайнер",
                "title_en": "UI/UX Designer",
                "count": 1,
                "salary_usd": 1000,
                "total_cost_usd": 1000,
                "why_needed_uz": "Qulay foydalanuvchi interfeysi va maketlar uchun.",
                "why_needed_ru": "Для удобных интерфейсов и прототипов.",
                "why_needed_en": "Creates product interfaces and UX flows.",
            }
        )
        remaining -= 1000

    if remaining >= 1100:
        roles.append(
            {
                "role_id": "project_manager",
                "title_uz": "Proyekt Menedjer (PM)",
                "title_ru": "Менеджер Проекта",
                "title_en": "Project Manager",
                "count": 1,
                "salary_usd": 1100,
                "total_cost_usd": 1100,
                "why_needed_uz": "Sprintlar, mijozlar va topshiriqlarni nazorat qilish.",
                "why_needed_ru": "Для контроля спринтов и сроков выполнения.",
                "why_needed_en": "Manages Agile sprints and timeline execution.",
            }
        )
        remaining -= 1100

    if remaining >= 800:
        roles.append(
            {
                "role_id": "qa_engineer",
                "title_uz": "QA Engineer (Testchi)",
                "title_ru": "QA Инженер",
                "title_en": "QA Engineer",
                "count": 1,
                "salary_usd": 850,
                "total_cost_usd": 850,
                "why_needed_uz": "Xatoliklarni topish va barqarorlikni ta'minlash.",
                "why_needed_ru": "Для тестирования и проверки качества кода.",
                "why_needed_en": "Ensures QA testing and bug prevention.",
            }
        )
        remaining -= 850

    if remaining >= 600:
        roles.append(
            {
                "role_id": "office_hr_accountant",
                "title_uz": "HR & Operatsion menedjer",
                "title_ru": "HR и Операционный менеджер",
                "title_en": "HR & Operations Manager",
                "count": 1,
                "salary_usd": 650,
                "total_cost_usd": 650,
                "why_needed_uz": "Ofis ma'muriyati va kadrlar bilan ishlash.",
                "why_needed_ru": "Операционное управление и кадровый учет.",
                "why_needed_en": "Handles office admin and recruiting operations.",
            }
        )
        remaining -= 650

    if remaining >= 500:
        junior_count = max(1, int(remaining // 500))
        roles.append(
            {
                "role_id": "junior_dev",
                "title_uz": "Junior Dasturchi",
                "title_ru": "Junior Разработчик",
                "title_en": "Junior Developer",
                "count": junior_count,
                "salary_usd": 500,
                "total_cost_usd": 500 * junior_count,
                "why_needed_uz": "Kichik topshiriqlar va rutin amallarni bajarish.",
                "why_needed_ru": "Выполнение рутинных задач и поддержка.",
                "why_needed_en": "Executes routine technical tickets.",
            }
        )

    return roles


def _calculate_tax_savings(
    monthly_payroll_usd: float, estimated_monthly_revenue_usd: float
) -> dict[str, Any]:
    """Computes exact side-by-side tax rates and savings between Regular LLC and IT Park Resident."""
    annual_payroll_usd = monthly_payroll_usd * 12
    annual_revenue_usd = estimated_monthly_revenue_usd * 12

    # 1. Social Tax (12% vs 0%)
    regular_social_tax_annual = annual_payroll_usd * 0.12
    itpark_social_tax_annual = 0.0

    # 2. PIT (NDFL) (12% vs 7.5%)
    regular_pit_annual = annual_payroll_usd * 0.12
    itpark_pit_annual = annual_payroll_usd * 0.075

    # 3. Corporate Income Tax (Foyda solig'i) (15% vs 0%)
    est_profit_margin = 0.25
    annual_profit_usd = annual_revenue_usd * est_profit_margin
    regular_corp_tax_annual = annual_profit_usd * 0.15
    itpark_corp_tax_annual = 0.0

    # 4. VAT (QQS) (12% vs 0% exempt)
    regular_vat_annual = annual_revenue_usd * 0.12
    itpark_vat_annual = 0.0

    # 5. IT Park 1% Fee on Gross Revenue
    itpark_fee_annual = annual_revenue_usd * 0.01

    # Total Annual Tax Burden
    total_regular_tax_annual = (
        regular_social_tax_annual
        + regular_pit_annual
        + regular_corp_tax_annual
        + regular_vat_annual
    )
    total_itpark_tax_annual = itpark_pit_annual + itpark_fee_annual

    annual_tax_savings_usd = round(
        total_regular_tax_annual - total_itpark_tax_annual, 2
    )

    return {
        "annual_payroll_base_usd": round(annual_payroll_usd, 2),
        "annual_revenue_base_usd": round(annual_revenue_usd, 2),
        "annual_tax_savings_usd": annual_tax_savings_usd,
        "tax_comparison": [
            {
                "tax_name_uz": "QQS (NDS / VAT)",
                "tax_name_ru": "НДС (VAT)",
                "tax_name_en": "VAT / Sales Tax",
                "regular_llc_rate": "12%",
                "it_park_rate": "0% (Ozod etilgan)",
                "legal_basis": "Soliq Kodeksi, PF-5099",
                "annual_saving_usd": round(regular_vat_annual, 2),
            },
            {
                "tax_name_uz": "Ijtimoiy Soliq",
                "tax_name_ru": "Социальный Налог",
                "tax_name_en": "Social Tax",
                "regular_llc_rate": "12%",
                "it_park_rate": "0% (Ozod etilgan)",
                "legal_basis": "PF-5099 5-band",
                "annual_saving_usd": round(regular_social_tax_annual, 2),
            },
            {
                "tax_name_uz": "JShODS (NDFL / Daromad solig'i)",
                "tax_name_ru": "НДФЛ (Подоходный налог)",
                "tax_name_en": "Personal Income Tax (PIT)",
                "regular_llc_rate": "12%",
                "it_park_rate": "7.5% (Imtiyozli qat'iy)",
                "legal_basis": "Soliq Kodeksi 380-modda",
                "annual_saving_usd": round(
                    regular_pit_annual - itpark_pit_annual, 2
                ),
            },
            {
                "tax_name_uz": "Foyda Solig'i",
                "tax_name_ru": "Налог на Прибыль",
                "tax_name_en": "Corporate Income Tax",
                "regular_llc_rate": "15%",
                "it_park_rate": "0% (Ozod etilgan)",
                "legal_basis": "PF-5099, PF-25",
                "annual_saving_usd": round(regular_corp_tax_annual, 2),
            },
            {
                "tax_name_uz": "Mulk va Yer Solig'i",
                "tax_name_ru": "Налог на Имущество и Землю",
                "tax_name_en": "Property & Land Tax",
                "regular_llc_rate": "Standart stavka",
                "it_park_rate": "0% (Ozod etilgan)",
                "legal_basis": "PF-5099",
                "annual_saving_usd": 0.0,
            },
            {
                "tax_name_uz": "IT Park Badali",
                "tax_name_ru": "Отчисление в IT Park",
                "tax_name_en": "IT Park Royalty Fee",
                "regular_llc_rate": "Yo'q (0%)",
                "it_park_rate": "Aylanmaning 1% qismi",
                "legal_basis": "VMQ 589",
                "annual_saving_usd": round(-itpark_fee_annual, 2),
            },
        ],
    }
