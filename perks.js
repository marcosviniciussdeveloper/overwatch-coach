/* Orientação condicional sobre os efeitos cadastrados; não é ranking de meta. */
(()=>{
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const goals={sobreviver:'Preciso sobreviver',mobilidade:'Preciso alcançar / reposicionar',pressao:'Preciso causar pressão',equipe:'Preciso apoiar a equipe',controle:'Preciso controlar o inimigo'};
const rules=[
 ['sobreviver',/cura|regenera|roubo de vida|vida extra|restaura.*vida|escudos|reducao.*dano/,'Você consegue ativar a cura ou proteção descrita antes de ser eliminado.','Você está isolado ou morre antes de ativar o efeito; ajuste a cobertura primeiro.'],
 ['mobilidade',/velocidade de movimento|mobilidade|levitar|voo|salto|propuls|distancia|alcance.*arpeu/,'Você precisa de acesso ou de uma saída e consegue aproveitar o deslocamento descrito.','Você já alcança o alvo e perde a luta por falta de ajuda ou recursos.'],
 ['pressao',/dano|disparo|municao|recarga|cadencia|dispersao|critico|atravessa|ricochete|energia|calor|velocidade de ataque/,'Você tem janela para acertar e usar o efeito ofensivo ou o recurso descrito.','Você não consegue manter contato, acertar ou ativar a condição da descrição.'],
 ['equipe',/aliad|barreira|kit.*medic/,'Sua equipe consegue aproveitar a proteção ou o apoio descrito.','Seus aliados estão longe ou fora da área de efeito.'],
 ['controle',/repuls|repel|desaceler|atordo|levita.*inimig|empurr/,'Você consegue conectar o controle para criar espaço ou interromper uma entrada.','O alvo evita o efeito ou você gasta o recurso sem ajuda para aproveitar.']
];
const specific={
 'Fortificação Móvel':['Você precisa avançar ou manter disparos durante Fortificar.','Você precisa alcançar uma altura ou pretende avançar sem cobertura.'],
 'Protocolo Defensivo':['O risco da sua luta é cair durante a carga do Rompante Terrano.','O problema acontece antes da suprema; o efeito depende dela.'],
 'Dardo Pesado':['Você consegue acertar Dardo Energético contra paredes ou afastar uma entrada.','Você erra o dardo ou enfrenta lutas abertas sem parede próxima.'],
 'Barreira Protetora':['A equipe precisa de uma barreira para uma janela de exposição.','Você precisa manter o Giro do Dardo em vez de substituí-lo por uma barreira.'],
 'Sistema de Escudo':['Você consegue absorver dano com Matriz e sobreviver para recuperar os escudos.','O dano que mais ameaça você não é absorvido pela Matriz.'],
 'Fusão de Precisão':['Você consegue ativar a redução de dispersão e manter disparos no alvo.','Você precisa mais de sobrevivência e não mantém uma janela de tiro.'],
 'Propulsão Extra':['Você usa Propulsores para acertar uma entrada planejada, preservando uma saída.','Você já está avançando longe demais da equipe.'],
 'Poder da Coelhinha':['Você precisa de uma chance melhor de sobreviver após ejetar ou aproveitar Chamar Mecha.','Seu plano principal precisa funcionar dentro do mecha.'],
 'Alta Tensão':['Você alcança vários alvos com o Tesla e aproveita a mobilidade para acompanhar a luta.','Os inimigos ficam separados ou você entra sem apoio.'],
 'Aterrissagem Pesada':['Você usa Fúria Primata para conectar saltos e controlar alvos.','Você precisa de valor antes de ter a suprema.'],
 'Raio em Cadeia':['Você tem janelas para carregar o disparo secundário contra alvos próximos entre si.','Os alvos se espalham ou você só luta com o disparo primário.'],
 'Barreira Revitalizadora':['Os aliados realmente ocupam o interior da sua barreira.','A barreira fica distante da equipe ou é destruída antes de render cura.'],
 'Impulsos':['Você pratica o deslocamento com o disparo secundário e precisa desse acesso.','A mobilidade extra faz você abandonar a linha de cura.'],
 'Vigilante':['Você protege um aliado que precisa se recuperar ou se mover durante a troca.','Você usa a bolha sem que o aliado aproveite a janela.'],
 'Aquele Tchã':['Você consegue manter o feixe no alvo durante a barreira, com exposição controlada.','Você não consegue alcançar o alvo ou precisa da barreira só para sair.'],
 'Lança Energética':['Vários inimigos se alinham para o feixe atravessar.','Os alvos estão espalhados e você só consegue pressionar um por vez.'],
 'Levitação':['Você precisa reposicionar verticalmente dentro dos limites da habilidade.','Você sobe exposto e perde a cobertura da equipe.'],
 'Ciclo Cinético':['Você absorve projéteis e tem oportunidades reais de usar Acreção depois.','O inimigo não oferece projéteis absorvíveis nessa janela.'],
 'Hiperregeneração':['Você acerta Hiperesferas com consistência e precisa recuperar a barreira.','Você não conecta disparos ou o problema é sua própria posição.'],
 'Impacto Turbo':['Você conecta os acertos exigidos e consegue usar o corpo a corpo com segurança.','Você precisa se expor para ativar o golpe ou joga longe demais.']
};
function explain(perk,goal,context={}){
 const text=normalize(perk.description),matched=rules.filter(r=>r[1].test(text)),tags=matched.map(r=>r[0]);
 if(/aliad/.test(text)&&/cura|regenera|vida/.test(text)&&!/voce|propria|roubo de vida/.test(text)){const index=tags.indexOf('sobreviver');if(index>=0)tags.splice(index,1);}
 const exact={'Barreira Protetora':['sobreviver','equipe'],'Barreira Revitalizadora':['equipe'],'Vigilante':['equipe','mobilidade'],'Hiperregeneração':['sobreviver','equipe']};
 if(exact[perk.name])tags.splice(0,tags.length,...exact[perk.name]);
 const selected=matched.find(r=>r[0]===goal&&tags.includes(goal))||matched.find(r=>tags.includes(r[0]));
 const custom=specific[perk.name];
 const ultimateOnly=['Protocolo Defensivo','Aterrissagem Pesada'].includes(perk.name);
 const unavailable=ultimateOnly&&context.window==='normal';
 return {tags,fit:tags.includes(goal)&&!unavailable,unavailable,ultimateOnly,when:custom?.[0]||selected?.[2]||'Você usa com frequência a habilidade afetada e consegue cumprir a condição descrita.',limit:custom?.[1]||selected?.[3]||'A condição da descrição raramente acontece na sua luta.',basis:custom?'Leitura tática específica':'Triagem pelo efeito descrito'};
}
function recommend(hero,goal,context={}){return ['Menor','Principal'].map(tier=>{const all=(hero.perks||[]).filter(p=>p.tier===tier);return {tier,all,matches:all.filter(p=>explain(p,goal,context).fit)}});}
function availableGoals(hero){return Object.keys(goals).filter(goal=>(hero.perks||[]).some(p=>explain(p,goal).fit));}
window.PERK_COACH={goals,explain,recommend,availableGoals};
})();
