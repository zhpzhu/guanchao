export const pairs=[
 ['CPIAUCNS','BLSCPIAUCNS',.001],['U6RATE','BLSU6RATE',.01],
 ...['510300','518880','600519','510500'].map(k=>['sh'+k,k+'.SS',.0005]),
 ...['300750','159915','002594','399001'].map(k=>['sz'+k,k+'.SZ',k==='399001'?.02:.0005]),
 ...[2,5,10,30].map(k=>['DGS'+k,'UST'+k,0.005]),['DGS10','UScheck',.005],
 ['UNRATE','BLSUNRATE',.01],['PAYEMS','BLSPAYEMS',1],['CIVPART','BLSCIVPART',.01],
 ['1Y','LPR1Y',.005],['5Y','LPR5Y',.005],['CPI','CNcpi',.01],['PMI','CNpmi',.01],
 ['SP500','^GSPC',.02],['NASDAQCOM','^IXIC',.02],['DJIA','^DJI',.02],['VIXCLS','CBOE',.005],['VIXCLS','^VIX',.02],['CNind','CNprod',.01],
 ['sh000001','000001.SS',.02],['sh000300','000300.SS',.02],['^N225','NIKKEI225',.02]]
export function quality(d,now){
 const groups={'股指':'sh000300 SP500 ^N225 ^KS11 ^STOXX50E VIXCLS','贵金属':'GC=F SI=F','个股':'MSFT NVDA','行业与基金':'QQQ sh510300 sh518880','外汇':'CNY=X','就业':'ICSA UNRATE','能源与铜':'CL=F BZ=F NG=F HG=F DCOILBRENTEU DCOILWTICO'}
 for(const [g,keys] of Object.entries(groups))for(const k of keys.split(' '))if(d[k])d[k].group=g
 for(const [id,x] of Object.entries(d)){
 const days=(Date.parse(now.slice(0,10))-Date.parse(x.f==='新闻'?x.time.slice(0,10):x.p.at(-1)[0]))/86400000
 x.stale=days>({'日':7,'周':18,'月':95,'季':190,'年':480,'新闻':1}[x.f]||7)
 x.status=x.fallback?'缓存':x.stale?'滞后':'单源'
 if(pairs.some(a=>a[1]===id))x.group='复核通道'
 }
 for(const k of ['CNjob','CNhour','CNind','CNcpi','CNpmi']){
 const article=d['国家统计局']?.p.find(([n,u,t])=>/经济运行/.test(n)&&t?.slice(0,7)===new Date(Date.parse(d[k]?.p.at(-1)[0]||'2000-01-01')+32*864e5).toISOString().slice(0,7))
 if(article&&d[k])d[k].url=article[1]
 }
 const checks=pairs.map(([a,b,tol])=>{
 const out={a,b,tol,status:'缺项'}
 if(!d[a]||!d[b])return out
 const m=new Map(d[b].p),rows=d[a].p.filter(([t])=>m.has(t)).slice(-20)
 if(!rows.length)return {...out,status:'无共同日期'}
 const [date,x]=rows.at(-1),y=m.get(date),diff=Math.abs(x-y)
 const bad=rows.filter(([t,v])=>Math.abs(v-m.get(t))>tol+1e-8).length
 const status=diff>tol+1e-8?'差异':d[a].fallback||d[b].fallback||d[a].stale||d[b].stale?'过期或缓存':date!==d[a].p.at(-1)[0]||date!==d[b].p.at(-1)[0]?'同期一致 · 错期':'同期一致'
 if(!d[a].fallback&&!d[a].stale&&d[a].status!=='差异'&&(d[a].status==='单源'||status==='差异'))d[a].status=status
 return {...out,date,x,y,diff,bad,count:rows.length,status}
 })
 return checks
}
