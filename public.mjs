import fs from 'node:fs'
process.chdir(import.meta.dirname)
const read=f=>fs.readFileSync(f,'utf8')
const data=JSON.parse(read('catalog.json')),now=new Date(),day=now.toISOString().slice(0,10)
const backup=fs.existsSync('public-baseline.json')?JSON.parse(read('public-baseline.json')):{}
const live={},jobs=[]
const get=async u=>{
 const r=await fetch(u,{signal:AbortSignal.timeout(20000)})
 if(!r.ok)throw Error('HTTP '+r.status)
 return r.text()
}
function save(k,p,src,url){
 p=p.filter(([t,v])=>t<=day&&/^\d{4}-\d\d-\d\d$/.test(t)&&Number.isFinite(v)).sort().slice(-36)
 if(p.length<2||p.at(-1)[0]<backup[k]?.p.at(-1)[0])throw Error(k+' missing or older observations')
 live[k]={src,url,p,time:now.toISOString()}
}
for(const [k,code] of Object.entries({UNRATE:'LNS14000000',CIVPART:'LNS11300000',PAYEMS:'CES0000000001',U6RATE:'LNS13327709',CPIAUCNS:'CUUR0000SA0',CES0500000003:'CES0500000003'})){
 jobs.push(async()=>{
 const u='https://api.bls.gov/publicAPI/v2/timeseries/data/'+code
 const series=JSON.parse(await get(u)).Results.series[0]
 if(series.seriesID!==code)throw Error('series mismatch')
 const rows=series.data.filter(x=>/^M(0[1-9]|1[012])$/.test(x.period)).map(x=>[x.year+'-'+x.period.slice(1)+'-01',Number(x.value)])
 const map=new Map(rows)
 save(k,k==='CPIAUCNS'?rows.map(([t,v])=>[t,(v/map.get((+t.slice(0,4)-1)+t.slice(4))-1)*100]):rows,'美国劳工统计局',u)
 })
}
jobs.push(async()=>{
 const url='https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve&field_tdr_date_value='
 const y=now.getUTCFullYear()
 const xml=(now.getUTCMonth()===0?await get(url+(y-1)):'')+await get(url+y)
 for(const [k,n] of Object.entries({DGS2:'2YEAR',DGS5:'5YEAR',DGS10:'10YEAR',DGS30:'30YEAR',DGS3MO:'3MONTH'})){
 const rows=[...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([,s])=>[s.match(/<d:NEW_DATE[^>]*>(.{10})/)?.[1],Number(s.match(new RegExp('<d:BC_'+n+' [^>]*>([.0-9]+)'))?.[1])])
 save(k,rows,'美国财政部',url+y)
 }
})
if(!process.argv.includes('--offline'))for(const job of jobs)try{await job()}catch(e){console.warn(e.message)}
if(process.argv.includes('--baseline')&&Object.keys(live).length===11)fs.writeFileSync('public-baseline.json',JSON.stringify(live,null,2))
const current={...backup,...live}
if(!Object.keys(current).length)throw Error('No official observations available')
for(const [k,x] of Object.entries(current)){
 const age=(now-Date.parse(x.p.at(-1)[0]))/86400000
 Object.assign(data[k],x,{fallback:!live[k],stale:age>(data[k].f==='月'?95:7),status:!live[k]?'备用快照':age>(data[k].f==='月'?95:7)?'滞后':'官方单源'})
}
data['教学情景']={f:'新闻',p:['央行公布逆回购操作，资金面就宽松了吗？','LPR 下调，月供何时才会变化？','原油供应受阻，谁能转嫁成本？','就业数据走弱，消费会如何反应？','汇率变动如何影响进口企业？','PPI 上升，工厂利润一定增加吗？'].map(x=>[x,'','假设案例'])}
const css=read('view.html').split('<style>')[1].split('</style>')[0].replace('/*STUDY*/',()=>read('study.css'))
const script=['explain.js','paths.js','classroom.js'].map(read).join('\n')
const out='dist'
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'/indicators.json',JSON.stringify({version:1,builtAt:now,series:current}))
fs.writeFileSync(out+'/index.html','<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>观潮 · 学会读经济数据</title><style>'+css+' .big{font-size:24px}header{justify-content:space-between}.grid{grid-template-columns:repeat(auto-fit,minmax(245px,1fr))}.tile{display:block}.tile:hover{border-color:#098778} .tile strong{display:block;font-size:24px} #live button{margin-top:10px} #live svg{display:block;width:100%} .intro{margin:0 0 25px}</style><header><strong>观潮</strong><small>经济观察台　/　公开学习版</small><a href="https://github.com/zhpzhu/guanchao">GitHub · 获取完整版 ↗</a></header><main><h2>看懂一条数据，再做一个判断</h2><p class="intro">先选一个和自己有关的问题。点开指标，看看它如何影响借款、收入和生意。</p><div id="study"></div><h2>官方数据观察</h2><p>美国劳工统计局与财政部公开数据。按观测日期展示，点击卡片看趋势解释。中国政策和行情可在上方词典学习，完整采集在本地运行。</p><small>本页生成于 '+now.toISOString().slice(0,16).replace('T',' ')+' UTC · 本次取回 '+Object.keys(live).length+' 项，其余标注备用快照。月度日期表示所属月份。</small><div class="grid" id="live"></div><h2>先读原文</h2><p><a href="https://www.pbc.gov.cn/zhengcehuobisi/125207/125213/125431/125475/index.html">人民银行公开市场操作 ↗</a>　<a href="https://www.stats.gov.cn/sj/zxfb/">国家统计局 ↗</a>　<a href="https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm">美联储会议日程 ↗</a></p><div id="caseList"></div><footer>所有情景均为假设，不构成交易建议。数据来源为 BLS 与 U.S. Treasury。CPI 同比由未季调指数计算。<br><a href="https://github.com/zhpzhu/guanchao/discussions">参与讨论</a> · <a href="indicators.json">公开数据 JSON</a></footer></main><script>const data='+JSON.stringify(data).replaceAll('<','\\u003c')+';\n'+script+'\n'+read('public-ui.js')+'</script></html>')
console.log('Public data',Object.keys(live).length,'fresh /',Object.keys(current).length)

