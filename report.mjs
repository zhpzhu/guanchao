import {signals} from './signals.mjs'
import {quality} from './quality.mjs'
import {model,events} from './model.mjs'
import {learn} from './learn.mjs'
import fs from 'node:fs'
export function report(data,time,errors){
 const checks=quality(data,time),test=model(data),ml=test?learn(test.rows):null,topics=events(data)
 const usable=k=>data[k]&&!data[k].fallback&&!data[k].stale&&!['差异','过期或缓存'].includes(data[k].status)
 const notes=[]
 const last=k=>data[k].p.at(-1)[1],diff=(k,i=1)=>last(k)-data[k].p.at(-1-i)[1]
 const add=(title,keys,body,action)=>{
 const ok=keys.every(usable)
 notes.push({title,keys,body:ok?body():'有缺项、差异或滞后数据，暂缓判断。',action:ok?action:'请在数据核验页或来源链接核对。'})
 }
 add('国内需求与就业',['PMI','CNjob','CNretail','PPI','CPI'],()=> '制造业 PMI 为 '+last('PMI')+'，'+(last('PMI')<50?'低于':'达到或超过')+' 50。城镇调查失业率 '+last('CNjob')+'%，较上次观测'+(diff('CNjob')===0?'持平':diff('CNjob')>0?'上升':'下降')+'。社零同比 '+last('CNretail')+'%，PPI 与 CPI 同比相差 '+(last('PPI')-last('CPI')).toFixed(1)+' 个百分点。','个人检查收入中断三个月后的现金余额。企业对照新增订单、单位原料成本和涨价能力，若订单恢复且毛利率回升，重新评估压力。')
 add('美国就业与政策',['PAYEMS','UNRATE','DFEDTARL','DFEDTARU','T10YIE','MICH'],()=> '非农就业总人数较上次观测变动 '+diff('PAYEMS').toFixed(0)+' 千人，失业率 '+last('UNRATE')+'%。政策目标区间 '+last('DFEDTARL')+'% 至 '+last('DFEDTARU')+'%。十年通胀补偿 '+last('T10YIE')+'%，一年期调查预期 '+last('MICH')+'%。','调查和债市指标期限不同，不能相减推断通胀方向。结合下一次就业修订和联储声明复查。出口企业核对美元回款与美元债务是否匹配。')
 add('人民币与进口成本',['USDfix','CL=F'],()=>{
 const m=new Map(data.USDfix.p),r=data['CL=F'].p.filter(([t])=>m.has(t))
 if(r.length<6)return '共同日期不足。'
 const [t,v]=r.at(-1),[s,b]=r.at(-6)
 return s+' 至 '+t+'，WTI 期货按中间价折合人民币的变动约 '+(100*(v*m.get(t)/(b*m.get(s))-1)).toFixed(2)+'%。中间价和期货收盘时刻不同。'
 },'运输和化工企业可把变化代入压力测试，再与合同、运费和实际结汇价复核。若库存已锁价，现时报价影响可能较小。')
 if(test&&!test.blocked)notes.push({title:'美股波动观察',keys:['VIXCLS','BAA10Y','NASDAQCOM'],body:test.last.t+' 同期触发 '+test.last.score+' / 3 项。'+(test.last.score>=2?'进入复查区。':'未达到复查阈值，仍可能漏报。'),action:'按持仓重叠和现金需求检查风险。历史漏报见回测页，请勿据此自动下单。'})
 const sectors=[]
 for(const [label,keys,base] of [['境内','sh512480 sh512800 sh512880 sh512660 sh512010 sz159915','sh510300'],['美国','SMH XLE XLF XLK XLV XLP XLI','SPY']]){
 if(!usable(base))continue
 const valid=keys.split(' ').filter(usable),maps=valid.map(k=>new Map(data[k].p))
 const r=data[base].p.filter(([t])=>maps.every(m=>m.has(t)))
 if(r.length<21)continue
 const [start,b]=r.at(-21),[end,v]=r.at(-1)
 const lines=valid.map((k,i)=>{const move=100*(maps[i].get(end)/maps[i].get(start)-1)
 return {k,move,excess:move-100*(v/b-1)}}).sort((a,b)=>b.excess-a.excess)
 sectors.push({label,base,start,end,lines})
 }
 const out={signals:signals(data),time,data,errors,checks,test,ml,topics,notes,sectors}
 const md=['# 观潮观察简报 · '+time,'','本地规则生成。日期按各指标观测期，跨频数据仅并列展示。','','## 异动复查',...out.signals.filter(a=>a.flag).map(a=>'- '+a.date+' '+data[a.k].name+' '+a.move.toFixed(2)+a.unit+'，请核对来源与收盘时间。'),'',...notes.flatMap(n=>['## '+n.title,n.body,'',n.action,'',n.keys.filter(k=>data[k]).map(k=>'['+data[k].name+']('+data[k].url+') '+data[k].p.at(-1)[0]+' '+data[k].status).join(' · '),'']),...sectors.map(s=>'## '+s.label+'行业相对表现 '+s.start+' 至 '+s.end+'\n\n相对 '+data[s.base].name+'，价格变化差值，未计分红。\n\n'+s.lines.map(x=>'- '+data[x.k].name+' '+x.excess.toFixed(2)+' 个百分点').join('\n')),'','## 数据质量','最近共同期一致 '+checks.filter(c=>c.status.startsWith('同期')).length+' / '+checks.length+' 组。'+errors.join('、'),'','## 政策原文',...['人民银行','公开市场操作','美联储','欧洲央行','国家统计局'].flatMap(k=>(data[k]?.p||[]).slice(0,2).map(([n,u,t])=>'- '+t+' '+k+' ['+n.replace(/[\[\]]/g,'')+']('+u+')'))].join('\n')
 return {out,md}
}
export function build(data,time,errors){
 const {out,md}=report(data,time,errors)
 const snapshot=JSON.stringify(out).replaceAll('<','\\u003c')
 const html=fs.readFileSync('view.html','utf8').replace('/*DATA*/',()=>snapshot).replace('/*STUDY*/',()=>fs.readFileSync('study.css','utf8')).replace('/*EXTRA*/',()=>['dashboard.js','tools.js','explain.js','paths.js','classroom.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\nclassroom(d)')
 if(!html.includes('id="audit"'))throw Error('模板不完整')
 const day=time.slice(0,10)
 fs.mkdirSync('archive',{recursive:true})
 const archive='archive/'+day+'.json'
 if(!fs.existsSync(archive))fs.writeFileSync(archive,JSON.stringify({time,errors,values:Object.fromEntries(Object.entries(data).filter(([,x])=>x.f!=='新闻').map(([k,x])=>[k,{p:x.p.at(-1),time:x.time,status:x.status}]))}))
 const audit=[['id','名称','分类','观测日','数值','单位','来源','核验','采集时间'],...Object.entries(data).filter(([,x])=>x.f!=='新闻').map(([k,x])=>[k,x.name,x.group,...x.p.at(-1),x.unit,x.src,x.status,x.time])]
 const rows=out.test?.rows.map(x=>[x.t,x.entry,x.end,x.score,x.worst,+x.hit])||[]
 for(const [name,value] of [['data.json',JSON.stringify(data)],['今日研判.md',md],['archive/'+day+'.md',md],['指标快照.csv','\ufeff'+audit.map(r=>r.map(v=>JSON.stringify(String(v))).join(',')).join('\n')],['回测明细.csv','\ufeff观测日,评估起点,窗口结束,条件数,最差相对变化百分比,是否触及阈值\n'+rows.map(r=>r.join(',')).join('\n')],['index.html',html]]){
 fs.writeFileSync(name+'.tmp',value)
 try{fs.renameSync(name+'.tmp',name)}catch(e){if(!name.endsWith('.csv'))throw e;console.warn('CSV 文件可能正在使用，已保留临时文件',name)}
 }
 return out
}
if(process.argv[1]?.endsWith('report.mjs')){
 process.chdir(import.meta.dirname)
 const data=JSON.parse(fs.readFileSync('data.json')),time=Object.values(data).map(x=>x.time).sort().at(-1)
 build(data,time,JSON.parse(fs.readFileSync('errors.json')))
}
