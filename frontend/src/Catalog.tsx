import { useState } from 'react'
import data from './ifut.json'
import supportI18n from './support_i18n.json'
import { SupportSummary } from './supportSummary'
import { lexLink, lexNote } from './lexDocs'
import { useMoney } from './currency'
import './catalog.css'

const activities: Record<string,string[]> = data.activities
const guides: Record<string,string[]> = data.guides
const places = data.places as Record<string,(string|number)[]>
const localWages: Record<string,number> = data.localWages
const wages: Record<string,number> = data.wages
const categories: Record<string,string> = {'01':'agriculture','02':'agriculture','03':'agriculture',
  '47':'retail','55':'tourism','56':'catering','62':'it','85':'education','87':'social_care','88':'social_care'}
const fmt = (n:number) => n.toLocaleString('ru-RU')
const dots: Record<string,string> = {'7689651':'41.29095079,69.34209843','7551286':'41.354343,69.223349'}
const hh = 'https://tashkent.hh.uz/vacancies/'

/* The state-support section follows the site language. Measure summaries exist in English
   (ifut.json); Uzbek and Russian versions are Claude's translations (support_i18n.json) and say so.
   lex.uz links open the document in the chosen language where lex.uz has it. */
type Lang = 'uz'|'ru'|'en'
const measuresI18n = supportI18n.measures as Record<string,{uz:string[];ru:string[]}>
const SUPPORT = {
  uz:{title:'Davlat ko‘magi',
    vat:<>Umumiy ovqatlanishda tegishli shartlar bajarilsa, to‘langan QQSning 40 foizi qaytarilishi mumkin. Soddalashtirilgan 6 foizlik QQS tartibida qaytarish qo‘llanmaydi. <a href={lexLink("https://lex.uz/docs/8237126","uz")}>PF-100, 3–6-bandlar</a></>,
    intro:'Hudud va keng soha bo‘yicha tekshirish uchun hujjatlar. Korxona shakli, muddati va ariza shartlarini manbada tekshiring. Imtiyozlar hisobga avtomatik qo‘shilmaydi.',
    docs:(n:number)=>`Hujjatlar (${n})`, from:'amal qiladi:',
    machine:'Qisqacha mazmun ingliz tilidan Claude tomonidan tarjima qilingan, rasmiy matn emas. Aniq shartlar havoladagi hujjatda.'},
  ru:{title:'Господдержка',
    vat:<>В общепите при выполнении условий можно вернуть 40% уплаченного НДС. При упрощённом НДС 6% возврат не применяется. <a href={lexLink("https://lex.uz/docs/8237126","ru")}>УП-100, пункты 3–6</a></>,
    intro:'Документы для проверки по региону и широкой отрасли. Проверьте в источнике форму предприятия, сроки и условия заявки. Льготы не добавляются в расчёт автоматически.',
    docs:(n:number)=>`Документы (${n})`, from:'действует:',
    machine:'Краткое содержание переведено Claude с английского, это не официальный текст. Точные условия в документе по ссылке.'},
  en:{title:'State support',
    vat:<>In public catering, 40% of VAT paid can be refunded if the conditions are met. The refund does not apply under the simplified 6% VAT. <a href={lexLink("https://lex.uz/docs/8237126","en")}>PF-100, items 3–6</a></>,
    intro:'Documents to check for this region and broad sector. Check the business form, dates and application conditions in the source. Benefits are not added to the calculation automatically.',
    docs:(n:number)=>`Documents (${n})`, from:'in force:',
    machine:'Summaries written in English from the source documents. Exact conditions are in the linked document.'},
}

function Payroll({staff}:{staff:string}) {
  const money=useMoney()
  const [entries,set] = useState<Record<string,string>>({})
  const [costs,update]=useState<Record<string,string>>({})
  const roles = staff.split(', ')
  const total = roles.reduce((sum,r)=>sum+Number(entries[r]||0)*Number(entries[r+'w']||0),0)
  const missing = roles.some(r=>Boolean(Number(entries[r]))!==Boolean(Number(entries[r+'w'])))
  const fields=['Jihoz va ta’mir','Boshlang‘ich zaxira va depozit','Oylik ijara','Oylik kommunal to‘lovlar','Oylik xomashyo va tovar','Oylik soliq va boshqa xarajatlar']
  const amounts=fields.map(k=>Number(costs[k]||0))
  const once=amounts[0]+amounts[1]
  const monthly=total+amounts.slice(2).reduce((a,b)=>a+b,0)
  return <>
    <p>Jami shtat sonini va bir kishi uchun soliqdan oldingi oylikni so‘mda kiriting. Keraksiz qatorni bo‘sh qoldiring.</p>
    {roles.map(r=><div className="pay" key={r}><span>{r}</span>
      {['','w'].map(k=><input key={k} aria-label={r+(k?' oyligi':' soni')} inputMode="numeric" placeholder={k?'Oylik, so‘m':'Kishi'}
        value={entries[r+k]||''} onChange={e=>set({...entries,[r+k]:e.target.value.replace(/\D/g,'').slice(0,k?10:4)})}/>)}
    </div>)}
    <strong aria-live="polite">{missing?'Tanlangan xodimlarning oyligini kiriting':total?'Oylik ish haqi fondi · '+money(total)+', ish beruvchi soliqlarisiz':'Hisoblash uchun son va oylikni kiriting'}</strong>
    <>
      <h3>Xarajatlar hisobi</h3>
      <p>Summalarni so‘mda kiriting. Bo‘sh qatorlar hisobga olinmaydi. Oylik xarajatga yuqoridagi ish haqi fondi ham kiradi.</p>
      <div className="cost-fields">{fields.map(k=><label key={k}>{k}
        <input inputMode="numeric" placeholder="so‘m" value={costs[k]||""} onChange={e=>update({...costs,[k]:e.target.value.replace(/\D/g,"").slice(0,13)})}/>
      </label>)}</div>
      {!missing&&(once>0||monthly>0)&&<aside aria-live="polite">
        Bir martalik · {money(once)}<br/>Har oy · {money(monthly)}<br/>
        <strong>Boshlash va birinchi oy · {money(once+monthly)}</strong>
      </aside>}
    </>
  </>
}

