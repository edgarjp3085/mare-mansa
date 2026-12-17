'use strict';
/* Maré Mansa — js/08-ui.js (extraído de pesca.html, sem alterações de lógica) */
/* ============ UI ============ */
const coinsEl=$('coins'),totEl=$('tot'),msgEl=$('msg'),hintEl=$('hint'),fightEl=$('fight'),fightTitle=$('fightTitle'),tenFill=$('tenFill'),capFill=$('capFill');
let msgTO=null,hintTO=null,toastTO=null,lastMsgT=0;
let toastQ=[],toastBusy=false;
const _hintSeen={};
function setCoins(){coinsEl.textContent=SV.coins}
function setTot(){totEl.textContent=SV.tot}

const seasonChip=$('seasonChip');
const comboLostEl=$('comboLost');
const combolostTO=null;

function updateSeasonCountdown(){
  if(!seasonChip)return;
  const daysLeft=seasonEndsInDays();
  seasonChip.textContent='Temporada: '+daysLeft+' dia'+(daysLeft===1?'':'s');
  seasonChip.classList.toggle('warn',daysLeft<=3);
}

function showComboLost(){
  if(!comboLostEl)return;
  comboLostEl.classList.add('show');
  clearTimeout(comboLostTO);
  setTimeout(()=>{if(comboLostEl)comboLostEl.classList.remove('show')},1200);
}

function round1(n){return Math.round(n*10)/10}
function showMsg(t,cls=''){msgEl.textContent=t;msgEl.className='show '+cls;lastMsgT=Date.now();hintEl.classList.remove('show');clearTimeout(hintTO);clearTimeout(msgTO);try{document.body.classList.add('msgon')}catch(e){}msgTO=setTimeout(()=>{msgEl.className='';try{document.body.classList.remove('msgon')}catch(e){}},2000)}
function showHint(t,tag){if(tag){_hintSeen[tag]=(_hintSeen[tag]||0)+1;if(_hintSeen[tag]>2)return}hintEl.textContent=t;hintEl.classList.add('show');clearTimeout(hintTO);hintTO=setTimeout(()=>hintEl.classList.remove('show'),4500)}
function hint(t,tag){showHint(t,tag)}
function showToast(t){toastQ.push(t);if(toastQ.length>3)toastQ.splice(0,toastQ.length-3);pumpToast()}
function pumpToast(){if(toastBusy)return;const t=toastQ.shift();if(t==null)return;toastBusy=true;const el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toastTO);toastTO=setTimeout(()=>{el.classList.remove('show');toastBusy=false;setTimeout(pumpToast,250)},2200)}
function showFightUI(){fightEl.classList.add('on');$('btnGiveUp').classList.add('on')}
function hideFightUI(){fightEl.classList.remove('on');$('btnGiveUp').classList.remove('on')}
function phaseInfo(t){const en=lang()==='en';if(t<0.10)return[en?'Dawn':'Amanhecer','sun'];if(t<0.40)return[en?'Day':'Dia','sun'];if(t<0.64)return[en?'Golden Hour':'Hora Dourada','sun'];if(t<0.72)return[en?'Dusk':'Anoitecer','moon'];return[en?'Night':'Noite','moon']}
function isGolden(t){return t>=0.40&&t<0.64}
let lastPhase='',_lastGWarn='##';
function updateClock(){const[lbl,ic]=phaseInfo(dayT);if(lbl!==lastPhase){lastPhase=lbl;if(isGolden(dayT)&&state!=='title')showMsg(tr('msg.golden'),'gold')}const gNow=isGolden(dayT);if(gNow!==window.__lastGold){window.__lastGold=gNow;try{updatePerkPanel()}catch(e){}}const goldenStart=0.38,goldenEnd=0.64;const timeToGolden=(dayT<goldenStart)?(goldenStart-dayT)*DAY_LEN:0;const gw=timeToGolden>0&&timeToGolden<12?tr('warn.goldIn')+Math.ceil(timeToGolden)+tr('warn.s'):(dayT>=goldenEnd&&dayT<goldenEnd+0.05?tr('warn.ending'):null);if(gw!==_lastGWarn){_lastGWarn=gw;const gWarn=$('goldenWarn');if(gw==null)gWarn.classList.remove('show');else{gWarn.classList.add('show');gWarn.textContent=gw}}}
/* ============ PAINÉIS ============ */
const panels={shop:$('shop'),album:$('album'),help:$('help'),journal:$('journal'),bucket:$('bucket'),bag:$('bag'),settings:$('settings')};
let cardOpen=false;
function anyOpen(){return state==='title'||cardOpen||Object.values(panels).some(p=>p.classList.contains('open'))}
function openPanel(name){
  for(const k in panels)panels[k].classList.toggle('open',k===name);
  if(name==='shop')renderShop();
  if(name==='album')renderAlbum();
  if(name==='journal')renderJournal();
  if(name==='bucket')renderBucket();
  if(name==='bag')renderBag();
}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>panels[b.dataset.close].classList.remove('open')));
$('btnJournal').addEventListener('click',()=>openPanel(panels.journal.classList.contains('open')?'':'journal'));
$('btnShop').addEventListener('click',()=>openPanel(panels.shop.classList.contains('open')?'':'shop'));
$('btnAlbum').addEventListener('click',()=>openPanel(panels.album.classList.contains('open')?'':'album'));
$('btnHelp').addEventListener('click',()=>openPanel(panels.help.classList.contains('open')?'':'help'));
$('btnBucket').addEventListener('click',()=>openPanel(panels.bucket.classList.contains('open')?'':'bucket'));
$('btnBag').addEventListener('click',()=>openPanel(panels.bag.classList.contains('open')?'':'bag'));
$('btnSettings').addEventListener('click',()=>{syncSettings();openPanel(panels.settings.classList.contains('open')?'':'settings')});
function syncSettings(){
  const sOn=!AU.muted,mOn=SV.music!==false,mv=Math.round(AU.musVol()*100);
  const sBtn=$('setSound'),mBtn=$('setMusic');
  if(sBtn){sBtn.textContent=sOn?tr('set.on'):tr('set.off');sBtn.classList.toggle('on',sOn)}
  if(mBtn){mBtn.textContent=mOn?tr('set.onF'):tr('set.offF');mBtn.classList.toggle('on',mOn)}
  $('musicVol').value=mv;$('musicVolLbl').textContent=mv+'%';
  const bs=$('btnSound');if(bs)bs.classList.toggle('muted',AU.muted);
  const bm=$('btnMusic');if(bm)bm.classList.toggle('off',!mOn);
}
$('setSound').addEventListener('click',()=>{AU.setMuted(!AU.muted);SV.muted=AU.muted;save();syncSettings()});
$('setMusic').addEventListener('click',()=>{AU.toggleMusic();syncSettings()});
$('musicVol').addEventListener('input',e=>{const v=AU.setMusicVol(e.target.value/100);$('musicVolLbl').textContent=Math.round(v*100)+'%'});

