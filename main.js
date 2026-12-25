import {createWorld,stops} from './world'
import qrcode from 'qrcode-generator'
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
const rail=new Audio('rail.mp3'),blast=new Audio('blast.mp3')
rail.loop=true;rail.preservesPitch=false;rail.volume=0;blast.volume=.45
let muted=false,paused=false,drive=false,brake=false,mode=0,s=0,v=0,t=0,leg=0,score=0,penalty=0,dwell=0,flight=-1,scared=0,splat=false,nextBird=11,tip='',until=0,bonus=0,install
let say=(words,duration=2.7)=>{tip=words;until=t+duration}
let unlock=()=>{if(!muted&&!paused&&rail.paused)rail.play().catch(()=>{})}
function release(){drive=brake=false;$('brake').classList.remove('active');$('power').classList.remove('active')}
function pedal(id,on){
 if(paused)return
 if(on)unlock()
 if(id==='power')drive=on;else brake=on
 $(id).classList.toggle('active',on)
}
for(let id of ['power','brake']){
 let el=$(id)
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pedal(id,true)}
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>pedal(id,false)
 el.oncontextmenu=e=>e.preventDefault()
}
$('sound').onclick=()=>{muted=!muted;$('sound').innerHTML=icon(muted?'mute':'sound');rail.muted=blast.muted=muted;if(!muted)unlock()}
$('horn').onclick=()=>{
 blast.currentTime=0;if(!muted)blast.play().catch(()=>{})
 if(flight>=0&&flight<2.36&&!scared){scared=flight||.001;say("Phew! Nice save, driver!")}
 else if(flight<0)say('Toot toot! All aboard!',1.6)
}
function call(){
 if(flight>=0&&flight<5)return
 flight=0;scared=0;splat=false;nextBird=t+35;mode=0;say('Seagull! Honk to scare it off!',2.36)
}
$('call').onclick=call
$('cam').onclick=()=>{mode=(mode+1)%3;say(['Chase view','Driver’s view','High view'][mode],1.5)}
function resume(){if(leg>=3){reset();return}paused=false;$('overlay').hidden=true;$('hud').inert=false;unlock()}
function reset(){
 leg=s=v=score=t=penalty=dwell=mode=scared=until=bonus=0;flight=-1;nextBird=11;splat=false;resume()
}
function modal(title,body,buttons){
 paused=true;release();rail.pause();blast.pause();$('hud').inert=true;$('overlay').hidden=false
 $('modal').innerHTML='<small>Alpine Rail</small><h1>'+title+'</h1>'+body
 buttons.forEach(([label,fn],i)=>{let el=document.createElement('button');el.innerText=label;el.onclick=fn;if(!i)el.className='main';$('modal').append(el)})
 $('modal').scrollTop=0
}
let installHelp='<p><b>Install on iPad</b><br>In Safari, tap Share → Add to Home Screen → Add. Keep Open as Web App on if shown.</p><p><b>Install on Android</b><br>In Chrome, tap ⋮ → Add to Home screen → Install.</p>'
function installBtns(){return install?[['Install Alpine Rail',async()=>{await install.prompt();install=null;resume()}]]:[]}
window.addEventListener('beforeinstallprompt',e=>{install=e})
$('pause').onclick=()=>modal('Paused','<p>'+score+' points · Stop '+(leg+1)+' of 3 · '+stops[leg].name+'</p>',[['Resume',resume],['How to play',$('help').onclick],...installBtns(),['Restart route',reset]])
$('help').onclick=()=>modal('How to play','<ul><li>Hold <b>Power</b> (W or ↑) to accelerate. Release to coast.</li><li>Watch the red speed limit sign. Speeding costs points.</li><li>Hold <b>Brake</b> (S, ↓ or Space) when Uncle Rob says to. Stop within 15 m of the marker at all three stations. Closer stops score more.</li><li>Call the <b>Bird</b> (B). Honk (H) before it poops, or enjoy the splat!</li><li>C switches views. P pauses. M toggles sound.</li></ul>'+installHelp,[['Let’s go!',resume],...installBtns()])
$('share').onclick=()=>{
 let url=location.hostname.endsWith('preview.chatgpt.site')?'https://victusfate.github.io/alpine-rail/':new URL('./',location.href).href,qr=qrcode(0,'M');qr.addData(url);qr.make()
 modal('Share the ride',qr.createImgTag(5,20,'Scan to play')+'<input readonly aria-label="Game link">'+installHelp,[
 [navigator.share?'Share game':'Copy link',async e=>{try{if(navigator.share)await navigator.share({title:'Alpine Rail',url});else{await navigator.clipboard.writeText(url);e.target.textContent='Copied!'}}catch{document.querySelector('input').select()}}],...installBtns(),[leg>=3?'Drive again':'Back to train',resume]])
 document.querySelector('input').value=url
}
window.onkeydown=e=>{
 let key=e.key.toLowerCase()
 if(key==='escape'||key==='p'){if(!e.repeat)(paused?(leg>=3?reset():resume()):$('pause').click());return}
 if(paused)return
 if(['w','s','arrowup','arrowdown',' '].includes(key)){e.preventDefault();pedal(key==='w'||key==='arrowup'?'power':'brake',true)}
 let id={b:'call',h:'horn',c:'cam',m:'sound'}[key];if(id&&!e.repeat)$(id).click()
}
window.onkeyup=e=>{let k=e.key.toLowerCase();if(['w','arrowup'].includes(k))pedal('power',false);if(['s','arrowdown',' '].includes(k))pedal('brake',false)}
window.onblur=release
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&v>0)$('pause').click()})
function arrival(dist){
 bonus=Math.max(0,100-Math.round(Math.abs(dist)*3+penalty))
 score+=bonus;dwell=3;release();splat=false
}
function update(dt){
 t+=dt
 if(dwell>0){
 dwell-=dt
 if(dwell<=0){
 dwell=0
 leg++;penalty=0;until=0
 if(leg===3){
 modal('End of the line!','<p>You reached all three stations with Uncle Rob.</p><h1>'+score+' / 300</h1><p>'+(score>240?'Fantastic driving!':'Try stopping closer to each marker for more points.')+'</p>',[['Drive again',reset],['Share the game',$('share').onclick]])
 return
 }
 }
 }else{
 v=Math.max(0,Math.min(120/3.6,v+dt*(brake?-2.55:drive?2.42-v*.038:-.075-v*.004)))
 s+=v*dt
 }
 let stop=stops[leg],d=stop.s-s,over=v*3.6>stop.limit+.5,slow=d<=v*v/5.1+Math.min(v*.58,12)&&v>.3
 if(over)penalty=Math.min(50,penalty+dt*2)
 if(d < -15){
 modal('Past the platform','<p>Brake a little earlier at '+stop.name+'. Let’s try the last 200 metres again!</p>',[['Retry approach',()=>{s=stop.s-200;v=16;until=0;resume()}],['Restart route',reset]])
 return
 }
 if(!dwell&&Math.abs(d)<=15&&v===0)arrival(d)
 if(v>0&&t>nextBird&&flight<0&&d>230&&mode===0)call()
 if(flight>=0){
 let was=flight;flight+=dt
 if(was<3.16&&flight>=3.16&&!scared){splat=true;say('SPLAT! Right on the roof!',3)}
 if(flight>6)flight=-1
 }
 $('call').classList.toggle('busy',flight>=0)
 rail.volume=Math.min(.59,v*.045);rail.playbackRate=.56+v*.026
 $('name').textContent=stop.name;$('limit').textContent=stop.limit
 $('distance').textContent=dwell?'+'+bonus+' pts':Math.round(Math.abs(d))+' m'
 $('stage').textContent=dwell?'Boarding':('Next stop  ·  '+(leg+1)+'/3')
 $('fill').style.width=Math.min(100,100*(1-d/(stop.s-(leg?stops[leg-1].s:0))))+'%'
 let speed=Math.round(v*3.6),warning=over||slow
 $('speed').textContent=speed;$('speed').style.color=warning?'#ff8063':'white'
 $('meter').setAttribute('d',arc(speed));let [cx,cy]=xy(speed,88);$('pin').setAttribute('cx',cx);$('pin').setAttribute('cy',cy)
 $('speech').textContent=dwell?'Nice stop! '+score+' points so far.':slow?'Brake now! Hold to stop.':over?'Slow down to '+stop.limit+' km/h!':until>t?tip:v===0?'Hold Power to get rolling!':d<60?'Easy now. Stop within 15 m.':brake?'Braking… '+Math.ceil(v*v/5.1)+' m to stop.':v*3.6>stop.limit-7?'Release Power to coast.':'Next up, '+stop.name+'!'
}
let draw
try{draw=createWorld($('world'))}catch(e){$('splash').textContent='This train needs WebGL 2. Try a recent version of Safari or Chrome.';throw e}
let last=performance.now(),dirty=true
window.addEventListener('resize',()=>dirty=true)
function animate(now){
 let dt=Math.max(0,Math.min(.14,(now-last)/1000));last=now
 if(!paused){
 let change=v!==0||drive||flight>=0||mode!==animate.mode||dirty||animate.s!==s
 update(dt)
 if(change||flight>=0||splat!==animate.splat){draw(s,mode,t,flight,splat,scared);dirty=false;animate.splat=splat;animate.mode=mode;animate.s=s;$('splash').hidden=true}
 }
 requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.error)
