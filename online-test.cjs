const {chromium}=require('playwright'),assert=require('node:assert/strict')
const rev=+process.argv[2],version='0.5.'+rev,online=process.argv[3]==='online'
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:970}}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
p.setDefaultTimeout(8000)
const url=online?'https://zhpzhu.github.io/guanchao/?test='+Date.now():require('url').pathToFileURL(__dirname+'/dist/index.html').href
await p.goto(url,{timeout:45000})
assert.equal(errors.length,0)
assert((await p.locator('#stamp').innerText()).includes(version))
const counts=await p.evaluate(()=>[ids.length,fresh.length,snap.events.length,snap.insights.length])
console.log(version,online?'online':'local',counts)
assert(counts[0]>=50)
await p.screenshot({path:'checkpoints/v'+rev+(online?'online':'local')+'.png'})
const tab=id=>p.click('[data-tab="'+id+'"]')
await tab('past')
assert.equal(await p.locator('#examples article').count(),3)
await p.locator('#examples details summary').first().click()
assert((await p.locator('#examples article').first().innerText()).includes('14.8'))
await tab('library')
await p.fill('#query','黄金')
await p.locator('#live button').first().click()
assert.equal(await p.locator('#ticker').inputValue(),'WB_GOLD')
await p.click('#detail [data-read]')
assert((await p.locator('#lessonBody').innerText()).includes('月均价'))
await p.keyboard.press('Escape')
await tab('method')
assert.equal(await p.locator('#audit .sourceRow').count(),counts[0])
if(rev>=3){
 assert(counts[2]>=15&&counts[3]>=12)
 await tab('radar')
 await p.selectOption('#match','1')
 const card=p.locator('#feed article').first()
 await card.locator('summary').click()
 assert((await card.innerText()).includes('推翻条件'))
 console.log('events matched',await p.locator('#hits').innerText())
 await p.screenshot({path:'checkpoints/news'+rev+'.png'})
 await p.fill('#findNews','zzzznomatch')
 assert.equal(await p.locator('#feed article').count(),0)
 await tab('overview')
 assert(await p.locator('#brief article').count()>=10)
}
 // later checks
assert.deepEqual(errors,[])
console.log('OK '+version)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
