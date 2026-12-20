import assert from 'node:assert/strict'
import {comparePlans,estimate} from '../src/budget.ts'
import data from '../src/ifut.json' with {type:'json'}
const budget=100_000_000
for(const code of Object.keys(data.activities)){
  const p=estimate(code,budget,'1726')
  if(!p) continue
  assert.ok(p.required>0 && Number.isSafeInteger(p.required),code)
  assert.equal(p.startup+p.fixed*3,p.required)
  assert.equal(p.required+p.balance,budget)
  assert.ok(p.target*(100-p.variable)>=p.fixed*100)
}
for(const amount of [1,10_000_000,budget,1_000_000_000]){
  const plans=comparePlans(amount,'1726')
  assert.equal(plans.length,13)
  assert.equal(plans[0].balance>=0,plans.some(p=>p.balance>=0))
}
const r=estimate('56.10.0',budget,'1726290')
assert.equal(r.gross,28_500_000)
assert.equal(r.social,3_420_000)
assert.equal(estimate(r.code,r.required,'1726290').balance,0)
assert.equal(estimate('56.10.0',budget,'1718').rent,15_000_000)
assert.equal(estimate('56.10.0',0,'1718'),null)
assert.equal(estimate('84.11.3',budget,'1726'),null)
console.log('Budget tests passed')
