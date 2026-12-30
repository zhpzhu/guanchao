// US stress screen. All time indices refer to common US trading observations.
export function model(d){
 const keys=['NASDAQCOM','VIXCLS','BAA10Y']
 if(keys.some(k=>!d[k]))return null
 const maps=keys.map(k=>new Map(d[k].p))
 const a=d.NASDAQCOM.p.map(([t])=>[t,...maps.map(m=>m.get(t))]).filter(r=>r.slice(1).every(Number.isFinite))
 if(a.length<66)return null
 const features=i=>{
 const [t,px,vix,spread]=a[i],high=Math.max(...a.slice(i-62,i+1).map(r=>r[1]))
 const dd=100*(px/high-1),bp=Math.round(100*(spread-a[i-20][3]))
 const flags=[vix>=25,bp>=30,dd<=-8+1e-8]
 return {t,px,vix,bp,dd,flags,score:flags.filter(Boolean).length}
 }
 const last=features(a.length-1)
 const offsets=Array.from({length:20},()=>[])
 const rows=offsets[0]
 // Fixed anchor, 2 observations of publication buffer, evaluate next 20 observations.
 const start=a.findIndex((r,i)=>i>=62&&r[0]>='2002-01-01')
 if(start<0)return null
 for(let i=start;i+22<a.length;i++){
 const x=features(i),entry=a[i+2][1]
 const worst=100*(Math.min(...a.slice(i+3,i+23).map(r=>r[1]))/entry-1)
 offsets[(i-start)%20].push({...x,entry:a[i+2][0],end:a[i+22][0],worst,hit:worst<=-5+1e-8})
 }
 function stats(sample,threshold=2){
 const alert=sample.filter(x=>x.score>=threshold),tp=alert.filter(x=>x.hit).length,total=sample.filter(x=>x.hit).length
 return {n:sample.length,alerts:alert.length,tp,total,fp:alert.length-tp,fn:total-tp}
 }
 const early=rows.filter(x=>x.end<'2018-01-01'),late=rows.filter(x=>x.t>='2018-01-01')
 return {last,rows,offsets:offsets.map(sample=>stats(sample.filter(x=>x.t>='2018-01-01'))),blocked:keys.some(k=>d[k].stale||d[k].fallback||d[k].status==='差异'),stats:[stats(rows),stats(early),stats(late),stats(late,1),stats(late,3)]}
}
export function events(d){
 const topics=[['央行与利率',/央行|货币政策|利率|美联储|逆回购|公开市场|LPR|fomc|rates?|monetary policy/i],['能源与冲突',/油价|能源|原油|制裁|导弹|空袭|冲突|oil|gas\b|war\b|attack|strike|missile/i],['科技与就业',/人工智能|芯片|就业|失业|算力|裁员|\bAI\b|jobs?|employment|chip/i],['贸易与信用',/关税|出口|进口|外贸|债务|违约|信贷|default|tariff|debt|trade/i]]
 const sets=topics.map(([name])=>({name,rows:[]}))
 const seen=new Set()
 for(const [k,x] of Object.entries(d).sort(([a],[b])=>a.localeCompare(b))){
 if(x.f!=='新闻'||x.fallback||x.stale)continue
 for(const [n,u,t] of x.p){
 if(!/^https?:/.test(u)||seen.has(u))continue
 seen.add(u)
 for(const [i,[,re]] of topics.entries())if(re.test(n))sets[i].rows.push({k,n,u,t,sort:t==='热搜线索'?x.time:t})
 }}
 for(const item of sets)item.rows.sort((a,b)=>b.sort.localeCompare(a.sort))
 return sets
}
