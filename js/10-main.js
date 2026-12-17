'use strict';
/* Maré Mansa — js/10-main.js (extraído de pesca.html, sem alterações de lógica) */
/* ============ BOOT ============ */
resize();setCoins();setTot();updateXPUI();updateWeatherChip();updateBaitUI();updatePerkPanel();
try{if(typeof initI18n==='function')initI18n()}catch(e){}
checkUnlockRods();
refreshDailyQuestsIfNeeded();
refreshWeeklyQuestsIfNeeded();
try{if(typeof refreshMonthlyQuestsIfNeeded==='function')refreshMonthlyQuestsIfNeeded()}catch(e){}
refreshContractsIfNeeded();
checkSeasonReset();
updateJournalBadge();
updateBucketUI();
try{updateSessionStats();updateSeasonCountdown()}catch(e){}
const initLoc=getLoc();$('locChip').textContent=initLoc.icon+' '+locName(initLoc);updateVehChip();
document.body.classList.add('splashing');
requestAnimationFrame(loop);
setInterval(()=>{refreshDailyQuestsIfNeeded();refreshWeeklyQuestsIfNeeded();try{if(typeof refreshMonthlyQuestsIfNeeded==='function')refreshMonthlyQuestsIfNeeded()}catch(e){}save()},60000);
