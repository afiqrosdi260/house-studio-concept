const T=THREE, V=T.Vector3, pi=Math.PI
const scene=new T.Scene(), camera=new T.PerspectiveCamera(38,1,.012,160)
camera.up.set(0,0,1)
const canvas=document.createElement('canvas')
canvas.id='world'
let renderer
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}catch{renderer={shadowMap:{}}}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.05
scene.add(new T.HemisphereLight(0xfff1dc,0xffb684,1.65))
scene.children[0].position.set(0,0,1)
const sun=new T.DirectionalLight(0xffcf91,5.1)
sun.position.set(-12,7,9)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-11,right:11,bottom:-10,top:10,near:1,far:40})
sun.shadow.mapSize.set(2048,2048)
sun.shadow.normalBias=.012
sun.shadow.bias=-.00013
scene.add(sun)
for(const [x,y,z,power,range] of [[-1.6,3.6,2.14,3.4,3.15],[-5.65,-3,2,2.5,3.4],[-3,4,1.1,1.2,1.45],[-6.35,-1.8,.64,.49,1.1],[-1.52,3.95,1.24,.36,1.2],[-1.3,-2.78,1.52,1.1,1.9],[1,-1.2,1.6,2.1,2.6],[-6,3,1.8,2.3,3]]){
 let l=new T.PointLight(0xffaa50,power,range,1.6);l.position.set(x,y,z);scene.add(l)
}
const loader3=new T.TextureLoader()
function add(geometry,mat,x=0,y=0,z=0){
 let m=new T.Mesh(geometry,mat);m.position.set(x,y,z);scene.add(m);m.castShadow=m.receiveShadow=true;return m
}
function slab(x,y,z,w,h,d,color){
 return add(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.54}),x,y,z)
}
function surface(x,y,z,w,h,texture,vertical=false){
 const mesh=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,toneMapped:false}),x,y,z)
 if(vertical)mesh.rotation.x=pi/2
 mesh.castShadow=false
 return mesh
}
function paint(w,h,fn){
 let c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d');fn(ctx,w,h)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
const targets=[]
async function furnish(){
 if(!renderer.render)throw Error("WebGL 2 unavailable")
 let [garden,wallpaper,house,shade]=await Promise.all(['garden','sun','orbit0','shade'].map(k=>loader3.loadAsync(files[k])))
 for(let map of [garden,wallpaper,house])map.colorSpace=T.SRGBColorSpace
 let raw=Uint8Array.from(atob(model64),c=>c.charCodeAt(0))
 let bytes=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 let data=new DataView(bytes)
 for(let offset=0;offset<bytes.byteLength;){
  let name=new TextDecoder().decode(new Uint8Array(bytes,offset,8)).replaceAll('\0',''),size=data.getUint32(offset+8,true)
  offset+=12
  let step=name==='garden'?20:12,count=size/step
  let pos=new Float32Array(count*3),norm=new Float32Array(count*3),color=new Float32Array(count*3),uv=new Float32Array(count*2)
  for(let j=0;j<count;j++,offset+=step){
   for(let a=0;a<3;a++){
    pos[j*3+a]=data.getInt16(offset+a*2,true)/3000
    norm[j*3+a]=data.getInt8(offset+6+a)/127
    color[j*3+a]=(data.getUint8(offset+9+a)/255)**2
   }
   if(step===20){uv[j*2]=data.getFloat32(offset+12,true);uv[j*2+1]=data.getFloat32(offset+16,true)}
  }
  let g=new T.BufferGeometry()
  for(let [k,v] of Object.entries({position:pos,normal:norm,color}))g.setAttribute(k,new T.BufferAttribute(v,3))
  let mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:name==='brass'?.32:.86})
  if(name==='garden'){
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
   mat=new T.MeshBasicMaterial({map:garden,side:T.DoubleSide,toneMapped:false})
  }
  if(name==='lit')mat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  if(name==='wood'||name==='base'){
   mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 woodPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwoodPoint=position;')
    s.uniforms.floorShade={value:shade};s.fragmentShader='uniform sampler2D floorShade; varying vec3 woodPoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p=woodPoint;
    if(p.z<.09 && p.z>-.04)diffuseColor.rgb*=texture2D(floorShade,vec2((p.x+10.)/20.,(p.y+7.5)/14.)).r;
    if(p.z>.03)diffuseColor.rgb*=.67+.33*smoothstep(.0,.65,p.z);
    if(abs(p.z-.76)<.003){
     vec2 edge=max(abs(p.xy-vec2(-1.02,-2.85))-vec2(.074,.143),vec2(0.));
     diffuseColor.rgb*=.55+.45*smoothstep(0.,.025,length(edge));
    }
    if(abs(p.z-.42)<.003){
     vec2 edge=max(abs(p.xy-vec2(-5.78,-1.62))-vec2(.174,.214),vec2(0.));
     diffuseColor.rgb*=.49+.51*smoothstep(0.,.05,length(edge));
    }
    float grain=fract(sin(dot(floor(p*530.),vec3(33.1,27.7,70.9)))*3758.3);
    diffuseColor.rgb*=.956+.088*grain;
    ${name==='wood'?`float axis=p.y+p.z+.003*sin(p.x*4.+p.y*18.)+.007*sin(p.x*1.4);
    diffuseColor.rgb*=.93+.065*sin(830.*axis+sin(axis*243.)*4.)+.047*sin(axis*163.+p.x*2.)+.028*sin(3700.*axis);`:''}`)
   }
   mat.customProgramCacheKey=()=>name
  }
  let obj=add(g,mat)
  if(name==='canopy'){obj.layers.set(1);sun.shadow.camera.layers.enable(1);camera.layers.disable(1)}
  if(name==='garden')obj.castShadow=false
 }
 // Screen art is mapped onto the three physical monitors.
 for(let i=0;i<3;i++){
  let map=paint(1536,794,(c,w,h)=>{
   c.drawImage(wallpaper.image,0,0,w,h)
   if(i===1){
    c.fillStyle='#240e003d';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#fff1d9';c.shadowColor='#170903';c.shadowBlur=24
    c.font='italic 177px Georgia';c.fillText('Workspace',768,400)
    for(let [j,path] of ['M3 33V7H16L21 12H37V33ZM3 16H37','M16 4H24M18 4V16L6 34H34L22 16V4M12 25H28','M3 6H37V34H3ZM10 14L16 20L10 26M20 26H29','M8 3H24L33 12V37H8ZM23 3V13H33M14 20H27M14 26H27'].entries()){
     let cx=768+(j-1.5)*245.76
     c.save();c.translate(cx-42,475);c.scale(2.1,2.1);c.lineWidth=1.8;c.strokeStyle='#fff2dc';c.stroke(new Path2D(path));c.restore()
     c.font='34px Segoe UI';c.fillText(['Projects','AI Lab','Terminal','Resume'][j],cx,612)
    }
   }else{
    c.fillStyle='#160e09c9';c.fillRect(0,0,w,h)
    c.font='38px monospace';c.fillStyle='#ffe7bb';c.fillText(i===0?'01  /  HOUSE STUDIO':'02  /  MODEL OUTPUT',64,86)
    for(let j=0;j<14;j++){c.fillStyle=['#ffab52','#eecd95','#c1c7aa'][j%3];c.fillRect(64+(j%4)*48,156+j*42,148+(j*517)%910,12)}
   }
  })
  let mesh=surface(-2.475+i*.95,4.097,1.17,.85,.439,map,true)
  if(i===1)targets.push(mesh)
 }
 // Clothbound folio with gilded cover, page block and ribbon.
 const bx=-5.78,by=-1.62
 slab(bx,by,.427,.344,.428,.012,0x423b22)
 slab(bx,by,.449,.335,.417,.035,0xf7deb3)
 slab(bx,by,.472,.344,.428,.012,0x423b22)
 slab(bx-.168,by,.451,.014,.428,.056,0x555330)
 slab(bx+.1,by-.2,.444,.018,.098,.004,0x99472d)
 targets.push(surface(bx,by,.479,.342,.426,paint(800,1000,(c,w,h)=>{
  c.fillStyle='#49462b';c.fillRect(0,0,w,h)
  for(let i=0;i<h;i+=3){c.fillStyle='#ffdfa50c';c.fillRect(0,i,w,1)}
  c.strokeStyle='#cda568';c.lineWidth=3;c.strokeRect(42,32,728,936);c.strokeRect(50,40,712,920)
  c.fillStyle='#ffe4ab';c.textAlign='center';c.font='italic 124px Georgia';c.fillText('About me',400,268)
  c.drawImage(house.image,96,320,608,414)
  c.font='30px Georgia';c.fillText(profile.name.toUpperCase().split('').join(' '),400,836,630)
 })))
 const px=-1.02,py=-2.85
 function rounded(w,h,r){
  let s=new T.Shape();s.moveTo(-w/2+r,-h/2)
  for(let [x,y,a] of [[w/2-r,-h/2+r,-pi/2],[w/2-r,h/2-r,0],[-w/2+r,h/2-r,pi/2],[-w/2+r,-h/2+r,pi]])s.absarc(x,y,r,a,a+pi/2,false)
  return s
 }
 add(new T.ExtrudeGeometry(rounded(.148,.286,.019),{depth:.013,bevelSize:.002,bevelThickness:.002,bevelSegments:3}),new T.MeshStandardMaterial({color:0x24170f,metalness:.38}),px,py,.763)
 let face=new T.ShapeGeometry(rounded(.139,.276,.016)),uv=face.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)/.139+.5,uv.getY(j)/.276+.5)
 targets.push(add(face,new T.MeshBasicMaterial({toneMapped:false,map:paint(660,1320,(c,w,h)=>{
  let im=wallpaper.image,sw=im.height*w/h;c.drawImage(im,.84*im.width-sw/2,0,sw,im.height,0,0,w,h)
  let grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#12070022');grad.addColorStop(1,'#160c07fc');c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.fillStyle='#150b07';c.beginPath();c.roundRect(225,22,210,44,22);c.fill()
  c.textAlign='center';c.fillStyle='#fff3df';c.font='italic 112px Georgia';c.fillText('Get in',330,760);c.fillText('touch',330,870)
  c.font='29px Segoe UI';c.fillText(profile.name.toUpperCase().split('').join(' '),330,1030,540);c.fillRect(220,1278,220,7)
 })}),px,py,.779))
}
const ready=furnish()
