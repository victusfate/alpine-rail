import {toyShow,bigPoop} from './toys'
import {readRoute} from './levels'
import {makeStock} from './stock'
import * as T from 'three'
const {sin,cos,PI,abs,min,max,pow,sqrt}=Math, tau=2*PI
let seed=4
const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
const pick=a=>a[Math.floor(rand()*a.length)]
let route=readRoute(),theme=route.id
export let stops=route.stops
function X(s){
 const [a,b,c,d]=route.bend
 return -a*cos(s/b)+c*sin(s/d)
}
const advance=(s,d)=>s+d*cos(yaw(s+d*.5))
const yaw=s=>-Math.atan((X(s+1)-X(s-1))/2)
const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
const base=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const color=new T.Color()
class Batch{
 constructor(){this.p=[];this.c=[]}
 tri(a,b,c,t,k=1){
 this.p.push(...a,...b,...c)
 color.set(t).multiplyScalar(k)
 for(let i=0;i<3;i++)this.c.push(color.r,color.g,color.b)
 }
 q(a,b,c,d,t,k){this.tri(a,b,c,t,k);this.tri(a,c,d,t,k)}
 box(x,y,z,w,h,d,t,angle=0){
 let v=[]
 for(let i=0;i<8;i++){
 let a=(i&1?.5:-.5)*w,b=(i&2?.5:-.5)*d
 v.push([x+a*cos(angle)+b*sin(angle),y+(i&4?.5:-.5)*h,z+b*cos(angle)-a*sin(angle)])
 }
 for(let [a,b,c,d] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[1,5,7,3],[3,7,6,2],[2,6,4,0]])this.q(v[a],v[b],v[c],v[d],t)
 }
 beam(a,b,w,t,h=w){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize()
 const u=new T.Vector3().crossVectors(v,abs(v.y)>.99?new T.Vector3(0,0,1):new T.Vector3(0,1,0)).normalize().multiplyScalar(w/2)
 const r=v.clone().cross(u).normalize().multiplyScalar(h/2)
 let pts=[]
 for(let p of [A,B])for(let [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]])pts.push(p.clone().addScaledVector(u,i).addScaledVector(r,j).toArray())
 for(let i=0;i<4;i++){let j=(i+1)%4;this.q(pts[i],pts[j],pts[j+4],pts[i+4],t)}
 this.q(...pts.slice(0,4),t);this.q(...pts.slice(4),t)
 }
 ring(x,y,z,r,h,d,t,n=7,top=0,shift=0,noise=0){
 let a=[],b=[]
 for(let i=0;i<n;i++){let u=cos(tau*i/n),v=sin(tau*i/n),f=1+noise*(rand()-.5)
 a.push([x+r*u*f,y,z+d*v*f]);b.push([x+shift+r*u*top,y+h*(1+noise*(rand()-.5)),z+d*v*top])}
 for(let i=0;i<n;i++){let j=(i+1)%n;this.tri(a[i],a[j],b[i],t);if(top){this.tri(b[i],b[j],a[j],t);this.tri(b[i],b[j],[x+shift,y+h,z],t)}
 this.tri(a[j],a[i],[x,y,z],t)}
 }
 mesh(material=mat){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
 g.computeVertexNormals()
 let m=new T.Mesh(g,material);m.castShadow=m.receiveShadow=material===mat;return m
 }
}
const navy=0x17263a,red=0xe92425,white=0xfff9ed,steel=0x536478
function carriage(car){
 let b=new Batch(),cab=car!==1
 let box=b.box.bind(b),beam=b.beam.bind(b)
 // Car body with chamfered roof shoulders and raked cab glass
 let outline=[[-1.29,.78],[-1.51,1.15],[-1.51,3.72],[-1.3,4.04],[1.3,4.04],[1.51,3.72],[1.51,1.15],[1.29,.78]]
 let sections=[[-8.25,1], [cab?6.45:8.25,1]]
 if(cab)sections.push([7.82,.95],[8.45,.81])
 let edges=sections.map(([z,w],i)=>outline.map(([x,y])=>[x*w,y,z-(i>=2?max(0,y-1.85)*.37:0)]))
 for(let j=1;j<edges.length;j++)for(let i=0;i<8;i++)b.q(edges[j-1][i],edges[j-1][(i+1)%8],edges[j][(i+1)%8],edges[j][i],i===3?0x727e88:red)
 let end=edges.at(-1)
 for(let i=1;i<7;i++)b.tri(end[0],end[i],end[i+1],red)
 box(0,1,0,2.76,.48,16,0x303a47);box(0,.64,0,2.28,.53,9,navy)
 for(let j of [-5.7,5.7]){
 box(0,.61,j,2.71,.45,3.03,0x222a36)
 for(let k of [-1,1])for(let i of [-1,1])box(1.04*i,.46,j+k,.28,.75,.85,0x14202c)
 }
 for(let i of [-1,1]){
 box(1.52*i,1.91,-.72,.026,.18,15,white)
 box(1.52*i,2.89,-.72,.032,1.62,15,navy)
 for(let j=0;j<9;j++){
 let z=-7.2+1.57*j
 if(j===1||j===7){
 box(1.55*i,2.4,z,.07,2.56,1.46,0xfff4db)
 for(let k of [-1,1])box(1.59*i,2.8,z+.32*k,.02,1.18,.51,0x253f54)
 box(1.59*i,2.4,z,.025,2.56,.04,navy)
 box(1.57*i,1.1,z,.14,.12,1.53,steel)
 }else{
 box(1.545*i,2.9,z,.028,1.27,1.39,0x42617a)
 box(1.565*i,3.18,z,.02,.65,1.39,0x597e95)
 box(1.57*i,2.43,z,.018,.28,1.39,0x304863)
 }}
 box(1.526*i,1.29,0,.02,.06,16,0xff8160)
 box(1.23*i,4.058,0,.11,.1,15.8,0xc4cdd0)
 if(cab)b.q([1.52*i,2.2,6.1],[1.52*i,3.66,6.1],[1.44*i,3.66,7.16],[1.44*i,2.2,7.73],0x1b3448)
 }
 if(cab){
 let face=(x,y)=>[x,y,8.48-(y-1.85)*.37]
 function panel(w,w2,y,Y,c,o=0){
 let p=[face(-w,y),face(w,y),face(w2,Y),face(-w2,Y)];p.forEach(a=>a[2]+=o);b.q(...p,c)}
 panel(1.24,1.14,2.12,3.83,navy)
 panel(1.12,1,2.28,3.46,0x29475c,.015)
 panel(1.055,1,2.94,3.46,0x44647a,.024)
 for(let i of [-1,1]){
 beam(face(.65*i,2.24),face(.15*i,2.69),.06,navy)
 box(.93*i,1.63,8.46,.54,.35,.069,navy)
 box(.93*i,1.65,8.51,.38,.16,.05,car===0?0xff6b4d:0xffedab)
 box(1.48*i,2.75,7.91,.13,.49,.2,navy)
 beam([1.5*i,3,7.89],[1.24*i,3.24,7.7],.06,steel)
 }
 box(0,1.69,8.49,.17,.6,.03,white);box(0,1.69,8.5,.58,.17,.03,white)
 box(0,1.06,8.41,2.48,.36,.2,navy);box(0,.81,8.66,.63,.46,.46,0x334052);box(0,.82,8.93,.42,.28,.11,0x151f29)
 for(let i=-5;i<=5;i++)box(i*.109,3.63,7.88,.077,.115,.05,0xffbb3f)
 }
 box(0,4.13,-3.9,2.14,.22,4,0x9caab1)
 for(let i=-6;i<=6;i++)box(0,4.254,-3.9+i*.202,1.84,.034,.089,0x485966)
 for(let i of [-1,1])box(i*.85,4.1,1.64,.05,.08,6.8,0xbac6cb)
 if(car===1){
 for(let i of [-1,1]){
 beam([i*.65,4.19,-1],[i*.56,5,1.3],.1,navy)
 beam([i*.56,5,1.3],[i*.48,5.84,-.51],.087,red)}
 box(0,5.83,-.51,2.16,.098,.25,navy)
 }
 box(0,2.4,-8.46,2.67,2.98,.6,0x222d39)
 return b.mesh()
}
function cactus(b,x,y,z,h){
 const c=pick([0x258656,0x167760,0x3b934b])
 let w=h*.081
 b.ring(x,y,z,w,h,w,c,8,.86)
 b.ring(x,y+h,z,w*.86,w*.7,w*.86,c,8,.43)
 for(let i of [-1,1]){
  const f=y+h*(i<0?.39:.61),u=x+i*w*2.8
  b.beam([x,f,z],[u,f+w*.45,z],w*1.23,c)
  b.ring(u,f,z,w*.66,h*.28,w*.66,c,7,.91)
  if(i>0)b.ring(u,f+h*.28,z,w*.63,w*.62,w*.63,0xff4473,6,.54)
 }
}
function palm(b,x,y,z,h){
 let lean=h*(rand()-.5)*.35,w=h*.035
 b.beam([x,y,z],[x+lean,y+h,z],w*1.48,0x985531)
 x+=lean;y+=h
 for(let i=0;i<9;i++){
  let a=i*tau/9,r=h*(.38+rand()*.19),c=pick([0x289e56,0x39aa43,0x4cbb54,0x12875a])
  function p(k,d,v){return [x+r*(k*cos(a)-d*sin(a)),y+r*v,z+r*(k*sin(a)+d*cos(a))]}
  const tip=p(1,0,i%2?-.17:-.41),mid=p(.48,0,.24),start=p(0,0,0)
  for(const k of [-1,1]){
   let edge=p(.44,k*.175,.105)
   b.tri(start,edge,mid,c)
   b.tri(tip,edge,mid,c)
  }
 }
 for(const i of [-1,1])b.ring(x+i*w,y-w*2,z+w,w*1.15,w*1.9,w*1.12,0x673725,7,.65)
}
function mesa(b,x,z,h,r){
 for(const [e,w,c] of [[0,1.37,0xa84d36],[.24,.97,0xdb6332],[.38,.92,0xac4435],[.79,.77,0xf69a4b],[.87,.74,0xb95137],[.98,.729,0xffb35a]]){
  b.ring(x,-10+h*e,z,r*w,h*(e===0?.26:e===.38?.43:e===.98?.04:.156),r*w*.76,c,7,e===0?.68:e===.38?.85:.97)
 }
}
function snowman(b,x,y,z){
 const ice=0xfaffff,coal=0x162941
 for(let [base,r,h] of [[0,1.05,1.6],[1.46,.73,1.25],[2.56,.687,1.14]]){
  b.ring(x,y+base,z,r*.69,h*.42,r*.69,ice,12,1.45)
  b.ring(x,y+base+h*.42,z,r,h*.58,r,ice,12,.67)
 }
 b.ring(x,y+2.47,z,.736,.29,.73,red,12,1)
 b.box(x-.39,y+2.1,z+.68,.34,1,.18,red)
 b.ring(x,y+3.67,z,.94,.15,.94,coal,12,1)
 b.ring(x,y+3.8,z,.57,.76,.57,coal,12,1)
 b.ring(x,y+3.84,z,.588,.2,.588,red,12,1)
 for(const k of [-1,1]){
  b.box(x+k*.25,y+3.24,z+.62,.15,.18,.16,coal)
  b.beam([x,y+1.78,z],[x+k*1.68,y+2.86,z],.1,0x87413d)
 }
 b.beam([x,y+3.05,z+.59],[x-.16,y+3.08,z+1.18],.18,0xff7926)
}
function pirate(b,x,z){
 b.ring(x,-9.65,z,10,3.8,4.15,0x793e25,10,1.32)
 b.ring(x,-6.07,z,13.16,.6,5.49,goldColor,10,1)
 b.box(x-8,-4.6,z,5,2.84,5.36,0x8d4434)
 for(let i of [-1,1]){
  let p=x+i*5.3,h=i>0?10:15
  b.box(p,h/2-3.5,z,.52,h+8,.51,0x74351b)
  b.box(p,h,z,10,.38,.45,0x66321a)
  for(let j=-2;j<=2;j++){
   let u=p+j*1.73
   b.q([u-.87,h,z+.2],[u+.87,h,z+.2],[u+1.1,h-6,z+2.5],[u-1.1,h-6,z+2.5],j%2?red:white)
   b.q([u-1.1,h-6,z+2.5],[u+1.1,h-6,z+2.5],[u+.87,-3,z+.5],[u-.87,-3,z+.5],j%2?red:white)
  }
  if(i<0){
   b.box(p-3.9,h+2.83,z,7.6,4,.14,navy)
   for(let k of [-1,1])b.beam([p-5.8,h+2.8+k*1.22,z+.16],[p-2,h+2.8-k*1.22,z+.16],.38,white)
  }
 }
}
const goldColor=0xffc03d
function beacon(b,x,y,z){
 b.ring(x,y,z,2.35,10,2.35,0xd2e1f0,10,.29)
 b.ring(x,y+9,z,1.6,1.42,1.6,0x5136ad,12,1)
 b.ring(x,y+10.42,z,1.56,2.74,1.56,0x49faff,12,1)
 b.ring(x,y+13.16,z,2.14,2.1,2.14,0xe84e9f,10,.1)
 for(let k of [-1,1])b.tri([x,y,z],[x+4*k,y,z],[x,y+7,z],0xa147bb)
}
function landmark(b,fx,start){
 const a=start+19,p=X(a),x=p+7.1,z=-a,y=ground(a,7.1)
 if(theme==='canyon'){
  mesa(b,p-68,z-71,42,19)
  mesa(b,p+62,z-24,53,19)
  if(!station(a))cactus(b,x,y,z,6.5)
  cactus(b,p-7,ground(a,-7),z,4.41)
 }else if(theme==='frost'){
  if(!station(a))snowman(b,x,y,z)
  snowman(b,p-5.8,ground(a,-5.8),z+5)
  for(let i=0;i<8;i++)b.ring(p-48+rand()*19,-9.7,z-27+rand()*15,4,3+rand()*12,4,0xafe3ff,6,.18)
 }else if(theme==='island'){
  palm(b,p-7,ground(a,-7),z-9,10.5)
  if(!station(a))palm(b,x,y,z,10)
  if(start%240===0)pirate(b,p-44,z-53)
  else{
   b.ring(p-60,-10,z-36,14,3.2,14,0xffd177,14,.67)
   palm(b,p-59,-6.99,z-36,13)
  }
 }else if(theme==='orbit'){
  if(!station(a))beacon(b,x+3,ground(a,10),z)
  for(let i=0;i<6;i++){
   let h=3+rand()*8
   b.ring(p-10-rand()*7,-6,z-i*2,1.6,h,1.6,i%2?0x55eaff:0xf466d9,5,.18)
  }
  for(let i=0;i<20;i++){
   let s=start+4*i
   for(let k of [-1,1])fx.beam([X(s)+2*k,.02,-s],[X(s+4)+2*k,.02,-s-4],.113,k>0?0x8cffff:0xff75ef)
  }
 }
}
function atmosphere(){
 const group=new T.Group(),night=theme==='orbit'
 if(theme==='frost'||night){
  const n=night?3600:1300,coords=new Float32Array(n*3)
  for(let i=0;i<n;i++){
   if(night){
    let u=rand()*tau,v=rand()*.8
    coords.set([sin(u)*620,v*710,-cos(u)*620],3*i)
   }else coords.set([rand()*68-34,rand()*45-12,rand()*86-64],3*i)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(coords,3))
  const points=new T.Points(geo,new T.PointsMaterial({size:night?2:.094,color:0xffffff,fog:false,transparent:true,opacity:.85}))
  group.add(points)
  if(!night)group.userData.tick=(t,s)=>{
   for(let i=0;i<n;i++){
    coords[3*i+1]=((i*7.721-t*2.74)%45+45)%45-12
    coords[3*i+2]=((i*1.179+s*.91)%86+86)%86-64
   }
   geo.attributes.position.needsUpdate=true
  }
 }
 if(night){
  for(const [angle,dist,r,c] of [[-.065,360,36,0xff966f],[.49,430,51,0xff82bc],[1.42,540,30,0x67e9fd],[-1.48,370,36,0x57b9ff],[2.75,450,63,0xe696ff]]){
   const planet=new T.Group()
   planet.position.set(sin(angle)*dist,dist*.13,-cos(angle)*dist)
   planet.rotation.z=.31
   const globe=new T.Mesh(new T.SphereGeometry(r,32,20),new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.27}))
   planet.add(globe)
   for(const [a,b,col] of [[1.25,1.78,0xffda82],[1.86,2,0xff9e8f]]){
    const ring=new T.Mesh(new T.RingGeometry(a*r,b*r,60),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}))
    ring.rotation.x=1.38;planet.add(ring)
   }
   group.add(planet)
  }
 }else if(theme==='canyon'){
  const sun=new T.Mesh(new T.SphereGeometry(58,24,16),new T.MeshBasicMaterial({color:0xffed90,fog:false}))
  sun.position.set(-85,124,-762);group.add(sun)
 }
 return group
}

