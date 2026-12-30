// Pure scenario math. No portfolio or income fields are sent to the build process.
function scenario(role,v){
 if(!v.every(Number.isFinite))return null
 if(role==='home'){
 const [cash,pay,spend,debt,loss,bp]=v
 if(Math.min(cash,pay,spend,debt,loss)<0||loss>100)return null
 const interest=debt*bp/120000,net=pay*(1-loss/100)-spend-interest
 return {net,interest,after:cash+3*net,gap:Math.max(0,-cash-6*net)}
 }
 if(role==='firm'){
 const [cash,receipts,cost,delay,netUSD,rate,shock,due]=v
 if(Math.min(cash,receipts,cost,delay,due)<0||rate<=0||delay>receipts||shock<=-100)return null
 const fx=netUSD*rate*shock/100,n=receipts-cost-fx
 const months=[cash+n-delay,cash+2*n-delay-due,cash+3*n-due]
 return {fx,months,gap:Math.max(0,-Math.min(...months))}
 }
 const [stock,bond,currency,fall,duration,bp,fx]=v
 if(Math.min(stock,bond,currency,duration)<0||fall< -100||fx<=-100)return null
 const equities=stock*fall/100,fixed=-bond*duration*bp/10000,forex=currency*fx/100
 return {equities,fixed,forex,total:equities+fixed+forex}
}
function perspectives(){
 const roles={
 home:{title:'个人与家庭',question:'收入减少后，还有多少时间调整？',topics:['job','prices','loan','usjobs'],hint:'先看收入是否稳定，再看固定支出。别把报价变化直接当成月供变化。',fields:['可动用现金','每月税后收入','月支出（含当前月供）','浮息贷款余额','收入减少 %','贷款利率变化 · 基点'],values:[60000,15000,11000,600000,30,25],note:'假设浮息贷款立即按新利率生效，本金暂不变。净结余为收入扣除原支出和增量利息。',action:'先核对劳动合同、家庭固定支出和下次重定价日，列出可延迟的非必要支出。'},
 firm:{title:'企业经营',question:'汇率和回款一起变，哪一个月最缺钱？',topics:['factory','fx','fuel','metal','funding','gas'],hint:'分清收入确认与现金到账。用未来 90 天的净收付款核算资金缺口。',fields:['期初现金','月回款','月支出（含原汇率成本）','首月延至第三月到账','月净付美元（净收填负数）','基准汇率 · 元/美元','美元涨跌 %','第二月额外到期本金'],values:[150000,200000,185000,90000,10000,data.USDCNY?.p&&!data.USDCNY.fallback&&!data.USDCNY.stale?data.USDCNY.p.at(-1)[1]:7,5,100000],note:'美元变动按净付额计，每月相同。延期款第三月全额到账，按月末余额测算，月内缺口可能更大。参考汇率请换成合同价。',action:'先落实回款日期和到期还款表，再比较调整账期、分批采购与备用授信的成本。'},
 investor:{title:'投资观察',question:'股价、收益率与汇率各自贡献多少风险？',topics:['rates','fed','usprice','gold','fx'],hint:'把股票、债券和外币现金分开估算。先排除同一笔外币资产重复计入。',fields:['股票市值','固定息债券市值','外币现金折合人民币','股票价格涨跌 %','债券修正久期 · 年','收益率变化 · 基点','外币兑人民币涨跌 %'],values:[100000,150000,20000,-10,5,50,3],note:'债券采用修正久期的一阶近似。价格变化率约等于负的修正久期乘收益率变化。假设曲线平行小幅移动，忽略凸性、票息、信用变化和税费。',action:'对照产品久期和真实持仓，核对近期用钱时间。大幅利率变化时需重新定价。'}
 }
 const host=$('perspective'),form=$('scenario')
 const money=v=>Math.round(v).toLocaleString('zh-CN')+' 元'
 let role='home'
 const metric=(n,v)=>'<div class="line evidence"><span>'+n+'</span><b>'+money(v)+'</b></div>'
 function calc(){
 const r=scenario(role,[...form.querySelectorAll('input')].map(x=>x.value.trim()===''?NaN:x.valueAsNumber))
 if(!r){$('result').textContent='请检查输入，延期额不能超过月回款，收入降幅不能超过 100%，汇率须为正。';return}
 let lines,headline
 if(role==='home'){
 headline='六个月资金缺口　'+money(r.gap)
 lines=metric('月增量利息',r.interest)+metric('调整后月结余',r.net)+metric('三个月末现金',r.after)
 }else if(role==='firm'){
 headline='需补充资金　'+money(r.gap)
 lines=metric('月汇兑增量成本',r.fx)+r.months.map((v,i)=>metric('第 '+(i+1)+' 个月末现金',v)).join('')
 }else{
 headline='估算市值变动　'+money(r.total)
 lines=metric('股票贡献',r.equities)+metric('债券贡献',r.fixed)+metric('外币现金贡献',r.forex)
 }
 $('result').innerHTML='<h2>'+headline+'</h2>'+lines+'<p>'+roles[role].note+'</p><div class="lift">'+roles[role].action+'</div>'
 }
 function render(){
 const r=roles[role]
 host.innerHTML=Object.entries(roles).map(([k,x])=>'<button data-role="'+k+'" class="'+(k===role?'active':'')+'">'+x.title+'</button>').join('')
 $('prompt').innerHTML='<h2>'+r.question+'</h2><p>'+r.hint+'</p>'
 const items=r.topics.map(k=>byTopic[k])
 $('watch').innerHTML=items.map(x=>'<article><h3>'+x.topic+' · '+x.verdict+'</h3>'+evidence(x.key,x.m)+'<p>'+x.act+'</p><details><summary>查传导和反证</summary>'+analysis(x)+'</details></article>').join('')
 form.innerHTML=r.fields.map((s,i)=>'<label>'+s+'<input type="number" step="any" value="'+r.values[i]+'"></label>').join('')
 $('linked').innerHTML=snap.events.filter(e=>!e.cached&&r.topics.includes(e.topic)).slice(0,4).map(bulletin).join('')||'本轮没有直接匹配的新闻。'
 calc()
 }
 host.onclick=e=>{if(e.target.dataset.role){role=e.target.dataset.role;render()}}
 form.oninput=()=>{roles[role].values=[...form.querySelectorAll('input')].map(x=>x.value);calc()}
 render()
}
