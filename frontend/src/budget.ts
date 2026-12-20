import data from './ifut.json' with { type: 'json' }

// Scenario inputs, not market quotes. Costs are millions of UZS. Roles are
// paid headcounts for one 40-hour week, not simultaneous shift positions.
type Scenario = [
  title:string, area:number, equipment:number, repairs:number, stock:number,
  utilities:number, overhead:number, variablePercent:number,
  team:[role:string,count:number,monthlyGross:number][], owner:string,
]
const scenarios: Record<string,Scenario> = {
  '85.59.0':['Onlayn dars',0,2,0,0,0.25,0.5,5,[],'O‘qituvchi va mijozlar bilan aloqa'],
  '73.11.0':['Reklama xizmati',0,6,0,0,0.35,1,15,[],'Reklama mutaxassisi'],
  '74.20.0':['Sayyor fotosurat xizmati',0,18,0,0.5,0.3,1.5,15,[],'Fotograf'],
  '95.11.0':['Kompyuter ta’miri',14,8,3,4,0.4,0.6,35,[],'Usta va buyurtma qabul qilish'],
  '96.02.0':['Sartaroshxona',20,12,6,2,0.7,0.8,15,[['Sartarosh',1,5]],'Ikkinchi usta va administrator'],
  '56.30.0':['Kichik qahvaxona',18,22,8,3,1,1,35,[['Barista',1,5]],'Kassir va xaridlar'],
  '14.13.0':['Tikuv ustaxonasi',35,25,6,8,1.2,1,40,[['Tikuvchi',2,4.5]],'Bichuvchi va buyurtma qabul qilish'],
  '47.71.2':['Kiyim do‘koni',32,12,8,38,0.8,1,55,[['Sotuvchi',1,4.5]],'Xaridlar va do‘kon boshqaruvi'],
  '62.01.0':['Dasturlash studiyasi',0,24,0,0,0.6,2,10,[['Dasturchi',2,14]],'Loyiha boshqaruvi va sotuv'],
  '10.71.0':['Novvoyxona',55,55,15,6,4,1.5,40,[['Novvoy',1,7],['Yordamchi',1,4]],'Savdo va ta’minot'],
  '47.11.0':['Oziq-ovqat do‘koni',48,35,12,55,2,1.5,75,[['Sotuvchi-kassir',2,4.5]],'Xaridlar va tovar nazorati'],
  '45.20.1':['Avtoservis',85,80,18,15,2,2,35,[['Mexanik',2,7]],'Qabul va ehtiyot qismlar'],
  '56.10.0':['Kichik restoran',100,95,40,12,5,3,38,[['Oshpaz',1,9],['Oshpaz yordamchisi',1,5],['Ofitsiant',2,5],['Idish yuvuvchi',1,4.5]],'Administrator, kassir va xaridlar'],
}
const activities: Record<string,string[]> = data.activities
const guides: Record<string,string[]> = data.guides
const wages: Record<string,number> = data.wages
const million = 1_000_000
// Central Bank of Uzbekistan official rate dated 19.12.2026, the same one the report uses (USD_TO_SOUM in backend/api/idea_report.py).
const USD_RATE = 12118.67
const rates: Record<string,number> = {
  '1726287':20.84,'1726266':13.78,'1726269':20.53,'1726273':20,'1726290':14.71,
}

function groupScenario(code:string): Scenario | null {
  const [title,,sector] = activities[code]
  const group = code.slice(0,2)
  // Avoid modelling institutional, restricted and capital-intensive activities
  // with the costs of a small office.
  if (['84','92','94','97','98','99','25','80'].includes(group)) return null
  const key = [code.slice(0,5),code.slice(0,4),group].find(k=>guides[k])!
  const roles = guides[key][2].split(', ')
  const salary = Math.round(wages[sector]/100000)/10
  const industrial = 'ABCDEF'.includes(sector)
  const trade = sector==='G'
  return [title,industrial?120:trade?45:30,industrial?80:20,industrial?25:8,
    trade?30:industrial?15:2,industrial?4:1,2,trade?60:industrial?45:20,
    roles.map(role=>[role,1,salary]),'Boshqaruv va mijozlar bilan aloqa']
}

export function estimate(code:string,budget:number,location:string) {
  if (!Object.hasOwn(activities,code) || !Number.isSafeInteger(budget) || budget<=0) return null
  const model=scenarios[code]??groupScenario(code)
  if(!model) return null
  const [name,area,equipment,repairs,stock,utilities,overhead,variable,roles,owner]=model
  const team=roles.map(([role,count,pay])=>({role,count,pay:Math.round(pay*million)}))
  const gross=team.reduce((s,r)=>s+r.count*r.pay,0)
  const social=Math.round(gross*0.12)
  const rate=rates[location]??18.75
  const rent=area ? Math.round(area*(location.startsWith('1726')?rate*USD_RATE:150000)) : 0
  const ownerDraw=3*million
  const fixed=gross+social+rent+ownerDraw+Math.round((utilities+overhead)*million)
  const startup=Math.round((equipment+repairs+stock)*million)+rent
  const required=startup+3*fixed
  const target=Math.ceil(fixed*100/(100-variable))
  return {code,name,area,team,owner,gross,social,rent,ownerDraw,variable,rate,
    equipment:equipment*million,repairs:repairs*million,stock:stock*million,
    utilities:utilities*million,overhead:overhead*million,
    fixed,startup,required,target,balance:budget-required,
    months:Math.max(0,(budget-startup)/fixed),specific:!!scenarios[code],
    rentBasis:!area?'Ijara olinmaydi':!location.startsWith('1726')?'Shartli ijara · 150 000 so‘m/m²':
      'Hata.uz · '+(rates[location]?'tuman':'Toshkent shahri')+' medianasi · '+rate+' USD/m² × '+USD_RATE.toLocaleString('ru-RU')+' so‘m'}
}

export function comparePlans(budget:number,location:string) {
  // Nearest to six months of fixed costs among plans covering at least three.
  return Object.keys(scenarios).map(code=>estimate(code,budget,location)!)
    .sort((a,b)=>{
      if(a.balance<0 && b.balance<0) return a.required-b.required
      if((a.balance<0)!==(b.balance<0)) return a.balance<0?1:-1
      return Math.abs(a.months-6)-Math.abs(b.months-6)
    })
}
