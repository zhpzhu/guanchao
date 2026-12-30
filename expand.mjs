export function expand({get,add,time,old={}}){
const shared=new Map()
function read(u){if(!shared.has(u))shared.set(u,get(u));return shared.get(u)}
const obj=async u=>JSON.parse(await read(u))
const today=time().slice(0,10),year=+today.slice(0,4),ago=new Date(Date.parse(today)-27*86400000).toISOString().slice(0,10)
for(const [k,n,u="%",freq="日"] of [
 ['DFEDTARU','联邦基金目标上限'],['DFEDTARL','联邦基金目标下限'],['DFF','联邦基金有效利率'],['SOFR','美国隔夜担保融资利率'],['DGS30','美国国债 30 年'],['DGS5','美国国债 5 年'],['DGS3MO','美国国债 3 个月'],['T10Y2Y','美债 10 年减 2 年'],['T5YIE','美国通胀补偿 5 年'],['T5YIFR','美国远期通胀补偿 5年后5年'],['BAA10Y','穆迪 Baa 债减十年美债'],['DEXCHUS','美联储美元兑人民币','元'],['DTWEXBGS','美联储广义美元指数','点'],['NASDAQCOM','纳斯达克综合指数','点'],['DJIA','道琼斯工业指数','点'],['NIKKEI225','日经 225 · 复核','点'],
 ['WALCL','美联储资产总额','百万美元','周'],['CCSA','美国续请失业金','人','周'],['NFCI','芝加哥联储金融状况指数','指数','周'],
 ['PAYEMS','美国非农就业总人数','千人','月'],['CIVPART','美国劳动参与率','%','月'],['U6RATE','美国广义失业率 U6','%','月'],['JTSJOL','美国非农职位空缺','千个','月'],['CES0500000003','美国私营非农平均时薪','美元','月'],['MICH','密歇根调查 · 一年通胀预期','%','月'],['PCEPILFE','美国核心 PCE 同比','%','月'],['CPILFESL','美国核心 CPI 同比','%','月'],['UMCSENT','密歇根消费者信心','点','月'],['INDPRO','美国工业生产指数','点','月'],['HOUST','美国新屋开工年率','千套','月'],['A191RL1Q225SBEA','美国实际 GDP 环比年化','%','季'],['ECBDFR','欧央行存款便利利率'],['LRHUTTTTJPM156S','日本失业率','%','月'],['LRHUTTTTKRM156S','韩国失业率','%','月']
]) {
 add(k,n,/就业|失业|职位|时薪|劳动/.test(n)?'就业':/汇|美元指数|兑/.test(n)?'外汇':/纳斯达克|道琼斯|德国|日经/.test(n)?'股指':freq==='月'||freq==='季'?'宏观经济':'央行与利率',u,'FRED','https://fred.stlouisfed.org/series/'+k,async()=>{
 const rows=(await read('https://fred.stlouisfed.org/graph/fredgraph.csv?id='+k)).trim().split(/\r?\n/).slice(1).map(l=>l.split(',')),m=new Map(rows)
 return ['PCEPILFE','CPILFESL'].includes(k)?rows.filter(([t,v])=>v&&+m.get((+t.slice(0,4)-1)+t.slice(4))>0).map(([t,v])=>[t,(v/m.get((+t.slice(0,4)-1)+t.slice(4))-1)*100]):rows
 },freq)
}
for(const [id,code,label] of [['CPIAUCNS','CUUR0000SA0','美国 CPI 同比'],['U6RATE','LNS13327709','美国广义失业率 U6']]){
 const u='https://api.bls.gov/publicAPI/v2/timeseries/data/'+code
 add('BLS'+id,label+' · 复核',id==='U6RATE'?'就业':'宏观经济','%','美国劳工统计局',u,async()=>{
 const rows=(await obj(u)).Results.series[0].data.filter(x=>/^M(0[1-9]|1[012])$/.test(x.period)).map(x=>[x.year+'-'+x.period.slice(1)+'-01',+x.value])
 const m=new Map(rows)
 return id==='U6RATE'?rows:rows.map(([t,v])=>[t,(v/m.get((+t.slice(0,4)-1)+t.slice(4))-1)*100])
 },'月')
}
for(const [code,name] of Object.entries({'510300.SS':'沪深300 ETF','518880.SS':'黄金 ETF','600519.SS':'贵州茅台','300750.SZ':'宁德时代','159915.SZ':'创业板 ETF','002594.SZ':'比亚迪','399001.SZ':'深证成指','510500.SS':'中证500 ETF'})){
 add(code,name+' · 复核','复核通道',code==='399001.SZ'?'点':'元','Yahoo Finance','https://finance.yahoo.com/quote/'+code+'/',async()=>{
 const a=(await obj('https://query1.finance.yahoo.com/v8/finance/chart/'+code+'?range=1y&interval=1d')).chart.result[0]
 if(a.meta.symbol!==code||a.meta.currency!=='CNY')throw Error('合约或货币不匹配')
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'})
 return a.timestamp.map((t,i)=>[fmt.format(t*1000),a.indicators.quote[0].close[i]])
 })
}
const spotBase='https://www.sge.com.cn/sjzx/quotation_daily_new?start_date='+ago+'&end_date='+today
for(const [code,name] of [['Au99.99','黄金现货'],['Ag99.99','白银现货'],['Pt99.95','铂金现货'],['Au(T+D)','黄金延期'],['Ag(T+D)','白银延期']]){
 const spot=spotBase+'&inst_ids='+encodeURIComponent(code)
 add(code,'上金所'+name+' '+code,'贵金属',code.startsWith('Ag')?'元/千克':'元/克','上海黄金交易所',spot,async()=>{
 const s=(await read(spot)).replace(/<!--[\s\S]*?-->/g,'')
 return [...s.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(([,line])=>[...line.matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map(a=>a[1].trim())).filter(a=>a[1]===code&&+a[5]>0).map(a=>[a[0],a[5]])
 })
}
const cboe='https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX_History.csv'
add('CBOE','VIX 交易所收盘值','股指','点','Cboe',cboe,async()=>(await read(cboe)).trim().split(/\r?\n/).slice(1).map(l=>{
 const [date,,,,close]=l.split(','),[m,d,y]=date.split('/')
 return [y+'-'+m+'-'+d,close]
}))
for(const [id,table,key,n,u='%'] of [['PPI','PPI','BASE_SAME','中国 PPI 同比'],['CNretail','TOTAL_RETAIL','RETAIL_TOTAL_SAME','中国社零当月同比'],['GDP','GDP','SUM_SAME','中国 GDP 年内累计同比'],['CNloans','RMB_LOAN','RMB_LOAN','中国人民币新增贷款','亿元'],['CNservice','PMI','NMAKE_INDEX','非制造业商务活动指数','点'],['CNprod','INDUS_GROW','BASE_SAME','中国规上工业当月同比 · 复核']]){
 const url='https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPT_ECONOMY_'+table+'&columns=ALL&pageSize=150&sortColumns=REPORT_DATE&sortTypes=-1'
 add(id,n,'宏观经济',u,'东方财富',url,async()=>(await obj(url)).result.data.map(x=>[x.REPORT_DATE.slice(0,10),x[key]]),id==='GDP'?'季':'月')
}
const eujob='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/une_rt_m?lang=en&geo=EA21&age=TOTAL&sex=T&unit=PC_ACT&s_adj=SA&sinceTimePeriod=2024-01'
add('EUjob','欧元区 EA21 失业率','就业','%','欧盟统计局',eujob,async()=>{
 const a=await obj(eujob)
 return Object.entries(a.dimension.time.category.index).map(([t,i])=>[t+'-01',a.value[i]])
},'月')
const cn='https://www.chinamoney.com.cn/ags/ms/cm-u-bk-currency/LprHis?showDateCN=1&pageSize=24'
const em='https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPTA_WEB_RATE&columns=ALL&pageSize=24&sortColumns=TRADE_DATE&sortTypes=-1'
for(const [k,n] of [['1Y','1 年'],['5Y','5 年以上']]){
 add(k,'中国 LPR '+n,'央行与利率','%','中国货币网',cn,async()=>(await obj(cn)).records.map(x=>[x.showDateCN,x[k]]),'月')
 add('LPR'+k,'LPR '+n+' · 复核','央行与利率','%','东方财富',em,async()=>(await obj(em)).result.data.map(x=>[x.TRADE_DATE.slice(0,10),x['LPR'+k]]),'月')
}
for(const [k,n] of [['USD','美元'],['EUR','欧元'],['100JPY','百日元'],['HKD','港元'],['GBP','英镑']]){
 const url='https://www.chinamoney.com.cn/ags/ms/cm-u-bk-ccpr/CcprHisNew?currency='+k+'/CNY&pageSize=40&startDate='+ago+'&endDate='+today
 add(k+'fix',n+'兑人民币中间价','外汇','元','中国货币网',url,async()=>{
 const a=await obj(url);if(a.data.searchlist[0]!==k+'/CNY')throw Error('币种不符')
 return a.records.map(x=>[x.date,x.values[0]])})
}
const eu='https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml'
for(const [k,n,u] of [['USD','美元','美元'],['CNY','人民币','元'],['JPY','日元','日元'],['KRW','韩元','韩元'],['GBP','英镑','英镑']])add('ECB'+k,'欧元兑'+n+'参考价','外汇',u,'欧洲央行',eu,async()=>[...(await read(eu)).matchAll(/<Cube time=["']([^"']+)["']>([\s\S]*?)<\/Cube>/g)].map(([,t,s])=>[t,s.match(new RegExp(k+'["\\x27] rate=["\\x27]([.0-9]+)'))?.[1]]))
for(const k of [2,5,10,30]){
 const url='https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve&field_tdr_date_value='
 add('UST'+k,'美国财政部 '+k+' 年','利率信用','%','美国财政部',url+year,async()=>[...(await read(url+(today.slice(5,7)==='01'?year-1:year))+(today.slice(5,7)==='01'?await read(url+year):'')).matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([,s])=>[s.match(/<d:NEW_DATE[^>]*>(.{10})/)?.[1],s.match(new RegExp('<d:BC_'+k+'YEAR [^>]*>([.0-9]+)'))?.[1]]))
}
for(const [k,id,n,u] of [['UNRATE','LNS14000000','失业率','%'],['PAYEMS','CES0000000001','非农就业总人数','千人'],['CIVPART','LNS11300000','劳动参与率','%']]){
 const url='https://api.bls.gov/publicAPI/v2/timeseries/data/'+id
 add('BLS'+k,'美国'+n+' · 复核','就业',u,'美国劳工统计局',url,async()=>(await obj(url)).Results.series[0].data.filter(x=>/^M(0[1-9]|1[012])$/.test(x.period)).map(x=>[x.year+'-'+x.period.slice(1)+'-01',x.value]),'月')
}
for(const [k,n,u] of [['Au','金','元/克'],['Ag','银','元/千克']]){
 const url='https://www.sge.com.cn/sjzx/shanghai'+k+'Auto?start_date='+ago+'&end_date='+today
 add('SH'+k,'上海'+n+'午盘定价末轮','贵金属',u,'上海黄金交易所',url,async()=>{
 const m=new Map()
 let html=await read(url)
 if((old['SH'+k]?.p.length||0)<13){
 for(let page=2;page<=5;page++){
 const more=await read(url+'&inst_ids=&session_id=&p='+page)
 if(!more.includes('<tbody>'))break
 html+=more
 }
 }
 for(const [,s] of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)){
 const [,t,code,session,round,v]=[...s.matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map(a=>a[1].trim())
 if(code==='SH'+k.toUpperCase()&&session==='午盘'&&+round>(m.get(t)?.round||0))m.set(t,{round:+round,v})
 }
 return [...m].map(([t,r])=>[t,r.v])})
}
for(const [k,n] of Object.entries({sh000001:'上证指数',sz399001:'深证成指',sz399006:'创业板指',sh000688:'科创 50',sh000905:'中证 500',sh000016:'上证 50',sh600519:'贵州茅台',sz300750:'宁德时代',sh601398:'工商银行',sh600036:'招商银行',sh601899:'紫金矿业',sz002594:'比亚迪',sh512480:'半导体 ETF',sh512800:'银行 ETF',sh510500:'中证500 ETF',sh512880:'证券 ETF',sz159915:'创业板 ETF',sh513100:'纳指 ETF',sh511010:'国债 ETF',sh512660:'军工 ETF',sh512010:'医药 ETF'})){
 const url='https://web.ifzq.gtimg.cn/appstock/app/fqkline/get?param='+k+',day,,,320,',index=/^(sh000|sz399)/.test(k)
 add(k,n,index?'股指':n.includes('ETF')?'行业与基金':'个股',index?'点':'元','腾讯证券',url,async()=>(await obj(url)).data[k].day.map(x=>[x[0],x[2]]))
}
for(const [k,n] of Object.entries({'^GSPC':'标普 500 · 复核','^IXIC':'纳斯达克综合 · 复核','^DJI':'道指 · 复核','^HSI':'恒生指数','^FTSE':'英国富时 100','^GDAXI':'德国 DAX','^FCHI':'法国 CAC 40','^VIX':'VIX · 复核','000001.SS':'上证指数 · 复核','000300.SS':'沪深300 · 复核','GC=F':'黄金期货','PL=F':'铂金期货','PA=F':'钯金期货','ZC=F':'玉米期货','ZW=F':'小麦期货','ZS=F':'大豆期货','DX-Y.NYB':'美元指数 DXY','JPY=X':'美元兑日元','KRW=X':'美元兑韩元','EURUSD=X':'欧元兑美元',AAPL:'苹果',TSLA:'特斯拉',AMZN:'亚马逊',GOOGL:'谷歌 A',META:'Meta',TSM:'台积电 ADR',AMD:'AMD',GLD:'黄金 ETF · GLD',SLV:'白银 ETF · SLV',SMH:'半导体 ETF · SMH',XLE:'能源 ETF · XLE',XLF:'金融 ETF · XLF',XLK:'科技 ETF · XLK',XLV:'医疗 ETF · XLV',XLP:'必需消费 ETF · XLP',XLI:'工业 ETF · XLI',TLT:'长期美债 ETF · TLT',SPY:'标普 500 ETF · SPY'})){
 if(k==='GC=F')continue
 const index=k.startsWith('^')||k.endsWith('.SS')||k==='DX-Y.NYB',fx=k.endsWith('=X'),metal=k==='PL=F'||k==='PA=F',grain=k.endsWith('=F')&&!metal
 add(k,n,index?'股指':fx?'外汇':metal?'贵金属':grain?'农产品':n.includes('ETF')?'行业与基金':'个股',index?'点':fx?n.slice(-2):metal?'美元/盎司':grain?'美分/蒲式耳':'美元','Yahoo Finance','https://finance.yahoo.com/quote/'+encodeURIComponent(k)+'/',async()=>{
 const a=(await obj('https://query1.finance.yahoo.com/v8/finance/chart/'+k+'?range=1y&interval=1d')).chart.result[0]
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:a.meta.exchangeTimezoneName})
 return a.timestamp.map((t,i)=>[fmt.format(t*1000),a.indicators.quote[0].close[i]])})
}
const nbs='https://www.stats.gov.cn/sj/zxfb/'
const nbsPage=async i=>{const page=await read(nbs+(i?'index_'+i+'.html':''));if(!page.includes('pc_1600'))throw Error('目录需浏览器核对，已尝试直连月报');return page}
const pages=async i=>[...(await nbsPage(i)).matchAll(/pc_1600" href="([^"]+)"[^>]*title='([^']+)'/g)].map(([,path,n])=>[n,new URL(path,nbs).href,path.match(/t(\d{4})(\d\d)(\d\d)/)?.slice(1).join('-')])
add('国家统计局','国家统计局','官方','','国家统计局',nbs,async()=>[...await pages(0),...await pages(1)],'新闻')
let reports
async function report(){
 let rows=[]
 const list=new Map((old['国家统计局']?.p||[]).map(r=>[r[1],r]))
 for(let i=0;i<5;i++){
 try{for(const r of await pages(i))list.set(r[1],r)}
 catch{break}
 }
 for(const [n,u,t] of list.values()){
 if(!u.startsWith(nbs)||! /^(?:1—)?\d+月份(?:国民)?经济|^(?:前三季度|上半年|一季度)经济/.test(n))continue
 let raw
 try{raw=await read(u)}catch{continue}
 const s=raw.replace(/<[^>]+>|\s|&nbsp;/g,''),month=+t.slice(5,7)===1?12:+t.slice(5,7)-1
 if(!s.includes('城镇调查失业率'))continue
 rows.push([(+t.slice(0,4)-(month>+t.slice(5,7)?1:0))+'-'+String(month).padStart(2,'0')+'-01',s.replace(new RegExp('1—'+month+'月份','g'),'累计期').replace(/(?:上半年|前三季度|一季度)，全国规模以上工业增加值同比[增长下降]+[\d.]+%/g,'累计期')])
 }
 return rows
}
for(const [k,n,re,u='%'] of [
 ['CNjob','中国城镇调查失业率',/全国城镇调查失业率为([\d.]+)%/],['CNhour','中国企业就业人员周工时',/全国企业就业人员周平均工作时间为([\d.]+)小时/,'小时'],['CNpmi','制造业 PMI · 复核',/制造业采购经理指数为([\d.]+)%/,'点'],['CNcpi','中国 CPI 同比 · 复核',/全国居民消费价格（CPI）同比(上涨|下降)([\d.]+)%/],['CNind','中国规上工业增加值当月同比',/\d+月份，全国规模以上工业增加值同比(增长|下降)([\d.]+)%/]
])add(k,n,k==='CNjob'||k==='CNhour'?'就业':'宏观经济',u,'国家统计局',nbs,async()=>(await (reports??=report())).map(([t,s])=>{const a=s.match(re);return[t,a?+a.at(-1)*(a[1]==='下降'?-1:1):null]}),'月')
for(const [k,url] of [['人民银行','https://www.pbc.gov.cn/goutongjiaoliu/113456/113469/index.html'],['公开市场操作','https://www.pbc.gov.cn/zhengcehuobisi/125207/125213/125431/125475/index.html']])
 add(k,k,'官方','',k,url,async()=>[...(await read(url)).matchAll(/<a href="([^"]+)"[^>]*title="([^"]+)" istitle="true">[^<]*<\/a><\/font><span class="hui12">([\d-]+)/g)].map(([,p,n,t])=>[n,new URL(p,url).href,t]),'新闻')
const omo='https://www.pbc.gov.cn/zhengcehuobisi/125207/125213/125431/125475/index.html'
let notices
async function parseNotices(){
 const result=[]
 for(const [,p,t] of [...(await read(omo)).matchAll(/<a href="([^"]+)"[^>]*istitle="true">[^<]*<\/a><\/font><span class="hui12">([\d-]+)/g)].slice(0,8)){
 let raw
 try{raw=await read(new URL(p,omo).href)}catch{continue}
 const s=raw.replace(/<[^>]+>|\s|&nbsp;/g,'')
 const a=s.match(/(隔夜|7天|14天)([\d.]+)%[\d.,]+亿元([\d.,]+)亿元/)
 if(a)result.push([t,a[1],a[2],a[3].replaceAll(',','')])
 }
 return result
}
for(const [k,label,idx] of [['repo','隔夜逆回购中标量',3],['repoON','隔夜逆回购操作利率',2]])add(k,label,'央行与利率',idx===2?'%':'亿元','人民银行',omo,async()=>(await(notices??=parseNotices())).filter(x=>x[1]==='隔夜').map(x=>[x[0],x[idx]]))
for(const [k,url] of [['美联储','https://www.federalreserve.gov/feeds/press_monetary.xml'],['欧洲央行','https://www.ecb.europa.eu/rss/press.html']])
 add(k,k,'官方','',k,url,async()=>[...(await read(url)).matchAll(/<item[^>]*>([\s\S]*?)<\/item>/g)].map(([,s])=>{
 const field=k=>s.match(new RegExp('<'+k+'>([\\s\\S]*?)</'+k+'>'))?.[1].replace(/<!\[CDATA\[|\]\]>/g,'').trim()
 return [field('title'),field('link'),new Date(field('pubDate')).toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'})]
 }).filter(([n,u])=>n&&/^https:/.test(u)),'新闻')
for(const [id,name] of [['0000789019','微软'],['0001652044','Alphabet'],['0001326801','Meta'],['0001018724','亚马逊']]){
 const url='https://data.sec.gov/api/xbrl/companyfacts/CIK'+id+'.json'
 let facts
 for(const [tag,label] of [['cap','资本开支'],['ocf','经营现金流'],['fcf','自由现金流估算']])
 add(id+tag,name+' · '+label,'AI 财报','亿美元','SEC',url,async()=>{
 const us=await(facts??=obj(url).then(x=>x.facts['us-gaap']))
 const annual=k=>new Map(us[k].units.USD.filter(x=>x.form==='10-K'&&(Date.parse(x.end)-Date.parse(x.start))/86400000>350&&(Date.parse(x.end)-Date.parse(x.start))/86400000<380).map(x=>[x.end,x.val/1e8]))
 const cap=annual(id==='0001018724'?'PaymentsToAcquireProductiveAssets':'PaymentsToAcquirePropertyPlantAndEquipment'),ocf=annual('NetCashProvidedByUsedInOperatingActivities')
 return [...cap].map(([t,v])=>[t,tag==='cap'?v:tag==='ocf'?ocf.get(t):ocf.get(t)-v])
 },'年')
}
}
