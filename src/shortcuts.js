/* ============================================================
   AXIOM | shortcuts.js — keyboard global + Esc
   ============================================================ */
import {$,toggleFS,showKeys} from './core.js';
import {S} from './state.js';
import {playPause,resetRun,stepFrame,updateHUD} from './engine.js';

document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  document.querySelectorAll('.ovl').forEach(o=>o.classList.remove('show'));
  $('pDrawer').classList.remove('open');return}
 const typing=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
 if(e.key==='?'&&!typing){showKeys();return}
 if(typing||!$('lab').classList.contains('on'))return;
 if(e.code==='Space'){e.preventDefault();playPause()}
 else if(e.key.toLowerCase()==='r')resetRun();
 else if(e.key==='.')stepFrame();
 else if(e.key.toLowerCase()==='f')toggleFS();
 else if(e.key==='ArrowLeft'&&S.data.length){S.frame=Math.max(S.frame-6,0);$('scrub').value=S.frame;
  updateHUD()}
 else if(e.key==='ArrowRight'&&S.data.length){S.frame=Math.min(S.frame+6,S.data.length-1);$('scrub').value=S.frame;
  updateHUD()}});
