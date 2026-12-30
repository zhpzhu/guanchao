import {review} from './journal.mjs'
import {news} from './bulletins.mjs'
import {analyze,connect} from './interpret.mjs'
import fs from 'node:fs'
import {gather} from './sources.mjs'
process.chdir(import.meta.dirname)
const read=f=>fs.readFileSync(f,'utf8'),load=f=>JSON.parse(read(f))
const version='0.5.5',now=new Date(),offline=process.argv.includes('--offline')
const old=fs.existsSync('previous.json')?load('previous.json'):{}
const base={...load('public-baseline.json'),...old.series}
const newsWarnings=[]
const [result,items]=await Promise.all([gather(now,base,offline),news(now,old,offline,newsWarnings)])
result.errors.push(...newsWarnings)
const data=load('catalog.json'),series={},warnings=result.errors
for(const k of Object.keys({...base,...result.series}).sort()){
 const x=result.series[k]||base[k],meta={...data[k],...x}
 if(!meta.name||!meta.p?.length||!meta.url.startsWith('https://'))continue
 const stale=(now-Date.parse(meta.p.at(-1)[0]))/864e5>({'日':8,'月':95,'年':480}[meta.f]||8)
 const fallback=!result.series[k]
 data[k]=series[k]={...meta,stale,fallback,status:fallback?'上次快照':stale?'滞后':'本次采集'}
}
const insights=analyze(series),events=connect(items,insights,now)
const payload={version,builtAt:now.toISOString(),series,warnings,events,insights,journal:[]}
Object.assign(payload,review(old,payload))
const css=read('view.html').split('<style>')[1].split('</style>')[0]+read('study.css')+read('online.css')
const script=['explain.js','paths.js','classroom.js','public-ui.js','perspectives.js','journal-ui.js'].map(read).join('\n')
const encode=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const app='const snap='+encode({...payload,series:undefined})+',data='+encode(data)+';\n'+script+'\nperspectives()'
const html=read('online.html').replace('/*STYLE*/',()=>css).replace('/*APP*/',()=>app)
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/version.json',JSON.stringify({version,builtAt:payload.builtAt}))
fs.writeFileSync('dist/indicators.json',JSON.stringify(payload))
fs.writeFileSync('dist/index.html',html)
console.log(events.length,'headlines',insights.length,'analyses'); console.log(version,'series',Object.keys(series).length,'fetched',Object.keys(result.series).length,'errors',warnings)

