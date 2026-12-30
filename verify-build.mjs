import fs from 'node:fs'
import assert from 'node:assert/strict'
const a=JSON.parse(fs.readFileSync('dist/indicators.json'))
const series=Object.values(a.series)
assert(series.length>=11)
for(const x of series){
 assert(x.p.length>1&&x.f&&x.group&&x.name&&x.unit&&/^https:\/\//.test(x.url),x.name)
 x.p.forEach(([t,v],i)=>assert(t<=a.builtAt.slice(0,10)&&Number.isFinite(v)&&(!i||t>x.p[i-1][0]),x.name))
}
if(fs.existsSync('previous.json')){
 const b=JSON.parse(fs.readFileSync('previous.json'))
 for(const [k,x] of Object.entries(b.series))assert(a.series[k]?.p.at(-1)[0]>=x.p.at(-1)[0],k)
}
assert(!fs.readFileSync('dist/index.html','utf8').includes('/*APP*/'))
console.log('snapshot validated',series.length)
assert(a.events.length>10)
assert.equal(new Set(a.events.map(x=>x.url)).size,a.events.length)
for(const x of a.events)assert(x.url.startsWith('https://')&&x.title&&isFinite(Date.parse(x.t)))
for(const x of a.insights)if(x.m){
 const y=a.series[x.key]
 assert(!y.stale&&!y.fallback&&x.m.v===y.p.at(-1)[1])
}
