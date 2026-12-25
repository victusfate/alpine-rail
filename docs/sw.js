const cacheName='alpine-rail-ac4b4b2eb44d4f28'
const files=["./","index.html","app.webmanifest","rail.mp3","blast.mp3","rob.svg","icon-192.png","icon-512.png","touch.png","ride.jpg","island.jpg","canyon.jpg","orbit.jpg","frost.jpg","audio/ahead.mp3","audio/beard.mp3","audio/board.mp3","audio/boing.mp3","audio/canyon.mp3","audio/diesel.mp3","audio/frost.mp3","audio/honk.mp3","audio/island.mp3","audio/lunch.mp3","audio/nice.mp3","audio/orbit.mp3","audio/plop.mp3","audio/poop.mp3","audio/red.mp3","audio/ride.mp3","audio/squawk.mp3","audio/steam.mp3","audio/track.mp3","audio/whoa.mp3","audio/win.mp3","inter.woff2","game.js"]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('alpine-rail-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
 const cache=await caches.open(cacheName)
 const r=await cache.match(e.request,{ignoreSearch:true})
 if(!r)return fetch(e.request)
 const range=e.request.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/)
 if(!range)return r
 const data=await r.blob(),start=+range[1],end=Math.min(data.size,range[2]?Number(range[2])+1:data.size)
 if(start>=end)return new Response(null,{status:416})
 return new Response(data.slice(start,end),{status:206,headers:{'Content-Range':'bytes '+start+'-'+(end-1)+'/'+data.size,'Accept-Ranges':'bytes','Content-Length':end-start,'Content-Type':data.type}})
 })())
})
