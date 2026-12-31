const CACHE_NAME="ashes-kingdom-v39";
const APP_SHELL=[
 "./",
 "./index.html",
 "./styles.css?v=full-combat-screen-1",
 "./polish.css?v=2",
 "./visual-system.css?v=2",
 "./app.js?v=full-combat-screen-1",
 "./investigation.js?v=2",
 "./manifest.webmanifest",
 "./assets/races.svg",
 "./assets/zlatobor-scene.svg",
 "./assets/forest-scene.svg",
 "./assets/kingdom-map.svg",
 "./assets/creatures.svg",
 "./assets/items.svg",
 "./assets/app-icon.svg"
];
const REQUIRED_SHELL=[
 "./index.html",
 "./styles.css?v=full-combat-screen-1",
 "./polish.css?v=2",
 "./visual-system.css?v=2",
 "./app.js?v=full-combat-screen-1",
 "./investigation.js?v=2"
];

self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await Promise.all(APP_SHELL.map(async url=>{
   try{await cache.add(new Request(url,{cache:"reload"}));}
   catch(error){console.warn("Optional app-shell resource was not cached:",url,error);}
  }));
  const missing=[];
  for(const url of REQUIRED_SHELL){
   if(!await cache.match(url))missing.push(url);
  }
  if(missing.length)throw new Error("Required app-shell resources could not be cached: "+missing.join(", "));
  await self.skipWaiting();
 })());
});

self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys
   .filter(key=>(key.startsWith("ashes-investigation-")||key.startsWith("ashes-kingdom-"))&&key!==CACHE_NAME)
   .map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});

self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;

 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const cached=await cache.match(request);
  if(cached)return cached;

  try{
   const response=await fetch(request);
   if(response&&response.ok){
    try{
     await cache.put(request,response.clone());
    }catch(cacheError){
     console.warn("Runtime cache write failed:",cacheError);
    }
   }
   return response;
  }catch(error){
   if(request.mode==="navigate"){
    const fallback=await cache.match("./index.html")||await cache.match("./");
    if(fallback)return fallback;
   }
   return new Response("This resource is unavailable offline.",{
    status:503,
    statusText:"Service Unavailable",
    headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"}
   });
  }
 })());
});
