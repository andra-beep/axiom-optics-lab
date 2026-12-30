/* ============================================================
   AXIOM | core.js — utilitas inti, penyimpanan, audio
   ============================================================ */
import {icon} from './icons.js';

export const $=id=>document.getElementById(id);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const DEG=Math.PI/180,RAD=180/Math.PI,C=299792458;
export const FDT=1/60,DUR=2.2;

/* penyimpanan anti-gagal (localStorage + fallback memori) */
const MEM={};
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return (k in MEM)?MEM[k]:null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){MEM[k]=v}}
export const store={get(k,d){const v=lsGet(k);if(v===null)return d;try{return JSON.parse(v)}catch(e){return d}},
             set(k,v){lsSet(k,JSON.stringify(v))}};

export const fix=(n,d=2)=>(+n).toFixed(d); // untuk angka yang dihitung lagi
const KOMA=store.get('lang','id')==='id';
export const fmt=(n,d=2)=>KOMA?fix(n,d).replace('.',','):fix(n,d); // untuk ditampilkan
export const tirTeks=v=>v==='TIR'?(KOMA?'pantul total':'total reflection'):v; // 'TIR' = penanda di data; ini tulisannya di tabel dan CSV

// Pemilik proyek tidak mau tanda pisah panjang di teks mana pun, termasuk jawaban AI.
export const noDash=s=>s.replace(/(^|\|)([ \t]*)—/gm,'$1$2-').replace(/[ \t]*—[ \t]*/g,', ');

export function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');
 clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2400)}
// dialog: fokus masuk ke jendela, isi di belakangnya nonaktif, lalu fokus kembali ke tombol asal
let asal=null;
const latar=on=>['home','lab','pDrawer','panel'].forEach(k=>$(k).inert=on);
export function showOvl(id){const o=$(id),w=o.querySelector('[role=dialog]');
 if(!document.querySelector('.ovl.show'))asal=document.activeElement;
 o.classList.add('show');latar(true);w.tabIndex=-1;w.focus()}
export function hideOvl(id){$(id).classList.remove('show');
 if(document.querySelector('.ovl.show'))return;
 latar(false);asal?.focus?.({preventScroll:true});asal=null}
export function showKeys(){showOvl('ovlHelp')}
export function toggleFS(){const el=document.documentElement;
 try{if(document.fullscreenElement){const p=document.exitFullscreen();if(p&&p.catch)p.catch(()=>{})}
 else{const p=el.requestFullscreen();if(p&&p.catch)p.catch(()=>toast('Fullscreen diblokir browser'))}}
 catch(e){toast('Fullscreen tidak tersedia')}}

/* audio sintetis — AudioContext lazy + auto-resume */
let AC=null;
export let sndOn=store.get('snd',true);
function beep(f,d=.12,type='sine',v=.13,delay=0){
 if(!sndOn)return;
 try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  if(AC.state==='suspended')AC.resume();
  const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);
  g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
export const sfx={click:()=>beep(720,.06,'triangle',.07),
 start:()=>{beep(440,.1,'sine',.11);beep(660,.13,'sine',.11,.09)},
 finish:()=>{beep(523,.13,'sine',.12);beep(659,.13,'sine',.12,.11);beep(784,.2,'sine',.12,.22)},
 hit:()=>{beep(880,.1,'sine',.13);beep(1175,.16,'sine',.13,.09)},
 good:()=>{beep(659,.12,'sine',.13);beep(988,.2,'sine',.13,.1)},
 param:()=>beep(960,.04,'square',.035)};
export function syncSndBtns(){
 $('btnSnd').innerHTML=icon(sndOn?'volumeOn':'volumeOff',17);
 $('hpSnd').innerHTML=icon(sndOn?'volumeOn':'volumeOff',16);$('hpSnd').setAttribute('aria-pressed',sndOn)}
export function toggleSnd(){sndOn=!sndOn;store.set('snd',sndOn);syncSndBtns();
 dispatchEvent(new Event('axiom:sound'));if(sndOn)sfx.click()}