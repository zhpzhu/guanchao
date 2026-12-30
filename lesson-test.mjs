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
for(const headline of ['央视晚会','黑客借AI攻击企业','中国人民银行就预付卡管理办法答记者问','Russia and Ukraine carry out deadly strikes'])assert.equal(ctx.route(headline),null)
assert.equal(ctx.route('中国外债余额为25731亿美元').name,'外债结构')
assert.equal(ctx.route('个人消费贷款贴息').name,'贷款贴息')
assert.equal(ctx.route('AI 版权争议'),null)
assert.equal(ctx.route('AI 投资预算调整').name,'科技投入')
assert.equal(ctx.route('央行公布逆回购操作').name,'资金面')
assert.equal(ctx.route('公开市场业务交易公告').name,'资金面')
assert.equal(ctx.route('FOMC statement').bias,'待核决定')
console.log('Teaching checks passed for',Object.keys(data).length,'series')
