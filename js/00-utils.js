'use strict';
/* Maré Mansa — js/00-utils.js (extraído de pesca.html, sem alterações de lógica) */

const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function hex2(c){const n=parseInt(c.slice(1),16);return[n>>16&255,n>>8&255,n&255]}
function mixc(a,b,t){return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
function css(c,a=1){return`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`}
function qbez(a,c,b,t){const u=1-t;return{x:u*u*a.x+2*u*t*c.x+t*t*b.x,y:u*u*a.y+2*u*t*c.y+t*t*b.y}}
function weightedPick(items,ws){let s=0;for(const w of ws)s+=w;let r=Math.random()*s;for(let i=0;i<items.length;i++){r-=ws[i];if(r<=0)return items[i]}return items[items.length-1]}
const fmt=n=>n.toFixed(2).replace('.',',');
function vibrate(ms){try{if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
/* Idioma do navegador para save novo: pt-* -> 'pt', senão 'en'.
   Só vira padrão — preferência já salva no save nunca é sobrescrita. */
function detectLang(){
  try{
    const ls=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language];
    for(let i=0;i<ls.length;i++){const l=ls[i];if(l&&/^pt(-|$)/i.test(l))return 'pt'}
  }catch(e){}
  return 'en';
}
const $=id=>document.getElementById(id);