function pine(b,x,y,z,h,simple=false){
 if(theme==='canyon'){if(rand()<.7)cactus(b,x,y,z,.51*h);return}
 if(theme==='island'){if(!simple)palm(b,x,y,z,.85*h);else b.ring(x,y,z,.24*h,.63*h,.31*h,0x319758,6,.5);return}
 if(theme==='orbit'){
  let c=pick([0x8060ee,0x41bbef,0xf66cdc,0x45458c])
  b.ring(x,y,z,.163*h,h*.57,h*.164,c,6,.69)
  b.ring(x,y+.57*h,z,.113*h,.23*h,.113*h,0x91eeff,6,.01)
  return
 }
 if(theme==='frost'&&!simple){
  b.box(x,y+h*.21,z,h*.056,h*.49,h*.056,0x4d4e69)
  for(let j=0;j<3;j++){
   let r=h*(.24-.047*j)
   b.ring(x,y+h*(.12+.207*j),z,r,h*.47,r,0x245b68,8)
   b.ring(x,y+h*(.19+.207*j),z,r*.985,h*.423,r*.985,0xf6faff,8)
  }
  return
 }
 let c=pick([0x195648,0x21664a,0x267651,0x1d6050,0x407d46])
 if(!simple)b.box(x,y+h*.23,z,h*.055,h*.57,h*.056,0x553c30)
 let r=h*(.16+rand()*.093)
 if(simple)b.ring(x,y-.5,z,r,h,r,c,5)
 else for(let i=0;i<3;i++)b.ring(x,y+h*(.12+i*.21),z,r*(1-i*.2),h*(.55-i*.046),r*(1-i*.2),c,7,0,0,.19)
}
function house(b,x,y,z,w,tower=false){
 if(theme==='orbit'){beacon(b,x,y,z);return}
 if(theme==='canyon'){
  b.box(x,y+w*.36,z,w,w*.87,w*.84,0xe9a367)
  b.box(x,y+w*.81,z,w*1.12,.47,w*.94,0x88472a)
  for(let j of [-.3,.3])b.box(x+w*j,y+w*.51,z+w*.426,w*.18,w*.24,.17,navy)
  return
 }
 let d=w*.84,h=w*(tower?2.5:.72),roof=pick([0xac4430,0x773630,0x954635,0x67423b])
 b.box(x,y+h/2-.6,z,w,h+1.2,d,pick([0xffedc8,0xfbf4e3,0xf2bb83]))
 if(theme==="frost")roof=0xe8f5ff
 if(tower){b.ring(x,y+h,z,w*.84,w*2,w*.84,0x435764,4);b.box(x,y+h*3,z,.18,2,.18,0xffcd53)}
 else for(let i of [-1,1]){
 b.tri([x-w*.5,y+h,z+i*d*.5],[x+w*.5,y+h,z+i*d*.5],[x,y+h+w*.32,z+i*d*.5],0x864a2c)
 b.q([x,y+h+w*.33,z-d*.61],[x,y+h+w*.33,z+d*.61],[x+w*.61*i,y+h-.06*w,z+d*.61],[x+w*.61*i,y+h-.06*w,z-d*.61],roof)
 b.box(x+w*.28,y+h+w*.2,z+.14*w,.76,w*.43,.82,0xdbbca4)
 }
 for(let i of [-1,1])for(let j of [-.3,0,.3]) {
 b.box(x+w*j,y+h*.68,z+i*d*.5,w*.135,w*.18,.07,navy)
 b.box(x+i*w*.5,y+h*.68,z+d*j,.07,w*.18,w*.13,navy)
 }
}
function panorama(){
 let b=new Batch(),cloud=new Batch()
 // irregular mountain ranges with broken snow lines
 for(let k=0;k<3;k++){
 let n=158,rows=13,r=1120-k*245,prev=[]
 for(let j=0;j<=rows;j++){
 let row=[]
 for(let i=0;i<n;i++){
 let a=i*tau/n,p=j/rows,u=a+sin(a*14+k)*.012*p+(rand()-.5)*.014
 let peak=sin(a*8+1+k*1.5)*.27+sin(a*17+k*13)*.21+sin(a*34-2*k)*.094+rand()*.073
 let height=[232,140,75][k]*route.peak*(1+peak)
 let len=r*(.68+p*.38+.028*sin(a*45)+.048*rand())
 let y=-42+(height+42)*p+(rand()-.5)*23
 row.push([sin(u)*len,y,-cos(u)*len])
 }
 if(j)for(let i=0;i<n;i++){
 let m=(i+1)%n
 for(let [a,b1,c] of [[prev[i],row[i],row[m]],[prev[i],prev[m],row[m]]]){
 let h=(a[1]+b1[1]+c[1])/3, snow=h>152+rand()*55&&k===0||h>182+rand()*36&&k===1
 let t=snow?0xf5fbff:k===0?0x8196b2:k===1?h>99?0x6884a0:0x48748a:h>60?0x347165:0x498761
 if(theme!=='ride')t=theme==='frost'&&h>51+rand()*48?0xfff8ff:route.ridges[k]
 b.tri(a,b1,c,t,.84+rand()*.18)
 }}
 prev=row
 }}
 for(let i=0;i<26&&theme!=='orbit';i++){
 let a=tau*i/26,x=cos(a)*1340,z=sin(a)*1340,y=295+rand()*270
 for(let j=0;j<8;j++)cloud.ring(x+rand()*250,y,z+rand()*110,72+rand()*80,24+rand()*68,100,0xfffdf7,8,.59,23,.15)
 }
 let group=new T.Group()
 let m=b.mesh();m.castShadow=m.receiveShadow=false;group.add(m,cloud.mesh(base))
 return group
}


