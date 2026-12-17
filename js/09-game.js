'use strict';
/* Maré Mansa — js/09-game.js (extraído de pesca.html, sem alterações de lógica) */
/* ============ CARD ============ */
function showCard(){
  state='card';cardOpen=true;
  const s=L.sp,disc=!!SV.disc[s.id],w=L.weight,w01=(w-s.wt[0])/(s.wt[1]-s.wt[0]);
  const loc=getLoc();
  const baseVal=Math.max(1,Math.round(s.value*(0.75+0.5*clamp(w01,0,1))*loc.fishMul));
  const xm=xpMul();
  const value=Math.round(baseVal*xm.coin*comboMul()*(1+rodEffect('coin')));
  const isRecord=!SV.best[s.id]||w>SV.best[s.id];
  if(isRecord)SV.best[s.id]=w;
  try{window.__lastRecord=isRecord&&SV.tot>0;}catch(e){}
  const isNew=!disc;
  SV.disc[s.id]=true;SV.tot++;save();setTot();
  const xpGain=Math.round((8+s.rar*10)*comboMul()*xm.xp*(1+rodEffect('xp')+((typeof skinEffect==='function')?skinEffect('xp'):0)));
  addXP(xpGain);
  const now=T;
  if(now-SV.lastCatchT<10)addCombo();else comboCount=0;
  SV.lastCatchT=now;comboTimer=10;
  const sPts=Math.max(1,Math.round(s.rar*8+w*3));
  addSeasonPoints(sPts);
  onCatch(s,w,currentLoc);
  if(isNew)onNewSpecies();
  onCombo(comboCount);
  if(s.rar===5)SV.stats.legendaries=(SV.stats.legendaries||0)+1;
  if(countLegendary()>=3&&hasRod('lendaria')===false)unlockRod('lendaria');
  if(SV.tot>=1&&!SV.ach.primeira_captura){SV.ach.primeira_captura=true;save();} // v3.5: registra sem popup (o card cobria o tutorial)
  if(SV.tot>=50)awardAch('cincuenta');
  if(SV.tot>=100)awardAch('centena');
  if(s.id==='dourado')awardAch('dourado');
  if(s.id==='tubarao')awardAch('tubarao');
  if(s.rar>=4)awardAch('raro');
  if(dayT>0.62||dayT<0.14)awardAch('noite');
  const discPct=SPECIES.filter(x=>SV.disc[x.id]).length/SPECIES.length;
  if(discPct>=0.5)awardAch('album50');
  if(discPct>=1)awardAch('album100');
  vibrate(150);
  $('card').classList.toggle('legendary',s.rar===5);
  $('cardName').textContent=spName(s);
  let stars='';for(let i=0;i<Math.max(0,s.rar);i++)stars+=starSVG();
  $('cardStars').innerHTML=s.rar===0?'<span class="rtag" style="color:#6B7B84">'+tr('card.trash')+'</span>':stars+'<span class="rtag" style="color:'+RARITY[s.rar].c+'">'+rarName(s.rar)+'</span>';
  $('cardWt').textContent=fmt(w)+' kg';
  $('cardVal').textContent='+ '+value;
  $('cardDesc').textContent=spDesc(s);
  $('cardRecord').style.display=(isRecord&&s.rar>0)?'block':'none';
  $('cardWrap').classList.add('on');
  const cc=$('cardFish'),g2=cc.getContext('2d');
  let ph=rand(TAU);let len=(s.len&&isFinite(s.len[1]))?s.len[1]*0.72:40;if(!isFinite(len)||len<=0)len=40;
  const fit=clamp(140/len,0.9,4);
  const draw=()=>{if(!$('cardWrap').classList.contains('on'))return;ph+=0.13;g2.setTransform(2,0,0,2,0,0);g2.clearRect(0,0,300,120);g2.translate(150,60);g2.fillStyle='rgba(46,110,105,.14)';g2.beginPath();g2.ellipse(0,8,128,38,0,0,TAU);g2.fill();g2.scale(fit,fit);drawFish(g2,s,len,ph,{alpha:1,hooked:false});requestAnimationFrame(draw)};
  draw();
  if(s.rar===5){AU.chime();setTimeout(()=>AU.chime(),450)}
  if(isNew)showToast('📖 '+tr('card.newspecies')+spName(s));
  $('btnKeep').textContent=tr('card.keep');
  try{window.__lastCatch={spId:s.id,weight:w,value:value,t:Date.now(),saved:false}}catch(e){}
  $('btnKeep').onclick=()=>{
    $('cardWrap').classList.remove('on');cardOpen=false;
    save();AU.coin();
    addToBucket(s,w,value,currentLoc);
    state='idle';bob.mode='hang';
    updateJournalBadge();
  }
}
/* ============ INPUT ============ */
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(anyOpen())return;press=true;onPress()});
addEventListener('pointerup',()=>{if(press){press=false;onRelease()}});
addEventListener('pointercancel',()=>{if(press){press=false;onRelease()}});
// Teclado: Espaço pressiona/solta
addEventListener('keydown',e=>{
  if(e.code==='Space'&&!e.repeat){e.preventDefault();if(anyOpen())return;if(!press){press=true;onPress()}}
});
addEventListener('keyup',e=>{
  if(e.code==='Space'){e.preventDefault();if(press){press=false;onRelease()}}
});
function startGame(){AU.init();if(SV.music!==false)AU.musicStart();AU.setMuted(SV.muted);$('splash').classList.add('off');document.body.classList.remove('splashing');state='idle';hint('Segure sobre a água e solte para lançar (ou barra de espaço)')}
$('btnStart').addEventListener('click',()=>{startGame()});
$('btnMenuHelp').addEventListener('click',()=>{openPanel('help')});
function paintLangBtn(){
  try{
    const op=$('optPt'),oe=$('optEn');
    if(op)op.classList.toggle('sel',lang()!=='en');
    if(oe)oe.classList.toggle('sel',lang()==='en');
  }catch(e){}
}
function toggleLangMenu(force){
  try{
    const m=$('langMenu');if(!m)return;
    m.classList.toggle('on',(typeof force==='boolean')?force:!m.classList.contains('on'));
  }catch(e){}
}
paintLangBtn();
$('btnLang').addEventListener('click',()=>{paintLangBtn();toggleLangMenu()});
$('optPt').addEventListener('click',()=>{try{setLang('pt')}catch(e){}paintLangBtn();toggleLangMenu(false)});
$('optEn').addEventListener('click',()=>{try{setLang('en')}catch(e){}paintLangBtn();toggleLangMenu(false)});
{const found=SPECIES.filter(s=>SV.disc[s.id]).length;if(found>0||SV.tot>0){let best=0;for(const k in SV.best)best=Math.max(best,SV.best[k]);$('splashSave').textContent=tr('menu.progress')+': '+tr('menu.album')+' '+found+'/'+SPECIES.length+' • '+SV.tot+' '+tr('menu.catches')+' • '+tr('menu.level')+SV.level+(best>0?' • '+tr('menu.record')+' '+fmt(best)+' kg':'')}}
addEventListener('beforeunload',save);
/* ============ LOOP ============ */
function update(dt){T+=dt;dayT=(dayT+dt/DAY_LEN)%1;pal=skyAt(dayT);try{const want=((state==='hooked'&&typeof F!=='undefined'&&F&&F.hold)||bob.mode==='reel')?1:0;rodTuck+=(want-rodTuck)*Math.min(1,dt*6)}catch(e){}if(state==='charging')power=Math.min(1,power+dt/1.15);updateBobber(dt);if(state==='waiting'){if(!interest){waitT-=dt;if(waitT<=0)spawnInterest()}else updateInterestFish(interest,dt)}updateFishes(dt);updateFight(dt);updateLanding(dt);updateParticles(dt);updateWeather(dt);jumpT-=dt;if(jumpT<=0){jumpT=rand(6,14);const near=fishes.filter(f=>f.state==='swim'&&f.y<horizonY+130);if(near.length)startJump(near[Math.floor(rand(near.length))])}birdT-=dt;if(birdT<=0){birdT=rand(9,20);const dir=Math.random()<.5?1:-1;for(let i=0;i<3;i++)birds.push({x:dir>0?-20-i*16:W+20+i*16,y:rand(H*0.08,horizonY*0.5),vx:dir*rand(26,34),ph:rand(TAU)})}for(let i=birds.length-1;i>=0;i--){const b=birds[i];b.x+=b.vx*dt;if(b.x<-40||b.x>W+40)birds.splice(i,1)}if(pal.stars>0.5){cricketT-=dt;if(cricketT<=0){cricketT=rand(0.8,2.6);AU.chirp()}}shakeT=Math.max(0,shakeT-dt);comboTimer-=dt;if(comboTimer<=0&&comboCount>0){comboCount=0;updateComboUI()}updateClock();if(typeof updateSeasonCountdown==='function')updateSeasonCountdown()}
function render(){ctx.save();if(shakeT>0)ctx.translate(rand(-1,1)*7*shakeT/0.35,rand(-1,1)*7*shakeT/0.35);drawSky();drawWater();if(currentLoc==='rio')drawCurrent();if(isSea())drawSeaFoam();drawFishes();if(state==='hooked'&&F){const p=clamp(F.cap/100,0,1);drawFishShadow(F.f,1.25+p*0.85)}if(L){const t=clamp(L.t,0,1),p1={x:rodBase.x+16,y:deckY-60};const p=qbez(L.from,{x:(L.from.x+p1.x)/2,y:Math.min(L.from.y,p1.y)-130},p1,ease(t));ctx.save();ctx.translate(p.x,p.y);ctx.rotate(t*9);drawFish(ctx,L.sp,L.len,T*20,{alpha:1});ctx.restore()}if(currentLoc==='lagoa'||currentLoc==='pantanal')drawReeds();drawPier();drawAngler();drawRodAndLine();drawReelArm();drawBobberFn();drawParticles();drawPreview();drawVignette();ctx.restore()}
let last=performance.now();
function loop(now){const dt=clamp((now-last)/1000,0,0.05);last=now;try{update(dt);if(state==='title'||window.__paused){loop._n=(loop._n||0)+1;if(loop._n%20===1)render()}else{loop._n=0;render()}}catch(err){console.error('Erro:',err)}requestAnimationFrame(loop)}
