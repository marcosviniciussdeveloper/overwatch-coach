const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const context={window:{},document:{querySelector(){return {}}}};vm.createContext(context);
for(const f of ['data.js','maps-data.js','perks.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context);
const {HEROES,MAP_GUIDES,PERK_COACH}=context.window;
test('todos os aprimoramentos têm orientação e correspondem a uma escolha por nível',()=>{
 assert.equal(HEROES.length,55);
 for(const h of HEROES)for(const goal of Object.keys(PERK_COACH.goals))for(const group of PERK_COACH.recommend(h,goal)){
  assert.equal(group.all.length,2,h.id+' '+group.tier);
  for(const p of group.all){const a=PERK_COACH.explain(p,goal);assert.ok(a.when&&a.limit);assert.equal(a.fit,a.tags.includes(goal));}
  assert.ok(group.matches.every(p=>group.all.includes(p)));
 }
});
test('Orisa: sobrevivência distingue uma cura condicionada à suprema de mobilidade',()=>{
 const h=HEROES.find(h=>h.id==='orisa');
 assert.equal(PERK_COACH.recommend(h,'sobreviver')[0].matches[0].name,'Protocolo Defensivo');
 assert.equal(PERK_COACH.recommend(h,'mobilidade')[0].matches[0].name,'Fortificação Móvel');
 assert.match(PERK_COACH.explain(h.perks[0],'sobreviver').limit,/suprema/);
});
test('mapas com ataque e defesa têm uma rota própria de defesa por trecho',()=>{
 for(const m of MAP_GUIDES.filter(m=>['Híbrido','Escolta'].includes(m.mode)))for(const phase of m.phases){assert.ok(phase.defense,m.id);assert.notEqual(phase.defense,phase.route);}
});
const source=fs.readFileSync(path.join(root,'maps.js'),'utf8');vm.runInContext(source.replace('window.showMaps=function(){','window.testRecommend=recommend;window.showMaps=function(){'),context);
const recommend=context.window.testRecommend;
test('72 contextos de mapa, trecho e função retornam duas opções válidas e distintas',()=>{
 for(const m of MAP_GUIDES)for(const t of m.phases)for(const role of ['Tanque','Dano','Suporte']){
  const a=recommend(m,t,role,null,null,'inicio','auto','confortavel');
  assert.equal(a.chosen.length,2);assert.notEqual(a.chosen[0].id,a.chosen[1].id);assert.ok(a.chosen.every(h=>h.role===role));
 }
});
test('dificuldade de acesso e confronto não são ocultados pelo domínio informado',()=>{
 const m=MAP_GUIDES[0],current=HEROES.find(h=>h.id==='orisa'),enemy=HEROES.find(h=>h.id==='zarya');
 assert.equal(recommend(m,m.phases[0],'Tanque',current,null,'terreno','auto','aprendendo').style,'dive');
 assert.notEqual(recommend(m,m.phases[0],'Tanque',current,enemy,'tanque','auto','aprendendo').chosen[0].id,'orisa');
 assert.equal(recommend(m,m.phases[0],'Tanque',current,enemy,'execucao','auto','aprendendo').chosen[0].id,'orisa');
});

test('aprimoramento condicionado à suprema não vira indicação direta para luta comum',()=>{
 const h=HEROES.find(h=>h.id==='orisa');
 const common=PERK_COACH.recommend(h,'sobreviver',{window:'normal'})[0];
 const ultimate=PERK_COACH.recommend(h,'sobreviver',{window:'ultimate'})[0];
 assert.equal(common.matches.length,0);
 assert.equal(ultimate.matches[0].name,'Protocolo Defensivo');
 assert.ok(PERK_COACH.explain(h.perks[0],'sobreviver',{window:'normal'}).unavailable);
});
