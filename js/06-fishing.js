'use strict';
/* Maré Mansa — js/06-fishing.js (extraído de pesca.html, sem alterações de lógica) */
/* ============ CANVAS / LAYOUT ============ */
const cv=$('cv'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1,horizonY=0,pierW=0,deckY=0,rodBase={x:0,y:0},rodLen=150;
function layout(){horizonY=H*0.56;pierW=clamp(W*0.18,110,215);deckY=horizonY-24;rodBase={x:pierW*0.52+34,y:deckY-26};rodLen=clamp(W*0.17,120,185)}
function resize(){DPR=Math.min(window.devicePixelRatio||1,window.__dprCap||2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);layout();initStars()}
addEventListener('resize',resize);
const DAY_LEN=240;
const KF_LAGOA=[[0.00,'#8FA6BE','#E8B27E','#FFDCA8','#3E6E6B','#12262E',0.72,0.15],[0.14,'#7FB4D6','#B9DEEC','#EFF7E9','#2F8C7C','#0E3A40',1.00,0],[0.40,'#6FA3CF','#A8D2E2','#F2EED6','#2F8C7C','#0F3A40',1.00,0],[0.50,'#5D6FA5','#E08A5B','#FFC478','#3A6570','#152B36',0.80,0.08],[0.62,'#232C4E','#4A4A78','#8A6A88','#1C3A4A','#0A1A28',0.45,0.7],[0.75,'#0C1330','#1B2C55','#33456E','#12283A','#050E1C',0.30,1],[0.90,'#0C1330','#152248','#2C3D66','#10263A','#050E1C',0.30,1],[1.00,'#8FA6BE','#E8B27E','#FFDCA8','#3E6E6B','#12262E',0.72,0.15]];
const KF_RIO=[[0.00,'#A8B8C8','#E0B880','#F8D8A0','#3E6E6B','#1A3A3E',0.72,0.15],[0.14,'#8FC4E0','#C0E0EC','#F0F8E8','#2F8C7C','#0E3A40',1.00,0],[0.40,'#7FB4D6','#B0D8E8','#F2EED6','#2F8C7C','#0F3A40',1.00,0],[0.50,'#6D7FB5','#E89A6B','#FFD088','#3A6570','#152B36',0.80,0.08],[0.62,'#2A3458','#525280','#8A6A88','#1C3A4A','#0A1A28',0.45,0.7],[0.75,'#0E1538','#1E3058','#354878','#12283A','#050E1C',0.30,1],[0.90,'#0E1538','#182850','#2E4068','#10263A','#050E1C',0.30,1],[1.00,'#A8B8C8','#E0B880','#F8D8A0','#3E6E6B','#1A3A3E',0.72,0.15]];
const KF_MAR=[[0.00,'#8FB0C8','#E8B888','#FFDCA8','#2E5E70','#0A2630',0.75,0.15],[0.14,'#7FB8DC','#B8E2EC','#EFF7E9','#1F7C8C','#082E40',1.00,0],[0.40,'#6FA8CF','#A8D2E2','#F2EED6','#1F7C8C','#093A40',1.00,0],[0.50,'#5D6FA5','#E08A5B','#FFC478','#2A5570','#102B36',0.80,0.08],[0.62,'#232C4E','#4A4A78','#8A6A88','#143A4A','#081A28',0.45,0.7],[0.75,'#0C1330','#1B2C55','#33456E','#0C283A','#030E1C',0.30,1],[0.90,'#0C1330','#152248','#2C3D66','#0A263A','#030E1C',0.30,1],[1.00,'#8FB0C8','#E8B888','#FFDCA8','#2E5E70','#0A2630',0.75,0.15]];
function rewater(kf,top,bot){return kf.map(k=>{const c=k.slice();c[4]=top;c[5]=bot;return c})}
const KF_RIOW=rewater(KF_RIO,'#5E7A55','#20301E');
const KF_PANTANAL=rewater(KF_LAGOA,'#3E7A4E','#0E2818');
const KF_ALTOMAR=rewater(KF_MAR,'#163A5C','#020A16');
const KF_RECIFE=rewater(KF_MAR,'#2ED8B8','#0A3850');
function kfForLoc(){return currentLoc==='rio'?KF_RIOW:currentLoc==='pantanal'?KF_PANTANAL:currentLoc==='mar'?KF_MAR:currentLoc==='altomar'?KF_ALTOMAR:currentLoc==='recife'?KF_RECIFE:KF_LAGOA}
// cache: os keyframes só mudam quando o local muda — antes eram 8 arrays + 16 hex2 recriados TODO frame
function kfArr(){const src=kfForLoc();if(src===kfArr._src&&kfArr._out)return kfArr._out;kfArr._src=src;kfArr._out=src.map(k=>[k[0],hex2(k[1]),hex2(k[2]),hex2(k[3]),hex2(k[4]),hex2(k[5]),k[6],k[7]]);return kfArr._out}
let dayT=0.40,pal={};
// paleta reutilizada: sem objeto/arrays novos por frame. PAL.chg marca quando a cor
// truncada (a que css() realmente usa) mudou, p/ os gradientes em 07-render só recriarem aí.
const PAL={skyTop:[0,0,0],skyMid:[0,0,0],skyBot:[0,0,0],watTop:[0,0,0],watBot:[0,0,0],light:0,stars:0,chg:1,gen:0};
const _palList=[PAL.skyTop,PAL.skyMid,PAL.skyBot,PAL.watTop,PAL.watBot];
const _palSig=new Int16Array(15);
function _mixInto(o,a,b,t){o[0]=a[0]+(b[0]-a[0])*t;o[1]=a[1]+(b[1]-a[1])*t;o[2]=a[2]+(b[2]-a[2])*t;return o}
function skyAt(t){const arr=kfArr();let i=0;while(i<arr.length-2&&arr[i+1][0]<t)i++;const a=arr[i],b=arr[i+1],f=(t-a[0])/(b[0]-a[0]);_mixInto(PAL.skyTop,a[1],b[1],f);_mixInto(PAL.skyMid,a[2],b[2],f);_mixInto(PAL.skyBot,a[3],b[3],f);_mixInto(PAL.watTop,a[4],b[4],f);_mixInto(PAL.watBot,a[5],b[5],f);PAL.light=lerp(a[6],b[6],f);PAL.stars=lerp(a[7],b[7],f);let n=0,chg=0;for(let j=0;j<_palList.length;j++){const p=_palList[j];for(let k=0;k<3;k++){const v=p[k]|0;if(v!==_palSig[n]){_palSig[n]=v;chg=1}n++}}if(chg)PAL.gen++;PAL.chg=chg;return PAL}
const hoursNow=s=>{const[a,b]=s.hours;return b>1?(dayT>=a||dayT<=b-1):(dayT>=a&&dayT<=b)};
let stars=[],clouds=[],birds=[];
function initStars(){stars=[];for(let i=0;i<90;i++)stars.push({x:rand(W),y:rand(horizonY*0.92),r:rand(.5,1.6),tw:rand(1,3)});clouds=[];for(let i=0;i<6;i++){const puffs=[],n=3+(i%3);for(let j=0;j<n;j++)puffs.push({dx:(j-n/2)*rand(18,30),dy:rand(-6,6),r:rand(14,26)});clouds.push({x:rand(W),y:rand(H*0.06,horizonY*0.45),s:rand(2,5),puffs})}}
let T=0,state='title',press=false,power=0,cast=null,shakeT=0;
let fishes=[],parts=[],ripples=[],interest=null,waitT=0,F=null,L=null,crankA=2.36,rodTuck=0,jumpT=rand(5,9),birdT=rand(6,14),cricketT=1,creakT=0;
const bob={mode:'hang',x:0,y:0,sub:0,nib:0,pop:0};
const upMul=()=>({line:1/(1+0.14*SV.up.line)*weatherTensionMod()*(1-rodEffect('tension'))*(1-((typeof skinEffect==='function')?skinEffect('tension'):0)),reel:1+0.14*SV.up.reel+rodEffect('reel'),wait:Math.pow(0.85,SV.up.lure)*(((SV.up&&SV.up.sonar)||0)>=3?0.85:1)});
function surfaceY(x){const loc=getLoc();return horizonY+Math.sin(x*0.011+T*1.1)*2.2*loc.waveMul+Math.sin(x*0.023-T*0.7)*1.3*loc.waveMul+Math.sin(x*0.004+T*0.4)*2.8*loc.waveMul}
function waterL(){return pierW+12}
function hoursRand(){return SPECIES.filter(s=>!s.special&&hoursNow(s)&&s.loc.includes(currentLoc))}
function zoneOf(x){const d=clamp((x-pierW)/(W-pierW-40),0,1);return d<0.35?0:d<0.7?1:2}
function pickSpecies(zone){const cands=[],ws=[];const loc=getLoc();const maxRar=(typeof baitMaxRar==='function')?baitMaxRar():2;const maxWt=(typeof baitMaxWt==='function')?baitMaxWt():Infinity;for(const s of SPECIES){if(s.special)continue;if(!hoursNow(s)||!s.loc.includes(currentLoc)||s.zones[zone]<=0)continue;if(s.rar>maxRar)continue;if(s.wt[1]>maxWt)continue;let w=s.zones[zone];if(s.rar>=3)w*=1+0.25*SV.up.lure;if(s.rar<=1)w*=Math.max(.4,1-0.12*SV.up.lure);w*=weatherRareMod()*loc.rareMul;w*=(1+rodEffect('rare'))*(1+((typeof skinEffect==='function')?skinEffect('rare'):0));const rb=baitBonus('rareBonus');if(rb>0&&s.rar>=3)w*=1+rb;cands.push(s);ws.push(w)}if(!cands.length)return SPECIES.find(x=>x.id==='bota')||SPECIES[0];return weightedPick(cands,ws)}
function makeFish(sp,x,y,sizeBias){const w01=Math.pow(Math.random(),1.4*(sizeBias||1)),weight=lerp(sp.wt[0],sp.wt[1],w01),len=lerp(sp.len[0],sp.len[1],w01);return{sp,weight,len,x,y,dir:Math.random()<.5?-1:1,flip:0,phase:rand(TAU),speed:Math.max(8,sp.speed*rand(.8,1.2)),state:'swim',t:0,tx:x,ty:y,wander:rand(1,4)}}
function spawnAmbient(){if(fishes.length>=10)return;const hrs=hoursRand();if(!hrs.length)return;const sp=hrs[Math.floor(rand(hrs.length))],fromLeft=Math.random()<.5,x=fromLeft?-60:W+60,y=rand(horizonY+40,H-30);const f=makeFish(sp,x,y);f.dir=fromLeft?1:-1;fishes.push(f)}
function scareNear(x,y,r){for(const f of fishes){if(f.state==='hooked'||f.state==='curious')continue;const d=Math.hypot(f.x-x,f.y-y);if(d<r){f.state='flee';f.t=rand(1,1.8);f.dir=(f.x<x?-1:1)||1}}}
function updateFishes(dt){if(fishes.length<10&&Math.random()<dt*0.8)spawnAmbient();for(let i=fishes.length-1;i>=0;i--){const f=fishes[i];f.phase+=dt*(3.5+f.speed*0.06);f.flip+=(f.dir-f.flip)*Math.min(1,dt*8);if(f===interest&&f.state!=='swim'){updateInterestFish(f,dt);continue}if(f.state==='flee'){f.x+=f.dir*f.speed*2.6*dt;f.y+=(f.y>H*0.7?-14:14)*dt;f.t-=dt;if(f.t<=0){f.state='swim';f.wander=0}}else if(f.state==='jump'){f.t+=dt/0.95;if(f.t>0.06&&!f.sp1){f.sp1=1;splashFx(f.x,surfaceY(f.x),.6);AU.plopS()}f.x+=f.dir*44*dt;const s=surfaceY(f.x);const jumpH=s-Math.sin(Math.min(1,f.t)*Math.PI)*f.jumpA;f.y=isFinite(jumpH)?jumpH:s;if(f.t>=0.94&&!f.sp2){f.sp2=1;splashFx(f.x,surfaceY(f.x),.8);AU.plop()}if(f.t>=1||(f.y>=s&&f.t>0.5)){f.state='swim';f.wander=0;if(f===interest)interest=null}}else{f.wander-=dt;if(f.wander<=0){f.wander=rand(2,5);f.tx=rand(waterL()+20,W-20);f.ty=clamp(f.y+rand(-90,90),horizonY+26,H-24);if(Math.random()<.4)f.tx=f.x+rand(-160,160)}const dx=f.tx-f.x;if(Math.abs(dx)>4){f.dir=Math.sign(dx);f.x+=f.dir*f.speed*dt}f.y+=(f.ty-f.y)*Math.min(1,dt*0.5)}if(f.x<-260||f.x>W+260){if(f===interest){interest=null} fishes.splice(i,1);continue}}fishes.sort((a,b)=>a.y-b.y)}
function startJump(f){if(f.state!=='swim')return;f.state='jump';f.t=0;f.sp1=f.sp2=0;f.dir=f.dir||1;f.jumpA=rand(30,55)}
function spawnInterest(){
  const zone=zoneOf(bob.x);
  let sp=pickSpecies(zone);
  // v2.6: garrafa com o bilhete do Zé — só aparece se houver vaga de contrato aberta
  // v2.8: só após 10 capturas e com taxa menor (era ~25%, virou fábrica de contrato no início)
  try{
    const open=(typeof contractTarget==='function'&&typeof contractsList==='function')?(contractTarget()-contractsList().length):0;
    const totOk=(typeof SV!=='undefined'&&SV.tot>=10);
    if(open>0&&totOk&&Math.random()<0.04+0.02*open)sp=SPECIES.find(x=>x.id==='garrafa')||sp;
  }catch(e){}
  const sizeBias=(typeof baitTier==='function')?[1,0.92,0.84,0.76][Math.min(3,Math.max(0,baitTier()-1))]:1;
  const side=bob.x>(pierW+W)/2?-1:1;
  const minX=waterL()+40,maxX=W-40;
  const x=clamp(bob.x+side*rand(180,320),minX,maxX);
  const y=rand(horizonY+50,H-40);
  const f=makeFish(sp,x,y,sizeBias);f.state='curious';f.dir=Math.sign(bob.x-x)||1;
  fishes.push(f);interest=f;
  const _sl=(typeof sonarLevel==='function')?sonarLevel():0;
  if(_sl>=3)showHint(tr('hint.noradar')+spName(sp)+' ['+rarName(sp.rar)+']');
  else if(_sl>=1)showHint(tr('hint.shadowRar')+'['+rarName(sp.rar)+']');
  else showHint(tr('hint.shadow'),'shadow')
}
function updateInterestFish(f,dt){const bx=bob.x,by=surfaceY(bob.x)+16;if(f.state==='curious'){const dx=bx-f.x,dy=by-f.y,d=Math.hypot(dx,dy)||1;f.dir=Math.sign(dx)||f.dir;f.x+=dx/d*f.speed*1.7*dt;f.y+=dy/d*f.speed*1.7*dt;if(d<10){f.state='nibbling';f.nib=1+Math.floor(rand(3));f.nibT=rand(.4,.9)}}else if(f.state==='nibbling'){f.x=bx-f.dir*f.len*0.42;f.y=by;f.nibT-=dt;if(f.nibT<=0){if(f.nib>0){f.nib--;bob.nib=1;AU.plopS();ripple(bob.x,surfaceY(bob.x),10);f.nibT=rand(.5,1.15)}else startBite(f)}}else if(f.state==='biting'){f.x=bx-f.dir*f.len*0.42;f.y=by+4;f.biteT-=dt;if(f.biteT<=0)giveUp()}}
function startBite(f){let bt=clamp(1.05-f.sp.rar*0.06,0.62,1.0)*weatherBiteMod();bt*=1+baitBonus('biteBonus');f.state='biting';f.biteT=bt;bob.pop=1;AU.bite();vibrate(80);ripple(bob.x,surfaceY(bob.x),16);showHint(tr('hint.now'))}
function loseBoia(){SV.boia=Math.max(0,(SV.boia|0)-1);save();try{showToast('🛟 '+tr('msg.boiaLost')+SV.boia)}catch(e){}}
function giveUp(){if(interest){interest.state='flee';interest.t=1.5;interest.dir=1}interest=null;bob.pop=0;resetCombo();showMsg(tr('msg.gaveup'),'bad');waitT=rand(2,3.5)*upMul().wait}
function updateBobber(dt){bob.nib=Math.max(0,bob.nib-dt*3);bob.pop=Math.max(0,bob.pop-dt*1.4);if(bob.mode==='hang'){const tip=rodTipPos();bob.x=tip.x+10+Math.sin(T*1.1)*3;bob.y=tip.y+46+Math.sin(T*1.5)*2+power*4*Math.sin(T*18)}else if(bob.mode==='fly'&&cast){cast.t+=dt/cast.dur;const t=Math.min(1,cast.t);const p=qbez(cast.p0,cast.p1,cast.p2,t);bob.x=p.x;bob.y=p.y;if(t>=1){bob.mode='water';bob.x=cast.x1;splashFx(bob.x,surfaceY(bob.x),1);AU.plop();AU.splash();scareNear(bob.x,surfaceY(bob.x),150);state='waiting';waitT=rand(1.2,2.4)*upMul().wait;hint(tr('hint.wait'),'wait')}}else if(bob.mode==='water'){bob.x=clamp(bob.x+(Math.sin(T*0.8)*3+weatherCastDrift()*0.05)*dt,pierW+30,W-30);bob.y=surfaceY(bob.x)-6;bobRipT=(bobRipT||0)-dt;if(bobRipT<=0){bobRipT=1.4;ripple(bob.x,surfaceY(bob.x),3)}const target=state==='waiting'&&interest&&interest.state==='biting'?1:(bob.nib>0?bob.nib*0.35:0);bob.sub+=(target-bob.sub)*Math.min(1,dt*10)}else if(bob.mode==='reel'&&cast){cast.t+=dt/cast.dur;const t=Math.min(1,cast.t);if(t<0.75){const k=ease(t/0.75);bob.x=lerp(cast.p0.x,pierW+50,k);bob.y=surfaceY(bob.x)-6;bobRipT-=dt;if(bobRipT<=0){bobRipT=0.3;ripple(bob.x,surfaceY(bob.x),3)}if(!cast.strike&&activeBait&&activeBait.retr){const cand=SPECIES.find(s=>s.retr&&!s.special&&hoursNow(s)&&s.loc.includes(currentLoc));if(cand&&Math.random()<(cand.retr||0.12)*dt){cast.strike=true;splashFx(bob.x,surfaceY(bob.x),1.2);hookFish(makeFish(cand,clamp(bob.x+rand(-40,40),waterL()+40,W-40),surfaceY(bob.x)+30,1))}}}else{const k=ease((t-0.75)/0.25),tip=rodTipPos();bob.x=lerp(pierW+50,tip.x+10,k);bob.y=lerp(surfaceY(pierW+50)-6,tip.y+46,k)}crankA+=dt*8;reelT-=dt;if(reelT<=0){try{AU.reel(0.3)}catch(e){}reelT=0.12}if(cast.t>=1){bob.mode='hang';state='idle';hint(tr('hint.cast'),'cast')}}}
function rodBend(){if(state==='charging')return 0.08-power*0.50;if(state==='casting'&&cast){const t=Math.min(1,cast.t),c=1.70158,eob=1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2),b0=(cast.b0==null?-0.42:cast.b0);return b0+(0.12-b0)*eob}if(state==='hooked'&&F){const press=F.ten/100;return -(0.26+0.10*(1-F.cap/100))+0.30*press*press;}if(state==='landing')return (typeof L!=='undefined'&&L)?(-0.12+0.17*ease(clamp(L.t,0,1))):0.05;return 0.08}
function rodTipPos(){const bend=rodBend(),eff=-0.30+bend;return{x:rodBase.x+Math.cos(eff)*rodLen,y:rodBase.y+Math.sin(eff)*rodLen}}
function onPress(){if(state==='idle'){state='charging';power=0;return}if(state==='waiting'){if(interest&&interest.state==='biting'){hookFish(interest);return}if(interest&&interest.state==='nibbling'){showMsg(tr('msg.early'),'bad');interest.state='flee';interest.t=1.6;interest.dir=1;interest=null;AU.plopS();resetCombo();onFailedHook();ripple(bob.x,surfaceY(bob.x),14);waitT=rand(2,3.5)*upMul().wait;return}reelIn();return}if(state==='hooked'&&F){F.hold=true;return}}
function onRelease(){if(state==='charging'){doCast();return}if(state==='hooked'&&F){F.hold=false;return}}
function doCast(){
if(!(typeof autoBait==='function'&&autoBait())){
  const broke=(SV.coins<2)&&!Object.values(SV.bait||{}).some(v=>v>0);
  if(broke){SV.bait.massa=(SV.bait.massa|0)+3;save();showToast(tr('msg.fiador'));autoBait()}
  if(!activeBait||baitUses<=0){state='idle';bob.mode='hang';showMsg(tr('msg.nobait'),'bad');AU.plopS();return}
}
if((SV.boia|0)<=0){
  if((SV.coins|0)>=(typeof BOIA_COST!=='undefined'?BOIA_COST:5)){state='idle';bob.mode='hang';showMsg(tr('msg.noboia'),'bad');hint(tr('hint.boia'));AU.plopS();return}
  SV.boia=1;save();showToast(tr('msg.boiaFiado'));
}
try{if(typeof onCast==='function')onCast()}catch(e){}
const dist=lerp(0.05,1,power*power*0.55+power*0.45),tip=rodTipPos(),drift=weatherCastDrift();const x1=clamp(pierW+50+dist*(W-pierW-90)+drift,pierW+30,W-30),y1=surfaceY(x1);cast={t:0,dur:0.9,b0:rodBend(),p0:{x:tip.x,y:tip.y},p2:{x:x1,y:y1},p1:{x:(tip.x+x1)/2,y:Math.min(tip.y,y1)-(60+dist*150)},x1};bob.mode='fly';state='casting';AU.whoosh()}
function reelIn(){if(interest){interest.state='flee';interest.t=1.5;interest=null}const tip=rodTipPos();cast={t:0,dur:4.2,p0:{x:bob.x,y:bob.y},p2:{x:tip.x+10,y:tip.y+46}};bob.mode='reel';state='reeling'}
function hookFish(f){interest=null;f.state='hooked';fishes=fishes.filter(x=>x!==f);state='hooked';bob.mode='none';bob.pop=0;consumeBait();try{if(typeof onBaitSpent==='function')onBaitSpent(1)}catch(e){}if(!activeBait||baitUses<=0)showToast(tr('msg.baitOut'));F={f,sp:f.sp,len:f.len,cap:20,ten:12,wf:clamp(0.75+0.22*f.weight,0.75,1.35),mood:'calm',moodT:rand(1,1.8),hold:true,nextFrenzy:Math.random()<f.sp.frenzy,shake:0,lateralT:rand(1.5,3),lateralDir:Math.random()<.5?1:-1};AU.hook();showMsg(tr('msg.hooked'),'');showFightUI()}
function endFight(msg,cls){state='idle';bob.mode='hang';hideFightUI();if(F){F.f.state='flee';F.f.t=2;F.f.dir=1;fishes.push(F.f)}showMsg(msg,cls);F=null;comboCount=0;comboTimer=0;updateComboUI();resetCombo()}
function landFish(){state='landing';hideFightUI();AU.splash();AU.chime();splashFx(F.f.x,surfaceY(F.f.x),1.3);L={t:0,f:F.f,from:{x:F.f.x,y:F.f.y},sp:F.sp,len:F.f.len,weight:F.f.weight};F=null}
let tensionWarnT=0,bobRipT=0,reelT=0;
function updateFight(dt){if(!F)return;if(!isFinite(F.ten)||!isFinite(F.cap)){endFight(tr('msg.escaped'),'bad');return}if(F.hold)crankA+=dt*12;const sp=F.sp,m=upMul(),wf=F.wf||1,wfCap=1+(wf-1)*0.5;F.moodT-=dt;if(F.moodT<=0){if(F.mood==='calm'&&F.nextFrenzy&&sp.frenzy>0){F.mood='frenzy';F.moodT=rand(0.8,1.5)*(0.6+sp.frenzy*0.9);F.nextFrenzy=false;AU.tick()}else{F.mood='calm';F.moodT=rand(1.2,2.2);F.nextFrenzy=Math.random()<sp.frenzy}}const frz=F.mood==='frenzy';let escMult=1;if(baitEscBlock())escMult=0;if(F.hold){F.ten+=(10+18*sp.pow*wf*(frz?1.7:1))*m.line*dt;F.cap+=27*m.reel/(0.6+sp.pow*wfCap*0.55)*(frz?0.6:1)*dt}else{F.ten=Math.max(0,F.ten-42*dt);F.cap-=(frz?8.5:4.2)*(0.6+sp.pow*0.7)*sp.esc*escMult*dt}if(frz){F.lateralT-=dt;if(F.lateralT<=0){F.lateralDir*=-1;F.lateralT=rand(0.5,1.2)}F.f.x+=F.lateralDir*sp.speed*0.4*dt}const p=clamp(F.cap/100,0,1),amp=frz?26:8,tx=lerp(Math.min(W*0.82,W-80),pierW+120,p),ty=lerp(H*0.78,horizonY+34,p);F.f.x=lerp(F.f.x,tx,Math.min(1,dt*2.2))+Math.sin(T*13)*amp*0.4*dt*6;F.f.y=lerp(F.f.y,ty,Math.min(1,dt*2.2))+Math.sin(T*9)*amp*0.25*dt*6;F.f.x=clamp(F.f.x,pierW+80,W-30);F.f.y=clamp(F.f.y,horizonY+24,H-16);F.f.dir=-1;F.f.phase+=dt*14;if(frz&&Math.random()<dt*8)bubble(F.f.x+rand(-20,20),F.f.y+rand(-10,10));if(frz&&Math.random()<dt*3)splashFx(F.f.x,surfaceY(F.f.x),0.55);creakT-=dt;if(F.ten>78&&creakT<=0){AU.creak();creakT=0.45}reelT-=dt;if(F.hold&&reelT<=0){try{AU.reel(F.ten/100)}catch(e){}reelT=0.09}if(F.ten>60){tensionWarnT-=dt;if(tensionWarnT<=0){AU.tensionWarn(F.ten/100);tensionWarnT=0.3}}if(F.ten>=100){AU.snap();vibrate(250);shakeT=0.35;try{loseBoia()}catch(e){}endFight(tr('msg.snap'),'bad');return}if(F.cap<=0){endFight(tr('msg.escaped'),'bad');return}if(F.cap>=100){landFish();return}tenFill.style.width=clamp(F.ten,0,100)+'%';capFill.style.width=clamp(F.cap,0,100)+'%';tenFill.className='fill'+(F.ten>78?' hot':F.ten>55?' warn':'');capFill.style.background=p>0.75?'#D9A13B':'#5FA36B';const moodEl=$('fishmood');moodEl.textContent=frz?tr('fight.frenzy'):tr('fight.calm');moodEl.className=frz?'frenzy':'';const fishP=(typeof sonarLevel==='function'&&sonarLevel()>=2)?(sp.rar>=4?tr('fight.legendary'):sp.rar>=3?tr('fight.valuable'):sp.rar>=2?tr('fight.combative'):tr('fight.small')):tr('fight.generic');fightTitle.textContent=tr('fight.online')+fishP}
function updateLanding(dt){if(!L)return;L.t+=dt/0.8;if(L.t>=1){showCard();L=null}}
function ripple(x,y,r){ripples.push({x,y:y,r,vr:26,a:.55})}
function bubble(x,y){parts.push({t:'bub',x,y,vy:-rand(14,26),ph:rand(TAU),a:rand(.3,.6)})}
function splashFx(x,y,s=1){ripple(x,y,6);for(let i=0;i<10*s;i++)parts.push({t:'drop',x:x+rand(-8,8)*s,y:y-2,vx:rand(-70,70)*s,vy:rand(-190,-60)*s,a:1})}
function updateParticles(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];if(p.t==='drop'){p.vy+=880*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.vy>0&&p.y>=surfaceY(p.x)){ripple(p.x,surfaceY(p.x),3);parts.splice(i,1)}}else if(p.t==='bub'){p.y+=p.vy*dt;p.x+=Math.sin(T*4+p.ph)*12*dt;if(p.y<=surfaceY(p.x)+3){ripple(p.x,surfaceY(p.x),2);parts.splice(i,1)}}}for(let i=ripples.length-1;i>=0;i--){const r=ripples[i];r.r+=r.vr*dt;r.vr*=0.97;r.a-=dt*0.55;if(r.a<=0)ripples.splice(i,1)}}
