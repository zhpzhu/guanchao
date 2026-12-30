// Median absolute deviation applied to recent observations, excluding today's change.
const median=a=>{const x=[...a].sort((a,b)=>a-b);return (x[Math.floor(x.length/2)]+x[Math.floor((x.length-1)/2)])/2}
export function signals(d){
 const out=[]
 for(const [k,x] of Object.entries(d)){
 if(x.f!=='日'||x.p.length<64||x.stale||x.fallback||x.group==='复核通道'||['差异','过期或缓存'].includes(x.status))continue
 const p=x.p.slice(-64)
 const diffs=p.slice(1).map(([,v],i)=>x.unit==='%'?(v-p[i][1])*100:p[i][1]>0?100*(v/p[i][1]-1):NaN)
 if(!diffs.every(Number.isFinite))continue
 const move=diffs.pop(),mid=median(diffs),mad=median(diffs.map(v=>Math.abs(v-mid)))
 if(mad<1e-6)continue
 const z=(move-mid)/Math.max(1.4826*mad,x.unit==='%'?1:0.1)
 out.push({k,move,z,unit:x.unit==='%'?'基点':'%',date:p.at(-1)[0],flag:Math.abs(z)>=3})
 }
 return out.sort((a,b)=>Math.abs(b.z)-Math.abs(a.z))
}
