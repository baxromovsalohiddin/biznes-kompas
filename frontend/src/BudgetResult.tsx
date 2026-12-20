import {useState} from 'react'
import {places} from './activities'
import {comparePlans, estimate} from './budget'
import Catalog from './Catalog'
import { useMoney } from './currency'
import './budget.css'

type Request = {budget:number;code:string;region:string;district:string;lang?:'uz'|'ru'|'en'}

function Lines({items}:{items:[string,number][]}){
  const fmt=useMoney()
  return <dl className="cost-lines">{items.map(([label,value])=>
    <div key={label}><dt>{label}</dt><dd>{fmt(value)}</dd></div>
  )}</dl>
}

export default function BudgetResult({budget,code,region,district,lang}:Request){
  const fmt=useMoney()
  const location=district||region
  const plans=comparePlans(budget,location)
  const [choice,choose]=useState(code||plans[0].code)
  const plan=estimate(choice,budget,location)
  const guide=<Catalog automatic key={choice} code={choice} region={region} district={district} lang={lang}/>
  if(!plan) return <><p>Bu faoliyat uchun kichik biznes xarajatlarini avtomatik baholashga asos yetarli emas.</p>{guide}</>
  const p=plan
  const covered=plans.filter(x=>x.balance>=0).length
  const people=p.team.reduce((n,r)=>n+r.count,0)
  const gap=p.balance<0
  return <div className="cash-plan" lang="uz">
    <div className="plan-top">
      <span>{places[location][0]} · Budjet {fmt(budget)}</span>
      <a href="#top">Budjetni o‘zgartirish ↑</a>
    </div>
    {!code&&<>
      <h2>{covered ? '13 variantdan '+covered+' tasi budjetga mos' : '13 variant uchun ham mablag‘ yetishmaydi'}</h2>
      <p>{covered?'Uch oylik xarajati qoplanadigan variantlar ichida olti oylik zaxiraga eng yaqini birinchi ko‘rsatiladi.':'Eng kam mablag‘ talab qiladigan variant birinchi ko‘rsatiladi.'} Narxga ochilish va uch oylik doimiy xarajat kiradi.</p>
      <div className="plan-options">{plans.slice(0,3).map(x=>
        <button key={x.code} aria-pressed={choice===x.code} onClick={()=>choose(x.code)}>
          <span>{x.name}</span><strong>{fmt(x.required)}</strong>
          <small>{x.balance<0?fmt(-x.balance)+' yetishmaydi':'Budjetga mos'}</small>
        </button>)}</div>
      <details className="other-plans"><summary>Qolgan 10 ta variant</summary>
        {plans.slice(3).map(x=><button key={x.code} aria-pressed={choice===x.code} onClick={()=>choose(x.code)}>{x.name} · {fmt(x.required)}</button>)}
      </details>
    </>}
    <article className="estimate" aria-live="polite">
      <small>{choice} · {p.specific?'Namunaviy biznes rejasi':'Soha bo‘yicha dastlabki taxmin'}</small>
      <h2>{p.name}</h2>
      {!p.specific&&<p>Bu faoliyatga xos narxlar tasdiqlanmagan. Jihoz va maydon keng soha modeli bo‘yicha, har bir lavozim maoshi esa SIAT sektor o‘rtachasi bo‘yicha olindi. Maxsus kapital va ruxsat xarajatlari kiritilmagan.</p>}
      <div className="figures">
        <div>Ochilish uchun<b>{fmt(p.startup)}</b></div>
        <div>Har oy doimiy<b>{fmt(p.fixed)}</b></div>
        <div>3 oylik zaxira bilan<b>{fmt(p.required)}</b></div>
      </div>
      <p className={gap?'shortfall':'surplus'}><b>{fmt(Math.abs(p.balance))} {gap?'yetishmaydi':'ortib qoladi'}.</b> {p.startup>budget?'Ochilishning o‘ziga '+fmt(p.startup-budget)+' yetishmaydi.':'Savdo bo‘lmasa, qolgan pul taxminan '+(Math.floor(p.months*10)/10).toLocaleString('uz-UZ')+' oyga yetadi.'}</p>
      <h3>{people?people+' nafar xodim yollash rejasi':'Yollanma xodimsiz boshlash'}</h3>
      <p>Sizning vazifangiz · {p.owner}. Bir smena, haftasiga 40 soat. Maoshlar soliqdan oldingi oylik summalar.</p>
      <Lines items={p.team.map(r=>[r.role+' · '+r.count+' × '+fmt(r.pay),r.count*r.pay])}/>
      <p><b>Jami oylik fondi · {fmt(p.gross)}</b> · Ijtimoiy soliq bilan {fmt(p.gross+p.social)}</p>
      <div className="plan-columns">
        <div><h3>Bir martalik xarajatlar</h3><Lines items={[
          ['Jihoz',p.equipment],['Ta’mir',p.repairs],['Birinchi tovar va xomashyo',p.stock],['Ijara depoziti',p.rent],
        ]}/></div>
        <div><h3>Har oylik xarajatlar</h3><Lines items={[
          ['Xodimlar maoshi',p.gross],['Ijtimoiy soliq · 12%',p.social],['Egasi uchun ajratma',p.ownerDraw],
          ['Ijara · '+p.area+' m²',p.rent],['Kommunal va aloqa',p.utilities],['Reklama va boshqa',p.overhead],
        ]}/></div>
      </div>
      <h3>Xarajatni qoplash uchun savdo</h3>
      <p>Har oy <b>{fmt(p.target)}</b> yoki 22 ish kunida kuniga <b>{fmt(Math.ceil(p.target/22))}</b>. Har 100 so‘m tushumdan {p.variable} so‘mi tovar, xomashyo va boshqa o‘zgaruvchan xarajatga ketishi taxmin qilindi.</p>
      <p className="basis">{p.rentBasis}. {p.specific?'Maoshlar va boshqa summalar rejalashtirish uchun taxminiy. ':''}Savdo maqsadi doimiy xarajatni qoladigan ulushga bo‘lish orqali hisoblandi. <a href="https://gov.uz/oz/urganch/news/view/138410">Ijtimoiy soliq</a> uchun umumiy stavka ishlatildi. Boshqa soliqlar, kredit, litsenziya va qo‘shimcha smenalar kirmagan.</p>
    </article>
    {guide}

  </div>
}
