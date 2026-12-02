/* ============================================================
   AXIOM | main.js — bootstrap: impor berurutan + jembatan onclick
   ============================================================ */
import './styles.css';

import {$,store,sndOn,toast,showOvl,hideOvl,toggleFS,showKeys,toggleSnd} from './core.js';
import {S} from './state.js';
import {LASERS} from './config.js';
import {icon,hydrateIcons} from './icons.js';
import {buildCarousel,applyCar,restartAuto,modEnter,enterActiveMod,enterLab,goHome,toggleDrawer,chooseMode,askMode,route,moveMod} from './home.js';
import {resetRun,playPause,stepFrame,updateHUD,loop,closeConsole} from './engine.js';
import {togglePop,toggleDrawerLab,renderExpList,renderLaserList,applyLaser,renderParams,renderOverlays,renderPresets,renderLKPD,setExp,showTutor,resetParams} from './uilab.js';
import {startChallenge,checkChallenge} from './challenge.js';
import {openPanel,closePanel,renderCalc,renderAIHead,renderDataTable,expGraph,expData,clrData,doCalc,expHist,clrHist,aiSend} from './panels.js';
import {toggleRec} from './recorder.js';
import './shortcuts.js';

/* ---------- INIT ---------- */
hydrateIcons();
const savedL=store.get('laser',null);if(LASERS.some(x=>x.id===savedL))S.laser=savedL;
applyLaser();
renderExpList();renderLaserList();renderParams();renderOverlays();renderPresets();renderLKPD();
renderCalc();renderAIHead();renderDataTable();
if(!sndOn)$('btnSnd').innerHTML=icon('volumeOff',17);
updateHUD();requestAnimationFrame(loop);
buildCarousel();setTimeout(applyCar,80);restartAuto();
route();

/* ---------- JEMBATAN onclick HTML ---------- */
Object.assign(window,{
 toggleDrawer,enterLab,enterActiveMod,askMode,chooseMode,toggleFS,goHome,toggleDrawerLab,togglePop,
 openPanel,closePanel,resetRun,playPause,stepFrame,
 showKeys,toggleRec,toggleSnd,showTutor,hideOvl,showOvl,
 startChallenge,checkChallenge,closeConsole,
 expGraph,expData,clrData,doCalc,expHist,clrHist,aiSend,
 modEnter,moveMod,setExp,resetParams,toast});