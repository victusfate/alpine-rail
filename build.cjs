const fs=require('fs')
const dir='docs/'
fs.mkdirSync(dir,{recursive:true})
const files=['index.html','app.webmanifest','rail.mp3','blast.mp3','rob.svg','icon-192.png','icon-512.png','touch.png']
for(let f of files)fs.copyFileSync(f,dir+f)
fs.copyFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',dir+'inter.woff2')
require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,target:'es2020',outfile:dir+'game.js',minify:true})
files.push('inter.woff2','game.js')
const hash=require('crypto').createHash('sha256')
for(const f of files)hash.update(fs.readFileSync(dir+f))
let template=fs.readFileSync('sw.js','utf8')
fs.writeFileSync(dir+'sw.js',template.replace('REVISION',hash.update(template).digest('hex').slice(0,16)).replace('FILES',JSON.stringify(['./',...files])))
fs.writeFileSync(dir+'.nojekyll','')
fs.writeFileSync(dir+'licenses.txt',['three/LICENSE','@fontsource-variable/inter/LICENSE'].map(path=>fs.readFileSync('node_modules/'+path,'utf8')).join('\n')+'\nQR Code Generator for JavaScript\n'+fs.readFileSync('node_modules/three/LICENSE','utf8').replace(/Copyright .*/, 'Copyright (c) 2009 Kazuhiko Arase'))
