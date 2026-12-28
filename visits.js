// Deal every surprise once before reusing any, including across restarts.
export function shuffleBag(items){
 let bag=[],last
 return ()=>{
  if(!bag.length){
   bag=items.slice()
   for(let i=bag.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[bag[i],bag[j]]=[bag[j],bag[i]]
   }
   if(bag.length>1&&bag.at(-1)===last)bag.unshift(bag.pop())
  }
  return last=bag.pop()
 }
}
export const friends={
 duck:'Bubble bath!',robot:'Robot dance!',dino:'Stomp, stomp, BOING!',
 rocket:'Blast off!',bunny:'Tiny train!',bear:'A big bear hug!'
}
export function visitors(onPlay){
 const next=shuffleBag(Object.keys(friends))
 let friend,wait
 function reset(){
  friend={kind:next(),age:0,idle:true,boost:0}
  wait=0
 }
 reset()
 function greet(bonus=false){
  if(!friend)friend={kind:next(),age:0,enter:!bonus,boost:0}
  friend.idle=false
  if(bonus&&friend.boost<.45){
   friend.boost=1
   // Leave enough time for the train to answer even on a late tap.
   friend.age=Math.min(3.8,friend.age)
   onPlay(friend.kind)
  }
 }
 function tick(dt,moving,clear){
  if(!clear){
   friend=null
   wait=1.5
  }else if(!friend){
   if(moving&&(wait-=dt)<=0)greet()
  }else{
   if(friend.idle&&moving)greet()
   if(!friend.idle){
    const previous=friend.age
    friend.age+=dt
    friend.boost=Math.max(0,friend.boost-dt)
    if(previous<.85&&friend.age>=.85&&!friend.boost)onPlay(friend.kind)
    if(friend.age>=6){friend=null;wait=4+Math.random()*3}
   }
  }
  return friend
 }
 return {tick,reset,greet}
}
export const tricks=[
 ['SPLAT!','SPLAT! Right on the roof!',1],
 ['Oops!','Right in my beard!',1],
 ['Triple splat!','Three poops! Oh no!',3],
 ['Rainbow splat!','It ate my crayons!',1],
 ['MEGA poop!','Did it eat the whole picnic?!',1],
 ['Bubble bath!','Squeaky clean again!',0]
]
