const $=id=>document.getElementById(id),safe=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const fmt=v=>Number(v).toLocaleString('zh-CN',{maximumFractionDigits:4})
const pct=v=>Number(v).toFixed(2)+'%'
const date=(x,t=x.p.at(-1)[0])=>x.f==='月'?t.slice(0,7):t
const series=Object.fromEntries(Object.entries(data).filter(([,x])=>x.p&&x.f!=='新闻'))
const ids=Object.keys(series),fresh=ids.filter(k=>!data[k].fallback),valid=ids.filter(k=>!data[k].fallback&&!data[k].stale)
const link=(u,n)=>/^https:\/\//.test(u)?'<a href="'+safe(u)+'" target="_blank" rel="noopener noreferrer">'+safe(n)+' ↗</a>':''
const go=(k,n)=>series[k]?'<button data-go="'+k+'">'+safe(n||data[k].name)+'</button>':''
function tab(id){
 document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==id)
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===id))
 window.scrollTo(0,0)
}
$('tabs').onclick=e=>{if(e.target.dataset.tab)tab(e.target.dataset.tab)}
document.addEventListener('click',e=>{
 const k=e.target.closest('[data-go]')?.dataset.go
 if(k){tab('library');$('ticker').value=k;detail()}
})
tab('overview')
$('stamp').textContent='在线版 '+snap.version+'　'+new Date(snap.builtAt).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})+' 北京时间'
$('digest').innerHTML='<small>全球经济观察台　 /　公开版</small><h2>从价格、就业与借贷成本读经济</h2><div class="light">'+ids.length+' 条数值序列 · 本次采集 '+fresh.length+' 条 · '+(ids.length-valid.length)+' 条缓存或滞后</div>'
function line(p,big=false){
 const y=p.map(r=>r[1]),min=Math.min(...y),max=Math.max(...y),h=big?200:48,w=big?950:246
 const pts=y.map((v,i)=>[4+(w-8)*i/Math.max(1,y.length-1),max===min?h/2:h-5-(h-10)*(v-min)/(max-min)]).join(' ')
 return '<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><polygon points="4,'+h+' '+pts+' '+(w-4)+','+h+'" fill="#e6f4f0"/><polyline fill="none" stroke="#007968" stroke-width="2" vector-effect="non-scaling-stroke" points="'+pts+'"/></svg>'
}
function tile(k){
 const x=data[k],p=x.p,v=p.at(-1)[1],b=p.at(-2)?.[1]
 return '<button class="tile" data-go="'+k+'">'+safe(x.name)+'<strong>'+fmt(v)+' <small>'+safe(x.unit)+'</small></strong>'+line(p.slice(-30))+'<div class="line"><small>'+date(x)+' · '+x.status+'</small><small>'+(v>b?'↑':v<b?'↓':'—')+' '+fmt(Math.abs(v-b))+(x.unit==='%'?' 个百分点':safe(x.unit))+'</small></div></button>'
}
const favored=['PMI','CPI','USDCNY','WB_GOLD','UNRATE','CPIAUCNS','DGS10','WB_CRUDE_OIL_BRENT']
$('focus').innerHTML=[...new Set([...favored,...ids])].filter(k=>series[k]).slice(0,8).map(tile).join('')
for(const group of new Set(ids.map(k=>data[k].group)))$('filter').add(new Option(group,group))
for(const k of ids)$('ticker').add(new Option(data[k].name,k))
function list(){
 const s=$('query').value.toLowerCase(),g=$('filter').value,keys=ids.filter(k=>(!g||data[k].group===g)&&(data[k].name+k+data[k].src).toLowerCase().includes(s))
 $('amount').textContent=keys.length+' 项'
 $('live').innerHTML=keys.map(tile).join('')||'未找到已接入的数值。请到首页词典查看指标口径。'
}
function detail(){
 const k=$('ticker').value,x=data[k],p=x.p.slice(-Number($('range').value)),y=p.map(a=>a[1])
 $('detail').innerHTML='<div class="line"><h2>'+fmt(y.at(-1))+' '+safe(x.unit)+'</h2><small>'+x.status+' · '+link(x.url,x.src)+'</small></div>'+line(p,true)+'<div class="line"><small>'+date(x,p[0][0])+'</small><small>区间最低 '+fmt(Math.min(...y))+' · 最高 '+fmt(Math.max(...y))+' · 等距观测</small><small>'+date(x)+'</small></div><p>'+explain(k,data).text+'</p><button data-read="'+k+'">看方向、易错点与行动建议</button><details><summary>查看逐期数值</summary>'+p.slice().reverse().map(([t,v])=>'<div class="line"><span>'+t+'</span><b>'+fmt(v)+'</b></div>').join('')+'</details>'
 $('download').onclick=()=>{const a=document.createElement('a');a.download=k+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff日期,数值\n'+x.p.map(r=>r.join(',')).join('\n')]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
}
$('query').oninput=$('filter').onchange=list
$('ticker').onchange=$('range').onchange=detail
$('ticker').value=series.UNRATE?'UNRATE':ids[0];list();detail()
$('health').innerHTML='<b>本次取得 '+fresh.length+' / '+ids.length+' 条 · 可参与方向判断 '+valid.length+' 条</b><p>定时构建时抓取并重算，浏览器刷新查看新版本。抓取失败沿用标注的历史快照。单源数据没有独立复核。</p>'+snap.warnings.map(w=>'<small class="warn">'+safe(w)+'</small> ').join('')
$('audit').innerHTML=ids.map(k=>'<div class="line sourceRow">'+go(k)+'<small>观测 '+date(data[k])+'　采集 '+data[k].time.slice(0,10)+'　'+data[k].status+' '+link(data[k].url,data[k].src)+'</small></div>').join('')
const cases=[
 ['2020 · 岗位骤减','2020-02','2020-04','2020-12',['UNRATE','PAYEMS'],'失业率跳升时，就业岗位是否同步减少？','先核对总岗位，再看失业率。若两者相互印证，家庭可先估算收入中断时的现金缓冲。','就业恢复可能慢于解封。失业率下降也可能受劳动参与变化影响。'],
 ['2022 · 油价与物价','2021-06','2022-06','2023-06',['WB_CRUDE_OIL_BRENT','CPIAUCNS'],'能源走高后，消费价格会一直以同样速度上涨吗？','同时看油价水平和消费价格同比。商品价格回落后，服务和房租仍可能影响整体价格。','同比回落仍可能是正增长，不能据此判断物价回到原点。'],
 ['2020 · 避险与需求','2020-01','2020-04','2020-08',['WB_GOLD','WB_CRUDE_OIL_BRENT'],'同一轮冲击下，黄金和原油会同方向波动吗？','黄金受利率与避险需求影响，石油更直接受出行和工业需求影响。','同时发生不代表单一因果。先查实际利率和库存，再对比资产表现。']]
$('examples').innerHTML=cases.map(([title,a,b,c,keys,q,tip,after])=>{
 const draw=(l,r)=>keys.map(k=>{
 const x=data[k],m=new Map(x?.p||[]),v=m.get(l+'-01'),w=m.get(r+'-01')
 if(v==null||w==null)return '<p>该期样本不足，不插值。</p>'
 return '<div class="lift"><small>'+safe(x.name)+' · '+x.unit+' · '+link(x.url,x.src)+'</small><b>'+fmt(v)+' → '+fmt(w)+'</b>　'+(x.unit==='%'?fmt(w-v)+' 个百分点':pct(100*(w/v-1)))+'</div>'}).join('')
 return '<article><h2>'+title+'</h2><p>'+q+'</p><b>'+a+' → '+b+'</b>'+draw(a,b)+'<p>'+tip+'</p><details><summary>揭晓后续 · '+c+'</summary>'+draw(b,c)+after+'</details><div class="study-links">'+keys.map(k=>go(k)).join('')+'</div></article>'
}).join('')
const guide=classroom(data,true)
if(!guide.newsItems.length)$('caseList').innerHTML=''
const observations=snap.insights
const byTopic=Object.fromEntries(observations.map(x=>[x.id,x]))
function evidence(key,m){
 const x=data[key]
 if(!m||!x){
 const reason=!x?.p?.length?'本轮没有可用数据':x.fallback?'本轮获取失败，保留上次快照':x.stale?'观测日期超过时效要求':x.p.length<2?'只有一个观测值':'比较窗口内缺期或间隔过长'
 const latest=x?.p?.length?'<div>'+x.p.slice(-2).map(([t,v])=>date(x,t)+'　'+fmt(v)+safe(x.unit)).join('　/　')+'</div>':''
 return '<div class="evidence">'+(go(key)||safe(x?.name||key))+latest+'<small class="warn">'+reason+'，暂不推断方向。</small></div>'
 }
 const change=x.unit==='%'?fmt(m.delta)+' 个百分点':m.b>0?pct(100*m.delta/m.b):fmt(m.delta)+x.unit
 return '<div class="evidence"><div class="line">'+go(key)+'<span>'+(m.delta>0?'+':'')+change+'</span></div><small>'+date(x,m.start)+' → '+date(x,m.end)+'　'+fmt(m.b)+' → '+fmt(m.v)+' '+safe(x.unit)+' · '+link(x.url,x.src)+'</small></div>'
}
const row=(title,t)=>'<div class="explain-row"><b>'+title+'</b><span>'+safe(t)+'</span></div>'
function analysis(x){
 return '<p class="now">'+safe(x.topic)+' · '+safe(x.verdict)+'</p>'+evidence(x.key,x.m)+evidence(x.secondary,x.other)+row('上下游',x.chain)+row('影响分化',x.impact)+row('推翻条件',x.stop)+row('行动前',x.act)
}
function bulletin(e){
 const x=byTopic[e.topic]
 return '<article><div class="line"><span class="topic">'+safe(e.src)+(e.cached?' · 缓存':'')+'</span><span class="time">'+safe(e.t.replace('T',' ').replace('Z',' UTC'))+'</span></div><h3>'+link(e.url,e.title)+'</h3>'+(x?'<p>'+safe(x.topic)+' · '+safe(e.relation)+'</p><small>'+safe(x.chain)+'</small><details><summary>当前背景与推演</summary><p class="meta">以下为独立观测，可能早于报道。不能证明新闻已经引发这些变化。</p>'+analysis(x)+'</details>':'<small>方向未定 · 先确认涉及的业务、地区与实施时间。</small>')+'</article>'
}
const sources=[...new Set(snap.events.map(x=>x.src))]
for(const s of sources)$('channel').add(new Option(s,s))
let limit=16
function feed(reset){
 if(reset)limit=16
 const q=$('findNews').value.toLowerCase(),c=$('channel').value,r=$('match').value
 const a=snap.events.filter(e=>(!$('onlyNew').checked||snap.change.events.includes(e.url))&&(!c||e.src===c)&&(!r||Number(r)===+!!e.topic)&&(e.title+e.src+(byTopic[e.topic]?.topic||'')).toLowerCase().includes(q))
 $('hits').textContent=a.length+' 条 · 展示 '+Math.min(limit,a.length)+' 条'
 $('feed').innerHTML=a.slice(0,limit).map(bulletin).join('')||'暂无匹配线索'
 $('next').hidden=a.length<=limit
}
$('findNews').oninput=$('channel').onchange=$('match').onchange=()=>feed(true)
$('next').onclick=()=>{limit+=16;feed(false)}
feed(true)
function brief(){
 const topics=observations.filter(x=>x.m)
 $('digest').innerHTML='<small>本期观察　/　按最新有效观测计算</small><h2>'+topics.filter(x=>['factory','usjobs','rates'].includes(x.id)).map(x=>x.topic+' · '+x.verdict).join('　')+'</h2><div class="line light"><span>'+fresh.length+' / '+ids.length+' 条本轮采集　·　'+valid.length+' 条时效合格　·　'+snap.events.length+' 条新闻和公告　·　'+sources.length+' 个渠道</span><button id="toFeed">查看事件 →</button></div>'
 if(!topics.length)$('digest').querySelector('h2').textContent='缺少有效观测，暂缓判断'
 $('toFeed').onclick=()=>{tab('radar');$('match').value='1';feed(true)}
 $('brief').innerHTML='<div class="line"><h2>本期研判</h2><small>按指标观测期比较，行业影响是条件推演</small></div><div class="cols">'+observations.slice().sort((a,b)=>+!!b.m-+!!a.m).map(x=>{
 const item=snap.events.find(e=>e.topic===x.id&&!e.cached)
 return '<article><span class="topic">'+x.topic+'</span><h3>'+x.verdict+'</h3>'+evidence(x.key,x.m)+(item?'<small>相关报道 '+item.t.slice(0,10)+'　'+link(item.url,item.title)+'</small>':'')+'<details><summary>传导、反证与行动</summary>'+analysis(x)+'</details></article>'
 }).join('')+'</div>'
}
brief()

$('onlyNew').onchange=()=>feed(true)

function quick(role){
 const options={home:['家庭','job','prices','loan'],firm:['企业','factory','fx','metal'],investor:['投资观察','rates','gold','usjobs']}
 const [label,...keys]=options[role]
 $('quick').innerHTML='<div class="line"><h3>今天先看这三件事</h3><div class="study-links">'+Object.entries(options).map(([k,a])=>'<button data-quick="'+k+'" class="'+(role===k?'active':'')+'">'+a[0]+'</button>').join('')+'</div></div><div class="quickGrid">'+keys.map(k=>{
 const x=byTopic[k],m=x.m,d=data[x.key]
 const source=snap.events.find(e=>e.topic===k&&!e.cached&&e.relation!=='历史线索')
 const proof=m?'<p class="meta">'+safe(d.name)+' · '+date(d,m.start)+' → '+date(d,m.end)+'<br>'+fmt(m.b)+' → '+fmt(m.v)+' '+safe(d.unit)+'</p>':evidence(x.key,null)
 return '<div><b>'+x.topic+' · '+x.verdict+'</b>'+proof+'<p>'+(m?x.act:'先核对发布日与原始数据，再决定是否调整。')+'</p><details><summary>查看影响和反证</summary>'+analysis(x)+(source?link(source.url,source.title):'')+'</details></div>'
 }).join('')+'</div><button id="tryScenario">用我的数字测算 · '+label+' →</button>'
 $('tryScenario').onclick=()=>{tab('action');document.querySelector('[data-role="'+role+'"]').click()}
}
$('quick').onclick=e=>{if(e.target.dataset.quick)quick(e.target.dataset.quick)}
quick('home')

for(const el of [$('pairA'),$('pairB')])for(const k of ids)el.add(new Option(data[k].name,k))
for(const [id,k] of [['pairA','DGS10'],['pairB','DFII10']])if(series[k])$(id).value=k
function pair(){
 const a=series[$('pairA').value],b=series[$('pairB').value],out=$('paired')
 if(a.f!==b.f||a===b){out.textContent='请选两条不同且频率相同的指标。';return}
 const m=new Map(b.p),r=a.p.filter(([t])=>m.has(t)).slice(-60).map(([t,v])=>[t,v,m.get(t)])
 if(r.length<3){out.textContent='可比日期少于三个，暂不画图。';return}
 const colors=['#00796b','#b45b1b']
 const lines=[1,2].map(i=>{
 const v=r.map(x=>x[i]),avg=v.reduce((s,t)=>s+t,0)/v.length
 const sd=Math.sqrt(v.reduce((s,t)=>s+(t-avg)**2,0)/v.length)
 return v.map(t=>sd?(t-avg)/sd:0)
 })
 const limit=Math.max(1,...lines.flat().map(Math.abs))
 out.innerHTML='<p>'+r[0][0]+' 至 '+r.at(-1)[0]+' · '+r.length+' 个共同日期</p>'+[a,b].map((x,i)=>'<b style="color:'+colors[i]+'">'+safe(x.name)+'　'+fmt(r[0][i+1])+' → '+fmt(r.at(-1)[i+1])+safe(x.unit)+' · '+x.status+'</b>　').join('')+'<svg viewBox="0 0 840 190" style="display:block;width:100%"><path stroke="#bbcdd2" d="M10 95H830"/>'+lines.map((v,i)=>'<polyline stroke="'+colors[i]+'" fill="none" stroke-width="2" points="'+v.map((y,j)=>[10+j*820/(r.length-1),95-86*y/limit]).join(' ')+'"/>').join('')+'</svg><small>最近最多 60 期。分别减去均值后除以标准差，水平线为均值。只比较走势，不能据此判断因果；不同市场收盘时刻可能不同。</small>'
}
$('pairA').onchange=$('pairB').onchange=pair;pair()
