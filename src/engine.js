/* ============================================================
   AXIOM | engine.js — state operasional, loop 60fps, HUD, analisis
   ============================================================ */
import {$,fmt,fix,clamp,FDT,DUR,DEG,store,sfx,toast} from './core.js';
import {EXPS,LKPD} from './config.js';
import {S,P,noisy,hideF,hidden,hideTc} from './state.js';
import {datarFull} from './physics.js';
import {hasElkpd} from './elkpd.js';
import {updateNyata} from './nyata.js';
import {updateAnalisis,bukaAnalisis} from './analisis.js';
import {icon} from './icons.js';
import {t} from './i18n.js';
import {curvedCalc,physDatar,snellCalc,prismCalc,lensCalc,singleSlitCalc,gratingCalc,spectroCalc,youngCalc,thinFilmCalc,newtonCalc,lupCalc,LUP_STATE,microCalc,teleCalc,TELE_JENIS,obscuraCalc,OBS_KET} from './physics.js';
import {drawScene,trailPts,burst} from './scene.js';
import {addHist,drawCharts,renderDataTable,renderHist,renderAIHead} from './panels.js';

export function playPause(){
 if(S.finished){startRun();return}
 S.running&&!S.paused?pauseRun():startRun();sfx.click()}
export function startRun(){
 if(S.running&&!S.paused)return;
 if(S.running&&S.paused){S.paused=false;$('btnPlay').innerHTML=icon('pause',18);return}
 resetRun(true);S.running=true;acc=0;
 $('btnPlay').innerHTML=icon('pause',18);$('scrub').disabled=false;sfx.start()}
export function pauseRun(){S.paused=true;$('btnPlay').innerHTML=icon('play',18)}
export function resetRun(silent){
 S.running=false;S.paused=false;S.finished=false;S.frame=0;trailPts.length=0;burst.length=0;
 S.data=[];$('scrub').value=0;$('scrub').max=0;$('scrub').disabled=true;
 $('btnPlay').innerHTML=icon('play',18);$('tTot').textContent=EXPS[S.exp].photon?'0.0':'100';
 renderAIHead();updateHUD()}

