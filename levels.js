// Each route has three station markers. The track coordinates are in metres.
export const routes=[
 {id:'ride',name:'Alpine Line',icon:'🏔️',music:'Mountain Swing',
  stops:[['Linden Bay',640,80],['Pine Ridge',1470,90],['Summit Park',2450,100]],
  bend:[38,92,17,145],slope:1,peak:1,trees:126,
  sky:[0xd4f0ff,0x1b8fe8],fog:0xc2e6fa,lake:0x32b1cf,sun:0xfff0ce,
  land:[0x8ebf46,0x77ac4e,0x5c9945,0x73a952],ridges:[0x8196b2,0x64839a,0x388069]},
 {id:'canyon',name:'Cactus Canyon',icon:'🌵',music:'Banjo Roundup',
  stops:[['Dusty Gulch',510,70],['Sunset Mesa',1100,90],['Gold Creek',1810,80]],
  bend:[-32,81,13,76],slope:.36,peak:.52,trees:43,
  sky:[0xffd698,0xf68055],fog:0xffbf88,lake:0xe7a260,sun:0xffd298,
  land:[0xf4b663,0xe59751,0xd16c3f,0xd9753e],ridges:[0xbe5840,0xcd613f,0xaf4836]},
 {id:'frost',name:'Snowbell Valley',icon:'⛄',music:'Snowflake Waltz',
  stops:[['Mitten Hill',480,70],['Ice Castle',1030,70],['North Pole',1640,80]],
  bend:[21,67,-29,110],slope:.82,peak:1.12,trees:79,
  sky:[0xffdeee,0x6596df],fog:0xc5d6ff,lake:0x85cce4,sun:0xfff1f4,
  land:[0xe7f3ff,0xc9e4fb,0xc8d8ef,0xe5f6ff],ridges:[0x8e9bce,0x8ba7c8,0x6692bc]},
 {id:'island',name:'Pirate Bay',icon:'🏴‍☠️',music:'Coconut Calypso',
  stops:[['Shell Beach',550,90],['Parrot Point',1260,80],['Treasure Isle',2180,100]],
  bend:[-18,62,34,162],slope:.24,peak:.34,trees:51,
  sky:[0xf3ffff,0x00aaff],fog:0xa9ecff,lake:0x04c8c4,sun:0xfff4c9,
  land:[0xffdc8d,0x97c642,0x44aa68,0x8bce6a],ridges:[0x357ca8,0x398590,0x34836a]},
 {id:'orbit',name:'Star Express',icon:'🪐',music:'Cosmic Bounce',
  stops:[['Moon Base',750,90],['Comet Park',1630,100],['Star City',2730,100]],
  bend:[-44,116,-13,59],slope:.38,peak:.47,trees:44,
  sky:[0x764797,0x090d37],fog:0x402f77,lake:0x291f61,sun:0xc6b6ff,
  land:[0x9a7fd8,0x7862b4,0x5e4888,0x45317f],ridges:[0x4a2687,0x512e79,0x3d297b]}
]
for(const r of routes)r.stops=r.stops.map(([name,s,limit])=>({name,s,limit}))
export function readRoute(){
 try{return routes.find(r=>r.id===localStorage.getItem('alpine-route'))||routes[0]}
 catch{return routes[0]}
}
export function remember(route,score){
 try{
  localStorage.setItem('alpine-route',route.id)
  if(score!==undefined){
   const key='alpine-best-'+route.id
   localStorage.setItem(key,Math.max(score,Number(localStorage.getItem(key))||0))
  }
 }catch{}
}
export function best(route){
 try{return localStorage.getItem('alpine-best-'+route.id)}
 catch{return null}
}
