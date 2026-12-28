import {visitors,friends,shuffleBag,tricks} from './visits'
import {routes,readRoute,remember,best} from './levels'
import {workshop} from './builder'
import {readTrain} from './stock'
import {createWorld,stops} from './world'
import {sound} from './sound'
import qrcode from 'qrcode-generator'
const nativeApp=!!window.Capacitor?.isNativePlatform?.()
const $=id=>document.getElementById(id)
const icons={
train:'<rect x="5" y="3" width="14" height="16" rx="4"/><path d="M5 12h14M5 7h14M8 19l-2 3m10-3 2 3M9 15.5h.2m5.6 0h.2"/>',
pause:'<path d="M8 6v12m8-12v12" stroke-width="4"/>',
cam:'<path d="M3 7h4l2-3h6l2 3h4q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2Z"/><circle cx="12" cy="13" r="4"/>',
help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.2 9a2.9 2.9 0 1 1 4.4 2.5Q12 12.3 12 14m0 3v.1"/>',
sound:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14"/>',
mute:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 1 5 5m-5 0 5-5"/>',
share:'<circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><circle cx="6" cy="12" r="3"/><path d="m9 10 6-4M9 14l6 4"/>',
horn:'<path d="M3 10h5l8-5v14l-8-5H3Zm4 4v5q0 2 3 1v-5m10-3h2m-3-4 2-2m-2 10 2 2"/>',
call:'<path d="M22 8l-3-1a4 4 0 0 0-7-2L6 15l-4 3 6 1q10 0 10-9Zm-11 1-3 5q4 1 6-3m2-5h.1M10 19l-1 2m5-3v3"/>',
power:'<path d="m5 12 7-7 7 7M5 19l7-7 7 7"/>',
brake:'<path d="m5 5 7 7 7-7M5 12l7 7 7-7"/>'}
let icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[id]+'</svg>'
for(let id in icons)if($(id)){
 $(id).innerHTML=icon(id)+({call:'Bird',horn:'Horn',power:'Power <kbd>W</kbd>',brake:'Brake <kbd>S</kbd>'}[id]||'')
 if($(id).title)$(id).setAttribute('aria-label',$(id).title)
}
let xy=(v,r)=>{let a=(140+v*260/120)*Math.PI/180;return [100+Math.cos(a)*r,100+Math.sin(a)*r]}
let arc=v=>'M'+xy(0,88)+'A88 88 0 '+(v>83?1:0)+' 1 '+xy(v,88)
let marks='<path d="'+arc(120)+'" stroke="#435061" stroke-width="6"/><path id="meter" stroke="#ffce37" stroke-width="6"/>'
for(let j=0;j<=120;j+=5){
 let [x,y]=xy(j,62)
 marks+='<path d="M'+xy(j,80)+'L'+xy(j,j%20?76:71)+'" stroke="'+(j%20?'#94a6bc':'white')+'" stroke-width="2"/>'
 if(j%20===0)marks+='<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" fill="#ddeaf3" font-size="11">'+j+'</text>'
}
$('gauge').innerHTML=marks+'<circle id="pin" r="5" fill="#ffce37"/>'
let current=readRoute()
sound.setRoute(current.id)
let train=readTrain(),leap=-1,building=false,showEngine=false
let jump=-1,approach='',assisted=true,birdType=0,poops=0,beardUntil=0
const unlock=sound.unlock
let muted=false,paused=false,drive=false,brake=false,mode=0,s=0,v=0,t=0,leg=0,score=0,penalty=0,dwell=0,flight=-1,scared=0,splat=false,nextBird=11,tip='',until=0,bonus=0,install
let say=(words,duration=2.7)=>{tip=words;until=t+duration}

