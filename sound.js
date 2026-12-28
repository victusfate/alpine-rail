// A single context keeps the game mix under the volume controls on iPad.
const levels={steam:.63,diesel:.46,honk:.58,rail:.32,blast:.38,board:.63,ahead:1.05,red:.77,nice:1.5,whoa:.8,
 lunch:1.65,track:1.6,poop:1.65,win:1.65,beard:.44,boing:.81,squawk:.56,plop:.68,ride:.26}
const clips={}, active={}
let track="ride",songRequest=0
let ctx,master,music=true,muted=false,testing=false,previewId=0
function volume(key,value){
 const gain=active[key]?.gain.gain
 if(gain)gain.setTargetAtTime(value,ctx.currentTime,.08)
}
function play(name,channel=name,loop=false){
 if(!ctx||!clips[name])return
 active[channel]?.src.stop()
 const src=ctx.createBufferSource(),gain=ctx.createGain()
 src.buffer=clips[name];src.loop=loop
 gain.gain.value=name==='rail'||name==='ride'&&(!music||testing)?0:levels[name]
 src.connect(gain).connect(master)
 src.onended=()=>{if(active[channel]?.src===src)delete active[channel]}
 active[channel]={src,gain}
 src.start()
}
// Decode only the active soundtrack. Ignore late fetches after a quick level change.
async function soundtrack(){
 const token=++songRequest
 const prior=active.ride
 if(prior){
  volume('ride',0)
  prior.src.stop(ctx.currentTime+.25)
  delete active.ride
 }
 if(!ctx||!music)return
 try{
  const response=await fetch('audio/'+track+'.mp3')
  if(!response.ok||token!==songRequest)return
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
  if(token!==songRequest)return
  clips.ride=buffer
  play('ride','ride',true)
 }catch(error){console.warn('Music unavailable',error)}
}
function unlock(){
 if(!window.AudioContext)return
 if(!ctx){
  ctx=new AudioContext()
  master=ctx.createGain();master.gain.value=muted?0:.86;master.connect(ctx.destination)
  soundtrack()
  for(const name of Object.keys(levels)){
   if(name==="ride")continue
   const path=(name==='rail'||name==='blast'?'':'audio/')+name+'.mp3'
   clips[name]=fetch(path).then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data))
    .then(buffer=>{
     clips[name]=buffer
     if(name==='rail')play(name,name,true)
     else if(name==='board'&&!testing&&!active.voice)play(name,'voice')
    }).catch(()=>{clips[name]=null})
  }
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
}
export const sound={
 squeak,
 unlock(){testing=false;previewId++;unlock()},
 preview(name){
  if(muted)return
  testing=true
  const id=++previewId
  unlock()
  for(let k of ['rail','ride'])volume(k,0)
  for(let k of ['voice','squawk','plop','boing'])active[k]?.src.stop()
  Promise.resolve(clips[name]).then(()=>{if(id===previewId&&clips[name])play(name,'blast')})
 },
 say(name){if(clips[name]?.duration&&!muted)play(name,'voice')},
 effect(name){
  if(muted||!clips[name])return
  if(clips[name].duration)play(name)
  else clips[name].then(()=>{if(clips[name]&&!muted)play(name)})
 },
 pause(){ctx?.suspend().catch(()=>{})},
 toggle(){muted=!muted;unlock();if(master)master.gain.value=muted?0:.86;return muted},
 setRoute(id){
  if(track===id)return
  track=id
  if(ctx){
   for(let key of ['voice','squawk','plop','boing'])active[key]?.src.stop()
   soundtrack()
  }
 },
 toggleMusic(){music=!music;soundtrack();return music},
 get music(){return music},
 mix(speed){
  if(!ctx)return
  const duck=active.voice?.src||active.blast?.src
  volume('ride',music?(duck ? .085:levels.ride):0)
  volume('rail',Math.min(1,speed/13)*(duck ? .09:levels.rail))
  if(active.rail)active.rail.src.playbackRate.value=.56+speed*.026
 }
}

// Short pitch sweeps through the existing master gain, including mute and pause.
function squeak(kind){
 if(!ctx||muted)return
 const [type,start,end,duration]={
  robot:['square',245,820,.19],duck:['sine',420,1350,.13],
  dino:['triangle',230,56,.35],rocket:['sawtooth',98,860,.56],
  bunny:['sine',1660,430,.27],bear:['triangle',330,610,.39]
 }[kind]
 const at=ctx.currentTime
 for(const delay of [0,duration*.84]){
  const osc=ctx.createOscillator(),gain=ctx.createGain()
  osc.type=type
  osc.frequency.setValueAtTime(start,at+delay)
  osc.frequency.exponentialRampToValueAtTime(end*(delay?.82:1),at+delay+duration)
  gain.gain.setValueAtTime(0,at+delay)
  gain.gain.linearRampToValueAtTime(type==='square'||type==='sawtooth'?.048:.158,at+delay+.025)
  gain.gain.exponentialRampToValueAtTime(.001,at+delay+duration)
  osc.connect(gain).connect(master);osc.start(at+delay);osc.stop(at+delay+duration)
 }
}
