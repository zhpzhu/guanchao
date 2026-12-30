import fs from 'node:fs'
import assert from 'node:assert/strict'
import {quality} from './quality.mjs'
import {model} from './model.mjs'
import {learn} from './learn.mjs'
import {signals} from './signals.mjs'
process.chdir(import.meta.dirname)
const d=JSON.parse(fs.readFileSync('data.json'))
const now=Object.values(d).map(x=>x.time).sort().at(-1)
const q=quality(d,now),test=model(d)
for(const [k,x] of Object.entries(d)){
 assert(x.p.length&&x.url.startsWith('https://'),k)
 for(const [i,[t,v]] of x.p.entries()){
 if(x.f==='新闻'){assert(/^https?:\/\//.test(v),k);continue}
 assert(Number.isFinite(v)&&new Date(t).toISOString().startsWith(t)&&t<=now.slice(0,10),k)
 if(i)assert(t>x.p[i-1][0],k+' sort order')
 }
}
assert(d.SHAu.unit==='元/克'&&d.SHAg.unit==='元/千克')
assert(d['0001018724cap'].p.at(-1)[0]>'2020')
for(const id of ['0001018724','0000789019','0001326801','0001652044']){
 const cap=new Map(d[id+'cap'].p),ocf=new Map(d[id+'ocf'].p)
 for(const [t,v] of d[id+'fcf'].p)assert(Math.abs(ocf.get(t)-cap.get(t)-v)<.001)
}
const toy=(p)=>({p,f:'日',time:now})
const example={DGS10:toy([['2026-01-01',1],['2026-01-02',2]]),UST10:toy([['2026-01-01',1.01]])}
const check=()=>quality(example,'2026-01-03').find(x=>x.b==='UST10')
assert.equal(check().status,'差异')
example.UST10.p[0][1]=1
assert.equal(check().status,'同期一致 · 错期')
example.UST10.fallback=true
assert.equal(check().status,'过期或缓存')
assert.equal(model({}),null)
const values=Array.from({length:64},(_,i)=>[String(i),i===63?180:100+i%3])
assert(signals({mock:toy(values)})[0].flag)
assert(!signals({mock:{...toy(values),fallback:true}}).length)
assert(test.rows.length>200)
assert.deepEqual(test.offsets[0],test.stats[2])
assert.equal(test.offsets.length,20)
const rates=test.offsets.map(s=>s.tp/s.alerts)
console.log('start dates:',Math.min(...rates),Math.max(...rates),test.offsets.filter(s=>s.tp/s.alerts>s.total/s.n).length)
for(const s of test.stats)assert(s.tp+s.fp===s.alerts&&s.tp+s.fn===s.total)
const [nas,vix,baa]=['NASDAQCOM','VIXCLS','BAA10Y'].map(k=>new Map(d[k].p))
for(const [i,x] of test.rows.entries()){
 assert(x.t<x.entry&&x.entry<x.end)
 if(i)assert(x.entry>=test.rows[i-1].end)
 const sample=d.NASDAQCOM.p.filter(([t])=>t>x.entry&&t<=x.end&&vix.has(t)&&baa.has(t))
 assert.equal(sample.length,20)
 const worst=100*(Math.min(...sample.map(x=>x[1]))/nas.get(x.entry)-1)
 assert(Math.abs(worst-x.worst)<1e-7)
}
const ml=learn(test.rows)
assert(ml.results.every(x=>x.cutoff<x.t&&x.p>=0&&x.p<=1))
assert.deepEqual(learn(test.rows.slice(0,-10)).results,ml.results.slice(0,-10))
const html=fs.readFileSync('index.html','utf8')
assert(!html.includes('/*EXTRA*/')&&!html.includes('/*DATA*/'))
assert.equal(fs.readFileSync('回测明细.csv','utf8').trim().split('\n').length,test.rows.length+1)
console.log(JSON.stringify({time:now,numeric:Object.values(d).filter(x=>x.f!=='新闻').length,checks:q.length,aligned:q.filter(x=>x.status.startsWith('同期')).length,alerts:signals(d).filter(x=>x.flag).length,periods:test.stats,model:ml.score,base:ml.base},null,2))