const gullTrick=shuffleBag(tricks.map((_,i)=>i))
const toys=visitors(kind=>{
 sound.squeak(kind)
 say(friends[kind],2)
})
let justResumed=false,friend=null,elapsed=0,report=[],stopHelp='',coastStart=0
function formatTime(){
 const sec=Math.floor(elapsed)
 return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
}
function clearForToys(){
 return !paused&&!dwell&&!approach&&jump<0&&leap<0&&flight<0&&
  !showEngine&&(mode===0||mode===2)&&(!leg||s-stops[leg-1].s>60||v===0)
}
$('world').onpointerdown=e=>{
 if(clearForToys()&&friend&&draw.hitToy(e.clientX,e.clientY)){
  unlock();toys.greet(true)
 }
}
const deceleration=3.6, tapSeconds=.3
const stoppingDistance=()=>v*v/(2*deceleration)
const manualCue=()=>stoppingDistance()+Math.min(.55*v,12)
let tapLeft=0,assistBoost=0
function release(){drive=brake=false;tapLeft=assistBoost=0;$('brake').classList.remove('active');$('power').classList.remove('active')}
function pedal(id,on){
 if(paused)return
 if(on)unlock()
 if(id==='power'){
  if(on&&!drive&&!brake)tapLeft=0
  drive=on
 }else{
  // Count short touches even if down and up both arrive between frames.
  if(on&&!brake&&v>0&&jump<0)tapLeft=tapSeconds
  brake=on
 }
 $(id).classList.toggle('active',on)
}
for(let id of ['power','brake']){
 let el=$(id)
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pedal(id,true)}
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>pedal(id,false)
 el.oncontextmenu=e=>e.preventDefault()
}
$('sound').onclick=()=>{muted=sound.toggle();$('sound').innerHTML=icon(muted?'mute':'sound')}
$('horn').onclick=()=>{
 unlock();showEngine=false;sound.effect(train?.horn||'blast')
 if(flight>=0&&flight<2.36&&!scared){scared=flight||.001;say("Phew! Nice save, driver!")}
 else if(clearForToys())toys.greet(true)
 else if(flight<0)say('Toot toot! All aboard!',1.6)
}
function call(){
 if(flight>=0&&flight<4.15||jump>=0||leap>=0)return
 showEngine=false;birdType=gullTrick()
 sound.effect('squawk')
 flight=0;scared=0;splat=false;nextBird=t+35;mode=0;say('Seagull! Honk to scare it off!',2.36)
}
$('call').onclick=()=>{unlock();call()}
$('cam').onclick=()=>{showEngine=false;mode=(mode+1)%4;say(['Chase view','Driver’s view','High view','Engine view'][mode],1.5)}
$('leap').onclick=()=>{
 if(paused||leap>=0||jump>=0)return
 unlock();leap=0;flight=-1;showEngine=false;mode=0;sound.effect('boing')
 if(!approach&&!dwell)say('Rainbow jump!',2.75)
}
function playLevel(route){
 if(route!==current){
  current=route
  draw.changeRoute(route)
  sound.setRoute(route.id)
 }
 remember(current)
 dirty=true
 reset()
 say(route.icon+' '+route.name+'!',2.4)
}
function finish(){
 const next=routes[(routes.indexOf(current)+1)%routes.length]
 remember(current,score)
 const title=routes.every(r=>best(r)!==null)?'All five routes complete!':'You made it!'
 const results=report.map((r,i)=>'<div class="stopRow"><div><b>'+stops[i].name+'</b><span>'+r.accuracy+' · '+r.hint+'</span>'+(r.speedTip?'<span>'+r.speedTip+'</span>':'')+'</div><b>'+r.points+'</b></div>').join('')
 modal(title,'<p>'+current.icon+' '+current.name+' · Trip time '+formatTime()+'</p><h1>'+score+' / 300</h1>'+results,[
 ['Next · '+next.icon+' '+next.name,()=>playLevel(next)],['Choose a level',showLevels],['Drive again',reset],['Share the game',$('share').onclick]
 ])
}
function showLevels(){
 const done=leg===3
 const count=routes.filter(r=>best(r)!==null).length
 modal('Choose a level','<div id="routes"></div><div id="trophies">🏆 '+count+' of 5 complete</div>',[[done?'Back to results':'Back to train',done?finish:resume]])
 for(const route of routes){
  const button=document.createElement('button'),here=current===route,record=best(route)
  button.id='route-'+route.id
  button.setAttribute('aria-label',route.name)
  button.setAttribute('aria-pressed',here)
  button.innerHTML='<div class="view"><img alt="" src="'+route.id+'.jpg"><strong>'+route.icon+'</strong></div>'+
   '<div class="trip"><b>'+route.name+'</b><span>♫ '+route.music+'</span></div>'+
   (record!==null?'<em>⭐ '+record+'</em>':'')
  button.onclick=()=>here&&!done?resume():playLevel(route)
  $('routes').append(button)
 }
}
$('levels').onclick=showLevels
function resume(){if(leg>=3){reset();return}justResumed=true;paused=false;$('overlay').hidden=true;$('hud').inert=false;unlock()}
function reset(){
 showEngine=false
 leg=s=v=score=t=penalty=dwell=mode=scared=until=bonus=0;flight=-1;nextBird=11;splat=false;approach='';jump=leap=-1;poops=beardUntil=elapsed=0;stopHelp='';report=[];friend=null;toys.reset();resume()
}
function modal(title,body,buttons){
 paused=true;release();sound.pause();$('hud').inert=true;$('overlay').hidden=false
 $('modal').className=body.includes('id="routes"')?'panel map':'panel'
 $('modal').innerHTML='<small>Alpine Rail</small><h1>'+title+'</h1>'+body
 buttons.forEach(([label,fn],i)=>{let el=document.createElement('button');el.innerText=label;el.onclick=fn;if(!i)el.className='main';$('modal').append(el)})
 $('modal').scrollTop=0
}
let installHelp=nativeApp?'':'<p><b>Install on iPad</b><br>In Safari, tap Share → Add to Home Screen → Add. Keep Open as Web App on if shown.</p><p><b>Install on Android</b><br>In Chrome, tap ⋮ → Add to Home screen → Install.</p>'
function installBtns(){return install?[['Install Alpine Rail',async()=>{await install.prompt();install=null;resume()}]]:[]}
window.addEventListener('beforeinstallprompt',e=>{install=e})
$('pause').onclick=()=>modal('Paused','<p>'+score+' points · '+formatTime()+' · Stop '+(leg+1)+' of 3 · '+stops[leg].name+'</p>',[['Resume',resume],['Choose a level',showLevels],['Station help · '+(assisted?'On':'Off'),e=>{
 assisted=!assisted;approach='';stopHelp=''
 e.target.textContent='Station help · '+(assisted?'On':'Off')
 }],['Music · '+(sound.music?'On':'Off'),e=>{e.target.textContent='Music · '+(sound.toggleMusic()?'On':'Off')}],['How to play',$('help').onclick],...installBtns(),['Restart route',reset]])
