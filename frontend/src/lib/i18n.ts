export type Lang = 'uz' | 'ru' | 'en'

export const LANGS: { code: Lang; label: string }[] = [
  { code: 'uz', label: "O‘z" },
  { code: 'ru', label: 'Ру' },
  { code: 'en', label: 'EN' },
]

const uz = {
  brand: 'Biznes Kompas',
  skip: 'Asosiy mazmunga o‘tish',
  navNumbers: 'Raqamlar',
  navRegions: 'Hududlar',
  navChanges: 'O‘zgarishlar',
  navSources: 'Manbalar',
  loading: 'Ma’lumot yuklanmoqda…',
  errorTitle: 'API javob bermadi',
  errorBody:
    'Backend 127.0.0.1:8000 da ishlayaptimi? Ma’lumot manbasi — data/ papkasidagi SIAT snapshot’i.',
  retry: 'Qayta urinish',
  noData: 'Ma’lumot yo‘q',
  sourceLink: 'Manba',
  heroTitle: 'Bir mamlakat. Ikki xil hisob.',
  heroLede:
    'Statistika agentligi faoliyat yuritayotgan korxonalar sonini ikki xil ta’rif bilan e’lon qiladi: fermer va dehqon xo‘jaliklarisiz hamda ular bilan. 2026-yil 1-noyabr holatiga ko‘ra farq {gap} ta.',
  heroExcl: 'Fermer va dehqon xo‘jaliklarisiz',
  heroIncl: 'Fermer va dehqon xo‘jaliklari bilan',
  heroGap: 'Farq',
  heroAsOf: '{date} holatiga',
  heroSeries: 'SIAT seriyasi',
  heroLedeShort:
    'Bir xil ko‘rsatkich, ikki ta’rif. Fermer va dehqon xo‘jaliklari hisobga olinadimi?',
  scrollHint: 'Pastga suring',
  reportedTitle: 'Qaysi raqamni eshitgansiz?',
  reportedDek:
    '2026-yilda chiqqan raqamlar va ularning SIAT seriyalariga mosligi. Har bir yozuv manbasi va tekshirilgan sanasi bilan.',
  reportedMatched: 'Mos seriya',
  reportedUnmatched: 'Hali moslanmagan',
  reportedChecked: 'Tekshirilgan',
  reportedDefStated: 'Ta’rif maqolada ko‘rsatilgan',
  reportedDefMissing: 'Ta’rif maqolada ko‘rsatilmagan',
  reportedQuote: 'Iqtibos',
  reportedStatus: 'Holat',
  reportedSource: 'Manba',
  regionTitle: 'Hududlar kesimida reyestr',
  regionDek:
    'Har bir ustun 1-yanvar holatiga ro‘yxatga olingan korxonalar soni: faoliyat yuritayotgan va nofaol korxonalar yig‘indisi. 2010–2026, respublika va 14 hudud.',
  regionPicker: 'Hudud',
  regionOperating: 'Faoliyat yuritayotgan',
  regionInactive: 'Nofaol',
  regionRegistered: 'Ro‘yxatga olingan',
  regionYear: 'Yil',
  regionStockTitle: 'Ro‘yxat tarkibi',
  regionStockNote:
    'Har bir ustun — 1-yanvardagi to‘liq reyestr, fermer va dehqon xo‘jaliklarisiz. Oltin qatlam — nofaol deb belgilangan korxonalar.',
  regionFlowTitle: 'Yangi va tugatilgan korxonalar',
  regionFlowNote:
    'Yanvardan dekabrga qadar oqimlar. 2025-yildagi keskin o‘sish 170-sonli qarordan keyin kuzatilgan (BK-007, xabar qilingan).',
  regionNew: 'Yangi ro‘yxatga olingan',
  regionLiquidated: 'Tugatilgan',
  regionTabStock: 'Ro‘yxat tarkibi',
  regionTabFlow: 'Oqimlar',
  regionChartAria: 'Hudud bo‘yicha yillik korxonalar soni grafigi',
  chartOpenSeries: 'SIAT seriyasi',
  changelogTitle: 'O‘zgarishlar jurnali',
  changelogDek:
    'Ta’rif, qoida va ma’lumotlardagi har bir o‘zgarish — holati va manbasi bilan. SIAT o‘zgarish sababini tushuntirmaydi, shuning uchun holat har bir yozuvda ochiq ko‘rsatilgan.',
  changelogFilterAll: 'Barchasi',
  changelogOriginalNote:
    'Jurnal yozuvlari manba tilida (inglizcha) beriladi; sarlavha va holat belgilari tarjima qilingan.',
  changelogEffective: 'Kuchga kirgan',
  changelogType: 'Turi',
  changelogSeries: 'SIAT seriyalari',
  changelogEffect: 'Ta’siri',
  changelogSource: 'Manba',
  changelogSummary: 'Mazmuni',
  changelogExpand: 'Batafsil',
  changelogCollapse: 'Yopish',
  changelogUpdated: 'Jurnal yangilangan: {date}',
  statusConfirmed: 'Tasdiqlangan',
  statusReported: 'Xabar qilingan',
  statusObserved: 'Kuzatilgan',
  statusDataQuality: 'Ma’lumot sifati',
  statusDescConfirmed: 'SIAT metadatasi yoki nashr etilgan huquqiy hujjatda ko‘rsatilgan',
  statusDescReported: 'Ikkilamchi manba xabar qilgan; asl hujjat ochiq emas',
  statusDescObserved: 'Ma’lumotda ko‘rinadi; sabab nashriyot tomonidan tasdiqlanmagan',
  statusDescDataQuality: 'Ehtimol nashr artefakti, haqiqiy o‘zgarish emas',
  footerSource: 'Manba: SIAT, O‘zbekiston Respublikasi Prezidenti huzuridagi Statistika agentligi (siat.stat.uz).',
  footerLicense: 'Litsenziya: CC BY 4.0.',
  footerSnapshot: 'Snapshot sanasi: {date}. Oylik qatorlar {last} holatiga qadar.',
  footerNoLookup:
    'Bu sayt korxona qidiruvi emas: faqat rasmiy statistika va ta’riflar tarixi. Barcha raqamlar /api orqali data/ papkasidagi snapshot’dan olinadi.',
  footerSeries: 'Asosiy seriyalar',
  footerBuilt: 'Biznes Kompas · Open Data Challenge 2026',
  footerNavSource: 'SIAT portaliga o‘tish',
  dataNote: 'Yuklanmoqda',
  metaSnapshot: 'Snapshot',
} as const

