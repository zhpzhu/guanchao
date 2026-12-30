const flags=snap.signals.filter(a=>a.flag)
$('outliers').innerHTML='<article><h3>异动复查 · '+flags.length+' / '+snap.signals.length+' 条可计算日线</h3>'+table(['指标','观测日','本期变化','偏离倍数','来源'],snap.signals.slice(0,Math.max(5,flags.length)).map(a=>[jump(a.k),a.date,num(a.move)+' '+a.unit,num(a.z)+(a.flag?' · 复查':''),link(d[a.k].url,d[a.k].src)]))+'<small>按绝对偏离排序，至少展示前五项。相对前 62 次变化的中位数，以 1.4826 倍绝对中位差为尺度，最低 0.1% 或 1 基点，绝对偏离达到 3 倍时标记。剔除缓存、过期、差异、历史不足及尺度为零的数据。盘中报价、换月、拆分和陈旧报价也可能造成异动。</small></article>'
$('versus').innerHTML='<div class="row"><select id="left"></select><select id="right"></select><select id="count"><option>20</option><option selected>60</option><option>120</option><option>250</option></select>期</div><div id="overlay"></div>'
for(const id of ['left','right'])for(const k of ids)$(id).add(new Option(d[k].name,k))
$('left').value='sh000300';$('right').value='SP500'
function overlay(){
 const a=d[$('left').value],b=d[$('right').value],el=$('overlay')
 if(!a||!b||a.f!==b.f||a.f!=='日'){el.textContent='请选择两个日频序列。同日观测不能消除收盘时差。';return}
 const m=new Map(b.p),r=a.p.filter(([t])=>m.has(t)).slice(-Number($('count').value)).map(([t,v])=>[t,v,m.get(t)])
 if(r.length<3){el.textContent='共同观测日不足 3 个。';return}
 const lines=[1,2].map(i=>{const v=r.map(row=>row[i]),mean=v.reduce((s,x)=>s+x,0)/v.length,sd=Math.sqrt(v.reduce((s,x)=>s+(x-mean)**2,0)/v.length)
 return v.map(x=>sd?(x-mean)/sd:0)})
 const limit=Math.max(1,...lines.flat().map(Math.abs))
 const colors=['#05877e','#c46429']
 const series=lines.map((l,i)=>'<polyline stroke="'+colors[i]+'" stroke-width="2" fill="none" points="'+l.map((v,j)=>[50+800*j/(l.length-1),120-107*v/limit]).join(' ')+'"/>').join('')
 el.innerHTML='<p>'+r[0][0]+' 至 '+r.at(-1)[0]+' · '+r.length+' 个共同观测日</p>'+[a,b].map((x,i)=>'<span style="color:'+colors[i]+'">'+x.name+'　'+fmt(r[0][i+1])+' → '+fmt(r.at(-1)[i+1])+x.unit+'　'+x.status+'</span>　').join('')+'<svg viewBox="0 0 860 240" width="100%"><path stroke="#d3dcdf" d="M50 13H850 M50 120H850 M50 227H850"/><g font-size="13" fill="#738588"><text x="4" y="18">+'+num(limit,1)+'</text><text x="4" y="125">0</text><text x="4" y="232">−'+num(limit,1)+'</text></g>'+series+'</svg><small>各自减去窗口均值后除以标准差，常数序列画在零线上。横轴按共同日期等距排列。仅比较形态，未消除时差，不代表因果。</small>'
}
$('versus').onchange=overlay;overlay()
$('enterprise').innerHTML='<h2>企业短期资金缺口</h2><p>另算未来三个月。沿用上面的现金、收入、支出和冲击，增加回款延期、外汇成本与到期本金。</p><div class="cols"><article>'+['首月延迟至第三个月的回款（元）','月美元采购额（已包含在支出中，美元）','基准美元兑人民币','美元升值幅度 %（可为负）','第二个月额外到期本金（元）'].map((label,i)=>'<label>'+label+'<input type="number" step="any" id="extra'+i+'" value="'+[5000,500,7,5,20000][i]+'"></label>').join('')+'</article><article id="liq"></article></div>'
function liquidity(){
 const arr=[...Array.from({length:8},(_,i)=>$('v'+i).valueAsNumber),...Array.from({length:5},(_,i)=>$('extra'+i).valueAsNumber)]
 const [cash,income,cost,debt,energy,drop,bp,rise,late,usd,rate,fx,principal]=arr,after=income*(1-drop/100)
 if(arr.some((v,i)=>!Number.isFinite(v)||i!==11&&v<0)||!rate||fx<=-100||drop>100||late>after||energy+usd*rate>cost){
 $('liq').textContent='请核对金额。延期回款不能超过首月冲击后回款，能源与美元采购按不重叠费用计算，两项合计不能超过支出。';return}
 const net=after-cost-debt*bp/120000-energy*rise/100-usd*rate*fx/100
 const end=[cash+net-late,cash+2*net-late-principal,cash+3*net-principal]
 $('liq').innerHTML='<h3>三个月末最低补充资金</h3><b class="big">'+fmt(Math.max(0,Math.ceil(-Math.min(...end))))+' 元</b>'+table(['月份','预计月末现金（元）'],end.map((v,i)=>[i+1,num(v)]))+'<p>每月汇兑新增成本 '+num(usd*rate*fx/100)+' 元。假设延迟款第三个月全额到账，额外本金不包含在原月支出内。只看月末余额，月内缺口可能更大。</p>'
}
$('enterprise').oninput=liquidity
$('base').oninput=$('shock').oninput=()=>{calc();liquidity()}
liquidity()
