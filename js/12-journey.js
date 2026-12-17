'use strict';
/* Maré Mansa v1.1 — Jornada do Zé (objetivo), tutorial FTUE, streak diário, juice lendário.
   Arquivo 100% aditivo: envolve funções originais sem alterar a lógica base. */
(function(){
  /* ---------- estado extra (migração segura de saves antigos) ---------- */
  if (!SV.journey) SV.journey = { step: 0, claimed: [], done: false, flags: {} };
  if (!SV.journey.flags) SV.journey.flags = {};
  if (!SV.streak) SV.streak = { last: '', count: 0 };
  if (!SV.tutorial) SV.tutorial = { done: false };
  if (!SV.stats) SV.stats = {};
  const J = SV.journey, JF = J.flags;

  const JT={
  pt:{
    lancar:{title:'Primeiro lançamento',desc:'Segure e solte para lançar a linha.',need:'Lance 12 vezes'},
    fisgar:{title:'Fisgue!',desc:'Espere a boia AFUNDAR e clique rápido.',need:'Fisgue 8 peixes'},
    capturar:{title:'Primeira captura',desc:'Vença a briga sem estourar a linha.',need:'Capture 10 peixes'},
    equipar:{title:'Cuide do equipamento',desc:'Compre 2 melhorias na Barraca do Zé (inclui Radar).',need:'Melhore 2 equipamentos'},
    album3:{title:'Colecionador iniciante',desc:'Descubra 5 espécies no álbum.',need:'5 espécies'},
    venda200:{title:'Dinheiro no bolso',desc:'Venda 300 moedas em peixe no balde.',need:'300 moedas vendidas'},
    nivel3:{title:'Pescador de verdade',desc:'Alcance o nível 3.',need:'Nv. 3'},
    peixes20:{title:'Mão calejada',desc:'Capture 30 peixes no total.',need:'30 peixes'},
    missoes:{title:'Freguês do Zé',desc:'Complete 5 missões e 1 contrato.',need:'5 missões e 1 contrato'},
    album8:{title:'Conhecedor da lagoa',desc:'Descubra 8 espécies no álbum.',need:'8 espécies'},
    rio:{title:'Rumo ao Rio',desc:'Compre a Bicicleta e viaje ao Rio Corrente.',need:'Visite o Rio'},
    moedas500:{title:'Balde cheio',desc:'Venda 600 moedas em peixe no balde.',need:'600 moedas vendidas'},
    dourada:{title:'Hora Dourada',desc:'Capture um peixe durante a Hora Dourada.',need:'Pesque na Hora Dourada'},
    dourado:{title:'O Imperador',desc:'Capture o Dourado Imperial na Lagoa.',need:'Dourado Imperial'},
    pantanal:{title:'Rumo ao Pantanal',desc:'Compre o Carro e viaje ao Pantanal (Nv. 4).',need:'Visite o Pantanal'},
    mar:{title:'Mar Aberto',desc:'Compre a Canoa e viaje ao Mar Aberto (Nv. 5).',need:'Visite o Mar'},
    combo3:{title:'Sequência de fogo',desc:'Alcance um combo x3.',need:'Combo x3'},
    trofeu1:{title:'Memória guardada',desc:'Guarde 1 troféu na galeria.',need:'1 troféu'},
    album15:{title:'Mestre do álbum',desc:'Descubra 12 espécies no álbum.',need:'12 espécies'},
    contrato1:{title:'Contrato cumprido',desc:'Entregue 1 contrato do Zé.',need:'1 contrato'},
    pesca40:{title:'Pescador raiz',desc:'Capture 50 peixes no total.',need:'50 peixes'},
    temporada:{title:'Temporada de ouro',desc:'Resgate 1 tier de temporada.',need:'1 tier'},
    raro4:{title:'Olho de águia',desc:'Capture um peixe raridade 4+.',need:'Raro 4+'},
    nivel6:{title:'Mestre da pesca',desc:'Alcance o nível 6.',need:'Nv. 6'},
    varas4:{title:'Colecionador de varas',desc:'Tenha 4 varas na bolsa.',need:'4 varas'},
    lendario1:{title:'Caçador de lendas',desc:'Capture 1 peixe LENDÁRIO.',need:'1 lendário'},
    lenda:{title:'LENDA DA MARÉ',desc:'Capture o Tubarão Branco. O Zé se aposenta em paz.',need:'Tubarão Branco'},
  },
  en:{
    lancar:{title:'First cast',desc:'Hold and release to cast the line.',need:'Cast 12 times'},
    fisgar:{title:'Hook it!',desc:'Wait for the bobber to SINK, then click fast.',need:'Hook 8 fish'},
    capturar:{title:'First catch',desc:'Win the fight without snapping the line.',need:'Catch 10 fish'},
    equipar:{title:'Care for your gear',desc:'Buy 2 upgrades at Zé’s Stand (incl. Radar).',need:'Upgrade 2 gear'},
    album3:{title:'Rookie collector',desc:'Discover 5 album species.',need:'5 species'},
    venda200:{title:'Hard cash',desc:'Sell 300 coins worth of fish from the bucket.',need:'300 coins sold'},
    nivel3:{title:'True angler',desc:'Reach level 3.',need:'Lv. 3'},
    peixes20:{title:'Calloused hands',desc:'Catch 30 fish in total.',need:'30 fish'},
    missoes:{title:'Zé’s regular',desc:'Finish 5 quests and 1 contract.',need:'5 quests and 1 contract'},
    album8:{title:'Lake scholar',desc:'Discover 8 album species.',need:'8 species'},
    rio:{title:'To the River',desc:'Buy the Bicycle and travel to the Running River.',need:'Visit the River'},
    moedas500:{title:'Full bucket',desc:'Sell 600 coins worth of fish from the bucket.',need:'600 coins sold'},
    dourada:{title:'Golden Hour',desc:'Catch a fish during the Golden Hour.',need:'Fish the Golden Hour'},
    dourado:{title:'The Emperor',desc:'Catch the Imperial Golden in the Pond.',need:'Imperial Golden'},
    pantanal:{title:'To the Wetlands',desc:'Buy the Car and travel to the Wetlands (Lv. 4).',need:'Visit the Wetlands'},
    mar:{title:'Open Sea',desc:'Buy the Canoe and travel to the Open Sea (Lv. 5).',need:'Visit the Sea'},
    combo3:{title:'Hot streak',desc:'Reach a x3 combo.',need:'x3 combo'},
    trofeu1:{title:'Memory kept',desc:'Save 1 trophy to the gallery.',need:'1 trophy'},
    album15:{title:'Album master',desc:'Discover 12 album species.',need:'12 species'},
    contrato1:{title:'Contract done',desc:'Deliver 1 of Zé’s contracts.',need:'1 contract'},
    pesca40:{title:'True angler',desc:'Catch 50 fish in total.',need:'50 fish'},
    temporada:{title:'Golden season',desc:'Claim 1 season tier.',need:'1 tier'},
    raro4:{title:'Eagle eye',desc:'Catch a rarity 4+ fish.',need:'Rare 4+'},
    nivel6:{title:'Fishing master',desc:'Reach level 6.',need:'Lv. 6'},
    varas4:{title:'Rod collector',desc:'Own 4 rods in the bag.',need:'4 rods'},
    lendario1:{title:'Legend hunter',desc:'Catch 1 LEGENDARY fish.',need:'1 legendary'},
    lenda:{title:'LAKE LEGEND',desc:'Catch the Great White. Zé retires in peace.',need:'Great White Shark'},
  }};
  function jt(id){const d=JT[lang()]||JT.pt;return d[id]||JT.pt[id]}
  const STEPS = [
    { id:'lancar',    icon:'🎣', title:'Primeiro lançamento', desc:'Segure e solte para lançar a linha.', need:'Lance 12 vezes', reward:{coins:2,xp:5}, check:()=> (JF.casts||0) >= 12 },
    { id:'fisgar',    icon:'⚡', title:'Fisgue!', desc:'Espere a boia AFUNDAR e clique rápido.', need:'Fisgue 8 peixes', reward:{coins:5,xp:7}, check:()=> (JF.hooks||0) >= 8 },
    { id:'capturar',  icon:'🐟', title:'Primeira captura', desc:'Vença a briga sem estourar a linha.', need:'Capture 10 peixes', reward:{coins:8,xp:10}, check:()=> SV.tot >= 10 },
    { id:'equipar',   icon:'🔧', title:'Cuide do equipamento', desc:'Compre 2 melhorias na Barraca do Zé (inclui Radar).', need:'Melhore 2 equipamentos', reward:{coins:10,xp:12}, check:()=> ((SV.up.line||0)+(SV.up.reel||0)+(SV.up.lure||0)+(SV.up.sonar||0)) >= 2 },
    { id:'album3',    icon:'📖', title:'Colecionador iniciante', desc:'Descubra 5 espécies no álbum.', need:'5 espécies', reward:{coins:15,xp:15}, check:()=> SPECIES.filter(s=>SV.disc[s.id]).length >= 5 },
    { id:'venda200',  icon:'💰', title:'Dinheiro no bolso', desc:'Venda 300 moedas em peixe no balde.', need:'300 moedas vendidas', reward:{coins:25,xp:28}, check:()=> (JF.soldCoins||0) >= 300 },
    { id:'nivel3',    icon:'⭐', title:'Pescador de verdade', desc:'Alcance o nível 3.', need:'Nv. 3', reward:{coins:30,xp:35}, check:()=> SV.level >= 3 },
    { id:'peixes20',  icon:'🎣', title:'Mão calejada', desc:'Capture 30 peixes no total.', need:'30 peixes', reward:{coins:35,xp:38}, check:()=> SV.tot >= 30 },
    { id:'missoes',   icon:'📋', title:'Freguês do Zé', desc:'Complete 5 missões e 1 contrato.', need:'5 missões e 1 contrato', reward:{coins:150,xp:120}, check:()=> (SV.stats.questsCompleted||0) >= 5 && (SV.stats.contractsCompleted||0) >= 1 },
    { id:'album8',    icon:'📚', title:'Conhecedor da lagoa', desc:'Descubra 8 espécies no álbum.', need:'8 espécies', reward:{coins:90,xp:70}, check:()=> SPECIES.filter(s=>SV.disc[s.id]).length >= 8 },
    { id:'rio',       icon:'🌊', title:'Rumo ao Rio', desc:'Compre a Bicicleta e viaje ao Rio Corrente.', need:'Visite o Rio', reward:{coins:100,xp:80}, check:()=> !!JF.visitedRio || currentLoc === 'rio' },
    { id:'moedas500', icon:'🪣', title:'Balde cheio', desc:'Venda 600 moedas em peixe no balde.', need:'600 moedas vendidas', reward:{coins:120,xp:90}, check:()=> (JF.soldCoins||0) >= 600 },
    { id:'dourada',   icon:'🌅', title:'Hora Dourada', desc:'Capture um peixe durante a Hora Dourada.', need:'Pesque na Hora Dourada', reward:{coins:120,xp:100}, check:()=> !!JF.goldenCatch },
    { id:'dourado',   icon:'👑', title:'O Imperador', desc:'Capture o Dourado Imperial na Lagoa.', need:'Dourado Imperial', reward:{coins:300,xp:200}, check:()=> !!SV.disc.dourado },
    { id:'pantanal',  icon:'🌿', title:'Rumo ao Pantanal', desc:'Compre o Carro e viaje ao Pantanal (Nv. 4).', need:'Visite o Pantanal', reward:{coins:160,xp:120}, check:()=> !!JF['visited_pantanal'] || currentLoc === 'pantanal' },
    { id:'mar',       icon:'⚓', title:'Mar Aberto', desc:'Compre a Canoa e viaje ao Mar Aberto (Nv. 5).', need:'Visite o Mar', reward:{coins:200,xp:150}, check:()=> !!JF.visitedMar || currentLoc === 'mar' },
    { id:'combo3',    icon:'🔥', title:'Sequência de fogo', desc:'Alcance um combo x3.', need:'Combo x3', reward:{coins:140,xp:110}, check:()=> !!SV.ach.combo3 },
    { id:'trofeu1',   icon:'🏆', title:'Memória guardada', desc:'Guarde 1 troféu na galeria.', need:'1 troféu', reward:{coins:150,xp:115}, check:()=> (SV.trophies||[]).length >= 1 },
    { id:'album15',   icon:'📖', title:'Mestre do álbum', desc:'Descubra 12 espécies no álbum.', need:'12 espécies', reward:{coins:200,xp:150}, check:()=> SPECIES.filter(s=>SV.disc[s.id]).length >= 12 },
    { id:'contrato1', icon:'✍️', title:'Contrato cumprido', desc:'Entregue 1 contrato do Zé.', need:'1 contrato', reward:{coins:240,xp:180}, check:()=> (SV.stats.contractsCompleted||0) >= 1 },
    { id:'pesca40',   icon:'🐟', title:'Pescador raiz', desc:'Capture 50 peixes no total.', need:'50 peixes', reward:{coins:260,xp:190}, check:()=> SV.tot >= 50 },
    { id:'temporada', icon:'🏅', title:'Temporada de ouro', desc:'Resgate 1 tier de temporada.', need:'1 tier', reward:{coins:300,xp:220}, check:()=> (SV.season.claimed||[]).length >= 1 },
    { id:'raro4',     icon:'💎', title:'Olho de águia', desc:'Capture um peixe raridade 4+.', need:'Raro 4+', reward:{coins:320,xp:240}, check:()=> !!SV.ach.raro },
    { id:'nivel6',    icon:'⭐', title:'Mestre da pesca', desc:'Alcance o nível 6.', need:'Nv. 6', reward:{coins:340,xp:250}, check:()=> SV.level >= 6 },
    { id:'varas4',    icon:'🎣', title:'Colecionador de varas', desc:'Tenha 4 varas na bolsa.', need:'4 varas', reward:{coins:360,xp:260}, check:()=> (SV.rods||[]).length >= 4 },
    { id:'lendario1', icon:'🌟', title:'Caçador de lendas', desc:'Capture 1 peixe LENDÁRIO.', need:'1 lendário', reward:{coins:420,xp:300}, check:()=> (SV.stats.legendaries||0) >= 1 },
    { id:'lenda',     icon:'🌟', title:'LENDA DA MARÉ', desc:'Capture o Tubarão Branco. O Zé se aposenta em paz.', need:'Tubarão Branco', reward:{coins:500,xp:400}, check:()=> !!SV.disc.tubarao },
  ];
  // v2.5: realinha J.step após adicionar passos (claimed é a fonte da verdade)
  function alignJourneyStep(){
    try{
      let i=0;while(i<STEPS.length&&J.claimed.includes(STEPS[i].id))i++;
      J.step=i;
      if(J.done&&J.step<STEPS.length)J.done=false;
    }catch(e){}
  }
  alignJourneyStep();

  function journeyState(i){
    if (J.claimed.includes(STEPS[i].id)) return 'claimed';
    if (i < J.step) return 'claimed';
    if (i === J.step) return STEPS[i].check() ? 'done' : 'active';
    return 'locked';
  }
  function journeyClaimable(){
    let n = 0;
    if (J.step < STEPS.length && STEPS[J.step].check() && !J.claimed.includes(STEPS[J.step].id)) n++;
    return n;
  }
  function claimJourney(i){
    const s = STEPS[i];
    if (i !== J.step || J.claimed.includes(s.id) || !s.check()) return;
    J.claimed.push(s.id);
    SV.coins += s.reward.coins || 0;
    if (s.reward.xp) addXP(s.reward.xp);
    setCoins();
    save(); AU.questClaim();
    showToast('🧭 '+tr('msg.journeyDone') + jt(s.id).title + ' +' + s.reward.coins + ' '+tr('unit.coins'));
    // avança para o próximo passo ainda não resgatado
    while (J.step < STEPS.length && J.claimed.includes(STEPS[J.step].id)) J.step++;
    save(); updateJournalBadge();
    try { renderJournal(); } catch(e){}
    if (J.step >= STEPS.length && !J.done) finishJourney();
  }
  function finishJourney(){
    J.done = true; save();
    awardAch('seasonGold');
    try { AU.season(); } catch(e){}
    const ov = $('endingOverlay');
    if (ov){
      const sc = (typeof computeRankScore === 'function') ? computeRankScore() : SV.tot;
      $('endingStats').textContent = SV.tot + tr('end.stats') + SPECIES.filter(s=>SV.disc[s.id]).length + '/' + SPECIES.length + tr('end.species') + sc + tr('end.points');
      ov.classList.add('on');
    } else {
      showMsg(tr('end.title')+'!', 'gold');
    }
  }

  function renderJourneyTab(b){
    const wrap = document.createElement('div');
    const pct = Math.round(J.claimed.length / STEPS.length * 100);
    const nCl=J.claimed.length;
    const sub=nCl>=8?tr('j.sub3'):(nCl>=4?tr('j.sub2'):tr('j.sub'));
    wrap.innerHTML = '<div class="seasonbar"><h3>🧭 '+tr('j.title')+'</h3>' +
      '<div class="st">'+sub + J.claimed.length + '/' + STEPS.length + tr('j.steps') + pct + '%)</div>' +
      '<div class="rankbar"><div style="width:' + pct + '%"></div></div></div>';
    b.appendChild(wrap);
    STEPS.forEach((s, i)=>{
      const st = journeyState(i), jtS = jt(s.id);
      const card = document.createElement('div');
      card.className = 'questcard' + (st === 'done' ? ' done' : '') + (st === 'claimed' ? ' claimed' : '');
      if (st === 'locked') card.style.opacity = '0.62';
      const num = (st === 'claimed') ? '✓' : (i + 1);
      card.innerHTML = '<div class="qhead"><div class="qic">' + s.icon + '</div>' +
        '<div class="qinfo"><h4>' + num + '. ' + jtS.title + ' <span class="qtag contract">'+tr('j.tag')+'</span></h4>' +
        '<p>' + jtS.desc + ' — <b>' + jtS.need + '</b></p></div></div>' +
        '<div class="qreward"><span class="rw">' + coinSVG + ' ' + s.reward.coins + '</span>' +
        '<span class="rw" style="color:var(--accent)">✦ ' + s.reward.xp + ' XP</span></div>';
      if (st === 'done'){
        const btn = document.createElement('button');
        btn.className = 'claimbtn'; btn.textContent = tr('j.done');
        btn.addEventListener('click', ()=> claimJourney(i));
        card.appendChild(btn);
      } else if (st === 'claimed'){
        const btn = document.createElement('button');
        btn.className = 'claimbtn'; btn.disabled = true; btn.textContent = '✓ '+tr('j.claimed');
        card.appendChild(btn);
      } else if (st === 'locked'){
        const p = document.createElement('p');
        p.style.cssText = 'font-size:11.5px;color:var(--ink2);margin-top:6px;text-align:center';
        p.textContent = '🔒 '+tr('j.locked');
        card.appendChild(p);
      } else {
        const p = document.createElement('p');
        p.style.cssText = 'font-size:11.5px;color:var(--accent);margin-top:6px;text-align:center;font-weight:700';
        p.textContent = '● '+tr('j.active');
        card.appendChild(p);
      }
      b.appendChild(card);
    });
    if (J.done){
      const d = document.createElement('div');
      d.className = 'rankcard';
      d.innerHTML = '<div class="ricon">🌟</div><div class="rname">'+tr('end.title')+'</div><div class="rsub">'+tr('j.legend')+'</div>';
      b.appendChild(d);
    }
  }

  /* integra aba Jornada sem tocar no 08-ui.js: envolve renderJournal + badge */
  const _renderJournal = renderJournal;
  renderJournal = function(){
    // garante que botões dinâmicos continuem funcionando
    document.querySelectorAll('#journalTabs button').forEach(x=>{
      if (!x.dataset.bound){
        x.dataset.bound = '1';
        x.addEventListener('click', ()=>{
          journalTab = x.dataset.tab;
          document.querySelectorAll('#journalTabs button').forEach(y=>y.classList.toggle('on', y===x));
          renderJournal();
        });
      }
    });
    if (typeof journalTab !== 'undefined' && journalTab === 'journey'){
      const b = $('journalBody'); b.innerHTML = '';
      renderJourneyTab(b);
      updateJournalBadge();
      return;
    }
    return _renderJournal();
  };
  const _countClaimable = countClaimable;
  countClaimable = function(){ return _countClaimable() + journeyClaimable(); };

  /* ---------- hooks de progresso (envolvem funções originais) ---------- */
  let lastReadyNotified='';
  // v2.5: verifica o passo atual periodicamente (passos que dependem de compra/nível/troféu/contrato)
  // v2.7: silencioso — sem toast/som; o resgate aparece só no badge do Diário (menos cards pulando na tela)
  function checkJourneyReady(){
    try{
      if(J.done||J.step>=STEPS.length)return;
      const s=STEPS[J.step];
      if(!s||J.claimed.includes(s.id))return;
      if(s.check()){
        if(lastReadyNotified===s.id)return;
        lastReadyNotified=s.id;
        updateJournalBadge();
      }
    }catch(e){}
  }
  function bump(flag, n){
    JF[flag] = (JF[flag] || 0) + (n || 1);
    save();
    // silencioso: só atualiza o badge; o jogador resgata abrindo o Diário
    try { updateJournalBadge(); } catch(e){}
  }
  if (typeof doCast === 'function'){
    const _doCast = doCast;
    doCast = function(){ const r = _doCast.apply(this, arguments); bump('casts'); coachAdvance(); return r; };
  }
  if (typeof hookFish === 'function'){
    const _hookFish = hookFish;
    hookFish = function(f){ const r = _hookFish.apply(this, arguments); bump('hooks'); coachAdvance(); try{if(AU&&AU.musicKick)AU.musicKick()}catch(e){} return r; };
  }
  if (typeof setLocation === 'function'){
    const _setLocation = setLocation;
    setLocation = function(id){
      const r = _setLocation.apply(this, arguments);
      JF['visited_'+id] = true;
      if (id === 'rio') JF.visitedRio = true;
      if (id === 'mar') JF.visitedMar = true;
      save(); bump('travel', 0);
      return r;
    };
  }
  // marca locais já visitados em saves antigos
  if (currentLoc === 'rio') JF.visitedRio = true;
  if (currentLoc === 'mar') JF.visitedMar = true;
  if (currentLoc) JF['visited_'+currentLoc] = true;

  /* showCard: flags de captura + bônus hora dourada + juice lendário */
  if (typeof showCard === 'function'){
    const _showCard = showCard;
    showCard = function(){
      const r = _showCard.apply(this, arguments);
      try{
        const s = L ? L.sp : null;
        let golden = false;
        try { golden = (typeof isGolden === 'function' && isGolden(dayT)); } catch(e){}
        if (golden && s && s.rar > 0){ JF.goldenCatch = true; }
        if (s && s.rar >= 4) legendaryJuice(s);
        // bônus 2x XP na Hora Dourada (profissional: evento com identidade)
        if (golden && s && s.rar > 0){
          const bonus = 5 + s.rar * 4;
          addXP(bonus);
          showToast('🌅 '+tr('msg.goldxp') + bonus + tr('msg.xpbonus'));
        }
        // envolve o botão Guardar para contar a captura na jornada/tutorial (sempre: 09 redefine onclick)
        const keep = $('btnKeep');
        if (keep){
          const _oc = keep.onclick;
          if (_oc && !_oc._jb){
            const wrapped = function(){
              if (_oc) _oc.apply(this, arguments);
              bump('kept');
              finishTutorialCatch();
            };
            wrapped._jb = true;
            keep.onclick = wrapped;
          }
        }
      }catch(e){}
      // checa conclusão de passo pós-captura
      try { bump('tick', 0); } catch(e){}
      return r;
    };
  }

  /* ---------- juice lendário: flash + câmera lenta + chuva de partículas ---------- */
  let slowmoTO = null;
  function legendaryJuice(s){
    try{
      shakeT = 0.5;
      vibrate(250);
      const fl = $('flashGold');
      if (fl){ fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); }
      // câmera lenta por 1.1s (escala o dt do loop)
      window.__timeScale = 0.3;
      if (slowmoTO) clearTimeout(slowmoTO);
      slowmoTO = setTimeout(()=>{ window.__timeScale = 1; }, 1100);
      // chuva de faíscas usando o sistema de partículas original
      for (let i = 0; i < 46; i++){
        parts.push({ t:'drop', x: rand(0, W), y: rand(-40, -4), vx: rand(-40,40), vy: rand(60,220), a: 1 });
      }
      showMsg(s.rar >= 5 ? tr('msg.legendary') : tr('msg.rare'), s.rar >= 5 ? 'gold' : 'purple');
      AU.levelUp();
    }catch(e){}
  }
  // aplica a escala de tempo na cadeia do update (11-itch já envolve uma vez; encadeia de novo)
  if (typeof update === 'function'){
    const _u = update;
    update = function(dt){
      const sc = window.__timeScale || 1;
      if (window.__paused) return;
      return _u(sc >= 1 ? dt : dt * sc);
    };
  }

  /* ---------- tutorial FTUE: ensina jogando nos 3 primeiros peixes ---------- */
  function buildCoach(){
    if ($('coach')) return;
    const d = document.createElement('div');
    d.id = 'coach';
    d.innerHTML = '<div id="coachTxt"></div><div id="coachDots"></div>';
    document.body.appendChild(d);
    // overlay de final da jornada
    if (!$('endingOverlay')){
      const ov = document.createElement('div');
      ov.id = 'endingOverlay';
      ov.innerHTML = '<div class="pcard"><h2>🌟 '+tr('end.title')+'</h2>' +
        '<p>'+tr('end.sub')+'</p>' +
        '<p id="endingStats" style="font-weight:700"></p>' +
        '<button class="bigbtn" id="btnEndingOk">'+tr('end.btn')+'</button></div>';
      document.body.appendChild(ov);
      ov.addEventListener('click', (e)=>{ if (e.target === ov) ov.classList.remove('on'); });
      document.getElementById('btnEndingOk').addEventListener('click', ()=> ov.classList.remove('on'));
    }
    if (!$('flashGold')){
      const f = document.createElement('div');
      f.id = 'flashGold';
      document.body.appendChild(f);
    }
  }
  function coachStep(){
    if (SV.tutorial.done || SV.tot >= 3) return -1;
    if (typeof state === 'undefined') return -1;
    if (state === 'idle') return 0;
    if (state === 'charging' || state === 'casting') return 0;
    if (state === 'waiting'){
      if (interest && interest.state === 'biting') return 2;
      return 1;
    }
    if (state === 'hooked') return 3;
    return -1;
  }
  function coachAdvance(){ paintCoach(); }
  function paintCoach(){
    const el = $('coach');
    if (!el) return;
    const s = coachStep();
    if (s < 0){ el.classList.remove('on'); return; }
    el.classList.add('on');
    $('coachTxt').innerHTML = tr('coach.'+s);
    let dots = '';
    for (let i = 0; i < 4; i++) dots += '<i class="' + (i <= s ? 'on' : '') + '"></i>';
    $('coachDots').innerHTML = dots;
  }
  function finishTutorialCatch(){
    if (!SV.tutorial.done && SV.tot >= 3){ SV.tutorial.done = true; save(); }
    paintCoach();
  }
  buildCoach();
  setInterval(paintCoach, 500);
  setInterval(checkJourneyReady, 1500); // v2.5: passos que não dependem de captura (nível, compra, troféu, temporada)

  /* ---------- streak diário: bônus por voltar todo dia ---------- */
  function dayDiff(a, b){
    const pa = a.split('-').map(Number), pb = b.split('-').map(Number);
    const da = new Date(pa[0], pa[1]-1, pa[2]), db = new Date(pb[0], pb[1]-1, pb[2]);
    return Math.round((db - da) / 86400000);
  }
  function checkStreak(){
    try{
      const today = todayKey();
      if (SV.streak.last === today) return;
      const d = SV.streak.last ? dayDiff(SV.streak.last, today) : 99;
      SV.streak.count = (d === 1) ? (SV.streak.count + 1) : 1;
      SV.streak.last = today;
      const bonus = Math.min(150, 15 * SV.streak.count);
      const n = SV.streak.count;
      SV.coins += bonus; setCoins(); save();
      setTimeout(()=>{
        // se o save foi zerado nesse meio tempo, não mostra toast fantasma
        if (!SV.streak || SV.streak.last !== today) return;
        showToast('🔥 '+tr('msg.day') + n + tr('msg.streak') + bonus + ' '+tr('unit.coins'));
        if (n >= 7) awardAch('quest10');
      }, 2500);
      save();
    }catch(e){}
  }
  checkStreak();

  /* expõe para debug / itch */
  window.Journey = { STEPS, claimJourney, checkStreak, paintCoach, claimCount: journeyClaimable, alignJourneyStep, checkJourneyReady };
})();
