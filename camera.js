const compact=matchMedia('(max-aspect-ratio:6/5),(max-width:760px)')
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const smooth=t=>t*t*t*(10+t*(-15+6*t))
const basePose=()=>[0,-.45,.36,.212,.76,1]
let orbit=basePose(),current,active='',frame=0,ver=0,stopFlight,drawId=0
const isRoom=r=>paths.includes(r)
const allowed=r=>isRoom(r)||r==='explore'||r==='home'
function view(r){
 const w=innerWidth,h=innerHeight,aspect=w/h
 let box=$('.model')?.getBoundingClientRect(),x=.5,y=.5
 const mobile=compact.matches
 let d=0
 if(isRoom(r)){
  const [x,y,z]=targets[paths.indexOf(r)].position.toArray()
  let i=paths.indexOf(r)
  d=[Math.max(1.69,1.46/aspect),Math.max(.97,.71/aspect),Math.max(.619,.364/aspect)][i]
  return [x,y,z,0,i===0?.266:i===1?1.31:1.424,d,.5,.495]
 }
 if(r==='home'||mobile){
  x=(box.left+box.width/2)/w;y=(box.top+box.height/2)/h
  d=Math.max((mobile?32.5:34)*h/box.width,(mobile?19:20)*h/box.height)
 }else d=Math.max(31/aspect,27.5)
 let dist=Math.max(2.8,d*orbit[5])
 const elev=Math.max(orbit[4],Math.asin(Math.min(.96,2.12/dist)))
 return [...orbit.slice(0,4),elev,dist,x,y]
}
function draw(p){
 current=p
 const [x,y,z,a,e,d,u,v]=p,w=innerWidth,h=innerHeight
 camera.position.set(x+d*Math.sin(a)*Math.cos(e),y-d*Math.cos(a)*Math.cos(e),z+d*Math.sin(e))
 camera.lookAt(x,y,z)
 camera.setViewOffset(w,h,w*(.5-u),h*(.5-v),w,h)
 renderer.render(scene,camera)
 const used=[]
 for(let [i,node] of [...page.querySelectorAll('.pin')].entries()){
  let pt=targets[i].position.clone().project(camera),left=(1+pt.x)*w/2,top=(1-pt.y)*h/2
  let bw=node.offsetWidth,bh=node.offsetHeight
  let y0=top-(compact.matches?22:h*.045)-bh
  let hidden=pt.z>1||pt.z< -1||left<bw/2+4||left>w-bw/2-4||y0<Math.max(68,h*.1)||top>h*(compact.matches&&h>540?.58:.91)
  let extra=0
  for(let trial=0;trial<2&&used.some(([xx,yy,ww])=>Math.abs(xx-left)<(ww+bw)/2+5&&Math.abs(yy-y0)<bh+5);trial++){
   y0-=bh+7;extra+=bh+7
  }
  if(y0<48)hidden=true
  node.style.setProperty('--lift',extra+'px')
  node.style.visibility=hidden?'hidden':'visible'
  if(!hidden)used.push([left,y0,bw])
  node.style.left=left+'px';node.style.top=top+'px'
 }
}
function fit(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,2200/innerWidth))
 renderer.setSize(innerWidth,innerHeight,false)
}
function move(from,to,duration,roomMove=false){
 cancelAnimationFrame(frame)
 let start,done=false
 const da=Math.atan2(Math.sin(to[3]-from[3]),Math.cos(to[3]-from[3]))
 function end(){
  if(done)return
  done=true;cancelAnimationFrame(frame);draw(to);page.classList.remove('flying');stopFlight=null
 }
 if(!duration||reduce.matches){end();return}
 stopFlight=end;page.classList.add('flying')
 function animate(now){
  start??=now
  let t=Math.min(1,(now-start)/duration)
  if(t>=1){end();return}
  let f=smooth(t),q=from.map((x,i)=>x+(to[i]-x)*f)
  q[3]=from[3]+da*f
  if(roomMove){
   // Keep the camera above partitions until it is over the destination.
   let entering=isRoom(route),r=entering?t:1-t
   let near=entering?to:from,far=entering?from:to
   let focus=smooth(Math.min(1,r/.75))
   for(let j=0;j<3;j++)q[j]=far[j]+(near[j]-far[j])*focus
   q[3]=entering?from[3]+da*focus:to[3]-da*focus
   q[4]=far[4]+(1.14-far[4])*smooth(Math.min(1,r/.46))+(near[4]-1.14)*smooth(clamp((r-.48)/.52,0,1))
   q[5]=Math.exp(Math.log(far[5])*(1-smooth(r))+Math.log(near[5])*smooth(r))+Math.pow(Math.sin(pi*r),2)*2.9
  }
  draw(q);frame=requestAnimationFrame(animate)
 }
 draw(from);frame=requestAnimationFrame(animate)
}
let welcomed=false
function firstVisit(){
 if(welcomed)return false
 welcomed=true
 try{if(sessionStorage.getItem('opened'))return false;sessionStorage.setItem('opened','yes')}catch{}
 return true
}
async function display(){
 let id=++ver
 cancelAnimationFrame(frame);cancelAnimationFrame(drawId);stopFlight=null
 let prev=active;active=route
 if(!allowed(route)){current=null;return}
 page.prepend(canvas);page.classList.add('live')
 if(!current)page.classList.add('loading')
 try{await ready}catch(err){
  console.error(err);page.classList.remove('loading');page.classList.add('failed')
  page.insertAdjacentHTML('beforeend','<div class="problem">The 3D scene needs WebGL 2. '+link('projects','View work →','cta')+'</div>');return
 }
 if(ver===id)page.classList.remove('loading')
 if(ver!==id)return
 fit()
 let dest=view(route)
 let from=current
 if(!from&&route==='home'&&!reduce.matches&&firstVisit()){
  from=dest.slice();from[3]-=.31;from[4]+=.14;from[5]*=1.2;from[6]=.5;from[7]=.5
  page.classList.add('opening')
 }
 if(from){
  const travel=isRoom(route)||isRoom(prev)
  move(from,dest,travel?2080:page.classList.contains('opening')?1660:790,travel)
 }else draw(dest)
 if($('.model'))controls($('.model'))
 if(isRoom(route)){
  const hit=e=>{
   const ray=new T.Raycaster()
   ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
   return ray.intersectObject(targets[paths.indexOf(route)])[0]?.uv
  }
  canvas.onpointermove=e=>canvas.style.cursor=hit(e)?'pointer':'default'
  canvas.onclick=e=>{
   const uv=hit(e)
   if(stopFlight||!uv)return
   if(route==='desk'&&uv.y>.18&&uv.y<.41&&uv.x>.18&&uv.x<.82){
    location.hash=['projects','demo','terminal','resume'][Math.floor((uv.x-.18)/.16)]
   }else $('.enter').click()
  }
 }else{canvas.onpointermove=null;canvas.onclick=null;canvas.style.cursor=''}
}
window.addEventListener('resize',()=>{if(allowed(route)&&current){stopFlight?.();fit();draw(view(route))}})
function controls(el){
 let points=new Map(),distance=0,mid,travel=0
 function refresh(){
  cancelAnimationFrame(drawId)
  drawId=requestAnimationFrame(()=>draw(view(route)))
 }
 function pan(dx,dy){
  const size=current[5]*.69/innerHeight,a=orbit[3]
  orbit[0]=clamp(orbit[0]-size*(dx*Math.cos(a)+dy*Math.sin(a)),-8,8)
  orbit[1]=clamp(orbit[1]-size*(dx*Math.sin(a)-dy*Math.cos(a)),-5,5)
 }
 function adjust(dx,dy,scale=1){
  orbit[3]+=dx;orbit[4]=clamp(orbit[4]+dy,.15,1.548);orbit[5]=clamp(orbit[5]*scale,.117,1.85);refresh()
 }
 function pair(){
  const [a,b]=points.values()
  return [Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),{x:(a.x+b.x)/2,y:(a.y+b.y)/2}]
 }
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{
  stopFlight?.();el.setPointerCapture(e.pointerId)
  if(!points.size)travel=0
  points.set(e.pointerId,e)
  if(points.size===2){[distance,mid]=pair();travel=10}
 }
 el.onpointermove=e=>{
  const p=points.get(e.pointerId);if(!p)return
  let dx=e.x-p.x,dy=e.y-p.y;points.set(e.pointerId,e);travel+=Math.hypot(dx,dy)
  if(points.size===2){
   const [d,m]=pair();pan(m.x-mid.x,m.y-mid.y);adjust(0,0,distance/d);distance=d;mid=m
  }else if(e.buttons===2||e.shiftKey){pan(dx,dy);refresh()}
  else adjust(dx*5/Math.min(innerWidth,1000),dy*3/innerHeight)
 }
 el.onpointerup=e=>{
  points.delete(e.pointerId)
  if(travel<5&&route==='home')location.hash='explore'
 }
 el.onpointercancel=el.onlostpointercapture=e=>points.delete(e.pointerId)
 el.onwheel=e=>{e.preventDefault();stopFlight?.();adjust(0,0,Math.exp(clamp(e.deltaY*(e.deltaMode?16:1)*.0015,-.33,.33)))}
 el.onkeydown=e=>{
  if(e.key==='Enter'&&route==='home')location.hash='explore'
  const v={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,.09],ArrowDown:[0,-.09],'+':[0,0,.85],'=':[0,0,.85],'-':[0,0,1.17]}[e.key]
  if(!v)return
  e.preventDefault();stopFlight?.()
  if(e.shiftKey) {pan(v[0]*400,v[1]*500);refresh()}else adjust(...v)
 }
 if($('#reset')){
  $('#reset').onclick=()=>{stopFlight?.();orbit=basePose();move(current,view(route),650)}
  $('#closer').onclick=()=>{stopFlight?.();adjust(0,0,.8)}
  $('#farther').onclick=()=>{stopFlight?.();adjust(0,0,1.25)}
 }
}
document.addEventListener('click',e=>{
 if(e.target.closest('.skip'))stopFlight?.()
 if(e.target.closest('a'))menu.close()
})
window.onhashchange=render
window.addEventListener('keydown',e=>{
 if(menu.open)return
 if(e.key==='Escape'){
  if(stopFlight){stopFlight();return}
  location.hash=({explore:'home',workspace:'desk',projects:'workspace',about:'cover',experience:'about',terminal:'workspace',overview:'projects/'+slide,architecture:'overview/'+slide,demo:'workspace',contact:'phone'})[route]||'explore'
 }
 if(['experience','about'].includes(route)&&['ArrowRight','ArrowLeft'].includes(e.key))$('.pager').querySelectorAll('a')[+(e.key==='ArrowRight')].click()
})
render()
