'use strict';
/* Maré Mansa — js/07-render.js (extraído de pesca.html, sem alterações de lógica) */
/* ============ DESENHO ============ */
const guidePts=[]; // buffer reutilizado: pontos dos passadores p/ a linha correr até o molinete (sem alocar por frame)
let handX=0,handY=0,handInit=false; // mão esquerda: suaviza o vai-e-vem na manivela
const armCache={on:false,sx:0,sy:0,cx:0,cy:0,ex:0,ey:0,colA:'#000',colH:'#000',hx:0,hy:0,bobY:0,lean:0}; // antebraço redesenhado por cima do molinete
function reelPos(){const t0=rodTipPos(),dx=t0.x-rodBase.x,dy=t0.y-rodBase.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;let nx=-uy,ny=ux;if(ny>0){nx=-nx;ny=-ny}return{fx:rodBase.x+ux*10,fy:rodBase.y+uy*10,x:rodBase.x+ux*10+nx*8,y:rodBase.y+uy*10+ny*8}}
// gradientes do céu/sol em cache: só recriam quando a paleta (pal.chg) ou o tamanho mudam
let _skyG=null,_skyGH=-1,_skyGen=-1,_glowG=null,_glowX=1e9,_glowY=1e9,_glowR=-1,_glowMoon=null;
function skyFill(){if(!_skyG||_skyGH!==horizonY||_skyGen!==PAL.gen){_skyG=ctx.createLinearGradient(0,0,0,horizonY);_skyG.addColorStop(0,css(pal.skyTop));_skyG.addColorStop(0.55,css(pal.skyMid));_skyG.addColorStop(1,css(pal.skyBot));_skyGH=horizonY;_skyGen=PAL.gen}return _skyG}
function skyGlow(b){if(!_glowG||_glowMoon!==b.moon||Math.abs(_glowX-b.x)>3||Math.abs(_glowY-b.y)>3||Math.abs(_glowR-b.r)>2){const gc=b.moon?'190,210,255':'255,190,110';_glowG=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r*5);_glowG.addColorStop(0,`rgba(${gc},${b.moon?0.14:0.22})`);_glowG.addColorStop(1,`rgba(${gc},0)`);_glowX=b.x;_glowY=b.y;_glowR=b.r;_glowMoon=b.moon}return _glowG}
function drawSky(){ctx.fillStyle=skyFill();ctx.fillRect(0,0,W,horizonY+6);if(pal.stars>0.02){for(const s of stars){ctx.globalAlpha=pal.stars*(0.45+0.55*Math.abs(Math.sin(T*s.tw+s.x)));ctx.fillStyle='#EAF0FF';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill()}ctx.globalAlpha=1}let body=null;if(dayT<0.54){const p=dayT/0.54,e=Math.sin(p*Math.PI);if(e>0.01)body={x:lerp(W*0.12,W*0.88,p),y:horizonY-e*horizonY*0.78,r:clamp(W*0.028,16,30),moon:false,e}}else if(dayT>0.56){const p=(dayT-0.56)/0.44,e=Math.sin(p*Math.PI);if(e>0.01)body={x:lerp(W*0.15,W*0.85,p),y:horizonY-e*horizonY*0.72,r:clamp(W*0.022,13,24),moon:true,e}}skyBody=body;if(body){ctx.fillStyle=skyGlow(body);ctx.fillRect(body.x-body.r*5,body.y-body.r*5,body.r*10,body.r*10);ctx.fillStyle=body.moon?'#E9EDF8':css(mixc([255,236,190],[255,150,80],1-body.e));ctx.beginPath();ctx.arc(body.x,body.y,body.r,0,TAU);ctx.fill();if(body.moon){ctx.fillStyle=css(pal.skyTop);ctx.beginPath();ctx.arc(body.x+body.r*0.42,body.y-body.r*0.3,body.r*0.82,0,TAU);ctx.fill()}}if(weather==='cloudy'){ctx.fillStyle='rgba(80,90,110,0.1)';ctx.fillRect(0,0,W,horizonY)}ctx.fillStyle=css(mixc(pal.skyTop,[255,250,240],pal.light*0.75),0.85);for(const c of clouds){c.x+=(weather==='windy'?c.s*0.04:c.s*0.016)*getLoc().windMul;if(c.x>W+80)c.x=-80;for(const p of c.puffs){ctx.beginPath();ctx.ellipse(c.x+p.dx*c.s*0.5,c.y+p.dy,p.r*c.s*0.55,p.r*c.s*0.32,0,0,TAU);ctx.fill()}}ctx.strokeStyle='rgba(40,45,55,.7)';ctx.lineWidth=1.6;for(const b of birds){b.x+=b.vx*0.016;const fl=Math.sin(T*9+b.ph)*4;ctx.beginPath();ctx.moveTo(b.x-7,b.y-fl);ctx.quadraticCurveTo(b.x,b.y+3,b.x+7,b.y-fl);ctx.stroke()}if(currentLoc==='lagoa'){drawRidge(W*0.9,H*0.09,mixc(pal.skyMid,pal.watBot,0.5),1.7,0.8);drawRidge(W*0.4,H*0.13,mixc(pal.skyBot,pal.watBot,0.62),3.1,2.3)}else if(currentLoc==='rio'){drawRidge(W*0.7,H*0.07,mixc(pal.skyBot,[90,70,50],0.45),1.4,0.9);drawRidge(W*0.25,H*0.11,mixc(pal.skyBot,[70,55,38],0.6),2.6,2.1);drawBushes()}else if(currentLoc==='pantanal'){drawRidge(W*0.9,H*0.06,mixc(pal.skyMid,[40,80,50],0.5),1.5,0.8);drawPalms()}else if(currentLoc==='mar'){drawIsland(false)}else if(currentLoc==='recife'){drawIsland(true)}};
function drawBushes(){
  const night=clamp((1-pal.light-0.3)/0.7,0,1);
  const col=mixc([58,84,48],[10,16,12],night*0.8);
  ctx.fillStyle=css(col,0.95);
  const spots=[[0.42,10],[0.55,14],[0.68,9],[0.8,13],[0.93,11]];
  for(const [fx,r] of spots){
    const x=W*fx+Math.sin(fx*40)*20;
    ctx.beginPath();ctx.arc(x,horizonY+2,r,Math.PI,0);ctx.fill();
    ctx.beginPath();ctx.arc(x-r*0.6,horizonY+2,r*0.7,Math.PI,0);ctx.fill();
    ctx.beginPath();ctx.arc(x+r*0.6,horizonY+2,r*0.7,Math.PI,0);ctx.fill();
  }
}
function drawPalms(){
  const night=clamp((1-pal.light-0.3)/0.7,0,1);
  const trunk=mixc([96,72,44],[14,12,10],night*0.7);
  const leaf=mixc([56,110,62],[12,24,16],night*0.75);
  const spots=[[0.36,1],[0.55,-1],[0.74,1],[0.9,-1]];
  for(const [fx,dir] of spots){
    const x=W*fx, yb=horizonY+3, h=46+((fx*97)%20), sway=Math.sin(T*0.9+fx*20)*3;
    ctx.strokeStyle=css(trunk);ctx.lineWidth=4;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x,yb);ctx.quadraticCurveTo(x+dir*6,yb-h*0.6,x+dir*8+sway,yb-h);ctx.stroke();
    const tx=x+dir*8+sway, ty=yb-h;
    ctx.strokeStyle=css(leaf);ctx.lineWidth=3;
    for(let i=0;i<5;i++){
      const a=-Math.PI*0.9+i*(Math.PI*0.8/4);
      ctx.beginPath();ctx.moveTo(tx,ty);
      ctx.quadraticCurveTo(tx+Math.cos(a)*16,ty+Math.sin(a)*10-4,tx+Math.cos(a)*24,ty+Math.sin(a)*16+4);
      ctx.stroke();
    }
    ctx.fillStyle=css(mixc([110,70,40],[20,14,10],night*0.6));
    ctx.beginPath();ctx.arc(tx-3,ty+3,2.6,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(tx+3,ty+3,2.6,0,TAU);ctx.fill();
  }
}
function drawIsland(withPalms){
  const night=clamp((1-pal.light-0.3)/0.7,0,1);
  const x=W*0.78, yb=horizonY+2;
  const sand=mixc([216,196,150],[60,60,60],night*0.75);
  const green=mixc([62,110,70],[12,24,16],night*0.75);
  ctx.fillStyle=css(sand);
  ctx.beginPath();ctx.ellipse(x,yb,64,10,0,Math.PI,0);ctx.fill();
  ctx.fillStyle=css(green);
  ctx.beginPath();ctx.ellipse(x-8,yb-4,38,12,0,Math.PI,0);ctx.fill();
  ctx.beginPath();ctx.ellipse(x+18,yb-3,24,9,0,Math.PI,0);ctx.fill();
  if(withPalms){
    ctx.strokeStyle=css(mixc([96,72,44],[14,12,10],night*0.7));ctx.lineWidth=3;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x-8,yb-8);ctx.quadraticCurveTo(x-12,yb-30,x-6+Math.sin(T)*2,yb-38);ctx.stroke();
    ctx.strokeStyle=css(mixc([56,130,90],[12,30,20],night*0.75));ctx.lineWidth=2.5;
    for(let i=0;i<4;i++){
      const a=-Math.PI*0.85+i*(Math.PI*0.7/3);
      ctx.beginPath();ctx.moveTo(x-6,yb-38);
      ctx.quadraticCurveTo(x-6+Math.cos(a)*12,yb-38+Math.sin(a)*7-3,x-6+Math.cos(a)*19,yb-38+Math.sin(a)*12+3);
      ctx.stroke();
    }
  }
}
let skyBody=null;
function drawRidge(seed,amp,col,f1,f2){ctx.fillStyle=css(col,0.9);ctx.beginPath();ctx.moveTo(0,horizonY+2);for(let x=0;x<=W;x+=10){const y=horizonY+2-(Math.sin(x*0.004*f1+seed)*0.5+Math.sin(x*0.011*f2+seed*2)*0.32+Math.sin(x*0.027*f1+seed*3)*0.18+1)*amp;ctx.lineTo(x,y)}ctx.lineTo(W,horizonY+2);ctx.closePath();ctx.fill()}
function drawSailboat(){
  if(currentLoc!=='mar')return;
  const x=W*0.22+Math.sin(T*0.05)*18;
  const y=horizonY-4;
  const night=clamp((1-pal.light-0.3)/0.7,0,1);
  const hull=mixc([62,52,42],[10,14,20],night*0.8);
  const sail=mixc([242,236,220],[140,150,170],night*0.7);
  // casco
  ctx.fillStyle=css(hull);
  ctx.beginPath();
  ctx.moveTo(x-13,y-1);ctx.lineTo(x+13,y-1);
  ctx.lineTo(x+9,y+4);ctx.lineTo(x-9,y+4);
  ctx.closePath();ctx.fill();
  // mastro
  ctx.strokeStyle=css(hull);ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(x,y-1);ctx.lineTo(x,y-24);ctx.stroke();
  // vela
  ctx.fillStyle=css(sail);
  ctx.beginPath();ctx.moveTo(x+1,y-2);ctx.lineTo(x+1,y-23);ctx.lineTo(x+12,y-3);ctx.closePath();ctx.fill();
  // vela menor
  ctx.beginPath();ctx.moveTo(x-1,y-2);ctx.lineTo(x-1,y-18);ctx.lineTo(x-8,y-3);ctx.closePath();ctx.fill();
  // reflexo
  ctx.fillStyle=css(sail,0.14);
  ctx.beginPath();ctx.moveTo(x-9,y+5);ctx.lineTo(x+9,y+5);ctx.lineTo(x+6,y+10);ctx.lineTo(x-6,y+10);ctx.closePath();ctx.fill();
}
function drawReeds(){
  const night=clamp((1-pal.light-0.3)/0.7,0,1);
  const col=mixc([106,128,68],[16,26,20],night*0.8);
  const colCat=mixc([96,64,38],[20,16,12],night*0.7);
  for(let i=0;i<10;i++){
    const x=8+i*11+Math.sin(T*0.8+i)*2;
    const h=44+Math.sin(i*1.7)*16;
    const sway=Math.sin(T*1.3+i*0.7)*4;
    ctx.strokeStyle=css(col);
    ctx.lineWidth=2.2;
    ctx.beginPath();
    ctx.moveTo(x,H);
    ctx.quadraticCurveTo(x+sway*0.4,H-h*0.5,x+sway,H-h);
    ctx.stroke();
    if(i%2===0){
      ctx.fillStyle=css(colCat);
      ctx.beginPath();
      ctx.ellipse(x+sway,H-h-6,2.4,7,0,0,TAU);
      ctx.fill();
    }
  }
}
function drawLilyPads(){
  const night=clamp((1-pal.light-0.3)/0.7,0,1);
  const col=mixc([78,110,62],[14,22,20],night*0.7);
  const col2=mixc([44,76,42],[10,18,16],night*0.7);
  for(let i=0;i<7;i++){
    const x=waterL()+80+i*100+Math.sin(i*2.3)*30;
    if(x>W-40)continue;
    const yb=surfaceY(x)+34+i*10;
    ctx.fillStyle=css(col,0.85);
    ctx.beginPath();ctx.ellipse(x,yb,15,4.5,0,0,TAU);ctx.fill();
    ctx.strokeStyle=css(col2,0.6);ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x-13,yb);ctx.lineTo(x+13,yb);ctx.stroke();
    if(i===2||i===5){
      ctx.fillStyle=css(mixc([240,180,200],[80,60,90],night*0.8));
      ctx.beginPath();ctx.arc(x+4,yb-3,3,0,TAU);ctx.fill();
      ctx.fillStyle=css(mixc([255,230,140],[60,50,40],night*0.8));
      ctx.beginPath();ctx.arc(x+4,yb-3,1.2,0,TAU);ctx.fill();
    }
  }
}
function drawRiverRocks(){
  const night=clamp((1-pal.light-0.3)/0.7,0,1);
  const positions=[[0.30,horizonY+60,10],[0.62,horizonY+90,13],[0.48,horizonY+140,8]];
  for(const [px,py,r] of positions){
    const x=pierW+(W-pierW)*px;
    ctx.fillStyle=css(mixc([92,88,82],[18,20,22],night*0.7));
    ctx.beginPath();ctx.ellipse(x,py,r,r*0.65,0,0,TAU);ctx.fill();
    ctx.strokeStyle='rgba(240,248,250,0.35)';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.ellipse(x,py+r*0.3,r*1.1,r*0.35,0,0,TAU);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.18)';
    ctx.beginPath();ctx.ellipse(x-r*0.2,py-r*0.3,r*0.5,r*0.25,0,0,TAU);ctx.fill();
  }
}
// gradientes da água e do reflexo em cache + strings do brilho em cache (antes: ~22 strings/frame)
let _watG=null,_watGH=-1,_watGD=0,_watGen=-1,_reflG=null,_reflGH=-1,_reflGen=-1;
function waterFill(){if(!_watG||_watGH!==horizonY||_watGD!==H||_watGen!==PAL.gen){_watG=ctx.createLinearGradient(0,horizonY,0,H);_watG.addColorStop(0,css(pal.watTop));_watG.addColorStop(1,css(pal.watBot));_watGH=horizonY;_watGD=H;_watGen=PAL.gen}return _watG}
function reflFill(){if(!_reflG||_reflGH!==horizonY||_reflGen!==PAL.gen){_reflG=ctx.createLinearGradient(0,horizonY,0,horizonY+80);_reflG.addColorStop(0,css(pal.skyMid));_reflG.addColorStop(1,css(pal.skyBot));_reflGH=horizonY;_reflGen=PAL.gen}return _reflG}
const _reflCols=new Array(22).fill('');let _reflE=-1,_reflMoon=null;
function reflectionCols(){const e=clamp(skyBody.e,0,1);if(Math.abs(e-_reflE)>0.01||_reflMoon!==skyBody.moon){_reflE=e;_reflMoon=skyBody.moon;const col=skyBody.moon?'200,220,255':'255,232,180';for(let i=0;i<22;i++)_reflCols[i]=`rgba(${col},${(0.22-i*0.008)*e})`}return _reflCols}
function drawWater(){ctx.beginPath();ctx.moveTo(0,H+2);ctx.lineTo(0,surfaceY(0));for(let x=0;x<=W+8;x+=8)ctx.lineTo(x,surfaceY(x));ctx.lineTo(W,H+2);ctx.closePath();ctx.fillStyle=waterFill();ctx.fill();if(pal.light>0.3){ctx.save();ctx.globalAlpha=0.08*pal.light;ctx.fillStyle=reflFill();ctx.fillRect(0,horizonY,W,80);ctx.restore()}if(skyBody&&skyBody.e>0.05){const RC=reflectionCols();for(let i=0;i<22;i++){const yy=horizonY+6+i*6+Math.sin(T*2+i)*2,xx=skyBody.x+Math.sin(i*3.7+T*1.4)*(8+i*1.1);ctx.fillStyle=RC[i];ctx.fillRect(xx-(4+i*0.5),yy,8+i,1.6)}}if(weather==='rainy'){ctx.strokeStyle='rgba(180,200,220,0.12)';for(let i=0;i<12;i++){const rx=rand(pierW,W),ry=rand(horizonY+20,H-20),rr=4+Math.sin(T*3+i)*2;ctx.beginPath();ctx.ellipse(rx,ry,rr,rr*0.25,0,0,TAU);ctx.stroke()}}}
function shadowSil(g,len,Hh,phase){g.save();g.translate(-len*0.36,0);g.rotate(Math.sin(phase)*0.32);g.beginPath();g.moveTo(len*0.04,0);g.quadraticCurveTo(-len*0.13,-Hh*0.42,-len*0.27,-Hh*0.5);g.quadraticCurveTo(-len*0.13,0,-len*0.27,Hh*0.5);g.quadraticCurveTo(-len*0.13,Hh*0.42,len*0.04,0);g.fill();g.restore();g.beginPath();g.moveTo(len*0.5,0);g.bezierCurveTo(len*0.34,-Hh*0.52,-len*0.05,-Hh*0.56,-len*0.36,-Hh*0.15);g.quadraticCurveTo(-len*0.44,0,-len*0.36,Hh*0.15);g.bezierCurveTo(-len*0.05,Hh*0.56,len*0.34,Hh*0.52,len*0.5,0);g.fill();g.beginPath();g.moveTo(len*0.1,-Hh*0.42);g.quadraticCurveTo(-len*0.02,-Hh*0.8,-len*0.2,-Hh*0.38);g.quadraticCurveTo(-len*0.04,-Hh*0.5,len*0.1,-Hh*0.42);g.fill()}
// a cor da sombra é a mesma p/ todos os peixes: calcula 1x por frame (antes eram 2 arrays + 1 string por peixe)
let _fishCol='',_fishSig=-1,_fishGen=-1;
function fishShadowColor(){const sig=(pal.stars*50)|0;if(_fishGen!==PAL.gen||sig!==_fishSig){_fishGen=PAL.gen;_fishSig=sig;const night=pal.stars;let s=mixc(pal.watBot,[0,0,0],0.5*(1-night));s=mixc(s,[86,104,122],night*0.4);_fishCol=css(s)}return _fishCol}
function drawFishShadow(f,alphaMul=1){const len=f.len;if(!isFinite(len)||len<=0)return;const Hh=len*f.sp.h*0.72;const depth=clamp((f.y-horizonY)/(H-horizonY),0,1);const _sl=(typeof sonarLevel==='function')?Math.min(3,sonarLevel()):1;const sonarK=(f.state==='hooked')?1:([0,0.6,1,1][_sl]??0);const a=clamp(alphaMul*lerp(0.55,0.4,depth)*sonarK,0,0.9);if(a<=0.004&&f.sp.pattern!=='glow')return;ctx.save();ctx.translate(f.x,f.y);if(f.state==='jump'){const t=clamp(f.t,0,1);ctx.rotate(lerp(-1.05,1.05,t)*f.dir)}else if(f.state==='hooked'){const frz=F&&F.mood==='frenzy';ctx.translate(rand(-2,2)*(frz?1.6:0.6),rand(-2,2)*(frz?1.6:0.6));ctx.rotate(Math.sin(T*11)*(frz?0.2:0.07))}else if(f===interest&&(f.state==='nibbling'||f.state==='biting'))ctx.rotate(Math.sin(T*10)*0.06);ctx.scale(f.flip||f.dir,1);ctx.fillStyle=fishShadowColor();ctx.save();ctx.scale(1.22,1.5);ctx.globalAlpha=a*0.3;shadowSil(ctx,len,Hh,f.phase);ctx.restore();ctx.globalAlpha=a;shadowSil(ctx,len,Hh,f.phase);if(f.state!=='jump'){ctx.save();ctx.globalAlpha=a*0.2;ctx.translate(0,Hh*0.3);ctx.scale(0.95,0.3);shadowSil(ctx,len,Hh,f.phase);ctx.restore()}if(f.sp.pattern==='glow'&&sonarK>0){const lx=len*0.3,ly=-Hh*0.55,fl=(0.75+0.25*Math.sin(T*6+f.phase))*sonarK;const gr=ctx.createRadialGradient(lx,ly,0,lx,ly,Math.max(1,Hh*0.7));gr.addColorStop(0,`rgba(255,214,130,${0.55*fl})`);gr.addColorStop(1,'rgba(255,214,130,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(lx,ly,Math.max(1,Hh*0.7),0,TAU);ctx.fill();ctx.fillStyle=`rgba(255,227,166,${0.9*fl})`;ctx.beginPath();ctx.arc(lx,ly,2.2,0,TAU);ctx.fill()}ctx.restore()}
function drawFishes(){for(const f of fishes){if(f.state==='jump'&&f.y<surfaceY(f.x)-4){drawFishG(f,1,false)}else drawFishShadow(f,f===interest?1.2:1)}}
function drawFishG(f,alpha,hooked){ctx.save();ctx.translate(f.x,f.y);if(f.state==='jump'){const t=clamp(f.t,0,1);ctx.rotate(lerp(-1.15,1.15,t)*f.dir)}ctx.scale(f.flip||f.dir,1);drawFish(ctx,f.sp,f.len,f.phase,{alpha,hooked});ctx.restore()}

function drawBoatPier(){
  rodBase.x=pierW*0.52+44-rodTuck*18;rodBase.y=deckY+6+Math.sin(T*1.1)*2+rodTuck*4;
  const night=clamp((1-pal.light-0.3)/0.7,0,1);
  const sway=Math.sin(T*0.9)*3, bobB=Math.sin(T*1.1)*2;
  const bx=pierW*0.52+16, by=deckY+34+bobB;
  ctx.fillStyle='rgba(0,0,0,.10)';
  ctx.beginPath();ctx.ellipse(bx,by+22,86,10,0,0,TAU);ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.07)';
  ctx.beginPath();ctx.ellipse(bx,by+24,104,12,0,0,TAU);ctx.fill();
  const hullT=currentLoc==='altomar'?['#4A5A6E','#2A3542','#7A8A9E']:currentLoc==='recife'?['#E8E0D0','#A89A80','#8A7A60']:['#7A5230','#4E3319','#A8763E'];
  const hull=mixc(hex2(hullT[0]),[12,16,22],night*0.7);
  const hullD=mixc(hex2(hullT[1]),[8,10,14],night*0.7);
  const rim=mixc(hex2(hullT[2]),[20,24,30],night*0.6);
  ctx.fillStyle=css(hull);
  ctx.beginPath();
  ctx.moveTo(bx-70+sway*0.4,by-8);
  ctx.quadraticCurveTo(bx,by+30,bx+70+sway*0.4,by-8);
  ctx.lineTo(bx+54+sway*0.4,by-16);
  ctx.quadraticCurveTo(bx,by+4,bx-54+sway*0.4,by-16);
  ctx.closePath();ctx.fill();
  ctx.fillStyle=css(hullD);
  ctx.beginPath();
  ctx.moveTo(bx-70+sway*0.4,by-8);
  ctx.quadraticCurveTo(bx,by+30,bx+70+sway*0.4,by-8);
  ctx.lineTo(bx+62+sway*0.4,by-3);
  ctx.quadraticCurveTo(bx,by+22,bx-62+sway*0.4,by-3);
  ctx.closePath();ctx.fill();
  ctx.fillStyle=css(rim);
  ctx.beginPath();ctx.ellipse(bx+sway*0.4,by-12,58,9,0,0,TAU);ctx.fill();
  ctx.fillStyle=css(mixc(hex2('#5A4228'),[10,14,18],night));
  ctx.fillRect(bx-52+sway*0.4,by-16,104,6);
  ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1.4;
  for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(bx+i*12+sway*0.4,by-16);ctx.lineTo(bx+i*12+sway*0.4,by-10);ctx.stroke()}
  ctx.strokeStyle='rgba(240,248,250,.12)';ctx.lineWidth=1.2;
  ctx.beginPath();ctx.ellipse(bx-52,by+24,30,5,0,0.4,Math.PI-0.4);ctx.stroke();
  ctx.beginPath();ctx.ellipse(bx+52,by+24,30,5,0,Math.PI+0.4,TAU-0.4);ctx.stroke();
}
function drawCurrent(){
  ctx.save();
  for(let i=0;i<7;i++){
    const yb=horizonY+30+i*((H-horizonY-40)/7);
    const sp=110*(1+(i%2)*0.6);
    const x0=((i*197+T*sp)%(W+240))-120;
    const a=0.10+0.05*Math.sin(T*1.4+i*2.1);
    ctx.strokeStyle='rgba(235,245,250,'+clamp(a,0.04,0.18).toFixed(3)+')';
    ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(x0-70,yb);ctx.quadraticCurveTo(x0,yb-4,x0+70,yb);ctx.stroke();
    ctx.strokeStyle='rgba(235,245,250,'+(clamp(a*0.6,0.03,0.1)).toFixed(3)+')';
    ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(x0-40,yb+8);ctx.quadraticCurveTo(x0+10,yb+5,x0+60,yb+8);ctx.stroke();
  }
  ctx.restore();
}
function drawSeaFoam(){
  ctx.save();
  for(let i=0;i<9;i++){
    const yb=horizonY+14+i*((H-horizonY-20)/9);
    const sp=36*(1+(i%3)*0.5);
    const x0=((i*251+T*sp)%(W+160))-80;
    const a=0.12+0.06*Math.sin(T*2+i*1.7);
    ctx.strokeStyle='rgba(245,252,255,'+clamp(a,0.05,0.2).toFixed(3)+')';
    ctx.lineWidth=1.6;
    const wob=Math.sin(T*1.8+i)*6;
    ctx.beginPath();ctx.ellipse(x0,yb+wob,26+(i%3)*10,4,0,0,TAU);ctx.stroke();
  }
  ctx.restore();
}

function drawPier(){
  if(isSea()){drawBoatPier();return}
  rodBase.x=pierW*0.52+34-rodTuck*18;rodBase.y=deckY-26+rodTuck*4;
  const dusk=clamp((1-pal.light)*0.55,0,0.5);
  const tone=currentLoc==='rio'?['#6B4A2C','#4A3018']:currentLoc==='pantanal'?['#7D6B35','#54491F']:['#8A663F','#5A4228'];
  ctx.fillStyle=`rgba(0,0,0,${0.18+dusk})`;
  ctx.beginPath();ctx.moveTo(0,horizonY);ctx.lineTo(pierW,horizonY);ctx.lineTo(pierW*0.85,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
  const postW=currentLoc==='pantanal'?16:12;
  for(const px of [pierW*0.3,pierW*0.85]){
    ctx.fillStyle=css(mixc(hex2(tone[1]),[10,14,18],1-pal.light));
    ctx.fillRect(px-postW/2,deckY,postW,horizonY-deckY+16);
    ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(px-postW/2,deckY,3,horizonY-deckY+14);
    ctx.fillStyle=css([0,0,0],0.14);ctx.fillRect(px-postW/2-1,horizonY+14,postW+2,6+Math.sin(T*1.3+px)*2);
    if(currentLoc==='rio'){
      const stone=mixc([110,108,100],[20,22,24],1-pal.light);
      ctx.fillStyle=css(stone);
      ctx.beginPath();ctx.ellipse(px,horizonY+16,postW,7,0,0,TAU);ctx.fill();
    }
    if(currentLoc==='pantanal'){
      ctx.fillStyle=css(mixc(hex2(tone[1]),[10,14,18],1-pal.light));
      ctx.fillRect(px-postW/2-14,deckY+16,postW+28,5);
    }
  }
  ctx.fillStyle=css(mixc(hex2(tone[0]),[22,26,32],1-pal.light));ctx.fillRect(0,deckY-10,pierW,12);
  ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=1.5;
  for(let x=8;x<pierW;x+=16){ctx.beginPath();ctx.moveTo(x,deckY-10);ctx.lineTo(x,deckY+2);ctx.stroke()}
  ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(0,deckY-10,pierW,2.5)
}

function drawAngler(){
  const lv = SV.level;
  const night = clamp((1 - pal.light - 0.3) / 0.7, 0, 1);
  const sil = mixc([38,30,22], [6,8,12], night);
  const silLight = mixc([58,46,34], [14,18,26], night);
  const hx = pierW * 0.52, hy = deckY - 10 + (isSea()?26+Math.sin(T*1.1)*2:0);
  const lean = state === 'hooked' && F ? clamp(F.ten * 0.0022, 0, 0.14) : 0;
  const celebrating = state === 'landing' && L && L.sp.rar >= 4;
  const disappointed = state === 'idle' && shakeT > 0;
  const breath = Math.sin(T * 1.6) * 0.5;
  const bobY = Math.sin(T * 1.2) * 1.0;

  ctx.save();
  ctx.translate(hx, hy + bobY);
  ctx.rotate(-lean);
  ctx.translate(-hx, -hy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.fillStyle = css(mixc([70,50,32], [16,20,26], night));
  ctx.fillRect(hx - 12, hy - 6, 22, 4);
  ctx.fillRect(hx - 10, hy - 2, 3, 14);
  ctx.fillRect(hx + 7,  hy - 2, 3, 14);
  ctx.fillRect(hx - 12, hy - 20, 3, 16);
  ctx.fillRect(hx - 12, hy - 20, 18, 3);
  ctx.fillRect(hx - 13, hy + 11, 5, 2);
  ctx.fillRect(hx + 6,  hy + 11, 5, 2);

  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath();
  ctx.ellipse(hx + 1, hy + 13, 18, 3.5, 0, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = css(mixc(sil, [0,0,0], 0.3)); 
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(hx - 4, hy - 4);
  ctx.lineTo(hx + 7, hy + 2);
  ctx.lineTo(hx + 10, hy + 12);
  ctx.stroke();

  ctx.strokeStyle = css(sil); 
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(hx, hy - 4);
  ctx.lineTo(hx + 11, hy + 3);
  ctx.lineTo(hx + 11, hy + 13);
  ctx.stroke();

  const shirtSt=(typeof skinShirt==='function')?skinShirt():null;
  const shirtStyle=(shirtSt&&shirtSt.style)||'tee';
  const bootSt=(typeof skinBoot==='function')?skinBoot():null;
  const bootStyle=(bootSt&&bootSt.style)||'short';
  const shirtCol=css(mixc(skinShirtCol(), [10,14,18], night * 0.7));
  const armCol=(shirtStyle==='vest')?css(sil):shirtCol;

  ctx.fillStyle = css(mixc(skinBootCol(), [8,10,14], night));
  if(bootStyle==='short'){
    ctx.beginPath(); ctx.ellipse(hx + 9,  hy + 14, 6, 3, 0.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + 13, hy + 15, 6, 3, 0.1, 0, TAU); ctx.fill();
  }else{
    ctx.fillRect(hx + 6, hy + 1, 5, 12);
    ctx.fillRect(hx - 14, hy + 1, 5, 12);
    ctx.beginPath(); ctx.ellipse(hx + 9,  hy + 14, 6, 3, 0.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + 13, hy + 15, 6, 3, 0.1, 0, TAU); ctx.fill();
    if(bootStyle==='spur'){
      ctx.fillStyle = css(mixc([220,200,160],[20,18,14],night*0.5));
      ctx.beginPath(); ctx.moveTo(hx + 14, hy + 12); ctx.lineTo(hx + 19, hy + 10); ctx.lineTo(hx + 15, hy + 15); ctx.closePath(); ctx.fill();
    }
  }

  if(shirtStyle==='cape'){
    const fl=Math.sin(T*2.2)*4;
    ctx.fillStyle = css(mixc(skinShirtCol(), [10,14,18], night*0.7));
    ctx.beginPath();
    ctx.moveTo(hx - 5, hy - 26);
    ctx.quadraticCurveTo(hx - 18, hy - 8 + fl, hx - 14, hy + 12);
    ctx.lineTo(hx + 2, hy + 12);
    ctx.quadraticCurveTo(hx - 2, hy - 8, hx + 5, hy - 26);
    ctx.closePath(); ctx.fill();
  }

  ctx.fillStyle = (shirtStyle==='vest')?css(mixc([40,30,22],[8,10,14],night)):css(mixc(skinShirtCol(), [10,14,18], night * 0.7));
  ctx.beginPath();
  ctx.moveTo(hx - 6, hy - 6);
  ctx.quadraticCurveTo(hx - 8, hy - 16, hx - 5, hy - 28);
  ctx.lineTo(hx + 6, hy - 28);
  ctx.quadraticCurveTo(hx + 8, hy - 16, hx + 5, hy - 6);
  ctx.closePath(); 
  ctx.fill();

  if(shirtStyle==='vest'){
    ctx.fillStyle = css(mixc(skinShirtCol(), [10,14,18], night * 0.7));
    ctx.beginPath();ctx.moveTo(hx - 6, hy - 6);ctx.quadraticCurveTo(hx - 8, hy - 16, hx - 5, hy - 28);ctx.lineTo(hx - 1, hy - 28);ctx.quadraticCurveTo(hx - 3, hy - 16, hx - 2, hy - 6);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(hx + 6, hy - 6);ctx.quadraticCurveTo(hx + 8, hy - 16, hx + 5, hy - 28);ctx.lineTo(hx + 1, hy - 28);ctx.quadraticCurveTo(hx + 3, hy - 16, hx + 2, hy - 6);ctx.closePath();ctx.fill();
    ctx.fillStyle = 'rgba(240,240,230,.8)';
    ctx.fillRect(hx - 6, hy - 13, 4, 2.4);
    ctx.fillRect(hx + 2, hy - 13, 4, 2.4);
  }
  if(shirtStyle==='jacket'){
    ctx.strokeStyle = 'rgba(0,0,0,.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(hx, hy - 26); ctx.lineTo(hx, hy - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx, hy - 26); ctx.lineTo(hx - 4, hy - 21); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx, hy - 26); ctx.lineTo(hx + 4, hy - 21); ctx.stroke();
  }

  ctx.strokeStyle = css(silLight, 0.7); 
  ctx.lineWidth = 1.5;
  ctx.beginPath(); 
  ctx.moveTo(hx - 4, hy - 12); 
  ctx.lineTo(hx + 5, hy - 12); 
  ctx.stroke();

  const bendNow=(typeof rodBend==='function')?rodBend():0.08;
  const lift=(0.08-bendNow)*55;
  ctx.strokeStyle = armCol; 
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(hx + 3, hy - 21);
  ctx.quadraticCurveTo(hx + 8, hy - 17 - lift*0.35, rodBase.x - 3, rodBase.y + 2);
  ctx.stroke();
  ctx.fillStyle = css(sil);
  ctx.beginPath(); ctx.arc(rodBase.x - 2, rodBase.y + 2, 3.5, 0, TAU); ctx.fill();

  const ax = hx - 3, ay = hy - 24;
  const armAng = celebrating ? -1.0 : disappointed ? 0.35 : 0;
  // mão esquerda (livre): acompanha o botão da manivela ao recolher (com peixe ou vazio)
  const gripping=((state==='hooked'&&typeof F!=='undefined'&&F&&F.hold)||bob.mode==='reel');
  const rp=(typeof reelPos==='function')?reelPos():{x:rodBase.x,y:rodBase.y};
  const ca=(typeof crankA!=='undefined')?crankA:2.36;
  const tx=gripping?rp.x+Math.cos(ca)*6.5:ax-9-lift*0.15, ty=gripping?rp.y+Math.sin(ca)*6.5:ay+14+armAng*18-lift*0.25;
  if(!handInit){handX=tx;handY=ty;handInit=true}
  handX+=(tx-handX)*0.35;handY+=(ty-handY)*0.35;
  const ex=handX, ey=handY;
  armCache.on=gripping;armCache.sx=ax;armCache.sy=ay;armCache.cx=ax-6;armCache.cy=ay+4;
  armCache.ex=ex;armCache.ey=ey;armCache.colA=armCol;armCache.colH=css(sil);
  armCache.hx=hx;armCache.hy=hy;armCache.bobY=bobY;armCache.lean=lean;
  if(!gripping){
  ctx.strokeStyle = armCol; 
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(ax - 6, ay + 4, ex, ey);
  ctx.stroke();
  ctx.fillStyle = css(sil);
  ctx.beginPath(); ctx.arc(ex, ey, 3.5, 0, TAU); ctx.fill();
  }

  const headX = hx + 1, headY = hy - 36 + breath * 0.3;
  ctx.fillStyle = css(sil);
  ctx.beginPath(); ctx.arc(headX, headY, 7.5, 0, TAU); ctx.fill();

  ctx.beginPath();
  ctx.moveTo(headX + 5, headY - 1);
  ctx.quadraticCurveTo(headX + 9, headY + 1, headX + 6, headY + 3);
  ctx.closePath(); 
  ctx.fill();

  ctx.beginPath(); ctx.ellipse(headX + 3, headY + 5, 2.5, 1.8, 0, 0, TAU); ctx.fill();

  drawHat(headX, headY, night);

  ctx.restore();

  drawMascot();
  if(!isSea())drawBucketProp();
}
function drawHat(headX, headY, night){
  const h = (typeof skinHat==='function')?skinHat():null;
  const col = mixc((h&&h.col)||[122,104,80], [30,26,20], night * 0.55);
  const id = (h&&h.id)||'palha';
  ctx.fillStyle = css(col);
  if(id==='bone'){
    ctx.beginPath(); ctx.arc(headX, headY - 5, 6.5, Math.PI, 0, false); ctx.fill();
    ctx.beginPath(); ctx.ellipse(headX + 8, headY - 6, 8, 2.6, 0.1, 0, TAU); ctx.fill();
    ctx.fillStyle = css(mixc([200,60,50],[30,20,20],night*0.5));
    ctx.beginPath(); ctx.arc(headX, headY - 5, 2, 0, TAU); ctx.fill();
  }else if(id==='couro'){
    ctx.beginPath(); ctx.ellipse(headX + 1, headY - 5, 16, 3.6, -0.06, 0, TAU); ctx.fill();
    ctx.fillRect(headX - 5, headY - 20, 10, 15);
    ctx.beginPath(); ctx.ellipse(headX, headY - 20, 5, 2.5, 0, Math.PI, 0); ctx.fill();
  }else if(id==='coroa'){
    ctx.fillRect(headX - 7, headY - 11, 14, 6);
    for(let i=0;i<3;i++){
      const sx = headX - 6 + i * 6;
      ctx.beginPath(); ctx.moveTo(sx, headY - 11); ctx.lineTo(sx + 3, headY - 19); ctx.lineTo(sx + 6, headY - 11); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = css(mixc([200,60,70],[40,20,20],night*0.4));
    ctx.beginPath(); ctx.arc(headX, headY - 8, 1.8, 0, TAU); ctx.fill();
  }else{
    ctx.beginPath(); 
    ctx.ellipse(headX + 1, headY - 5, 13, 3.2, -0.08, 0, TAU); 
    ctx.fill();
    ctx.beginPath();
    ctx.arc(headX, headY - 5, 6, Math.PI, 0, false);
    ctx.fill();
  }
  ctx.strokeStyle = css(mixc(col, [0,0,0], 0.35)); 
  ctx.lineWidth = 1.2;
  ctx.beginPath(); 
  ctx.ellipse(headX + 1, headY - 5, 13, 3.2, -0.08, 0, TAU); 
  ctx.stroke();
}
function drawMascot(){
  let kind = 'none';
  try{ kind = (SV.skin&&SV.skin.mascot)||'none'; }catch(e){}
  if(kind==='none')return;
  const night=clamp((1-pal.light-0.3)/0.7,0,1);
  const celebrating = (typeof state!=='undefined'&&state==='landing'&&typeof L!=='undefined'&&L&&L.sp.rar>=4);
  const jump = celebrating ? -Math.abs(Math.sin(T*6))*12 : 0;
  const sea = (typeof isSea==='function')?isSea():currentLoc==='mar';
  let mx, my;
  if(sea){ mx=pierW*0.52-44; my=deckY+30+Math.sin(T*1.1)*2+jump; }
  else{ mx=pierW*0.16; my=deckY+2+Math.sin(T*1.2)*0.8+jump; }
  ctx.save();ctx.translate(mx,my);
  const dark=(c)=>css(mixc(c,[10,12,14],night*0.7));
  if(kind==='dog'){
    const wag=Math.sin(T*9)*0.5;
    ctx.strokeStyle=dark([150,110,70]);ctx.lineWidth=2.5;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-8,-6);ctx.quadraticCurveTo(-13,-10,-11+wag*4,-14);ctx.stroke();
    ctx.fillStyle=dark([150,110,70]);
    ctx.beginPath();ctx.ellipse(0,-5,9,5.5,0,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(8,-10,4.5,0,TAU);ctx.fill();
    ctx.fillStyle=dark([110,75,45]);
    ctx.beginPath();ctx.ellipse(-3,-3,2.5,3.5,0.5,0,TAU);ctx.fill();
    ctx.beginPath();ctx.ellipse(5,-13,1.8,2.6,0.3,0,TAU);ctx.fill();
    ctx.fillStyle='#1A1214';ctx.beginPath();ctx.arc(9.5,-10.5,1.1,0,TAU);ctx.fill();
  }else if(kind==='cat'){
    const sw=Math.sin(T*2.2)*2;
    ctx.strokeStyle=dark([120,120,130]);ctx.lineWidth=2.2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(7,-4);ctx.quadraticCurveTo(13,-6,11+sw,-12);ctx.stroke();
    ctx.fillStyle=dark([120,120,130]);
    ctx.beginPath();ctx.ellipse(0,-4,7,4.5,0,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(6,-8.5,3.8,0,TAU);ctx.fill();
    ctx.beginPath();ctx.moveTo(3.5,-11);ctx.lineTo(4.5,-15);ctx.lineTo(6,-11);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(6.5,-11);ctx.lineTo(8,-15);ctx.lineTo(9,-11);ctx.closePath();ctx.fill();
    ctx.fillStyle='#1A1214';ctx.beginPath();ctx.arc(7,-8.5,1,0,TAU);ctx.fill();
  }else if(kind==='parrot'){
    const flap=Math.sin(T*7)*0.5;
    const px=sea?(pierW*0.52+56):(pierW*0.30), py=sea?(deckY+16+jump):(deckY-12+jump);
    ctx.save();ctx.translate(px,py);
    ctx.fillStyle=dark([60,160,80]);
    ctx.beginPath();ctx.ellipse(0,0,4.5,6,0,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(1,-7,3.4,0,TAU);ctx.fill();
    ctx.save();ctx.translate(-2,0);ctx.rotate(-0.5-flap*0.4);
    ctx.beginPath();ctx.ellipse(-3,0,2,5,0,0,TAU);ctx.fill();ctx.restore();
    ctx.fillStyle=dark([230,150,40]);
    ctx.beginPath();ctx.moveTo(4,-7);ctx.lineTo(7,-6);ctx.lineTo(4,-4.5);ctx.closePath();ctx.fill();
    ctx.fillStyle='#1A1214';ctx.beginPath();ctx.arc(2,-7.5,0.9,0,TAU);ctx.fill();
    ctx.restore();
  }else if(kind==='capivara'){
    const wy=surfaceY(sea?mx:Math.min(Math.max(mx,pierW+20),W-20));
    ctx.fillStyle=dark([120,90,60]);
    ctx.beginPath();ctx.ellipse(0,wy-my+2,13,5,0,0,TAU);ctx.fill();
    ctx.beginPath();ctx.ellipse(10,wy-my-2,5.5,4,0,0,TAU);ctx.fill();
    ctx.fillStyle='#1A1214';ctx.beginPath();ctx.arc(11.5,wy-my-2.5,1,0,TAU);ctx.fill();
    ctx.fillStyle=dark([90,64,42]);
    ctx.beginPath();ctx.ellipse(8,wy-my-5.5,1.6,2.4,0,0,TAU);ctx.fill();
    ctx.beginPath();ctx.ellipse(12,wy-my-5.5,1.6,2.4,0,0,TAU);ctx.fill();
  }
  ctx.restore();
}

function drawBucketProp(){
  const night=clamp((1-pal.light-0.3)/0.7,0,1);
  const bxp=pierW*0.30,byp=deckY-2+Math.sin(T*1.2)*0.6;
  ctx.save();ctx.translate(bxp,byp);
  ctx.fillStyle='rgba(0,0,0,.28)';
  ctx.beginPath();ctx.ellipse(0,4,14,3,0,0,TAU);ctx.fill();
  const bucketTone=mixc([140,150,160],[50,60,70],night*0.7);
  const bucketRim=mixc([180,190,200],[80,90,100],night*0.7);
  ctx.fillStyle=css(bucketTone);
  ctx.beginPath();
  ctx.moveTo(-12,-2);
  ctx.lineTo(-10,16);
  ctx.quadraticCurveTo(0,18,10,16);
  ctx.lineTo(12,-2);
  ctx.closePath();ctx.fill();
  ctx.fillStyle=css(bucketRim);
  ctx.beginPath();ctx.ellipse(0,-2,12,3.2,0,0,TAU);ctx.fill();
  const fishCount=SV.sessionBucket.length;
  if(fishCount>0){
    ctx.fillStyle='rgba(60,140,150,.55)';
    ctx.beginPath();ctx.ellipse(0,-1.5,10.5,2.4,0,0,TAU);ctx.fill();
    if(fishCount>=1){ctx.strokeStyle='rgba(200,220,230,.7)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-4,-1);ctx.quadraticCurveTo(-6,-6,-2,-5);ctx.stroke()}
    if(fishCount>=3){ctx.strokeStyle='rgba(200,220,230,.7)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(4,-1);ctx.quadraticCurveTo(7,-7,2,-6);ctx.stroke()}
  }
  ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(-10,16);ctx.quadraticCurveTo(0,18,10,16);ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.arc(0,-2,12,Math.PI,0);ctx.stroke();
  ctx.restore();
}

function drawReelArm(){
  // antebraço da manivela POR CIMA do molinete (mesma pose guardada no drawAngler)
  try{
    if(!armCache.on)return;
    ctx.save();ctx.translate(armCache.hx,armCache.hy+armCache.bobY);ctx.rotate(-armCache.lean);ctx.translate(-armCache.hx,-armCache.hy);
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle=armCache.colA;ctx.lineWidth=6;
    ctx.beginPath();ctx.moveTo(armCache.sx,armCache.sy);ctx.quadraticCurveTo(armCache.cx,armCache.cy,armCache.ex,armCache.ey);ctx.stroke();
    ctx.fillStyle=armCache.colH;ctx.beginPath();ctx.arc(armCache.ex,armCache.ey,3.5,0,TAU);ctx.fill();
    ctx.restore();
  }catch(e){}
}
function drawRodAndLine(){const tip0=rodTipPos(),rod=getEquippedRod(),rodCol=rod.color||'#4A3826';ctx.strokeStyle=css(mixc(hex2(rodCol),[14,16,20],1-pal.light));ctx.lineWidth=3;ctx.lineCap='round';let tip=tip0,mx=rodBase.x+(tip.x-rodBase.x)*0.55,my=rodBase.y+(tip.y-rodBase.y)*0.55,c1x=0,c1y=0,c2x=0,c2y=0,curved=false,reelX=0,reelY=0;
if(state==='hooked'&&F){
  // arco parabólico progressivo: rígido no cabo, dobra concentrada na ponta
  const trem=F.ten>60?(F.mood==='frenzy'?1.5:0.6):0;
  tip={x:tip0.x+Math.sin(T*47)*trem,y:tip0.y+Math.cos(T*39)*trem*0.6};
  const dx=tip.x-rodBase.x,dy=tip.y-rodBase.y,L=Math.hypot(dx,dy)||1;
  let nx=-dy/L,ny=dx/L;if(ny>0){nx=-nx;ny=-ny}
  const bow=F.ten*0.22;
  c1x=rodBase.x+dx*0.35+nx*bow*0.35;c1y=rodBase.y+dy*0.35+ny*bow*0.35;
  c2x=rodBase.x+dx*0.75+nx*bow;c2y=rodBase.y+dy*0.75+ny*bow;
  curved=true;
  ctx.beginPath();ctx.moveTo(rodBase.x,rodBase.y);ctx.bezierCurveTo(c1x,c1y,c2x,c2y,tip.x,tip.y);ctx.stroke();
}else{
  mx=rodBase.x+(tip.x-rodBase.x)*0.55;my=rodBase.y+(tip.y-rodBase.y)*0.55;
  ctx.beginPath();ctx.moveTo(rodBase.x,rodBase.y);ctx.quadraticCurveTo(mx,my,tip.x,tip.y);ctx.stroke();
}
// molinete em cima do blank, logo após a mão + passadores sobre a curva real
try{
  const tier=Math.max(0,RODS.findIndex(r=>r.id===SV.equippedRod));
  const rdx=tip.x-rodBase.x,rdy=tip.y-rodBase.y,rL=Math.hypot(rdx,rdy)||1;
  const rux=rdx/rL,ruy=rdy/rL;
  let rnx=-ruy,rny=rux;if(rny>0){rnx=-rnx;rny=-rny}
  const rp0=reelPos(),fx=rp0.fx,fy=rp0.fy;
  reelX=rp0.x;reelY=rp0.y;const rx=reelX,ry=reelY;
  ctx.strokeStyle=css(mixc([40,36,30],[12,14,16],1-pal.light));ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(rx,ry);ctx.stroke();
  ctx.fillStyle=css(mixc([40,36,30],[12,14,16],1-pal.light));
  ctx.beginPath();ctx.arc(fx,fy,1.6,0,TAU);ctx.fill();
  ctx.beginPath();ctx.arc(rx,ry,4+tier*0.5,0,TAU);ctx.fill();
  ctx.fillStyle=css(mixc([96,90,78],[44,48,54],1-pal.light));
  ctx.beginPath();ctx.arc(rx-1.1,ry-1.1,1.6+tier*0.2,0,TAU);ctx.fill();
  // manivela: gira enquanto segura na briga (crankA acumula no updateFight), parada no resto
  const ca=(typeof crankA!=='undefined')?crankA:2.36;
  const hx=rx+Math.cos(ca)*6.5,hy=ry+Math.sin(ca)*6.5;
  ctx.strokeStyle=css(mixc([40,36,30],[12,14,16],1-pal.light));ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(hx,hy);ctx.stroke();
  ctx.fillStyle=css(mixc([40,36,30],[12,14,16],1-pal.light));
  ctx.beginPath();ctx.arc(hx,hy,1.8,0,TAU);ctx.fill();
  const guides=2+Math.min(3,tier);
  ctx.fillStyle=css(mixc([30,28,26],[12,14,16],1-pal.light));
  guidePts.length=0;
  for(let gi=1;gi<=guides;gi++){
    const f=0.3+0.55*gi/(guides+1);
    let gx,gy;
    if(curved){
      const u=1-f;
      gx=u*u*u*rodBase.x+3*u*u*f*c1x+3*u*f*f*c2x+f*f*f*tip.x;
      gy=u*u*u*rodBase.y+3*u*u*f*c1y+3*u*f*f*c2y+f*f*f*tip.y;
    }else{
      const u=1-f;
      gx=u*u*rodBase.x+2*u*f*mx+f*f*tip.x;
      gy=u*u*rodBase.y+2*u*f*my+f*f*tip.y;
    }
    guidePts.push(gx,gy);
    ctx.beginPath();ctx.arc(gx,gy,1.4,0,TAU);ctx.fill();
  }
}catch(e){}let ex,ey,slack=60,tense=false;if(state==='landing'&&L){const t=clamp(L.t,0,1),p1={x:rodBase.x+16,y:deckY-60};const p=qbez(L.from,{x:(L.from.x+p1.x)/2,y:Math.min(L.from.y,p1.y)-130},p1,ease(t));ex=p.x;ey=p.y;slack=8}else if(state==='hooked'&&F){ex=F.f.x+(F.f.dir<0?-1:1)*F.f.len*0.45;ey=F.f.y;slack=Math.max(3,30-F.ten*0.28);tense=F.ten>55}else if(bob.mode==='water'){ex=bob.x;ey=bob.y-6;slack=26}else if(bob.mode==='fly'&&cast){ex=bob.x;ey=bob.y;slack=2}else if(bob.mode==='reel'&&cast){ex=bob.x;ey=bob.y;slack=8}else{ex=bob.x;ey=bob.y-4;slack=8}const jx=tense?rand(-1.5,1.5):0,jy=tense?rand(-1.5,1.5):0;ctx.strokeStyle=F&&F.ten>78&&state==='hooked'?'rgba(220,90,60,.95)':'rgba(240,244,248,.7)';ctx.lineWidth=1;
if(state!=='card'){ctx.beginPath();ctx.moveTo(tip.x,tip.y);ctx.quadraticCurveTo((tip.x+ex)/2,(tip.y+ey)/2+slack+jy,ex+jx,ey);ctx.stroke();}
// linha pelos passadores até o molinete, como na vara de verdade — visível o tempo todo
ctx.beginPath();ctx.moveTo(tip.x,tip.y);
for(let pi=guidePts.length-2;pi>=0;pi-=2)ctx.lineTo(guidePts[pi],guidePts[pi+1]);
ctx.lineTo(reelX,reelY);ctx.stroke();
return tip}
function drawBobberFn(){if(bob.mode==='none')return;const sub=bob.mode==='water'?bob.sub:0,x=bob.x,y=bob.y+sub*14,a=sub>0.3?0.75:1;ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);if(bob.mode==='water'){try{ctx.rotate(clamp((surfaceY(x+8)-surfaceY(x-8))*0.03,-0.2,0.2))}catch(e){}}ctx.strokeStyle='#33281C';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(0,-13);ctx.stroke();ctx.fillStyle='#C4482F';ctx.beginPath();ctx.arc(0,-14,1.4,0,TAU);ctx.fill();ctx.fillStyle='#F4F0E6';ctx.beginPath();ctx.arc(0,1,4.6,0,TAU);ctx.fill();ctx.fillStyle='#C4482F';ctx.beginPath();ctx.arc(0,1,4.6,Math.PI,0);ctx.fill();ctx.strokeStyle='#33281C';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,1,4.6,0,TAU);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(-1.4,-0.4,1.1,0,TAU);ctx.fill();ctx.restore();if(bob.pop>0){const s=1+bob.pop*0.3;ctx.save();ctx.translate(x,y-30);ctx.scale(s,s);ctx.fillStyle='#F8F1E1';ctx.strokeStyle='#33281C';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,8.5,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#B3402F';ctx.font='700 13px Fredoka';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',0,1);ctx.restore()}}
function drawPreview(){if(state!=='charging')return;const dist=lerp(0.05,1,power*power*0.55+power*0.45),drift=weatherCastDrift();const tx=clamp(pierW+50+dist*(W-pierW-90)+drift,pierW+30,W-30),ty=surfaceY(tx),tip=rodTipPos();const p1={x:(tip.x+tx)/2,y:Math.min(tip.y,ty)-(60+dist*150)};ctx.fillStyle='rgba(250,250,245,.55)';for(let i=1;i<=10;i++){const p=qbez(tip,p1,{x:tx,y:ty},i/11);ctx.beginPath();ctx.arc(p.x,p.y,2,0,TAU);ctx.fill()}const pu=1+Math.sin(T*7)*0.15;ctx.strokeStyle='rgba(250,250,245,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(tx,ty,13*pu,4*pu,0,0,TAU);ctx.stroke()}
function drawParticles(){for(const p of parts){if(p.t==='drop'){ctx.fillStyle=`rgba(225,240,245,${p.a})`;ctx.beginPath();ctx.arc(p.x,p.y,1.8,0,TAU);ctx.fill()}else{ctx.strokeStyle=`rgba(230,245,250,${p.a})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(p.x,p.y,1.6,0,TAU);ctx.stroke()}}for(const r of ripples){ctx.strokeStyle=`rgba(240,248,250,${r.a})`;ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r,r.r*0.28,0,0,TAU);ctx.stroke()}if(weather==='rainy'){ctx.strokeStyle='rgba(180,200,220,0.5)';ctx.lineWidth=1;for(const r of rainDrops){ctx.beginPath();ctx.moveTo(r.x,r.y);ctx.lineTo(r.x+r.vx*0.015,r.y+12);ctx.stroke()}ctx.fillStyle='rgba(120,130,140,0.06)';ctx.fillRect(0,0,W,H)}}
let vigCv=null,vigW=0,vigH=0;
function drawVignette(){
  if(!vigCv||vigW!==W||vigH!==H){
    try{
      vigCv=document.createElement('canvas');
      vigCv.width=Math.max(2,W>>1);vigCv.height=Math.max(2,H>>1);
      const vc=vigCv.getContext('2d');
      const g=vc.createRadialGradient(vigCv.width/2,vigCv.height*0.5,vigCv.height*0.45,vigCv.width/2,vigCv.height*0.5,Math.max(vigCv.width,vigCv.height)*0.75);
      g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(8,12,18,.22)');
      vc.fillStyle=g;vc.fillRect(0,0,vigCv.width,vigCv.height);
      vigW=W;vigH=H;
    }catch(e){vigCv=null;return}
  }
  try{ctx.drawImage(vigCv,0,0,W,H)}catch(e){}
}
function drawBottle(g,len,Hh,phase,alpha){
  g.save();g.globalAlpha*=alpha;g.rotate(Math.sin(phase)*0.09);
  // corpo da garrafa (vidro verde)
  g.fillStyle='#3E8A5A';
  g.beginPath();
  g.moveTo(-len*0.30,-Hh*0.42);
  g.quadraticCurveTo(-len*0.34,0,-len*0.30,Hh*0.40);
  g.quadraticCurveTo(-len*0.16,Hh*0.52,len*0.02,Hh*0.52);
  g.quadraticCurveTo(len*0.22,Hh*0.52,len*0.30,Hh*0.34);
  g.quadraticCurveTo(len*0.34,0,len*0.30,-Hh*0.42);
  g.closePath();g.fill();
  // gargalo
  g.fillStyle='#2E6B46';
  g.beginPath();g.rect(len*0.16,-Hh*0.92,len*0.16,Hh*0.5);g.fill();
  // rolha
  g.fillStyle='#C08A4A';
  g.beginPath();g.rect(len*0.14,-Hh*1.02,len*0.20,Hh*0.16);g.fill();
  // bilhete do Zé dentro (papel claro)
  g.save();g.rotate(-0.22);
  g.fillStyle='rgba(248,241,225,.92)';
  g.beginPath();g.rect(-len*0.18,-Hh*0.16,len*0.30,Hh*0.34);g.fill();
  g.strokeStyle='rgba(120,95,60,.7)';g.lineWidth=Math.max(1,len*0.012);
  g.beginPath();g.moveTo(-len*0.13,-Hh*0.04);g.lineTo(len*0.06,-Hh*0.04);g.stroke();
  g.beginPath();g.moveTo(-len*0.13,Hh*0.06);g.lineTo(len*0.02,Hh*0.06);g.stroke();
  g.restore();
  // reflexo de vidro
  g.fillStyle='rgba(255,255,255,.32)';
  g.beginPath();g.ellipse(-len*0.14,-Hh*0.02,len*0.05,Hh*0.32,-0.12,0,TAU);g.fill();
  g.fillStyle='rgba(255,255,255,.22)';
  g.beginPath();g.ellipse(len*0.24,-Hh*0.3,len*0.04,Hh*0.1,0.1,0,TAU);g.fill();
  g.restore();
}
function drawFish(g,sp,len,phase,o={}){if(!isFinite(len)||len<=0)len=48;const Hh=len*sp.h;if(sp.pattern==='boot'){drawBoot(g,len,Hh,phase,o.alpha??1);return}if(sp.pattern==='bottle'){drawBottle(g,len,Hh,phase,o.alpha??1);return}if(sp.pattern==='squid'){drawSquid(g,sp,len,Hh,phase,o.alpha??1);return}if(sp.pattern==='octo'){drawOcto(g,sp,len,Hh,phase,o.alpha??1);return}if(sp.pattern==='seahorse'){drawSeahorse(g,sp,len,Hh,phase,o.alpha??1);return}g.save();g.globalAlpha*=(o.alpha??1);if(o.hooked)g.translate(rand(-1.3,1.3),rand(-1.3,1.3));const tint=o.tint;g.save();g.translate(-len*0.40,0);g.rotate(Math.sin(phase)*(o.hooked?0.5:0.3)*0.9);g.fillStyle=tint||sp.fin;g.beginPath();g.moveTo(len*0.02,0);g.quadraticCurveTo(-len*0.14,-Hh*0.5,-len*0.26,-Hh*0.55);g.quadraticCurveTo(-len*0.15,0,-len*0.26,Hh*0.55);g.quadraticCurveTo(-len*0.14,Hh*0.5,len*0.02,0);g.fill();g.restore();g.beginPath();
  g.moveTo(len*0.5,-Hh*0.02);g.bezierCurveTo(len*0.36,-Hh*0.60,-len*0.06,-Hh*0.62,-len*0.40,-Hh*0.10);g.quadraticCurveTo(-len*0.46,0,-len*0.40,Hh*0.10);g.bezierCurveTo(-len*0.06,Hh*0.62,len*0.36,Hh*0.60,len*0.5,-Hh*0.02);
  g.fillStyle=tint||sp.body;g.fill();g.save();g.clip();g.fillStyle=sp.belly;g.beginPath();g.ellipse(len*0.04,Hh*0.45,len*0.46,Hh*0.45,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.15)';g.beginPath();g.ellipse(-len*0.02,-Hh*0.34,len*0.34,Hh*0.22,0,0,TAU);g.fill();if(sp.pattern==='stripes'){g.fillStyle='rgba(25,35,20,.35)';for(let i=0;i<4;i++){const x=len*0.22-i*len*0.14;g.beginPath();g.moveTo(x,-Hh*0.6);g.quadraticCurveTo(x-len*0.07,0,x,Hh*0.6);g.lineTo(x+len*0.055,Hh*0.6);g.quadraticCurveTo(x-len*0.02,0,x+len*0.055,-Hh*0.6);g.fill()}}if(sp.pattern==='scale'){g.strokeStyle='rgba(60,35,15,.28)';g.lineWidth=1;for(let i=0;i<5;i++){const x=len*0.28-i*len*0.11;g.beginPath();g.arc(x,Hh*0.02,Hh*0.22,-0.9,0.9);g.stroke();g.beginPath();g.arc(x-len*0.055,Hh*0.02,Hh*0.3,-0.8,0.8);g.stroke()}}if(sp.pattern==='spots'){g.fillStyle='rgba(25,30,35,.42)';for(let i=0;i<8;i++){const x=len*0.3-i*len*0.085;g.beginPath();g.arc(x,-Hh*0.12+Hh*0.28*Math.sin(i*2.2),Math.max(1,Hh*0.09),0,TAU);g.fill();g.beginPath();g.arc(x-len*0.045,Hh*0.24,Hh*0.07,0,TAU);g.fill()}}if(sp.pattern==='shimmer'){g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(len*0.05,-Hh*0.05,len*0.36,Hh*0.1,0,0,TAU);g.fill()}if(sp.pattern==='royal'){g.strokeStyle='rgba(255,235,170,.55)';g.lineWidth=1.2;for(let i=0;i<6;i++){const x=len*0.3-i*len*0.1;g.beginPath();g.arc(x,Hh*0.05,Hh*0.2,-1,1);g.stroke()}g.fillStyle='rgba(255,240,190,.28)';g.beginPath();g.ellipse(len*0.08,-Hh*0.18,len*0.3,Hh*0.16,0,0,TAU);g.fill()}g.restore();g.fillStyle=tint||sp.fin;g.beginPath();g.moveTo(len*0.12,-Hh*0.46);g.quadraticCurveTo(-len*0.02,-Hh*0.95,-len*0.22,-Hh*0.42);g.quadraticCurveTo(-len*0.05,-Hh*0.52,len*0.12,-Hh*0.46);g.fill();g.save();g.translate(len*0.14,Hh*0.1);g.rotate(0.5+Math.sin(phase*1.4)*0.22);g.beginPath();g.ellipse(0,0,len*0.09,Hh*0.14,0,0,TAU);g.fillStyle=tint||sp.fin;g.fill();g.restore();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=Math.max(1,len*0.02);g.beginPath();g.arc(len*0.22,0,Hh*0.3,-1.1,1.1);g.stroke();g.fillStyle='#F5F2E8';g.beginPath();g.arc(len*0.33,-Hh*0.12,Math.max(2.2,Hh*0.15),0,TAU);g.fill();g.fillStyle='#231B12';g.beginPath();g.arc(len*0.345,-Hh*0.12,Math.max(1.2,Hh*0.075),0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(len*0.315,-Hh*0.155,Math.max(0.7,Hh*0.035),0,TAU);g.fill();if(sp.pattern==='glow'){const gx=len*0.3,gy=-Hh*0.42;g.strokeStyle=sp.fin;g.lineWidth=1.5;g.beginPath();g.moveTo(gx,gy);g.quadraticCurveTo(gx+len*0.08,gy-Hh*0.35,gx+len*0.16,gy-Hh*0.28);g.stroke();const lx=gx+len*0.16,ly=gy-Hh*0.28;const gr=g.createRadialGradient(lx,ly,0,lx,ly,Math.max(1,Hh*0.55));gr.addColorStop(0,'rgba(255,214,130,.85)');gr.addColorStop(1,'rgba(255,214,130,0)');g.fillStyle=gr;g.beginPath();g.arc(lx,ly,Math.max(1,Hh*0.55),0,TAU);g.fill();g.fillStyle='#FFE3A6';g.beginPath();g.arc(lx,ly,Hh*0.09,0,TAU);g.fill()}if(sp.pattern==='whiskers'){g.strokeStyle=sp.fin;g.lineWidth=1.4;for(const s of[-1,1]){g.beginPath();g.moveTo(len*0.46,Hh*0.06*s);g.quadraticCurveTo(len*0.62,Hh*(0.16*s+Math.sin(phase)*0.05),len*0.74,Hh*0.1*s);g.stroke()}}if(sp.pattern==='teeth'){g.fillStyle='#2E1F18';g.beginPath();g.moveTo(len*0.5,-Hh*0.04);g.quadraticCurveTo(len*0.4,0,len*0.5,Hh*0.1);g.quadraticCurveTo(len*0.43,Hh*0.03,len*0.5,-Hh*0.04);g.fill();g.fillStyle='#F5F2E8';for(let i=0;i<3;i++){const x=len*0.49-i*len*0.035;g.beginPath();g.moveTo(x,Hh*0.02);g.lineTo(x-len*0.016,Hh*0.08);g.lineTo(x-len*0.032,Hh*0.025);g.fill()}}g.restore()}
function drawBoot(g,len,Hh,phase,alpha){g.save();g.globalAlpha*=alpha;g.rotate(Math.sin(phase)*0.06);g.fillStyle='#7A5236';g.beginPath();g.moveTo(-len*0.3,-Hh*0.55);g.lineTo(len*0.05,-Hh*0.6);g.quadraticCurveTo(len*0.16,-Hh*0.58,len*0.16,-Hh*0.3);g.lineTo(len*0.16,-Hh*0.05);g.quadraticCurveTo(len*0.3,Hh*0.02,len*0.38,Hh*0.12);g.quadraticCurveTo(len*0.42,Hh*0.3,len*0.26,Hh*0.34);g.lineTo(-len*0.26,Hh*0.34);g.quadraticCurveTo(-len*0.34,Hh*0.3,-len*0.3,Hh*0.1);g.closePath();g.fill();g.fillStyle='#4A3120';g.beginPath();g.moveTo(-len*0.28,Hh*0.2);g.lineTo(len*0.3,Hh*0.2);g.lineTo(len*0.3,Hh*0.34);g.quadraticCurveTo(len*0.34,Hh*0.38,len*0.28,Hh*0.42);g.lineTo(-len*0.26,Hh*0.42);g.quadraticCurveTo(-len*0.34,Hh*0.38,-len*0.3,Hh*0.3);g.closePath();g.fill();g.strokeStyle='rgba(30,20,12,.5)';g.setLineDash([3,3]);g.lineWidth=1.2;g.beginPath();g.moveTo(-len*0.22,-Hh*0.42);g.lineTo(-len*0.22,Hh*0.12);g.stroke();g.setLineDash([]);g.fillStyle='#2E1F16';g.beginPath();g.ellipse(len*0.05,-Hh*0.18,len*0.05,Hh*0.1,0,0,TAU);g.fill();g.restore()}
function drawSquid(g,sp,len,Hh,phase,alpha){
  g.save();g.globalAlpha*=alpha;g.rotate(Math.sin(phase)*0.08);
  const wave=Math.sin(phase*1.6);
  // braços (8 + 2 tentáculos longos), ondulando para trás
  g.strokeStyle=sp.fin;g.lineCap='round';
  for(let i=0;i<8;i++){
    const yy=-Hh*0.28+i*(Hh*0.56/7), long=1+((i===3||i===4)?0.55:0);
    const x0=-len*0.18, sway=wave*(2+i%3);
    g.lineWidth=Math.max(1.2,len*0.022);
    g.beginPath();g.moveTo(x0,yy);
    g.quadraticCurveTo(x0-len*0.16*long,yy+sway,x0-len*0.3*long,yy+sway*1.6);
    g.stroke();
  }
  for(const i of [3,4]){
    const yy=-Hh*0.28+i*(Hh*0.56/7), sway=wave*(2+i%3);
    g.fillStyle=sp.fin;
    g.beginPath();g.ellipse(-len*0.18-len*0.465,yy+sway*1.6,len*0.035,len*0.02,0,0,TAU);g.fill();
  }
  // cabeça
  g.fillStyle=sp.body;
  g.beginPath();g.ellipse(-len*0.12,0,len*0.1,Hh*0.42,0,0,TAU);g.fill();
  // manto (tubo afunilado para a ponta)
  g.beginPath();
  g.moveTo(len*0.5,0);
  g.quadraticCurveTo(len*0.3,-Hh*0.75,-len*0.04,-Hh*0.42);
  g.lineTo(-len*0.04,Hh*0.42);
  g.quadraticCurveTo(len*0.3,Hh*0.75,len*0.5,0);
  g.fillStyle=sp.body;g.fill();
  g.save();g.clip();
  g.fillStyle=sp.belly;g.globalAlpha*=0.55;
  g.beginPath();g.ellipse(len*0.14,Hh*0.3,len*0.3,Hh*0.4,0,0,TAU);g.fill();
  g.fillStyle='rgba(255,255,255,.18)';
  g.beginPath();g.ellipse(len*0.2,-Hh*0.25,len*0.22,Hh*0.2,0,0,TAU);g.fill();
  g.restore();
  // nadadeiras do manto
  g.fillStyle=sp.fin;
  g.beginPath();g.moveTo(-len*0.02,-Hh*0.4);g.quadraticCurveTo(-len*0.2,-Hh*0.7,-len*0.26,-Hh*0.34);g.closePath();g.fill();
  g.beginPath();g.moveTo(-len*0.02,Hh*0.4);g.quadraticCurveTo(-len*0.2,Hh*0.7,-len*0.26,Hh*0.34);g.closePath();g.fill();
  // olho grande
  g.fillStyle='#F5F2E8';g.beginPath();g.arc(-len*0.1,-Hh*0.08,Math.max(2,Hh*0.16),0,TAU);g.fill();
  g.fillStyle='#1A1214';g.beginPath();g.arc(-len*0.1,-Hh*0.08,Math.max(1,Hh*0.08),0,TAU);g.fill();
  g.restore();
}
function drawOcto(g,sp,len,Hh,phase,alpha){
  g.save();g.globalAlpha*=alpha;g.rotate(Math.sin(phase)*0.07);
  const wave=Math.sin(phase*1.8);
  g.strokeStyle=sp.fin;g.lineCap='round';
  for(let i=0;i<8;i++){
    const a=-Math.PI*0.78+i*(Math.PI*0.56/7);
    const x0=Math.cos(a)*len*0.1,y0=Hh*0.3+Math.sin(a)*Hh*0.2;
    const sway=wave*(2+(i%3));
    g.lineWidth=Math.max(1.4,len*0.028);
    g.beginPath();g.moveTo(x0,y0);
    g.quadraticCurveTo(x0+Math.cos(a)*len*0.16,y0+Hh*0.3+sway,x0+Math.cos(a)*len*0.24,y0+Hh*0.55+sway*1.4);
    g.stroke();
  }
  g.fillStyle=sp.body;
  g.beginPath();g.ellipse(0,-Hh*0.15,len*0.2,Hh*0.5,0,0,TAU);g.fill();
  g.fillStyle=sp.belly;g.globalAlpha*=0.5;
  g.beginPath();g.ellipse(len*0.03,-Hh*0.05,len*0.1,Hh*0.28,0,0,TAU);g.fill();
  g.globalAlpha/=0.5;
  g.fillStyle='#F5F2E8';
  g.beginPath();g.arc(-len*0.07,-Hh*0.3,Math.max(2,Hh*0.11),0,TAU);g.fill();
  g.beginPath();g.arc(len*0.07,-Hh*0.3,Math.max(2,Hh*0.11),0,TAU);g.fill();
  g.fillStyle='#1A1214';
  g.beginPath();g.arc(-len*0.07,-Hh*0.3,Math.max(1,Hh*0.055),0,TAU);g.fill();
  g.beginPath();g.arc(len*0.07,-Hh*0.3,Math.max(1,Hh*0.055),0,TAU);g.fill();
  g.restore();
}
function drawSeahorse(g,sp,len,Hh,phase,alpha){
  g.save();g.globalAlpha*=alpha;g.rotate(Math.sin(phase)*0.06);
  const sway=Math.sin(phase*1.5)*2;
  g.strokeStyle=sp.body;g.lineCap='round';g.lineWidth=Math.max(2,Hh*0.16);
  g.beginPath();g.moveTo(0,Hh*0.55);
  g.bezierCurveTo(len*0.1+sway,Hh*0.3,-len*0.06+sway,Hh*0.05,len*0.02,Hh*-0.15);
  g.quadraticCurveTo(len*0.06,-Hh*0.3,len*0.02,-Hh*0.42);
  g.stroke();
  g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=Math.max(1,Hh*0.05);
  g.beginPath();g.moveTo(-len*0.01,Hh*0.4);g.quadraticCurveTo(len*0.05+sway,Hh*0.1,len*0.01,-Hh*0.2);g.stroke();
  g.fillStyle=sp.body;
  g.beginPath();g.ellipse(len*0.1,-Hh*0.42,len*0.1,Hh*0.14,0.3,0,TAU);g.fill();
  g.beginPath();g.moveTo(len*0.16,-Hh*0.46);g.lineTo(len*0.3,-Hh*0.42);g.lineTo(len*0.17,-Hh*0.36);g.closePath();g.fill();
  g.fillStyle=sp.fin;
  for(let i=0;i<3;i++){g.beginPath();g.moveTo(len*0.02,-Hh*0.56-i*3);g.lineTo(len*0.05,-Hh*0.64-i*3);g.lineTo(len*0.08,-Hh*0.55-i*3);g.closePath();g.fill()}
  g.fillStyle=sp.fin;g.globalAlpha*=0.85;
  g.beginPath();g.ellipse(-len*0.06+sway*0.5,Hh*0.05,len*0.045,Hh*0.12,-0.4+Math.sin(phase*2)*0.25,0,TAU);g.fill();
  g.globalAlpha/=0.85;
  g.fillStyle='#1A1214';g.beginPath();g.arc(len*0.12,-Hh*0.44,Math.max(1.2,Hh*0.045),0,TAU);g.fill();
  g.strokeStyle=sp.fin;g.lineWidth=Math.max(1.5,Hh*0.08);
  g.beginPath();g.moveTo(-len*0.02,Hh*0.55);g.quadraticCurveTo(-len*0.12,Hh*0.72,-len*0.02+sway*0.4,Hh*0.66);g.stroke();
  g.restore();
}
