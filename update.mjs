import fs from 'node:fs'
process.chdir(import.meta.dirname)
import {expand} from './expand.mjs'
const lock='.refresh.lock'
if(fs.existsSync(lock)){
 const pid=Number(fs.readFileSync(lock,'utf8'))
 let active=false
 if(pid>0)try{process.kill(pid,0);active=true}catch{}
 if(active)throw Error('已有更新任务正在执行，请等待本轮完成。')
 fs.unlinkSync(lock)
}
fs.writeFileSync(lock,String(process.pid),{flag:'wx'})
process.on('exit',()=>{try{if(fs.readFileSync(lock,'utf8')===String(process.pid))fs.unlinkSync(lock)}catch{}})
const get=async url=>{
 const r=await fetch(url,{signal:AbortSignal.timeout(20000)})
 if(!r.ok)throw Error('HTTP '+r.status)
 return r.text()
}
const json=async u=>JSON.parse(await get(u))
const old=fs.existsSync('data.json')?JSON.parse(fs.readFileSync('data.json')):{}
const jobs=[],data={}, errors=[]
const clock=new Intl.DateTimeFormat('sv-SE',{dateStyle:'short',timeStyle:'medium',timeZone:'Asia/Shanghai'})
const time=()=>clock.format(new Date())
const today=time().slice(0,10)
function add(id,name,group,unit,src,url,load,f='日'){
 jobs.push(async()=>{
 try{
 const cache=old[id]
 const age=cache?(Date.now()-Date.parse(cache.time.replace(' ','T')+'+08:00'))/3600000:Infinity
 if((process.argv.includes('--interval')||src==='SEC'&&age<8||src==='美国劳工统计局'&&age<8)&&cache&&!cache.fallback&&age>=0&&age<(src==='国家统计局'?12:src==='SEC'?24:f==='新闻'?.4:f==='日'?(src==='中国货币网'||src==='人民银行'||src==='上海黄金交易所'?3:src==='FRED'?4:.4):8)){
 data[id]=cache
 return
 }
 let p=await load()
 if(f!=='新闻')p=p.filter(([d,v])=>/^\d{4}-\d\d-\d\d$/.test(d)&&v!=null&&v!==''&&isFinite(v)).map(([d,v])=>[d,+Number(v).toFixed(5)]).sort().slice(['VIXCLS','DGS10','DGS2','NASDAQCOM','BAA10Y','SP500','BAMLH0A0HYM2'].includes(id)?-6500:-365)
 if(f!=='新闻'){p=[...new Map(p)];if(p.some(([t])=>t>today||Number.isNaN(Date.parse(t))))throw Error('日期异常')}
 if(['Au99.99','Ag99.99','Pt99.95','Au(T+D)','Ag(T+D)','000300.SS','SHAu','SHAg','repo','repoON','CNjob','CNhour','CNpmi','CNcpi','CNind'].includes(id)&&p.length&&(!old[id]||old[id].p.at(-1)[0]<=p.at(-1)[0]))p=[...new Map([...(old[id]?.p||[]),...p])].sort().slice(-320)
 if(f!=='新闻'&&p.some(([t,v])=>new Date(t).toISOString().slice(0,10)!==t||(['UNRATE','CNjob','EUjob','CIVPART','BLSUNRATE'].includes(id)&&(v<0||v>100))||(['外汇','贵金属','行业与基金','个股'].includes(group)&&v<=0)))throw Error('取值越界')
 if(p.length<(['000300.SS','Au99.99','Ag99.99','Pt99.95','Au(T+D)','Ag(T+D)'].includes(id)?1:2))throw Error('有效记录不足')
 if(f!=='新闻'&&old[id]?.p.at(-1)[0]>p.at(-1)[0])throw Error('源数据回退')
 data[id]={name,group,unit,src,url,f,p,time:time()}
 console.log(name,p.length,JSON.stringify(p.at(-1)).slice(0,60))
 }catch(e){errors.push(name+' '+e.message);if(old[id])data[id]={...old[id],fallback:true}}
 })
}
for(const [id,name,g,u='%',f='日'] of [
 ['DGS10','美国国债 10 年','利率信用'],['DGS2','美国国债 2 年','利率信用'],['DFII10','美国实际利率 10 年','利率信用'],['T10YIE','美国通胀补偿 10 年','利率信用'],['BAMLH0A0HYM2','美国高收益债利差','利率信用'],['GFDEBTN','美国联邦债务总额','利率信用','万亿美元','季'],
 ['CPIAUCNS','美国 CPI 同比','宏观经济','%','月'],['UNRATE','美国失业率','宏观经济','%','月'],['ICSA','美国初请失业金','宏观经济','人','周'],
 ['DCOILWTICO','WTI 现货','能源金属','美元/桶'],['DCOILBRENTEU','布伦特现货','能源金属','美元/桶'],['VIXCLS','VIX 波动率','全球市场','点'],['SP500','标普 500','全球市场','点']
])add(id,name,g,u,'FRED','https://fred.stlouisfed.org/series/'+id,async()=>{
 const arr=(await get('https://fred.stlouisfed.org/graph/fredgraph.csv?id='+id)).trim().split('\n').slice(1).map(l=>l.trim().split(','))
 const m=new Map(arr)
 return arr.map(([d,v])=>[d,!v?null:id==='GFDEBTN'?v/1e6:id==='CPIAUCNS'?(v/m.get((+d.slice(0,4)-1)+d.slice(4))-1)*100:v])
},f)
for(const [id,key,name,unit] of [['CPI','NATIONAL_SAME','中国 CPI 同比','%'],['PMI','MAKE_INDEX','中国制造业 PMI','点'],['CURRENCY_SUPPLY','BASIC_CURRENCY_SAME','中国 M2 同比','%'],['CN10','EMM00166466','中国国债 10 年','%']]){
 const b=id==='CN10',k=b?'SOLAR_DATE':'REPORT_DATE',url='https://datacenter-web.eastmoney.com/api/data/v1/get?reportName='+(b?'RPTA_WEB_TREASURYYIELD':'RPT_ECONOMY_'+id)+'&columns=ALL&pageSize=250&sortColumns='+k+'&sortTypes=-1'
 if(b)add('UScheck','美国国债 10 年 · 复核','利率信用','%','东方财富',url,async()=>(await json(url)).result.data.map(x=>[x[k].slice(0,10),x.EMG00001310]))
 add(id,name,b?'利率信用':'宏观经济',unit,'东方财富',url,async()=>(await json(url)).result.data.map(x=>[x[k].slice(0,10),x[key]]),b?'日':'月')
}
const base='https://zwgls.mof.gov.cn/tjsj/'
add('local','全国地方政府债务余额','利率信用','万亿元','财政部',base,async()=>{
 const links=[...(await get(base)).matchAll(/href="(\.\/\d+\/\w+\.htm)" title="(\d+)年(\d+)月地方政府债券发行和债务余额情况/g)].slice(0,8)
 const rows=[]
 for(const [,path,y,m] of links){
 const s=(await get(new URL(path,base))).replace(/<[^>]+>|\s|&nbsp;/g,'')
 const v=s.match(/全国地方政府债务余额([\d.]+)亿元/)
 if(v)rows.push([y+'-'+m.padStart(2,'0')+'-01',v[1]/10000])
 }
 return rows
},'月')
for(const [id,n] of [['sh000300','沪深 300'],['sh510300','华泰柏瑞沪深300 ETF'],['sh518880','华安黄金 ETF']]){
 const u='https://web.ifzq.gtimg.cn/appstock/app/fqkline/get?param='+id+',day,,,320,'
 add(id,n,'全球市场',id==='sh000300'?'点':'元','腾讯证券',u,async()=>(await json(u)).data[id].day.map(a=>[a[0],a[2]]))
}
for(const [id,n,u,g='全球市场'] of [
 ['^N225','日经 225','点'],['^KS11','韩国综合指数','点'],['^STOXX50E','欧洲斯托克 50','点'],['CNY=X','美元兑人民币','元'],['NVDA','英伟达','美元'],['MSFT','微软','美元'],['QQQ','纳指 100 ETF · QQQ','美元'],
 ...[['GC','黄金','盎司'],['SI','白银','盎司'],['HG','铜','磅'],['CL','WTI 原油','桶'],['BZ','布伦特','桶'],['NG','天然气','百万英热单位']].map(([k,n,u])=>[k+'=F',n+'期货','美元/'+u,'能源金属'])
])add(id,n,g,u,'Yahoo Finance','https://finance.yahoo.com/quote/'+encodeURIComponent(id)+'/',async()=>{
 const a=(await json('https://query1.finance.yahoo.com/v8/finance/chart/'+id+'?range=1y&interval=1d')).chart.result[0]
 return [...new Map(a.timestamp.map((t,i)=>[new Date(t*1000).toLocaleDateString('sv-SE',{timeZone:a.meta.exchangeTimezoneName}),a.indicators.quote[0].close[i]]))]
})
for(const [id,url] of [['中新网财经','https://www.chinanews.com.cn/rss/finance.xml'],['BBC 世界','https://feeds.bbci.co.uk/news/world/rss.xml'],['百度热搜','https://top.baidu.com/api/board?tab=realtime']]){
 add(id,id,'事件','',id,url,async()=>{
 if(id==='百度热搜')return (await json(url)).data.cards[0].content.map(x=>[x.word,x.rawUrl,'热搜线索'])
 return [...(await get(url)).matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([,s])=>{
 const field=k=>s.match(new RegExp('<'+k+'>([\\s\\S]*?)</'+k+'>'))?.[1].replace(/<!\[CDATA\[|\]\]>/g,'').replaceAll('&amp;','&').trim()
 return [field('title'),field('link'),new Date(field('pubDate')).toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'})]
 }).filter(a=>a[0]&&/^https?:/.test(a[1]))
 },'新闻')
}
expand({get,add,time,old})
let next=0
await Promise.all(Array.from({length:5},async()=>{while(next<jobs.length)await jobs[next++]()}))
console.log(errors);fs.writeFileSync('errors.json',JSON.stringify(errors))
if(!Object.keys(data).length)throw Error('未获取数据')
import {build} from './report.mjs'
build(data,time(),errors)


