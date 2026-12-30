import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const ctx=vm.createContext({})
for(const s of ['explain','paths'])vm.runInContext(fs.readFileSync(s+'.js','utf8'),ctx)
const data=JSON.parse(fs.readFileSync('catalog.json'))
for(const [k,x] of Object.entries(data)){
 assert.deepEqual(Object.keys(x).sort(),['f','group','name','unit'])
 const e=ctx.explain(k,data)
 for(const field of ['text','kind','up','down','trap','act'])assert(e[field]?.length,k+' '+field)
 for(const r of e.related)assert(data[r],r)
}
data.PMI.p=[['2026-01-01',48],['2026-02-01',49]]
assert.match(ctx.explain('PMI',data).read,/收缩有所放缓/)
data.CPI.p=[['2026-01-01',3],['2026-02-01',1]]
assert.match(ctx.explain('CPI',data).read,/仍高于/)
data.PMI.stale=true
assert.match(ctx.explain('PMI',data).read,/暂停/)
assert.match(ctx.explain('repo',data).trap,/净回笼/)
assert.equal(ctx.route('央视晚会'),null)
assert.equal(ctx.route('公开市场业务交易公告').name,'资金面')
assert.equal(ctx.route('FOMC statement').bias,'待核决定')
console.log('Teaching checks passed for',Object.keys(data).length,'series')
