'use strict';
/* Maré Mansa — js/04-quests.js (extraído de pesca.html, sem alterações de lógica) */
/* ============ MISSOES (rebalance v2.3: recompensas em moedas -30%) ============ */
/* v2.8: taper de moedas por nivel (Nv.1 paga 40pct, Nv.2 paga 60pct, Nv.3+ 70pct) */
/* v4.6: taper removido — progressão travava no início (0.8/0.9/1.0) */
function qf(lvl){return lvl<2?0.8:lvl<3?0.9:1.0}
const DAILY_TEMPLATES=[
  {id:'catch_any',gen:(lvl)=>({need:6+lvl,desc:QB('Pesque {n} peixes','Catch {n} fish')}),reward:(lvl)=>({coins:Math.round((15+lvl*4)*qf(lvl)),xp:12+lvl*3}),icon:'🐟'},
  {id:'catch_rar',gen:(lvl)=>({need:2+Math.floor(lvl/3),desc:QB('Capture {n} peixe(s) incomum+','Catch {n} uncommon+ fish')}),reward:(lvl)=>({coins:Math.round((26+lvl*6)*qf(lvl)),xp:20+lvl*4}),icon:'💎'},
  {id:'earn_coins',gen:(lvl)=>({need:80+lvl*30,desc:QB('Venda {n} moedas em peixe (no balde)','Sell {n} coins in fish (bucket)')}),reward:(lvl)=>({coins:Math.round((18+lvl*4)*qf(lvl)),xp:16+lvl*3}),icon:'💰'},
  {id:'catch_species',gen:(lvl)=>({need:2,desc:QB('Pesque em {n} cenários diferentes','Fish in {n} different scenarios')}),reward:(lvl)=>({coins:Math.round((22+lvl*5)*qf(lvl)),xp:18+lvl*3}),icon:'🧭'},
  {id:'no_miss',gen:(lvl)=>({need:5,desc:QB('Fisgue {n} peixes sem errar a fisgada','Hook {n} fish without missing')}),reward:(lvl)=>({coins:Math.round((30+lvl*6)*qf(lvl)),xp:24+lvl*4}),icon:'🎯'},
  {id:'big_fish',gen:(lvl)=>({need:1,desc:QB('Capture um peixe de 3kg+','Catch a 3kg+ fish')}),reward:(lvl)=>({coins:Math.round((34+lvl*8)*qf(lvl)),xp:22+lvl*4}),icon:'⚖️'},
  {id:'combo',gen:(lvl)=>({need:1,desc:QB('Alcance um combo x3','Reach a x3 combo')}),reward:(lvl)=>({coins:Math.round((38+lvl*8)*qf(lvl)),xp:24+lvl*5}),icon:'🔥'},
  {id:'sell_fish',gen:(lvl)=>({need:8,desc:QB('Venda {n} peixes no balde','Sell {n} fish in the bucket')}),reward:(lvl)=>({coins:Math.round((20+lvl*5)*qf(lvl)),xp:16+lvl*3}),icon:'🪣'},
  {id:'use_bait',gen:(lvl)=>({need:6,desc:QB('Gaste {n} iscas fisgando','Spend {n} baits hooking')}),reward:(lvl)=>({coins:Math.round((16+lvl*4)*qf(lvl)),xp:14+lvl*3}),icon:'🐛'},
  {id:'night_fish',gen:(lvl)=>({need:1,desc:QB('Capture 1 peixe à noite','Catch 1 fish at night')}),reward:(lvl)=>({coins:Math.round((30+lvl*7)*qf(lvl)),xp:22+lvl*4}),icon:'🌙'},
  {id:'golden_catch',gen:(lvl)=>({need:1,desc:QB('Capture 1 peixe na Hora Dourada','Catch 1 fish at Golden Hour')}),reward:(lvl)=>({coins:Math.round((30+lvl*7)*qf(lvl)),xp:24+lvl*4}),icon:'🌅'},
  {id:'fresh_catch',gen:(lvl)=>({need:4,desc:QB('Capture {n} peixes de água doce (Lagoa/Rio)','Catch {n} freshwater fish (Pond/River)')}),reward:(lvl)=>({coins:Math.round((18+lvl*4)*qf(lvl)),xp:14+lvl*3}),icon:'🏠'},
  {id:'first_cast',gen:(lvl)=>({need:8,desc:QB('Lance a linha {n} vezes','Cast the line {n} times')}),reward:(lvl)=>({coins:Math.round((10+lvl*3)*qf(lvl)),xp:10+lvl*2}),icon:'🎣'},
  {id:'perfect_hook',gen:(lvl)=>({need:4,desc:QB('Fisgue {n} peixes sem cortar a linha','Hook {n} fish without cutting the line')}),reward:(lvl)=>({coins:Math.round((24+lvl*5)*qf(lvl)),xp:18+lvl*3}),icon:'⚡'},
  {id:'album_new',gen:(lvl)=>({need:2,desc:QB('Descubra {n} espécies novas no álbum','Discover {n} new album species')}),reward:(lvl)=>({coins:Math.round((28+lvl*6)*qf(lvl)),xp:22+lvl*4}),icon:'📖'},
  {id:'trophy_catch',gen:(lvl)=>({need:1,desc:QB('Guarde 1 troféu na galeria','Save 1 trophy to the gallery')}),reward:(lvl)=>({coins:Math.round((24+lvl*5)*qf(lvl)),xp:18+lvl*4}),icon:'🏆'},
  {id:'heavy_bag',gen:(lvl)=>({need:8,desc:QB('Some {n} kg em peixes no dia','Total {n} kg of fish today')}),reward:(lvl)=>({coins:Math.round((26+lvl*6)*qf(lvl)),xp:20+lvl*4}),icon:'⚖️'},
  {id:'early_bird',gen:(lvl)=>({need:1,desc:QB('Capture 1 peixe de manhã (Dia)','Catch 1 fish in the morning (Day)')}),reward:(lvl)=>({coins:Math.round((16+lvl*4)*qf(lvl)),xp:14+lvl*3}),icon:'🌞'},
];
const WEEKLY_TEMPLATES=[
  {id:'w_catch20',gen:(lvl)=>({need:20+lvl*2,desc:QB('Pesque {n} peixes na semana','Catch {n} fish this week')}),reward:(lvl)=>({coins:Math.round((150+lvl*30)*qf(lvl)),xp:120+lvl*24}),icon:'🎣'},
  {id:'w_new3',gen:(lvl)=>({need:3,desc:QB('Descubra {n} novas espécies','Discover {n} new species')}),reward:(lvl)=>({coins:Math.round((190+lvl*38)*qf(lvl)),xp:140+lvl*28}),icon:'📖'},
  {id:'w_rare5',gen:(lvl)=>({need:2,desc:QB('Capture {n} peixes raros','Catch {n} rare fish')}),reward:(lvl)=>({coins:Math.round((170+lvl*34)*qf(lvl)),xp:130+lvl*24}),icon:'💎'},
  {id:'w_legend',gen:(lvl)=>({need:1,desc:QB('Fisgue um peixe LENDÁRIO','Hook a LEGENDARY fish')}),reward:(lvl)=>({coins:Math.round((300+lvl*60)*qf(lvl)),xp:240+lvl*48}),icon:'👑'},
  {id:'w_earn',gen:(lvl)=>({need:700+lvl*170,desc:QB('Venda {n} moedas em peixe','Sell {n} coins in fish')}),reward:(lvl)=>({coins:Math.round((220+lvl*45)*qf(lvl)),xp:160+lvl*32}),icon:'💰'},
  {id:'w_album8',gen:(lvl)=>({need:8,desc:QB('Tenha {n} espécies no álbum','Own {n} album species')}),reward:(lvl)=>({coins:Math.round((200+lvl*40)*qf(lvl)),xp:150+lvl*30}),icon:'📚'},
  {id:'w_mar',gen:(lvl)=>({need:3,desc:QB('Capture {n} peixes de água salgada (Mar)','Catch {n} saltwater fish (Sea)')}),reward:(lvl)=>({coins:Math.round((210+lvl*42)*qf(lvl)),xp:150+lvl*30}),icon:'⚓'},
  {id:'w_baits',gen:(lvl)=>({need:10,desc:QB('Gaste {n} iscas fisgando na semana','Spend {n} baits hooking this week')}),reward:(lvl)=>({coins:Math.round((140+lvl*28)*qf(lvl)),xp:110+lvl*22}),icon:'🐛'},
  {id:'w_combo5',gen:(lvl)=>({need:2,desc:QB('Alcance combo x3 {n} vezes na semana','Reach x3 combo {n} times this week')}),reward:(lvl)=>({coins:Math.round((180+lvl*36)*qf(lvl)),xp:130+lvl*26}),icon:'🔥'},
  {id:'w_record',gen:(lvl)=>({need:2,desc:QB('Bata {n} recordes pessoais de peso','Beat {n} personal weight records')}),reward:(lvl)=>({coins:Math.round((190+lvl*38)*qf(lvl)),xp:140+lvl*28}),icon:'📏'},
  {id:'w_trophy',gen:(lvl)=>({need:2,desc:QB('Guarde {n} troféus na galeria','Save {n} trophies to the gallery')}),reward:(lvl)=>({coins:Math.round((170+lvl*34)*qf(lvl)),xp:130+lvl*26}),icon:'🏆'},
  {id:'w_traveler',gen:(lvl)=>({need:3,desc:QB('Pesque em {n} cenários na semana','Fish in {n} scenarios this week')}),reward:(lvl)=>({coins:Math.round((180+lvl*36)*qf(lvl)),xp:135+lvl*27}),icon:'🧭'},
];
// v2.4: mensais — pool próprio, 3 ativas por mês, recompensa ~2.5x semanal (cap da inflação: só 3/mês)
const MONTHLY_TEMPLATES=[
  {id:'m_marathon',gen:(lvl)=>({need:60+lvl*6,desc:QB('Pesque {n} peixes no mês','Catch {n} fish this month')}),reward:(lvl)=>({coins:Math.round((400+lvl*80)*0.7),xp:320+lvl*60}),icon:'🎣'},
  {id:'m_legend2',gen:(lvl)=>({need:2,desc:QB('Capture {n} LENDÁRIOS no mês','Catch {n} LEGENDARIES this month')}),reward:(lvl)=>({coins:Math.round((520+lvl*100)*0.7),xp:420+lvl*80}),icon:'👑'},
  {id:'m_album15',gen:(lvl)=>({need:15,desc:QB('Tenha {n} espécies no álbum','Own {n} album species')}),reward:(lvl)=>({coins:Math.round((460+lvl*90)*0.7),xp:360+lvl*70}),icon:'📚'},
  {id:'m_fortune',gen:(lvl)=>({need:2500+lvl*600,desc:QB('Venda {n} moedas em peixe no mês','Sell {n} coins in fish this month')}),reward:(lvl)=>({coins:Math.round((480+lvl*95)*0.7),xp:380+lvl*75}),icon:'💰'},
  {id:'m_big5',gen:(lvl)=>({need:5,desc:QB('Capture {n} peixes de 5kg+ no mês','Catch {n} 5kg+ fish this month')}),reward:(lvl)=>({coins:Math.round((430+lvl*85)*0.7),xp:340+lvl*66}),icon:'⚖️'},
  {id:'m_trophy5',gen:(lvl)=>({need:5,desc:QB('Guarde {n} troféus no mês','Save {n} trophies this month')}),reward:(lvl)=>({coins:Math.round((410+lvl*80)*0.7),xp:330+lvl*64}),icon:'🏆'},
];
function questDesc(q){const t=DAILY_TEMPLATES.concat(WEEKLY_TEMPLATES).concat(typeof MONTHLY_TEMPLATES!=='undefined'?MONTHLY_TEMPLATES:[]).find(x=>x.id===q.tplId);if(!t)return q.desc;try{return t.gen(1).desc(q.need)}catch(e){return q.desc}}
const CONTRACT_TEMPLATES=[
  {id:'ze_surubim',name:'O pedido do Zé',enName:"Zé's Order",desc:'O Zé quer um Surubim de 8kg+. Ele paga bem.',enDesc:'Zé wants a Surubim over 8kg. He pays well.',goal:{type:'species',species:'surubim',minWeight:8},reward:{coins:400,xp:160},icon:'🐟'},
  {id:'ze_dourado',name:'O Dourado do Zé',enName:"Zé's Golden",desc:'Traz um Dourado Imperial. O Zé quer provar a lenda.',enDesc:'Bring an Imperial Golden. Zé wants to taste the legend.',goal:{type:'species',species:'dourado'},reward:{coins:650,xp:280,rod:'lendaria'},icon:'👑'},
  {id:'ze_tubarao',name:'Desafio do Mar',enName:'Sea Challenge',desc:'Encare o Tubarão Branco. O Zé duvida que você consiga.',enDesc:'Face the Great White. Zé doubts you can.',goal:{type:'species',species:'tubarao'},reward:{coins:1000,xp:420},icon:'🦈'},
  {id:'ze_10',name:'Prova de resistência',enName:'Endurance Trial',desc:'Capture 10 peixes em qualquer cenário.',enDesc:'Catch 10 fish in any scenario.',goal:{type:'catch_n',n:10},reward:{coins:150,xp:80},icon:'🎣'},
  {id:'ze_money',name:'Encher o cofre',enName:'Fill the Vault',desc:'Venda 1200 moedas em peixe. O Zé investe em quem produz.',enDesc:'Sell 1200 coins in fish. Zé backs producers.',goal:{type:'coins',n:1200},reward:{coins:700,xp:320},icon:'💰'},
  {id:'ze_atum',name:'Sushi do Zé',enName:"Zé's Sushi",desc:'Traz um Atum de 5kg+ do Mar Aberto.',enDesc:'Bring a 5kg+ Tuna from the Open Sea.',goal:{type:'species',species:'atum',minWeight:5},reward:{coins:450,xp:200},icon:'🍣'},
  {id:'ze_jau',name:'Monstro do poço',enName:'Pit Monster',desc:'Um Jaú de 12kg+ do Rio. Linha forte e paciência.',enDesc:'A 12kg+ Jau from the River. Strong line and patience.',goal:{type:'species',species:'jau',minWeight:12},reward:{coins:600,xp:260},icon:'🌊'},
  {id:'ze_espadarte',name:'Duelo no mar',enName:'Sea Duel',desc:'Espadarte acima de 8kg. O Zé paga sem chorar.',enDesc:'Swordfish over 8kg. Zé pays no questions asked.',goal:{type:'species',species:'espadarte',minWeight:8},reward:{coins:750,xp:320},icon:'🗡️'},
  {id:'ze_pirarucu',name:'Respiro de gigante',enName:'Giant Breath',desc:'Um Pirarucu de 50kg+ da Lagoa. Traga ajuda.',enDesc:'A 50kg+ Arapaima from the Pond. Bring help.',goal:{type:'species',species:'pirarucu',minWeight:50},reward:{coins:800,xp:350},icon:'🐟'},
  {id:'ze_50',name:'Cesto cheio',enName:'Full Basket',desc:'Capture 25 peixes em qualquer cenário.',enDesc:'Catch 25 fish in any scenario.',goal:{type:'catch_n',n:25},reward:{coins:300,xp:150},icon:'🧺'},
  {id:'ze_album20',name:'Olho de biólogo',enName:'Biologist Eye',desc:'Tenha 20 espécies no álbum.',enDesc:'Own 20 album species.',goal:{type:'album_n',n:20},reward:{coins:550,xp:260},icon:'📖'},
  {id:'ze_lenda_mar',name:'Lenda do alto mar',enName:'High Seas Legend',desc:'Traz um Marlim-Azul do Alto Mar.',enDesc:'Bring a Blue Marlin from the High Seas.',goal:{type:'species',species:'marlim'},reward:{coins:950,xp:400},icon:'👑'},
  {id:'ze_corvina',name:'Corvina da pedra',enName:'Rock Croaker',desc:'Uma Corvina de 4kg+ do Mar. O Zé faz moqueca.',enDesc:'A 4kg+ Croaker from the Sea. Zé makes stew.',goal:{type:'species',species:'corvina',minWeight:4},reward:{coins:380,xp:170},icon:'🍲'},
  {id:'ze_noite10',name:'Turno da noite',enName:'Night Shift',desc:'Capture 10 peixes à noite.',enDesc:'Catch 10 fish at night.',goal:{type:'catch_night',n:10},reward:{coins:420,xp:200},icon:'🌙'},
  {id:'ze_recife',name:'Tesouro do recife',enName:'Reef Treasure',desc:'Uma Garoupa de 6kg+ do Recife de Coral.',enDesc:'A 6kg+ Grouper from the Coral Reef.',goal:{type:'species',species:'garoupa',minWeight:6},reward:{coins:650,xp:280},icon:'🏝️'},
];
function cName(c){if(!c)return '';if(c.tplId){const t=CONTRACT_TEMPLATES.find(x=>x.id===c.tplId);if(t)return (lang()==='en'&&t.enName)?t.enName:t.name}return c.name||''}
function cDesc(c){if(!c)return '';if(c.tplId){const t=CONTRACT_TEMPLATES.find(x=>x.id===c.tplId);if(t)return (lang()==='en'&&t.enDesc)?t.enDesc:t.desc}return c.desc||''}
function contractStepsHTML(c){
  const g=c.goal;if(!g)return '';
  const B1='<b>1.</b> ',B2='<b>2.</b> ',B3='<b>3.</b> ';
  if(g.type==='species'){
    const sp=SPECIES.find(x=>x.id===g.species);
    const loc=sp?((sp.loc||[]).map(id=>{const l=LOCATIONS.find(x=>x.id===id);return l?(l.icon+' '+locName(l)):''}).filter(Boolean).join(', ')):'';
    const best=SV.best[g.species];
    const need=g.minWeight?(tr('ct.need')+': '+fmt(g.minWeight)+' kg'):'';
    const cur=(best!=null)?(tr('ct.best')+': '+fmt(best)+' kg'):'';
    return '<div class="csteps"><div class="st">'+tr('ct.how')+'</div>'+
      '<div>'+B1+tr('ct.step1')+' <b>'+loc+'</b></div>'+
      '<div>'+B2+tr('ct.step2')+' <b>'+(sp?spName(sp):g.species)+(g.minWeight?' (+'+fmt(g.minWeight)+' kg)':'')+'</b></div>'+
      '<div>'+B3+tr('ct.step3')+'</div>'+
      ((need||cur)?'<div class="cprog">'+cur+(cur&&need?' • ':'')+need+'</div>':'')+'</div>';
  }
  if(g.type==='catch_n')return '<div class="csteps"><div class="st">'+tr('ct.how')+'</div><div>'+B1+tr('ct.anywhere')+'</div><div>'+B2+c.progress+' / '+g.n+'</div></div>';
  if(g.type==='catch_night')return '<div class="csteps"><div class="st">'+tr('ct.how')+'</div><div>'+B1+tr('ct.night')+'</div><div>'+B2+c.progress+' / '+g.n+'</div></div>';
  if(g.type==='album_n')return '<div class="csteps"><div class="st">'+tr('ct.how')+'</div><div>'+B1+tr('ct.album')+'</div><div>'+B2+SPECIES.filter(s=>SV.disc[s.id]).length+' / '+g.n+'</div></div>';
  if(g.type==='coins')return '<div class="csteps"><div class="st">'+tr('ct.how')+'</div><div>'+B1+tr('ct.sell')+' '+g.n+'</div><div>'+B2+SV.coins+' / '+g.n+'</div></div>';
  return '';
}
let lastContractIdx=-1;
function todayKey(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function weekKey(){const d=new Date();const onejan=new Date(d.getFullYear(),0,1);const week=Math.ceil(((d-onejan)/86400000+onejan.getDay()+1)/7);return d.getFullYear()+'-W'+week}
function makeQuestInstance(tpl,scope){
  const g=tpl.gen(SV.level);const r=tpl.reward(SV.level);
  return{id:tpl.id+'_'+Math.random().toString(36).slice(2,7),tplId:tpl.id,scope,name:tpl.name||tpl.id,desc:g.desc(g.need),icon:tpl.icon,need:g.need,progress:0,reward:r,claimed:false,createdAt:Date.now()};
}
// v2.5: força reroll único quando o pool de missões muda (senão save antigo mantém as 4 antigas até amanhã)
const QUESTS_VER=28;
function questVersionGuard(){
  try{
    if(!SV.quests)SV.quests={};
    if(SV.quests.ver===QUESTS_VER)return;
    SV.quests.ver=QUESTS_VER;
    // preserva contratos de garrafa não entregues (só missão diária/semanal/mensal reseta)
    const keepC=(Array.isArray(SV.quests.contracts)?SV.quests.contracts:[]).filter(c=>c&&!c.claimed);
    SV.quests.dailyKey='';SV.quests.daily=[];
    SV.quests.weeklyKey='';SV.quests.weekly=[];
    SV.quests.monthlyKey='';SV.quests.monthly=[];
    SV.quests.contract=null;SV.quests.contracts=keepC;
  }catch(e){}
}
function refreshDailyQuestsIfNeeded(){
  questVersionGuard();
  const key=todayKey();
  if(SV.quests.dailyKey===key&&SV.quests.daily.length)return;
  SV.quests.dailyKey=key;SV.quests.daily=[];
  // filtra metas impossíveis no nível atual (2º cenário exige Nv.3+Bike)
  let poolD=[...DAILY_TEMPLATES];
  if(SV.level<3)poolD=poolD.filter(t=>t.id!=='catch_species');
  const shuffled=poolD.sort(()=>Math.random()-0.5).slice(0,5);
  for(const t of shuffled)SV.quests.daily.push(makeQuestInstance(t,'daily'));
  save();showToast('📔 '+tr('msg.dailyNew'));updateJournalBadge();
}
function monthKey(){const d=new Date();return d.getFullYear()+'-M'+(d.getMonth()+1)}
function refreshMonthlyQuestsIfNeeded(){
  if(typeof MONTHLY_TEMPLATES==='undefined')return;
  questVersionGuard();
  const key=monthKey();
  if(SV.quests.monthlyKey===key&&SV.quests.monthly&&SV.quests.monthly.length)return;
  SV.quests.monthlyKey=key;SV.quests.monthly=[];
  // filtra metas impossíveis pro nível atual (lendário/album alto) p/ não travar o mês
  let pool=[...MONTHLY_TEMPLATES];
  if(SV.level<5)pool=pool.filter(t=>t.id!=='m_legend2');
  if(SV.level<3)pool=pool.filter(t=>t.id!=='m_big5');
  if(SPECIES.filter(s=>SV.disc[s.id]).length<8)pool=pool.filter(t=>t.id!=='m_album15');
  if(!pool.length)pool=[...MONTHLY_TEMPLATES];
  const shuffled=pool.sort(()=>Math.random()-0.5).slice(0,3);
  for(const t of shuffled)SV.quests.monthly.push(makeQuestInstance(t,'monthly'));
  save();showToast('📆 '+tr('msg.monthlyNew'));updateJournalBadge();
}
function refreshWeeklyQuestsIfNeeded(){
  questVersionGuard();
  const key=weekKey();
  if(SV.quests.weeklyKey===key&&SV.quests.weekly.length)return;
  SV.quests.weeklyKey=key;SV.quests.weekly=[];
  // filtra metas impossíveis no nível atual (Mar exige Nv.5+Canoa)
  let poolW=[...WEEKLY_TEMPLATES];
  if(SV.level<5)poolW=poolW.filter(t=>t.id!=='w_mar'&&t.id!=='w_traveler');
  const shuffled=poolW.sort(()=>Math.random()-0.5).slice(0,4);
  for(const t of shuffled)SV.quests.weekly.push(makeQuestInstance(t,'weekly'));
  save();showToast('📔 '+tr('msg.weeklyNew'));updateJournalBadge();
}
// v2.4: só rola contrato viável pro nível/álbum do jogador (evita mês travado com meta impossível)
function contractPool(){
  return CONTRACT_TEMPLATES.filter(t=>{
    const g=t.goal;
    if(g.type==='species'){
      const sp=SPECIES.find(s=>s.id===g.species);
      if(!sp)return false;
      const minLv=Math.min(...sp.loc.map(id=>{const l=LOCATIONS.find(x=>x.id===id);return l?l.unlockLevel:1}));
      if(SV.level<minLv-2)return false;
    }
    if(g.type==='album_n'&&SPECIES.filter(s=>SV.disc[s.id]).length<Math.floor(g.n/2))return false;
    return true;
  });
}
function contractsList(){
  if(!Array.isArray(SV.quests.contracts)){
    SV.quests.contracts = SV.quests.contract ? [SV.quests.contract] : [];
  }
  return SV.quests.contracts;
}
function contractTarget(){return 3} // v2.5: 3 contratos ativos simultâneos
// v2.6: contratos vêm de GARRAFAS fisgadas — não são mais sorteados sozinhos
function contractsOpenSlots(){return Math.max(0,contractTarget()-contractsList().length)}
function makeContractInstance(t){
  return {id:t.id+'_'+Math.random().toString(36).slice(2,6),tplId:t.id,name:t.name,desc:t.desc,icon:t.icon,goal:t.goal,reward:t.reward,progress:0,claimed:false};
}
function rollContract(){
  const list=contractsList();
  if(contractsOpenSlots()<=0)return null;
  const pool=contractPool();
  const cand=(pool.length?pool:CONTRACT_TEMPLATES).filter(t=>!list.some(c=>c.tplId===t.id&&!c.claimed));
  const src=cand.length?cand:(pool.length?pool:CONTRACT_TEMPLATES);
  const t=src[Math.floor(Math.random()*src.length)];
  lastContractIdx=t?t.id:lastContractIdx;
  const inst=makeContractInstance(t);
  list.push(inst);
  save();
  return inst;
}
function refreshContractsIfNeeded(){
  // v2.6: só limpa contratos já entregues; novos contratos só entram via garrafa
  const list=contractsList();
  const keep=list.filter(c=>!c.claimed);
  if(keep.length!==list.length){SV.quests.contracts=keep;save();}
}
function updateJournalBadge(){
  const n=countClaimable();const b=$('journalBadge');
  if(n>0){b.textContent=n;b.classList.remove('hidden')}else b.classList.add('hidden');
  try{if(typeof paintTabBadges==='function')paintTabBadges()}catch(e){}
}
function countClaimable(){
  let n=0;
  for(const q of SV.quests.daily)if(q.progress>=q.need&&!q.claimed)n++;
  for(const q of SV.quests.weekly)if(q.progress>=q.need&&!q.claimed)n++;
  if(SV.quests.monthly)for(const q of SV.quests.monthly)if(q.progress>=q.need&&!q.claimed)n++;
  for(const c of contractsList())if(c&&!c.claimed&&c.progress>=1)n++;
  return n;
}
function isNightT(){try{return dayT>0.62||dayT<0.14}catch(e){return false}}
function isGoldenT(){try{if(typeof isGolden==='function')return isGolden(dayT);return dayT>=0.40&&dayT<0.64}catch(e){return false}}
function isMorningT(){try{return dayT>=0.10&&dayT<0.40}catch(e){return false}}
function onCatch(sp,weight,locId){
  // v2.6: garrafa com bilhete -> abre um contrato novo do Zé
  if(sp&&sp.id==='garrafa'){
    const inst=(typeof rollContract==='function')?rollContract():null;
    if(inst){showMsg(tr('msg.bottle'),'gold');showToast('🫙 '+tr('msg.bottleGot')+cName(inst));}
    else showMsg(tr('msg.bottleFull'),'');
  }
  for(const q of SV.quests.daily){
    if(q.claimed)continue;
    if(q.tplId==='catch_any')q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='catch_rar'&&sp.rar>=2)q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='big_fish'&&weight>=3)q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='catch_species'){q._locs=q._locs||{};q._locs[locId]=true;q.progress=Math.min(q.need,Object.keys(q._locs).length)}
    if(q.tplId==='no_miss')q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='perfect_hook')q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='night_fish'&&isNightT())q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='golden_catch'&&isGoldenT())q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='early_bird'&&isMorningT())q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='fresh_catch'&&(locId==='lagoa'||locId==='rio'))q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='heavy_bag')q.progress=Math.min(q.need,q.progress+weight);
  }
  for(const q of SV.quests.weekly){
    if(q.claimed)continue;
    if(q.tplId==='w_catch20')q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='w_rare5'&&sp.rar>=4)q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='w_legend'&&sp.rar===5)q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='w_album8')q.progress=Math.min(q.need,SPECIES.filter(s=>SV.disc[s.id]).length);
    if(q.tplId==='w_mar'&&isSea(locId))q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='w_traveler'){q._locs=q._locs||{};q._locs[locId]=true;q.progress=Math.min(q.need,Object.keys(q._locs).length)}
    if(q.tplId==='w_record'&&isRecordCatch())q.progress=Math.min(q.need,q.progress+1);
  }
  if(SV.quests.monthly)for(const q of SV.quests.monthly){
    if(q.claimed)continue;
    if(q.tplId==='m_marathon')q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='m_legend2'&&sp.rar===5)q.progress=Math.min(q.need,q.progress+1);
    if(q.tplId==='m_album15')q.progress=Math.min(q.need,SPECIES.filter(s=>SV.disc[s.id]).length);
    if(q.tplId==='m_big5'&&weight>=5)q.progress=Math.min(q.need,q.progress+1);
  }
  for(const c of contractsList()){
    if(!c||c.claimed)continue;
    const g=c.goal;
    if(g.type==='species'&&g.species===sp.id){
      if(!g.minWeight||weight>=g.minWeight)c.progress=1;
      else if(!c._nearMissed){c._nearMissed=true;try{save()}catch(e){}showToast('🐟 '+tr('ct.almost')+' '+spName(sp)+' '+fmt(weight)+' kg ('+tr('ct.need')+' '+fmt(g.minWeight)+' kg)')}
    }
    if(g.type==='catch_n')c.progress=Math.min(g.n,c.progress+1);
    if(g.type==='catch_night'&&isNightT())c.progress=Math.min(g.n,c.progress+1);
    if(g.type==='album_n')c.progress=Math.min(g.n,SPECIES.filter(s=>SV.disc[s.id]).length);
  }
  checkQuestCompletions();
}
function isRecordCatch(){try{return window.__lastRecord===true}catch(e){return false}}
function onNewSpecies(){
  for(const q of SV.quests.daily){if(!q.claimed&&q.tplId==='album_new')q.progress=Math.min(q.need,q.progress+1)}
  for(const q of SV.quests.weekly){if(!q.claimed&&q.tplId==='w_new3')q.progress=Math.min(q.need,q.progress+1)}for(const q of SV.quests.weekly){if(!q.claimed&&q.tplId==='w_album8')q.progress=Math.min(q.need,SPECIES.filter(s=>SV.disc[s.id]).length)}
  if(SV.quests.monthly)for(const q of SV.quests.monthly){if(!q.claimed&&q.tplId==='m_album15')q.progress=Math.min(q.need,SPECIES.filter(s=>SV.disc[s.id]).length)}
  for(const cc of contractsList()){if(cc&&!cc.claimed&&cc.goal.type==='album_n')cc.progress=Math.min(cc.goal.n,SPECIES.filter(s=>SV.disc[s.id]).length)}
  checkQuestCompletions()
}
function onSellFish(count,total){
  for(const q of SV.quests.daily){
    if(q.claimed)continue;
    if(q.tplId==='earn_coins')q.progress=Math.min(q.need,q.progress+total);
    if(q.tplId==='sell_fish')q.progress=Math.min(q.need,q.progress+count);
  }
  for(const q of SV.quests.weekly){if(!q.claimed&&q.tplId==='w_earn')q.progress=Math.min(q.need,q.progress+total)}
  if(SV.quests.monthly)for(const q of SV.quests.monthly){if(!q.claimed&&q.tplId==='m_fortune')q.progress=Math.min(q.need,q.progress+total)}
  for(const c of contractsList()){if(c&&!c.claimed&&c.goal.type==='coins')c.progress=Math.min(c.goal.n,SV.coins)}
  checkQuestCompletions();
}
function onBaitSpent(n){
  for(const q of SV.quests.daily){if(!q.claimed&&q.tplId==='use_bait')q.progress=Math.min(q.need,q.progress+(n||1))}
  for(const q of SV.quests.weekly){if(!q.claimed&&q.tplId==='w_baits')q.progress=Math.min(q.need,q.progress+(n||1))}
  checkQuestCompletions();
}
function onCoinsEarned(n,pending){
  for(const q of SV.quests.daily){if(!q.claimed&&q.tplId==='earn_coins')q.progress=Math.min(q.need,q.progress+n)}
  for(const q of SV.quests.weekly){if(!q.claimed&&q.tplId==='w_earn')q.progress=Math.min(q.need,q.progress+n)}
  if(SV.quests.monthly)for(const q of SV.quests.monthly){if(!q.claimed&&q.tplId==='m_fortune')q.progress=Math.min(q.need,q.progress+n)}
  for(const c of contractsList()){if(c&&!c.claimed&&c.goal.type==='coins')c.progress=Math.min(c.goal.n,SV.coins+(pending?n:0))}
  checkQuestCompletions();
}
function onCombo(level){if(level>=3){for(const q of SV.quests.daily){if(!q.claimed&&q.tplId==='combo')q.progress=q.need}for(const q of SV.quests.weekly){if(!q.claimed&&q.tplId==='w_combo5')q.progress=Math.min(q.need,q.progress+1)}}checkQuestCompletions()}
function onFailedHook(){for(const q of SV.quests.daily){if(!q.claimed&&q.tplId==='no_miss')q.progress=0}for(const q of SV.quests.daily){if(!q.claimed&&q.tplId==='perfect_hook')q.progress=0}}
function onCast(){for(const q of SV.quests.daily){if(!q.claimed&&q.tplId==='first_cast')q.progress=Math.min(q.need,q.progress+1)}checkQuestCompletions()}
function onTrophySaved(){for(const q of SV.quests.daily){if(!q.claimed&&q.tplId==='trophy_catch')q.progress=Math.min(q.need,q.progress+1)}for(const q of SV.quests.weekly){if(!q.claimed&&q.tplId==='w_trophy')q.progress=Math.min(q.need,q.progress+1)}if(SV.quests.monthly)for(const q of SV.quests.monthly){if(!q.claimed&&q.tplId==='m_trophy5')q.progress=Math.min(q.need,q.progress+1)}checkQuestCompletions()}
function checkQuestCompletions(){
  // v2.7: silencioso — sem toast/som; o resgate aparece só no badge do Diário
  let changed=false;
  for(const q of SV.quests.daily){if(!q.claimed&&q.progress>=q.need&&!q._notified){q._notified=true;changed=true}}
  for(const q of SV.quests.weekly){if(!q.claimed&&q.progress>=q.need&&!q._notified){q._notified=true;changed=true}}
  if(SV.quests.monthly)for(const q of SV.quests.monthly){if(!q.claimed&&q.progress>=q.need&&!q._notified){q._notified=true;changed=true}}
  for(const c of contractsList()){if(c&&!c.claimed&&c.progress>=1&&!c._notified){c._notified=true;changed=true}}
  if(changed){save();updateJournalBadge()}
}
function claimQuest(q){
  if(q.claimed||q.progress<q.need)return;
  q.claimed=true;const r=q.reward;
  SV.coins+=r.coins||0;
  if(r.xp)addXP(r.xp);
  if(r.rod)unlockRod(r.rod);
  SV.stats.questsCompleted=(SV.stats.questsCompleted||0)+1;
  if(SV.stats.questsCompleted>=1)awardAch('quest1');
  if(SV.stats.questsCompleted>=10)awardAch('quest10');
  if(q.scope==='contract')awardAch('contract1');
  save();setCoins();AU.questClaim();
  showToast('🎁 '+tr('msg.qDone')+((r.coins||0)+tr('msg.moedas')+(r.xp||0)+tr('msg.xp')+(r.rod?tr('msg.newRodBonus'):'')));
  updateJournalBadge();renderJournal();
}
function claimContract(idxOrObj){
  const list=contractsList();
  const c=(idxOrObj&&typeof idxOrObj==='object')?idxOrObj:list.find(x=>x.progress>=1&&!x.claimed);
  if(!c||c.claimed||c.progress<1)return;
  c.claimed=true;
  SV.coins+=c.reward.coins||0;addXP(c.reward.xp||0);
  if(c.reward.rod)unlockRod(c.reward.rod);
  SV.stats.contractsCompleted=(SV.stats.contractsCompleted||0)+1;
  refreshContractsIfNeeded(); // v2.6: remove o entregue na hora (novo contrato só vem em garrafa)
  save();setCoins();AU.questClaim();
  showToast('📜 '+tr('msg.contractDone')+(c.reward.coins||0)+tr('msg.contractNew'));
  setTimeout(()=>{
    renderJournal();updateJournalBadge();
    if(contractsOpenSlots()>0)showToast('🫙 '+tr('msg.needBottle'));
  },600);
}
/* ============ TEMPORADA (rebalance v2.3: tiers mais altos) ============ */
const SEASON_DAYS=14;
const SEASON_VER=1;
const SEASON_TIERS=[
  {id:'bronze',name:'Bronze',en:'Bronze',pt:200,reward:{coins:100,xp:80}},
  {id:'prata',name:'Prata',en:'Silver',pt:400,reward:{coins:250,xp:150}},
  {id:'ouro',name:'Ouro',en:'Gold',pt:800,reward:{coins:600,xp:300,rod:'ze'}},
  {id:'lendario',name:'Lendário',en:'Legendary',pt:1600,reward:{coins:1500,xp:800,rod:'lendaria'}},
];
function currentSeasonNumber(){const d=new Date();const start=new Date(d.getFullYear(),0,1);return Math.floor((d-start)/86400000/SEASON_DAYS)+1}
function seasonStartDate(){const d=new Date();const start=new Date(d.getFullYear(),0,1);const day=Math.floor((d-start)/86400000);return new Date(start.getTime()+(Math.floor(day/SEASON_DAYS)*SEASON_DAYS)*86400000)}
function seasonEndsInDays(){const s=seasonStartDate();const end=new Date(s.getTime()+SEASON_DAYS*86400000);return Math.max(0,Math.ceil((end-new Date())/86400000))}
function addSeasonPoints(n){SV.season.pts+=n;save();updateJournalBadge()}
function seasonTierName(t){return (lang()==='en'&&t.en)?t.en:t.name}
function claimSeasonTier(tierId){
  const t=SEASON_TIERS.find(x=>x.id===tierId);
  if(!t||SV.season.claimed.includes(tierId))return;
  if(SV.season.pts<t.pt)return;
  SV.season.claimed.push(tierId);
  SV.coins+=t.reward.coins||0;addXP(t.reward.xp||0);
  if(t.reward.rod)unlockRod(t.reward.rod);
  if(tierId==='ouro'||tierId==='lendario')awardAch('seasonGold');
  save();setCoins();AU.season();showToast('🏅 Tier '+seasonTierName(t)+tr('msg.seasonTier'));renderJournal();
}
function checkSeasonReset(){
  const sn=currentSeasonNumber();
  if(SV.season.ver!==SEASON_VER){SV.season={number:sn,pts:0,claimed:[],ver:SEASON_VER};save();showToast('🌅 '+tr('msg.seasonNew'));return;}
  if(SV.season.number!==sn){SV.season={number:sn,pts:0,claimed:[],ver:SEASON_VER};save();showToast('🌅 '+tr('msg.seasonNew'))}
}
/* ============ RANK ============ */
const RANKS=[
  {min:0,name:'Iniciante',en:'Beginner',icon:'🪣'},{min:50,name:'Aprendiz',en:'Apprentice',icon:'🎣'},{min:150,name:'Pescador',en:'Angler',icon:'🐟'},
  {min:350,name:'Habilidoso',en:'Skilled',icon:'⚡'},{min:600,name:'Expert',en:'Expert',icon:'🏆'},{min:900,name:'Mestre',en:'Master',icon:'👑'},
  {min:1300,name:'Lenda',en:'Legend',icon:'🌟'},{min:1800,name:'Senhor do Lago',en:'Lord of the Lake',icon:'🌊'},{min:2500,name:'Divino',en:'Divine',icon:'✨'},
];
function rankName(r){return (lang()==='en'&&r.en)?r.en:r.name}
function computeRankScore(){
  let s=0;s+=SV.level*40;
  s+=Object.keys(SV.ach).filter(k=>SV.ach[k]).length*25;
  s+=Object.keys(SV.disc).filter(k=>SV.disc[k]).length*15;
  s+=SV.tot*2;s+=(SV.stats.questsCompleted||0)*10;s+=(SV.stats.contractsCompleted||0)*30;
  return s;
}
function getRank(){const sc=computeRankScore();let r=RANKS[0];for(const x of RANKS)if(sc>=x.min)r=x;return r}
