'use strict';
/* Maré Mansa — js/17-skins.js — roupas, botas, chapéus e mascote do pescador. (rebalance v2.3: preços x2) */
const SKIN_SHIRTS=[
  {id:'verde',name:'Camiseta Verde',en:'Green Tee',cost:0,unlockLevel:1,col:[74,102,60],style:'tee',xp:0,desc:'Manga longa, a de sempre.',enDesc:'Long sleeves, the usual one.'},
  {id:'azul',name:'Jaqueta Azul',en:'Blue Jacket',cost:300,unlockLevel:2,col:[52,74,110],style:'jacket',xp:0.05,desc:'Zíper e gola alta. +5% XP.',enDesc:'Zipper and collar. +5% XP.'},
  {id:'vermelha',name:'Colete Salva-vidas',en:'Life Vest',cost:600,unlockLevel:4,col:[170,70,60],style:'vest',xp:0.08,desc:'Painéis e faixa refletiva. +8% XP.',enDesc:'Panels and reflective stripe. +8% XP.'},
  {id:'roxa',name:'Capa Lendária',en:'Legendary Cape',cost:1600,unlockLevel:6,col:[122,80,170],style:'cape',xp:0.15,desc:'Capa ao vento. +15% XP.',enDesc:'Cape in the wind. +15% XP.'},
];
const SKIN_BOOTS=[
  {id:'marrom',name:'Bota Marrom',en:'Brown Boots',cost:0,unlockLevel:1,col:[70,50,32],style:'short',tension:0,desc:'Couro gasto de pescaria.',enDesc:'Worn fishing leather.'},
  {id:'preta',name:'Coturno Preto',en:'Black Boots',cost:300,unlockLevel:2,col:[30,28,30],style:'tall',tension:0.03,desc:'Cano alto discreto. -3% tensão.',enDesc:'Tall discreet shaft. -3% tension.'},
  {id:'amarela',name:'Galocha Amarela',en:'Yellow Rain Boots',cost:600,unlockLevel:4,col:[200,170,60],style:'tall',tension:0.05,desc:'Chuva não molha mais. -5% tensão.',enDesc:'Rain stays out. -5% tension.'},
  {id:'dourada',name:'Bota de Cowboy',en:'Cowboy Boots',cost:1600,unlockLevel:6,col:[217,161,59],style:'spur',tension:0.08,desc:'Com esporas. -8% tensão.',enDesc:'With spurs. -8% tension.'},
];
const SKIN_HATS=[
  {id:'palha',name:'Chapéu de Palha',en:'Straw Hat',cost:0,unlockLevel:1,col:[122,104,80],rare:0,desc:'Clássico do Zé.',enDesc:"Zé's classic."},
  {id:'bone',name:'Boné Verde',en:'Green Cap',cost:400,unlockLevel:3,col:[58,90,60],rare:0.05,desc:'Aba pra frente. +5% raros.',enDesc:'Brim forward. +5% rares.'},
  {id:'couro',name:'Chapéu de Couro',en:'Leather Hat',cost:1000,unlockLevel:4,col:[96,64,36],rare:0.10,desc:'De vaqueiro das águas. +10% raros.',enDesc:'Water cowboy style. +10% rares.'},
  {id:'coroa',name:'Coroa Dourada',en:'Golden Crown',cost:3000,unlockLevel:8,col:[217,161,59],rare:0.15,desc:'Pra quem virou lenda. +15% raros.',enDesc:'For living legends. +15% rares.'},
];
const SKIN_MASCOTS=[
  {id:'none',name:'Nenhum',en:'None',cost:0,unlockLevel:1,desc:'Pescar sozinho.',enDesc:'Fish alone.'},
  {id:'dog',name:'Cachorro Caramelo',en:'Caramel Dog',cost:500,unlockLevel:2,desc:'Late pra fisgada.',enDesc:'Barks at every hook.'},
  {id:'cat',name:'Gato Cinza',en:'Grey Cat',cost:700,unlockLevel:3,desc:'Julga seus lançamentos.',enDesc:'Judges your casts.'},
  {id:'parrot',name:'Papagaio',en:'Parrot',cost:1000,unlockLevel:4,desc:'Repete: "peixe! peixe!"',enDesc:'Repeats: "fish! fish!"'},
  {id:'capivara',name:'Capivara',en:'Capybara',cost:1500,unlockLevel:6,desc:'Boia ao seu lado, plena.',enDesc:'Floats by, unbothered.'},
];
const SKIN_CATS={shirt:SKIN_SHIRTS,boots:SKIN_BOOTS,hat:SKIN_HATS,mascot:SKIN_MASCOTS};
const SKIN_DEFAULT={shirt:'verde',boots:'marrom',hat:'palha',mascot:'none'};
if(typeof SV!=='undefined'){
  if(!SV.skin)SV.skin={...SKIN_DEFAULT};
  if(!SV.skins)SV.skins={};
}
function skinItem(cat,id){return (SKIN_CATS[cat]||[]).find(x=>x.id===id)}
function hasSkin(cat,id){if(SKIN_DEFAULT[cat]===id)return true;try{return!!(SV.skins&&SV.skins[cat+':'+id])}catch(e){return false}}
function skinName(it){return (typeof lang==='function'&&lang()==='en'&&it.en)?it.en:it.name}
function skinDesc(it){return (typeof lang==='function'&&lang()==='en'&&it.enDesc)?it.enDesc:it.desc}
function buySkin(cat,id){
  const it=skinItem(cat,id);if(!it||hasSkin(cat,id))return;
  if(SV.level<it.unlockLevel){showMsg(tr('msg.needLevel')+it.unlockLevel+tr('msg.need'),'bad');return}
  if(SV.coins<it.cost){showMsg(tr('msg.noCoinsShort'),'bad');return}
  SV.coins-=it.cost;SV.skins[cat+':'+id]=true;SV.skin[cat]=id;save();setCoins();
  try{AU.coin()}catch(e){}
  showToast(skinName(it)+tr('msg.equipped'));
  try{renderShop()}catch(e){}
}
function equipSkin(cat,id){
  if(!hasSkin(cat,id))return;
  SV.skin[cat]=id;save();
  showToast(skinName(skinItem(cat,id)));
  try{renderShop()}catch(e){}
}
function skinShirtCol(){const it=skinItem('shirt',SV.skin.shirt);return (it&&it.col)||[40,30,22]}
function skinShirt(){return skinItem('shirt',SV.skin.shirt)||SKIN_SHIRTS[0]}
function skinBootCol(){const it=skinItem('boots',SV.skin.boots);return (it&&it.col)||[40,30,22]}
function skinBoot(){return skinItem('boots',SV.skin.boots)||SKIN_BOOTS[0]}
function skinHat(){return skinItem('hat',SV.skin.hat)||SKIN_HATS[0]}
function skinEffect(key){
  try{
    let v=0;
    const sh=skinItem('shirt',SV.skin.shirt);if(sh&&sh.xp&&key==='xp')v+=sh.xp;
    const bo=skinItem('boots',SV.skin.boots);if(bo&&bo.tension&&key==='tension')v+=bo.tension;
    const ha=skinItem('hat',SV.skin.hat);if(ha&&ha.rare&&key==='rare')v+=ha.rare;
    return v;
  }catch(e){return 0}
}
function skinBonusText(cat,id){
  const it=skinItem(cat,id);if(!it)return '';
  if(cat==='shirt'&&it.xp>0)return ' [+'+Math.round(it.xp*100)+'% XP]';
  if(cat==='boots'&&it.tension>0)return ' [-'+Math.round(it.tension*100)+'% '+tr('rod.tension')+']';
  if(cat==='hat'&&it.rare>0)return ' [+'+Math.round(it.rare*100)+'% '+tr('rod.rare')+']';
  return '';
}