export type StringKey = keyof typeof uz

const ru: Record<StringKey, string> = {
  brand: 'Biznes Kompas',
  skip: 'Перейти к основному содержанию',
  navNumbers: 'Цифры',
  navRegions: 'Регионы',
  navChanges: 'Изменения',
  navSources: 'Источники',
  loading: 'Загрузка данных…',
  errorTitle: 'API не отвечает',
  errorBody:
    'Работает ли backend на 127.0.0.1:8000? Источник данных — снимок SIAT в папке data/.',
  retry: 'Повторить',
  noData: 'Нет данных',
  sourceLink: 'Источник',
  heroTitle: 'Одна страна. Два разных счёта.',
  heroLede:
    'Агентство статистики публикует число действующих предприятий в двух определениях: без фермерских и дехканских хозяйств и с ними. На 1 ноября 2026 года разница составляет {gap}.',
  heroExcl: 'Без фермерских и дехканских хозяйств',
  heroIncl: 'С фермерскими и дехканскими хозяйствами',
  heroGap: 'Разница',
  heroAsOf: 'На {date}',
  heroSeries: 'Серия SIAT',
  heroLedeShort:
    'Один показатель, два определения. Учитываются ли фермерские и дехканские хозяйства?',
  scrollHint: 'Прокрутите вниз',
  reportedTitle: 'Какую цифру вы слышали?',
  reportedDek:
    'Цифры, вышедшие в 2026 году, и их соответствие сериям SIAT. Каждая запись — с источником и датой проверки.',
  reportedMatched: 'Совпавшая серия',
  reportedUnmatched: 'Пока не сопоставлено',
  reportedChecked: 'Проверено',
  reportedDefStated: 'Определение указано в статье',
  reportedDefMissing: 'Определение в статье не указано',
  reportedQuote: 'Цитата',
  reportedStatus: 'Статус',
  reportedSource: 'Источник',
  regionTitle: 'Реестр по регионам',
  regionDek:
    'Каждый столбец — число зарегистрированных предприятий на 1 января: действующие плюс неактивные. 2010–2026, республика и 14 регионов.',
  regionPicker: 'Регион',
  regionOperating: 'Действующие',
  regionInactive: 'Неактивные',
  regionRegistered: 'Зарегистрированные',
  regionYear: 'Год',
  regionStockTitle: 'Состав реестра',
  regionStockNote:
    'Каждый столбец — полный реестр на 1 января без фермерских и дехканских хозяйств. Золотой слой — предприятия, помеченные как неактивные.',
  regionFlowTitle: 'Новые и ликвидированные предприятия',
  regionFlowNote:
    'Потоки за январь–декабрь. Резкий рост в 2025 году наблюдается после постановления № 170 (BK-007, сообщается).',
  regionNew: 'Вновь созданные',
  regionLiquidated: 'Ликвидированные',
  regionTabStock: 'Состав реестра',
  regionTabFlow: 'Потоки',
  regionChartAria: 'График годового числа предприятий по региону',
  chartOpenSeries: 'Серия SIAT',
  changelogTitle: 'Журнал изменений',
  changelogDek:
    'Каждое изменение определения, правила или данных — со статусом и источником. SIAT не объясняет причины изменений, поэтому статус указан в каждой записи открыто.',
  changelogFilterAll: 'Все',
  changelogOriginalNote:
    'Тексты записей журнала приведены на языке источника (английском); заголовки и статусы переведены.',
  changelogEffective: 'Вступило в силу',
  changelogType: 'Тип',
  changelogSeries: 'Серии SIAT',
  changelogEffect: 'Эффект',
  changelogSource: 'Источник',
  changelogSummary: 'Содержание',
  changelogExpand: 'Подробнее',
  changelogCollapse: 'Свернуть',
  changelogUpdated: 'Журнал обновлён: {date}',
  statusConfirmed: 'Подтверждено',
  statusReported: 'Сообщается',
  statusObserved: 'Наблюдается',
  statusDataQuality: 'Качество данных',
  statusDescConfirmed: 'Указано в метаданных SIAT или опубликованном правовом акте',
  statusDescReported: 'Сообщает вторичный источник; первичный акт не опубликован',
  statusDescObserved: 'Видно в данных; причина не подтверждена издателем',
  statusDescDataQuality: 'Вероятно артефакт публикации, а не реальное изменение',
  footerSource:
    'Источник: SIAT, Агентство статистики при Президенте Республики Узбекистан (siat.stat.uz).',
  footerLicense: 'Лицензия: CC BY 4.0.',
  footerSnapshot: 'Дата снимка: {date}. Месячные ряды — по состоянию на {last}.',
  footerNoLookup:
    'Этот сайт не является поиском предприятий: только официальная статистика и история определений. Все числа берутся из /api, то есть из снимка в data/.',
  footerSeries: 'Основные серии',
  footerBuilt: 'Biznes Kompas · Open Data Challenge 2026',
  footerNavSource: 'Перейти на портал SIAT',
  dataNote: 'Загрузка',
  metaSnapshot: 'Снимок',
}