export function finishRun(){
 S.running=false;S.finished=true;$('btnPlay').innerHTML=icon('replay',18);
 let row=null;
 const p=P(),R=S.rows[S.exp];if(R.length>=300)R.shift(); // cukup longgar agar langkah E-LKPD yang sudah selesai tidak terbuang
 const nextN=(R.length?R[R.length-1].n:0)+1; // nomor tetap urut walau baris lama dibuang
 sfx.finish();
 if(S.exp==='DATAR'){
  row={n:nextN,s:p.s,sp:p.s,h:p.h,hp:p.h,sifat:t('maya, tegak, sama besar')};
  if(S.o.viewer)Object.assign(row,{v:true,D:p.D,utuh:datarFull(p)});
 }
 else if(S.exp==='SNELLIUS'){
  const c=snellCalc(p);
  if(!c.tir){
   if(S.pts.SNELLIUS.length>80)S.pts.SNELLIUS.shift();
   S.pts.SNELLIUS.push({x:Math.sin(c.th1*DEG),y:Math.sin(c.th2*DEG)});
  }
  // t2 = θ₂ angka (null bila TIR) untuk E-LKPD; n₂ tidak disimpan di mode misterius
  row={n:nextN,n1:c.n1,n2:hidden('n2')?undefined:c.n2,mys:hidden('n2'),t2:c.tir?null:c.th2,th1:c.th1,th2:c.tir?'TIR':fmt(c.th2,2)+'°',
   ket:t(c.tir?'Pemantulan Total':(c.n2>c.n1?'Mendekati normal':'Menjauhi normal'))};
 }
 else if(S.exp==='PRISMA'){
  const c=prismCalc(p);
  if(!c.tir){
   if(S.pts.PRISMA.length>80)S.pts.PRISMA.shift();
   S.pts.PRISMA.push({x:c.th1,y:c.dev});
  }
  row={n:nextN,beta:c.beta,nKaca:c.n,th1:c.th1,th2:c.tir?'TIR':fmt(c.th2,2)+'°',dev:c.tir?'TIR':fmt(c.dev,2)+'°'};
 }
 else if(S.exp==='LENSA_CEMBUNG'||S.exp==='LENSA_CEKUNG'){
  const concave=S.exp==='LENSA_CEKUNG';
  const c=lensCalc(p,concave);
  if(!c.inf&&!S.o.noise){
   if(S.pts[S.exp].length>80)S.pts[S.exp].shift();
   S.pts[S.exp].push({x:1/p.s,y:1/c.sPrime});
   if(S.ptsM[S.exp].length>80)S.ptsM[S.exp].shift();
   S.ptsM[S.exp].push({x:p.s,y:c.M});
   row={n:nextN,f:p.f,s:p.s,sp:c.sPrime,M:c.M,h:p.h,
    sifat:t(c.real?'nyata':'maya')+', '+t(c.tegak?'tegak':'terbalik')+', '+c.size};
  }
  if(!c.inf&&S.o.noise){
   const spm=noisy(c.sPrime);
   if(S.pts[S.exp].length>80)S.pts[S.exp].shift();
   S.pts[S.exp].push({x:1/p.s,y:1/spm});
   row={n:nextN,f:p.f,s:p.s,sp:spm,M:c.M,h:p.h,nz:true,
    sifat:t(c.real?'nyata':'maya')+', '+t(c.tegak?'tegak':'terbalik')+', '+t('terukur')};
  }
  if(c.inf)toast('s = f → bayangan di tak hingga; titik data tak terdefinisi');
 }
 else if(S.exp==='LUP'){
  const c=lupCalc(p);
  if(c.state==='nyata')toast('s > f → bayangan nyata; bukan fungsi lup, data tidak dicatat');
  else{
   if(S.pts.LUP.length>80)S.pts.LUP.shift();
   S.pts.LUP.push({x:1/c.s,y:c.Ma});
   row={n:nextN,f:c.f,s:c.s,Sn:c.Sn,ako:p.ako,x:c.inf?null:c.x,M:c.Ma, // null = ∞ (JSON tak bisa simpan Infinity)
    mata:t(LUP_STATE[c.state])};
  }
 }
 else if(S.exp==='MIKROSKOP'){
  const c=microCalc(p);
  if(!c.ok)toast('sob ≤ fob → bukan bayangan nyata; data tidak dicatat');
  else{
   if(S.pts.MIKROSKOP.length>80)S.pts.MIKROSKOP.shift();
   S.pts.MIKROSKOP.push({x:c.sob,y:c.Mob});
   row={n:nextN,fob:hidden('fob')?undefined:c.fob,mys:hidden('fob'),fok:c.fok,Sn:c.Sn,sob:c.sob,spob:c.spob,d:c.d,Mob:c.Mob,Mok:c.Mok,M:c.M,mode:t(c.maks?'akomodasi maksimum':'tanpa akomodasi')};
  }
 }
 else if(S.exp==='OBSCURA'){
  const c=obscuraCalc(p);
  if(S.pts.OBSCURA.length>80)S.pts.OBSCURA.shift();
  const hpm=noisy(Math.abs(c.hp)); // mode noise E-LKPD: tinggi bayangan terukur ±2%
  S.pts.OBSCURA.push({x:c.sp/c.s,y:hpm/c.h});
  row={n:nextN,h:c.h,s:c.s,sp:c.sp,hp:hpm,nz:S.o.noise||undefined,M:c.M,D:c.D,B:c.B,ket:S.o.noise?t('terukur'):t(OBS_KET[c.ket])};
 }
 else if(S.exp==='TEROPONG'){
  const c=teleCalc(p);
  if(!c.ok)toast('Teropong panggung tidak dapat dibentuk; data tidak dicatat');
  else{
   if(S.pts.TEROPONG.length>80)S.pts.TEROPONG.shift();
   S.pts.TEROPONG.push({x:c.fob/c.fok,y:c.M});
   row={n:nextN,jenis:t(TELE_JENIS[c.jenis]),fob:c.fob,fok:c.fok,Sn:c.Sn,fp:c.jenis==='bumi'?c.fp:undefined,sok:c.sok,d:c.d,M:c.M,mode:t(c.maks?'akomodasi maksimum':'tanpa akomodasi'),bay:t(c.tegak?'tegak':'terbalik')};
  }
 }
 else if(S.exp==='CELAH_TUNGGAL'){
  const c=singleSlitCalc(p);
  if(c.y1_mm!==null){
   if(S.pts.CELAH_TUNGGAL.length>80)S.pts.CELAH_TUNGGAL.shift();
   S.pts.CELAH_TUNGGAL.push({x:1/c.a_mm,y:c.y1_mm});
  }
  const y1m=c.y1_mm!==null?noisy(c.y1_mm):null; // mode noise E-LKPD: y₁ dan lebar terang pusat terukur ±2%
  row={n:nextN,a:c.a_mm,lam:c.lam_nm,L:c.L,nz:S.o.noise||undefined,
   y1:y1m!==null?fix(y1m,2):'-',lebar:y1m!==null?fix(2*y1m,2):'-'};
 }
 else if(S.exp==='KISI_DIFRAKSI'){
  const c=gratingCalc(p);
  c.orders.forEach(o=>{
   if(S.pts.KISI_DIFRAKSI.length>80)S.pts.KISI_DIFRAKSI.shift();
   S.pts.KISI_DIFRAKSI.push({x:o.m,y:o.sinTh});
  });
  const o1=c.orders[1];
  row={n:nextN,N:c.N,d_um:fix(c.d_um,2),lam:hidden('lam')?undefined:c.lam_nm,mys:hidden('lam'),L:c.L,mMax:c.mMax,
   th1:o1?fix(o1.th,2)+'°':'-',y1:o1?fix(o1.y_cm,2)+' cm':'-'};
 }
 else if(S.exp==='SPEKTROMETER_KISI'){
  const c=spectroCalc(p);
  if(c.fullVis){
   if(S.pts.SPEKTROMETER_KISI.length>80)S.pts.SPEKTROMETER_KISI.shift();
   S.pts.SPEKTROMETER_KISI.push({x:c.N,y:c.dy_cm});
  }
  row={n:nextN,N:c.N,m:c.mOrd,L:c.L,
   thV:c.vLine.vis?fix(c.vLine.th,1)+'°':'-',
   thR:c.rLine.vis?fix(c.rLine.th,1)+'°':'-',
   dy:c.fullVis?fix(c.dy_cm,2)+' cm':t('Terpotong')};
 }
 else if(S.exp==='CELAH_GANDA'){
  const c=youngCalc(p);
  if(S.pts.CELAH_GANDA.length>80)S.pts.CELAH_GANDA.shift();
  S.pts.CELAH_GANDA.push({x:1/c.d_mm,y:c.dy_mm});
  const dym=noisy(c.dy_mm); // mode noise E-LKPD: Δy terukur ±2%
  row={n:nextN,d:c.d_mm,lam:c.lam_nm,L:c.L,nz:S.o.noise||undefined,dy:fix(dym,2),yg1:fix(dym*0.5,2)};
 }
 else if(S.exp==='LAPISAN_TIPIS'){
  const c=thinFilmCalc(p);
  if(S.pts.LAPISAN_TIPIS.length>80)S.pts.LAPISAN_TIPIS.shift();
  S.pts.LAPISAN_TIPIS.push({x:c.d_nm,y:c.relInt*100});
  row={n:nextN,nf:fix(c.nf,2),d:c.d_nm,lam:c.lam_nm,i:c.th1,ns:c.ns,I:Math.round(c.relInt*1000)/10,opd:fix(c.opd_nm,1),status:c.state};
 }
 else if(S.exp==='CINCIN_NEWTON'){
  const c=newtonCalc(p);
  if(S.pts.CINCIN_NEWTON.length>80)S.pts.CINCIN_NEWTON.shift();
  S.pts.CINCIN_NEWTON.push({x:c.R,y:c.rDark1_mm*c.rDark1_mm});
  row={n:nextN,R:fix(c.R,1),lam:c.lam_nm,nMed:hidden('n')?undefined:fix(c.n,2),mys:hidden('n'),r1:fix(c.rDark1_mm,2),r2:fix(c.rDark2_mm,2)};
 }
 else{
  const convex=S.exp==='CEMBUNG';
  const c=curvedCalc(p,convex);
  if(!c.inf&&!S.o.noise){
   if(S.pts[S.exp].length>80)S.pts[S.exp].shift();
   S.pts[S.exp].push({x:1/p.s,y:1/c.sPrime});
   if(S.ptsM[S.exp].length>80)S.ptsM[S.exp].shift();
   S.ptsM[S.exp].push({x:p.s,y:c.M});
   row={n:nextN,s:p.s,sp:c.sPrime,M:c.M,h:p.h,mys:hideF(),R:hideF()?undefined:p.R,
    sifat:t(c.real?'nyata':'maya')+', '+t(c.tegak?'tegak':'terbalik')+', '+c.size};
  }
  if(!c.inf&&S.o.noise){
   const spm=noisy(c.sPrime);
   if(S.pts[S.exp].length>80)S.pts[S.exp].shift();
   S.pts[S.exp].push({x:1/p.s,y:1/spm});
   row={n:nextN,s:p.s,sp:spm,M:c.M,h:p.h,nz:true,mys:hideF(),R:hideF()?undefined:p.R,
    sifat:t(c.real?'nyata':'maya')+', '+t(c.tegak?'tegak':'terbalik')+', '+t('terukur')};
  }
  if(c.inf)toast('s = f → bayangan di tak hingga; titik data tak terdefinisi');
 }
 if(row){
  R.push(row);store.set('rows_v2',S.rows);
  if(S.appMode!=='guided')bukaAnalisis();
  dispatchEvent(new Event('axiom:data-changed'));
  const g=LKPD[S.exp];
  if(S.appMode==='guided'&&g&&R.length===g.minRows&&!hasElkpd(S.mod)){ // modul ber-E-LKPD memakai langkah sendiri
   toast(t('Target {n} data tercapai',{n:g.minRows}));
  }
 }
 store.set('pts',S.pts);store.set('ptsM',S.ptsM);
 addHist();drawCharts();renderDataTable();renderHist()}
