// Freeze the evidence on first publication. No score is assigned to unchanged predictors.
export function review(old,current){
 const {series,insights,events,builtAt}=current
 const prior=new Map((old.insights||[]).map(x=>[x.id,x]))
 const seen=new Set((old.events||[]).map(x=>x.url))
 const change={
 previous:old.builtAt||null,
 values:Object.keys(series).filter(k=>old.series?.[k]&&!series[k].fallback&&JSON.stringify(series[k].p.at(-1))!==JSON.stringify(old.series[k].p.at(-1))),
 events:events.filter(e=>!seen.has(e.url)&&!e.cached).map(e=>e.url),
 shifts:insights.flatMap(x=>{
 const before=prior.get(x.id)
 if(!before||before.verdict===x.verdict)return []
 return [{topic:x.topic,before:before.verdict,after:x.verdict,reason:!x.m?'可用数据不足':!before.m?'恢复观测':'依据变化'}]
 })
 }
 const journal=(old.journal||[]).map(item=>{
 if(item.outcome)return item
 const x=series[item.key]
 if(!x||x.fallback||x.stale)return item
 // A monthly observation is labelled by its first day, even when it is released later.
 const dates=x.p.filter(([t])=>t>item.end&&(x.f==='月'||t>item.created.slice(0,10)))
 const future=dates[item.horizon-1]
 if(!future)return item
 const [date,value]=future
 if(x.f==='月'&&(Date.parse(date)-Date.parse(item.end))>32*86400000)return {...item,outcome:{date,value,checked:builtAt,status:'缺期跳过'}}
 if(x.f==='日'&&(Date.parse(date)-Date.parse(item.created))>15*86400000)return {...item,outcome:{date,value,checked:builtAt,status:'缺期跳过'}}
 const status=Math.sign(value-item.v)===item.dir?'符合':'不符'
 return {...item,outcome:{date,value,checked:builtAt,status}}
 })
 for(const x of insights){
 if(!x.m?.dir||journal.some(j=>j.key===x.key&&(!j.outcome||j.end===x.m.end)))continue
 const item=series[x.key],id=x.key+'@'+x.m.end
 journal.push({id,created:builtAt,key:x.key,name:item.name,unit:item.unit,src:item.src,url:item.url,topic:x.topic,verdict:x.verdict,stop:x.stop,horizon:item.f==='月'?1:5,...x.m})
 }
 const log=[...(old.log||[]),{at:builtAt,previous:change.previous,observations:change.values.length,added:change.events.length,shifts:change.shifts,available:insights.filter(x=>x.m).length}].slice(-120)
 return {journal,change,log}
}
