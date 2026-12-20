/* One soum/USD choice for the whole site (switch in the header). Amounts are stored and computed
   in soum; in USD mode they are shown divided by the Central Bank official rate that the backend
   returns (USD_TO_SOUM in backend/api/idea_report.py, with its date and source). */
import { createContext, useContext } from 'react'
export type Cur = 'UZS'|'USD'
export const CurrencyContext = createContext<{cur:Cur;rate:number|null}>({cur:'UZS',rate:null})

/** Formatter for a soum amount in the chosen currency, with its unit. */
export function useMoney(){
  const {cur,rate}=useContext(CurrencyContext)
  return (v:number)=> cur==='USD'&&rate ? '$'+Math.round(v/rate).toLocaleString('en-US') : v.toLocaleString('ru-RU')+' so‘m'
}
