/* ============================================================
   AXIOM | challenge.js — mode tantangan (tebak posisi benda)
   ============================================================ */
import {$,fmt,clamp,sfx,showOvl,toast} from './core.js';
import {S} from './state.js';
import {icon} from './icons.js';
import {t} from './i18n.js';
import {curvedCalc,lensCalc} from './physics.js';
import {resetRun,updateHUD} from './engine.js';
import {renderParams} from './uilab.js';

export function startChallenge(){
 const isMirror=S.exp==='CEKUNG'||S.exp==='CEMBUNG';
 const isLens=S.exp==='LENSA_CEMBUNG'||S.exp==='LENSA_CEKUNG';
 if(!isMirror&&!isLens){toast('Mode tantangan tersedia untuk cermin lengkung & lensa');return}

 if(isLens){
  const concave=S.exp==='LENSA_CEKUNG';
  const f=+(2+Math.floor(Math.random()*13)*0.5).toFixed(1);
  let s_t;
  const zone=Math.random();
  if(concave){
   s_t=+(1.5+Math.floor(Math.random()*34)*0.5).toFixed(1);
  }else if(zone<.35){
   const steps=Math.max(1,Math.round((f-1)/0.5));
   s_t=+(1+Math.floor(Math.random()*steps)*0.5).toFixed(1);
  }else if(zone<.7){
   const steps=Math.max(1,Math.round((f-1)/0.5));
   s_t=+(f+0.5+Math.floor(Math.random()*steps)*0.5).toFixed(1);
  }else{
   const maxS=Math.min(24,3.2*f);
   const steps=Math.max(1,Math.round((maxS-(2*f+0.5))/0.5));
   s_t=+(2*f+0.5+Math.floor(Math.random()*steps)*0.5).toFixed(1);
  }
  s_t=clamp(s_t,1,26);
  S.p[S.exp].f=f;
  let decoy=+(Math.round((s_t>7?(s_t/2.4):(s_t*2.4+1.5))*2)/2).toFixed(1);
  if(Math.abs(decoy-s_t)<1.5)decoy=+(s_t>12?s_t-3:s_t+3).toFixed(1);
  S.p[S.exp].s=clamp(decoy,1,26);
  S.tan={isLens:true,concave,f,s_t};
  resetRun(true);renderParams();updateHUD();
  const c0=lensCalc({f,s:s_t,h:1},concave);
  $('tanDesc').innerHTML=t('Lensa <b>{k}</b> dengan f = <b>{f} m</b>.<br>Sifat bayangan yang diminta:<br>• {r}<br>• {o}<br>• Perbesaran |M| ≈ <b>{m}×</b>',{k:t(concave?'CEKUNG':'CEMBUNG'),f:(concave?'−':'')+fmt(f,1),r:t(c0.real?'NYATA (di kanan / belakang lensa)':'MAYA (di kiri / depan lensa)'),o:t(c0.tegak?'TEGAK':'TERBALIK'),m:fmt(Math.abs(c0.M),2)});
  $('tanRes').style.display='none';$('tanHint').style.display='none';
  showOvl('ovlTan');
  return;
 }

 const convex=S.exp==='CEMBUNG';
 const R=Math.round((2+Math.random()*8)*2)/2; // kelipatan 0,5 = step slider R
 const f=R/2;
 let s_t;
 const zone=Math.random();
 if(convex)s_t=+(1+Math.random()*15).toFixed(1);
 else if(zone<.4)s_t=+(f*(0.3+Math.random()*.55)).toFixed(1);
 else if(zone<.7)s_t=+(f*1.2+Math.random()*f*.6).toFixed(1);
 else s_t=+(f*2.3+Math.random()*f*3).toFixed(1);
 s_t=Math.min(s_t,30);
 S.p[S.exp].R=R;
 let decoy=+(s_t>6?(s_t/2.6):(s_t*2.8+1)).toFixed(1);
 if(Math.abs(decoy-s_t)<.5)decoy=+(decoy+1.4).toFixed(1);
 S.p[S.exp].s=clamp(decoy,.5,30);
 S.tan={isLens:false,convex,R,s_t};
 resetRun(true);renderParams();updateHUD();
 const c0=curvedCalc({R,s:s_t,h:1},convex);
 $('tanDesc').innerHTML=t('Cermin <b>{k}</b> dengan R = <b>{R} m</b> (f = {f} m).<br>Sifat bayangan yang diminta:<br>• {r}<br>• {o}<br>• Perbesaran |M| ≈ <b>{m}×</b>',{k:t(convex?'CEMBUNG':'CEKUNG'),R:fmt(R,1),f:fmt(f,2),r:t(c0.real?'NYATA (di depan cermin)':'MAYA (di belakang cermin)'),o:t(c0.tegak?'TEGAK':'TERBALIK'),m:fmt(Math.abs(c0.M),2)});
 $('tanRes').style.display='none';$('tanHint').style.display='none';
 showOvl('ovlTan');
}

