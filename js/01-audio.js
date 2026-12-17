'use strict';
/* Maré Mansa — js/01-audio.js (extraído de pesca.html, sem alterações de lógica) */
/* ============ AUDIO ============ */
const AU={ac:null,mg:null,noiseBuf:null,muted:false,init(){if(this.ac)return;try{this.ac=new(window.AudioContext||window.webkitAudioContext)();this.mg=this.ac.createGain();this.mg.gain.value=0.55;this.mg.connect(this.ac.destination);this.sfx=this.ac.createGain();this.sfx.gain.value=this.muted?0:1;this.sfx.connect(this.mg);const len=this.ac.sampleRate*2,buf=this.ac.createBuffer(1,len,this.ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;this.noiseBuf=buf;const src=this.ac.createBufferSource();src.buffer=buf;src.loop=true;const f=this.ac.createBiquadFilter();f.type='lowpass';f.frequency.value=280;const g=this.ac.createGain();g.gain.value=0.028;src.connect(f);f.connect(g);g.connect(this.sfx);src.start()}catch(e){}},setMuted(m){this.muted=m;if(this.sfx)this.sfx.gain.value=m?0:1},tone(f0,f1,dur,type='sine',vol=.3,delay=0){if(!this.ac||this.muted)return;const t=this.ac.currentTime+delay,o=this.ac.createOscillator(),g=this.ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(this.sfx);o.start(t);o.stop(t+dur+.05)},noise(dur,type,f0,f1,vol=.3,delay=0){if(!this.ac||this.muted||!this.noiseBuf)return;const t=this.ac.currentTime+delay,s=this.ac.createBufferSource();s.buffer=this.noiseBuf;const f=this.ac.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dur);const g=this.ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(f);f.connect(g);g.connect(this.sfx);s.start(t);s.stop(t+dur+.05)},plop(){this.tone(520,150,.14,'sine',.5)},plopS(){this.tone(760,320,.07,'sine',.22)},bite(){this.tone(320,110,.2,'sine',.55);this.tone(160,75,.26,'sine',.4,.04)},hook(){this.tone(190,720,.11,'square',.2);this.noise(.09,'highpass',1200,3200,.18)},snap(){this.noise(.06,'highpass',2600,4200,.7);this.tone(420,85,.2,'triangle',.5)},splash(){this.noise(.34,'bandpass',900,320,.4);this.tone(230,65,.3,'sine',.45)},chime(){[523,659,784].forEach((f,i)=>this.tone(f,f,.2,'triangle',.26,i*.09))},coin(){this.tone(880,880,.07,'square',.16);this.tone(1318,1318,.1,'square',.16,.07)},creak(){this.tone(130,82,.14,'sawtooth',.1)},tick(){this.tone(980,980,.035,'square',.12)},reel(p){this._rc=(this._rc||0)+1;const f=(p==null?0.4:p),hi=this._rc%2;const f0=(hi?1350:1650)+f*500,f1=(hi?900:1100);this.noise(.025,'highpass',2800,5200,.10);this.tone(f0,f1,.03,'square',.07)},chirp(){for(let i=0;i<3;i++)this.tone(4300,4100,.03,'sine',.05,i*.07)},whoosh(){this.noise(.2,'bandpass',400,1600,.16)},tensionWarn(pct){if(!this.ac||this.muted)return;this.tone(200+pct*6,140+pct*4,.06,'sine',.08+pct*0.12)},levelUp(){[392,523,659,784,1047].forEach((f,i)=>this.tone(f,f,.3,'triangle',.18,i*.1))},unlock(){[523,784,1047,1319].forEach((f,i)=>this.tone(f,f,.35,'triangle',.2,i*.12))},questDone(){[659,784,988,1319].forEach((f,i)=>this.tone(f,f,.25,'triangle',.22,i*.1))},questClaim(){[523,659,784,1047,1319].forEach((f,i)=>this.tone(f,f,.22,'triangle',.24,i*.07))},season(){[392,494,587,784,988,1175].forEach((f,i)=>this.tone(f,f,.3,'sine',.2,i*.12))}};
const starSVG=(s,c)=>'<svg viewBox="0 0 24 24"><path d="M12 2.8l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.1l6.1-.7z" fill="'+(c||'#D9A13B')+'" stroke="#8A5A1A" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const coinSVG='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2" fill="#F4DA9A" stroke="#8A5A1A" stroke-width="2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="#8A5A1A" stroke-width="2"/></svg>';
/* ===== Música de fundo: trilhas OGG com crossfade (dia / noite / mar) ===== */
AU.tracks={dia:'assets/music-dia.ogg',noite:'assets/music-noite.ogg',mar:'assets/music-mar.ogg',luta:'assets/music-luta.ogg'};
AU.musVol=function(){const v=(typeof SV!=='undefined'&&SV.musicVol!=null)?SV.musicVol:0.5;return Math.min(1,Math.max(0,v))};
AU.setMusicVol=function(v){
  v=Math.min(1,Math.max(0,v));
  try{SV.musicVol=v;save()}catch(e){}
  try{for(const k in this._musEls){if(this._musCur===k)this._musEls[k].volume=v}}catch(e){}
  return v;
};
AU._musEls={};AU._musCur=null;AU._musTimer=null;
AU.musicWanted=function(){
  try{
    // v3.0: sem trilha de luta — o tema calmo continua na briga
    const night=(typeof pal!=='undefined'&&pal.stars>0.5);
    if(night)return'noite';
    const loc=(typeof currentLoc!=='undefined')?currentLoc:'lagoa';
    if(loc==='mar'||loc==='altomar'||loc==='recife')return'mar';
  }catch(e){}
  return'dia';
};
AU.musicKick=function(){
  try{
    if(SV.music===false||typeof Audio==='undefined')return;
    const want=this.musicWanted();
    if(want!==this._musCur)this.musicFadeTo(want);
  }catch(e){}
};
/* (pads/plucks procedurais removidos na v1.7 — a música agora vem dos OGG) */
AU.musicStart=function(){
  if(typeof Audio==='undefined')return;
  if(SV.music===false)return;
  if(this._musTimer)return;
  const tick=()=>{
    try{
      if(SV.music===false){this.musicStop();return}
      const want=this.musicWanted();
      if(want!==this._musCur)this.musicFadeTo(want);
    }catch(e){}
  };
  tick();this._musTimer=setInterval(tick,4000);
};
AU.musicFadeTo=function(key){
  if(typeof Audio==='undefined')return;
  try{
    let el=this._musEls[key];
    if(!el){el=new Audio(this.tracks[key]);el.loop=true;el.preload='auto';this._musEls[key]=el}
    const prev=this._musCur?this._musEls[this._musCur]:null;
    this._musCur=key;
    el.volume=0;
    const play=el.play();if(play&&play.catch)play.catch(()=>{});
    const t0=Date.now(), me=this;
    const step=()=>{
      try{
        const k=Math.min(1,(Date.now()-t0)/2000);
        el.volume=me.musVol()*k;
        if(prev&&prev!==el){prev.volume=Math.max(0,me.musVol()*(1-k));if(k>=1)prev.pause()}
        if(k<1&&me._musCur===key)setTimeout(step,100);
        else if(prev&&prev!==el)prev.pause();
      }catch(e){}
    };
    step();
  }catch(e){}
};
AU.musicStop=function(){
  this._musCur=null;
  if(this._musTimer){clearInterval(this._musTimer);this._musTimer=null}
  try{for(const k in this._musEls){this._musEls[k].pause()}}catch(e){}
};
AU.musicRetry=function(){
  // navegadores podem recusar play() fora de gesto: tenta de novo a cada toque/tecla
  try{
    if(SV.music===false||typeof Audio==='undefined')return;
    const el=this._musCur?this._musEls[this._musCur]:null;
    if(el&&el.paused){const p=el.play();if(p&&p.catch)p.catch(()=>{})}
  }catch(e){}
};
AU.toggleMusic=function(){
  SV.music=(SV.music===false);
  if(SV.music===false){this.musicStop()}else{this.musicStart();this.musicFadeTo(this.musicWanted())}
  try{save()}catch(e){}
  return SV.music!==false;
};
(function(){const _init=AU.init;AU.init=function(){const r=_init.apply(this,arguments);try{if(SV.music!==false)AU.musicStart()}catch(e){}return r}})();