export default function Catalog({code,region,district,automatic=false,detailed=false,lang='uz'}:{automatic?:boolean;detailed?:boolean;code:string;region:string;district:string;lang?:Lang}){
  const sp=SUPPORT[lang]||SUPPORT.uz
  const money=useMoney()
  const [scopes,loadScopes]=useState<Record<string,string>|null>(null)
  const [failed,setFailed]=useState(false)
  const [selected,compare]=useState<string[]>([])
  const [name,original,section]=activities[code]
  const group=code.slice(0,2), cls=code.slice(0,5)
  const specific=[cls,code.slice(0,4),group].find(k=>guides[k])!
  const [site,gear,staff]=guides[specific]
  const category=section==='C'?'manufacturing':categories[group]
  const local=district||region
  const rents=data.rents.filter(r=>r.district.startsWith(local))
    .sort((a,b)=>Number(!!dots[b.id])-Number(!!dots[a.id])||a.usd/a.area-b.usd/b.area)
  const here=['national',region==='1726'?'tashkent_city':'outside_tashkent']
  const programs=data.support.filter(r=>here.includes(r.where)
    && r.business_types.split(';').some(t=>t==='all'||t===category))
  // Programmes for young people and women apply to the founder, not the activity, so the summary includes them.
  const forPeople=data.support.filter(r=>here.includes(r.where) && r.business_types.split(';').some(t=>t==='youth'||t==='women'))
  const compared=data.rents.filter(r=>selected.includes(r.id)).sort((a,b)=>a.usd-b.usd)
  return <div id="activity-detail" className="catalog" lang="uz">
        <section>
      <small>{section} · {code} / {places[local][0]}</small><h2>{name}</h2>
      <details key={cls} onToggle={async e=>{
        if(!e.currentTarget.open || scopes) return
        setFailed(false)
        try {
          const response=await fetch('./ifut-scope.json')
          if(!response.ok) throw new Error()
          loadScopes(await response.json())
        } catch { setFailed(true) }
      }}><summary>Rasmiy ta’rif, istisnolar va manba</summary>{original} · <a href="https://stat.uz/uz/interaktiv-xizmatlar/statistik-klassifikasiyalar">IFUT-2, O‘zDT 005-2011</a>. Lotin yozuvi avtomatik o‘girildi.
        <p style={{whiteSpace:'pre-line'}}>{failed?'Izoh yuklanmadi. Manbani oching.':scopes?(scopes[cls]||'Bu sinf uchun alohida izoh olinmadi.'):'Yuklanmoqda…'}</p>
      </details>
      {['16.29','46.42'].includes(cls)&&<p>Asosiy jadval va izohlar kodlari farq qiladi. Ro‘yxatdan oldin kodni statistika idorasidan aniqlang.</p>}
      <h3>Joy tanlash</h3><p>{site}.</p>
      <p><b>Reja uchun</b> · {gear}.</p>
      <p>Bu {specific} guruhi uchun namunaviy tavsiya. Ijara shartnomasidan oldin bino vazifasi, texnik shartlar va faoliyatga ruxsatni tekshiring.</p>
      <a href="https://my.gov.uz/uz/faq/5e07def6-850b-491a-9f9b-4f8eb12bfbe7">Ro‘yxatdan o‘tish</a> · <a href="https://license.gov.uz/service/13445">Ruxsat talablari bo‘yicha dastlabki baholash</a>
      {group==='56'&&<p><a href="https://gov.uz/oz/sanepid/pages/sanitariya-va-gigiena-me-yorlari-hamda-qoidalari">Umumiy ovqatlanish sanitariya qoidalari · 0027-22</a></p>}
    </section>
    <section><h2>Jamoa va oylik</h2>
      <p>{wages[section]?<>O‘zbekiston, {section} sektori · <b>{money(wages[section])}/oy</b>. <a href="https://siat.stat.uz/data/506/">SIAT, 2026-yil III chorak</a>. Bu keng soha o‘rtachasi. Tuman va lavozim bo‘yicha farq qiladi.</>:'Soha bo‘yicha maosh ma’lumoti yo‘q.'}</p>
      <p>{places[local][0]} · <b>{money(localWages[local])}/oy</b> barcha qamrab olingan sohalar bo‘yicha. <a href="https://siat.stat.uz/data/522/">SIAT 522, 2026-yil III chorak</a>. Dastlabki ma’lumot, qishloq xo‘jaligi va kichik tadbirkorlik kirmaydi.</p>
      {cls==='56.10'&&<p>Toshkentdagi ayrim HH e’lonlari, qo‘lga tegadigan summa · <a href={hh+'povar_goryachego_cekha'}>oshpaz 300–400 ming/smena</a>, <a href={hh+'sotrudnik-restorana'}>ofitsiant 8–15 mln/oy</a>, <a href={hh+'kassir_v_restoran'}>kassir 4,5–10 mln/oy</a>, <a href={hh+'posudomoyshica'}>idish yuvuvchi 4,5 mln/oy</a>. Takliflar o‘zgaradi.</p>}
      {automatic?null:staff==='Aniqlanmagan'?staff:detailed?<p>Namunaviy jamoa · {staff}. <a href="#report-inputs" onClick={()=>{
        const panel=document.querySelector<HTMLDetailsElement>("#report-inputs")
        if(panel) panel.open=true
      }}>Hisobotda xodimlar soni va oyligini o‘zgartirish</a></p>:<Payroll key={code+local} staff={staff}/>}
    </section>
    <section lang={lang}><h2>{sp.title}</h2>
      {group==='56'&&<p>{sp.vat}</p>}
      <SupportSummary rows={[...programs,...forPeople]} lang={lang} link={u=>lexLink(u,lang)}/>
      <p>{sp.intro}</p>
      <details><summary>{sp.docs(programs.length)}</summary>
        <p className="support-note">{sp.machine}</p>
        {programs.map((r,i)=>{
          const tr=lang==='en'?null:measuresI18n[r.measure]?.[lang]
          const [measure,applies,figures]=tr??[r.measure,r.applies_to,r.figures]
          return <p key={i}><a href={lexLink(r.source_url,lang)}>{measure}</a>{lexNote(r.source_url,lang)} · {sp.from} {r.effective_from.replace(' to ',' – ')}<br/>{applies} · {figures}</p>
        })}</details>
    </section>
    <section><h2>Ijara · {places[local][0]}</h2>
      <p>Hududda barcha sohalar bo‘yicha {fmt(Number(places[local][2]))} ta faol biznes subyekti bor. <a href="https://siat.stat.uz/data/2044/">SIAT, 2026</a>. Bu bevosita raqiblar sonini ko‘rsatmaydi.</p>
      {compared.length>0&&<aside>
        <h3>Tanlangan joylar · {compared.length}/3</h3>
        {compared.map(r=><p key={r.id}>{places[r.district][0]} · <a href={r.url}>#{r.id}</a> · {r.area} m² · ${fmt(r.usd)}/oy · ${(r.usd/r.area).toFixed(2)}/m² <button onClick={()=>compare(selected.filter(id=>id!==r.id))}>Olib tashlash</button></p>)}
        {compared.length>1&&<p>Eng yuqori va past oylik ijara farqi · ${fmt(compared[compared.length-1].usd-compared[0].usd)}</p>}
        <p>Taqqoslashda tanlangan joylar hudud filtridan qat’i nazar saqlanadi.</p>
      </aside>}
      {rents.length?<><p>Hata.uz · 19.12.2026 dagi {rents.length} ta tijorat e’loni. Bino mosligi va bo‘shligini egasi bilan tekshiring. Narxlar oyiga AQSh dollarida.</p>
        <div className="listings">{rents.map(r=><article key={r.id}>
          <b>${fmt(r.usd)} · {r.area} m² · ${(r.usd/r.area).toFixed(2)}/m²</b>
          <p>{places[r.district][0]} · {r.date}</p><a href={r.url}>{r.title}</a>
          <p>{dots[r.id]?<a href={'https://www.google.com/maps/search/?api=1&query='+dots[r.id]}>{r.id==='7689651'?'E’londagi nuqta':'Taxminiy tuman markazi'} ↗</a>:'Aniq koordinata tekshirilmagan'}</p>
          <button disabled={selected.length>=3||selected.includes(r.id)} onClick={()=>compare([...selected,r.id])}>{selected.includes(r.id)?'Tanlangan':'Solishtirishga qo‘shish'}</button>
        </article>)}</div></>:<p>Bu joy bo‘yicha tasdiqlangan ijara namunasi yo‘q.</p>}
    </section>
  </div>
}
