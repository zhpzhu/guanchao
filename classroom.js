function classroom(data,publicMode=false){
 const by=id=>document.getElementById(id),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
 const url=(u,n)=>/^https:\/\//.test(u)?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(n)+' ↗</a>':''
 const btn=(k,label)=>data[k]?'<button type="button" data-read="'+esc(k)+'">'+esc(label||data[k].name)+'</button>':''
 const related=keys=>'<div class="study-links">'+keys.map(k=>btn(k)).join('')+'</div>'
 const num=v=>v.toLocaleString('zh-CN',{maximumFractionDigits:4})
 const entries=Object.keys(data).filter(k=>data[k].f!=='新闻')
 const sources={政策:'https://www.pbc.gov.cn/zhengcehuobisi/125207/125213/125431/125475/index.html',LPR:'https://www.chinamoney.com.cn/chinese/',PMI:'https://www.stats.gov.cn/hd/cjwtjd/202302/t20230207_1902267.html',美国:'https://www.federalreserve.gov/monetarypolicy/openmarket.htm'}
 const reading=k=>{
 const x=data[k],e=explain(k,data),p=x.p||[],a=p.at(-1),b=p.at(-2)
 if(!a)return '公开版仅提供口径教学。请到发布方或本地版核对观测值。'
 const label=t=>x.f==='月'&&!/1Y|5Y/.test(k)?t.slice(0,7):t
 const v=num(a[1])+x.unit
 const from=b?label(b[0])+'　'+num(b[1])+x.unit+' → ':''
 const delta=b?a[1]-b[1]:0
 const trend=!b?'仅一条观测':!delta?'与前次持平':(delta>0?'上升 ':'下降 ')+num(Math.abs(delta))+(x.unit==='%'?' 个百分点':x.unit)
 return '<strong>'+from+label(a[0])+'　'+v+'</strong><br>'+trend+' · '+esc(x.status||x.src)+'<br>'+(e.read||(!b?'需要更多观测才能比较方向。':!delta?'本次没有变化，不能单凭这一项推断政策转向或趋势反转。':'本期提示　'+(delta>0?e.up:e.down)))
 }
 function lesson(k){
 const x=data[k],e=explain(k,data)
 let u=x.url||(/repo/.test(k)?sources.政策:/1Y|5Y/.test(k)?sources.LPR:k==='PMI'?sources.PMI:/DFED/.test(k)?sources.美国:'')
 return '<small>'+e.kind+'　/　'+x.f+'频</small><h2>'+esc(x.name)+'</h2><p>'+e.text+'</p><div class="readout">'+reading(k)+'</div><div class="fork"><div><b>↗ 如果升高</b><p>'+e.up+'</p></div><div><b>↘ 如果降低</b><p>'+e.down+'</p></div></div><h3>最容易看错的地方</h3><p>'+e.trap+'</p><h3>你可以做什么</h3><p>'+e.act+'</p>'+related(e.related)+'<div class="study-links">'+(!publicMode?'<button data-chart="'+esc(k)+'">看历史走势</button>':'')+url(u,x.src||'核对口径')+'</div>'
 }
 const dialog=document.createElement('dialog')
 dialog.id='guideDialog'
 dialog.innerHTML='<div class="closeBar"><button id="backLesson">返回上一步</button><button id="closeLesson">关闭 ×</button></div><div id="lessonBody"></div>'
 document.body.append(dialog)
 let stack=[]
 function show(html){
 stack.push(html);by('lessonBody').innerHTML=html;by('backLesson').disabled=stack.length===1
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;by('closeLesson').focus()
 }
 by('closeLesson').onclick=()=>dialog.close()
 by('backLesson').onclick=()=>{stack.pop();const old=stack.pop();if(old.includes('id="lookup"'))glossary();else show(old)}
 dialog.onclose=()=>{stack=[]}
 document.addEventListener('keydown',e=>{if(e.target.matches('.studyTag')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.click()}})
 dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
 const paths=[
 ['借钱会更便宜吗？','1Y 5Y repoON repo','先看贷款定价，再看央行短期资金。','央行增加逆回购，房贷就会少还吗？','不一定。还要核对到期量、LPR、合同加点和重定价日。'],
 ['物价在涨还是在跌？','CPI PPI CPIAUCNS T10YIE','分清居民价格、出厂价格与市场预期。','CPI 同比从 3% 降到 1%，是通缩吗？','价格仍比去年同期高 1%。这是同比涨幅回落，仅凭一次观测无法判断持续通缩。'],
 ['订单和就业好吗？','PMI CNjob PAYEMS UNRATE CIVPART','先读景气分界，再观察岗位和劳动参与。','PMI 从 48 升到 49，制造业扩张了吗？','仍低于 50，调查反映收缩放缓。再查新订单和实际产量。'],
 ['成本怎么传过来？','USDfix CL=F PPI CNretail','把汇率和采购价换算成自己的成本。','美元原料降价 5%，美元兑人民币上涨 5%，采购就能省 5% 吗？','假设汇率和采购价同步生效，0.95 × 1.05 = 0.9975，人民币成本约降 0.25%，未计税费。'],
 ['市场在担心什么？','DGS10 DFII10 T10YIE BAA10Y VIXCLS','区分利率、信用风险和波动。','VIX 到 30，是有 30% 的概率下跌吗？','不是。它反映市场隐含的年化波动幅度，不能确定涨跌方向。']]
 function guide(i){
 const [label,keys,tip,q,answer]=paths[i]
 by('study').innerHTML='<div class="studyHead"><b>从一个问题开始</b><button data-glossary>查指标词典</button></div><div class="study-links">'+paths.map(([n],j)=>'<button data-path="'+j+'" class="'+(i===j?'active':'')+'">'+n+'</button>').join('')+'</div><div class="studyLine">'+tip+' 按顺序点开学习。'+related(keys.split(' '))+'</div><details><summary>试着判断　'+q+'</summary><p>'+answer+'</p></details>'
 }
 guide(0)
 function glossary(){
 show('<h2>指标词典</h2><details><summary>先弄懂几个常用词</summary><p>同比与去年同期比，环比与上一期比。</p><p>1 个基点等于 0.01 个百分点。3% 到 3.1% 是提高 10 个基点。</p><p>利差是两种利率的差额。重定价日是按合同重新计算贷款利率的日期。</p><p>宽松和紧缩描述融资条件，通胀和通缩描述总体物价，二者之间往往有时滞。</p><p>敞口指随价格变化而受影响的金额。例如外币应付减去应收就是净付款敞口。</p></details><p>例如输入“利率”“工资”“黄金”或指标代码。</p><input id="lookup" placeholder="名称、代码、分类"><div id="definitions"></div>')
 by('lookup').oninput=()=>{
 const s=by('lookup').value.trim().toLowerCase()
 const keys=entries.filter(k=>(k+data[k].name+explain(k,data).kind).toLowerCase().includes(s))
 by('definitions').innerHTML=keys.length?related(keys):'没有匹配项'
 stack[stack.length-1]=by('lessonBody').innerHTML
 }
 by('lookup').oninput();by('lookup').focus()
 }
 const newsItems=[]
 for(const [source,x] of Object.entries(data))if(x.f==='新闻')for(const [title,u,t] of x.p){
 const clean=title.replaceAll('&#39;',"'").replaceAll('&amp;','&')
 newsItems.push({source,title:clean,u,t,r:route(clean),cached:x.fallback})
 }
 function weigh(r){
 const rules={
 '资金面':['repoON',1,'操作利率上调，隔夜资金定价偏紧','操作利率下调，隔夜资金定价偏松','操作利率持平，不能仅根据操作量说降息'],
 '贷款重定价':['5Y',1,'长期浮息贷款重定价可能增加成本','长期浮息贷款重定价可能节省利息','长期报价持平，先看加点是否变化'],
 '供应与能源':['CL=F',5,'油价走高，燃料成本压力值得复核','油价走低，暂不支持油价持续上升的判断','油价持平，缺少价格确认'],
 '价格传导':['PPI',1,'出厂价格同比读数上行，核对本企业原料报价','出厂价格同比读数回落，核对库存中的高价原料','同比持平，须看行业分项'],
 '需求与生产':['PMI',1,'调查景气回升，再查是否越过 50','调查景气回落，再查订单与库存','景气读数持平，按行业复查'],
 '就业与消费':['CNjob',1,'中国城镇失业率上行，复查可选消费订单','中国城镇失业率回落，复查工时与居民收入','失业率持平，暂无总量方向变化'],
 '跨境成本':['USDfix',5,'美元中间价走高，美元净付款方承压','美元中间价走低，美元净收款方承压','中间价持平，再查实际结汇价']
 }
 const a=rules[r.name]
 if(!a)return ''
 const [key,n,up,down,flat]=a,x=data[key]
 if(!x?.p||x.p.length<=n||explain(key,data).blocked)return ''
 const [t,v]=x.p.at(-1),[s,b]=x.p.at(-1-n)
 return '<div class="readout"><b>独立观察 · '+esc(x.name)+'</b><p>'+s+' 至 '+t+'　'+num(b)+' → '+num(v)+x.unit+'</p>'+(v>b?up:v<b?down:flat)+'。<br><small>这是该序列最近的变化，可能早于新闻或发生在其他地区，不能用来证明事件影响。</small></div>'
 }
 function impact(i){
 const {source,title,u,t,r,cached}=newsItems[i]
 const head='<small>'+esc(source)+' · '+esc(t)+(cached?' · 缓存':'')+'</small><h2>'+esc(title)+'</h2>'+url(u,'打开原文')
 if(!r)return head+'<div class="readout">方向未定 · 没有足够的经济线索</div><p>先查发生地点、影响范围、实施时间和具体数字。若无法指出哪一笔收入、成本或负债会变，就先保留观察。</p>'
 const k=r.keys.filter(v=>data[v]?.p?.length&&!explain(v,data).blocked)
 return head+'<div class="readout">'+r.name+' · '+r.bias+'<br>'+r.first+'</div><h3>如果消息得到确认</h3><p>'+r.chain+'。</p><h3>谁可能受益，谁可能承压</h3><p>'+r.who+'。</p><h3>行动前先验证</h3><p>'+r.act+'。</p><p><b>推翻条件</b>　'+r.stop+'。</p>'+weigh(r)+'<small>标题匹配的条件情景，不代表事件已经引发这些变化。以下指标未做事件前后因果检验。</small>'+related(r.keys)+k.slice(0,2).map(v=>'<p class="readout">'+esc(data[v].name)+'<br>'+reading(v)+'</p>').join('')
 }
 function drawCases(){
 const unique=new Map()
 for(const [i,x] of newsItems.entries())if(x.r&&!unique.has(x.r.name)&&x.source!=='百度热搜'&&!x.cached)unique.set(x.r.name,i)
 by('caseList').innerHTML='<h3>从事件推演到行动</h3><small>每个主题选一条标题练习。结论有前提，热度不代表可信度。</small><div class="cols">'+[...unique.values()].map(i=>{
 const x=newsItems[i],r=x.r
 return '<article><small>'+r.name+' · '+r.bias+'　'+esc(x.source)+' · '+esc(x.t)+'</small><h3>'+esc(x.title)+'</h3><p>'+r.chain+'。</p><p>'+r.who+'。</p><button data-event="'+i+'">看验证指标和反证 →</button></article>'
 }).join('')+'</div>'
 }
 drawCases()
 function attach(){
 document.querySelectorAll('#news a.item,#official .item a,#topics .item a,#topics details a').forEach(a=>{
 if(a.dataset.enriched)return
 const i=newsItems.findIndex(x=>x.u===a.getAttribute('href'))
 if(i<0)return
 a.dataset.enriched='true'
 a.insertAdjacentHTML('afterend','<button class="studyChip" data-event="'+i+'">'+(newsItems[i].r?.name||'方向未定')+' · 怎么看</button>')
 })
 }
 if(!publicMode){
 attach()
 new MutationObserver(attach).observe(by('news'),{childList:true})
 const note=document.createElement('div')
 note.id='chartGuide';by('chart').append(note)
 const render=()=>{const k=by('pick').value;if(!data[k])return
 const e=explain(k,data)
 note.innerHTML='<div class="readout"><b>'+e.kind+'</b>　'+e.text+'<br>'+e.read+' '+btn(k,'看升降影响和行动建议 →')+'</div>'}
 new MutationObserver(render).observe(by('quote'),{childList:true});render()
 }
 document.addEventListener('click',e=>{
 const a=e.target.closest('[data-read],button')
 if(!a)return
 const o=a.dataset
 if(o.read)show(lesson(o.read))
 if(o.event!==undefined)show(impact(+o.event))
 if(o.path!==undefined)guide(+o.path)
 if(o.glossary!==undefined)glossary()
 if(o.chart){dialog.close();document.querySelector('nav button').click();choose(o.chart)}
 })
 return {lesson,impact,newsItems}
}