const station=s=>stops.find(q=>s>q.s-52&&s<q.s+92)
function ground(s,x){
 if(x>7){
 let start=Math.floor(s/4)*4
 if(start!==s)return T.MathUtils.lerp(ground(start,x),ground(start+4,x),(s-start)/4)
 }

 let v=abs(x)
 if(x<0)return -.45-max(0,v-5)*(.48+.17*cos(s*.031)) + (v>5&&v<40&&s>325&&s<510?min(8,(v-5)*.41)*min(1,(s-325)/30,(510-s)/30):0)
 let f=max(0,min(1,...stops.map(q=>(abs(s-q.s-20)-73)/26)))
 return -.45+max(0,v-6)*route.slope*(.43+.13*sin(s*.043)+.085*sin(s*.091+x*.25))*f
}
function segment(start){
 seed=43211+start
 let b=new Batch(),far=new Batch(),fx=new Batch(),end=start+80
 const pos=(s,x,y)=>[X(s)+x,y,-s],beam=(s,x,y,d,w,t,h=w)=>b.beam(pos(s,x,y),pos(s+d,x,y),w,t,h)
 const xs=[-48,-24,-15,-10,-7,-5,-2.5,2.5,5,7,10,14,19,27,42,65,105,190,360]
 for(let s=start;s<end;s+=4){
 let pt=(s,x)=>pos(s,x,ground(s,x))
 for(let i=1;i<xs.length;i++){
 let a=xs[i-1],c=xs[i],t=abs(a)>18?route.land[1]:route.land[0]
 if(a===-2.5)t=0x8b9167
 if(a>42)t=route.land[2]
 b.q(pt(s,a),pt(s,c),pt(s+4,c),pt(s+4,a),t,.91+rand()*.12)
 }
 for(let i of [-1,1]){
 b.q(pos(s,i*2.7,-.46),pos(s,i*2,-.12),pos(s+4,i*2,-.12),pos(s+4,i*2.7,-.46),0x716e66)
 beam(s,i*.81,.065,4.03,.14,0x4a4241,.18);beam(s,i*.81,.17,4.03,.155,0xb6bdc0,.046)
 }
 b.q(pos(s,-2,-.12),pos(s,2,-.12),pos(s+4,2,-.12),pos(s+4,-2,-.12),0x857e74)
 for(let j=0;j<5;j++)b.box(...pos(s+j*.8,0,-.055),2.83,.143,.29,pick([0x56413b,0x5c4b40,0x463932]),yaw(s))
 for(let j=0;j<22;j++){
 let x=(1.45+rand()*.95)*pick([-1,1]),u=s+j*.18
 b.ring(...pos(u,x,-.15-max(0,abs(x)-2)*.52),.14,.1,.1,pick([0xb0a796,0x5b514b,0x70645a]),4)
 }
 if(station(s)){
 let q=station(s)
 beam(s,4.7,.12,4.2,5.58,0xa5a49b,1.17)
 beam(s,2.25,.735,4.12,.19,0xffd433,.04)
 beam(s,1.98,.735,4.12,.22,white,.044)
 if(abs(s-q.s-15)<41){
 beam(s,4.62,4.88,4.15,5.5,0x335064,.32)
 beam(s,2.03,4.88,4.18,.18,red,.37)
 if(s%8===0)b.box(...pos(s,5.6,2.64),.24,4,.23,steel)
 if(rand()<.7){
 let u=s+rand()*2,x=3.27+rand()*1.7
 b.box(...pos(u,x,1.15),.32,.85,.26,navy);b.box(...pos(u,x,1.84),.47,.66,.3,pick([red,0xffc536,0x4887c0,0x219378]))
 b.ring(...pos(u,x,2.17),.204,.39,.21,0xe9b185,7,.8)
 }}
 if(s%20===0)house(b,X(s)+14,.04,-s,9)
 }
 if(s%40===0){
 let a=s+12
 let pole=pos(a,3.25,-.45)
 b.box(pole[0],3.47,-a,.195,7.95,.23,0x344458)
 b.box(pole[0],.1,-a,.49,1.1,.48,0x989997)
 b.box(...pos(a,1.47,6.11),3.65,.129,.13,steel)
 b.beam(pos(a,3.25,7.32),pos(a,.12,6.1),.093,steel)
 b.box(...pos(a,.03,5.97),.18,.32,.19,navy)
 for(let l=0;l<4;l++){
 let p=a+l*10
 beam(p,0,5.85,10.01,.041,0x282b33)
 b.beam(pos(p,0,6.96-.75*sin(l*PI/4)),pos(p+10,0,6.96-.75*sin((l+1)*PI/4)),.034,0x232b34)
 b.box(...pos(p,0,6.406-.375*sin(l*PI/4)),.027,1.11-.75*sin(l*PI/4),.026,steel)
 }}
 if(s%8===0){
 for(let j=0;j<2;j++)b.box(...pos(s+4*j,-3.84,.13),.15,1.27,.18,0x795239)
 for(let j=0;j<2;j++)for(let k of [0,.43])beam(s+j*4,-3.84,.21+k,4.06,.114,0xb88859,.134)
 }
 for(let j=0;j<(theme==="ride"?17:5);j++){
 let x=pick([-1,1])*(2.8+rand()*7),u=s+4*rand(),y=ground(u,x)
 if(x>0&&station(u))continue
 let p=pos(u,x,y-.09),h=.21+rand()*.51
 for(let k of [-1,1])b.tri([p[0]-.16,p[1],p[2]],[p[0]+.16,p[1],p[2]],[p[0]+.21*k,p[1]+h,p[2]-.16],theme==="ride"?pick([0xa9cb42,0x71a735,0x558a36]):route.land[1])
 if((theme==="ride"||theme==="island")&&rand()<.38)b.ring(p[0],y+h*.68,-u,.087,.102,.096,pick([0xffd10d,white,0xffad04,white,0xf57149]),5,.67)
 }
 }
 for(let j=0;j<route.trees;j++){
 let s=start+rand()*80,x=7+rand()**2*115
 if(station(s)&&x<24||x<10)continue
 if(x<15&&rand()<.64)continue
 let y=ground(s,x)
 if((theme==="ride"||theme==="frost")&&rand()<.24&&x<31)b.ring(...pos(s,x,y-1.9),1+rand()*4,2+rand()*4,2+rand()*4,pick([0x94908b,0x797d79,0x989fa0]),6,.55,1,.48)
 else pine(x>39?far:b,...pos(s,x,y-.62),5+rand()*11,x>39)
 }
 for(let j=0;j<6;j++){
 let s=start+rand()*80,x=-9-rand()*11
 if(theme!=="ride"||abs(s-15)<29||abs(s%270)<60||x>-12)continue
 pine(b,...pos(s,x,ground(s,x)-.9),6+rand()*8)
 }
 // Far shore and villages
 let bank=s=>-170+sin(s*.016)*31+sin(s*.039)*15
 for(let s=start;s<end;s+=8){
 for(let [x,y,h,H] of [[0,21,-11,-6],[21,85,-6,10],[85,185,10,28]]){
 far.q([bank(s)-x,h,-s],[bank(s)-y,H,-s],[bank(s+8)-y,H,-s-8],[bank(s+8)-x,h,-s-8],route.land[3])
 }
 if(rand()<.75)house(far,bank(s)-33,-4,-s,7+rand()*6)
 for(let j=0;j<6;j++){let x=43+rand()*114;pine(far,bank(s)-x,-10+x*.205,-s,6+rand()*13,true)}
 }
 if(start%320===0)house(far,bank(start)-39,-1,-start,6,true)
 for(let j=0;j<166&&theme!=="canyon";j++){
 let x=-rand()*185,u=start+rand()*80
 fx.tri([x,-8.945,-u],[x-1-rand()*11,-8.94,-u],[x-1,-8.945,-u-rand()*.85],theme==="orbit"?0x8b65ea:theme==="frost"?0xe1f6ff:pick([0x82e1ec,0x46b9d5,0x8cdde9,0x3aafd0]))
 }
 if(theme==="ride"){
 let x=-74-rand()*45,z=-start-37
 far.box(x,-8.56,z,5,.94,1.9,white);far.tri([x,-8,z],[x,1,z],[x+4,-8,z],white);far.tri([x-.29,-8,z],[x-.29,-.6,z],[x-2.5,-8,z],red)
 }
 landmark(b,fx,start)
 let group=new T.Group(),fm=far.mesh();fm.castShadow=false;group.add(b.mesh(),fm,fx.mesh(base))
 return group
}
function signal(){
 let b=new Batch()
 b.box(0,1.73,0,.19,4.2,.19,steel);b.box(0,.07,0,.48,1,.46,0x999a93)
 b.box(0,3.77,0,.85,2.11,.46,0x162335)
 for(let j=0;j<3;j++){
 b.box(0,3.39+j*.61,.343,.71,.086,.54,navy)
 b.box(0,3.09+j*.61,.246,.4,.4,.08,0x374153)
 }
 let m=b.mesh()
 const lamp=new T.Mesh(new T.CircleGeometry(.236,18),new T.MeshBasicMaterial({color:0x46ff94}))
 lamp.position.set(0,4.32,.298);m.add(lamp)
 let canvas=document.createElement('canvas');canvas.width=canvas.height=64
 let ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,3,32,32,32)
 gradient.addColorStop(0,'#e1ffbb');gradient.addColorStop(.29,'#44ff8bcc');gradient.addColorStop(1,'#00ff8000')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
 let glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 glow.position.set(0,4.32,.43);glow.scale.setScalar(1.36);m.add(glow)
 return m
}
function bird(){
 let g=new T.Group(),b=new Batch()
 b.ring(0,0,0,.31,.29,.64,white,10,.54)
 b.ring(0,0,0,.31,-.25,.64,white,10,.47)
 b.ring(0,.13,-.44,.268,.39,.27,white,9,.78)
 b.ring(0,.52,-.44,.212,.094,.21,white,9,.38)
 b.box(0,.31,-.8,.208,.14,.38,0xffaa00)
 b.box(0,.44,-.57,.505,.083,.08,navy)
 b.q([-.15,0,.45],[.15,0,.45],[.34,.08,.95],[-.34,.08,.95],white)
 g.add(b.mesh())
 for(let i of [-1,1]){
 let a=new Batch()
 a.q([0,.14,-.27],[.71*i,.29,-.35],[1*i,.25,.09],[0,.09,.38],white)
 a.q([.71*i,.29,-.35],[1.21*i,.15,-.21],[1.32*i,.08,.1],[.84*i,.26,.16],0xd4dbe1)
 a.tri([1.21*i,.15,-.21],[1.81*i,-.11,.17],[1.22*i,.12,.15],navy)
 g.add(a.mesh())
 }
 return g
}


