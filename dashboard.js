const {checks,test,ml,topics,notes,sectors}=snap
const okCount=checks.filter(c=>c.status.startsWith('同期')).length
const num=(x,n=2)=>Number.isFinite(x)?x.toFixed(n):'—'
const pct=(x,y)=>y?(100*x/y).toFixed(1)+'%':'—'
const link=(url,label)=>/^https?:\/\//.test(url)?'<a href="'+esc(url)+'" rel="noopener noreferrer" target="_blank">'+esc(label)+' ↗</a>':''
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const jump=(k,name)=>d[k]?'<button class="pill" data-open="'+k+'">'+(name||d[k].name)+'</button>':''
const fact=k=>!d[k]?'':jump(k,d[k].name+'　'+fmt(d[k].p.at(-1)[1])+d[k].unit+' · '+period(k,d[k].p.at(-1)[0])+' · '+d[k].status)
const navBtns=document.querySelectorAll('nav button')
document.addEventListener('click',e=>{
 const k=e.target.closest('[data-open]')?.dataset.open
 if(k&&!e.target.closest('[data-read]')){navBtns[0].click();choose(k);$('chart').scrollIntoView({block:'center'})}
})
for(const g of new Set(ids.map(k=>d[k].group)))$('group').add(new Option(g,g))
const marketTabs={
 '重点':'sh000001 sh000300 SP500 NASDAQCOM Au99.99 Ag99.99 GC=F SI=F',
 '中国股市':'sh000001 sz399001 sz399006 sh000300 sh000688 sh000905 sh000016 ^HSI',
 '海外股指':'SP500 NASDAQCOM DJIA ^N225 ^KS11 ^STOXX50E ^GDAXI ^FTSE ^FCHI VIXCLS',
 '个股':'sh600519 sz300750 sh601398 sh600036 sh601899 sz002594 NVDA MSFT AAPL GOOGL AMZN META TSLA AMD TSM',
 '贵金属':'Au99.99 Ag99.99 SHAu SHAg Au(T+D) Ag(T+D) Pt99.95 GC=F SI=F PL=F PA=F sh518880 GLD SLV',
 '能源与商品':'CL=F BZ=F DCOILWTICO DCOILBRENTEU NG=F HG=F ZC=F ZW=F ZS=F',
 'ETF':ids.filter(k=>d[k].group==='行业与基金').join(' '),
 '外汇':'USDfix EURfix 100JPYfix HKDfix GBPfix CNY=X JPY=X KRW=X EURUSD=X DX-Y.NYB ECBUSD ECBCNY',
 '就业':'CNjob CNhour UNRATE PAYEMS ICSA CCSA U6RATE CIVPART JTSJOL CES0500000003 EUjob LRHUTTTTJPM156S LRHUTTTTKRM156S',
 '物价与预期':'CPI PPI CPIAUCNS CPILFESL PCEPILFE T5YIE T10YIE MICH T5YIFR',
 '利率与债务':'CN10 DGS2 DGS10 DGS30 T10Y2Y BAA10Y BAMLH0A0HYM2 GFDEBTN local DFII10 SOFR NFCI',
 '经济增长':'GDP PMI CNservice CNprod CNretail CURRENCY_SUPPLY CNloans A191RL1Q225SBEA INDPRO UMCSENT HOUST'
}
function tile(k){
 const x=d[k]
 if(!x)return '<article>'+esc(k)+' · 暂缺</article>'
 const [t,v]=x.p.at(-1)
 return '<button class="tile" data-k="'+k+'">'+x.name+'<b>'+(Math.abs(v)>100?Number(v.toFixed(2)).toLocaleString('zh-CN'):fmt(v))+' <small>'+x.unit+'</small></b>'+curve(x.p.slice(-30),240,44)+delta(k)+' <small>'+period(k,t)+'</small><div class="tilesmall '+(/滞后|缓存|差异/.test(x.status)?'flag':'')+'">'+x.src+' · '+x.status+'</div><span class="studyTag" role="button" tabindex="0" data-read="'+k+'">？ 看懂这个指标</span></button>'
}
function market(n){
 $('markets').innerHTML=Object.keys(marketTabs).map(s=>'<button class="'+(s===n?'on':'')+'">'+s+'</button>').join('')
 $('tiles').innerHTML=marketTabs[n].split(' ').map(tile).join('')
}
$('markets').onclick=e=>{if(e.target.tagName==='BUTTON')market(e.target.textContent)}
market('重点')
$('statusbar').innerHTML=ids.filter(k=>d[k].group!=='复核通道').length+' 条主序列　·　'+okCount+' / '+checks.length+' 组最近共同期一致　·　'+ids.filter(k=>d[k].stale||d[k].fallback).length+' 条缓存或滞后　·　<span class="flag">不同市场收盘时间不同，日线可能未收盘</span>'
$('stamp').textContent='快照 '+snap.time+' 北京时间'
$('stamp').title='离线快照，不自动联网'
const elapsed=(Date.now()-Date.parse(snap.time.replace(' ','T')+'+08:00'))/36e5
if(elapsed>24)$('err').textContent='快照已超过一天，请运行更新看板。 '+$('err').textContent
const policy=['1Y','5Y','repoON','repo','DFEDTARL','DFEDTARU','DFF','ECBDFR','T10YIE','MICH','WALCL','USDfix']
const doc=(k)=>{const x=d[k];return '<article class="docs"><h3>'+k+'</h3>'+(x?'<small>'+link(x.url,'来源')+' · '+x.time+(x.fallback?' · 缓存，请手动核对':'')+'</small>'+x.p.map(([s,u,t])=>'<div class="item"><small>'+t+'</small>'+link(u,s)+'</div>').join(''):'暂无数据')+'</article>'}
$('official').innerHTML='<h2>政策利率与官方发布</h2><p>关注目标利率与实际利率的区别。逆回购只提取近期公告中可识别的隔夜操作，中标量未扣除到期量。点击指标查看历史。</p><div class="grid">'+policy.map(tile).join('')+'</div><h2>公告原文</h2><div class="cols">'+['人民银行','美联储','公开市场操作','欧洲央行','国家统计局'].map(doc).join('')+'<article><h3>进一步核对</h3>'+[['https://zwgls.mof.gov.cn/tjsj/','财政部 · 债务月报'],['https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm','美联储 · 会议日程及纪要'],['https://www.bls.gov/news.release/empsit.nr0.htm','美国劳工统计局 · 就业报告'],['https://www.stats.gov.cn/sj/zxfb/','国家统计局 · 数据发布'],['https://www.chinamoney.com.cn/chinese/','中国货币网 · 基准价格'],['https://www.safe.gov.cn/','国家外汇管理局'],['https://www.boj.or.jp/en/mopo/','日本银行 · 货币政策'],['https://www.bok.or.kr/eng/main/main.do','韩国银行']].map(([u,n])=>'<div class="item">'+link(u,n)+'</div>').join('')+'</article></div>'
$('official').onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k&&!e.target.closest('[data-read]')){navBtns[0].click();choose(k)}}
$('topics').innerHTML='<div class="cols">'+topics.map(t=>'<article><h3>'+t.name+' · '+t.rows.length+' 条</h3><small>关键词分组，按网址去重。来源数不代表事件已证实。</small>'+t.rows.slice(0,3).map(x=>'<div class="item"><small>'+x.k+' · '+x.t+'</small>'+link(x.u,x.n)+'</div>').join('')+'<details><summary>全部线索</summary>'+t.rows.slice(3).map(x=>'<p>'+esc(x.k)+' · '+x.t+' '+link(x.u,x.n)+'</p>').join('')+'</details></article>').join('')+'</div>'
const score=checks.filter(c=>c.bad).length
$('audit').innerHTML='<h2>数据核验</h2><div class="notice">'+okCount+' / '+checks.length+' 组最近共同期一致，'+score+' 组在历史抽查中出现超差。双渠道可能共用原始发布方，一致仅说明数值接近。</div><article><p>逐组取最近最多 20 个共同日期，按原单位比较绝对差。错期表示两边最新日期不同。单点只核对当天。月度按统计月份，其他按原始日期。</p>'+table(['指标','通道 A','通道 B','共同日期','A 值','B 值','容差','超差 / 样本','结果'],checks.map(c=>[jump(c.a)||c.a,d[c.a]?link(d[c.a].url,d[c.a].src):'—',d[c.b]?link(d[c.b].url,d[c.b].src):'—',c.date||'—',num(c.x,3),num(c.y,3),c.tol,c.count?c.bad+' / '+c.count:'—',c.status]))+'</article><div class="cols"><article><h3>历史超差</h3>'+checks.filter(c=>c.bad).map(c=>{const m=new Map(d[c.b].p);return '<b>'+d[c.a].name+' · '+d[c.a].src+' / '+d[c.b].src+'</b>'+d[c.a].p.filter(([t])=>m.has(t)).slice(-20).filter(([t,v])=>Math.abs(v-m.get(t))>c.tol+1e-8).map(([t,v])=>'<p>'+t+'　'+fmt(v)+' / '+fmt(m.get(t))+'</p>').join('')}).join('')+'</article><article><h3>缓存、失败和滞后</h3>日期从观测期起点计算。日、周、月、季、年阈值依次为 7、18、95、190、480 天。<p>'+snap.errors.map(esc).join(' · ')+'</p>'+ids.filter(k=>d[k].stale||d[k].fallback).map(fact).join('')+'</article></div><h3>采集清单</h3>'+table(['指标','代码','来源','频率','观测日','采集时间','核验'],ids.map(k=>[jump(k),k,link(d[k].url,d[k].src),d[k].f,d[k].p.at(-1)[0],d[k].time,d[k].status]))
function ai(){
 const rows=[]
 for(const id of ['0000789019','0001652044','0001326801','0001018724']){
 const a=d[id+'cap'],b=d[id+'ocf'],c=d[id+'fcf']
 if(!a||!b||!c)continue
 const [t,v]=a.p.at(-1),o=new Map(b.p).get(t),f=new Map(c.p).get(t)
 rows.push([jump(id+'cap',a.name.split(' · ')[0]),t,fmt(v),num(o),num(f),o>0?pct(v,o):'—',a.fallback||b.fallback||c.fallback||a.stale?'缓存或滞后':link(a.url,'SEC')])
 }
 return table(['公司','财年结束','资本开支','经营现金流','自由现金流估算','开支 / 经营现金流','来源'],rows)
}
$('insight').innerHTML='<h2>本期研判</h2><div id="outliers"></div><p>本地规则生成 · 各指标保留各自观测期，点击证据查看走势和出处。<a href="今日研判.md">查看简报</a></p><div class="cols">'+notes.map(n=>'<article><h3>'+n.title+'</h3><p>'+n.body+'</p><div class="notice">'+n.action+'</div>'+n.keys.map(fact).join('')+'</article>').join('')+'</div><h2>行业相对表现</h2><small>取各自市场 20 个共同交易间隔。场内价格未计分红、拆分和汇率，异常波动请复核除权。可用于筛选研究方向。</small><div class="cols">'+sectors.map(s=>'<article><h3>'+s.label+' · 相对 '+d[s.base].name+'</h3><small>'+s.start+' 至 '+s.end+'</small>'+table(['行业代理','涨跌','超额百分点'],s.lines.map(x=>[jump(x.k),num(x.move)+'%','<span class="bar" style="width:'+Math.min(45,Math.abs(x.excess)*3)+'px;background:'+(x.excess>0?'#bd5635':'#128578')+'"></span>'+num(x.excess)]))+'</article>').join('')+'</div><article><h3>AI 相关企业 · 最新完整财年 / 亿美元</h3>'+ai()+'<p>按企业整体年报计算。亚马逊使用生产性资产购置，其余为固定资产购置。估算自由现金流为经营现金流减上述支出，未调整租赁。各公司财年不同，不能直接据此推断 AI 的投入产出。</p></article>'
function sensitivity(offsets){
 const rates=offsets.filter(s=>s.alerts>0).map(s=>s.tp/s.alerts)
 return rates.length?'固定两项阈值，预警命中率在 '+pct(Math.min(...rates),1)+' 至 '+pct(Math.max(...rates),1)+' 之间。'+offsets.filter(s=>s.tp/s.alerts>s.total/s.n).length+' / 20 组高于各自基准率。':'没有足够预警。'
}
function backtest(){
 if(!test)return '样本不足'
 const x=test.last
 const names=['全部样本 · 2 项','2018 年前 · 2 项','2018 年起 · 2 项','2018 年起 · 1 项','2018 年起 · 3 项']
 const r=test.stats[2]
 return '<h2>美国市场压力规则 · 历史检验</h2><div class="notice">'+(test.blocked?'当前数据异常，暂停判断。':x.t+' 同期命中 '+x.score+' / 3 项。')+'默认至少两项触发。2018 年起命中 '+r.tp+' 次，误报 '+r.fp+' 次，漏报 '+r.fn+' 次。仅适合用作复查清单。</div><div class="cards">'+['VIX ≥ 25','Baa 利差 20 期间扩大 ≥ 30 基点','纳指较 63 期最高收盘回落 ≥ 8%'].map((n,i)=>'<article>'+n+'<b class="big">'+[x.vix,x.bp,num(-x.dd)+'%'][i]+'</b>'+(x.flags[i]?'达到阈值':'未达到')+'</article>').join('')+'</div><article><h3>样本与阈值敏感性</h3>'+table(['区间与门槛','窗口','预警','命中','误报','漏报','命中 / 预警','命中 / 下跌','下跌基准率'],test.stats.map((s,i)=>[names[i],s.n,s.alerts,s.tp,s.fp,s.fn,pct(s.tp,s.alerts),pct(s.tp,s.total),pct(s.total,s.n)]))+'<p>从 2002 年首个共同交易观察日起，每 20 期取样。留两期发布缓冲，从评估起点收盘算起，未来 20 期内任一收盘相对起点下跌至少 5% 记为事件。只用纳斯达克综合、VIX 和穆迪 Baa 减美债利差。分段统计剔除跨年边界窗口。</p><p>这是当前版本历史数据的事后模拟，无法保证当时已发布或未修订。没有交易收益假设。相邻观察仍可能处于同一危机。</p></article><article><h3>起点敏感性 · 2018 年起</h3><p>'+sensitivity(test.offsets)+'</p><details><summary>查看 20 个起点</summary>'+table(['平移期数','窗口','预警','命中率','下跌基准率','下跌检出率'],test.offsets.map((s,i)=>[i,s.n,s.alerts,pct(s.tp,s.alerts),pct(s.total,s.n),pct(s.tp,s.total)]))+'</details><small>每次将初始抽样日向后平移一个共同观测期，再以原 20 期间隔运行。各组互有重叠，不能当作独立重复试验。</small></article><article><h3>机器学习对照 · 滚动逻辑回归</h3>'+(ml?'自 2018 年起 '+ml.results.length+' 次逐期检验。模型 Brier 误差 '+num(ml.score,5)+'，同期历史发生率基线 '+num(ml.base,5)+'。越小越好。仅使用窗口结束早于预测日的样本。三个连续特征与上方规则对应，固定正则化系数 0.04。差距不足以证明可稳定预测，不发布交易信号。':'历史不足')+'</article><article><h3>历史窗口 <a href="回测明细.csv" download>下载明细</a></h3><select id="era"><option value="">全部年份</option>'+[...new Set(test.rows.map(r=>r.t.slice(0,4)))].reverse().map(y=>'<option>'+y+'</option>').join('')+'</select><div id="cases"></div></article>'
}
$('history').innerHTML=backtest()
if(test){
 const cases=()=>{$('cases').innerHTML=table(['观测日','起点','结束','命中条件','最差变化','结果'],test.rows.filter(r=>r.t.startsWith($('era').value)).reverse().map(r=>[r.t,r.entry,r.end,r.score+' / 3',num(r.worst)+'%',r.score>=2?(r.hit?'命中':'误报'):(r.hit?'漏报':'未触发且未跌达阈值')]))}
 $('era').onchange=cases;cases()
}
