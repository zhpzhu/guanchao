import {expand} from './expand.mjs'
import {sheetXML,parseSheet} from './pink.mjs'
const iso=t=>new Date(t).toISOString().slice(0,10)
export async function fetchText(u,bytes=false){
 if(!String(u).startsWith('https://'))throw Error('HTTPS required')
 const r=await fetch(u,{signal:AbortSignal.timeout(15000),headers:{'User-Agent':'Guanchao economic learning site (https://github.com/zhpzhu/guanchao)'}})
 if(!r.ok)throw Error('HTTP '+r.status)
 return bytes?Buffer.from(await r.arrayBuffer()):r.text()
}
export async function gather(now,previous={},offline=false){
 const day=iso(now),year=now.getUTCFullYear(),series={},errors=[],tasks=[]
 const store=(k,p,src,url,meta={})=>{
 const clean=[...new Map(p.filter(([t,v])=>typeof t==='string'&&/^\d{4}-\d\d-\d\d$/.test(t)&&t<=day&&isFinite(Date.parse(t))&&iso(t)===t&&v!=null&&v!==''&&Number.isFinite(+v)).map(([t,v])=>[t,+Number(v).toFixed(5)]))].sort()
 if(clean.length<2||clean.at(-1)[0]<previous[k]?.p?.at(-1)?.[0])throw Error('无有效更新 '+k)
 const archive=previous[k]?.p||[]
 const rows=[...new Map([...archive,...clean])].sort().slice(-400)
 series[k]={...meta,src,url,p:rows,time:now.toISOString()}
 }
 const task=(label,fn)=>tasks.push(async()=>{try{await fn()}catch(e){errors.push(label+' · '+e.message)}})
 const bls={UNRATE:'LNS14000000',CIVPART:'LNS11300000',PAYEMS:'CES0000000001',U6RATE:'LNS13327709',CPIAUCNS:'CUUR0000SA0',CES0500000003:'CES0500000003',CPILFESL:'CUSR0000SA0L1E',JTSJOL:'JTS000000000000000JOL'}
 task('美国劳工统计局',async()=>{
 const root='https://api.bls.gov/publicAPI/v2/timeseries/data/'
 const res=await fetch(root,{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(20000),body:JSON.stringify({seriesid:Object.values(bls),startyear:String(year-9),endyear:String(year)})})
 if(!res.ok)throw Error('HTTP '+res.status)
 const body=await res.json()
 if(!body.Results?.series?.length)throw Error('未取得批量结果，请核对服务配额')
 for(const [k,code] of Object.entries(bls)){
 const s=body.Results.series.find(x=>x.seriesID===code)
 if(!s){errors.push(k+' 无记录');continue}
 const p=s.data.filter(x=>/^M(0[1-9]|1[012])$/.test(x.period)&&/^[-.0-9]+$/.test(x.value)).map(x=>[x.year+'-'+x.period.slice(1)+'-01',Number(x.value)])
 const m=new Map(p)
 try{store(k,k.startsWith('CPI')?p.map(([t,v])=>[t,(v/m.get((+t.slice(0,4)-1)+t.slice(4))-1)*100]):p,'美国劳工统计局',root+code)}
 catch(e){errors.push(e.message)}
 }
 })
 for(const real of [false,true])task(real?'实际收益率':'国债曲线',async()=>{
 const base='https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_'+(real?'real_':'')+'yield_curve&field_tdr_date_value='
 const xml=(now.getUTCMonth()<2?await fetchText(base+(year-1)):'')+await fetchText(base+year)
 for(const n of real?['5YEAR','7YEAR','10YEAR','20YEAR','30YEAR']:['1MONTH','3MONTH','6MONTH','1YEAR','2YEAR','3YEAR','5YEAR','7YEAR','10YEAR','20YEAR','30YEAR']){
 const tag='d:'+(real?'TC':'BC')+'_'+n,k=(real?'DFII':'DGS')+n.replace('MONTH','MO').replace('YEAR','')
 const p=[...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([,s])=>[s.match(/<d:NEW_DATE[^>]*>(.{10})/)?.[1],Number(s.match(new RegExp('<'+tag+' [^>]*>([.0-9-]+)'))?.[1])])
 if(p.some(x=>Number.isFinite(x[1])))store(k,p,'美国财政部',base+year,{name:'美国'+(real?'实际':'')+'国债 '+n.replace('MONTH',' 个月').replace('YEAR',' 年'),group:'利率信用',unit:'%',f:'日'})
 }
 })
 for(const [k,code] of [['DFF','unsecured/effr'],['SOFR','secured/sofr']])task(k,async()=>{
 const url='https://markets.newyorkfed.org/api/rates/'+code+'/last/90.json',a=JSON.parse(await fetchText(url)).refRates
 for(const [key,field] of [[k,'percentRate'],...(k==='DFF'?[['DFEDTARL','targetRateFrom'],['DFEDTARU','targetRateTo']]:[])])
 store(key,a.map(r=>[r.effectiveDate,r[field]]),'纽约联储',url)
 })
 task('欧洲央行参考汇率',async()=>{
 const url='https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml'
 const rows=[...(await fetchText(url)).matchAll(/<Cube time=["']([^"']+)["']>([\s\S]*?)<\/Cube>/g)].map(([,t,s])=>[t,Object.fromEntries([...s.matchAll(/currency=["'](\w+)["'] rate=["']([.\d]+)["']/g)].map(([,k,v])=>[k,+v]))])
 for(const [code,name] of Object.entries({CNY:'人民币',USD:'美元',JPY:'日元',KRW:'韩元',GBP:'英镑',CHF:'瑞郎',AUD:'澳元',CAD:'加元',HKD:'港元',INR:'印度卢比',BRL:'雷亚尔',SGD:'新加坡元',MXN:'墨西哥比索',THB:'泰铢',NZD:'新西兰元',SEK:'瑞典克朗'})){
 const meta={group:'外汇',unit:code==='CNY'?'元':name,f:'日'}
 store('ECB'+code,rows.map(([t,a])=>[t,a[code]]),'欧洲央行',url,{...meta,name:'欧元兑'+name+'参考价'})
 if(['CNY','JPY','KRW','HKD'].includes(code))store('USD'+code,rows.map(([t,a])=>[t,a[code]/a.USD]),'欧洲央行 · 交叉换算',url,{...meta,name:'美元兑'+name+'（换算）'})
 }
 })
 for(const [k,code] of [['DCOILWTICO','rwtcd'],['DCOILBRENTEU','rbrted']])task(k,async()=>{
 const url='https://www.eia.gov/dnav/pet/hist/'+code+'.htm',html=await fetchText(url)
 const rows=[]
 for(const [,date,rest] of html.matchAll(/class='B6'>(?:&nbsp;)*(\d{4} \w{3}-\s*\d+) to [^<]+<\/td>([\s\S]*?)<\/tr>/g)){
 const [,y,m,d]=date.match(/(\d+) (\w+)-\s*(\d+)/),start=Date.UTC(+y,'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(m)/3,+d)
 const prices=[...rest.matchAll(/class='B3'>([^<]*)<\/td>/g)]
 prices.forEach((a,i)=>rows.push([iso(start+i*86400000),a[1].trim()]))
 }
 store(k,rows,'美国能源信息署',url)
 })
 task('世界银行商品月价',async()=>{
 const page='https://www.worldbank.org/en/research/commodity-markets'
 const u=(await fetchText(page)).match(/https:\/\/thedocs\.worldbank\.org\/[^"\s]*CMO-Historical-Data-Monthly.xlsx/)?.[0]
 const buf=await fetchText(u,true)
 const idx=sheetXML(buf,'xl/workbook.xml').match(/<sheet name="Monthly Prices"[^>]*r:id="rId(\d+)"/)?.[1]
 const t=parseSheet(buf,idx),header=Object.keys(t).find(r=>Object.values(t[r]).includes('Gold'))
 const names={'Gold':'黄金','Platinum':'铂金','Silver':'白银','Copper':'铜','Aluminum':'铝','Lead':'铅','Tin':'锡','Nickel':'镍','Zinc':'锌','Crude oil, Brent':'布伦特原油','Crude oil, WTI':'WTI 原油','Crude oil, Dubai':'迪拜原油','Coal, Australian':'澳大利亚煤炭','Natural gas, US':'美国天然气','Natural gas, Europe':'欧洲天然气','Liquefied natural gas, Japan':'日本液化天然气','Cocoa':'可可','Coffee, Arabica':'阿拉比卡咖啡','Cotton, A Index':'棉花','Soybeans':'大豆','Soybean oil':'豆油','Soybean meal':'豆粕','Maize':'玉米','Wheat, US HRW':'美国硬红冬麦','Sugar, world':'食糖','Palm oil':'棕榈油','Urea':'尿素','Rice, Thai 5%':'泰国大米 5%'}
 for(const [col,label] of Object.entries(t[header]||{})){
 if(!names[label])continue
 const unit=({'($/troy oz)':'美元/盎司','($/mt)':'美元/吨','($/kg)':'美元/千克','($/mmbtu)':'美元/百万英热单位','($/bbl)':'美元/桶'})[t[+header+1][col]]
 if(!unit)continue
 const p=Object.values(t).filter(r=>/^\d{4}M\d\d$/.test(r.A)&&typeof r[col]==='number').map(r=>[r.A.replace('M','-')+'-01',r[col]]).slice(-120)
 const key='WB_'+label.toUpperCase().replace(/[^A-Z]+/g,'_')
 store(key,p,'世界银行 Pink Sheet',page,{name:names[label]+' · 月均价',group:'大宗商品',f:'月',unit})
 }
 })
 expand({time:()=>day,get:async u=>{
 for(let attempt=0;attempt<2;attempt++){
 try{return await fetchText(u)}catch(e){if(attempt||!String(u).includes('.gov.cn/'))throw e;await new Promise(r=>setTimeout(r,1300))}
 }
 },add:(k,name,group,unit,src,url,load,f='日')=>{
 if(!['CNjob','CNhour','CNpmi','CNcpi','CNind','repoON','repo','1Y','5Y','EUjob'].includes(k))return
 task(name,async()=>store(({CNpmi:'PMI',CNcpi:'CPI'})[k]||k,await load(),src,url))
 }})
 let i=0
 if(!offline)await Promise.all(Array.from({length:4},async()=>{while(i<tasks.length)await tasks[i++]()}))
 for(const [k1,k2,key] of [['DGS10','DGS2','T10Y2Y'],['DGS10','DFII10','T10YIE'],['DGS5','DFII5','T5YIE']]){
 if(!series[k1]||!series[k2])continue
 const m=new Map(series[k2].p)
 try{store(key,series[k1].p.map(([t,v])=>[t,v-m.get(t)]),'美国财政部 · 同日相减',series[k1].url)}catch(e){errors.push(e.message)}
 }
 return {series,errors}
}