// The same bear also rides in the buildable teddy wagon.
function teddy(){
 const root=new T.Group(),torso=new T.Group(),head=new T.Group()
 root.add(torso);torso.add(head)
 head.position.y=2.12
 const sphere=new T.SphereGeometry(1,22,16),mats={}
 const peach=0xf3a375,green=0x005444,ink=0x241920
 function ball(parent,c,x,y,z,w,h,d){
  mats[c]??=new T.MeshLambertMaterial({color:c})
  const m=new T.Mesh(sphere,mats[c]);m.position.set(x,y,z)
  m.scale.set(w,h,d);m.castShadow=w>.18;m.receiveShadow=true;parent.add(m);return m
 }
 ball(torso,peach,0,1.09,0,.68,.81,.52)
 ball(head,peach,0,0,0,1.02,.93,.89)
 ball(head,0xfff4dc,0,-.26,.77,.56,.42,.33)
 ball(head,ink,0,-.12,1.09,.16,.105,.066)
 ball(head,ink,0,-.23,1.105,.014,.115,.018)
 let limbs=[]
 for(let k of [-1,1]){
  ball(head,peach,k*.78,.59,-.08,.349,.35,.24)
  ball(head,green,k*.79,.62,.076,.251,.25,.111)
  ball(head,ink,k*.37,.12,.821,.083,.124,.062)
  ball(head,white,k*.37-.021,.17,.88,.026,.03,.013)
  const path=new T.CatmullRomCurve3([[0,-.32,1.101],[k*.14,-.4,1.08],[k*.25,-.38,1.051],[k*.306,-.278,1.046]].map(v=>new T.Vector3(...v)))
  head.add(new T.Mesh(new T.TubeGeometry(path,10,.016,5,false),mats[ink]))
  let arm=new T.Group(),leg=new T.Group()
  torso.add(arm);root.add(leg);arm.position.set(k*.53,1.39,0);leg.position.set(k*.36,.72,0)
  ball(arm,peach,0,-.33,0,.249,.505,.248)
  ball(leg,peach,0,-.36,.1,.321,.393,.37)
  ball(leg,green,0,-.407,.359,.241,.245,.129)
  for(let j=0;j<6;j++){
   let x=.139*cos(j*2.4),y=.139*sin(j*2.4)
   ball(head,white,k*.79+x,.62+y,.172,.024,.024,.014)
   ball(leg,white,x,y-.407,.471,.023,.024,.012)
  }
  ball(torso,0x008161,k*.21,1.36,.544,.24,.152,.09).rotation.z=k*.26
  ball(torso,0x007059,k*.095,1.16,.572,.072,.22,.048).rotation.z=k*.31
  limbs.push({arm,leg,k})
 }
 ball(torso,green,0,1.36,.62,.118,.114,.084)
 root.scale.setScalar(1.55)
 function pose(t,power){
  const step=sin(t*6.7)
  root.position.y=.069*abs(step)+power*.29*abs(sin(t*5))
  root.rotation.y=.18*sin(t*1.8)
  head.rotation.z=.086*sin(t*3.35)
  head.rotation.y=.14*cos(t*2)
  torso.rotation.z=.047*step
  for(let {arm,leg,k} of limbs){
   arm.rotation.z=k*(power>.2||k<0?2.13+.49*sin(t*10):.52)
   arm.rotation.x=-.49*step*k
   leg.rotation.x=.5*step*k
  }
 }
 return {root,pose}
}
function suitcase(i){
 let b=new Batch()
 if(i%3===1){
  for(let [y,c] of [[0,0xf6ab46],[.12,0x60b839],[.2,0xe53b29],[.28,0xffdc45],[.39,0xffc06d]])
   b.box(0,y,0,1.26,y===0||y>.3?.19:.1,.98,c)
 }else{
  b.box(0,0,0,1.43,1.02,.63,[0xffba16,0x0165b0,0x0fb08f,0xe64f74][i%4])
  for(let k of [-1,1]){
   b.box(k*.43,0,0,.11,1.054,.66,0x56332d)
   b.box(k*.18,.592,0,.09,.19,.11,navy)
  }
  b.box(0,.693,0,.45,.086,.11,navy)
  b.box(0,.08,.326,.43,.34,.04,white)
  b.box(0,.08,.352,.31,.09,.03,red)
 }
 return b.mesh()
}


