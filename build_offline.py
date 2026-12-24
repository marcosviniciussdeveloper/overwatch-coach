"""Gera o cache offline a partir dos arquivos públicos, sem incluir vídeos externos."""
from pathlib import Path
import hashlib,json
root=Path(__file__).parent
names=['index.html','style.css','light.css','data.js','script.js','perks.js','modes.js','maps-data.js','maps.js','pwa.js','manifest.webmanifest']
files=[root/n for n in names]
for folder in ['images','media','fonts','app-icons']:
 files.extend(sorted((root/folder).glob('*')))
version=hashlib.sha256(Path(__file__).read_bytes()+b''.join(p.read_bytes() for p in files)).hexdigest()[:12]
worker='''const CACHE = 'ow-coach-VERSION';
const ASSETS = FILES;
async function saveBatches(cache,paths){for(let i=0;i<paths.length;i+=20)await Promise.all(paths.slice(i,i+20).map(async path=>{const url=new URL(path,self.registration.scope);url.searchParams.set('build',CACHE);const response=await fetch(new Request(url,{cache:'reload'}));if(!response.ok)throw new Error('Resource unavailable');await cache.put(new URL(path,self.registration.scope).href,response);}));}
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await saveBatches(cache,ASSETS);})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('ow-coach-')&&name!==CACHE)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_UPDATE')self.skipWaiting();if(event.data?.type==='PREPARE_OFFLINE')event.waitUntil((async()=>{try{const cache=await caches.open(CACHE);const missing=[];for(const path of ASSETS)if(!await cache.match(path))missing.push(path);if(missing.length)await saveBatches(cache,missing);event.ports[0]?.postMessage({ok:true,count:ASSETS.length})}catch{event.ports[0]?.postMessage({ok:false})}})());});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(event.request.mode==='navigate'){event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match('./index.html')||fetch(event.request)})());return;}
 if(!ASSETS.some(path=>new URL(path,self.registration.scope).pathname===url.pathname))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(event.request,{ignoreSearch:true});if(hit)return hit;const response=await fetch(event.request);if(response.ok)await cache.put(event.request,response.clone());return response})());
});
'''.replace('VERSION',version).replace('FILES',json.dumps(['./'+str(p.relative_to(root)) for p in files]))
(root/'sw.js').write_text(worker)
print('Cache offline:',len(files),'arquivos')
