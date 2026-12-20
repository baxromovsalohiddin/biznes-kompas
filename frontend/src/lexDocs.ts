/* lex.uz gives each language version of a decree its own document number; the /uz/, /ru/, /en/
   part of the address only changes the site menus. This table maps each decree to its Uzbek
   (Latin script: the minus sign), Russian and English document, checked by opening each page
   on 20 Dec 2026. */
type Lang = 'uz'|'ru'|'en'
export const LEX_DOCS: {name:string;uz:string;ru:string;en:string}[] = [
  {name:'PF-100',uz:'-8236831',ru:'8237115',en:'8237126'},
  {name:'PF-175',uz:'-8442717',ru:'8442719',en:'8447359'},
  {name:'PF-176',uz:'-7746045',ru:'7746067',en:'7749492'},
  {name:'PQ-279',uz:'-8361482',ru:'8370133',en:'8370144'},
  {name:'PF-95',uz:'-8210422',ru:'8210425',en:'8217143'},
  {name:'PQ-247',uz:'-7681520',ru:'7681524',en:'7683030'},
  {name:'PQ-322',uz:'-7807664',ru:'7807765',en:'7807776'},
  {name:'PQ-210',uz:'-8239691',ru:'8239706',en:'8242913'},
  {name:'PQ-148',uz:'-8154679',ru:'8157042',en:'8157054'},
  {name:'PQ-96',uz:'-7422410',ru:'7422418',en:'7426134'},
  {name:'PF-240',uz:'-7878175',ru:'7878191',en:'7880632'},
]
// Full text checked on 20 Dec 2026: Uzbek has all 11; Russian lacks PQ-279, PQ-322 and PQ-148
// (title only); English has only PF-100. A missing language falls back to Russian, then Uzbek.
const NO_TEXT: Record<Lang,string[]> = {uz:[], ru:['PQ-279','PQ-322','PQ-148'], en:['PF-175','PF-176','PQ-279','PF-95','PQ-247','PQ-322','PQ-210','PQ-148','PQ-96','PF-240']}
function textLang(name:string,lang:Lang):Lang{
  for(const l of [lang,'ru','uz'] as Lang[]) if(!NO_TEXT[l].includes(name)) return l
  return 'uz'
}
const IN: Record<Lang,Record<Lang,string>> = {
  uz:{uz:'',ru:' (rus tilida)',en:' (ingliz tilida)'},
  ru:{uz:' (на узбекском)',ru:'',en:' (на английском)'},
  en:{uz:' (in Uzbek)',ru:' (in Russian)',en:''},
}
const NAMES_RU: Record<string,string> = {PF:'УП',PQ:'ПП'}
function find(url:string){
  const id=url.match(/lex\.uz\/(?:(?:en|ru|uz)\/)?(?:docs|acts)\/-?(\d+)/)?.[1]
  return id ? LEX_DOCS.find(d=>[d.uz,d.ru,d.en].some(x=>x.replace('-','')===id)) : undefined
}
/** The lex.uz address of the same decree in the site language; other links are left as they are. */
export function lexLink(url:string,lang:Lang){
  const d=find(url)
  if(!d) return url
  const t=textLang(d.name,lang)
  return `https://lex.uz/${lang}/docs/${d[t]}`
}
/** " (in Russian)" etc. when the linked text is not in the site language, else "". */
export function lexNote(url:string,lang:Lang){
  const d=find(url)
  return d ? IN[lang][textLang(d.name,lang)] : ''
}
/** Short decree name (PF-100 / УП-100) for a lex.uz link, or null if it is not in the table. */
export function lexName(url:string,lang:Lang){
  const d=find(url)
  if(!d) return null
  if(lang!=='ru') return d.name
  const [k,n]=d.name.split('-')
  return `${NAMES_RU[k]??k}-${n}`
}
