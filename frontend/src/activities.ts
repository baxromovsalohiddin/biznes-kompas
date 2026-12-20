import data from './ifut.json'
export const activities: Record<string,string[]> = data.activities
export const places = data.places as Record<string,(string|number)[]>
const aliases: Record<string,string> = {
  '56.10':'kafe cafe oshxona fast food coffee restoran restaurant qahvaxona кафе ресторан кофейня',
  '85.59':'kurs o‘quv markazi education курсы','86.21':'klinika clinic клиника',
  '45.20':'avtoservis avtomoyka','47.71':'kiyim do‘koni','01.11':'dehqonchilik',
  '14.13':'tikuv sexi', '56.30':'bar ichimlik', '47.73':'dorixona apteka',
  '10.71':'novvoyxona tandir', '47.11':'market oziq ovqat', '96.02':'barber salon',
  '62.01':'IT dasturchi', '86.23':'stomatologiya', '55.10':'hotel mehmonxona',
}
const reports: Record<string,string> = {
  '85.59':'education','86.21':'clinic','86.22':'clinic','47.71':'retail','14.13':'workshop',
  '56.10':'restaurant','47.73':'pharmacy','10.71':'bakery','47.11':'grocery',
  '96.02':'beauty','62.01':'it','86.23':'clinic','55.10':'hotel','45.20':'auto',
}
const clean = (s:string) => s.toLowerCase().replace(/[‘’ʻʼ'.\s-]/g,'')
export const regions = Object.keys(places).filter(k=>k.length===4)

export const modelFor = (code:string) => reports[code.slice(0,5)]
export const codes = Object.keys(activities)
export function matchingCodes(query:string) {
  const needle=clean(query)
  return needle ? codes.filter(k=>[k,...activities[k].slice(0,2),aliases[k.slice(0,5)]||''].some(v=>clean(v).includes(needle))) : codes
}
export function codeForModel(type:string, previous:string) {
  if (modelFor(previous)===type) return previous
  if(type==='cafe') return '56.10.0'
  return codes.find(k=>modelFor(k)===type)||''
}
export function inferPlace(query:string) {
  const q=clean(query)
  const matches=Object.keys(places).filter(k=>q.includes(clean(String(places[k][0]).trim().replace(/ (tumani|shahri|viloyati)$/i,''))))
  const exact=matches.find(k=>q.includes(clean(String(places[k][0]))))
  if(exact) return exact
  const areas=matches.filter(k=>k.length===4)
  if(areas.length===1) return areas[0]
  return matches.length===1 ? matches[0] : ''
}
export function inferCode(query:string) {
  const q=clean(query)
  if(q.length<3) return ''
  const direct=matchingCodes(query)
  if(direct.length===1) return direct[0]
  const cls=Object.keys(aliases).find(k=>aliases[k].split(' ').some(word=>clean(word).length>=4 && q.includes(clean(word))))
  return cls ? codes.find(k=>k.startsWith(cls))||'' : ''
}
