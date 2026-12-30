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