function physStep(){
 const u=clamp(S.data.length*FDT*S.speed/DUR,0,EXPS[S.exp].photon?2:1);
 S.data.push({u});
 S.frame=S.data.length-1;$('scrub').max=S.frame;$('scrub').value=S.frame;
 if(u>=(EXPS[S.exp].photon?2:1))finishRun()}
export function curFrame(){
 return S.data.length?S.data[clamp(S.frame,0,S.data.length-1)]:{u:0}}

export function updateHUD(){
 updateNyata();updateAnalisis();
 const e=S.exp,p=P();let cells='';
 cells+=`<div class="tchip g"><small>EKSPERIMEN</small><b style="color:var(--acc)">${EXPS[e].short}</b></div>`;
 if(e==='DATAR'){
  cells+=`<div class="tchip g"><small>|s′| = s</small><b style="color:var(--ok)">${fmt(p.s,1)} m</b></div>
   <div class="tchip g"><small>h′ = h</small><b style="color:var(--acc2)">${fmt(p.h,1)} m</b></div>
   <div class="tchip g"><small>SIFAT</small><b style="color:var(--warn)">MAYA·TEGAK</b></div>
   <div class="tchip g"><small>${S.o.viewer?'PANJANG CERMIN':'DIAMETER'}</small><b style="color:var(--acc)">${p.D} cm</b></div>`+
   (S.o.viewer?`<div class="tchip g"><small>TERLIHAT UTUH</small><b style="color:${datarFull(p)?'var(--ok)':'var(--bad)'}">${datarFull(p)?t('YA'):t('TIDAK')}</b></div>`:'')}
 else if(e==='SNELLIUS'){const c=snellCalc(p);
  cells+=`<div class="tchip g"><small>n₁ → n₂</small><b style="color:var(--ok)">${fmt(c.n1,2)} → ${hidden('n2')?'?':fmt(c.n2,2)}</b></div>
   <div class="tchip g"><small>θ₁ DATANG</small><b style="color:var(--acc2)">${fmt(c.th1,0)}°</b></div>
   <div class="tchip g"><small>θ₂ BIAS</small><b style="color:${c.tir?'var(--bad)':'var(--warn)'}">${c.tir?t('PANTUL TOTAL'):fmt(c.th2,1)+'°'}</b></div>
   <div class="tchip g"><small>SUDUT KRITIS θc</small><b style="color:var(--acc)">${hideTc()?'?':c.thC!==null?fmt(c.thC,1)+'°':'-'}</b></div>`}
 else if(e==='PRISMA'){const c=prismCalc(p);
  cells+=`<div class="tchip g"><small>PRISMA (β · n)</small><b style="color:var(--ok)">${c.beta}° · ${fmt(c.n,2)}</b></div>
   <div class="tchip g"><small>θ₁ → θ₂</small><b style="color:var(--acc2)">${fmt(c.th1,0)}° → ${c.tir?t('PANTUL TOTAL'):fmt(c.th2,1)+'°'}</b></div>
   <div class="tchip g"><small>DEVIASI δ</small><b style="color:var(--warn)">${c.tir?t('PANTUL TOTAL'):fmt(c.dev,1)+'°'}</b></div>
   <div class="tchip g"><small>δ MINIMUM</small><b style="color:var(--acc)">${c.devMin!==null?fmt(c.devMin,1)+'°':'-'}</b></div>`}
 else if(e==='LENSA_CEMBUNG'||e==='LENSA_CEKUNG'){const concave=e==='LENSA_CEKUNG';
  const c=lensCalc(p,concave);
  cells+=`<div class="tchip g"><small>FOKUS f</small><b style="color:var(--ok)">${concave?'−':''}${fmt(p.f,1)} m</b></div>
   <div class="tchip g"><small>s BENDA</small><b style="color:var(--acc2)">${fmt(p.s,1)} m</b></div>`;
  if(c.inf)cells+=`<div class="tchip g"><small>s′</small><b style="color:var(--warn)">∞</b></div>
   <div class="tchip g"><small>SINAR BIAS</small><b style="color:var(--warn)">SEJAJAR</b></div>`;
  else cells+=`<div class="tchip g"><small>s′ BAYANGAN</small><b style="color:var(--warn)">${fmt(c.sPrime,2)} m</b></div>
   <div class="tchip g"><small>M = −s′/s</small><b style="color:${c.tegak?'var(--ok)':'var(--bad)'}">${fmt(c.M,2)}×</b></div>`}
 else if(e==='LUP'){const c=lupCalc(p);
  const col={tanpa:'var(--ok)',maks:'var(--ok)',sebagian:'var(--acc)',dekat:'var(--bad)',nyata:'var(--bad)'}[c.state];
  cells+=`<div class="tchip g"><small>FOKUS f · s</small><b style="color:var(--ok)">${fmt(c.f,1)} · ${fmt(c.s,2)} cm</b></div>
   <div class="tchip g"><small>BAYANGAN DARI MATA</small><b style="color:var(--acc2)">${c.state==='nyata'?t('nyata'):c.inf?'∞':fmt(c.x,1)+' cm'}</b></div>
   <div class="tchip g"><small>M = Sn/s</small><b style="color:var(--warn)">${c.Ma===null?'-':fmt(c.Ma,2)+'×'}</b></div>
   <div class="tchip g"><small>MATA</small><b style="color:${col}">${t({tanpa:'RILEKS',maks:'AKOMODASI MAKS',sebagian:'AKOMODASI',dekat:'KABUR',nyata:'BUKAN LUP'}[c.state])}</b></div>`}
 else if(e==='MIKROSKOP'){const c=microCalc(p);
  cells+=`<div class="tchip g"><small>FOKUS fob · fok</small><b style="color:var(--ok)">${hidden('fob')?'?':fmt(c.fob,1)} · ${fmt(c.fok,1)} cm</b></div>`;
  if(!c.ok)cells+=`<div class="tchip g"><small>OBJEKTIF</small><b style="color:var(--bad)">${t('sob ≤ fob')}</b></div>`;
  else cells+=`<div class="tchip g"><small>PANJANG TABUNG d</small><b style="color:var(--acc2)">${fmt(c.d,2)} cm</b></div>
   <div class="tchip g"><small>Mob × Mok</small><b style="color:var(--warn)">${fmt(c.Mob,2)} × ${fmt(c.Mok,2)}</b></div>
   <div class="tchip g"><small>M TOTAL</small><b style="color:var(--ok)">${fmt(c.M,1)}×</b></div>`}
 else if(e==='OBSCURA'){const c=obscuraCalc(p),col=c.ket==='tajam'?'var(--ok)':c.ket==='buram'?'var(--bad)':'var(--warn)';
  cells+=`<div class="tchip g"><small>BAYANGAN h′</small><b style="color:var(--acc2)">${fmt(Math.abs(c.hp),2)} cm</b></div>
   <div class="tchip g"><small>M = s′/s</small><b style="color:var(--warn)">${fmt(c.M,3)}×</b></div>
   <div class="tchip g"><small>BURAM B</small><b style="color:${col}">${fmt(c.B,2)} mm</b></div>
   <div class="tchip g"><small>D OPTIMUM</small><b style="color:var(--ok)">${fmt(c.Dopt,2)} mm</b></div>`}
 else if(e==='TEROPONG'){const c=teleCalc(p);
  cells+=`<div class="tchip g"><small>FOKUS fob · fok</small><b style="color:var(--ok)">${fmt(c.fob,0)} · ${fmt(c.fok,1)} cm</b></div>`;
  if(!c.ok)cells+=`<div class="tchip g"><small>OKULER</small><b style="color:var(--bad)">${t('sok ≥ fob')}</b></div>`;
  else cells+=`<div class="tchip g"><small>PANJANG d</small><b style="color:var(--acc2)">${fmt(c.d,2)} cm</b></div>
   <div class="tchip g"><small>M ANGULER</small><b style="color:var(--warn)">${fmt(c.M,1)}×</b></div>
   <div class="tchip g"><small>BAYANGAN</small><b style="color:var(--ok)">${t(c.tegak?'TEGAK':'TERBALIK')}</b></div>`}
 else if(e==='CELAH_TUNGGAL'){const c=singleSlitCalc(p);
  cells+=`<div class="tchip g"><small>CELAH a · λ</small><b style="color:var(--ok)">${fmt(c.a_mm,2)} mm · ${c.lam_nm} nm</b></div>
   <div class="tchip g"><small>GELAP KE-1 (θ₁)</small><b style="color:var(--acc2)">${c.th1!==null?fmt(c.th1,2)+'°':'-'}</b></div>
   <div class="tchip g"><small>JARAK y₁</small><b style="color:var(--warn)">${c.y1_mm!==null?fmt(c.y1_mm,2)+' mm':'-'}</b></div>
   <div class="tchip g"><small>LEBAR PUSAT (2y₁)</small><b style="color:var(--acc)">${c.width_mm!==null?fmt(c.width_mm,2)+' mm':'-'}</b></div>`}
 else if(e==='KISI_DIFRAKSI'){const c=gratingCalc(p);const o1=c.orders[1];
  cells+=`<div class="tchip g"><small>KONSTANTA d</small><b style="color:var(--ok)">${fmt(c.d_um,2)} μm</b></div>
   <div class="tchip g"><small>SUDUT ORDE 1 (θ₁)</small><b style="color:var(--acc2)">${o1?fmt(o1.th,2)+'°':'-'}</b></div>
   <div class="tchip g"><small>${t('JARAK y₁')} (L=${fmt(c.L,1)}m)</small><b style="color:var(--warn)">${o1?fmt(o1.y_cm,2)+' cm':'-'}</b></div>
   <div class="tchip g"><small>ORDE MAKS (m_max)</small><b style="color:var(--acc)">${t('{n} orde',{n:c.mMax})}</b></div>`}
 else if(e==='SPEKTROMETER_KISI'){const c=spectroCalc(p);
  cells+=`<div class="tchip g"><small>KISI · ORDE</small><b style="color:var(--ok)">${c.N} ${t('grs/mm')} · m=${c.mOrd}</b></div>
   <div class="tchip g"><small>θ UNGU → MERAH</small><b style="color:var(--acc2)">${c.vLine.vis?fmt(c.vLine.th,1)+'°':'-'} → ${c.rLine.vis?fmt(c.rLine.th,1)+'°':'-'}</b></div>
   <div class="tchip g"><small>LEBAR PITA Δy</small><b style="color:var(--warn)">${c.fullVis?fmt(c.dy_cm,2)+' cm':'Terpotong'}</b></div>
   <div class="tchip g"><small>TUMPANG TINDIH</small><b style="color:${c.overlap?'var(--bad)':'var(--ok)'}">${c.overlap?'YA (m & m+1)':'TIDAK'}</b></div>`}
 else if(e==='CELAH_GANDA'){const c=youngCalc(p);
  cells+=`<div class="tchip g"><small>CELAH d · λ</small><b style="color:var(--ok)">${fmt(c.d_mm,2)} mm · ${c.lam_nm} nm</b></div>
   <div class="tchip g"><small>JARAK FRINJI Δy</small><b style="color:var(--acc2)">${fmt(c.dy_mm,2)} mm</b></div>
   <div class="tchip g"><small>GELAP KE-1 (y_g1)</small><b style="color:var(--warn)">${fmt(c.dy_mm*0.5,2)} mm</b></div>
   <div class="tchip g"><small>SUDUT ORDE 1 (θ₁)</small><b style="color:var(--acc)">${fmt(c.th1,3)}°</b></div>`}
 else if(e==='LAPISAN_TIPIS'){const c=thinFilmCalc(p);
  cells+=`<div class="tchip g"><small>LAPISAN n · d</small><b style="color:var(--ok)">${fmt(c.nf,2)} · ${c.d_nm} nm</b></div>
   <div class="tchip g"><small>LINTASAN 2nd cos r</small><b style="color:var(--acc2)">${fmt(c.opd_nm,1)} nm</b></div>
   <div class="tchip g"><small>INTENSITAS PANTUL</small><b style="color:var(--warn)">${fmt(c.relInt*100,0)}%</b></div>
   <div class="tchip g"><small>STATUS FASE</small><b style="color:${c.relInt>=0.85?'var(--ok)':c.relInt<=0.15?'var(--bad)':'var(--acc)'}">${c.relInt>=0.85?'TERANG':c.relInt<=0.15?'GELAP':'PARSIAL'}</b></div>`}
 else if(e==='CINCIN_NEWTON'){const c=newtonCalc(p);
  cells+=`<div class="tchip g"><small>LENSA R · MEDIUM n</small><b style="color:var(--ok)">${fmt(c.R,1)} m · ${hidden('n')?'?':fmt(c.n,2)}</b></div>
   <div class="tchip g"><small>GELAP KE-1 (r₁)</small><b style="color:var(--acc2)">${fmt(c.rDark1_mm,2)} mm</b></div>
   <div class="tchip g"><small>GELAP KE-2 (r₂)</small><b style="color:var(--warn)">${fmt(c.rDark2_mm,2)} mm</b></div>
   <div class="tchip g"><small>TERANG KE-1 (r_t1)</small><b style="color:var(--acc)">${fmt(c.rBright1_mm,2)} mm</b></div>`}
 else{const convex=e==='CEMBUNG';
  const c=curvedCalc(p,convex);
  cells+=`<div class="tchip g"><small>f = R/2</small><b style="color:var(--ok)">${hideF()?'?':(convex?'−':'')+fmt(p.R/2,2)} m</b></div>
   <div class="tchip g"><small>s BENDA</small><b style="color:var(--acc2)">${fmt(p.s,1)} m</b></div>`;
  if(c.inf)cells+=`<div class="tchip g"><small>s′</small><b style="color:var(--warn)">∞</b></div>
   <div class="tchip g"><small>SINAR PANTUL</small><b style="color:var(--warn)">SEJAJAR</b></div>`;
  else cells+=`<div class="tchip g"><small>s′ BAYANGAN</small><b style="color:var(--warn)">${fmt(c.sPrime,2)} m</b></div>
   <div class="tchip g"><small>M = −s′/s</small><b style="color:${c.tegak?'var(--ok)':'var(--bad)'}">${fmt(c.M,2)}×</b></div>`}
 if(cells!==_lastCells){$('tcol').innerHTML=cells;_lastCells=cells;
  $('bench').setAttribute('aria-label',t('Diagram percobaan')+'. '+[...$('tcol').children].map(x=>[...x.children].map(y=>t(y.textContent)).join(' ')).join(', '))}
 const f=curFrame(),maxU=EXPS[e].photon?2:1;
 $('tCur').textContent=EXPS[e].photon?fmt((f.u||0)/2*physDatar(p).tns,1):fmt((f.u||0)/maxU*100,0);
 $('tUnit').textContent=EXPS[e].photon?' ns':'%';
 $('ring').style.strokeDashoffset=176*(1-clamp((f.u||0)/maxU,0,1))}
export function stepFrame(){if(S.running&&!S.paused)pauseRun();
 if(!S.data.length){startRun();return}
 if(S.frame<S.data.length-1){S.frame++;$('scrub').value=S.frame;updateHUD()}sfx.click()}
 $('scrub').oninput=e=>{S.frame=+e.target.value;updateHUD()};
 $('selSpd').onchange=e=>{S.speed=+e.target.value;toast('Playback '+S.speed+'×')};
let lastT=performance.now(),acc=0,_lastCells='';
export function loop(now){
 const dt=Math.min((now-lastT)/1000,.1);lastT=now;
 if($('lab').classList.contains('on')){
  if(S.running&&!S.paused){acc+=dt;let g=0;
   while(acc>=FDT&&g++<240&&S.running&&!S.finished){physStep();acc-=FDT}}
  updateHUD();drawScene(now)}
 requestAnimationFrame(loop)}