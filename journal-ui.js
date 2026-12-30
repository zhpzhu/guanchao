function journalPage(){
 const {journal,change,log}=snap
 const completed=journal.filter(j=>['符合','不符'].includes(j.outcome?.status))
 const hits=completed.filter(j=>j.outcome.status==='符合').length
 const pending=journal.filter(j=>!j.outcome).length
 const localDate=t=>new Date(t).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})
 const rows=change.shifts.map(x=>'<div class="sourceRow"><b>'+safe(x.topic)+'</b>　'+safe(x.before)+' → '+safe(x.after)+'　<small>'+safe(x.reason)+'</small></div>').join('')
 $('updates').innerHTML='<div class="line"><b>和上次发布相比</b><small>'+(change.previous?localDate(change.previous)+' 至 '+localDate(snap.builtAt):'首次建立基线')+' · 北京时间</small></div><p>'+change.values.length+' 条末值或日期变化　·　'+change.events.length+' 个新增链接　·　'+change.shifts.length+' 条研判变化</p>'+(rows||'<p>本次没有方向变化。采集时间更新并不代表经济出现变化。</p>')+'<div class="study-links">'+change.values.map(k=>go(k)).join('')+'</div>'
 $('headlineChange').innerHTML='<button id="openReview">本次新增 '+change.events.length+' 个链接 · '+change.shifts.length+' 条研判变化　查看记录 →</button>'
 $('openReview').onclick=()=>tab('review')
 $('log').innerHTML=log.slice().reverse().map(b=>'<div class="sourceRow"><b>'+localDate(b.at)+'</b>　新增 '+b.added+' 个链接，'+b.observations+' 项观测更新，'+b.available+' 个可判读主题，'+b.shifts.length+' 条研判变化。'+b.shifts.map(x=>'<p>'+safe(x.topic)+' · '+safe(x.before)+' → '+safe(x.after)+'（'+safe(x.reason)+'）</p>').join('')+'</div>').join('')
 $('score').innerHTML='<b>'+pending+' 条待验证　·　'+completed.length+' 条已检验　·　'+(completed.length?'符合 '+hits+' / '+completed.length:'尚无到期结果')+'</b>'
 const show=()=>{
 const f=$('resultFilter').value
 $('records').innerHTML=journal.slice().reverse().filter(j=>!f||(j.outcome?.status||'待验证')===f).map(j=>{
 const o=j.outcome
 return '<article><div class="line"><span class="topic">'+safe(j.topic)+'</span><small>'+localDate(j.created)+'</small></div><h3>'+safe(j.verdict)+'</h3><p>当时的证据 · '+safe(j.name)+'</p><div class="lift">'+safe(j.start)+' 至 '+safe(j.end)+'<br>'+fmt(j.b)+' → '+fmt(j.v)+' '+safe(j.unit)+'</div><p>检验假设　'+(j.horizon===1?'下一统计月':'记录日后第 5 个有效观测日')+'的数值'+(j.dir>0?'高于':'低于')+fmt(j.v)+safe(j.unit)+'。</p><b>'+(o?safe(o.status)+' · '+safe(o.date)+'　'+fmt(o.value)+safe(j.unit):'待验证 · 等待后续观测')+'</b><details><summary>当时的反证条件与来源</summary><p>'+safe(j.stop)+'</p>'+link(j.url,j.src)+'<p>反证条件需自行核对，系统只评分数值方向。</p></details></article>'
 }).join('')||'当前筛选没有记录。'
 }
 $('resultFilter').onchange=show;show()
 $('exportLog').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({builtAt:snap.builtAt,journal,log},null,2)],{type:'application/json'}))
 a.download='guanchao-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 if(location.protocol==='https:'){
 const notify=async()=>{try{
 const r=await fetch('version.json',{cache:'no-store'})
 if(!r.ok)return
 const meta=await r.json()
 if(meta.builtAt>snap.builtAt){
 $('refreshTip').hidden=false
 $('refreshTip').onclick=()=>{location.search='?at='+Date.parse(meta.builtAt)}
 }
 }catch{}}
 notify();setInterval(notify,900000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)notify()})
 }
}
journalPage()

if(Date.now()-Date.parse(snap.builtAt)>12*3600000)$('stamp').textContent+=' · 已超过 12 小时，请检查更新记录'
