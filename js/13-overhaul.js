'use strict';
/* Maré Mansa v1.2 — migração, objetivo visível, foto do troféu, isca inicial. */
(function(){
  /* ---------- migração de saves antigos ---------- */
  if (SV.up == null) SV.up = {};
  if (SV.boia == null) SV.boia = 3;
  if (SV.up.sonar == null) SV.up.sonar = 0;
  if (SV.up.line == null) SV.up.line = 0;
  if (SV.up.reel == null) SV.up.reel = 0;
  if (SV.up.lure == null) SV.up.lure = 0;
  if (SV.bait == null) SV.bait = {};
  if (SV.bait.massa == null) SV.bait.massa = 3; // bônus de migração
  // v2.4: migra saves antigos p/ sistema mensal
  try{if (SV.quests && SV.quests.monthly == null) SV.quests.monthly = [];}catch(e){}
  try{if (SV.quests && SV.quests.monthlyKey == null) SV.quests.monthlyKey = '';}catch(e){}
  // v2.3: normaliza save antigo rico p/ nova economia (teto suave em 3000 moedas) + garante flags da jornada nova
  try{
    if ((SV.coins|0) > 3000){ SV.coins = 3000; }
    if (SV.journey && SV.journey.flags && SV.journey.flags.soldCoins == null) SV.journey.flags.soldCoins = 0;
  }catch(e){}
  if (!Array.isArray(SV.trophies)) SV.trophies = [];
  if (SV.vehicles == null) SV.vehicles = {};
  // quem já desbravou mantém o acesso: concede o veículo do cenário visitado
  try{
    const JF = SV.journey && SV.journey.flags;
    if ((JF && JF.visitedRio) || SV.loc === 'rio') SV.vehicles.bike = true;
    if ((JF && JF.visitedMar) || SV.loc === 'mar') SV.vehicles.canoa = true;
    const need = {rio:'bike',pantanal:'carro',mar:'canoa',altomar:'barco',recife:'lancha'};
    if (need[SV.loc] && SV.vehicles[need[SV.loc]]) SV.equippedVehicle = need[SV.loc];
  }catch(e){}
  save();

  /* isca inicial automática para não travar novatos */
  function ensureBait(){
    try{ if(typeof autoBait==='function')autoBait(); }catch(e){}
  }

  /* ---------- botão "Guardar troféu" no card ---------- */
  if (typeof showCard === 'function'){
    const _sc = showCard;
    showCard = function(){
      const r = _sc.apply(this, arguments);
      try{
        const old = $('btnTrophy'); if (old) old.remove();
        const lc = window.__lastCatch, keep = $('btnKeep');
        if (lc && !lc.saved && keep){
          const b = document.createElement('button');
          b.id = 'btnTrophy'; b.className = 'bigbtn';
          b.style.background = 'var(--gold)'; b.style.color = '#4b2f08'; b.style.marginTop = '8px';
          b.textContent = tr('card.trophy');
          keep.after(b);
          b.addEventListener('click', ()=>{
            try{
              if (!window.__lastCatch || window.__lastCatch.saved) return;
              if (!Array.isArray(SV.trophies)) SV.trophies = [];
              SV.trophies.push({ spId: lc.spId, weight: lc.weight, value: lc.value, t: Date.now() });
              if (SV.trophies.length > 40) SV.trophies.splice(0, SV.trophies.length - 40);
              save();
              window.__lastCatch.saved = true;
              try{if(typeof onTrophySaved==='function')onTrophySaved()}catch(e){}
              showToast(tr('msg.trophySaved'));
              b.remove();
            }catch(e){}
          });
        }
      }catch(e){}
      return r;
    };
  }

  /* ---------- música de batalha entra/sai com a briga ---------- */
  if (typeof endFight === 'function'){
    const _ef = endFight;
    endFight = function(){ const r = _ef.apply(this, arguments); try{ if(AU&&AU.musicKick)AU.musicKick(); }catch(e){} return r; };
  }
  if (typeof landFish === 'function'){
    const _lf = landFish;
    landFish = function(){ const r = _lf.apply(this, arguments); try{ if(AU&&AU.musicKick)AU.musicKick(); }catch(e){} return r; };
  }

  /* ---------- menu principal: rótulo + resumo do save + novo jogo ---------- */
  function defaultSave(lang){
    return {
      coins:0,up:{line:0,reel:0,lure:0,sonar:0},disc:{},best:{},tot:0,muted:SV.muted,music:SV.music,musicVol:SV.musicVol,lang:lang||SV.lang||detectLang(),xp:0,level:1,ach:{},bait:{massa:5},boia:3,
      boats:{lagoa:true},vehicles:{},equippedVehicle:null,lastCatchT:-99,loc:'lagoa',
      rods:['simples'],equippedRod:'simples',lastBait:null,trophies:[],skin:{shirt:'verde',boots:'marrom',hat:'palha',mascot:'none'},skins:{},
      quests:{dailyKey:'',daily:[],weeklyKey:'',weekly:[],monthlyKey:'',monthly:[],contract:null,contracts:[],ver:0},
      season:{number:currentSeasonNumber(),pts:0,claimed:[],ver:0},
      stats:{questsCompleted:0,contractsCompleted:0,legendaries:0,maxCombo:0},
      journey:{step:0,claimed:[],done:false,flags:{}},
      streak:{last:'',count:0},tutorial:{done:false},
      sessionBucket:[]
    };
  }
  function wipeSave(){
    try{
      const lang=SV.lang;
      // 12-journey capturou J/JF em load-time: reset in-place (mesmo objeto/flags) p/ Jornada zerar de verdade
      const oldJ=(SV&&SV.journey)||null;
      if(oldJ){
        oldJ.step=0;oldJ.claimed=[];oldJ.done=false;
        if(oldJ.flags){for(const k of Object.keys(oldJ.flags))delete oldJ.flags[k];}
      }
      const oldStreak=(SV&&SV.streak)||null;
      if(oldStreak){oldStreak.last='';oldStreak.count=0;}
      const oldTut=(SV&&SV.tutorial)||null;
      if(oldTut)oldTut.done=false;
      localStorage.removeItem('mare-mansa-v5');
      localStorage.removeItem('mare-mansa-v4');
      SV=defaultSave(lang);
      if(oldJ)SV.journey=oldJ;         // reaproveita o MESMO objeto (J do IIFE continua válido)
      if(oldStreak)SV.streak=oldStreak;
      if(oldTut)SV.tutorial=oldTut;
      try{currentLoc='lagoa'}catch(e){}
      try{activeBait=null;baitUses=0}catch(e){}
      try{comboCount=0;comboTimer=0;if(typeof updateComboUI==='function')updateComboUI()}catch(e){}
      save();
      try{ensureBait()}catch(e){}
      try{setCoins();setTot()}catch(e){}
      try{updateXPUI()}catch(e){}
      try{checkUnlockRods()}catch(e){}
      try{refreshDailyQuestsIfNeeded()}catch(e){}
      try{refreshWeeklyQuestsIfNeeded()}catch(e){}
      try{refreshContractsIfNeeded()}catch(e){}
      try{checkSeasonReset()}catch(e){}
      try{updateJournalBadge()}catch(e){}
      try{updateBucketUI()}catch(e){}
      try{const l=getLoc();$('locChip').textContent=l.icon+' '+locName(l);updateVehChip()}catch(e){}
      paintSplashMenu();
      try{showToast('🧹 '+tr('menu.newDone'))}catch(e){}
    }catch(e){}
  }
  function paintSplashMenu(){
    try{
      const found=SPECIES.filter(s=>SV.disc[s.id]).length;
      const has=SV.tot>0||found>0;
      $('btnStart').textContent=has?tr('menu.continue'):tr('menu.startNew');
      const ng=$('btnNewGame');
      if(ng){
        ng.style.display='block'; // sempre visível no menu inicial (mesmo com save zerado)
        ng.textContent=tr('menu.newgame');
        if(!ng.dataset.bound){
          ng.dataset.bound='1';
          ng.addEventListener('click',()=>{ wipeSave(); }); // sem popup de confirmação
        }
      }
      let best=0;for(const k in SV.best)best=Math.max(best,SV.best[k]);
      let obj='';
      if(window.Journey&&window.Journey.STEPS){
        const J=SV.journey, steps=window.Journey.STEPS;
        obj=(!J||J.done||J.step>=steps.length)?tr('j.legend'):(tr('j.goal')+jt(steps[J.step].id).title);
      }
      $('splashSave').innerHTML=tr('menu.level')+SV.level+' • '+SV.tot+' '+tr('menu.catches')+' • '+found+'/'+SPECIES.length+' '+tr('menu.album')+(best>0?' • '+tr('menu.record')+' '+fmt(best)+' kg':'')+(obj?'<br>'+obj:'');
      const mv=$('menuVer');if(mv)mv.textContent='Maré Mansa '+(window.MARE_MANSA_VERSION||'')+' • itch.io';
    }catch(e){}
  }
  paintSplashMenu();

  /* ---------- diversos ---------- */
  document.getElementById('btnStart').addEventListener('click', ()=>{ ensureBait(); }, { once:false });
  ensureBait();
  window.Overhaul = { ensureBait, paintSplashMenu, wipeSave };
})();
