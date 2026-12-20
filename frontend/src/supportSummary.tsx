/* Plain-language summary at the top of the state-support ("Davlat ko‘magi") section.
   Each theme lists the measures it summarises by their English name in ifut.json support;
   every figure in the text below comes from those rows (figures column), and the theme links
   to the same source documents. A theme shows only if one of its measures applies here.
   Written by Biznes Kompas (Claude), 20 Dec 2026: a summary, not official text. */
import { lexName, lexNote } from './lexDocs'
type Lang = 'uz'|'ru'|'en'
type Row = {measure:string;source_url:string}
type Theme = {key:string;measures:string[];text:Record<Lang,[string,string]>}

export const THEMES: Theme[] = [
  {key:'tax',measures:['Turnover-tax ceiling raised','Optional simplified VAT','Catering VAT refund','Double deduction of accounting and tax-adviser fees','Automatic small VAT refunds','Fast VAT refunds for low-risk taxpayers','Second Chance tax amnesty','Rent for land next to catering/trade/service premises'],
    text:{
      uz:['Soliq yengilroq va soddaroq','Aylanma solig‘i chegarasi yiliga 12000 BHM gacha oshdi. Ovqatlanish, savdo va xizmatda 6% lik soddalashtirilgan QQS (foyda solig‘i 0%) tanlash mumkin. Ovqatlanishda to‘langan QQSning 40% i qaytariladi. Buxgalter xizmati ikki baravar chegiriladi, kichik QQS summalari avtomatik qaytariladi.'],
      ru:['Налоги ниже и проще','Порог налога с оборота поднят до 12000 БРВ в год. В общепите, торговле и услугах можно выбрать упрощённый НДС 6% (налог на прибыль 0%). В общепите возвращается 40% уплаченного НДС. Расходы на бухгалтера вычитаются вдвойне, небольшие суммы НДС возвращаются автоматически.'],
      en:['Lower, simpler taxes','The turnover-tax ceiling rose to 12000 BHM a year. Catering, trade and services can opt for a 6% simplified VAT (profit tax 0%). Catering gets 40% of VAT paid refunded. Accounting fees are deducted twice, and small VAT refunds are automatic.']}},
  {key:'checks',measures:['Inspection moratorium','First-offence warning instead of fine','No tax audit for low risk','No audit if medium risks fixed'],
    text:{
      uz:['Tekshiruvlar kamroq','Kichik biznesga 3 yil tekshiruv moratoriysi (istisnolar bor). Birinchi zararsiz qoidabuzarlik uchun jarima o‘rniga 10 kun muhlat beriladi. Soliq xavfi past bo‘lsa (500 mln so‘mgacha) soliq tekshiruvi o‘tkazilmaydi.'],
      ru:['Меньше проверок','Для малого бизнеса мораторий на проверки на 3 года (есть исключения). За первое безвредное нарушение вместо штрафа даётся 10 дней на исправление. При низком налоговом риске (до 500 млн сумов) налоговой проверки нет.'],
      en:['Fewer inspections','Small businesses get a 3-year inspection moratorium (with exceptions). A first harmless violation gets 10 days to fix instead of a fine. No tax audit when the tax risk is low (up to 500 mn soum).']}},
  {key:'money',measures:['Loan guarantees (Entrepreneurship Development Company)','Preferential loans for disciplined businesses','Refinancing of micro-project loans','Loans for "champion" entrepreneurs','Lower refinancing rate for hiring Social Register family members',"Interest compensation on commercial bank loans ('2+3' rule)",'Kelajak tadbirkori startup fund (UzVC)'],
    text:{
      uz:['Kredit, kafillik va foiz yordami','Tadbirkorlikni rivojlantirish kompaniyasi kreditning 75% igacha (10 mlrd so‘mgacha) kafillik beradi. Intizomli biznesga 5 mlrd so‘mgacha asosiy stavkadan 2 p.p. past kredit. Tijorat banki krediti foizining asosiy + 4 p.p. dan yuqori qismi 10 p.p. gacha qoplanadi («2+3» qoidasi).'],
      ru:['Кредиты, гарантии и помощь с процентами','Компания развития предпринимательства гарантирует до 75% кредита (до 10 млрд сумов). Дисциплинированному бизнесу кредит до 5 млрд сумов на 2 п.п. ниже основной ставки. Часть ставки банковского кредита выше основной + 4 п.п. компенсируется до 10 п.п. (правило «2+3»).'],
      en:['Loans, guarantees and help with interest','The Entrepreneurship Development Company guarantees up to 75% of a loan (cap 10 bn soum). Businesses with good discipline can borrow up to 5 bn soum at 2 pp below the base rate. The part of a bank-loan rate above base + 4 pp is compensated, up to 10 pp (the "2+3" rule).']}},
  {key:'start',measures:['Online registration, automatic tax, e-wallet instead of bank account','Free tax reporting for new businesses','Utility prepayment cut','Cash settlement cap raised'],
    text:{
      uz:['Boshlash osonroq','YaTT va o‘zini o‘zi band qilganlar onlayn ro‘yxatdan o‘tadi, bank hisobi o‘rniga elektron hamyon ishlatishi mumkin. Yangi biznes uchun Soliq-servis dastlabki 6 oy hisobotlarni bepul topshiradi. Masofaviy hisoblagich bo‘lsa, kommunal oldindan to‘lov 15% ga tushdi.'],
      ru:['Проще начать','ИП и самозанятые регистрируются онлайн и могут использовать электронный кошелёк вместо банковского счёта. Новому бизнесу Soliq-servis бесплатно сдаёт отчётность первые 6 месяцев. При дистанционных счётчиках предоплата за коммунальные услуги снижена до 15%.'],
      en:['An easier start','Sole proprietors and the self-employed register online and can use an e-wallet instead of a bank account. Soliq-servis files a new business’s reports free for the first 6 months. With remote meters, the utility prepayment is down to 15%.']}},
  {key:'space',measures:['Vacant space in social facilities for private use','Industrial Development Fund loans to buy space in multi-storey industrial buildings','Free use of technical-school buildings','Tourist streets programme'],
    text:{
      uz:['Joy va bino (Toshkent)','Toshkentda ijtimoiy ob‘ektlardagi bo‘sh joylar xususiy biznesga 5 yilgacha beriladi. Ishlab chiqarish uchun ko‘p qavatli sanoat binolarida 1000 m² gacha joy olishga 7 yillik, yillik 10% li kredit bor.'],
      ru:['Помещения (Ташкент)','В Ташкенте пустующие площади в социальных объектах передаются частному бизнесу на срок до 5 лет. Для производства есть кредит на 7 лет под 10% годовых на покупку до 1000 м² в многоэтажных промзданиях.'],
      en:['Premises (Tashkent)','In Tashkent, vacant space in social facilities goes to private businesses for up to 5 years. Manufacturers can get a 7-year loan at 10% a year to buy up to 1000 m² in multi-storey industrial buildings.']}},
  {key:'youth',measures:['Youth Business microloans (Aloqabank)','Youth Jobs loans','Kelajakka qadam (Uzmilliybank)','Youth business incubator in Tashkent city','Youth Entrepreneurship Fund loans','Utility connection costs covered'],
    text:{
      uz:['Yoshlar uchun (31 yoshgacha)','Aloqabank «Yoshlar biznesi»: 100 mln so‘mgacha (sug‘urta yoki kafil bilan) yoki 300 mln (garov bilan), 7 yilgacha. O‘zmilliybank «Kelajakka qadam»: garovsiz 20 mln so‘mgacha. Yoshlar firmalariga kommunal tarmoqqa ulanish 10 BHM gacha qoplanadi.'],
      ru:['Для молодёжи (до 31 года)','Алокабанк «Молодёжный бизнес»: до 100 млн сумов (под страховку или поручительство) или 300 млн (под залог), до 7 лет. Узнацбанк «Kelajakka qadam»: без залога до 20 млн сумов. Молодёжным фирмам подключение к сетям покрывается до 10 БРВ.'],
      en:['For young people (under 31)','Aloqabank "Youth Business": up to 100 mn soum (with insurance or a guarantor) or 300 mn (with collateral), up to 7 years. Uzmilliybank "Kelajakka qadam": up to 20 mn soum unsecured. Youth-run firms get utility connection costs covered up to 10 BHM.']}},
  {key:'women',measures:["Credit lines for women's projects via Xalq banki, Mikrokreditbank and Hamroh",'Women-led SME loans'],
    text:{
      uz:['Ayollar uchun','Xalq banki, Mikrokreditbank va Hamroh orqali ayollar loyihalariga kredit liniyalari (7 yil, 3 yil imtiyoz). Ayollar boshqaradigan va kamida 10 ish o‘rni yaratadigan KOBga 25 000 BHM gacha kredit va 70% gacha kafillik.'],
      ru:['Для женщин','Кредитные линии на женские проекты через Халк банк, Микрокредитбанк и Hamroh (7 лет, 3 года льготы). МСБ под руководством женщин, создающему не менее 10 рабочих мест: кредит до 25 000 БРВ и гарантия до 70%.'],
      en:['For women','Credit lines for women’s projects through Xalq banki, Mikrokreditbank and Hamroh (7 years, 3 years grace). Women-led SMEs creating at least 10 jobs: loans up to 25,000 BHM with a guarantee of up to 70%.']}},
]