const makeCar=makeStock(Batch,carriage,teddy)
export function createWorld(canvas,config=null){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.17,2060)
 const light=new T.DirectionalLight(0xfff0ce,2.26)
 light.castShadow=true;light.shadow.mapSize.set(1024,1024)
 Object.assign(light.shadow.camera,{left:-54,right:54,bottom:-54,top:54,near:2,far:225})
 light.shadow.bias=-.00023;light.shadow.normalBias=.046
 scene.add(light,light.target,new T.HemisphereLight(0xe6f4ff,0xb9c1ce,1.7))
 scene.fog=new T.FogExp2(0xc2e6fa,.00102)
 const sky=new T.Mesh(new T.SphereGeometry(1820,32,26),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 uniforms:{low:{value:new T.Vector3()},high:{value:new T.Vector3()}},
 vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 low;uniform vec3 high;varying vec3 dir;void main(){vec3 d=normalize(dir);float a=pow(clamp(d.y*1.48,0.,1.),.59);gl_FragColor=vec4(mix(low,high,a),1.);}'
 }))
 const lake=new T.Mesh(new T.PlaneGeometry(900,5000),new T.MeshBasicMaterial({color:0x32b1cf}))
 lake.rotation.x=-PI/2;lake.position.set(-250,-9,-1500)
 let hills,weather,cars=[0,1,2].map(carriage),signals=Array.from({length:3},signal)
 scene.add(sky,lake,...cars,...signals)
 const chunks=new Map(),gull=bird()
 let drop=new T.Mesh(new T.SphereGeometry(.17,9,7),new T.MeshBasicMaterial({color:0xffffff}))
 let mess=new T.Group()
 for(let j=0;j<13;j++){
 let r=j===0?.59:rand()*.18+.05,a=j*2.4
 let spot=new T.Mesh(new T.SphereGeometry(1,9,5),new T.MeshBasicMaterial({color:0xffffff}))
 spot.scale.set(r,r*.25,r*1.24);spot.position.set(j===0?0:.75*cos(a),0,j===0?0:1.03*sin(a));mess.add(spot)
 }
 cars[0].add(mess);scene.add(gull,drop)
 let rain=new T.Group()
 for(let i=0;i<10;i++){let part=drop.clone();part.material=drop.material.clone();rain.add(part)}
 cars[0].add(rain)
 const show=toyShow(scene,teddy()),poop=bigPoop(),bags=Array.from({length:9},(_,i)=>suitcase(i))
 const flock=[gull.clone(),gull.clone()],extra=[mess.clone(),mess.clone()],drops=[drop.clone(),drop.clone()]
 scene.add(poop,...bags,...flock,...drops)
 cars[0].add(...extra)
 let size=1
 // Reuse the renderer for transparent, side-on portraits of the actual rolling stock.
 const thumbs=new Map(),studio=new T.Scene()
 studio.add(new T.HemisphereLight(0xffffff,0xb1bed5,2.05))
 const key=new T.DirectionalLight(0xfff8ec,2.1)
 key.position.set(-6,10,-5);studio.add(key)
 const ortho=new T.OrthographicCamera(-7.55,7.55,3.5,-3.5,.1,60)
 ortho.position.set(-25,4.5,-1.4);ortho.lookAt(0,2.62,0)
 function dispose(car){
  car.traverse(obj=>{obj.geometry?.dispose()
   if(obj.material&&obj.material!==mat&&obj.material!==base&&!obj.material.map)obj.material.dispose()
  })
 }
 function changeRoute(next){
  for(const m of chunks.values()){scene.remove(m);dispose(m)}
  chunks.clear()
  for(const m of [hills,weather])if(m){scene.remove(m);dispose(m)}
  route=next;theme=next.id;stops=next.stops
  seed=4
  hills=panorama();weather=atmosphere()
  scene.add(hills,weather)
  light.color.set(route.sun)
  lake.material.color.set(route.lake)
  scene.fog.color.set(route.fog)
  for(const [i,name] of ['low','high'].entries()){
   const c=new T.Color(route.sky[i]).convertLinearToSRGB()
   sky.material.uniforms[name].value.set(c.r,c.g,c.b)
  }
 }
 changeRoute(route)
 function portrait(kind,cfg){
  const id=kind==='tail'?kind+cfg.paint+'-'+cfg.badge:kind
  if(thumbs.has(id))return thumbs.get(id)
  const car=makeCar(kind,cfg);studio.add(car)
  const rt=new T.WebGLRenderTarget(436,202,{samples:4})
  rt.texture.colorSpace=T.SRGBColorSpace
  renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.render(studio,ortho)
  const pixels=new Uint8Array(436*202*4)
  renderer.readRenderTargetPixels(rt,0,0,436,202,pixels)
  renderer.setRenderTarget(null);renderer.setClearColor(0,1)
  const portrait=document.createElement('canvas');portrait.width=436;portrait.height=202
  const ctx=portrait.getContext('2d'),data=ctx.createImageData(436,202)
  for(let y=0;y<202;y++)data.data.set(pixels.subarray(y*1744,(y+1)*1744),(201-y)*1744)
  ctx.putImageData(data,0,0)
  const src=portrait.toDataURL()
  thumbs.set(id,src);studio.remove(car);dispose(car);rt.dispose()
  return src
 }
 let offsets=[0,17.18,34.36],frontDistance=43.3
 function assemble(cfg){
  config=cfg
  cars[0].remove(mess,rain,...extra)
  scene.remove(...cars)
  cars.forEach(dispose)
  cars=cfg?['tail',...cfg.cars.slice().reverse(),cfg.engine].map(k=>makeCar(k,cfg)):[0,1,2].map(carriage)
  offsets=[0]
  for(let i=1;i<cars.length;i++){
   const gap=cfg?(cars[i-1].userData.length+cars[i].userData.length)/2:17.18
   offsets.push(offsets[i-1]+gap)
  }
  frontDistance=offsets.at(-1)+(cfg?7.35:8.94)
  scene.add(...cars);cars[0].add(mess,rain,...extra)
 }
 if(config)assemble(config)
 const cloudGeo=new T.IcosahedronGeometry(1,1)
 const puffs=Array.from({length:9},()=>{
  const puff=new T.Mesh(cloudGeo,new T.MeshBasicMaterial({color:0xfffaf1,transparent:true,depthWrite:false}))
  scene.add(puff);return puff
 })
 const candy=[0xff414d,0xff9e13,0xffe037,0x32d685,0x3db6ff,0xa16afe]
 // The gull wears a clue to its next trick.
 const crown=new Batch(),cap=new Batch(),ribbons=new Batch()
 crown.ring(0,.55,-.44,.235,.16,.235,0xffb508,12,1.17)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  crown.ring(.187*cos(a),.7,-.44+.187*sin(a),.108,.215,.108,0xffcf12,6)
  crown.ring(.25*cos(a),.6,-.44+.25*sin(a),.038,.062,.038,0xff255c,6,1)
  ribbons.box((i-2.5)*.108,.06,1.57,.109,.052,1.78,candy[i])
 }
 cap.ring(0,.48,-.44,.298,.205,.3,0xff78b5,14,.64)
 for(let i=0;i<9;i++){
  const a=i*tau/9
  cap.ring(.27*cos(a),.46,-.44+.27*sin(a),.081,.083,.077,white,6,1)
 }
 const costumes=[ribbons.mesh(base),crown.mesh(),cap.mesh()]
 gull.add(...costumes)
 const sparkGeo=new T.Shape()
 for(let j=0;j<10;j++){
  const a=j*PI/5,r=j%2?.47:1
  sparkGeo[j?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)
 }
 const starShape=new T.ShapeGeometry(sparkGeo)
 const stars=Array.from({length:30},(_,i)=>{
  const star=new T.Mesh(starShape,new T.MeshBasicMaterial({side:T.DoubleSide,color:i%3?0xffda30:white}))
  scene.add(star);return star
 })
 const trails=candy.map(color=>{
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(26*3),3))
  let ind=[]
  for(let i=0;i<24;i+=2)ind.push(i,i+1,i+2,i+2,i+1,i+3)
  geo.setIndex(ind)
  let trail=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color,transparent:true,opacity:.93}))
  trail.frustumCulled=false;scene.add(trail);return trail
 })

 function resize(){
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(min(devicePixelRatio,1.4,sqrt(1480000/(w*h))))
 renderer.setSize(w,h,false);camera.aspect=w/h
 camera.fov=min(79,max(51,64-10*camera.aspect));camera.updateProjectionMatrix()
 size=max(1,min(1.5,1.1/camera.aspect))
 }
 resize();window.addEventListener('resize',resize)
 function draw(s,mode,t,flight,splatted,scared,jump=-1,birdType=0,friend=null,leap=-1){
 let idx=Math.floor((s-80)/80)
 for(let [i,m] of chunks)if(i<idx||i>idx+6){scene.remove(m);m.children.forEach(c=>c.geometry.dispose());chunks.delete(i)}
 for(let i=idx;i<=idx+6;i++)if(!chunks.has(i)){
 let m=segment(i*80);chunks.set(i,m);scene.add(m)
 }

 const bounce=jump<0?0:sin(PI*jump/4.6)
 const air=leap<0?0:4*leap*(1-leap)
 const lift=air*9.4
 let l=s
 cars.forEach((car,j)=>{
 if(j)l=advance(l,offsets[j]-offsets[j-1])
 car.scale.setScalar(1)
 car.userData.turn?.(s)
 const hop=bounce*(1.56+1.12*abs(sin(jump*3.1-j*.55)))
 car.position.set(X(l)-bounce*(3.21-j*.78),hop+lift,-l)
 car.rotation.set(.09*bounce*cos(jump*3+j)+air*(1-2*leap)*.32,yaw(l)+(!config&&j===2?PI:0),bounce*(.3+.19*sin(jump*5+j)))
 })
 signals.forEach((m,i)=>{
 let a=Math.floor((s+80)/180)*180+19+i*180
 m.position.set(X(a)-3.08,0,-a);m.rotation.y=yaw(a);m.visible=a>s+1
 })
 light.target.position.set(X(s+20),0,-s-20)
 light.position.copy(light.target.position).add(new T.Vector3(-57,77,42))
 let x=mode===0?-5.2:mode===1?0:-12,dist=mode===0?21.3*size:mode===1?-43.03:24*size,h=mode===0?6.93*size:mode===1?3.34:15*size
 camera.position.set(x-bounce*3,h+bounce*3,dist+bounce*4).applyAxisAngle(new T.Vector3(0,1,0),yaw(s)).add(new T.Vector3(X(s),0,-s))
 const front=advance(l,frontDistance-offsets.at(-1))
 if(mode===1)camera.position.set(X(front),h,-front)
 if(mode===3){
  camera.position.set(-9.5*size,4.3*size,-12*size).applyAxisAngle(new T.Vector3(0,1,0),yaw(l)).add(cars.at(-1).position)
  camera.lookAt(X(l),2.65,-l-1)
 }
 if(air>0){
  camera.position.set(-5.2-air*23*size,6.93*size+lift*1.29,21.3*size-air*8).applyAxisAngle(new T.Vector3(0,1,0),yaw(s)).add(new T.Vector3(X(s),0,-s))
  let focus=advance(s,air*6)
  camera.lookAt(X(focus),lift+2.15,-focus)
 }
 camera.rotation.order='YXZ'
 if(mode!==3&&!air){
 camera.rotation.y=mode===1?yaw(front+4):yaw(s)-(mode===0?.215:.346)
 camera.rotation.x=mode===1?-.072:mode===0?-.149:-.382
 }
 hills.position.set(camera.position.x,0,camera.position.z);sky.position.copy(camera.position)
 weather.position.copy(camera.position);weather.userData.tick?.(t,s)
 const wash=birdType===5&&flight>3.16?sin(PI*(flight-3.16)/2.84):0
 show.draw(friend,t,cars[0],cars,wash)
 costumes.forEach((piece,i)=>piece.visible=flight>=0&&birdType===i+3)
 gull.visible=flight>=0&&flight<6
 drop.visible=flight>2.36&&flight<3.16&&!scared
 let a=flight-2.36,evade=scared?max(0,flight-scared):0
 let point=config?new T.Vector3(0,4.08,2.72):new T.Vector3(0,4.096,3.97)
 gull.position.copy(point).add(new T.Vector3(a*4,3+.57*a*a+evade*5,a*-1.8))
 if(mode===1)gull.position.z-=frontDistance+11
 if(birdType===3)gull.position.y+=.91*sin(a*4)
 if(birdType===4)gull.position.y+=1.1
 if(birdType===5)gull.position.x+=1.75*sin(a*3)
 gull.rotation.y=-1.1;gull.rotation.z=sin(t*2)*.16
 gull.children[1].rotation.z=sin(t*11)*.42;gull.children[2].rotation.z=-sin(t*11)*.42
 gull.position.applyMatrix4(cars[0].matrix.compose(cars[0].position,cars[0].quaternion,cars[0].scale))
 gull.rotation.y+=yaw(s)
 drop.position.copy(point).add(new T.Vector3(0,3*(1-(a/.8)**2),0)).applyMatrix4(cars[0].matrix)
 drop.scale.y=1.58
 if(drop.visible&&birdType===4)drop.visible=false
 if(drop.visible&&birdType===5){drop.material.color.setHex(0x43deff);drop.scale.setScalar(.96)}
 else{drop.material.color.setHex(birdType===3?candy[Math.floor(flight*9)%6]:white);drop.scale.set(1,1.58,1)}
 mess.visible=!!splatted;mess.position.copy(point)
 if(mess.userData.variant!==splatted){
  mess.children.forEach((spot,i)=>spot.material.color.setHex(splatted===4?candy[i%6]:splatted===5?0x90522c:0xffffff))
  mess.userData.variant=splatted
 }
 poop.visible=splatted===5||birdType===4&&flight>2.36&&flight<3.16&&!scared
 if(poop.visible){
  const falling=birdType===4&&flight>2.36&&flight<3.16&&!scared
  const u=falling?a/.8:1
  poop.position.copy(point);poop.position.y+=3.87*(1-u*u)
  poop.position.applyMatrix4(cars[0].matrix)
  poop.quaternion.copy(cars[0].quaternion);poop.rotateY(-.35+sin(t*4)*.18)
  poop.scale.copy(cars[0].scale).multiplyScalar(.99+.14*sin(t*6))
 }
 let f=flight-3.16
 rain.visible=f>=0&&f<.65&&!scared
 if(rain.visible)rain.children.forEach((p,i)=>{
 const distance=birdType>=3?6:2.7
  p.material.color.setHex(birdType===3?candy[i%6]:birdType===4?0x90522c:birdType===5?0x71deff:white)
  p.position.copy(point).add(new T.Vector3(f*distance*cos(i*2.4),f*(distance+1.3)-f*f*7,f*distance*sin(i*2.4)));p.scale.setScalar((.8-f)*(birdType>=3?2:1))
 })
 gull.scale.setScalar(birdType===1||birdType===4?1.63:1.14)
 mess.scale.setScalar(splatted===2||splatted===4?1.58:1)
 for(let j=0;j<2;j++){
  const k=j?1:-1
  const offset=new T.Vector3(k*(config?.84:.63),config&&k<0?1.19:0,k*(config?1.31:2.2))
  const friend=flock[j]
  friend.visible=gull.visible&&birdType===2
  friend.position.copy(gull.position).add(new T.Vector3(k*3.85,.66,k*2.2).applyQuaternion(cars[0].quaternion))
  friend.rotation.copy(gull.rotation)
  friend.children[1].rotation.z=sin(t*11+k)*.48
  friend.children[2].rotation.z=-friend.children[1].rotation.z
  drops[j].visible=drop.visible&&birdType===2
  drops[j].position.copy(drop.position).add(new T.Vector3(k*(.63+3.22*(1-a/.8)),0,k*2.2).applyQuaternion(cars[0].quaternion))
  extra[j].visible=splatted===3
  extra[j].position.copy(point).add(offset)
 }
 if(jump>=0){
  gull.visible=true;gull.scale.setScalar(1.4)
  gull.position.set(-6+3*jump,6.7+jump*.81,3.4-jump*3).applyAxisAngle(new T.Vector3(0,1,0),yaw(s)).add(new T.Vector3(X(s),0,-s))
 }
 bags.forEach((bag,i)=>{
  const f=(jump-.14*i)/3.35
  bag.visible=f>0&&f<1
  if(!bag.visible)return
  const loft=4*f*(1-f)
  bag.position.set(-2+(i%2?1:-1)*(2+i%4*1.6)*loft,3.2+(4+i%3*1.3)*loft,3-i*1.1+loft*4)
   .applyAxisAngle(new T.Vector3(0,1,0),yaw(s)).add(new T.Vector3(X(s),0,-s))
  bag.rotation.set(f*7+i,f*5,f*11)
  bag.scale.setScalar(min(1,loft*4))
 })
 const engine=cars.at(-1)
 puffs.forEach((p,i)=>{
  p.visible=!!engine.userData.steam&&mode!==1
  if(!p.visible)return
  let age=(i/9+t*.47)%1
  p.position.set(.46*sin(i)*age,5.2+4.6*age,-5.29+7.2*age)
  p.position.applyQuaternion(engine.quaternion).add(engine.position)
  p.material.opacity=.7*(1-age);p.scale.setScalar(.34+age*1.1)
 })
 stars.forEach((star,i)=>{
  star.visible=air>0
  if(!star.visible)return
  const a=i*2.4+leap*2.8
  star.position.set((4+i%6)*cos(a),1.9+(4+i%5)*sin(a),4-i%11*2).applyAxisAngle(new T.Vector3(0,1,0),yaw(s)).add(cars[0].position)
  star.quaternion.copy(camera.quaternion);star.rotateZ(a*2)
  star.scale.setScalar(air*(.21+.18*(i%3)))
 })
 trails.forEach((trail,i)=>{
  trail.visible=air>0
  if(!trail.visible)return
  let pos=trail.geometry.attributes.position
  for(let j=0;j<=12;j++){
   const f=j/12
   const back=advance(s,-(config?4.5:7)-f*14*air)
   for(let edge=0;edge<2;edge++)pos.setXYZ(j*2+edge,X(back)+(i+edge-3)*.58,lift*(1-.89*f*f)+1.02+(i+edge-3)*.42,-back)
  }
  pos.needsUpdate=true
 })
 renderer.render(scene,camera)
 }
 draw.hitToy=(x,y)=>show.hit(x,y,camera)
 draw.changeRoute=changeRoute;draw.assemble=assemble;draw.portrait=portrait
 return draw
}

