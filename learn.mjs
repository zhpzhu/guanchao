// Expanding-window ridge logistic regression. No future labels enter training.
export function learn(rows){
 const f=x=>[1,Math.min(4,(x.vix-20)/10),Math.min(4,Math.max(-4,x.bp/50)),Math.min(4,-x.dd/10)]
 const predict=(w,x)=>1/(1+Math.exp(-f(x).reduce((s,v,i)=>s+v*w[i],0)))
 const results=[]
 for(const x of rows){
 if(x.t<'2018-01-01')continue
 const past=rows.filter(y=>y.end<x.t)
 if(past.length<100)continue
 const base=past.filter(y=>y.hit).length/past.length
 const w=[Math.log((base+.001)/(1.001-base)),0,0,0]
 for(let i=0;i<100;i++){
 const g=w.map((v,j)=>j?.04*v:0)
 for(const y of past){
 const e=(predict(w,y)-Number(y.hit))/past.length
 f(y).forEach((v,j)=>g[j]+=v*e)
 }
 w.forEach((v,j)=>w[j]=v-.4*g[j])
 }
 results.push({t:x.t,p:predict(w,x),base,hit:x.hit,cutoff:past.at(-1).end})
 }
 if(!results.length)return null
 const brier=k=>results.reduce((s,x)=>s+(x[k]-Number(x.hit))**2,0)/results.length
 return {results,score:brier('p'),base:brier('base')}
}
