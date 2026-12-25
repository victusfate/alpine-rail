import {initial,engines,wagons,paints,badges,horns,saveKey} from './stock'
import {sound} from './sound'
const $=id=>document.getElementById(id)
const sections=['Engine','Cars','Caboose','Horn']
const hornPaint=['#d4f4f0','#ffdfaa','#d9e8ff','#ffd7e7']
const hornIcons=['🚂','🚆','🚞','🤡']
const paintNames=['Red','Orange','Yellow','Green','Blue','Purple','Pink','Navy']
const choose=list=>list[Math.floor(Math.random()*list.length)]
const button=(label,inner,click,active=false)=>{
 const b=document.createElement('button');b.innerHTML=inner
 b.setAttribute('aria-label',label);b.title=label
 if(active)b.setAttribute('aria-pressed','true')
 b.onclick=click;return b
}
export function workshop(draw,train,onExit){
 const panel=$('shed')
 let draft,tab=0
 const pic=k=>'<img draggable="false" alt="" src="'+draw.portrait(k,draft)+'">'
 const save=()=>{
  try{
   if(draft)localStorage.setItem(saveKey,JSON.stringify(draft))
   else localStorage.removeItem(saveKey)
  }catch{}
  train=draft;leave(true)
 }
 function leave(keep){
  panel.hidden=true
  $('editor').replaceChildren();$('lineup').replaceChildren()
  onExit(keep,train)
 }
 function render(){
  const tabs=$('choices'),line=$('lineup'),edit=$('editor')
  tabs.replaceChildren();line.replaceChildren();edit.replaceChildren()
  sections.forEach((label,i)=>{
   tabs.append(button(label,'<span>'+['🚂','🚃','🎨','📣'][i]+'</span>'+label,()=>{tab=i;render()},tab===i))
  })
  line.append(button(engines[draft.engine],pic(draft.engine),()=>{tab=0;render()}))
  draft.cars.forEach((kind,index)=>{
   const del=button('Remove '+wagons[kind],pic(kind)+'<i>−</i>',()=>{draft.cars.splice(index,1);tab=1;render()})
   del.className='wagon';line.append(del)
  })
  if(!draft.cars.length)line.append(button('Add a car','<strong>+</strong>',()=>{tab=1;render()}))
  line.append(button('Paint caboose',pic('tail'),()=>{tab=2;render()}))
  $('trainTitle').textContent=engines[draft.engine]
  $('carTotal').textContent=draft.cars.length+' / 4 cars'
  const full=draft.cars.length>=4
  $('prompt').textContent=['Pick your engine',full?'Tap − to make room':'Tap a car to add it','Choose a color and sticker','Tap to try a horn'][tab]
  edit.className='tab'+tab
  if(tab<2){
   for(const [id,label] of Object.entries(tab?wagons:engines)){
    const btn=button(label,pic(id)+'<span>'+label+'</span>',()=>{
     if(tab===0){
      draft.engine=id;draft.horn=id==='diesel'?'diesel':id==='alpine'?'blast':'steam'
     }else if(!full)draft.cars.push(id)
     render()
    },!tab&&draft.engine===id)
    btn.disabled=!!tab&&full;edit.append(btn)
   }
  }else if(tab===2){
   const paint=document.createElement('div'),stick=document.createElement('div')
   paints.forEach((color,i)=>{
    const b=button(paintNames[i],i===draft.paint?'✓':'',()=>{draft.paint=i;render()},i===draft.paint)
    b.style.background=color;paint.append(b)
   })
   badges.forEach((value,i)=>stick.append(button('Sticker '+value,value,()=>{draft.badge=i;render()},i===draft.badge)))
   edit.append(paint,stick)
  }else{
   Object.entries(horns).forEach(([id,label],i)=>{
    const b=button(label,'<b>'+hornIcons[i]+'</b><span>'+label+'</span>',()=>{
     draft.horn=id;sound.preview(id);render()
    },draft.horn===id)
    b.style.setProperty('--chip',hornPaint[i]);edit.append(b)
   })
  }
 }
 $('closeShed').onclick=()=>leave(false)
 $('rideTrain').onclick=save
 $('original').onclick=()=>{draft=null;save()}
 $('mix').onclick=()=>{
  draft={engine:choose(Object.keys(engines)),cars:Array.from({length:1+Math.floor(Math.random()*4)},()=>choose(Object.keys(wagons))),paint:Math.floor(Math.random()*paints.length),badge:Math.floor(Math.random()*badges.length),horn:choose(Object.keys(horns))}
  render()
 }
 return ()=>{
  tab=0;draft=JSON.parse(JSON.stringify(train||initial))
  panel.hidden=false;render()
 }
}