const en: Record<StringKey, string> = {
  brand: 'Biznes Kompas',
  skip: 'Skip to main content',
  navNumbers: 'Numbers',
  navRegions: 'Regions',
  navChanges: 'Change log',
  navSources: 'Sources',
  loading: 'Loading data…',
  errorTitle: 'API did not respond',
  errorBody:
    'Is the backend running on 127.0.0.1:8000? The data comes from the SIAT snapshot in data/.',
  retry: 'Try again',
  noData: 'No data',
  sourceLink: 'Source',
  heroTitle: 'One country. Two counts.',
  heroLede:
    'The Statistics Agency publishes the number of operating enterprises under two definitions: excluding farms and dehkan farms, and including them. As of 1 November 2026 the gap is {gap}.',
  heroExcl: 'Excluding farms and dehkan farms',
  heroIncl: 'Including farms and dehkan farms',
  heroGap: 'Gap',
  heroAsOf: 'As of {date}',
  heroSeries: 'SIAT series',
  heroLedeShort:
    'One indicator, two definitions. Are farms and dehkan farms counted?',
  scrollHint: 'Scroll down',
  reportedTitle: 'Which number have you seen?',
  reportedDek:
    'Figures published in 2026 and how they map to SIAT series. Each entry carries its source and the date it was checked.',
  reportedMatched: 'Matched series',
  reportedUnmatched: 'Not matched yet',
  reportedChecked: 'Checked',
  reportedDefStated: 'Definition stated in article',
  reportedDefMissing: 'Definition not stated in article',
  reportedQuote: 'Quote',
  reportedStatus: 'Status',
  reportedSource: 'Source',
  regionTitle: 'The register by region',
  regionDek:
    'Each bar is the number of registered enterprises on 1 January: operating plus inactive. 2010–2026, republic and 14 regions.',
  regionPicker: 'Region',
  regionOperating: 'Operating',
  regionInactive: 'Inactive',
  regionRegistered: 'Registered',
  regionYear: 'Year',
  regionStockTitle: 'Composition of the register',
  regionStockNote:
    'Each bar is the full register on 1 January, excluding farms and dehkan farms. The gold layer is firms flagged inactive.',
  regionFlowTitle: 'New and liquidated firms',
  regionFlowNote:
    'Flows from January to December. The 2025 spike follows Cabinet Resolution No. 170 (BK-007, reported).',
  regionNew: 'Newly created',
  regionLiquidated: 'Liquidated',
  regionTabStock: 'Register stock',
  regionTabFlow: 'Flows',
  regionChartAria: 'Annual enterprise count chart for the selected region',
  chartOpenSeries: 'SIAT series',
  changelogTitle: 'Change log',
  changelogDek:
    'Every definition, rule or data change — with its status and source. SIAT gives no reason for the changes, so the status is shown openly on every entry.',
  changelogFilterAll: 'All',
  changelogOriginalNote:
    'Log entry text is shown in the source language (English); headings and status labels are translated.',
  changelogEffective: 'Effective',
  changelogType: 'Type',
  changelogSeries: 'SIAT series',
  changelogEffect: 'Effect',
  changelogSource: 'Source',
  changelogSummary: 'Summary',
  changelogExpand: 'Details',
  changelogCollapse: 'Close',
  changelogUpdated: 'Log updated: {date}',
  statusConfirmed: 'Confirmed',
  statusReported: 'Reported',
  statusObserved: 'Observed',
  statusDataQuality: 'Data quality',
  statusDescConfirmed: 'Stated in SIAT metadata or a published legal act',
  statusDescReported: 'Reported by a secondary source; primary act not public',
  statusDescObserved: 'Visible in the data; cause not confirmed by the publisher',
  statusDescDataQuality: 'Likely a publishing artefact, not a real change',
  footerSource:
    'Source: SIAT, Statistics Agency under the President of the Republic of Uzbekistan (siat.stat.uz).',
  footerLicense: 'Licence: CC BY 4.0.',
  footerSnapshot: 'Snapshot date: {date}. Monthly series run to {last}.',
  footerNoLookup:
    'This site is not a company lookup: it shows official statistics and the history of definitions only. Every number is fetched from /api, built from the snapshot in data/.',
  footerSeries: 'Core series',
  footerBuilt: 'Biznes Kompas · Open Data Challenge 2026',
  footerNavSource: 'Open the SIAT portal',
  dataNote: 'Loading',
  metaSnapshot: 'Snapshot',
}