$('help').onclick=()=>modal('How to play','<ul><li>Tap <b>Levels</b> (L) to choose a ride. Picking a different level starts a new trip with your train.</li><li>Tap <b>Build a train</b> (T). Pick an engine, add cars, paint the caboose and choose a horn. Tap Drive to save. Try <b>Jump</b> (J) for a rainbow leap.</li><li>Hold <b>Power</b> (W or ↑) to accelerate. Release to coast.</li><li>Let go of yellow at the station call. Tap the glowing <b>red brake</b>. Watch the little train reach the red dot. Uncle Rob helps you stop, even if you miss it! Stars show how close you got. Speeding costs points. Trip time is just for fun.</li><li>At 110 km/h the train bounces off the rails and hops back on. Watch for the flying suitcases!</li><li>Toys visit as you drive. Tap a toy or honk for a surprise! Call the <b>Bird</b> (B). Honk (H) before it poops, or see what it drops!</li><li>Pause to change music or switch off station help for manual stops. In manual mode hold Brake (S, ↓ or Space) to stop within 15 m. C switches views. M toggles sound.</li></ul>'+installHelp,[['Let’s go!',resume],...installBtns()])
$('share').onclick=()=>{
 let url=nativeApp||location.hostname.endsWith('preview.chatgpt.site')?'https://victusfate.github.io/alpine-rail/':new URL('./',location.href).href,qr=qrcode(0,'M');qr.addData(url);qr.make()
 modal('Share the ride',qr.createImgTag(5,20,'Scan to play')+'<input readonly aria-label="Game link">'+installHelp,[
 [navigator.share?'Share game':'Copy link',async e=>{try{if(navigator.share)await navigator.share({title:'Alpine Rail',url});else{await navigator.clipboard.writeText(url);e.target.textContent='Copied!'}}catch{document.querySelector('input').select()}}],...installBtns(),[leg>=3?'Drive again':'Back to train',resume]])
 document.querySelector('input').value=url
}
window.onkeydown=e=>{
 let key=e.key.toLowerCase()
 if(building){if(key==='escape')$('closeShed').click();return}
 if(key==='escape'||key==='p'){if(!e.repeat)(paused?(leg>=3?reset():resume()):$('pause').click());return}
 if(paused)return
 if(['w','s','arrowup','arrowdown',' '].includes(key)){e.preventDefault();pedal(key==='w'||key==='arrowup'?'power':'brake',true)}
 let id={l:'levels',j:'leap',t:'build',b:'call',h:'horn',c:'cam',m:'sound'}[key];if(id&&!e.repeat)$(id).click()
}
window.onkeyup=e=>{let k=e.key.toLowerCase();if(['w','arrowup'].includes(k))pedal('power',false);if(['s','arrowdown',' '].includes(k))pedal('brake',false)}
window.onblur=release
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)$('pause').click()})
function arrival(dist){
 bonus=Math.max(0,100-Math.round(Math.abs(dist)*3+penalty))
 const metres=Math.abs(dist)
 const accuracy=metres<.5?'Bullseye!':Math.round(metres)+' m '+(dist>0?'early':'past')
 const hint=metres>=2?(dist>0?'Brake later':'Brake sooner'):stopHelp||'Nice braking!'
 const speedTip=penalty>=.5?'Coast sooner to stay under '+stops[leg].limit+' km/h':''

 report.push({accuracy,hint,speedTip,stars:metres<2?3:metres<7?2:1,points:bonus})
 stopHelp=''
 score+=bonus;dwell=3.6;release();splat=false;approach=''
 sound.say(leg===2?'win':'nice')
}
function move(dt){
 const distance=stops[leg].s-s
 if(jump>=0){
  let prev=jump
  jump+=dt
  if(prev<2.22&&jump>=2.22)sound.say('lunch')
  v=Math.max(12,v-9*dt)
  s+=v*dt
  if(jump>=4.6){
   jump=-1;nextBird=t+7;say('Back on track!',1.9);sound.say('track')
  }
  return
 }
 // Coast for the spoken warning, then leave time for a little driver to react.
 const brakingDistance=v*v/(2*3.1)
 const pressed=brake||tapLeft>0
 const brakeTime=brake?dt:Math.min(dt,tapLeft)
 tapLeft=Math.max(0,tapLeft-dt)
 // Reserve enough track for the 110 km/h bounce and a full warning after landing.
 const roomToBounce=drive&&!pressed&&v>26&&distance>240+(110/3.6-v)*24
 if(!approach&&v>0&&distance<=brakingDistance+7.6*v&&!roomToBounce){
  approach='coast';coastStart=distance;sound.say('ahead')
 }
 if(approach==='coast'&&distance<=(assisted?brakingDistance+4*v:manualCue())){
  approach='red';sound.say('red')
 }
 if(assisted&&approach){
  if(approach!=='stopping'&&(pressed||distance<=brakingDistance+.55*v)){
   stopHelp=!pressed?'Rob helped':approach==='red'?'Great tap!':'Wait for red'
   approach='stopping'
   // Give the tap an immediate bite, capped at 10% of speed for slow approaches.
   assistBoost=pressed?Math.min(tapSeconds,.1*v/deceleration):0
  }
  if(approach==='stopping'){
   // Fit the rest of the stop to the platform, even after an early tap.
   const duration=2*distance/v
   if(duration<=dt||distance<.08){v=0;s=stops[leg].s;return}
   const boost=Math.min(assistBoost,dt)
   assistBoost-=boost
   const next=v-v*dt/duration-Math.max(0,deceleration-v/duration)*boost
   s+=(next+v)*dt/2;v=next;return
  }
  s+=v*dt;return
 }
 if(pressed){
  const next=Math.max(0,v-deceleration*brakeTime)
  s+=(v+next)*.5*Math.min(brakeTime,v/deceleration)+next*(dt-brakeTime)
  v=next
  if(!v)tapLeft=0
 }else{
  v=Math.min(110/3.6,Math.max(0,v+dt*(drive?2.42-v*.038:-.075-v*.004)))
  s+=v*dt
 }
 if(v===0||distance>brakingDistance+9*v)approach=''
 if(v*3.6>=110){
  jump=0;leap=-1;mode=0;flight=-1;approach='';v=110/3.6
  sound.effect('boing');sound.say('whoa')
 }
}
function update(dt,clockDt=dt){
 // Count from first movement to the last stop, including boarding but never pause.
 if((elapsed>0||v>0||drive&&!brake)&&report.length<3)elapsed+=clockDt
 t+=dt
 if(s>16)showEngine=false
 if(leap>=0){
  leap+=dt/2.75
  if(leap>=1)leap=-1
 }
 $('leap').disabled=leap>=0||jump>=0
 if(dwell>0){
 dwell-=dt
 if(dwell<=0){
 dwell=0
 leg++;penalty=0;until=0
 if(leg===3){
 leap=-1
 finish()
 return
 }
 }
 }else{
 move(dt)
 }
 let stop=stops[leg],d=stop.s-s,over=v*3.6>stop.limit+.5,slow=d<=manualCue()&&v>.3
 if(over)penalty=Math.min(50,penalty+dt*2)
 if(d < -15){
 modal('Past the platform','<p>Brake a little earlier at '+stop.name+'. Let’s try the last 200 metres again!</p>',[['Retry approach',()=>{s=stop.s-200;v=16;until=0;approach='';resume()}],['Restart route',reset]])
 return
 }
 if(!dwell&&Math.abs(d)<=15&&v===0)arrival(d)
 if(v>0&&t>nextBird&&flight<0&&d>240&&mode===0&&jump<0&&!approach&&!friend)call()
 if(flight>=0){
 let was=flight;flight+=dt
 if(was<3.16&&flight>=3.16&&!scared){
  const [,words,count]=tricks[birdType]
  splat=count?birdType+1:0
  poops+=count
  if(birdType===5){sound.squeak('duck');beardUntil=0}
  else sound.effect('plop')
  if(birdType===1)beardUntil=t+3
  if(birdType===4)sound.effect('boing')
  if(!approach&&!dwell&&count)sound.say(birdType===1?'beard':'poop')
  say(words,3)
 }
 if(flight>6)flight=-1
 }
 friend=toys.tick(dt,v>0,clearForToys())
 $('call').classList.toggle('busy',flight>=0&&flight<4.15)
 $('count').textContent=poops?'💩 '+poops:''
 $('rob').classList.toggle('messy',beardUntil>t)
 $('rob').classList.toggle('panic',jump>=0)
 const red=approach==='red'||(!assisted&&slow&&jump<0)
 $('brake').classList.toggle('active',brake||tapLeft>0||assistBoost>0)
 $('brake').classList.toggle('glow',red)
 $('power').classList.toggle('dim',!!approach||dwell>0)
 const result=report[leg]
 const cue=dwell?'⭐'.repeat(result.stars)+' '+result.accuracy:jump>=0?(jump<2.22?'Hold on!':'My sandwiches!'):approach==='stopping'?'✓ Slowing down…':red?(assisted?'✋ Tap Brake!':'✋ Hold Brake!'):approach==='coast'?'🖐 Let go of yellow!':flight>=3.16&&flight<4.65&&!scared?tricks[birdType][0]:v*3.6>100?'Bounce at 110!':''
 $('cue').hidden=!cue
 $('cue').className=red?'stop':dwell||approach==='stopping'?'success':''
 const guide=approach==='coast'||red
 if($('cueText').textContent!==cue)$('cueText').textContent=cue
 $('coach').hidden=!guide
 if(guide){
  // Show the distance left before the red cue, adjusted for the current speed.
  const target=assisted?v*v/6.2+4*v:manualCue()
  const progress=red?1:Math.max(0,Math.min(1,(coastStart-d)/Math.max(.01,coastStart-target)))
  $('miniTrain').style.left=100*progress+'%'
 }

 sound.mix(jump>=0?0:v)
 $('name').textContent=stop.name;$('limit').textContent=stop.limit
 $('distance').textContent=dwell?'+'+bonus+' pts':Math.round(Math.abs(d))+' m'
 $('levelIcon').textContent=current.icon
 $('stage').textContent=dwell?'Boarding':('Next stop  ·  '+(leg+1)+'/3')
 $('fill').style.width=Math.min(100,100*(1-d/(stop.s-(leg?stops[leg-1].s:0))))+'%'
 let speed=Math.round(v*3.6),warning=over||red
 $('speed').textContent=speed;$('speed').style.color=warning?'#ff8063':'white'
 $('meter').setAttribute('d',arc(speed));let [cx,cy]=xy(speed,88);$('pin').setAttribute('cx',cx);$('pin').setAttribute('cy',cy)
 $('speech').textContent=dwell?result.hint+' · '+bonus+' points':jump>=0?'My luggage is flying!':approach==='stopping'?'I’ll help you stop!':red?(assisted?'Tap the red brake!':'Hold the red brake!'):approach?'Station ahead!':(brake||tapLeft>0)&&v>0?'Braking… '+Math.ceil(stoppingDistance())+' m to stop.':over?'Slow down to '+stop.limit+' km/h!':until>t?tip:v===0?'Hold Power to get rolling!':d<60?'Easy now. Stop within 15 m.':v*3.6>stop.limit-7?'Release Power to coast.':'Next up, '+stop.name+'!'
}
let draw
try{draw=createWorld($('world'),train)}catch(e){$('splash').textContent='This train needs WebGL 2. Try a recent version of Safari or Chrome.';throw e}
const openBuilder=workshop(draw,train,(keep,cfg)=>{
 building=false
 if(keep){
  train=cfg;draw.assemble(train);mode=0;showEngine=!!train&&v===0&&s===0
  if(jump<0){flight=-1;splat=false;leap=-1}
  if(!approach)say('All aboard!',2)
 }
 dirty=true;resume()
})
$('build').onclick=()=>{
 if(paused||building)return
 paused=building=true;release();sound.pause();$('hud').inert=true;openBuilder()
}
let last=performance.now(),dirty=true,drawnAt=-1
window.addEventListener('resize',()=>dirty=true)
function animate(now){
 const clockDt=Math.max(0,(now-last)/1000),dt=Math.min(.14,clockDt);last=now
 if(!paused){
 let change=friend&&!friend.idle||leap>=0||animate.leap!==leap||now-drawnAt>125||v!==0||drive||flight>=0||jump>=0||animate.jump!==jump||mode!==animate.mode||dirty||animate.s!==s
 update(dt,justResumed?0:clockDt);justResumed=false
 if(change||friend&&!friend.idle||flight>=0||splat!==animate.splat){draw(s,jump>=0||leap>=0?0:showEngine?3:mode,t,flight,splat,scared,jump,birdType,friend,leap);drawnAt=now;animate.leap=leap;animate.jump=jump;dirty=false;animate.splat=splat;animate.mode=mode;animate.s=s;$('splash').hidden=true}
 }
 requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
if(!nativeApp&&'serviceWorker' in navigator){
 const hadController=!!navigator.serviceWorker.controller
 let pending=false,reloading=false
 function maybeUpgrade(){
  if(pending&&!reloading&&!document.hidden&&s===0&&v===0&&!drive&&flight<0&&jump<0&&leap<0&&!paused){
   reloading=true;location.reload()
  }
 }
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  pending=hadController;maybeUpgrade()
 })
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  const check=()=>{if(!document.hidden){maybeUpgrade();reg.update().catch(()=>{})}}
  document.addEventListener('visibilitychange',check)
  window.addEventListener('pageshow',check)
  setInterval(check,90000)
 }).catch(console.error)
}
