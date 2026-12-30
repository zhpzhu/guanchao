import {analyze,connect,classify} from './interpret.mjs'
import assert from 'node:assert/strict'
const sample=(a,b)=>({f:'月',p:[['2026-09-01',a],['2026-10-01',b]]})
const title='10月份制造业PMI公布'
const check=x=>analyze({PMI:x}).find(z=>z.id==='factory')
const before=check(sample(48,49)),after=check(sample(49,51)),drop=check(sample(51,49))
assert.match(before.verdict,/回升.*以下/)
assert.match(after.verdict,/以上/)
assert.match(drop.verdict,/回落/)
for(const x of [{...sample(49,51),fallback:true},{...sample(49,51),stale:true},sample(49,51)]){
 if(!x.fallback&&!x.stale)x.p[1][0]='2026-11-01'
 assert.equal(check(x).verdict,'暂缓判断')
}
assert.equal(classify({title:'AI版权争议'}),undefined)
assert.equal(connect([{title,t:'2026-11-01'}],[after],new Date('2026-11-02'))[0].relation,'数据早于报道')
console.log('Evidence checks passed',before.verdict,after.verdict,drop.verdict)
import fs from 'node:fs'
import vm from 'node:vm'
const ctx=vm.createContext({})
vm.runInContext(fs.readFileSync('perspectives.js','utf8'),ctx)
assert.equal(ctx.scenario('home',[1000,15000,11000,600000,30,25]).gap,2750)
assert.equal(ctx.scenario('firm',[150000,200000,185000,90000,10000,7,5,100000]).gap,17000)
assert.equal(ctx.scenario('firm',[150000,200000,185000,300000,10000,7,5,100000]),null)
assert.equal(ctx.scenario('investor',[100000,150000,20000,-10,5,50,3]).total,-13150)

import {review} from './journal.mjs'
const frame=(t,x)=>({builtAt:t,series:{PMI:x},insights:[check(x)],events:[]})
const first=frame('2026-11-03',sample(48,49))
Object.assign(first,review({},first))
assert.equal(review(first,first).journal.length,1)
const next=frame('2026-12-02',{f:'月',p:[['2026-10-01',49],['2026-11-01',47]]})
const reviewed=review(first,next)
assert.equal(reviewed.journal[0].outcome.status,'不符')
assert.equal(reviewed.journal[0].v,49)
assert.equal(reviewed.change.shifts.length,1)
next.series.PMI.fallback=true
assert(!review(first,next).journal[0].outcome)
console.log('journal and refresh checks passed')
