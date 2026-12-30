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