export const STRINGS: Record<Lang, Record<StringKey, string>> = { uz, ru, en }

export function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match)
}

const regionNames: Record<string, Record<Lang, string>> = {
  '1700': {
    uz: 'O‘zbekiston Respublikasi',
    ru: 'Республика Узбекистан',
    en: 'Republic of Uzbekistan',
  },
  '1703': { uz: 'Andijon viloyati', ru: 'Андижанская область', en: 'Andijan region' },
  '1706': { uz: 'Buxoro viloyati', ru: 'Бухарская область', en: 'Bukhara region' },
  '1708': { uz: 'Jizzax viloyati', ru: 'Джизакская область', en: 'Jizzakh region' },
  '1710': { uz: 'Qashqadaryo viloyati', ru: 'Кашкадарьинская область', en: 'Kashkadarya region' },
  '1712': { uz: 'Navoiy viloyati', ru: 'Навоийская область', en: 'Navoi region' },
  '1714': { uz: 'Namangan viloyati', ru: 'Наманганская область', en: 'Namangan region' },
  '1718': { uz: 'Samarqand viloyati', ru: 'Самаркандская область', en: 'Samarkand region' },
  '1722': { uz: 'Surxondaryo viloyati', ru: 'Сурхандарьинская область', en: 'Surkhandarya region' },
  '1724': { uz: 'Sirdaryo viloyati', ru: 'Сырдарьинская область', en: 'Syrdarya region' },
  '1726': { uz: 'Toshkent shahri', ru: 'город Ташкент', en: 'Tashkent city' },
  '1727': { uz: 'Toshkent viloyati', ru: 'Ташкентская область', en: 'Tashkent region' },
  '1730': { uz: 'Farg‘ona viloyati', ru: 'Ферганская область', en: 'Fergana region' },
  '1733': { uz: 'Xorazm viloyati', ru: 'Хорезмская область', en: 'Khorezm region' },
  '1735': {
    uz: 'Qoraqalpog‘iston Respublikasi',
    ru: 'Республика Каракалпакстан',
    en: 'Republic of Karakalpakstan',
  },
}

