'use strict';
/* Maré Mansa — js/11-itch.js (melhorias para itch.io; não altera regras do jogo) */
(function(){
  const VER = 'v4.6';
  window.MARE_MANSA_VERSION = VER;
  const overlay = document.getElementById('pauseOverlay');
  const btnResume = document.getElementById('btnResume');
  const btnFull = document.getElementById('btnFull');
  const verTag = document.getElementById('verTag');
  if (verTag) verTag.textContent = 'Maré Mansa ' + VER + ' • itch.io';
  window.__paused = false;
  function isPlayingState(){
    try { return typeof state !== 'undefined' && state !== 'title' && !cardOpen; }
    catch(e){ return false; }
  }
  function setPaused(p){
    window.__paused = p;
    if (overlay) overlay.classList.toggle('on', p);
  }
  // Envolve update(): pausa a simulação mas mantém o desenho
  if (typeof update === 'function'){
    const _update = update;
    update = function(dt){
      if (window.__paused) return;
      return _update(dt);
    };
  }
  function togglePause(force){
    const p = (typeof force === 'boolean') ? force : !window.__paused;
    // não pausar na tela inicial nem com painel/card aberto (deixa o jogo quieto do mesmo jeito)
    setPaused(p);
  }
  function toggleFull(){
    try{
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{});
      else document.exitFullscreen().catch(()=>{});
    }catch(e){}
  }
  if (btnResume) btnResume.addEventListener('click', ()=> setPaused(false));
  if (overlay) overlay.addEventListener('click', (e)=>{ if(e.target===overlay) setPaused(false); });
  const btnPS = document.getElementById('btnPauseSettings');
  if (btnPS) btnPS.addEventListener('click', ()=>{
    if (overlay) overlay.classList.remove('on');
    try{ if(typeof syncSettings==='function')syncSettings(); }catch(e){}
    try{ if(typeof openPanel==='function')openPanel('settings'); }catch(e){}
  });
  const btnPM = document.getElementById('btnPauseMenu');
  if (btnPM) btnPM.addEventListener('click', ()=> quitToMenu());
  // v2.3: botão Novo jogo fica SÓ no menu inicial (#btnNewGame); remove rastro antigo da pausa
  try{const old=document.getElementById('btnPauseNew');if(old)old.remove();}catch(e){}
  // se fechar um painel com o jogo pausado e nada aberto, volta o overlay da pausa
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>{
    setTimeout(()=>{
      try{
        if(window.__paused && typeof state!=='undefined' && state!=='title' && typeof anyOpen==='function' && !anyOpen() && overlay) overlay.classList.add('on');
      }catch(e){}
    },60);
  }));
  function quitToMenu(){
    try{
      press=false;
      if(typeof F!=='undefined'&&F){F=null;try{hideFightUI()}catch(e){}}
      if(typeof interest!=='undefined'&&interest){interest.state='flee';interest.t=1;interest=null}
      if(typeof L!=='undefined')L=null;
      if(typeof comboCount!=='undefined'){comboCount=0;try{updateComboUI()}catch(e){}}
      if(typeof bob!=='undefined')bob.mode='hang';
      if(typeof cardOpen!=='undefined')cardOpen=false;
      try{const cw=document.getElementById('cardWrap');if(cw)cw.classList.remove('on')}catch(e){}
      try{for(const k in panels)panels[k].classList.remove('open')}catch(e){}
      try{if(typeof save==='function')save()}catch(e){}
      try{if(window.Overhaul&&typeof window.Overhaul.paintSplashMenu==='function')window.Overhaul.paintSplashMenu()}catch(e){}
      state='title';
      document.body.classList.add('splashing');
      const sp=document.getElementById('splash');if(sp)sp.classList.remove('off');
      setPaused(false);
    }catch(e){}
  }
  if (btnFull) btnFull.addEventListener('click', toggleFull);
  // ===== botão de apoio: abre a página do jogo no itch.io =====
  const SUPPORT_URL = 'https://edgarj-pereira.itch.io/mare-mansa';
  const btnSupport = document.getElementById('btnSupport');
  if (btnSupport) btnSupport.addEventListener('click', ()=>{
    try{ window.open(SUPPORT_URL, '_blank', 'noopener'); }
    catch(e){ location.href = SUPPORT_URL; }
  });
  document.addEventListener('visibilitychange', ()=>{
    if (document.hidden){ try{ if(typeof save==='function')save(); }catch(e){} if (isPlayingState()) setPaused(true); }
  });
  // pagehide/blur: no iframe do itch (e no mobile) o beforeunload nem sempre dispara
  window.addEventListener('pagehide', ()=>{ try{ if(typeof save==='function')save(); }catch(e){} });
  window.addEventListener('blur', ()=>{ try{ if(typeof save==='function')save(); }catch(e){} if (isPlayingState()) setPaused(true); });
  // Teclado extra (Espaço continua no jogo original)
  window.addEventListener('keydown', (e)=>{
    if (e.code === 'KeyM'){ try{ AU.setMuted(!AU.muted); SV.muted = AU.muted; save(); const b=document.getElementById('btnSound'); if(b)b.classList.toggle('muted', AU.muted); }catch(err){} }
    if (e.code === 'KeyN'){ try{ const on = AU.toggleMusic(); const b=document.getElementById('btnMusic'); if(b)b.classList.toggle('off', !on); }catch(err){} }
    if (e.code === 'KeyF'){ toggleFull(); }
    if (e.code === 'F9'){ e.preventDefault(); try{ fpsSet(!fpsOn); }catch(err){} }
    if (e.code === 'KeyP'){ togglePause(); }
    if (e.code === 'Escape'){
      // fecha painéis primeiro; se não houver painel e estiver jogando, pausa/despausa
      try{
        let closed = false;
        for (const k in panels){ if (panels[k].classList.contains('open')){ panels[k].classList.remove('open'); closed = true; } }
        if (closed){
          setTimeout(()=>{ try{ if(window.__paused && typeof state!=='undefined' && state!=='title' && typeof anyOpen==='function' && !anyOpen() && overlay) overlay.classList.add('on'); }catch(err){} },60);
        }
        else if (typeof state!=='undefined' && state!=='title') togglePause();
      }catch(err){ togglePause(); }
    }
  });
  // ===== medidor de FPS provisório (F9 ou ?fps=1) + governador de DPR =====
  let fpsOn=false,fpsEMA=60,fpsLast=0,fpsWorst=0,fpsCount=0,fpsDomT=0,fpsLowT=0;
  try{if(window.__dprCap==null)window.__dprCap=Math.min(window.devicePixelRatio||1,1.5)}catch(e){window.__dprCap=1.5}
  function fpsSet(on){
    fpsOn=on;
    try{const el=document.getElementById('fpsTag');if(el)el.classList.toggle('on',on)}catch(e){}
  }
  function fpsTick(now){
    try{
      if(fpsLast>0){
        const dt=now-fpsLast;
        if(dt>0&&dt<1000){
          fpsEMA=fpsEMA*0.95+(1000/dt)*0.05;
          if(dt>fpsWorst)fpsWorst=dt;
        }
      }
      fpsLast=now;fpsCount++;
      if(now-fpsDomT>500){
        fpsDomT=now;
        // governador: FPS baixo sustentado -> reduz DPR (só desce, sem oscilar)
        try{
          if(fpsEMA<45&&fpsCount>60){fpsLowT++;}else if(fpsEMA>50){fpsLowT=0}
          if(fpsLowT>=6&&window.__dprCap>1){
            fpsLowT=0;
            window.__dprCap=Math.max(1,Math.round((window.__dprCap-0.25)*100)/100);
            if(typeof resize==='function')resize();
          }
        }catch(e){}
        if(fpsOn){
          const el=document.getElementById('fpsTag');
          if(el){
            const fps=Math.round(fpsEMA),ms=(1000/Math.max(1,fpsEMA)).toFixed(1);
            let dpr='';try{dpr=' • DPR '+((window.__dprCap||2).toFixed(2).replace(/0$/,''))}catch(e){}
            let trk='';try{trk=' • ['+((AU&&AU._musCur)||'—')+']'}catch(e){}
            el.textContent=fps+' FPS • '+ms+'ms • pico '+Math.round(fpsWorst)+'ms'+dpr+trk;
            el.classList.toggle('bad',fps<45);
          }
        }
        fpsWorst=0;
      }
    }catch(e){}
  }
  if(typeof loop==='function'){
    const _loop=loop;
    loop=function(now){fpsTick(now);return _loop(now)};
  }
  try{
    if(typeof location!=='undefined'&&/fps=1/.test(location.search||''))fpsSet(true);
  }catch(e){}
  const c = document.getElementById('cv');
  if (c){
    c.addEventListener('contextmenu', (e)=> e.preventDefault());
    c.addEventListener('dblclick', (e)=> e.preventDefault());
  }
  document.addEventListener('gesturestart', (e)=> e.preventDefault());
  // re-tenta o play da música a cada gesto (política de autoplay dos navegadores)
  const _retry=()=>{try{if(AU&&AU.musicRetry)AU.musicRetry()}catch(e){}};
  document.addEventListener('pointerdown',_retry);
  document.addEventListener('keydown',_retry);
  window.MareMansa = { togglePause, toggleFull, setPaused, quitToMenu };
})();
