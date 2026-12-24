const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
function setup(scope) {
 const stores=new Map(),listeners={};let online=true;
 const key=x=>new URL(typeof x==='string'?x:x.url,scope).href;
 const caches={keys:async()=>[...stores.keys()],delete:async name=>stores.delete(name),open:async name=>{if(!stores.has(name))stores.set(name,new Map());const rows=stores.get(name);return {addAll:async paths=>{for(const p of paths){assert.equal(p.cache,'reload');const file=path.join(__dirname,'..',new URL(key(p)).pathname.slice(new URL(scope).pathname.length));rows.set(key(p),new Response(fs.readFileSync(file)));}},match:async(request,options)=>{let url=key(request);if(options?.ignoreSearch)url=url.split('?')[0];return rows.get(url)?.clone();},put:async(request,response)=>rows.set(key(request),response),keys:async()=>[...rows.keys()].map(url=>({url}))}}};
 const self={location:{origin:new URL(scope).origin},registration:{scope},clients:{claim:async()=>{}},skipWaiting:()=>{},addEventListener:(name,fn)=>listeners[name]=fn};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8'),{self,caches,URL,Response,Request,fetch:async request=>{if(!online)throw new Error('offline');assert.equal(request.cache,'reload');const url=new URL(request.url);assert.ok(url.searchParams.has('build'));return new Response(fs.readFileSync(path.join(__dirname,'..',url.pathname.slice(new URL(scope).pathname.length))))}});
 return {stores,caches,listeners,offline:()=>online=false,async install(){let promise;listeners.install({waitUntil:p=>promise=p});await promise;},async request(relative,mode='cors'){let response;listeners.fetch({request:{url:new URL(relative,scope).href,method:'GET',mode},respondWith:p=>response=p});return response&&await response;}};
}
for(const scope of ['https://example.test/','https://example.test/overwatch-coach/'])test('Reabre guias e recursos offline no escopo '+scope,async()=>{
 const app=setup(scope);await app.install();app.offline();
 const html=await app.request('?source=installed','navigate');assert.match(await html.text(),/maps-page/);
 const data=await app.request('data.js?test=1');assert.match(await data.text(),/^window.HEROES = /);
 const maps=await app.request('maps-data.js');assert.match(await maps.text(),/King’s Row/);
 const icon=await app.request('app-icons/icon-192.png');assert.equal((await icon.arrayBuffer()).byteLength>100,true);
 const image=await app.request('images/orisa.png');assert.equal(new Uint8Array(await image.arrayBuffer())[0],137);
 const before=[...app.stores.values()][0].size;assert.ok(before>=571);const perks=await app.request('perks.js');assert.match(await perks.text(),/PERK_COACH/);
});
test('Não intercepta vídeos e sites de terceiros',async()=>{
 const app=setup('https://example.test/');assert.equal(await app.request('https://external.test/video.mp4'),undefined);
});
