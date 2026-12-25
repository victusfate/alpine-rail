const fs=require("fs"),vm=require("vm")
let main=fs.readFileSync("main.js","utf8").split("let draw\n")[0].split("\n").slice(2).join("\n")
let world=fs.readFileSync("world.js","utf8").match(/const stops=.*/)[0]
const dom={}
function fake(){return {style:{},children:[],classList:{toggle(){},remove(){}},setAttribute(){},append(el){this.children.push(el)},click(){this.onclick()}}}
const env={document:{getElementById:id=>dom[id]??=fake(),createElement:fake,addEventListener(){}},window:{addEventListener(){}},Audio:class{async play(){}pause(){}},console}
vm.runInNewContext(world+'\n'+main+'\n'+`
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
 else if(dist<=v*v/5.1+.23*v&&v>0)hold=true
 drive=!hold&&v*3.6<stops[leg].limit-3;brake=hold
 update(1/fps)
 }
 if(leg!==3)throw Error('failed '+leg+' dist '+(stops[leg].s-s))
 console.log('passed',fps,score)
}
reset(); drive=true
for(let i=0;i<60*30&&!paused;i++)update(1/30)
console.log('missed',paused,$('modal').innerHTML)
$('modal').children.at(-2).click()
console.log('retry',s,v)
`,env)
