'use strict';
/* Maré Mansa — js/02-progression.js (extraído de pesca.html, sem alterações de lógica) */
/* ============ XP (rebalance v4.6: curva suavizada p/ progressão fluida) ============ */
const XP_TABLE=[0,120,300,560,880,1280,1760,2320,2960,3700,4600];
const MAX_LEVEL=10;
function xpForLevel(lv){return XP_TABLE[clamp(lv,0,MAX_LEVEL)]||XP_TABLE[MAX_LEVEL]}
function xpMul(){return{tension:1+0.02*SV.level,reel:1+0.015*SV.level,coin:1+0.01*SV.level,xp:1+0.02*SV.level,faro:false}}
function updateLvlHud(){try{const el=$('lvlHud');if(el)el.textContent=tr('ui.nv')+' '+SV.level;}catch(e){}}
let lastLevelNotif=0;
function addXP(amount){
  if(SV.level>=MAX_LEVEL){SV.xp=xpForLevel(MAX_LEVEL);updateXPUI();return}
  SV.xp+=amount;
  let leveled=false;
  while(SV.level<MAX_LEVEL&&SV.xp>=xpForLevel(SV.level+1)){SV.xp-=xpForLevel(SV.level+1);SV.level++;leveled=true}
  if(SV.level>=MAX_LEVEL)SV.xp=Math.min(SV.xp,xpForLevel(MAX_LEVEL));
  updateXPUI();updatePerkPanel();
  if(leveled&&Date.now()-lastLevelNotif>2500)showLevelUp(SV.level);
}
function updateXPUI(){
  try{const w=$('xpBarWrap');if(w)w.style.display='none';}catch(e){}
  const cur=xpForLevel(SV.level),nxt=xpForLevel(SV.level+1);
  const pct=SV.level>=MAX_LEVEL?100:clamp((SV.xp/(nxt-cur))*100,0,100);
  try{$('xpLv').textContent=SV.level;}catch(e){}
  try{$('xpBarInner').style.width=pct+'%';}catch(e){}
  try{const lb=$('lvlBarInner');if(lb)lb.style.width=pct+'%';}catch(e){}
  updateLvlHud();
}
function levelUnlocks(lv){
  const en=lang()==='en';
  const arr=[];
  if(lv===2)arr.push(en?'Fiber Line, Fine Reel, Radar and Bicycle (River) in the shop':'Linha de Fibra, Molinete, Radar e Bicicleta (Rio) na loja');
  if(lv===3)arr.push(en?'Glowing Lure, Worm and Green Cap in the shop':'Isca Luminescente, Minhoca e Boné Verde na loja');
  if(lv===4)arr.push(en?'Golden Shrimp, Fiber Rod and Car (Wetlands)':'Isca Camarão Dourado, Vara de Fibra e Carro (Pantanal)');
  if(lv===5)arr.push(en?'Canoe (Open Sea), Ghost Bait and Legendary Essence in the shop':'Canoa (Mar Aberto), Isca Fantasma e Essência Lendária na loja');
  if(lv===6)arr.push(en?'Golden Rod (look) + faster reeling':'Vara Dourada (visual) + recolha mais rápida');
  if(lv===7)arr.push(en?'+5% coins and Boat (High Seas)':'Bônus de moedas +5% e Barco (Alto Mar)');
  if(lv===8)arr.push(en?'Golden Rod (look) + faster reeling':'Vara Dourada (visual) + recolha mais rápida');
  if(lv===9)arr.push(en?'+20% XP and Speedboat (Reef)':'Bônus de XP +20% e Lancha (Recife)');
  if(lv===10)arr.push(en?'"Divine" title + Divine Rod':'Título "Divino" + Vara Divina');
  return arr;
}
function showLevelUp(lv){
  $('levelTitle').textContent=tr('msg.levelUp')+lv+'!';
  $('levelDesc').textContent=levelName(lv)||'Pescador';
  const unlocks=levelUnlocks(lv);
  $('levelUnlock').textContent=unlocks.length?((lang()==='en'?'Unlocked: ':'Desbloqueado: ')+unlocks.join(' • ')):'';
  // espera a manchete (showMsg) sair da tela para não sobrepor
  const _d=(typeof lastMsgT!=='undefined'&&Date.now()-lastMsgT<1500)?1600:0;
  setTimeout(()=>{$('levelNotif').classList.add('show');AU.levelUp();lastLevelNotif=Date.now();setTimeout(()=>$('levelNotif').classList.remove('show'),3000)},_d);
  if(lv>=5)awardAch('nivel5');
  if(lv>=10)awardAch('nivel10');
  updatePerkPanel();
  if(unlocks.length)setTimeout(()=>AU.unlock(),500);
  checkUnlockRods();
  refreshDailyQuestsIfNeeded();
}
function updatePerkPanel(){
  const p=$('perkPanel');if(!p)return;
  const rod=getEquippedRod();
  const sonarLv=hasSonar()?sonarLevel():0;
  const sonar=sonarLv?((lang()==='en'?'Lv.':'Nv.')+sonarLv):tr('loadout.none');
  const hasBait=(typeof activeBait!=='undefined'&&activeBait&&baitUses>0);
  const bait=hasBait?(baitName(activeBait)+' <em class="uses">×'+baitUses+'</em>'):tr('loadout.none');
  const vv=(SV.equippedVehicle&&typeof VEHICLES!=='undefined')?VEHICLES.find(v=>v.id===SV.equippedVehicle):null;
  const veh=vv?vehicleName(vv.id):tr('loadout.onfoot');
  const row=(ic,label,val,st)=>'<div class="lrow'+(st?' '+st:'')+'"><span><i>'+ic+'</i>'+label+'</span><b>'+val+'</b></div>';
  const goldOn=(typeof isGolden==='function'&&typeof dayT!=='undefined')?isGolden(dayT):false;
  p.innerHTML='<div class="loadout"><h5><i>🎒</i>'+tr('loadout.title')+'</h5>'+
    row('🎣',tr('loadout.rod'),(lang()==='en'?rodName(rod):(rod.name||'Simples').replace('Vara ','')))+
    row('📡',tr('loadout.sonar'),sonar,sonarLv?'ok':'empty')+
    row('🐛',tr('loadout.bait'),bait,hasBait?'ok':'warn')+
    row(vv?vv.icon:'🦶',tr('loadout.veh'),veh,vv?'ok':'')+
    row('🌅',tr('loadout.gold'),goldOn?tr('loadout.now'):tr('loadout.none'),goldOn?'gold':'empty')+'</div>';
  p.classList.add('show');
}
/* ============ CONQUISTAS ============ */
const ACH_DEFS=[
  {id:'primeira_captura',name:'Primeira Captura',en:'First Catch',desc:'Capture seu primeiro peixe',icon:'🐟'},
  {id:'cincuenta',name:'Cinquenta Peixes',en:'Fifty Fish',desc:'Capture 50 peixes',icon:'🎣'},
  {id:'centena',name:'Centena',en:'Century',desc:'Capture 100 peixes',icon:'💯'},
  {id:'dourado',name:'Imperador',en:'Emperor',desc:'Capture um Dourado Imperial',icon:'👑'},
  {id:'raro',name:'Raríssimo',en:'Super Rare',desc:'Capture peixe raridade 4+',icon:'💎'},
  {id:'nivel5',name:'Evoluído',en:'Evolved',desc:'Alcance nível 5',icon:'⭐'},
  {id:'nivel10',name:'Lenda Viva',en:'Living Legend',desc:'Alcance nível 10',icon:'🌟'},
  {id:'album50',name:'Metade do Caminho',en:'Halfway There',desc:'Descubra 50% das espécies',icon:'📖'},
  {id:'album100',name:'Colecionador',en:'Collector',desc:'Descubra todas as espécies',icon:'📚'},
  {id:'combo3',name:'Imparável',en:'Unstoppable',desc:'Alcance combo x3',icon:'🔥'},
  {id:'upgrade_max',name:'Equipamento Top',en:'Top Gear',desc:'Maximize qualquer melhoria',icon:'🔧'},
  {id:'noite',name:'Pescador Noturno',en:'Night Angler',desc:'Capture um peixe à noite',icon:'🌙'},
  {id:'viajante',name:'Viajante',en:'Traveler',desc:'Pesque em 2 cenários diferentes',icon:'🧭'},
  {id:'marinheiro',name:'Marinheiro',en:'Seafarer',desc:'Pesque no Mar Aberto',icon:'⚓'},
  {id:'pantaneiro',name:'Pantaneiro',en:'Wetlander',desc:'Pesque no Pantanal',icon:'🌿'},
  {id:'altomar',name:'Águas Profundas',en:'Deep Waters',desc:'Pesque no Alto Mar',icon:'🌊'},
  {id:'recife',name:'Mergulhador',en:'Reef Diver',desc:'Pesque no Recife de Coral',icon:'🏝️'},
  {id:'tubarao',name:'Ameaça Branca',en:'White Threat',desc:'Capture o Tubarão Branco',icon:'🦈'},
  {id:'quest1',name:'Primeira Missão',en:'First Quest',desc:'Complete uma missão',icon:'📋'},
  {id:'quest10',name:'Dedicação',en:'Dedication',desc:'Complete 10 missões',icon:'📝'},
  {id:'contract1',name:'Contratado',en:'Hired',desc:'Complete um contrato do Zé',icon:'✍️'},
  {id:'seasonGold',name:'Temporada de Ouro',en:'Golden Season',desc:'Alcance o tier Ouro em uma temporada',icon:'🏅'},
  {id:'allRods',name:'Colecionador de Varas',en:'Rod Collector',desc:'Possua todas as varas',icon:'🎣'},
];
function awardAch(id){if(SV.ach[id])return;SV.ach[id]=true;save();try{if(SV.tutorial&&!SV.tutorial.done)return}catch(e){}const def=ACH_DEFS.find(a=>a.id===id);if(!def)return;$('achText').textContent=def.icon+' '+(lang()==='en'?'Achievement: ':'Conquista: ')+achName(id);const _d=(typeof lastMsgT!=='undefined'&&Date.now()-lastMsgT<1500)?1600:0;setTimeout(()=>{$('achNotif').classList.add('show');AU.chime();setTimeout(()=>$('achNotif').classList.remove('show'),2600)},_d)}
let comboCount=0,comboTimer=0;
function addCombo(){comboCount=Math.min(3,comboCount+1);comboTimer=10;updateComboUI();if(comboCount>=3)awardAch('combo3')}
function resetCombo(){
  if(comboCount>0){comboCount=0;updateComboUI();if(typeof showComboLost==='function')showComboLost()}}
function updateComboUI(){const el=$('comboBadge'),v=$('comboVal');if(comboCount>1){el.classList.add('show');v.textContent=comboMul();el.className=comboCount>=3?'show x3':comboCount>=2?'show x2':'show'}else el.classList.remove('show')}
function comboMul(){return[1,1,1.25,1.5,2][comboCount]||1}
