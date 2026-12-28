import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {sin,cos,PI,abs,max,min}=Math
const smooth=T.MathUtils.smoothstep
const ink=0x16213a,white=0xfff7e8,coral=0xff4946,gold=0xffbf16,blue=0x22b7f4,pink=0xff729f
const sphere=new T.SphereGeometry(1,18,12),ring=new T.TorusGeometry(1,.15,8,28)
const cube=new RoundedBoxGeometry(1,1,1,2,.17)
const materials=new Map()
function part(parent,geometry,c,x,y,z,w,h=w,d=w){
 if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}))
 const m=new T.Mesh(geometry,materials.get(c))
 m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m)
 m.castShadow=w>.4
 return m
}
const ball=(p,...a)=>part(p,sphere,...a)
const box=(p,...a)=>part(p,cube,...a)
const hoop=(p,...a)=>part(p,ring,...a)
function group(parent,x=0,y=0,z=0){
 const g=new T.Group()
 g.position.set(x,y,z);parent?.add(g);return g
}
function eyes(p,x,y,z,c=ink){
 for(const k of [-1,1]){
  ball(p,c,k*x,y,z,.102,.145,.09)
  ball(p,white,k*x-.025,y+.055,z+.073,.037)
 }
}
function grin(p,y,z,c=ink){
 const path=new T.QuadraticBezierCurve3(new T.Vector3(-.21,y,z),new T.Vector3(0,y-.26,z+.02),new T.Vector3(.21,y,z))
 part(p,new T.TubeGeometry(path,10,.032,6,false),c,0,0,0,1)
}
function duck(root){
 const body=group(root,0,1.1)
 ball(body,0xffda18,0,-.35,0,1,.74,.91)
 ball(body,gold,0,-.16,-.83,.45,.33,.42).rotation.x=.5
 ball(body,0xffdf22,0,.69,.16,.9,.86,.86)
 ball(body,0xffe740,-.09,1.48,.15,.145,.27,.13).rotation.z=.55
 eyes(body,.36,.81,.93)
 const beak=ball(body,0xff7114,0,.51,1.02,.51,.165,.39)
 ball(body,0xef5020,0,.41,1.04,.41,.115,.32)
 const wings=[-1,1].map(k=>ball(body,gold,k*.88,-.28,.05,.28,.43,.64))
 hoop(body,0x12c2d5,0,-.73,0,1.03).rotation.x=PI/2
 return (t,a)=>{
  body.rotation.z=(.08+a*.14)*sin(t*5)
  body.position.y=1.1+(.1+.28*a)*abs(sin(t*4))
  beak.position.y=.51+a*.106*abs(sin(t*9))
  wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.27+a*.92*abs(sin(t*7))))
 }
}
function robot(root){
 const body=group(root,0,1.27)
 box(body,blue,0,-.11,0,1.38,1.21,.94)
 box(body,ink,0,-.1,.45,.99,.53,.11)
 const key=group(body,0,1.73)
 box(key,gold,0,.14,0,.09,.32,.09)
 box(body,0x4bd4fc,0,1,0,1.84,1.28,1.23)
 box(body,ink,0,1,.57,1.58,.98,.27)
 eyes(body,.38,1.08,.71,0x62fff4);grin(body,.9,.722,white)
 for(let i=0;i<3;i++)ball(body,[coral,gold,0x42ed9f][i],(i-1)*.29,-.1,.52,.093)
 const limbs=[-1,1].map(k=>{
  hoop(key,gold,.176*k,.38,0,.174)
  box(body,coral,.96*k,1,0,.24,.52,.56)
  const arm=group(body,k*.81,.19)
  box(arm,ink,0,-.32,0,.25,.67,.27)
  ball(arm,gold,0,-.7,0,.25)
  const foot=group(root,k*.4,0)
  box(foot,ink,0,.47,0,.34,.52,.34)
  box(foot,coral,0,.22,.07,.62,.4,.84)
  return {arm,foot,k}
 })
 return (t,a)=>{
  const beat=sin(t*6)
  body.rotation.z=(.055+.16*a)*beat
  key.rotation.y=t*(1.6)+a*PI
  for(const {k,arm,foot} of limbs){
   arm.rotation.z=k*(.47+a*1.07)+.93*a*beat
   foot.position.y=.28*a*max(0,k*beat)
  }
 }
}
function dino(root){
 const green=0x59ce74,cream=0xffef9d
 const body=group(root,0,1.2)
 ball(body,green,0,-.17,0,.87,.93,.78)
 ball(body,cream,0,-.24,.52,.62,.77,.36)
 ball(body,green,0,-.48,-.89,.47,.4,1.15).rotation.x=.25
 for(let i=-1;i<=1;i++)ball(body,0xff8240,i*.45,1.73-.16*abs(i),-.2,.205,.36,.19).rotation.z=-i*.48
 box(body,green,0,1,0,1.99,1.52,1.51)
 const jaw=box(body,cream,0,.46,.83,1.49,.47,.84)
 box(body,green,0,.8,.85,1.75,.58,.92)
 eyes(body,.51,1.31,.755)
 for(const k of [-1,1]){
  ball(body,0x198659,k*.28,.93,1.31,.065)
  ball(body,white,k*.52,.51,1.19,.11,.17,.086)
  ball(body,green,k*.78,.03,.56,.19,.36,.27).rotation.z=.5*k
  ball(body,green,k*.55,-.84,.13,.41,.36,.55)
  for(let j=-1;j<=1;j++)ball(body,cream,k*.55+j*.17,-.94,.6,.086,.11,.105)
 }
 return (t,a)=>{
  body.position.y=1.2+(.11+a*.68)*abs(sin(t*4))
  body.rotation.y=.21*sin(t*4)
  jaw.position.y=.46-.19*a*abs(cos(t*4))
 }
}
function rocket(root){
 const ship=group(root,0,1.63)
 ball(ship,white,0,0,0,.87,1.23,.87)
 part(ship,new T.ConeGeometry(.79,1.02,24),coral,0,1.25,0,1)
 ball(ship,gold,0,.74,0,.796,.091,.796)
 ball(ship,coral,0,1.7,0,.09)
 for(const k of [-1,1])ball(ship,coral,.83*k,-.68,0,.32,.81,.31).rotation.z=k*.39
 ball(ship,ink,0,.08,.68,.636,.63,.31)
 hoop(ship,blue,0,.08,.782,.574)
 eyes(ship,.242,.174,.95,0x6df2fc)
 grin(ship,-.033,.98,white)
 ball(ship,ink,0,-1.12,0,.58,.28,.56)
 const fire=group(ship,0,-1.2)
 ball(fire,0xff7412,0,-.31,0,.4,.73,.4)
 ball(fire,0xffdf25,0,-.22,.2,.27,.56,.25)
 return (t,a)=>{
  ship.position.y=1.97+.22*sin(t*4)+.86*a
  ship.rotation.z=sin(t*3)*(.17+.26*a)
  fire.scale.y=.45+.49*a+.08*sin(t*22)
 }
}
function bunny(root){
 const purple=0x6331b4
 part(root,new T.CylinderGeometry(.78,.66,1.16,24),purple,0,.58,0,1)
 part(root,new T.CylinderGeometry(.78,.78,.25,24),pink,0,.91,0,1)
 ball(root,purple,0,1.14,0,1.17,.145,1.1)
 const rabbit=group(root,0,1.14)
 ball(rabbit,white,0,.64,0,.81,.75,.72)
 eyes(rabbit,.32,.68,.65)
 ball(rabbit,pink,0,.52,.726,.103,.076,.067)
 grin(rabbit,.455,.704)
 const ears=[-1,1].map(k=>{
  ball(rabbit,pink,k*.51,.47,.53,.13,.08,.06)
  ball(rabbit,white,k*.5,.05,.75,.22,.18,.25)
  const ear=group(rabbit,k*.32,1.11)
  ball(ear,white,0,.57,0,.224,.69,.19)
  ball(ear,pink,0,.57,.083,.134,.54,.128)
  return ear
 })
 return (t,a)=>{
  rabbit.scale.y=1+.04*sin(t*4)-.86*a*max(0,sin(t*3))
  ears.forEach((e,i)=>e.rotation.z=(i?1:-1)*(.2+.15*sin(t*5)))
 }
}
export function bigPoop(){
 const root=group()
 for(let i=0;i<3;i++)ball(root,0x874222,0,.29+i*.49,0,1.07-i*.194,.445,.84-i*.14)
 ball(root,0x874222,-.07,1.63,0,.3,.43,.31).rotation.z=.56
 for(const k of [-1,1])ball(root,white,k*.351,.8,.679,.225,.278,.113)
 eyes(root,.351,.8,.753);grin(root,.49,.825,white)
 return root
}
// Small camera-facing cutouts share one texture per effect across every visit.
function sticker(kind){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=96
 const ctx=canvas.getContext('2d')
 ctx.translate(48,48)
 const disc=(x,y,r,c)=>{
  ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
 }
 if(kind==='duck'){
  const g=ctx.createRadialGradient(0,0,6,0,0,45)
  g.addColorStop(0,'#67eaff20');g.addColorStop(.82,'#36daff88');g.addColorStop(1,'#f5ffff')
  disc(0,0,45,g);disc(-15,-23,8,'white');disc(23,20,5,'#ffddfd')
 }else if(kind==='bear'){
  ctx.beginPath();ctx.moveTo(0,41);ctx.bezierCurveTo(-86,-16,-24,-64,0,-24)
  ctx.bezierCurveTo(24,-64,86,-16,0,41)
  ctx.fillStyle='#ff326b';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke()
  disc(-19,-22,6,'#ffbabc')
 }else if(kind==='bunny'){
  for(let i=0;i<6;i++)disc(27*sin(i*PI/3),27*cos(i*PI/3),17,'#ff94e6')
  disc(0,0,18,'#ffdb25')
 }else if(kind==='robot'){
  ctx.fillStyle='white';ctx.fillRect(-30,-30,60,60)
  ctx.clearRect(-14,-14,28,28)
 }else{
  ctx.beginPath()
  for(let i=0;i<10;i++){
   const r=i%2?22:46
   ctx.lineTo(r*sin(i*PI/5),-r*cos(i*PI/5))
  }
  ctx.fillStyle='white';ctx.fill()
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return map
}
const colors=[0xff3e59,0xff9915,0xffe728,0x3afab3,0x4adfff,0xea84ff]
export function toyShow(scene,teddy){
 const stage=group(scene),art=group(stage),textures={}
 teddy.root.scale.setScalar(1)
 const models={bear:teddy}
 for(const [kind,make] of Object.entries({robot,duck,dino,bunny,rocket})){
  const root=group()
  models[kind]={root,pose:make(root)}
 }
 for(const [kind,model] of Object.entries(models)){
  art.add(model.root);textures[kind]=sticker(kind)
 }
 const sparks=Array.from({length:18},()=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({map:textures.duck,depthWrite:false}))
  scene.add(sprite)
  return sprite
 })
 const center=new T.Vector3(),edge=new T.Vector3()
 // Give tiny hands a generous hit area even as the character bounces.
 function hit(x,y,camera){
  if(!stage.visible)return false
  center.set(0,1.55,0);art.localToWorld(center)
  edge.copy(center).addScaledVector(camera.up,3.25).project(camera)
  center.project(camera)
  return Math.hypot(x-(center.x+1)*innerWidth/2,y-(1-center.y)*innerHeight/2)<max(45,abs(edge.y-center.y)*innerHeight/2)
 }
 function draw(friend,t,tail,cars,bath){
  const kind=friend?.kind,age=friend?.age||0
  stage.visible=!!friend
  let power=0
  if(friend){
   const kick=friend.boost
   const exit=smooth(age,4.85,6)
   power=min(1.3,smooth(age,.5,1.15)*(1-smooth(age,4.35,5.45))+kick*.63)
   for(const [k,m] of Object.entries(models))m.root.visible=k===kind
   const pos=models[kind]
   pos.pose(t,power)
   stage.position.set(6.95+.38*sin(t*2)+exit*8,-.27,1+.65*sin(t*1.67)-exit*4)
   stage.position.applyQuaternion(tail.quaternion).add(tail.position)
   stage.rotation.y=tail.rotation.y-.55
   art.position.y=kick*1.12+exit*(kind==='rocket'?14:3)
   art.scale.setScalar(1.58*(1+.12*kick)*(1-exit))
   art.rotation.y=exit*PI+kick*PI*2
   if(friend.enter&&!kick)art.scale.multiplyScalar(.28+.72*smooth(age,0,.48))
   cars.forEach((car,j)=>{
    const wave=t*5-j*.72
    if(kind==='dino')car.position.y+=power*1.35*abs(sin(t*4-j*.67))
    if(kind==='duck'){
     car.position.y+=power*(.47+.4*sin(wave))
     car.rotation.z=power*.094*sin(wave)
    }
    if(kind==='robot'){
     car.rotation.z=power*.19*sin(wave)
     car.position.x+=power*.52*sin(wave)
    }
    if(kind==='rocket'){
     car.position.y+=power*(1.84+.21*sin(wave))
     car.rotation.x+=power*.085
    }
    if(kind==='bear')car.rotation.z=-.18*power*abs(sin(t*3-j*.47))
    if(kind==='bunny'){
     const scale=1-.48*power*max(0,sin(t*3))
     car.scale.setScalar(scale)
     car.position.lerp(tail.position,1-scale)
    }
   })
  }
  const fx=bath>0?'duck':kind
  sparks.forEach((p,i)=>{
   p.visible=bath>0||power>.01
   if(!p.visible)return
   const f=(i/18+t*(fx==='rocket'?1.3:.57))%1,k=i%2?1:-1
   const amp=(bath||power)*sin(f*PI)
   p.material.map=textures[fx]
   p.material.rotation=fx==='duck'?0:.43*sin(t+i)
   p.material.color.set(fx==='robot'?colors[i%6]:fx==='rocket'||fx==='dino'?[0xff9324,0xffe431,white][i%3]:0xffffff)
   const z=tail.userData.length?4.9:8.3
   if(fx==='rocket')p.position.set(k*(1+f*.9),1.2+.53*cos(i),z+5*f)
   else if(fx==='dino')p.position.set(k*(1.5+3.3*f),.5+3.4*sin(f*PI),z-(i%7)*1.43)
   else p.position.set(k*(1.65+2*f+.66*sin(i*9+t)),1.2+f*6.3,z-(i%7)*1.53)
   p.position.applyQuaternion(tail.quaternion).add(tail.position)
   p.scale.setScalar((fx==='duck'?1.28:.84)*(.73+.27*(i%3))*amp)
  })
 }
 return {draw,hit}
}
