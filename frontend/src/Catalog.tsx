import { useState } from 'react'
import data from './ifut.json'
import './catalog.css'

const activities: Record<string,string[]> = data.activities
const guides: Record<string,string[]> = data.guides
const places = data.places as Record<string,(string|number)[]>
const localWages: Record<string,number> = data.localWages
const wages: Record<string,number> = data.wages
const aliases: Record<string,string> = {
  '56.10':'kafe cafe oshxona fast food coffee restoran', '47.73':'dorixona apteka',
  '10.71':'novvoyxona tandir', '47.11':'market oziq ovqat', '96.02':'barber salon',
  '62.01':'IT dasturchi', '86.23':'stomatologiya', '55.10':'hotel mehmonxona',
}
const reports: Record<string,string> = {
  '56.10':'restaurant','47.73':'pharmacy','10.71':'bakery','47.11':'grocery',
  '96.02':'beauty','62.01':'it','86.23':'clinic','55.10':'hotel','45.20':'auto',
}
const categories: Record<string,string> = {'01':'agriculture','02':'agriculture','03':'agriculture',
  '47':'retail','55':'tourism','56':'catering','62':'it','85':'education','87':'social_care','88':'social_care'}
const fmt = (n:number) => n.toLocaleString('ru-RU')
const clean = (s:string) => s.toLowerCase().replace(/[‘’ʻʼ'.\s-]/g,'')
const regions = Object.keys(places).filter(k=>k.length===4)
const dots: Record<string,string> = {'7689651':'41.29095079,69.34209843','7551286':'41.354343,69.223349'}
const hh = 'https://tashkent.hh.uz/vacancies/'

function Payroll({staff}:{staff:string}) {
  const [entries,set] = useState<Record<string,string>>({})
  const roles = staff.split(', ')
  const total = roles.reduce((sum,r)=>sum+Number(entries[r]||0)*Number(entries[r+'w']||0),0)
  const missing = roles.some(r=>Number(entries[r])>0 && !Number(entries[r+'w']))
  return <>
    <p>Jami shtat sonini va bir kishi uchun soliqdan oldingi oylikni so‘mda kiriting. Keraksiz qatorni bo‘sh qoldiring.</p>
    {roles.map(r=><div className="pay" key={r}><span>{r}</span>
      {['','w'].map(k=><input key={k} aria-label={r+(k?' oyligi':' soni')} inputMode="numeric" placeholder={k?'Oylik, so‘m':'Kishi'}
        value={entries[r+k]||''} onChange={e=>set({...entries,[r+k]:e.target.value.replace(/\D/g,'').slice(0,k?10:4)})}/>)}
    </div>)}
    <strong aria-live="polite">{missing?'Tanlangan xodimlarning oyligini kiriting':total?'Oylik ish haqi fondi · '+fmt(total)+' so‘m, ish beruvchi soliqlarisiz':'Hisoblash uchun son va oylikni kiriting'}</strong>
  </>
}

export default function Catalog(){
  const [scopes,loadScopes]=useState<Record<string,string>|null>(null)
  const [failed,setFailed]=useState(false)
  const [selected,compare]=useState<string[]>([])
  const [query,search]=useState('')
  const [code,pick]=useState('56.10.0')
  const [region,select]=useState('1726')
  const [district,choose]=useState('')
  const matches=Object.keys(activities).filter(k=>clean([k,...activities[k],aliases[k.slice(0,5)]||''].join(' ')).includes(clean(query)))
  const [name,original,section]=activities[code]
  const group=code.slice(0,2), cls=code.slice(0,5)
  const specific=[cls,code.slice(0,4),group].find(k=>guides[k])!
  const [site,gear,staff]=guides[specific]
  const category=section==='C'?'manufacturing':categories[group]
  const local=district||region
  const rents=data.rents.filter(r=>r.district.startsWith(local))
    .sort((a,b)=>Number(!!dots[b.id])-Number(!!dots[a.id])||a.usd/a.area-b.usd/b.area)
  const programs=data.support.filter(r=>['national',region==='1726'?'tashkent_city':'outside_tashkent'].includes(r.where)
    && r.business_types.split(';').some(t=>t==='all'||t===category))
  const options=(keys:string[])=>keys.map(k=><option key={k} value={k}>{places[k][0]}</option>)
  const compared=data.rents.filter(r=>selected.includes(r.id)).sort((a,b)=>a.usd-b.usd)
  return <main className="catalog">
    <a href="./">← Biznes Kompas</a>
    <h1>Qaysi biznesni ochmoqchisiz?</h1>
    <p>IFUT-2 · 683 faoliyat turi · 14 hudud · 206 tuman va shahar</p>
    <div className="finder">
      <label>Faoliyat nomi yoki kodi<input type="search" placeholder="Masalan, restoran yoki 56100" value={query}
        onChange={e=>search(e.target.value)}/></label>
      <label>Hudud<select value={region} onChange={e=>{select(e.target.value);choose('')}}>{options(regions)}</select></label>
      <label>Tuman yoki shahar<select value={district} onChange={e=>choose(e.target.value)}><option value="">Barcha tumanlar</option>
        {options(Object.keys(places).filter(k=>k!==region&&k.startsWith(region)))}</select></label>
    </div>
    {query && <div className="results">{matches.length===0?'Topilmadi. Nomning bir qismini yoki kodni kiriting.':matches.map(k=><button key={k} onClick={()=>{pick(k);search('')}}>{k} · {activities[k][0]}</button>)}</div>}
    {!query && <select aria-label="IFUT faoliyat turi" value={code} onChange={e=>pick(e.target.value)}>{matches.map(k=><option key={k} value={k}>{k} · {activities[k][0]}</option>)}</select>}
    {!query && <>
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
      {reports[cls]&&region==='1726'&&<p><a href={'?q='+encodeURIComponent(name)+'&type='+reports[cls]+'&district='+district}>Toshkent uchun namunaviy xarajatlar va ruxsatlar hisobotini ochish →</a></p>}
    </section>
    <section><h2>Jamoa va oylik</h2>
      <p>{wages[section]?<>O‘zbekiston, {section} sektori · <b>{fmt(wages[section])} so‘m/oy</b>. <a href="https://siat.stat.uz/data/506/">SIAT, 2026-yil III chorak</a>. Bu keng soha o‘rtachasi. Tuman va lavozim bo‘yicha farq qiladi.</>:'Soha bo‘yicha maosh ma’lumoti yo‘q.'}</p>
      <p>{places[local][0]} · <b>{fmt(localWages[local])} so‘m/oy</b> barcha qamrab olingan sohalar bo‘yicha. <a href="https://siat.stat.uz/data/522/">SIAT 522, 2026-yil III chorak</a>. Dastlabki ma’lumot, qishloq xo‘jaligi va kichik tadbirkorlik kirmaydi.</p>
      {cls==='56.10'&&<p>Toshkentdagi ayrim HH e’lonlari, qo‘lga tegadigan summa · <a href={hh+'povar_goryachego_cekha'}>oshpaz 300–400 ming/smena</a>, <a href={hh+'sotrudnik-restorana'}>ofitsiant 8–15 mln/oy</a>, <a href={hh+'kassir_v_restoran'}>kassir 4,5–10 mln/oy</a>, <a href={hh+'posudomoyshica'}>idish yuvuvchi 4,5 mln/oy</a>. Takliflar o‘zgaradi.</p>}
      {staff==='Aniqlanmagan'?staff:<Payroll key={code+local} staff={staff}/>}
    </section>
    <section><h2>Davlat ko‘magi</h2>
      {group==='56'&&<p>Umumiy ovqatlanishda tegishli shartlar bajarilsa, to‘langan QQSning 40 foizi qaytarilishi mumkin. Soddalashtirilgan 6 foizlik QQS tartibida qaytarish qo‘llanmaydi. <a href="https://lex.uz/docs/8237126">PF-100, 3–6-bandlar</a></p>}
      <p>Hudud va keng soha bo‘yicha tekshirish uchun hujjatlar. Korxona shakli, muddati va ariza shartlarini manbada tekshiring. Imtiyozlar hisobga avtomatik qo‘shilmaydi.</p>
      <details><summary>Hujjatlar ({programs.length}) · inglizcha</summary>
        {programs.map((r,i)=><p key={i}><a href={r.source_url}>{r.measure}</a> · {r.effective_from}<br/>{r.applies_to} · {r.figures}</p>)}</details>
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
    </section></>}
  </main>
}
