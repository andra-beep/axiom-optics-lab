/* ============================================================
   AXIOM | shortcuts.js — pintasan keyboard (beranda + lab) & Esc
   Daftar yang tampil ke pengguna ada di overlay #ovlHelp (index.html).
   ============================================================ */
import {$,store,toast,toggleFS,showKeys,toggleSnd} from './core.js';
import {S} from './state.js';
import {EXPS,EXPIDS,LASERS} from './config.js';
import {t} from './i18n.js';
import {resetRun,stepFrame,playPause} from './engine.js';
import {setExp,applyLaser,renderLaserList} from './uilab.js';
import {openPanel,closePanel} from './panels.js';
import {toggleRec,snapShot} from './recorder.js';
import {showModHelp} from './help.js';
import {tutupNyata} from './nyata.js';
import {moveMod,jumpMod,enterActiveMod,goHome} from './home.js';

const on=id=>$(id)?.classList.contains('on');

// Esc menutup satu lapisan teratas: dialog → popover → preview besar → panel kanan → panel parameter → preview
function closeTop(){
 const ovl=document.querySelector('.ovl.show');if(ovl){ovl.classList.remove('show');return}
 const pop=document.querySelector('.pop.show');if(pop){pop.classList.remove('show');return}
 if($('nyata').classList.contains('big')){$('nyata').classList.remove('big');return}
 if($('panel')?.classList.contains('open')){closePanel();return}
 if($('pDrawer')?.classList.contains('open')){window.closeLeftDrawer?.();return}
 tutupNyata();
}

// panel kanan: tombol yang sama membuka tab itu, atau menutupnya bila tab itu sedang terbuka
function panelKey(tab){
 const open=$('panel').classList.contains('open')&&document.querySelector(`#pHead .tab[data-t="${tab}"]`)?.classList.contains('on');
 open?closePanel():openPanel(tab);
}

function stepExp(d){
 const ids=EXPIDS.filter(id=>(EXPS[id].mod||0)===S.mod);
 if(ids.length<2)return;
 setExp(ids[(ids.indexOf(S.exp)+d+ids.length)%ids.length],true);
 toast(t('Eksperimen: {e}',{e:EXPS[S.exp].name}));
}

function stepLaser(d){
 const i=LASERS.findIndex(l=>l.id===S.laser),l=LASERS[(i+d+LASERS.length)%LASERS.length];
 S.laser=l.id;store.set('laser',S.laser);applyLaser();renderLaserList();
 toast(t('Laser: {l}',{l:l.label}));
}

const GLOBAL={'?':showKeys,f:toggleFS,l:()=>window.toggleLang(),m:toggleSnd};
const HOME={e:()=>{location.hash='#/'},a:()=>{location.hash='#/ai'},g:()=>{location.hash='#/panduan'},t:()=>{location.hash='#/tentang'}};
const HOME_EXP={arrowleft:()=>moveMod(-1),arrowright:()=>moveMod(1),enter:enterActiveMod};
const LAB={'?':showModHelp,' ':playPause,r:()=>resetRun(),'.':stepFrame,
 arrowleft:()=>stepExp(-1),arrowright:()=>stepExp(1),arrowup:()=>stepLaser(-1),arrowdown:()=>stepLaser(1),
 p:()=>window.toggleLeftDrawer(),g:()=>panelKey('grafik'),k:()=>panelKey('kalkulator'),
 i:()=>panelKey('ai'),d:()=>panelKey('riwayat'),v:toggleRec,c:snapShot,h:goHome,backspace:goHome};

document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeTop();return}
 // jangan ganggu kombinasi browser (Ctrl+R, Ctrl+F, …), ketikan, atau tombol saat dialog terbuka
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat&&e.key!=='.')return;
 if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;
 const k=e.key.length===1?e.key.toLowerCase():e.key.toLowerCase();
 if(document.querySelector('.ovl.show')&&k!=='?')return;
 // Enter pada tombol/tautan yang sedang fokus = klik bawaan browser
 if(k==='enter'&&/^(BUTTON|A)$/.test(e.target.tagName))return;
 let fn=on('lab')?LAB[k]||GLOBAL[k]:GLOBAL[k];
 if(!fn&&on('home')){
  fn=HOME[k];
  if(!fn&&$('home').dataset.page==='exp')fn=HOME_EXP[k]||(/^[1-9]$/.test(k)?()=>jumpMod(+k-1):null);
 }
 if(fn){e.preventDefault();fn()}
});
