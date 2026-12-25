const fs=require("fs"),vm=require("vm")
let main=fs.readFileSync("main.js","utf8").split("let draw\n")[0].split("\n").slice(6).join("\n")
let world=fs.readFileSync("levels.js","utf8").replaceAll("export ","")+"\nlet stops=routes[0].stops"
const dom={}
function fake(){return {style:{},children:[],classList:{toggle(){},remove(){}},setAttribute(){},append(el){this.children.push(el)},click(){this.onclick()}}}
const storage=new Map()
const env={localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},readTrain:()=>null,sound:{setRoute(){},unlock(){},say(){},effect(){},pause(){},mix(){}},document:{getElementById:id=>dom[id]??=fake(),createElement:fake,addEventListener(){}},window:{addEventListener(){}},Audio:class{async play(){}pause(){}},console}
vm.runInNewContext(world+'\n'+main+'\n'+`
for(const fps of [8,30,60]){
 reset()
 v=20
 pedal('brake',true);pedal('brake',false)
 for(let i=0;i<Math.ceil(.3*fps);i++)update(1/fps)
 if(Math.abs(v-18.92)>.02)throw Error('lost brake tap at '+fps)
 pedal('brake',true)
 for(let i=0;i<fps;i++)update(1/fps)
 if(Math.abs(v-15.32)>.02)throw Error('held brake at '+fps)
 release()
 for(const speed of [2,12,20,29]){
  reset();v=speed;s=stops[0].s-v*v/6.2-4*v
  pedal('brake',true);pedal('brake',false)
  for(let i=0;i<Math.ceil(.3*fps);i++)update(1/fps)
  if(speed>=12&&v>speed-1.07)throw Error('weak station tap')
  for(let i=0;i<fps*20&&!dwell;i++)update(1/fps)
  if(!dwell||v!==0||s!==stops[0].s)throw Error('assisted station tap')
  reset();assisted=false;v=speed;s=stops[0].s-speed*speed/7.2
  pedal('brake',true)
  for(let i=0;i<fps*10&&!dwell;i++)update(1/fps)
  if(!dwell||v!==0||Math.abs(s-stops[0].s)>.001)throw Error('manual braking distance')
  assisted=true
 }
 console.log('braking passed',fps)
}

for (let fps of [12,30,60]){
 reset()
 call()
 for(let i=0;i<4*fps;i++)update(1/fps)
 if(!splat)throw Error('splat')
 for(let i=0;i<3*fps;i++)update(1/fps)
 call();$('horn').click()
 for(let i=0;i<5*fps;i++)update(1/fps)
 if(splat)throw Error('horn')
 let hold=false
 for(let i=0;!paused&&i<240*fps;i++){
 let dist=stops[leg].s-s
 if(dwell>0)hold=false
 else if(dist<=stoppingDistance()+.23*v&&v>0)hold=true
 drive=!hold&&v*3.6<stops[leg].limit-3;brake=hold
 update(1/fps)
 }
 if(leg!==3)throw Error('failed '+leg+' dist '+(stops[leg].s-s))
 console.log('passed',fps,score)
}

for(current of routes){
 stops=current.stops
 for(const fps of [8,30,60]){
 for(const tap of [false,true]){
  reset()
  let hops=0,calls=0,red=0,previous='',warnedAt=-1
  for(let i=0;i<fps*235&&!paused;i++){
   drive=true
   if(approach==='red'&&tap){pedal('brake',true);pedal('brake',false)}
   update(1/fps)
   if(jump===0)hops++
   if(previous!==approach){
    if(approach==='coast'){calls++;warnedAt=i}
    if(approach==='red'){
     if((i-warnedAt)/fps<3)throw Error('short station warning on '+current.name)
     red++
    }
   }
   previous=approach
  }
  console.log(current.name,{fps,tap,hops,calls,red,leg})
  if(leg!==3||calls!==3||red!==3||!hops||readRoute()!==current||best(current)===null)throw Error('assisted trip')
 }
}
}
if(!routes.every(r=>best(r)!==null))throw Error('missing saved score')
remember(routes[2],300);remember(routes[2],100)
if(best(routes[2])!=='300'||readRoute()!==routes[2])throw Error('best score')
current=routes[0];stops=current.stops
reset()
$('leap').click()
for(let i=0;i<40;i++)update(1/30)
if(leap<.4||leap>.6||s!==0)throw Error('stationary leap')
for(let i=0;i<50;i++)update(1/30)
if(leap!==-1||$('leap').disabled)throw Error('landing')
drive=true
for(let i=0;i<40;i++)update(1/30)
$('leap').click()
for(let i=0;i<90;i++)update(1/30)
if(leap!==-1||s<=0||v<=0)throw Error('moving leap')
console.log('rainbow jumps passed')
reset();assisted=false;drive=true
for(let i=0;i<60*30&&!paused;i++)update(1/30)
if(!paused||leg!==0)throw Error('missed stop')
$('modal').children.at(-2).click()
if(s!==440||v!==16)throw Error('retry')
console.log('manual retry passed')
`,env)
