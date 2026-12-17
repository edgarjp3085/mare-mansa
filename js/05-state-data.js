'use strict';
/* Maré Mansa — js/05-state-data.js (extraído de pesca.html, sem alterações de lógica) */
/* ============ SAVE ============ */
const KEY='mare-mansa-v5';
let SV={
  coins:0,up:{line:0,reel:0,lure:0,sonar:0},disc:{},best:{},tot:0,muted:false,music:true,musicVol:0.5,lang:detectLang(),xp:0,level:1,ach:{},bait:{massa:5},boia:3,
  boats:{lagoa:true},vehicles:{},equippedVehicle:null,lastCatchT:-99,loc:'lagoa',
  rods:['simples'],equippedRod:'simples',lastBait:null,trophies:[],skin:{shirt:'verde',boots:'marrom',hat:'palha',mascot:'none'},skins:{},
  quests:{dailyKey:'',daily:[],weeklyKey:'',weekly:[],contract:null,contracts:[],monthlyKey:'',monthly:[],ver:0},
  season:{number:currentSeasonNumber(),pts:0,claimed:[],ver:0},
  stats:{questsCompleted:0,contractsCompleted:0,legendaries:0,maxCombo:0},
  sessionBucket:[]
};
try{
  // v2.3: tenta save v5; se não existir, migra o v4 (economia nova com teto aplicado no 13-overhaul.js)
  let raw=null;
  try{raw=localStorage.getItem(KEY)}catch(e){}
  if(!raw){try{raw=localStorage.getItem('mare-mansa-v4')}catch(e){}}
  if(raw){
    const p=JSON.parse(raw);
    // v4.6.1: reparo de save de debug. Versões anteriores do "Novo jogo" gravavam
    // 10.000.000 moedas e nível 100 (depois 3000/10 ao passar pelos limites de carga).
    // Detecta esse rastro (cru ou já normalizado) e devolve só o começo — quem jogou
    // de verdade tem capturas/XP e não cai em nenhum dos dois casos.
    try{
      const dbg=(p.coins|0)>=1000000&&(p.level|0)>MAX_LEVEL;
      const dbgNorm=(p.level|0)===MAX_LEVEL&&(p.xp|0)===0&&(p.tot|0)===0&&(p.coins|0)>=3000;
      if(dbg||dbgNorm){p.coins=0;p.level=1;p.xp=0;}
    }catch(e){}
    SV={...SV,...p,
      up:{...SV.up,...(p.up||{})},bait:{...SV.bait,...(p.bait||{})},ach:{...SV.ach,...(p.ach||{})},
      disc:{...SV.disc,...(p.disc||{})},best:{...SV.best,...(p.best||{})},boats:{...SV.boats,...(p.boats||{})},
      quests:{...SV.quests,...(p.quests||{})},season:{...SV.season,...(p.season||{})},stats:{...SV.stats,...(p.stats||{})}
    };
    if(!Array.isArray(SV.rods)||!SV.rods.length)SV.rods=['simples'];
    if(!SV.equippedRod)SV.equippedRod='simples';
    SV.level=clamp(parseInt(SV.level)||1,1,MAX_LEVEL);
    SV.xp=Math.max(0,parseInt(SV.xp)||0);
    SV.coins=Math.max(0,parseInt(SV.coins)||0);
    SV.tot=Math.max(0,parseInt(SV.tot)||0);
    if(SV.loc&&LOCATIONS.find(l=>l.id===SV.loc))currentLoc=SV.loc;
  }
}catch(e){}
SV.sessionBucket=[];
SV.lastCatchT=-99; // evita combo fantasma ao recarregar (T reinicia em 0)
function save(){try{SV.loc=currentLoc;const copy={...SV};delete copy.sessionBucket;localStorage.setItem(KEY,JSON.stringify(copy))}catch(e){}}
AU.muted=SV.muted;
/* ============ ESPÉCIES ============ */
const SPECIES=[
  {id:'lambari',name:'Lambari',rar:1,len:[22,36],h:.36,body:'#9FB9C4',belly:'#EAF2F4',fin:'#6E8896',pattern:'shimmer',hours:[0,1.1],zones:[.9,.55,.2],value:6,wt:[.05,.25],speed:42,pow:.55,frenzy:.3,esc:1,loc:['lagoa'],desc:'Rápido, curioso e sempre em cardume. Água doce da Lagoa.'},
  {id:'carpa',name:'Carpa-dos-Canais',rar:1,len:[42,68],h:.46,body:'#C07A45',belly:'#EBD7B4',fin:'#8F5A33',pattern:'scale',hours:[0,1.1],zones:[.45,.6,.35],value:8,wt:[.8,3.2],speed:26,pow:.75,frenzy:.35,esc:1,loc:['lagoa'],desc:'Vive no fundo e conhece cada canto do lago.'},
  {id:'cachorra',name:'Cachorra',rar:2,len:[50,85],h:.38,body:'#4A5544',belly:'#8A9A78',fin:'#3A4033',pattern:'stripes',hours:[.1,.6],zones:[.3,.55,.4],value:11,wt:[1.2,4],speed:30,pow:.9,frenzy:.4,esc:1.05,loc:['rio'],desc:'Peixe de rio silencioso que aceita qualquer isca de dia.'},
  {id:'traira',name:'Traíra',rar:2,len:[55,90],h:.34,body:'#5E7A46',belly:'#C9C79A',fin:'#41552F',pattern:'stripes',hours:[.03,.58],zones:[0,.5,.75],value:16,wt:[1,4.5],speed:34,pow:1.05,frenzy:.6,esc:1.15,retr:0.16,loc:['lagoa'],desc:'Clássica emboscadora: ataca a isca sem avisar.'},
  {id:'jundia',name:'Jundiá',rar:2,len:[65,105],h:.4,body:'#6C7B8A',belly:'#D8D3C0',fin:'#49535E',pattern:'whiskers',hours:[.5,1.06],zones:[.1,.45,.8],value:15,wt:[1.2,5.5],speed:22,pow:.95,frenzy:.45,esc:1,loc:['lagoa'],desc:'Só aparece quando o sol se despede.'},
  {id:'pintado',name:'Pintado',rar:3,len:[70,120],h:.35,body:'#8E7E6A',belly:'#D4C8B0',fin:'#6B5E4A',pattern:'scale',hours:[.55,1.08],zones:[.1,.4,.7],value:24,wt:[2,8],speed:24,pow:1.1,frenzy:.5,esc:1.1,loc:['lagoa'],desc:'Manchas escuras no flanco.'},
  {id:'tucunare',name:'Tucunaré',rar:3,len:[35,60],h:.44,body:'#E87A33',belly:'#F5C89A',fin:'#C45520',pattern:'royal',hours:[.38,.62],zones:[.2,.6,.4],value:22,wt:[.8,3.5],speed:38,pow:1.15,frenzy:.65,esc:1.2,retr:0.16,loc:['lagoa'],desc:'Vibrante e agressivo. É o rei da hora dourada.'},
  {id:'piranha',name:'Piranha',rar:3,len:[32,52],h:.44,body:'#8E9AA4',belly:'#C2452F',fin:'#5C6770',pattern:'teeth',hours:[.06,.62],zones:[.1,.5,.6],value:20,wt:[.5,2.2],speed:40,pow:1.25,frenzy:.85,esc:1.3,loc:['lagoa'],desc:'A mordida vem em rajadas. Segure firme.'},
  {id:'lanterna',name:'Lanterna-Abissal',rar:4,len:[38,58],h:.42,body:'#2E3B4C',belly:'#4A5A6E',fin:'#1D2632',pattern:'glow',hours:[.55,1.05],zones:[0,.15,.7],value:38,wt:[.6,2.8],speed:24,pow:1.2,frenzy:.7,esc:1.2,loc:['lagoa'],desc:'Trouxe a própria luz para o encontro. Só na Lagoa.'},
  {id:'mucum',name:'Muçum',rar:4,len:[60,100],h:.22,body:'#2A2A35',belly:'#3D3D50',fin:'#1A1A25',pattern:'stripes',hours:[.7,1.08],zones:[0,.08,.65],value:40,wt:[.8,4],speed:18,pow:1.15,frenzy:.55,esc:1.1,loc:['lagoa'],desc:'Serpente das águas escuras. Só aparece à noite.'},
  {id:'dourado',name:'Dourado Imperial',rar:5,len:[78,125],h:.38,body:'#E2A233',belly:'#F7DFA0',fin:'#C4552B',pattern:'royal',hours:[.38,.64],zones:[0,0,.85],value:110,wt:[4,14],speed:30,pow:1.45,frenzy:.9,esc:1.45,loc:['lagoa'],desc:'O senhor do lago. Só se mostra na hora dourada.'},
  {id:'bota',name:'Bota Velha',rar:0,len:[46,54],h:.5,body:'#7A5236',belly:'#5B3C27',fin:'#4A3120',pattern:'boot',hours:[0,1.1],zones:[.22,.18,.12],value:1,wt:[.7,1.1],speed:0,pow:.5,frenzy:0,esc:.6,loc:['lagoa','rio','mar'],special:1,desc:'Número 42. O dono nunca apareceu.'},
  {id:'garrafa',name:'Garrafa com Bilhete',rar:0,len:[26,34],h:.5,body:'#5FA36B',belly:'#A8D8B0',fin:'#8A6A2E',pattern:'bottle',hours:[0,1.1],zones:[.6,.55,.3],value:1,wt:[.5,1.2],speed:8,pow:.2,frenzy:0,esc:1,loc:['lagoa','rio','pantanal','mar','altomar','recife'],special:1,desc:'Dentro tem um bilhete do Zé: um contrato novo.',ed:'Inside is a note from Zé: a brand new contract.'},
  {id:'piapara',name:'Piapara',rar:2,len:[48,78],h:.48,body:'#B8B0A0',belly:'#E0D8C8',fin:'#7A7060',pattern:'scale',hours:[0,1.1],zones:[.3,.6,.5],value:13,wt:[1.5,5],speed:28,pow:1.0,frenzy:.5,esc:1.1,loc:['rio'],desc:'Cardume de água doce, briga bonita.'},
  {id:'dourado_rio',name:'Dourado do Rio',rar:4,len:[70,110],h:.4,body:'#E8B840',belly:'#F8E0A0',fin:'#C4552B',pattern:'royal',hours:[.35,.65],zones:[0,.2,.8],value:55,wt:[3,10],speed:34,pow:1.3,frenzy:.8,esc:1.3,loc:['rio'],desc:'Veloz e saltador. Desafia a correnteza.'},
  {id:'surubim',name:'Surubim',rar:4,len:[90,140],h:.36,body:'#5A5A5A',belly:'#C8C8C0',fin:'#3A3A3A',pattern:'scale',hours:[.6,1.05],zones:[0,.15,.7],value:58,wt:[4,15],speed:22,pow:1.35,frenzy:.6,esc:1.25,loc:['rio'],desc:'Gigante de fundo. Paciência e força.'},
  {id:'tainha',name:'Tainha',rar:2,len:[40,60],h:.42,body:'#8AA0B0',belly:'#E8F0F4',fin:'#5A7080',pattern:'stripes',hours:[0,1.1],zones:[.6,.6,.4],value:13,wt:[1,4],speed:36,pow:1.0,frenzy:.55,esc:1.15,loc:['mar'],desc:'Cardume costeiro de água salgada, briga nervosa.'},
  {id:'robalo',name:'Robalo',rar:3,len:[55,95],h:.4,body:'#9AA8B8',belly:'#ECF0F4',fin:'#6A7A8A',pattern:'scale',hours:[.3,.65],zones:[.2,.6,.6],value:26,wt:[2,7],speed:32,pow:1.2,frenzy:.7,esc:1.25,loc:['mar'],desc:'Predador elegante da arrebentação.'},
  {id:'anchova',name:'Anchova',rar:4,len:[60,100],h:.36,body:'#4A5A6A',belly:'#B0BCC8',fin:'#2A3A4A',pattern:'stripes',hours:[.55,1.05],zones:[.2,.4,.7],value:52,wt:[3,9],speed:38,pow:1.3,frenzy:.85,esc:1.3,loc:['mar'],desc:'Veloz, agressiva, dentes afiados. Água salgada.'},
  {id:'tubarao',name:'Tubarão Branco',rar:5,len:[140,220],h:.42,body:'#5A6470',belly:'#E0E4E8',fin:'#3A4450',pattern:'scale',hours:[.6,1.08],zones:[0,0,.5],value:140,wt:[20,60],speed:30,pow:1.7,frenzy:1.0,esc:1.6,loc:['mar'],desc:'O senhor do mar. Só aparece à noite.'},
  {id:'apapa',name:'Apapá',rar:2,len:[45,75],h:.42,body:'#C9CFD4',belly:'#EEF2F4',fin:'#8A99A4',pattern:'shimmer',hours:[.1,.7],zones:[.4,.55,.3],value:12,wt:[.8,3.8],speed:36,pow:.95,frenzy:.5,esc:1.1,loc:['lagoa'],desc:'Prateado de água doce, salta alto na briga.'},
  {id:'cascudo',name:'Cascudo',rar:3,len:[50,80],h:.4,body:'#4E4438',belly:'#8A7A62',fin:'#332C22',pattern:'scale',hours:[0,1.1],zones:[.5,.3,.4],value:24,wt:[1.5,6],speed:18,pow:1.0,frenzy:.4,esc:1.05,loc:['lagoa'],desc:'Blindado de fundo. Cansativo de arrastar.'},
  {id:'piau',name:'Piau',rar:2,len:[35,55],h:.44,body:'#B0A890',belly:'#E4DCC8',fin:'#7A6E58',pattern:'stripes',hours:[0,1.1],zones:[.5,.55,.35],value:11,wt:[.7,3],speed:32,pow:.9,frenzy:.5,esc:1.1,loc:['rio'],desc:'Pequeno brigador de correnteza.'},
  {id:'jau',name:'Jaú',rar:4,len:[100,160],h:.38,body:'#3E4A3A',belly:'#9AA084',fin:'#2A3328',pattern:'whiskers',hours:[.6,1.05],zones:[0,.12,.7],value:60,wt:[6,20],speed:20,pow:1.45,frenzy:.6,esc:1.3,loc:['rio'],desc:'Monstro do poço fundo. Só para linha forte.'},
  {id:'atum',name:'Atum',rar:3,len:[70,110],h:.4,body:'#3A4A5C',belly:'#B8C4D0',fin:'#232E3C',pattern:'shimmer',hours:[.2,.7],zones:[.3,.55,.5],value:28,wt:[3,9],speed:40,pow:1.25,frenzy:.75,esc:1.3,loc:['mar'],desc:'Torpedo de água salgada. Não para quieto.'},
  {id:'espadarte',name:'Espadarte',rar:4,len:[110,170],h:.34,body:'#2E3E50',belly:'#8E9EAE',fin:'#1C2836',pattern:'shimmer',hours:[.4,.7],zones:[0,.2,.75],value:60,wt:[5,16],speed:36,pow:1.4,frenzy:.85,esc:1.35,loc:['mar'],desc:'O duelista do mar aberto. Bico afiado, briga suja.'},
  {id:'baiacu',name:'Baiacu',rar:3,len:[30,48],h:.5,body:'#D8C27A',belly:'#F2E6BC',fin:'#8A7648',pattern:'scale',hours:[0,1.1],zones:[.45,.5,.4],value:24,wt:[.5,2.5],speed:22,pow:1.1,frenzy:.7,esc:1.2,loc:['mar'],desc:'Infla e trava a linha. Água salgada.'},
  {id:'lula',name:'Lula Gigante',rar:4,len:[80,130],h:.3,body:'#8E3E4E',belly:'#D89AA4',fin:'#5E2832',pattern:'squid',hours:[.65,1.05],zones:[0,.15,.65],value:56,wt:[2,8],speed:34,pow:1.35,frenzy:.9,esc:1.35,loc:['mar'],desc:'Fantasma noturno do mar. Jatos de tinta na briga.'},
];
const RARITY=[{n:'TRALHA',c:'#6B7B84'},{n:'COMUM',c:'#6B7B84'},{n:'INCOMUM',c:'#4E8C5B'},{n:'VALIOSO',c:'#C4692B'},{n:'RARO',c:'#2F6F8F'},{n:'LEGENDÁRIO',c:'#D9A13B'}];
/* ============ UPGRADES / ISCAS ============ */
const UPG=[
 {id:'line',name:'Linha de Fibra',en:'Fiber Line',ic:'<path d="M14 3.5v9.5a4 4 0 11-8 0v-2"/><path d="M6 11.6L4.2 10.4"/>',desc:'Elástica sem romper: a tensão sobe mais devagar. (Nv. máx 6)',enDesc:'Stretchy line: tension rises slower. (Max lv. 6)',unlockLevel:2},
 {id:'reel',name:'Molinete Fino',en:'Fine Reel',ic:'<circle cx="12" cy="13" r="6"/><circle cx="12" cy="13" r="1.6"/><path d="M12 7V3.4M16.8 10l2.6-2.2"/>',desc:'Recolhe com elegância: a captura enche mais depressa. (Nv. máx 6)',enDesc:'Elegant retrieve: catch fills faster. (Max lv. 6)',unlockLevel:2},
 {id:'lure',name:'Isca Luminescente',en:'Glowing Lure',ic:'<path d="M12 4l1.8 4.6L18.5 10l-4.7 1.4L12 16l-1.8-4.6L5.5 10l4.7-1.4z"/><path d="M18.6 15.4l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z"/>',desc:'Brilha no fundo: atrai peixes raros e encurta a espera. (Nv. máx 6)',enDesc:'Glows below: lures rare fish, shorter wait. (Max lv. 6)',unlockLevel:3},
 {id:'sonar',name:'Radar de Cardume',en:'School Radar',ic:'<circle cx="12" cy="12" r="2"/><path d="M7.5 7.5a6.4 6.4 0 000 9M16.5 7.5a6.4 6.4 0 010 9M4.8 4.8a10.2 10.2 0 000 14.4M19.2 4.8a10.2 10.2 0 010 14.4"/>',desc:'Sem radar não se vê sombra nenhuma. Nv.1: sombras + raridade. Nv.2: dica também na briga. Nv.3: mostra a espécie + mordida mais rápida. (Nv. máx 3)',enDesc:'No radar, no shadows. Lv.1: shadows + rarity. Lv.2: hint in fight too. Lv.3: shows species + faster bites. (Max lv. 3)',unlockLevel:2},
];
function upName(u){return (lang()==='en'&&u.en)?u.en:u.name}
function upDesc(u){return (lang()==='en'&&u.enDesc)?u.enDesc:u.desc}
const UP_MAX={line:6,reel:6,lure:6,sonar:3};
const upMax=id=>UP_MAX[id]||6;
const upCost=l=>[40,100,220,500,1000,1800][l]||Infinity;
const sonarCost=l=>[150,350,800][l]||Infinity;
function upCostFor(id,l){return id==='sonar'?sonarCost(l):upCost(l)}
function sonarLevel(){return (SV.up&&SV.up.sonar)||0}
function hasSonar(){return sonarLevel()>=1}
const BAITS=[
  {id:'massa',name:'Massa de Pesca',en:'Dough Bait',desc:'O básico: 1 fisgada por unidade. Sem isca não há pesca! Só atrai peixe comum (rar. 1-2).',enDesc:'The basics: 1 hook per unit. No bait, no fishing! Only common fish (rar. 1-2).',cost:2,uses:1,biteBonus:0,rareBonus:0,escBlock:false,unlockLevel:1,tier:1,maxRar:2},
  {id:'minhoca',name:'Minhoca',en:'Worm',desc:'+30% taxa de mordida, 3 fisgadas. Atrai até peixe VALIOSO (rar. 3).',enDesc:'+30% bite rate, 3 hooks. Attracts up to VALUABLE fish (rar. 3).',cost:12,uses:3,biteBonus:0.3,rareBonus:0,escBlock:false,unlockLevel:2,tier:2,maxRar:3},
  {id:'artificial',name:'Isca Artificial',en:'Spinner',desc:'Colher giratória: pesca parada E no recolher — predadores atacam no arrasto (a Traíra adora). 6 fisgadas.',enDesc:'Spinning spoon: fishes still AND on retrieve — predators strike on the drag (Traíra loves it). 6 hooks.',cost:35,uses:6,biteBonus:0.15,rareBonus:0,escBlock:false,unlockLevel:3,tier:2,maxRar:3,retr:true},
  {id:'camarao',name:'Camarão Dourado',en:'Golden Shrimp',desc:'+50% chance de peixe raro, 2 fisgadas. Atrai até RARO (rar. 4).',enDesc:'+50% rare chance, 2 hooks. Attracts up to RARE fish (rar. 4).',cost:30,uses:2,biteBonus:0,rareBonus:0.5,escBlock:false,unlockLevel:4,tier:3,maxRar:4},
  {id:'fantasma',name:'Isca Fantasma',en:'Ghost Bait',desc:'Peixe não escapa, 1 fisgada. Atrai até RARO (rar. 4).',enDesc:'Fish cannot escape, 1 hook. Attracts up to RARE fish (rar. 4).',cost:50,uses:1,biteBonus:0,rareBonus:0,escBlock:true,unlockLevel:5,tier:3,maxRar:4},
  {id:'essencia',name:'Essência Lendária',en:'Legendary Essence',desc:'A ÚNICA que atrai LENDÁRIOS (rar. 5). +100% raridade, 2 fisgadas.',enDesc:'The ONLY one that attracts LEGENDARIES (rar. 5). +100% rarity, 2 hooks.',cost:120,uses:2,biteBonus:0.1,rareBonus:1.0,escBlock:false,unlockLevel:5,tier:4,maxRar:5},
];
const BOIA_COST=5;
function baitName(b){return (lang()==='en'&&b.en)?b.en:b.name}
function baitDesc(b){return (lang()==='en'&&b.enDesc)?b.enDesc:b.desc}
let activeBait=null,baitUses=0;
function consumeBait(){
  if(!activeBait)return;baitUses--;
  if(baitUses<=0){
    const id=activeBait.id,uses=activeBait.uses;
    if((SV.bait[id]|0)>0){SV.bait[id]--;baitUses=uses;save()} // re-isca sozinha
    else{activeBait=null;baitUses=0}
  }
  updateBaitUI();
}
function autoBait(){
  if(activeBait&&baitUses>0)return true;
  const ids=[];if(SV.lastBait)ids.push(SV.lastBait);ids.push('massa');
  for(const id of ids){
    const b=BAITS.find(x=>x.id===id);
    if(b&&SV.level>=(b.unlockLevel||1)&&(SV.bait[id]|0)>0){
      activeBait=b;baitUses=b.uses;SV.bait[id]--;SV.lastBait=id;save();updateBaitUI();return true;
    }
  }
  return false;
}
function baitBonus(field){if(!activeBait||baitUses<=0)return 0;return activeBait[field]||0}
function baitEscBlock(){return !!(activeBait&&baitUses>0&&activeBait.escBlock)}
// v2.6: isca limita o teto de raridade e de peso — isca ruim não traz peixe grande
// v4.6: tetos aliviados p/ não travar o início (massa agora pega os comuns grandes)
function baitMaxRar(){if(!activeBait||baitUses<=0)return 2;return activeBait.maxRar||2}
function baitMaxWt(){if(!activeBait||baitUses<=0)return 4;return activeBait.tier===1?4:activeBait.tier===2?8:activeBait.tier===3?15:Infinity}
function baitTier(){if(!activeBait||baitUses<=0)return 1;return activeBait.tier||1}
function updateBaitUI(){try{if(typeof updatePerkPanel==='function')updatePerkPanel()}catch(e){}}
