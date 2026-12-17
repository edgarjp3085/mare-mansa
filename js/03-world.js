'use strict';
/* Maré Mansa — js/03-world.js (extraído de pesca.html, sem alterações de lógica) */
/* ============ CLIMA ============ */
let weather='clear',weatherTimer=rand(45,75),rainDrops=[],windOffset=0;
const WSTATES=['clear','cloudy','windy','rainy'];
function updateWeather(dt){weatherTimer-=dt;if(weatherTimer<=0){weather=WSTATES[Math.floor(rand(WSTATES.length))];weatherTimer=rand(45,75)}windOffset=weather==='windy'?Math.sin(T*0.7)*15:windOffset*0.95;if(weather==='rainy'){if(Math.random()<dt*60)rainDrops.push({x:rand(W),y:-10,vy:rand(380,520),vx:rand(-30,30)});if(Math.random()<dt*8)ripple(rand(pierW+10,W-10),surfaceY(rand(pierW+10,W-10)),rand(2,5))}for(let i=rainDrops.length-1;i>=0;i--){const r=rainDrops[i];r.x+=r.vx*dt;r.y+=r.vy*dt;if(r.y>surfaceY(r.x)){ripple(r.x,surfaceY(r.x),2);rainDrops.splice(i,1)}}if(rainDrops.length>200)rainDrops.splice(0,50);updateWeatherChip()}
let _lastWeather='';
function updateWeatherChip(force){const night=(typeof pal!=='undefined'&&pal.stars>0.5);const ic={clear:night?'🌙':'🌞',cloudy:'☁',windy:'💨',rainy:'🌧'};const t=ic[weather]||'🌞';if(force||t!==_lastWeather){_lastWeather=t;$('weatherChip').textContent=t}}
function weatherBiteMod(){return weather==='rainy'?0.7:1}
function weatherTensionMod(){return weather==='rainy'?1.1:1}
function weatherCastDrift(){return weather==='windy'?windOffset:0}
function weatherRareMod(){return weather==='windy'?1.2:1}
/* ============ CENÁRIOS ============ */
const LOCATIONS=[
  {id:'lagoa',name:'Lagoa',en:'Pond',icon:'🏠',unlockLevel:1,vehicle:null,desc:'O lago tranquilo do Zé. Bom para começar.',enDesc:"Zé's calm pond. Good to start.",skyShift:0,fishMul:1,waveMul:1,rareMul:1,windMul:1},
  {id:'rio',name:'Rio Corrente',en:'Running River',icon:'🌊',unlockLevel:2,vehicle:'bike',desc:'Correnteza forte, peixes maiores e mais ariscos.',enDesc:'Strong current, bigger and feistier fish.',skyShift:-0.03,fishMul:1.1,waveMul:1.8,rareMul:1.25,windMul:1.4},
  {id:'pantanal',name:'Pantanal',en:'Wetlands',icon:'🌿',unlockLevel:4,vehicle:'carro',desc:'Alagados verdes cheios de gigantes de água doce.',enDesc:'Green floodplains full of freshwater giants.',skyShift:-0.02,fishMul:1.15,waveMul:1.2,rareMul:1.4,windMul:1.1},
  {id:'mar',name:'Mar Aberto',en:'Open Sea',icon:'⚓',unlockLevel:5,vehicle:'canoa',desc:'Oceano aberto. Espécies raras e lendárias.',enDesc:'Open ocean. Rare and legendary species.',skyShift:0.04,fishMul:1.2,waveMul:2.6,rareMul:1.6,windMul:1.8},
  {id:'altomar',name:'Alto Mar',en:'High Seas',icon:'🌊',unlockLevel:7,vehicle:'barco',desc:'Mar profundo. Monstros e migradores gigantes.',enDesc:'Deep sea. Monsters and giant migrants.',skyShift:0.05,fishMul:1.3,waveMul:3.2,rareMul:1.9,windMul:2.2},
  {id:'recife',name:'Recife de Coral',en:'Coral Reef',icon:'🏝️',unlockLevel:9,vehicle:'lancha',desc:'Águas claras e coloridas. Vida em cada fresta.',enDesc:'Clear, colorful water. Life in every crack.',skyShift:0.02,fishMul:1.3,waveMul:2.2,rareMul:2.0,windMul:1.5},
];
function isSea(loc){return['mar','altomar','recife'].includes(loc||currentLoc)}
let currentLoc='lagoa';
function getLoc(){return LOCATIONS.find(l=>l.id===currentLoc)||LOCATIONS[0]}
function locName(l){return (lang()==='en'&&l.en)?l.en:l.name}
function locDesc(l){return (lang()==='en'&&l.enDesc)?l.enDesc:l.desc}
function updateVehChip(){try{const el=$('vehChip');if(!el)return;el.textContent=SV.equippedVehicle?vehicleName(SV.equippedVehicle):'A pé'}catch(e){}}
function locUnlocked(id){const l=LOCATIONS.find(x=>x.id===id);return l&&SV.level>=l.unlockLevel&&(!l.vehicle||hasVehicle(l.vehicle))}
function setLocation(id){
  const l=LOCATIONS.find(x=>x.id===id);if(!l)return;
  if(SV.level<l.unlockLevel){showMsg(tr('msg.noLevel'),'bad');return}
  if(l.vehicle&&!hasVehicle(l.vehicle)){showMsg(tr('msg.needBuy')+vehicleName(l.vehicle),'bad');hint(tr('hint.travel'));AU.plopS();return}
  if(l.vehicle&&SV.equippedVehicle!==l.vehicle){showMsg(tr('msg.needEquipA')+vehicleName(l.vehicle)+' ('+tr('shop.boats')+')','bad');hint(tr('hint.equip'));AU.plopS();return}
  if(currentLoc===id)return;
  currentLoc=id;save();SV.loc=id;
  $('locChip').textContent=l.icon+' '+locName(l);
  updateVehChip();
  showMsg(tr('msg.traveling')+locName(l)+'...','gold');AU.unlock();
  if(interest){interest.state='flee';interest.t=1;interest=null}
  if(F){F=null;hideFightUI()}
  fishes=[];bob.mode='hang';state='idle';
  awardAch('viajante');
  if(id==='mar')awardAch('marinheiro');
  if(id==='pantanal')awardAch('pantaneiro');
  if(id==='altomar')awardAch('altomar');
  if(id==='recife')awardAch('recife');
}
/* ============ VEÍCULOS ============ */
const VEHICLES=[
  {id:'bike',name:'Bicicleta',en:'Bicycle',icon:'🚲',cost:150,unlockLevel:2,desc:'Pedale até o Rio Corrente.',enDesc:'Pedal to the Running River.'},
  {id:'carro',name:'Carro',en:'Car',icon:'🚗',cost:700,unlockLevel:4,desc:'Estrada de terra até o Pantanal.',enDesc:'Dirt road to the Wetlands.'},
  {id:'canoa',name:'Canoa',en:'Canoe',icon:'🛶',cost:1500,unlockLevel:5,desc:'Reme até o Mar Aberto.',enDesc:'Paddle to the Open Sea.'},
  {id:'barco',name:'Barco',en:'Boat',icon:'🚤',cost:3500,unlockLevel:7,desc:'Motor firme até o Alto Mar.',enDesc:'Steady engine to the High Seas.'},
  {id:'lancha',name:'Lancha',en:'Speedboat',icon:'🛥️',cost:7000,unlockLevel:9,desc:'Voa até o Recife de Coral.',enDesc:'Fly over the waves to the Coral Reef.'},
];
function hasVehicle(id){return!!(SV.vehicles&&SV.vehicles[id])}
function vehicleName(id){const v=VEHICLES.find(x=>x.id===id);if(!v)return id;return (lang()==='en'&&v.en)?v.en:v.name}
function vehDesc(v){return (lang()==='en'&&v.enDesc)?v.enDesc:v.desc}
function buyVehicle(id){
  const v=VEHICLES.find(x=>x.id===id);if(!v||hasVehicle(id))return;
  if(SV.level<v.unlockLevel){showMsg(tr('msg.needLevel')+v.unlockLevel+tr('msg.need'),'bad');return}
  if(SV.coins<v.cost){showMsg(tr('msg.noCoins'),'bad');return}
  SV.coins-=v.cost;SV.vehicles[id]=true;SV.equippedVehicle=id;save();setCoins();AU.coin();AU.unlock();
  showToast(tr('msg.newVehA')+v.icon+' '+vehicleName(id)+tr('msg.equipped'));
  updateVehChip();updateJournalBadge();renderShop();
}
function equipVehicle(id){
  if(!hasVehicle(id))return;
  SV.equippedVehicle=id;save();updateVehChip();
  showToast(tr('msg.vehOn')+vehicleName(id));
  try{renderShop()}catch(e){}
}
/* ============ VARAS ============ */
const RODS=[
  {id:'simples',name:'Vara Simples',en:'Simple Rod',icon:'🎣',unlockLevel:1,effect:{},desc:'A vara de sempre. Confiável.',enDesc:'The trusty old rod.',color:'#7A6850',obtain:'inicial'},
  {id:'bambu',name:'Vara de Bambu',en:'Bamboo Rod',icon:'🎋',unlockLevel:2,effect:{reel:0.10},desc:'Leve e flexível. +10% recolha.',enDesc:'Light and flexible. +10% reeling.',color:'#8AA060',obtain:'nivel2'},
  {id:'fibra',name:'Vara de Fibra',en:'Fiber Rod',icon:'🪵',unlockLevel:4,effect:{tension:0.15},desc:'Absorve o tranco. -15% tensão.',enDesc:'Absorbs the strain. -15% tension.',color:'#6B5A42',obtain:'nivel4'},
  {id:'dourada',name:'Vara Dourada',en:'Golden Rod',icon:'✨',unlockLevel:6,effect:{rare:0.20,coin:0.05},desc:'Brilha no fundo. +20% raridade, +5% moedas.',enDesc:'Shines below. +20% rarity, +5% coins.',color:'#D9A13B',obtain:'nivel6'},
  {id:'ze',name:'Vara do Zé',en:"Zé's Rod",icon:'🎣',unlockLevel:99,effect:{xp:0.15,reel:0.10},desc:'A vara pessoal do Zé. +15% XP, +10% recolha.',enDesc:"Zé's personal rod. +15% XP, +10% reeling.",color:'#C4692B',obtain:'quest_semanal'},
  {id:'lendaria',name:'Vara Lendária',en:'Legendary Rod',icon:'🌟',unlockLevel:99,effect:{rare:0.30,tension:0.15,xp:0.15},desc:'Forjada em 3 lendários. +30% raridade, -15% tensão, +15% XP.',enDesc:'Forged from 3 legendaries. +30% rarity, -15% tension, +15% XP.',color:'#C4482F',obtain:'3_lendarios'},
  {id:'divina',name:'Vara Divina',en:'Divine Rod',icon:'👑',unlockLevel:10,effect:{rare:0.30,tension:0.20,reel:0.20,xp:0.25,coin:0.20},desc:'A vara dos deuses. Bônus máximo em tudo.',enDesc:'The rod of the gods. Max bonus in everything.',color:'#F4DA9A',obtain:'nivel10'},
];
function rodName(r){return (lang()==='en'&&r.en)?r.en:r.name}
function rodDesc(r){return (lang()==='en'&&r.enDesc)?r.enDesc:r.desc}
function rodStatsHTML(r){
  let s='';
  if(r.effect.tension)s+='<span class="pos">-'+Math.round(r.effect.tension*100)+'% '+tr('rod.tension')+'</span>';
  if(r.effect.reel)s+='<span class="pos">+'+Math.round(r.effect.reel*100)+'% '+tr('rod.reel')+'</span>';
  if(r.effect.rare)s+='<span class="pos">+'+Math.round(r.effect.rare*100)+'% '+tr('rod.rare')+'</span>';
  if(r.effect.xp)s+='<span class="pos">+'+Math.round(r.effect.xp*100)+'% XP</span>';
  if(r.effect.coin)s+='<span class="pos">+'+Math.round(r.effect.coin*100)+'% '+tr('rod.coin')+'</span>';
  return s||'<span>'+tr('shop.nobonus')+'</span>';
}
function getEquippedRod(){return RODS.find(r=>r.id===SV.equippedRod)||RODS[0]}
function rodEffect(key){const r=getEquippedRod();return (r.effect&&r.effect[key])||0}
function hasRod(id){return SV.rods.includes(id)}
function unlockRod(id){
  if(hasRod(id))return;
  SV.rods.push(id);save();
  const r=RODS.find(x=>x.id===id);
  if(!r)return;
  // Auto-equipar se for uma vara de tier superior à equipada
  const curIdx=RODS.findIndex(x=>x.id===SV.equippedRod);
  const newIdx=RODS.findIndex(x=>x.id===id);
  const autoEquip=newIdx>curIdx;
  if(autoEquip){SV.equippedRod=id;save();updatePerkPanel();renderJournal();renderBag()}
  showToast(tr('msg.newRod')+rodName(r)+(autoEquip?tr('msg.autoEquip'):tr('msg.equipBag')));
  AU.unlock();
}
function equipRod(id){if(!hasRod(id))return;SV.equippedRod=id;save();updatePerkPanel();renderJournal();renderBag();showToast(tr('msg.rodEquipped')+rodName(RODS.find(r=>r.id===id)||{name:id}))}
function checkUnlockRods(){
  for(const r of RODS){
    if(r.obtain==='nivel2'&&SV.level>=2)unlockRod(r.id);
    if(r.obtain==='nivel4'&&SV.level>=4)unlockRod(r.id);
    if(r.obtain==='nivel6'&&SV.level>=6)unlockRod(r.id);
    if(r.obtain==='nivel10'&&SV.level>=10)unlockRod(r.id);
  }
  if(RODS.every(r=>hasRod(r.id)))awardAch('allRods');
}
function countLegendary(){return SPECIES.filter(s=>s.rar===5&&SV.disc[s.id]).length}
