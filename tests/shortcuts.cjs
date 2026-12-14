const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
;(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'})
try{
for(let [width,height] of [[390,844],[1440,900]]){
const p=await b.newPage({viewport:{width,height},hasTouch:width<500})
let errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(!/^(data|file|blob):/.test(r.url()))errors.push('external resource')})
await p.goto(url);await p.waitForFunction(()=>!!stopFlight);await p.waitForTimeout(530)
await p.waitForFunction(()=>!stopFlight);await p.waitForTimeout(460)
await p.click('.actions .cta');await p.waitForFunction(()=>route==='explore'&&!stopFlight);await p.waitForTimeout(430)
assert.deepEqual(await p.evaluate(()=>{
 let misses=[]
 for(let deg=0;deg<360;deg+=10){
  orbit[3]=deg*Math.PI/180;draw(view('explore'))
  if([...document.querySelectorAll('.pin')].some(n=>n.style.visibility==='hidden'))misses.push(deg)
 }
 orbit=basePose();draw(view('explore'));return misses
}),[], "Markers disappeared at default zoom")
await p.click('.pin');await p.waitForFunction(()=>!!stopFlight);await p.waitForTimeout(1370)
await p.waitForFunction(()=>!stopFlight)
await p.emulateMedia({reducedMotion:'reduce'})
for(let [j,key] of ['projects','demo','terminal','resume'].entries()){
 await p.goto(url+'#desk');await p.waitForSelector('.desk .enter')
 let pt=await p.evaluate(j=>{
 let mesh=targets[0],v=new V((j-1.5)*.16*.85,-.07,0);mesh.localToWorld(v);v.project(camera)
 return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
 },j)
 await p.mouse.click(...pt);await p.waitForSelector('main.'+key,{timeout:2000})
}
assert.deepEqual(errors,[]);console.log('PASS',width)
await p.close()
}
}finally{await b.close()}
})()