const L = {
  uz:{head:'Qisqacha', note:'Qisqa xulosani Biznes Kompas yozgan, bu rasmiy matn emas. Shartlar va istisnolar quyidagi hujjatlarda. BHM — bazaviy hisoblash miqdori.', n:(k:number)=>`${k} ta chora`, src:'Manba, lex.uz'},
  ru:{head:'Коротко', note:'Краткое содержание написано Biznes Kompas, это не официальный текст. Условия и исключения в документах ниже. БРВ — базовая расчётная величина.', n:(k:number)=>`мер: ${k}`, src:'Источник, lex.uz'},
  en:{head:'In short', note:'This summary is written by Biznes Kompas, not official text. Conditions and exceptions are in the documents below. BHM is the base calculation amount.', n:(k:number)=>`${k} ${k===1?'measure':'measures'}`, src:'Source, lex.uz'},
}

export function SupportSummary({rows,lang,link}:{rows:Row[];lang:Lang;link:(url:string)=>string}){
  const have=new Map(rows.map(r=>[r.measure,r]))
  const shown=THEMES.map(t=>({t,hits:t.measures.filter(m=>have.has(m))})).filter(x=>x.hits.length)
  if(!shown.length) return null
  const l=L[lang]
  return <div className="support-summary">
    <h3>{l.head}</h3>
    <div className="support-themes">{shown.map(({t,hits})=>{
      const [title,body]=t.text[lang]
      const urls=[...new Set(hits.map(m=>have.get(m)!.source_url))]
      return <article key={t.key}>
        <b>{title}</b>
        <p>{body}</p>
        <small>{l.n(hits.length)} · {l.src}: {urls.map((u,i)=><span key={u}>{i?', ':''}<a href={link(u)}>{lexName(u,lang)??'lex.uz'}</a>{lexNote(u,lang)}</span>)}</small>
      </article>})}</div>
    <p className="support-note">{l.note}</p>
  </div>
}
