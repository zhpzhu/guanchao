import {fetchText} from './sources.mjs'
import {expand} from './expand.mjs'
const feeds={
 '中新网财经':'https://www.chinanews.com.cn/rss/finance.xml',
 '中新网国际':'https://www.chinanews.com.cn/rss/world.xml',
 '美联储':'https://www.federalreserve.gov/feeds/press_all.xml',
 '美联储货币政策':'https://www.federalreserve.gov/feeds/press_monetary.xml',
 '美国能源信息署':'https://www.eia.gov/rss/todayinenergy.xml',
 '美国经济分析局':'https://www.bea.gov/news/feed',
 '欧洲央行':'https://www.ecb.europa.eu/rss/press.html'
}
export function rss(text){
 const rows=[]
 for(const [,s] of text.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)){
 const field=k=>(s.match(new RegExp('<'+k+'[^>]*>([\\s\\S]*?)</'+k+'>','i'))?.[1]||'').replace(/<!\[CDATA\[|\]\]>/g,'').replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"').replace(/\s+/g,' ').trim()
 const t=Date.parse(field('pubDate'))
 if(isFinite(t))rows.push([field('title'),field('link'),new Date(t).toISOString()])
 }
 return rows
}
export async function news(now,old,offline,warnings){
 const tasks={}
 for(const [src,url] of Object.entries(feeds))tasks[src]=async()=>rss(await fetchText(url))
 expand({get:fetchText,time:()=>now.toISOString(),add(k,n,g,u,s,url,load){if(['人民银行','公开市场操作','国家统计局'].includes(k))tasks[k]=load}})
 const sets=await Promise.all(Object.entries(tasks).map(async([src,load])=>{
 try{
 if(offline)throw Error('离线')
 const fresh=(await load()).filter(([title,url,t])=>title&&t&&/^https:\/\/(?:[a-z0-9-]+\.)*(?:chinanews\.com\.cn|bea\.gov|eia\.gov|federalreserve\.gov|ecb\.europa\.eu|pbc\.gov\.cn|stats\.gov\.cn)\//i.test(url)&&Date.parse(t)<=+now+86400000)
 if(!fresh.length)throw Error('无有效条目')
 return fresh.slice(0,src.startsWith('中新网')?15:20).map(([title,url,t])=>({src,title:title.slice(0,230),url,t:t.length===10?t:t.slice(0,19)+'Z',fetched:now.toISOString()}))
 }catch(e){
 warnings.push(src+' · '+e.message)
 return (old.events||[]).filter(x=>x.src===src).map(({src,title,url,t,fetched})=>({src,title,url,t,fetched,cached:true}))
 }
 }))
 const seen=new Set(),rows=[]
 for(const a of sets.flat().sort((a,b)=>Number(!!a.cached)-Number(!!b.cached)||b.t.localeCompare(a.t))){
 const key=a.title.replace(/[\s，。,.]/g,'').toLowerCase()+'|'+a.t.slice(0,10)
 if(seen.has(a.url)||seen.has(key))continue
 seen.add(a.url);seen.add(key)
 rows.push(a)
 }
 return rows.sort((a,b)=>b.t.localeCompare(a.t))
}
