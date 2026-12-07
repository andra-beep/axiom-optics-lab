/* ============================================================
   AXIOM | main.js — bootstrap: impor berurutan + jembatan onclick
   ============================================================ */
import './styles.css';
import {LANG,LANGS,t,setLang} from './i18n.js'; // pertama: pemasang terjemahan otomatis

import {$,store,sndOn,toast,showOvl,hideOvl,toggleFS,showKeys,toggleSnd} from './core.js';
import {S} from './state.js';
import {LASERS} from './config.js';
import {icon,hydrateIcons} from './icons.js';
import {buildCarousel,applyCar,modEnter,enterActiveMod,enterLab,goHome,chooseMode,askMode,route,moveMod} from './home.js';
import {resetRun,playPause,stepFrame,updateHUD,loop,closeConsole} from './engine.js';
import {togglePop,toggleDrawerLab,renderExpList,renderLaserList,applyLaser,renderParams,renderOverlays,renderPresets,renderLKPD,setExp,showTutor,resetParams} from './uilab.js';
import {startChallenge,checkChallenge} from './challenge.js';
import {openPanel,closePanel,renderCalc,renderAIHead,renderDataTable,expGraph,expData,clrData,doCalc,expHist,clrHist} from './panels.js';
import {mountChat} from './ai.js';
import {toggleRec} from './recorder.js';
import './shortcuts.js';

/* ---------- INIT ---------- */
hydrateIcons();
const savedL=store.get('laser',null);if(LASERS.some(x=>x.id===savedL))S.laser=savedL;
applyLaser();
renderExpList();renderLaserList();renderParams();renderOverlays();renderPresets();renderLKPD();
renderCalc();renderAIHead();renderDataTable();
mountChat($('homeChat'),{
 placeholder:'Tanya apa saja…',
 chips:['Jelaskan hukum Snellius','Bedanya difraksi dan interferensi?','Buatkan 5 soal latihan optik','Bantu kerjakan soal fisika'],
 fallback:()=>t('AXIOM AI sedang tidak bisa dihubungi. Periksa koneksi internet, lalu coba lagi.')});
document.querySelectorAll('.lang-code').forEach(e=>e.textContent=LANG.toUpperCase());
$('langList').innerHTML=LANGS.map(([k,name])=>`<button class="${k===LANG?'pri':'gho'} mode-choice" data-l="${k}"><span class="mc-title">${name}</span></button>`).join('');
$('langList').onclick=e=>{const b=e.target.closest('button');if(b)setLang(b.dataset.l)};
if(!sndOn)$('btnSnd').innerHTML=icon('volumeOff',17);
updateHUD();requestAnimationFrame(loop);
buildCarousel();setTimeout(applyCar,80);
route();

/* ---------- JEMBATAN onclick HTML ---------- */
Object.assign(window,{
 enterLab,enterActiveMod,askMode,chooseMode,toggleFS,goHome,toggleDrawerLab,togglePop,
 openPanel,closePanel,resetRun,playPause,stepFrame,
 showKeys,toggleRec,toggleSnd,showTutor,hideOvl,showOvl,
 startChallenge,checkChallenge,closeConsole,
 expGraph,expData,clrData,doCalc,expHist,clrHist,
 modEnter,moveMod,setExp,resetParams,toast});