$('btnGiveUp').addEventListener('click',()=>{if(state==='hooked'&&F){endFight(tr('msg.cutline'),'bad');AU.plopS()}});

let journalTab='journey';
document.querySelectorAll('#journalTabs button').forEach(b=>b.addEventListener('click',()=>{
  journalTab=b.dataset.tab;
  document.querySelectorAll('#journalTabs button').forEach(x=>x.classList.toggle('on',x===b));
  renderJournal();
}));
function paintTabBadges(){
  const counts={journey:0,quests:0,contracts:0,rods:0,season:0,rank:0};
  try{
    for(const q of SV.quests.daily)if(q.progress>=q.need&&!q.claimed)counts.quests++;
    for(const q of SV.quests.weekly)if(q.progress>=q.need&&!q.claimed)counts.quests++;
    if(SV.quests.monthly)for(const q of SV.quests.monthly)if(q.progress>=q.need&&!q.claimed)counts.quests++;
    let nC=0;for(const c of (Array.isArray(SV.quests.contracts)?SV.quests.contracts:[]))if(c&&!c.claimed&&c.progress>=1)nC++;
    counts.contracts=nC;
    if(SV.season)for(const t of SEASON_TIERS){if(!SV.season.claimed.includes(t.id)&&SV.season.pts>=t.pt)counts.season++}
    if(window.Journey&&typeof window.Journey.claimCount==='function')counts.journey=window.Journey.claimCount();
  }catch(e){}
  document.querySelectorAll('#journalTabs button').forEach(btn=>{
    const n=counts[btn.dataset.tab]||0;
    let bdg=btn.querySelector('.tabbadge');
    if(n>0){
      if(!bdg){bdg=document.createElement('span');bdg.className='tabbadge';btn.appendChild(bdg)}
      bdg.textContent=n;bdg.classList.remove('hidden');
    }else if(bdg)bdg.classList.add('hidden');
  });
}
let bagTab='rods';
document.querySelectorAll('#bagTabs button').forEach(b=>b.addEventListener('click',()=>{
  bagTab=b.dataset.tab;
  document.querySelectorAll('#bagTabs button').forEach(x=>x.classList.toggle('on',x===b));
  renderBag();
}));
/* ============ BALDE ============ */
function addToBucket(sp,weight,value,locId){
  SV.sessionBucket.push({spId:sp.id,name:sp.name,weight,value,locId,rar:sp.rar,t:Date.now()});
  updateBucketUI();
  const btn=$('btnBucket');
  btn.classList.remove('attention');void btn.offsetWidth;btn.classList.add('attention');
}
function updateBucketUI(){
  const n=SV.sessionBucket.length;
  const badge=$('bucketCount');
  if(n>0){badge.textContent=n;badge.classList.remove('hidden')}else badge.classList.add('hidden');
}
function renderBucket(){
  const b=$('bucketBody');b.innerHTML='';
  if(!SV.sessionBucket.length){
    const p=document.createElement('p');p.className='bucketempty';
    p.textContent=tr('bucket.empty');
    b.appendChild(p);return;
  }
  const head=document.createElement('div');head.className='buckethead';
  const total=SV.sessionBucket.reduce((s,x)=>s+x.value,0);
  head.innerHTML='<b>'+tr('bucket.head')+'</b><span>'+SV.sessionBucket.length+' '+tr('bucket.fish')+' • '+total+' '+tr('bucket.toreceive')+'</span>';
  b.appendChild(head);
  const sorted=[...SV.sessionBucket].sort((a,b2)=>b2.rar-a.rar||b2.value-a.value);
  for(const item of sorted){
    const sp=SPECIES.find(x=>x.id===item.spId);
    const row=document.createElement('div');
    row.className='bucketrow'+(item.rar===0?' trash':'');
    const c=document.createElement('canvas');c.width=148;c.height=76;
    row.appendChild(c);
    const info=document.createElement('div');info.className='binfo';
    const loc=LOCATIONS.find(l=>l.id===item.locId);
    info.innerHTML='<div class="bname">'+(sp?spName(sp):item.name)+'</div>'+
      '<div class="bmeta">'+rarName(item.rar)+' • '+fmt(item.weight)+' kg'+(loc?' • '+loc.icon:'')+'</div>';
    row.appendChild(info);
    const val=document.createElement('div');val.className='bval';val.textContent='+'+item.value;
    row.appendChild(val);
    const bx=document.createElement('button');bx.className='bx';bx.title=tr('bucket.remove');
    bx.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    bx.addEventListener('click',()=>{
      const i=SV.sessionBucket.indexOf(item);
      if(i>=0)SV.sessionBucket.splice(i,1);
      renderBucket();updateBucketUI();
    });
    row.appendChild(bx);
    b.appendChild(row);
    if(sp){
      const g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.translate(37,19);
      const baseLen=sp.len[1]*0.62;
      const fit=Math.min(1,58/baseLen);
      g.scale(fit,fit);
      drawFish(g,sp,baseLen,rand(TAU),{alpha:1});
    }
  }
  if(SV.sessionBucket.length>=1){
    const sell=document.createElement('button');
    sell.className='buy claim';sell.style.cssText='width:100%;margin-top:12px;justify-content:center;font-family:Lilita One;font-size:16px;padding:10px';
    const _total=SV.sessionBucket.reduce((s,x)=>s+x.value,0);
    sell.textContent=tr('bucket.sellall')+' (+'+_total+' '+tr('unit.coins')+')';
    sell.addEventListener('click',()=>{
      const n=SV.sessionBucket.length, tot=SV.sessionBucket.reduce((s,x)=>s+x.value,0);
      SV.sessionBucket=[];SV.coins+=tot;save();setCoins();AU.coin();
      try{if(typeof onSellFish==='function')onSellFish(n,tot)}catch(e){}
      try{if(typeof onCoinsEarned==='function')onCoinsEarned(0,false)}catch(e){}
      try{ // v2.3: rastreia moedas vendidas p/ Jornada (venda200/moedas500)
        if(!SV.journey)SV.journey={step:0,claimed:[],done:false,flags:{}};
        if(!SV.journey.flags)SV.journey.flags={};
        SV.journey.flags.soldCoins=(SV.journey.flags.soldCoins||0)+tot;save();
      }catch(e){}
      showToast('💰 '+tr('bucket.sold')+': +'+tot+' '+tr('unit.coins')+' ('+n+' '+tr('bucket.fish')+')');
      renderBucket();updateBucketUI();
    });
    b.appendChild(sell);
    const clear=document.createElement('button');
    clear.className='bigbtn';clear.style.marginTop='10px';clear.style.background='var(--paper2)';clear.style.fontSize='13px';clear.style.color='#33281C';clear.textContent=tr('bucket.discard');
    clear.addEventListener('click',()=>{
      if(confirm(tr('bucket.confirmdiscard'))){
        SV.sessionBucket=[];renderBucket();updateBucketUI();
      }
    });
    b.appendChild(clear);
  }
}
/* ============ BOLSA ============ */
function renderBag(){
  const b=$('bagBody');b.innerHTML='';
  if(bagTab==='rods')renderBagRods(b);
  else if(bagTab==='baits')renderBagBaits(b);
  else if(bagTab==='quick')renderBagQuick(b);
}
function renderBagRods(b){
  const h=document.createElement('div');
  h.innerHTML='<p style="font-size:12.5px;color:var(--ink2);margin-bottom:10px">'+tr('bag.rodsHint')+'</p>';
  b.appendChild(h);
  for(const r of RODS){
    const has=hasRod(r.id),eq=SV.equippedRod===r.id;
    const div=document.createElement('div');
    div.className='roditem'+(eq?' equipped':'')+(has?'':' locked');
    const stats=rodStatsHTML(r);
    div.innerHTML='<div class="rodicon"><svg viewBox="0 0 24 24" fill="none" stroke="'+r.color+'" stroke-width="2.4" stroke-linecap="round"><path d="M4 20l14-14"/><path d="M17 4a3 3 0 013 3"/><path d="M19 8l-2 2"/></svg></div><div class="rodinfo"><h4>'+rodName(r)+(eq?' <span class="lockbadge" style="background:var(--gold);color:#4b2f08">'+tr('bag.equipped')+'</span>':'')+(has?'':' <span class="lockbadge">🔒</span>')+'</h4><p>'+rodDesc(r)+'</p><div class="rodstats">'+stats+'</div></div>';
    if(has&&!eq){
      const btn=document.createElement('button');btn.className='buy';btn.style.fontSize='12px';btn.style.padding='6px 10px';btn.textContent=tr('bag.equip');
      btn.addEventListener('click',()=>{equipRod(r.id);renderBag()});
      div.appendChild(btn);
    }
    b.appendChild(div);
  }
}
function renderBagBaits(b){
  if(activeBait){
    const cur=document.createElement('div');
    cur.style.cssText='border:2px solid var(--good);border-radius:12px;padding:10px;background:#E6F3EA;margin-bottom:10px;box-shadow:0 2px 0 rgba(35,28,18,.4)';
    cur.innerHTML='<b style="font-size:14px">✅ '+baitName(activeBait)+' '+tr('bag.active')+'</b><p style="font-size:12px;color:var(--ink2);margin-top:2px">'+baitUses+' '+tr('bag.usesleft')+'</p>';
    const stop=document.createElement('button');stop.className='buy';stop.style.cssText='width:100%;margin-top:8px;background:var(--danger)';stop.textContent=tr('bag.stop');
    stop.addEventListener('click',()=>{activeBait=null;baitUses=0;updateBaitUI();renderBag()});
    cur.appendChild(stop);b.appendChild(cur);
  }else{
    const p=document.createElement('p');p.style.cssText='font-size:12.5px;color:var(--ink2);margin-bottom:10px';
    p.textContent=tr('bag.noBait');b.appendChild(p);
  }
  for(const bait of BAITS){
    const owned=SV.bait[bait.id]||0,locked=SV.level<(bait.unlockLevel||1);
    const isActive=activeBait&&activeBait.id===bait.id&&baitUses>0;
    const div=document.createElement('div');
    div.className='baititem';div.style.opacity=(locked||!owned)?'0.62':'1';
    div.innerHTML='<div class="baitinfo"><h4>'+baitName(bait)+(locked?' <span class="lockbadge">🔒 '+tr('shop.level')+' '+bait.unlockLevel+'</span>':'')+'</h4><p>'+baitDesc(bait)+'</p><p style="font-size:12px;color:var(--ink2);margin-top:2px">'+tr('bag.stock')+': '+owned+'</p></div>';
    if(owned>0&&!locked&&!isActive){
      const btn=document.createElement('button');btn.className='buy';btn.style.background='var(--good)';btn.style.fontSize='12.5px';btn.textContent=tr('bag.use');
      btn.addEventListener('click',()=>{
        activeBait=bait;baitUses=bait.uses;SV.bait[bait.id]--;SV.lastBait=bait.id;save();
        showMsg(baitName(bait)+tr('msg.baitOn'),'');updateBaitUI();renderBag();
      });
      div.appendChild(btn);
    }
    b.appendChild(div);
  }
}
function renderBagQuick(b){
  const h=document.createElement('div');
  h.innerHTML='<p style="font-size:12.5px;color:var(--ink2);margin-bottom:8px">'+tr('bag.quickHint')+'</p>';
  b.appendChild(h);
  const grid=document.createElement('div');grid.className='shortcutgrid';
  const items=[
    {icon:'🏪',name:tr('sc.shop'),desc:tr('sc.shopSub'),action:()=>{panels.bag.classList.remove('open');try{shopTab='rods';document.querySelectorAll('#shopTabs button').forEach(y=>y.classList.toggle('on',y.dataset.tab==='rods'))}catch(e){}openPanel('shop')}},
    {icon:'📔',name:tr('sc.journal'),desc:tr('sc.journalSub'),action:()=>{panels.bag.classList.remove('open');openPanel('journal')}},
    {icon:'📖',name:tr('sc.album'),desc:tr('sc.albumSub'),action:()=>{panels.bag.classList.remove('open');openPanel('album')}},
    {icon:'🪣',name:tr('sc.bucket'),desc:tr('sc.bucketSub'),svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7.5h15l-1.4 11.2a1.6 1.6 0 01-1.6 1.4H7.5a1.6 1.6 0 01-1.6-1.4z"/><path d="M3 7.5h18"/><path d="M8.5 7.5c0-2.8 1.6-4.5 3.5-4.5s3.5 1.7 3.5 4.5"/></svg>',action:()=>{panels.bag.classList.remove('open');openPanel('bucket')}},
    {icon:'🚤',name:tr('sc.boats'),desc:tr('sc.boatsSub'),action:()=>{panels.bag.classList.remove('open');try{shopTab='boats';document.querySelectorAll('#shopTabs button').forEach(y=>y.classList.toggle('on',y.dataset.tab==='boats'))}catch(e){}openPanel('shop')}},
    {icon:'❓',name:tr('sc.help'),desc:tr('sc.helpSub'),action:()=>{panels.bag.classList.remove('open');openPanel('help')}},
  ];
  for(const it of items){
    const el=document.createElement('button');el.className='shortcut';
    el.innerHTML='<div class="sic">'+(it.svg||it.icon)+'</div><div class="stxt"><b>'+it.name+'</b><span>'+it.desc+'</span></div>';
    el.addEventListener('click',it.action);
    grid.appendChild(el);
  }
  b.appendChild(grid);
}
/* ============ JOURNAL ============ */
function renderJournal(){
  const b=$('journalBody');
  b.innerHTML='';
  if(journalTab==='quests')renderQuestsTab(b);
  else if(journalTab==='contracts')renderContractsTab(b);
  else if(journalTab==='rods')renderRodsTab(b);
  else if(journalTab==='season')renderSeasonTab(b);
  else if(journalTab==='rank')renderRankTab(b);
  updateJournalBadge();
}
function rodRewardHTML(rodId){const r=RODS.find(x=>x.id===rodId);return '<span class="rw" style="color:var(--purple)">🎣 '+(r?rodName(r):rodId)+'</span>'}
function questCard(q,scope,onClaim){
  const done=q.progress>=q.need;
  const card=document.createElement('div');
  card.className='questcard'+(done?' done':'')+(q.claimed?' claimed':'');
  const scopeTag=scope==='daily'?'<span class="qtag daily">'+tr('q.dailyTag')+'</span>':scope==='weekly'?'<span class="qtag weekly">'+tr('q.weeklyTag')+'</span>':scope==='monthly'?'<span class="qtag weekly" style="background:var(--purple);color:#FFF6E8">'+tr('q.monthlyTag')+'</span>':'<span class="qtag contract">'+tr('q.contractTag')+'</span>';
  const pct=clamp(q.progress/q.need*100,0,100);
  card.innerHTML='<div class="qhead"><div class="qic">'+q.icon+'</div><div class="qinfo"><h4>'+questDesc(q)+' '+scopeTag+'</h4><p>'+q.progress+' '+tr('q.of')+' '+q.need+'</p></div></div><div class="qprog"><div class="qprogbar"><div style="width:'+pct+'%"></div></div></div>';
  const meta=document.createElement('div');meta.className='qmeta';
  const rw=document.createElement('div');rw.className='qreward';
  if(q.reward.coins)rw.innerHTML+='<span class="rw">'+coinSVG+' '+q.reward.coins+'</span>';
  if(q.reward.xp)rw.innerHTML+='<span class="rw" style="color:var(--accent)">✦ '+q.reward.xp+' XP</span>';
  if(q.reward.rod)rw.innerHTML+=rodRewardHTML(q.reward.rod);
  meta.appendChild(rw);
  card.appendChild(meta);
  if(done&&!q.claimed){
    const btn=document.createElement('button');
    btn.className='claimbtn';btn.textContent=tr('q.rescue');
    btn.addEventListener('click',onClaim);
    card.appendChild(btn);
  }else if(q.claimed){
    const btn=document.createElement('button');
    btn.className='claimbtn';btn.disabled=true;btn.textContent='✓ '+tr('q.claimed');
    card.appendChild(btn);
  }
  return card;
}
function renderQuestsTab(b){
  refreshDailyQuestsIfNeeded();
  refreshWeeklyQuestsIfNeeded();
  try{if(typeof refreshMonthlyQuestsIfNeeded==='function')refreshMonthlyQuestsIfNeeded()}catch(e){}
  const h1=document.createElement('div');h1.innerHTML='<h3 style="font-family:Lilita One;font-size:17px;margin:4px 0 8px">🌞 '+tr('q.daily')+'</h3>';b.appendChild(h1);
  for(const q of SV.quests.daily)b.appendChild(questCard(q,'daily',()=>claimQuest(q)));
  const h2=document.createElement('div');h2.innerHTML='<h3 style="font-family:Lilita One;font-size:17px;margin:14px 0 8px">📅 '+tr('q.weekly')+'</h3>';b.appendChild(h2);
  for(const q of SV.quests.weekly)b.appendChild(questCard(q,'weekly',()=>claimQuest(q)));
  const h3=document.createElement('div');h3.innerHTML='<h3 style="font-family:Lilita One;font-size:17px;margin:14px 0 8px">📆 '+tr('q.monthly')+'</h3>';b.appendChild(h3);
  if(SV.quests.monthly)for(const q of SV.quests.monthly)b.appendChild(questCard(q,'monthly',()=>claimQuest(q)));
  const hint=document.createElement('p');hint.style.cssText='font-size:12px;color:var(--ink2);margin-top:12px;text-align:center';
  hint.textContent=tr('q.renewD');
  b.appendChild(hint);
}
function renderContractsTab(b){
  refreshContractsIfNeeded();
  const list=(typeof contractsList==='function')?contractsList():[];
  const h=document.createElement('div');h.innerHTML='<h3 style="font-family:Lilita One;font-size:17px;margin:4px 0 8px">📜 '+tr('q.contracts')+'</h3>';b.appendChild(h);
  if(!list.length){const p=document.createElement('p');p.style.cssText='font-size:13.5px;color:var(--ink2);text-align:center;margin-top:16px';p.textContent=tr('q.noContract');b.appendChild(p);return}
  for(const c of list){
    if(!c)continue;
    const done=c.progress>=1;
    const card=document.createElement('div');
    card.className='questcard'+(done?' done':'')+(c.claimed?' claimed':'');
    card.innerHTML='<div class="qhead"><div class="qic">'+c.icon+'</div><div class="qinfo"><h4>'+cName(c)+' <span class="qtag contract">'+tr('q.contractTag')+'</span></h4><p>'+cDesc(c)+'</p></div></div>';
    const steps=document.createElement('div');steps.innerHTML=contractStepsHTML(c);card.appendChild(steps);
    const rw=document.createElement('div');rw.className='qreward';
    if(c.reward.coins)rw.innerHTML+='<span class="rw">'+coinSVG+' '+c.reward.coins+'</span>';
    if(c.reward.xp)rw.innerHTML+='<span class="rw" style="color:var(--accent)">✦ '+c.reward.xp+' XP</span>';
    if(c.reward.rod)rw.innerHTML+=rodRewardHTML(c.reward.rod);
    card.appendChild(rw);
    if(done&&!c.claimed){
      const btn=document.createElement('button');btn.className='claimbtn';btn.textContent=tr('q.deliver');
      btn.addEventListener('click',()=>{claimContract(c)});
      card.appendChild(btn);
    }else if(c.claimed){
      const btn=document.createElement('button');btn.className='claimbtn';btn.disabled=true;btn.textContent='✓ '+tr('q.finished');card.appendChild(btn);
    }
    b.appendChild(card);
  }
  const p=document.createElement('p');p.style.cssText='font-size:12px;color:var(--ink2);margin-top:10px;text-align:center';
  p.textContent=tr('q.contractHint');b.appendChild(p);
}
function renderRodsTab(b){
  const h=document.createElement('div');h.innerHTML='<h3 style="font-family:Lilita One;font-size:17px;margin:4px 0 8px">🎣 '+tr('q.rodsTitle')+'</h3>';b.appendChild(h);
  for(const r of RODS){
    const has=hasRod(r.id),eq=SV.equippedRod===r.id;
    const div=document.createElement('div');
    div.className='roditem'+(eq?' equipped':'')+(has?'':' locked');
    const stats=rodStatsHTML(r);
    div.innerHTML='<div class="rodicon"><svg viewBox="0 0 24 24" fill="none" stroke="'+r.color+'" stroke-width="2.4" stroke-linecap="round"><path d="M4 20l14-14"/><path d="M17 4a3 3 0 013 3"/><path d="M19 8l-2 2"/></svg></div><div class="rodinfo"><h4>'+rodName(r)+(eq?' <span class="lockbadge" style="background:var(--gold);color:#4b2f08">'+tr('bag.equipped')+'</span>':'')+(has?'':' <span class="lockbadge">🔒</span>')+'</h4><p>'+rodDesc(r)+'</p><div class="rodstats">'+stats+'</div></div>';
    if(has&&!eq){
      const btn=document.createElement('button');btn.className='buy';btn.style.fontSize='12.5px';btn.style.padding='6px 10px';btn.textContent=tr('bag.equip');
      btn.addEventListener('click',()=>equipRod(r.id));
      div.appendChild(btn);
    }
    b.appendChild(div);
  }
  const p=document.createElement('p');p.style.cssText='font-size:12px;color:var(--ink2);margin-top:12px;text-align:center';
  p.textContent=tr('q.rodsHint');b.appendChild(p);
}
function renderSeasonTab(b){
  checkSeasonReset();
  const sn=SV.season.number,pts=SV.season.pts,end=seasonEndsInDays();
  const seasonbar=document.createElement('div');seasonbar.className='seasonbar';
  seasonbar.innerHTML='<h3>🏅 '+tr('season.title')+' '+sn+'</h3><div class="st">'+tr('season.ends')+end+tr('season.days')+pts+tr('season.points')+'</div>';
  const tiers=document.createElement('div');tiers.className='tierrow';
  for(const t of SEASON_TIERS){
    const reached=pts>=t.pt;
    const el=document.createElement('div');
    el.className='tier'+(reached?' on':'');
    el.innerHTML='<div class="tname">'+seasonTierName(t).toUpperCase()+'</div><div class="treq">'+t.pt+' pt</div>';
    tiers.appendChild(el);
  }
  seasonbar.appendChild(tiers);
  b.appendChild(seasonbar);
  const h=document.createElement('div');h.innerHTML='<h3 style="font-family:Lilita One;font-size:16px;margin:8px 0">'+tr('season.rewards')+'</h3>';b.appendChild(h);
  for(const t of SEASON_TIERS){
    const reached=pts>=t.pt,claimed=SV.season.claimed.includes(t.id);
    const row=document.createElement('div');
    row.className='questcard'+(reached?' done':'')+(claimed?' claimed':'');
    const rw=[];
    if(t.reward.coins)rw.push('<span class="rw">'+coinSVG+' '+t.reward.coins+'</span>');
    if(t.reward.xp)rw.push('<span class="rw" style="color:var(--accent)">✦ '+t.reward.xp+' XP</span>');
    if(t.reward.rod)rw.push(rodRewardHTML(t.reward.rod));
    row.innerHTML='<div class="qhead"><div class="qic">🏅</div><div class="qinfo"><h4>'+tr('season.tier')+seasonTierName(t)+'</h4><p>'+t.pt+tr('season.seasonPts')+'</p></div></div><div class="qreward">'+rw.join('')+'</div>';
    if(reached&&!claimed){
      const btn=document.createElement('button');btn.className='claimbtn';btn.textContent=tr('q.rescue');
      btn.addEventListener('click',()=>claimSeasonTier(t.id));
      row.appendChild(btn);
    }else if(claimed){const btn=document.createElement('button');btn.className='claimbtn';btn.disabled=true;btn.textContent='✓ '+tr('q.claimed');row.appendChild(btn)}
    b.appendChild(row);
  }
  const p=document.createElement('p');p.style.cssText='font-size:12px;color:var(--ink2);margin-top:10px;text-align:center';
  p.textContent=tr('season.hint');b.appendChild(p);
}
function renderRankTab(b){
  const r=getRank(),sc=computeRankScore();
  const next=RANKS.find(x=>x.min>sc);
  const card=document.createElement('div');card.className='rankcard';
  card.innerHTML='<div class="ricon">'+r.icon+'</div><div class="rname">'+rankName(r)+'</div><div class="rsub">'+tr('rank.score')+sc+(next?' • '+tr('rank.next')+': '+rankName(next)+' ('+next.min+')':' • '+tr('rank.max'))+'</div>';
  if(next){
    const pct=clamp((sc-r.min)/(next.min-r.min)*100,0,100);
    card.innerHTML+='<div class="rankbar"><div style="width:'+pct+'%"></div></div>';
  }
  b.appendChild(card);
  const sg=document.createElement('div');sg.className='statgrid';
  const found=SPECIES.filter(s=>SV.disc[s.id]).length;
  const achCount=Object.keys(SV.ach).filter(k=>SV.ach[k]).length;
  const legendaries=countLegendary();
  const season=SV.season.pts||0;
  const stats=[
    [tr('rank.level'),SV.level],[tr('rank.catches'),SV.tot],[tr('rank.species'),found+'/'+SPECIES.length],
    [tr('rank.ach'),achCount+'/'+ACH_DEFS.length],[tr('rank.quests'),SV.stats.questsCompleted||0],
    [tr('rank.contracts'),SV.stats.contractsCompleted||0],[tr('rank.legend'),legendaries],[tr('rank.season'),season+' pt'],
  ];
  for(const [k,v] of stats){
    const el=document.createElement('div');el.className='sg';
    el.innerHTML='<div class="k">'+k+'</div><div class="v">'+v+'</div>';
    sg.appendChild(el);
  }
  b.appendChild(sg);
}
/* ============ LOJA ============ */
let shopTab='rods';
document.querySelectorAll('#shopTabs button').forEach(x=>{
  x.addEventListener('click',()=>{
    shopTab=x.dataset.tab;
    document.querySelectorAll('#shopTabs button').forEach(y=>y.classList.toggle('on',y===x));
    renderShop();
  });
});
function renderShop(){
  const b=$('shopBody');const scroll=b.scrollTop;b.innerHTML='';
  if(shopTab==='boats')renderShopBoats(b);
  else if(shopTab==='scenarios')renderShopScenarios(b);
  else if(shopTab==='gear')renderShopGear(b);
  else if(shopTab==='baits')renderShopBaits(b);
  else if(shopTab==='style')renderShopStyle(b);
  else renderShopRods(b);
  b.scrollTop=scroll;
}
function renderShopRods(b){
  let h=document.createElement('div');h.innerHTML='<h3 style="font-family:Lilita One;font-size:18px;margin:4px 0 10px">🎣 Varas</h3>';b.appendChild(h);
  for(const r of RODS){
    const has=hasRod(r.id),eq=SV.equippedRod===r.id;
    const div=document.createElement('div');
    div.className='roditem'+(eq?' equipped':'')+(has?'':' locked');
    const stats=rodStatsHTML(r);
    let obtain='';
    if(r.obtain==='quest_semanal')obtain=tr('q.rodWeekly');
    else if(r.obtain==='3_lendarios')obtain=tr('q.rodLegend');
    else obtain=tr('shop.level')+' '+r.unlockLevel;
    div.innerHTML='<div class="rodicon"><svg viewBox="0 0 24 24" fill="none" stroke="'+r.color+'" stroke-width="2.4" stroke-linecap="round"><path d="M4 20l14-14"/><path d="M17 4a3 3 0 013 3"/><path d="M19 8l-2 2"/></svg></div><div class="rodinfo"><h4>'+rodName(r)+(eq?' <span class="lockbadge" style="background:var(--gold);color:#4b2f08">'+tr('bag.equipped')+'</span>':'')+(has?'':' <span class="lockbadge">🔒 '+obtain+'</span>')+'</h4><p>'+rodDesc(r)+'</p><div class="rodstats">'+stats+'</div></div>';
    if(has&&!eq){
      const btn=document.createElement('button');btn.className='buy';btn.style.fontSize='12.5px';btn.style.padding='6px 10px';btn.textContent=tr('bag.equip');
      btn.addEventListener('click',()=>{equipRod(r.id);renderShop()});
      div.appendChild(btn);
    }
    b.appendChild(div);
  }
}
function renderShopBoats(b){
  let h=document.createElement('div');h.innerHTML='<h3 style="font-family:Lilita One;font-size:18px;margin:4px 0 10px">🚤 '+tr('shop.boats')+'</h3>';b.appendChild(h);
  const sub=document.createElement('div');sub.innerHTML='<p style="font-size:12.5px;color:var(--ink2);margin-bottom:10px">'+tr('shop.vehSub')+'</p>';b.appendChild(sub);
  for(const v of VEHICLES){
    const owned=hasVehicle(v.id),eq=SV.equippedVehicle===v.id,locked=SV.level<v.unlockLevel;
    const div=document.createElement('div');div.className='boatcard'+(eq?' active':'')+(locked&&!owned?' locked':'');
    div.innerHTML='<div class="brow"><div class="bic">'+v.icon+'</div><div style="flex:1"><h4>'+vehicleName(v.id)+(eq?' <span class="lockbadge" style="background:var(--gold);color:#4b2f08">'+tr('shop.equippedM')+'</span>':'')+(owned&&!eq?' <span class="lockbadge" style="background:var(--good);color:#FFF6E8">'+tr('shop.ingarage')+'</span>':'')+(locked&&!owned?' <span class="lockbadge">🔒 '+tr('shop.level')+' '+v.unlockLevel+'</span>':'')+'</h4><p>'+vehDesc(v)+'</p></div></div>';
    const row=document.createElement('div');row.className='shoprow';
    const btn=document.createElement('button');
    if(owned&&eq){btn.className='buy max';btn.disabled=true;btn.textContent=tr('shop.equippedM')}
    else if(owned){btn.className='buy';btn.textContent=tr('bag.equip');btn.addEventListener('click',()=>{equipVehicle(v.id);renderShop()})}
    else{btn.className='buy';btn.disabled=locked;btn.innerHTML=locked?'🔒 '+tr('shop.level')+' '+v.unlockLevel:coinSVG+' '+v.cost;if(!locked)btn.addEventListener('click',()=>{buyVehicle(v.id)})}
    row.appendChild(btn);div.appendChild(row);b.appendChild(div);
  }
}
function renderShopScenarios(b){
  let h=document.createElement('div');h.innerHTML='<h3 style="font-family:Lilita One;font-size:18px;margin:4px 0 10px">🗺️ '+tr('shop.scenarios')+'</h3>';b.appendChild(h);
  const sub=document.createElement('div');sub.innerHTML='<p style="font-size:12.5px;color:var(--ink2);margin-bottom:10px">'+tr('shop.scenSub')+'</p>';b.appendChild(sub);
  for(const loc of LOCATIONS){
    const lvlOk=SV.level>=loc.unlockLevel,hasVeh=!loc.vehicle||hasVehicle(loc.vehicle);
    const unlocked=lvlOk&&hasVeh,active=currentLoc===loc.id;
    const div=document.createElement('div');div.className='boatcard'+(active?' active':'')+(unlocked?'':' locked');
    let req=lvlOk?tr('ui.nv')+' '+loc.unlockLevel+' ✓':'🔒 '+tr('shop.level')+' '+loc.unlockLevel;
    req+=' • '+(loc.vehicle?(hasVeh?vehicleName(loc.vehicle)+' ✓':'🔒 '+vehicleName(loc.vehicle)):tr('shop.onfoot'));
    div.innerHTML='<div class="brow"><div class="bic">'+loc.icon+'</div><div style="flex:1"><h4>'+locName(loc)+(active?' <span class="lockbadge" style="background:var(--gold);color:#4b2f08">'+tr('shop.here')+'</span>':'')+'</h4><p>'+locDesc(loc)+'</p><p style="font-size:11.5px;color:var(--ink2);margin-top:3px">'+req+'</p><p style="font-size:11.5px;color:var(--ink2);margin-top:3px">'+(lang()==='en'?'Fish +':'Peixes +')+Math.round((loc.fishMul-1)*100)+'% • '+(lang()==='en'?'rares +':'raros +')+Math.round((loc.rareMul-1)*100)+'%</p></div></div>';
    const row=document.createElement('div');row.className='shoprow';
    const btn=document.createElement('button');
    btn.className='buy'+(active?' max':'');btn.disabled=!unlocked||active;
    btn.textContent=active?tr('shop.traveling'):(unlocked?tr('shop.travel'):tr('shop.blocked'));
    if(unlocked&&!active)btn.addEventListener('click',()=>{setLocation(loc.id);renderShop()});
    row.appendChild(btn);div.appendChild(row);b.appendChild(div);
  }
}
function renderShopGear(b){
  let h=document.createElement('div');h.innerHTML='<h3 style="font-family:Lilita One;font-size:18px;margin:4px 0 10px">⚙️ '+tr('shop.gear')+'</h3>';b.appendChild(h);
  const bc=document.createElement('div');bc.className='shopitem';bc.id='shopBoia';
  bc.innerHTML='<div class="top"><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="14" r="6"/><circle cx="12" cy="14" r="2.4"/><path d="M12 3v5"/></svg></div><div><h3>🛟 '+tr('boia.name')+'</h3><p>'+tr('boia.desc')+'</p></div></div><div class="shoprow"><span style="font-size:13px;color:var(--ink2)">'+tr('bag.stock')+': '+(SV.boia|0)+'</span><button class="buy">'+coinSVG+' '+(typeof BOIA_COST!=='undefined'?BOIA_COST:5)+'</button></div>';
  bc.querySelector('.buy').addEventListener('click',()=>{const c=(typeof BOIA_COST!=='undefined'?BOIA_COST:5);if(SV.coins<c){showMsg(tr('msg.noCoins'),'bad');return}SV.coins-=c;SV.boia=(SV.boia|0)+1;save();setCoins();AU.coin();renderShop();showMsg(tr('msg.boiaBought')+SV.boia,'')});
  b.appendChild(bc);
  const order=['line','reel','lure','sonar'];
  const list=[...UPG].sort((a,c)=>order.indexOf(a.id)-order.indexOf(c.id));
  for(const u of list){
    if(SV.up[u.id]==null)SV.up[u.id]=0;
    const lv=SV.up[u.id],mx=upMax(u.id),cost=upCostFor(u.id,lv),max=lv>=mx,locked=SV.level<(u.unlockLevel||1);
    const isSonar=u.id==='sonar';
    const div=document.createElement('div');div.className='shopitem'+(locked?' locked':'');if(isSonar)div.id='shopSonar';
    let pips='';for(let i=0;i<mx;i++)pips+='<i class="'+(i<lv?'on':'')+'"></i>';
    div.innerHTML='<div class="top"><div class="ic"><svg viewBox="0 0 24 24">'+u.ic+'</svg></div><div><h3>'+upName(u)+(locked?' <span class="lockbadge">🔒 '+tr('shop.level')+' '+u.unlockLevel+'</span>':'')+'</h3><p>'+upDesc(u)+'</p></div></div><div class="pips">'+pips+'</div><div class="shoprow"><span style="font-size:13px;color:var(--ink2)">'+tr('shop.level')+' '+lv+'/'+mx+'</span><button class="buy '+(max?'max':'')+'" '+(locked||max||SV.coins<cost?'disabled':'')+'>'+(locked?'🔒':max?tr('shop.maxed'):coinSVG+' '+cost)+'</button></div>';
    const btn=div.querySelector('.buy');
    if(!max&&!locked)btn.addEventListener('click',()=>{if(SV.coins<cost){showMsg(tr('msg.noCoins'),'bad');return}SV.coins-=cost;SV.up[u.id]++;save();setCoins();AU.coin();renderShop();updatePerkPanel();showMsg(upName(u)+tr('msg.upgraded'),'');if(SV.up[u.id]>=mx)awardAch('upgrade_max')});
    b.appendChild(div);
  }
}
function renderShopBaits(b){
  let h=document.createElement('div');h.innerHTML='<h3 style="font-family:Lilita One;font-size:18px;margin:4px 0 10px">'+tr('shop.baits')+'</h3>';b.appendChild(h);
  const sub=document.createElement('div');sub.innerHTML='<p style="font-size:12.5px;color:var(--ink2);margin-bottom:10px">'+tr('shop.baitSub')+'</p>';b.appendChild(sub);
  for(const bait of BAITS){
    const owned=SV.bait[bait.id]||0,isActive=activeBait&&activeBait.id===bait.id&&baitUses>0,locked=SV.level<(bait.unlockLevel||1);
    const div=document.createElement('div');div.className='baititem';div.style.opacity=locked?'0.62':'1';
    const canBuy=SV.coins>=bait.cost&&!locked;
    div.innerHTML='<div class="baitinfo"><h4>'+baitName(bait)+(locked?' <span class="lockbadge">🔒 '+tr('shop.level')+' '+bait.unlockLevel+'</span>':'')+'</h4><p>'+baitDesc(bait)+'</p><p style="font-size:12px;color:var(--ink2);margin-top:2px">'+tr('bag.stock')+': '+owned+(isActive?' — '+tr('bag.active').toUpperCase()+' ('+baitUses+' '+tr('bag.usesleft')+')':'')+'</p></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><button class="buy buybait" '+(canBuy?'':'disabled')+'>'+(locked?'🔒':coinSVG+' '+bait.cost)+'</button>'+(isActive?'<button class="buy usebait" style="background:var(--danger)">'+tr('bag.stop')+'</button>':(owned>0&&!locked?'<button class="buy usebait" style="background:var(--good)">'+tr('bag.use')+'</button>':''))+'</div>';
    div.querySelector('.buybait').addEventListener('click',()=>{if(locked){showMsg(tr('msg.needLevel')+bait.unlockLevel+tr('msg.need'),'bad');return}if(SV.coins<bait.cost){showMsg(tr('msg.noCoinsShort'),'bad');return}SV.coins-=bait.cost;SV.bait[bait.id]=(SV.bait[bait.id]||0)+1;save();setCoins();AU.coin();renderShop();showMsg(baitName(bait)+tr('msg.baitBought'),'')});
    const useBtn=div.querySelector('.usebait');
    if(useBtn)useBtn.addEventListener('click',()=>{if(isActive){activeBait=null;baitUses=0;showMsg(tr('msg.baitOff'),'');updateBaitUI();renderShop();return}if(!SV.bait[bait.id]){showMsg(tr('msg.noStock'),'bad');return}activeBait=bait;baitUses=bait.uses;SV.bait[bait.id]--;SV.lastBait=bait.id;save();showMsg(baitName(bait)+tr('msg.baitOn'),'');updateBaitUI();renderShop()});
    b.appendChild(div);
  }
}

function renderShopStyle(b){
  let h=document.createElement('div');h.innerHTML='<h3 style="font-family:Lilita One;font-size:18px;margin:4px 0 10px">✨ '+tr('shop.style')+'</h3>';b.appendChild(h);
  const sub=document.createElement('div');sub.innerHTML='<p style="font-size:12.5px;color:var(--ink2);margin-bottom:10px">'+tr('skin.sub')+'</p>';b.appendChild(sub);
  const secs=[['shirt',tr('skin.shirts')],['boots',tr('skin.boots')],['hat',tr('skin.hats')],['mascot',tr('skin.mascots')]];
  for(const [cat,label] of secs){
    const sh=document.createElement('div');
    sh.innerHTML='<h3 style="font-family:Lilita One;font-size:15px;margin:12px 0 8px">'+label+'</h3>';
    b.appendChild(sh);
    for(const it of SKIN_CATS[cat]){
      const owned=hasSkin(cat,it.id),eq=SV.skin[cat]===it.id,locked=SV.level<it.unlockLevel;
      const div=document.createElement('div');div.className='baititem';div.style.opacity=(locked&&!owned)?'0.62':'1';
      const dot=it.col?'<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:rgb('+it.col[0]+','+it.col[1]+','+it.col[2]+');border:2px solid var(--ink);margin-right:6px;vertical-align:-2px"></span>':'';
      div.innerHTML='<div class="baitinfo"><h4>'+dot+skinName(it)+(locked&&!owned?' <span class="lockbadge">🔒 '+tr('shop.level')+' '+it.unlockLevel+'</span>':'')+(eq?' <span class="lockbadge" style="background:var(--gold);color:#4b2f08">'+tr('shop.equippedM')+'</span>':'')+'</h4><p>'+skinDesc(it)+skinBonusText(cat,it.id)+'</p></div>';
      if(!owned&&!locked){
        const buy=document.createElement('button');buy.className='buy';buy.style.fontSize='12.5px';
        buy.innerHTML=coinSVG+' '+it.cost;
        buy.disabled=SV.coins<it.cost;
        buy.addEventListener('click',()=>{buySkin(cat,it.id)});
        div.appendChild(buy);
      }else if(owned&&!eq){
        const eq2=document.createElement('button');eq2.className='buy';eq2.style.fontSize='12.5px';eq2.textContent=tr('bag.equip');
        eq2.addEventListener('click',()=>{equipSkin(cat,it.id)});
        div.appendChild(eq2);
      }
      b.appendChild(div);
    }
  }
}

let albumTab='species';
document.querySelectorAll('#albumTabs button').forEach(x=>{
  x.addEventListener('click',()=>{
    albumTab=x.dataset.tab;
    document.querySelectorAll('#albumTabs button').forEach(y=>y.classList.toggle('on',y===x));
    renderAlbum();
  });
});

function renderAlbum(){
  const b=$('albumBody');b.innerHTML='';
  if(albumTab==='trophies'){renderTrophies(b);return}
  const found=SPECIES.filter(s=>SV.disc[s.id]).length;
  const head=document.createElement('div');head.className='albhead';
  head.innerHTML='<b>'+tr('album.world')+'</b><span>'+found+'/'+SPECIES.length+' ('+Math.round(found/SPECIES.length*100)+'%)</span>';
  b.appendChild(head);
  for(const s of SPECIES){
    const disc=!!SV.disc[s.id],row=document.createElement('div');
    row.className='albrow'+(disc?'':' undisc');
    const c=document.createElement('canvas');c.width=148;c.height=76;row.appendChild(c);
    const info=document.createElement('div');
    let starsHtml='';
    if(disc){for(let i=0;i<s.rar;i++)starsHtml+=starSVG()}
    const locName=(s.loc||[]).map(id=>{const l=LOCATIONS.find(x=>x.id===id);return l?l.icon:''}).join('');
    info.innerHTML='<div class="nm">'+(disc?spName(s):'???')+'</div><div class="sub">'+(disc?rarName(s.rar)+' '+locName:tr('album.undisc'))+'</div>';
    row.appendChild(info);
    const st=document.createElement('div');st.className='st';
    st.innerHTML='<div>'+(disc&&SV.best[s.id]?tr('album.record')+' '+fmt(SV.best[s.id])+' kg':'—')+'</div><div class="stars">'+starsHtml+'</div>';
    row.appendChild(st);
    b.appendChild(row);
    const g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.translate(37,19);
    if(disc){
      const baseLen=s.len[1]*0.62;
      const fit=Math.min(1,58/baseLen);
      g.scale(fit,fit);
      drawFish(g,s,baseLen,rand(TAU),{alpha:1});
    }else{
      const baseLen=s.len[1]*0.62;
      const fit=Math.min(1,58/baseLen);
      g.scale(fit,fit);
      g.globalAlpha=.9;drawFish(g,s,baseLen,1,{alpha:1});
      g.globalCompositeOperation='source-atop';g.fillStyle='#3A332A';g.fillRect(-120,-60,240,120);
    }
  }
}
function renderTrophies(b){
  const list=(SV.trophies||[]).slice().reverse();
  const head=document.createElement('div');head.className='albhead';
  head.innerHTML='<b>'+tr('album.trophiesHead')+'</b><span>'+list.length+' '+tr('album.photos')+'</span>';
  b.appendChild(head);
  if(!list.length){
    const p=document.createElement('p');p.className='bucketempty';
    p.textContent=tr('album.trophyEmpty');
    b.appendChild(p);return;
  }
  for(const tp of list){
    const sp=SPECIES.find(x=>x.id===tp.spId);
    if(!sp)continue;
    const row=document.createElement('div');
    row.className='bucketrow'+(sp.rar===0?' trash':'');
    const c=document.createElement('canvas');c.width=148;c.height=76;
    row.appendChild(c);
    const info=document.createElement('div');info.className='binfo';
    const dt=new Date(tp.t), ds=String(dt.getDate()).padStart(2,'0')+'/'+String(dt.getMonth()+1).padStart(2,'0');
    info.innerHTML='<div class="bname">'+spName(sp)+'</div>'+
      '<div class="bmeta">'+rarName(sp.rar)+' • '+fmt(tp.weight)+' kg • '+ds+'</div>';
    row.appendChild(info);
    const val=document.createElement('div');val.className='bval';val.textContent='+'+tp.value;
    row.appendChild(val);
    b.appendChild(row);
    const g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.translate(37,19);
    const baseLen=sp.len[1]*0.62, fit=Math.min(1,58/baseLen);
    g.scale(fit,fit);
    drawFish(g,sp,baseLen,1.2,{alpha:1});
  }
  const clear=document.createElement('button');
  clear.className='bigbtn';clear.style.marginTop='14px';clear.style.background='var(--paper2)';clear.style.color='#33281C';clear.style.fontSize='13px';clear.textContent=tr('album.clear');
  clear.addEventListener('click',()=>{
    if(confirm(tr('album.confirmClear'))){
      SV.trophies=[];save();renderAlbum();
    }
  });
  b.appendChild(clear);
}
