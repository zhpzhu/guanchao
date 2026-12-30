const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:970}}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
p.setDefaultTimeout(6000)
await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href)
console.log('title',await p.title(),await p.locator('#statusbar').textContent())
await p.screenshot({path:'preview.png'})
assert.equal(errors.length,0)
assert.equal(await p.locator('#tiles button').count(),8)
await p.locator('#markets button').filter({hasText:'贵金属'}).click()
await p.locator('#tiles button').first().click()
assert.equal(await p.locator('#pick').inputValue(),'Au99.99')
await p.selectOption('#range','20000')
await p.selectOption('#pick','NASDAQCOM')
await p.locator('#compareBox summary').click()
assert((await p.locator('#overlay').innerText()).includes('共同观测日'))
await p.selectOption('#left','CPI')
assert((await p.locator('#overlay').innerText()).includes('日频'))
await p.fill('#search','失业率')
console.log('jobs',await p.locator('#rows tr').count())
const dl=p.waitForEvent('download');await p.click('#save');console.log((await dl).suggestedFilename())
for(const width of [1440,390]){
 await p.setViewportSize({width,height:920})
 for(let i=0;i<8;i++){
 await p.locator('nav button').nth(i).click()
 const result=await p.evaluate(()=>[document.querySelector('section.on').innerText.slice(0,22),document.body.scrollWidth,document.querySelectorAll('section.on').length])
 console.log(width,i,...result)
 assert.equal(result[2],1)
 assert(result[1]<=width+2)
 if(width===1440&&[1,3,5].includes(i)){await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:'checkpoints/page'+i+'.png'})}
 if(i===5){await p.selectOption('#era','2008');assert((await p.locator('#cases tbody tr').count())>=10)}
 if(i===6){await p.fill('#v5','30');await p.fill('#extra4','120000');assert((await p.locator('#liq').innerText()).includes('30,584'));await p.fill('#v5','100');assert((await p.locator('#result').innerText()).includes('16,617'))}
 }
}
assert.equal(errors.length,0)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
