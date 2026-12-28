
const cacheName='puck-club-v6',files=['./','./academy.js?v=6','./academy.css?v=6','./app.js?v=6','./index.html','./style.css','./app.js','./lessons.js','./black.ttf','./bold.ttf','./icon.png','./puck.webp','./cones.webp','./board.webp','./ice.webp','./app.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('puck-club-v')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.url===new URL('./weekly.json',self.registration.scope).href&&e.request.method==='GET'){
  e.respondWith(caches.open(cacheName).then(async c=>{
   try{
    const response=await fetch(e.request,{cache:'no-cache'})
    if(response.ok&&Array.isArray(await response.clone().json())){await c.put(e.request,response.clone());return response}
   }catch{}
   return (await c.match(e.request))||Response.error()
  }));return
 }
 if(e.request.method==='GET'&&e.request.url.startsWith(new URL('./vision/',self.registration.scope).href)){
  e.respondWith(caches.open(cacheName).then(async c=>{
   const hit=await c.match(e.request)
   if(hit)return hit
   const res=await fetch(e.request)
   if(res.ok)try{await c.put(e.request,res.clone())}catch{}
   return res
  }));return
 }
 if(e.request.method!=='GET'||!files.some(f=>new URL(f,self.registration.scope).href===e.request.url))return
 e.respondWith(caches.open(cacheName).then(async c=>{
 const cached=await c.match(e.request)
 const fresh=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>cached||Response.error())
 return cached||fresh
 }))
})