export function checkChallenge(){
 if(!S.tan)return;
 const d=Math.abs(S.p[S.exp].s-S.tan.s_t);

 if(S.tan.isLens){
  const c0=lensCalc({f:S.tan.f,s:S.tan.s_t,h:1},S.tan.concave);
  const cMe=lensCalc({f:S.tan.f,s:S.p[S.exp].s,h:1},S.tan.concave);
  $('tanRes').style.display='inline-flex';$('tanHint').style.display='block';
  if(d<=.3){
   $('tanRes').style.color='var(--ok)';
   $('tanRes').innerHTML=icon('check',16)+' '+t('TEPAT! s = {s} m',{s:fmt(S.tan.s_t,1)});
   $('tanHint').textContent=t('Perbesaran di posisi itu M = {m}. Sinar-sinar bias di meja kini persis membentuk bayangan tersebut.',{m:fmt(c0.M,3)});
   sfx.good();
  }else{
   $('tanRes').style.color='var(--bad)';
   $('tanRes').innerHTML=icon('close',16)+' '+t('Belum tepat — jawabanmu s = {s} m (selisih {d} m)',{s:fmt(S.p[S.exp].s,1),d:fmt(d,2)});
   if(cMe.inf){
    $('tanHint').textContent='benda berada tepat di titik fokus F₁ (bayangan di tak hingga) — geser menjauhi F₁';
   }else{
    const big=Math.abs(cMe.M)>Math.abs(c0.M);
    const hintCore=Math.abs(Math.abs(cMe.M)-Math.abs(c0.M))<.08
     ?'ukuran bayanganmu hampir tepat — periksa lagi posisi nyata (kanan) atau maya (kiri)-nya!'
     :(big?'bayanganmu terlalu BESAR':'bayanganmu terlalu KECIL');
    $('tanHint').textContent=t(hintCore)+' — '+t(S.tan.concave
     ?'lensa cekung: makin dekat lensa → bayangan makin besar'
     :big?'lensa cembung: geser benda menjauhi titik fokus F₁':'lensa cembung: geser benda mendekati titik fokus F₁');
   }
   sfx.param();
  }
  return;
 }

 const c0=curvedCalc({R:S.tan.R,s:S.tan.s_t,h:1},S.tan.convex);
 const cMe=curvedCalc({R:S.tan.R,s:S.p[S.exp].s,h:1},S.tan.convex);
 $('tanRes').style.display='inline-flex';$('tanHint').style.display='block';
 if(d<=.3){
  $('tanRes').style.color='var(--ok)';
  $('tanRes').innerHTML=icon('check',16)+' '+t('TEPAT! s = {s} m',{s:fmt(S.tan.s_t,1)});
  $('tanHint').textContent=t('Perbesaran di posisi itu M = {m}. Sinar-sinar istimewa di meja kini persis membentuk bayangan tersebut.',{m:fmt(c0.M,3)});
  sfx.good();
 }else{
  $('tanRes').style.color='var(--bad)';
  $('tanRes').innerHTML=icon('close',16)+' '+t('Belum tepat — jawabanmu s = {s} m (selisih {d} m)',{s:fmt(S.p[S.exp].s,1),d:fmt(d,2)});
  if(cMe.inf){
   $('tanHint').textContent='benda berada tepat di titik fokus F (bayangan di tak hingga) — geser menjauhi F';
  }else{
   const big=Math.abs(cMe.M)>Math.abs(c0.M);
   const hintCore=Math.abs(Math.abs(cMe.M)-Math.abs(c0.M))<.08
    ?'ukuran bayanganmu hampir tepat — periksa lagi nyata/maya-nya!'
    :(big?'bayanganmu terlalu BESAR':'bayanganmu terlalu KECIL');
   $('tanHint').textContent=t(hintCore)+' — '+t(S.tan.convex
    ?'cermin cembung: makin dekat cermin → bayangan makin besar'
    :big?'cermin cekung: geser benda menjauhi titik fokus F':'cermin cekung: geser benda mendekati titik fokus F');
  }
  sfx.param();
 }
}