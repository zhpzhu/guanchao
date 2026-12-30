const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true})
try{
for(const page of process.argv[2]?[process.argv[2]]:['index.html','dist/index.html']){
const p=await b.newPage({viewport:{width:1300,height:900}}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
p.setDefaultTimeout(6000)
const local=page==='index.html'
await p.goto(page.startsWith('https')?page:require('url').pathToFileURL(__dirname+'/'+page).href)
console.log(page,await p.title(),await p.locator('#caseList article').count())
assert.equal(errors.length,0)
await p.screenshot({path:local?'preview.png':'checkpoints/learning.png'})
await p.locator('#study [data-read="1Y"]').click()
assert.match(await p.locator('#lessonBody').innerText(),/重定价/)
await p.locator('#lessonBody [data-read="repoON"]').click()
await p.locator('#backLesson').click()
await p.locator('#closeLesson').click()
await p.locator('[data-glossary]').click()
await p.fill('#lookup','PMI')
await p.locator('#definitions [data-read="PMI"]').click()
assert.match(await p.locator('#lessonBody').innerText(),/收缩/)
await p.keyboard.press('Escape')
if(local){
 await p.locator('#tiles [data-read]').first().click()
 await p.locator('#closeLesson').click()
 await p.locator('nav button').nth(1).click()
 await p.locator('#official [data-read="repo"]').click()
 assert.match(await p.locator('#lessonBody').innerText(),/净回笼/)
 await p.locator('#closeLesson').click()
 await p.locator('nav button').nth(2).click()
 await p.fill('#keyword','a')
 console.log('annotated',await p.locator('#news .studyChip').count())
}
await p.locator('#caseList [data-event]').first().click()
assert.match(await p.locator('#lessonBody').innerText(),/推翻条件/)
await p.setViewportSize({width:390,height:840})
assert(await p.evaluate(()=>document.body.scrollWidth<=392))
await p.keyboard.press('Escape')
assert.equal(errors.length,0)
console.log('passed',page)
await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