export function regionName(code: string, fallback: string, lang: Lang): string {
  return regionNames[code]?.[lang] ?? fallback
}

const statusKey: Record<string, StringKey> = {
  confirmed: 'statusConfirmed',
  reported: 'statusReported',
  observed: 'statusObserved',
  'data-quality': 'statusDataQuality',
}

const statusDescKey: Record<string, StringKey> = {
  confirmed: 'statusDescConfirmed',
  reported: 'statusDescReported',
  observed: 'statusDescObserved',
  'data-quality': 'statusDescDataQuality',
}

export function statusLabel(status: string, t: Record<StringKey, string>): string {
  const key = statusKey[status]
  return key ? t[key] : status
}

export function statusDescription(status: string, t: Record<StringKey, string>): string | null {
  const key = statusDescKey[status]
  return key ? t[key] : null
}

export const numberLocale: Record<Lang, string> = {
  uz: 'uz-UZ',
  ru: 'ru-RU',
  en: 'en-US',
}

export function formatNumber(value: number | null | undefined, lang: Lang): string {
  if (value === null || value === undefined) return '—'
  return new Intl.NumberFormat(numberLocale[lang]).format(value)
}

const months: Record<Lang, string[]> = {
  uz: [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentyabr',
    'oktyabr',
    'noyabr',
    'dekabr',
  ],
  ru: [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
}

// Explicit month names keep Uzbek and Russian dates readable in every browser
// (Intl uz-UZ can fall back to "2026 M11 1" on some engines).
export function formatDate(iso: string, lang: Lang): string {
  if (!iso || iso === 'n/a') return iso || '—'
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!match) return iso
  const year = match[1]
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12) return iso
  if (lang === 'uz') return `${day}-${months.uz[month - 1]} ${year}`
  return `${day} ${months[lang][month - 1]} ${year}`
}
