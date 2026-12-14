const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'}),errors=[]
 try{
 for(let [width,height] of [[390,844],[820,1080],[320,568],[844,390],[1440,900]]){
 let mobile=width<900
 let p=await b.newPage({viewport:{width,height},hasTouch:mobile,reducedMotion:width===1440?'no-preference':'reduce'})
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,250))})
 p.on('requestfailed',r=>errors.push(r.url().slice(0,70)))
 let settle=r=>p.waitForFunction(r=>route===r&&!!current&&!stopFlight&&!!document.querySelector('.live'),r)
 await p.goto(url);await settle('home')
 if(width<830){await p.click('header button');await p.click('dialog button')}
 await p.click('.actions .cta');await settle('explore')
 let get=()=>p.evaluate(()=>current.slice())
 let init=await get()
 if(width===1440){
  for(let i=0;i<2;i++){await p.mouse.move(180,480);await p.mouse.down();await p.mouse.move(1010,532,{steps:13});await p.mouse.up()}
  await p.mouse.wheel(0,-110);await p.waitForTimeout(130)
  let t=await get();assert(t[3]-init[3]>6.28&&t[4]>init[4]&&t[5]<init[5])
  await p.keyboard.down('Shift');await p.mouse.move(480,515);await p.mouse.down();await p.mouse.move(546,490,{steps:5});await p.mouse.up();await p.keyboard.up('Shift');await p.waitForTimeout(80)
  assert((await get())[0]!==0)
 }else if(width===390){
  let c=await p.context().newCDPSession(p)
  const touch=(type,d=0,x=195)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:d?[{x:x-d,y:380,id:1},{x:x+d,y:380,id:2}]:[]})
  await touch('touchStart',40);await touch('touchMove',68,207);await touch('touchEnd')
  await p.waitForTimeout(110);let t=await get();assert(t[5]<init[5]&&t[0]!==0)
 }
 await p.click('#reset');await p.waitForFunction(()=>!stopFlight)
 assert.deepEqual(await get(),init)
 for(let i=0;i<3;i++){
  let r=['desk','cover','phone'][i]
  if(width===1440){
   await p.locator('.model').focus()
   for(let j=0;j<6;j++)await p.keyboard.press('ArrowRight')
   await p.waitForTimeout(100)
  }
  let pre=await get()
  if(await p.locator('.pin').nth(i).isVisible())await p.locator('.pin').nth(i).click()
  else {console.log('directory needed',width,r);await p.locator('.directory a').nth(i).click()}
  if(width===1440){
   await p.waitForFunction(()=>!!stopFlight)
   await p.waitForFunction(()=>!!stopFlight && current[5]<12)
  }
  await settle(r)
  if(width===1440){
   await p.click('header a:first-child');await settle('explore')
   assert.deepEqual(await get(),pre)
   await p.goto(url+'#'+r);await p.click('.skip');await settle(r)
  }
  await p.mouse.click(width/2,height/2);await p.waitForSelector(['.apps','.pager','.contact'][i])
  await p.click('header a:first-child');await settle('explore')
  assert.deepEqual(await get(),pre)
 }
 for(let r of ['projects','overview/0','architecture/0','experience','resume','terminal']){
  await p.goto(url+'#'+r);await p.waitForSelector('main.'+r.split('/')[0])
 }
 await p.fill('input','lab');await p.press('input','Enter');await p.click('#sample')
 assert((await p.innerText('#answer')).includes('PDF'))
 await p.fill('input','unknown');await p.press('input','Enter');await p.waitForSelector('text=No matching topic')
 console.log('PASS',width,errors);await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
