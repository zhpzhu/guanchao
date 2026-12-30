const guide=classroom(data,true)
const cards=document.getElementById('live')
for(const k of ['CPIAUCNS','UNRATE','PAYEMS','DGS10','DGS2','DGS5','DGS30','DGS3MO','CIVPART','U6RATE','CES0500000003']){
 const x=data[k]
 if(!x?.p)continue
 const [date,v]=x.p.at(-1),y=x.p.map(a=>a[1]),min=Math.min(...y),max=Math.max(...y)
 const pts=y.map((v,i)=>[2+236*i/(y.length-1),40-34*(v-min)/(max-min||1)]).join(' ')
 const card=document.createElement('button');card.className='tile';card.dataset.read=k
 card.innerHTML=x.name+'<strong>'+v.toLocaleString('zh-CN',{maximumFractionDigits:2})+' <small>'+x.unit+'</small></strong><svg viewBox="0 0 240 46"><polyline fill="none" stroke="#08776a" stroke-width="2" points="'+pts+'"/></svg><small>'+(x.f==='月'?date.slice(0,7):date)+' · '+x.status+' · 解读 →</small>'
 cards.append(card)
}
