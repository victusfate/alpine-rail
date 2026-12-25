import * as T from 'three'
export const engines={dutch:'Flying Dutchman',west:'Wild West',blue:'Mallard',diesel:'Big Diesel',alpine:'Alpine Red'}
export const wagons={coach:'Passengers',timber:'Logs',tanker:'Milk tank',freight:'Boxcar',bears:'Teddies',ducks:'Ducks'}
export const paints=['#df3037','#ff8821','#ffcd28','#12946a','#1687db','#9449cb','#f05299','#1d334f']
export const badges=['⭐','🐻','💩','❤️','⚡','🌈','🦆','🚂']
export const horns={steam:'Whistle',diesel:'Freight',blast:'Alpine',honk:'Silly'}
export const initial={engine:'dutch',cars:['coach','bears'],paint:0,badge:0,horn:'steam'}
export const saveKey='alpine-rail-train-v1'
export function readTrain(){
 try{
  let d=JSON.parse(localStorage.getItem(saveKey))
  if(d&&Object.hasOwn(engines,d.engine)&&Array.isArray(d.cars)&&d.cars.length<=4&&
     d.cars.every(k=>Object.hasOwn(wagons,k))&&paints[d.paint]&&badges[d.badge]&&Object.hasOwn(horns,d.horn))return d
 }catch{}
 return null
}
const pi=Math.PI, gold=0xffba34,black=0x172330,iron=0x344556,rim=0xb3c1cb,glass=0x274763,ivory=0xffefcb,red=0xd92f32
const sides=[-1,1]
const badgeMaterials=new Map()
function emblem(key){
 if(!badgeMaterials.has(key)){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=160
  const c=canvas.getContext('2d')
  c.fillStyle='#192c45';c.strokeStyle='#ffdc58';c.lineWidth=9
  c.beginPath();c.arc(80,80,73,0,2*pi);c.fill();c.stroke()
  c.font='87px "Apple Color Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='white';c.fillText(badges[key],80,85)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  badgeMaterials.set(key,new T.MeshBasicMaterial({map,transparent:true,alphaTest:.1}))
 }
 return new T.Mesh(new T.PlaneGeometry(1.57,1.57),badgeMaterials.get(key))
}
export function makeStock(Batch,carriage,teddy){
 return function make(kind,config=initial){
 const group=new T.Group(),b=new Batch(),wheelPairs=[]
 const box=b.box.bind(b),post=b.ring.bind(b),beam=b.beam.bind(b)
 const engine=Object.hasOwn(engines,kind),tail=kind==='tail'
 const length=engine?13.8:tail?10:10.8
 group.userData={length,kind}
 if(kind==='alpine'){
  const cab=carriage(2);cab.rotation.y=pi;cab.scale.z=.774;group.add(cab)
  return group
 }
 function tube(x,y,z,r,d,c,axis='z',end=r,n=24){
  let f=(a,r,q)=>axis==='z'?[x+Math.cos(a)*r,y+Math.sin(a)*r,z+q]:[x+q,y+Math.sin(a)*r,z+Math.cos(a)*r]
  for(let i=0;i<n;i++){
   const a=i*2*pi/n,j=(i+1)*2*pi/n
   const p=f(a,r,-d/2),q=f(j,r,-d/2),u=f(a,end,d/2),v=f(j,end,d/2)
   b.q(p,q,v,u,c);b.tri(p,q,f(0,0,-d/2),c);b.tri(u,v,f(0,0,d/2),c)
  }
 }
 function axle(z,r=.46,paint=iron,spokes=false){
  const cy=r+.15
  for(let k of sides){
   tube(1.12*k,cy,z,r,.27,black,'x')
   tube(1.263*k,cy,z,r*.97,.04,rim,'x')
   tube(1.294*k,cy,z,r*.875,.027,paint,'x')
   tube(1.33*k,cy,z,r*.27,.06,spokes?gold:iron,'x')
  }
  if(spokes){
   const rods=new Batch()
   for(let k of sides){
    for(let i=0;i<10;i++){
     let a=pi*.2*i
     rods.beam([k*1.318,.2*r*Math.sin(a),.2*r*Math.cos(a)],[k*1.318,.86*r*Math.sin(a),.86*r*Math.cos(a)],.071,black,.022)
    }
    rods.box(k*1.365,.46*r,0,.08,.22,.22,ivory)
   }
   const m=rods.mesh();m.position.set(0,cy,z);group.add(m);wheelPairs.push({m,r})
  }
 }
 function pane(k,z,y=2.74,w=1.1,x=1.45){
  box(x*k,y,z,.056,1.23,w+.17,ivory)
  box((x+.043)*k,y,z,.052,1.06,w,glass)
  box((x+.075)*k,y+.23,z,.02,.41,w-.08,0x598da4)
  box((x+.09)*k,y+.05,z,.02,.055,w,iron)
 }
 function rails(z1,z2,y=1.25){
  for(let k of sides){
   for(let z of [z1,z2])box(k*1.4,y+.56,z,.084,1.16,.082,gold)
   box(k*1.4,y+1.12,(z1+z2)/2,.09,.082,Math.abs(z2-z1),gold)
  }
 }
 box(0,.78,0,.37,.32,length+.13,black)
 box(0,1.09,0,2.83,.33,length-.6,iron)
 box(0,1.27,0,2.96,.105,length-.55,engine?red:gold)
 if(!engine)for(let k of sides)for(let i of [1.02,2.35])axle((length/2-i)*k)
 if(kind==='dutch'||kind==='west'||kind==='blue'){
  const west=kind==='west',blue=kind==='blue',paint=west?0xb72f22:blue?0x1264b3:0x006248
  const trim=blue?0xe8ebde:gold
  group.userData.steam=true
  // Boiler, smokebox, cab, running boards and large driving wheels.
  tube(0,2.57,-1.37,1.21,7.75,paint)
  tube(0,2.57,-5.36,1.22,1.37,black)
  for(const z of [-4.69,-2.95,-.67,1.68])tube(0,2.57,z,1.249,.104,trim)
  tube(0,2.57,-6.09,1.06,.15,trim);tube(0,2.57,-6.2,.95,.15,black)
  tube(0,2.57,-6.31,.39,.13,iron);tube(0,2.57,-6.4,.155,.08,gold)
  for(let k of sides){
   box(k*1.23,2.74,-1.7,.072,.072,7.56,trim)
   box(k*1.29,1.55,-1.7,.37,.14,8.62,black)
   box(k*1.43,1.6,-1.7,.08,.086,8.57,trim)
  }
  box(0,2.67,4.05,2.88,2.83,3.7,paint)
  box(0,4.13,4.05,3.25,.24,4.18,black)
  box(0,4.014,4.05,3.17,.082,4.1,trim)
  for(let k of sides){
   pane(k,3.27,3.21,1.11);pane(k,4.87,3.21,1.11)
   box(1.46*k,1.62,4.06,.07,.08,3.6,trim)
   box(1.46*k,2.06,4.06,.06,.53,1.44,black)
   box(1.5*k,2.06,4.06,.04,.27,1.15,trim)
  }
  for(let z of [-1.6,.85]){
   post(0,3.64,z,.47,.67,.47,west?gold:paint,18,.87)
   post(0,4.29,z,.43,.18,.43,trim,18,.45)
  }
  post(0,3.5,-5.29,.47,1.37,.47,black,20,.86)
  post(0,4.43,-5.29,.42,.57,.42,west?0x363531:black,18,west?2:1.24)
  post(0,4.94,-5.29,west?.85:.52,.14,west?.85:.52,trim,20,1)
  box(0,1.15,-6.34,3.09,.41,.55,red)
  for(let k of sides)tube(.89*k,1.26,-6.63,.24,.28,black)
  if(west){
   box(0,3.94,-5.99,.86,.89,.75,0x90211b)
   tube(0,3.94,-6.41,.398,.17,gold);tube(0,3.94,-6.51,.32,.065,0xfff6b0)
   for(let j=-6;j<=6;j++)beam([j*.21,1.15,-6.31],[j*.25,.37,-7.05+Math.abs(j)*.09],.087,red)
  }else if(blue){
   tube(0,2.67,-5.16,1.42,1.93,0x134574,'z',1.45)
   tube(0,2.67,-6.31,.86,.81,paint,'z',1.42)
   box(0,3.74,-.5,2.05,.91,8.2,paint)
   for(let k of sides){
    box(k*1.35,2.56,-1.34,.22,1.72,9.38,paint)
    box(k*1.49,1.76,-1.34,.04,.155,9.47,ivory)
    box(k*1.49,2.86,-1.61,.04,.12,6.64,red)
   }
   box(0,1.52,-6.05,2.89,.63,1.33,red)
  }else{
   tube(0,3.65,-6.21,.29,.38,gold);tube(0,3.65,-6.43,.22,.07,0xfffec1)
  }
  for(let z of [-5.29,-3.96,4.83])axle(z,.53,paint)
  const drivers=west?[-1.74,.47]:blue?[-2.19,-.13,1.93]:[-1.44,1.11]
  const radius=west?1.05:blue?.992:1.21
  for(let z of drivers)axle(z,radius,blue?red:west?red:0x006348,true)
  axle(3.4,.54,paint)
  let link=new Batch()
  for(let k of sides)link.box(k*1.46,radius+.15,(drivers.at(-1)+drivers[0])/2,.13,.15,drivers.at(-1)-drivers[0]+.3,rim)
  const rods=link.mesh();group.add(rods)
  group.userData.turn=s=>{
   for(let {m,r} of wheelPairs)m.rotation.x=-s/r
   const a=-s/radius
   rods.position.set(0,.46*radius*Math.cos(a),.46*radius*Math.sin(a))
  }
 }else if(kind==='diesel'){
  for(let k of sides)for(let j of [2.86,4.2,5.54])axle(j*k,.56)
  box(0,2.44,1.41,2.32,2.37,9.14,0xffb318)
  box(0,3.68,1.41,2.47,.19,9.23,iron)
  box(0,2.85,-3.43,2.91,3.17,2.87,0xffb318)
  box(0,4.42,-3.43,3.17,.23,3.32,iron)
  box(0,2.15,-5.54,2.39,1.85,1.71,0xffb318)
  box(0,1.61,0,2.46,.26,12.82,0xc63720)
  box(0,1.06,-6.4,3.13,.53,.36,red)
  for(let k of sides){
   pane(k,-3.46,3.57,1.89)
   box(k*.7,3.67,-4.89,1.24,1.01,.08,glass)
   tube(k*.66,2.48,-6.45,.24,.17,ivory)
   for(let j=0;j<15;j++)box(1.18*k,2.84,-1.21+j*.465,.082,1.05,.26,iron)
  }
  rails(-1.78,5.89)
 }else if(tail){
  const paint=paints[config.paint]
  box(0,2.54,0,2.92,2.54,7.7,paint)
  box(0,3.91,0,3.19,.24,8.26,iron)
  box(0,4.53,-.56,2.74,1.19,2.92,paint)
  box(0,5.17,-.56,3.04,.16,3.29,black)
  for(let k of sides){
   for(let z of [-2.41,2.41])pane(k,z,2.85,1.32,1.47)
   box(k*1.47,1.59,0,.055,.15,7.73,ivory)
   box(k*1.384,4.58,-.56,.055,.71,2.42,glass)
   box(k*1.43,4.56,-.56,.06,.84,.12,ivory)
   box(0,4.58,-.56+k*1.47,2.41,.71,.066,glass)
   box(0,2.56,3.87*k,1.86,2.48,.077,paint)
   box(k*1.15,2.81,3.89,.41,.93,.088,glass)
   tube(k*1.16,1.98,3.96,.205,.2,black)
   tube(k*1.16,1.98,4.08,.151,.06,0xff543b)
   rails(k*3.83,k*4.59)
   const side=emblem(config.badge);side.position.set(k*1.492,2.66,.07);side.rotation.y=k*pi/2;group.add(side)
  }
  const badge=emblem(config.badge);badge.position.set(0,2.67,3.93);group.add(badge)
  box(0,1.06,4.66,2.94,.2,.14,red)
 }else if(kind==='coach'){
  box(0,2.48,0,2.87,2.5,10,0x007784)
  box(0,2.95,0,2.92,1.47,10,ivory)
  for(const k of sides){
   for(let j=-3;j<=3;j++)pane(k,j*1.34,2.94,.98,1.46)
   box(k*1.46,1.92,0,.05,.095,10,gold)
  }
  box(0,3.78,0,3.13,.22,10.32,iron)
  box(0,3.945,0,2.69,.16,10.24,iron)
 }else if(kind==='tanker'){
  tube(0,2.58,0,1.29,9.57,0xddeaf3)
  for(let z of [-4.76,4.76])tube(0,2.58,z,1.07,.48,0x87a0b4)
  for(let z of [-3.44,-.34,.34,3.44])tube(0,2.58,z,1.324,.24,0x1f80c9)
  post(0,3.8,0,.58,.56,.58,iron,18,1);post(0,4.33,0,.69,.12,.69,0x1f80c9,18,1)
 }else if(kind==='freight'){
  box(0,2.66,0,2.97,2.82,10,0xc85623)
  box(0,4.15,0,3.12,.19,10.21,iron)
  for(let k of sides){
   for(let j=-6;j<=6;j++)box(k*1.5,2.7,j*.784,.13,2.73,.12,0xf87f2d)
   box(k*1.58,2.67,0,.11,2.64,3.23,0x993710)
   for(const i of sides)beam([k*1.67,1.42,-1.57*i],[k*1.67,3.93,1.57*i],.104,ivory)
  }
 }else if(kind==='timber'){
  for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
   let x=(i-1+j*.5)*.916,h=1.77+j*.79
   tube(x,h,0,.46,9.88,0x914320);tube(x,h,0,.385,9.93,0xffbc64)
   tube(x,h,0,.215,9.97,0xef9b4b)
  }
  for(const k of sides)for(let z of [-3.7,0,3.7])box(k*1.44,2.43,z,.173,2.56,.25,0xfe8116)
 }else{
  for(const k of sides)box(1.44*k,1.68,0,.135,.82,10,kind==='bears'?0xf49b22:0x0088ba)
  for(let z of [-3.16,0,3.16]){
   if(kind==='bears'){
    const m=teddy().root;m.scale.setScalar(1.18);m.rotation.y=-1.28
    m.position.set(0,1.31,z);group.add(m)
   }else{
    post(0,1.46,z,1.21,1.07,1.45,0xffcd12,16,.74)
    tube(0,3.06,z-.53,.8,1.35,0xffd216,'x')
    tube(0,3.24,z-.79,.131,1.395,black,'x')
    box(0,2.94,z-1.37,.88,.25,.62,0xf9650a)
    tube(0,2.06,z+.19,.55,2.61,0xffa719,'x')
   }
  }
 }
 group.add(b.mesh())
 return group
 }
}

