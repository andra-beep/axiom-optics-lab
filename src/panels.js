/* ============================================================
   AXIOM | panels.js — grafik, solver, AI, data & riwayat
   ============================================================ */
import {$,fmt,clamp,DEG,store,sfx,toast} from './core.js';
import {EXPS,EXPIDS,CONCEPT,AI_URL} from './config.js';
import {S,P} from './state.js';
import {kaleidoN,curvedCalc,snellCalc,prismCalc,lensCalc,wavelengthToHex,singleSlitCalc,gratingCalc,spectroCalc,youngCalc,thinFilmCalc,newtonCalc} from './physics.js';

if(!S.rows){S.rows=store.get('rows_v2',{})}
EXPIDS.forEach(k=>{if(!S.rows[k])S.rows[k]=[]});
if(!S.histBy){S.histBy=store.get('histBy',{})}
EXPIDS.forEach(k=>{if(!S.histBy[k])S.histBy[k]=[]});

export function openPanel(tab){
 $('panel').classList.add('open');
 document.querySelectorAll('#pHead .tab').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 document.querySelectorAll('.pBody').forEach(b=>b.classList.remove('on'));
 $('pb-'+tab).classList.add('on');
 if(tab==='grafik')drawCharts();if(tab==='kalkulator')renderCalc();
 if(tab==='ai')$('aiIn').focus();if(tab==='riwayat'){renderDataTable();renderHist()}
 sfx.click()}
export function closePanel(){$('panel').classList.remove('open')}

/* ================= GRAFIK ================= */
function accCol(){return getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()}
function chartFrame(cv){
 const dpr=devicePixelRatio||1,r=cv.getBoundingClientRect();if(!r.width)return null;
 cv.width=r.width*dpr;cv.height=r.height*dpr;
 const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
 return{c,W:r.width,H:r.height,L:42,R:14,T:12,B:24,acc:accCol()}}
function axes(c,W,H,L,R,T,B){
 c.strokeStyle='rgba(255,255,255,.12)';c.beginPath();c.moveTo(L,T);c.lineTo(L,H-B);c.lineTo(W-R,H-B);c.stroke();
 c.font='8.5px JetBrains Mono';c.fillStyle='rgba(148,166,195,.7)'}
function scatterChart(cv,xl,yl,xmax,ymin,ymax,theory,pts){
 const F=chartFrame(cv);if(!F)return;const{c,W,H,L,R,T,B,acc}=F;
 c.clearRect(0,0,W,H);axes(c,W,H,L,R,T,B);
 const X=x=>L+clamp(x,0,xmax)/xmax*(W-L-R);
 const Y=y=>(H-B)-clamp((y-ymin)/(ymax-ymin||1),0,1)*(H-T-B);
 c.textAlign='right';
 for(let i=0;i<=4;i++){const y=T+i/4*(H-T-B);
  c.strokeStyle='rgba(255,255,255,.05)';c.beginPath();c.moveTo(L,y);c.lineTo(W-R,y);c.stroke();
  c.fillText(fmt(ymax*(1-i/4)+ymin*(i/4),Math.abs(ymax-ymin)<3?2:1),L-5,y+3)}
 c.textAlign='center';
 for(let i=0;i<=4;i++)c.fillText(fmt(xmax*i/4,1),L+i/4*(W-L-R),H-7);
 if(ymin<0){c.setLineDash([2,5]);c.strokeStyle='rgba(255,255,255,.18)';
  c.beginPath();c.moveTo(L,Y(0));c.lineTo(W-R,Y(0));c.stroke();c.setLineDash([])}
 if(theory){c.setLineDash([5,6]);c.strokeStyle='rgba(65,232,165,.55)';c.lineWidth=1.6;
  c.beginPath();let started=false;
  for(let i=0;i<=60;i++){const x=xmax*i/60,y=theory(x);
   if(y===null||isNaN(y)||y<ymin-(ymax-ymin)*2||y>ymax+(ymax-ymin)*2){started=false;continue}
   const px=X(x),py=Y(clamp(y,ymin,ymax));
   started?c.lineTo(px,py):c.moveTo(px,py);started=true}
  c.stroke();c.setLineDash([])}
 pts.forEach(pt=>{c.fillStyle=acc;c.shadowColor=acc;c.shadowBlur=6;
  c.beginPath();c.arc(X(pt.x),Y(pt.y),3.6,0,7);c.fill();c.shadowBlur=0});
 c.fillStyle='rgba(148,166,195,.9)';c.textAlign='left';c.font='9px JetBrains Mono';
 c.fillText(xl+' vs '+yl+' — '+pts.length+' data',L+6,T+4);
 if(!pts.length){c.fillStyle='rgba(148,166,195,.6)';c.textAlign='center';c.font='10px JetBrains Mono';
  c.fillText('Klik Catat Data untuk menambah titik',W/2,H/2)}}
export function drawCharts(){
 const e=S.exp,p=P();
 if(e==='DATAR'){
  $('gStats').innerHTML=
   `<div class="stat"><small>s′ = s</small><b style="color:var(--ok)">${fmt(p.s,1)} m</b></div>
    <div class="stat"><small>h′ = h</small><b style="color:var(--acc2)">${fmt(p.h,1)} m</b></div>
    <div class="stat"><small>SIFAT</small><b style="color:var(--warn)">MAYA·TEGAK</b></div>`;
  scatterChart($('ch1'),'s (m)',"s′ (m)",10,0,10,x=>x,
   S.rows.DATAR.map(r=>({x:r.s,y:r.sp})));
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.6)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText('Tabel data lengkap tersedia di tab DATA',W/2,H/2)}}
 else if(e==='BAUR'){
  $('gStats').innerHTML=
   `<div class="stat"><small>KEKASARAN</small><b style="color:var(--acc2)">${p.rough}%</b></div>
    <div class="stat"><small>SEBARAN</small><b style="color:var(--warn)">±${fmt(p.rough/100*60,0)}°</b></div>
    <div class="stat"><small>JENIS</small><b style="color:${p.rough<10?'var(--ok)':'var(--bad)'}">${p.rough<10?'TERATUR':'BAUR'}</b></div>`;
  scatterChart($('ch1'),'kekasaran %','sebaran °',100,0,70,x=>x*.6,S.pts.BAUR);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.6)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText('Kurva sebaran tersaji pada grafik atas',W/2,H/2)}}
 else if(e==='KALEIDO'){
  const n=kaleidoN(p.theta);
  $('gStats').innerHTML=
   `<div class="stat"><small>θ</small><b style="color:var(--ok)">${p.theta}°</b></div>
    <div class="stat"><small>360/θ</small><b style="color:var(--acc2)">${fmt(360/p.theta,1)}</b></div>
    <div class="stat"><small>n BAYANGAN</small><b style="color:var(--warn)">${n}</b></div>`;
  scatterChart($('ch1'),'θ (°)','n',90,0,36,x=>{const m=360/x;
   return Math.abs(m-Math.round(m))<1e-9?(Math.round(m)%2===0?Math.round(m)-1:Math.round(m)):Math.floor(m)},S.pts.KALEIDO);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.6)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText('Kurva teori n(θ) tampil pada grafik atas',W/2,H/2)}}
 else if(e==='SNELLIUS'){
  const sc=snellCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>n₁ / n₂</small><b style="color:var(--ok)">${fmt(sc.n1/sc.n2,2)}</b></div>
    <div class="stat"><small>θ₂ BIAS</small><b style="color:${sc.tir?'var(--bad)':'var(--warn)'}">${sc.tir?'TIR':fmt(sc.th2,1)+'°'}</b></div>
    <div class="stat"><small>θc KRITIS</small><b style="color:var(--acc2)">${sc.thC!==null?fmt(sc.thC,1)+'°':'—'}</b></div>`;
  scatterChart($('ch1'),'sin θ₁','sin θ₂',1,0,1,x=>{const y=(sc.n1/sc.n2)*x;return y<=1?y:null},S.pts.SNELLIUS);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.65)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText('Gradien garis = n₁/n₂ = '+fmt(sc.n1/sc.n2,3),W/2,H/2)}}
 else if(e==='PRISMA'){
  const pc=prismCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>β · n</small><b style="color:var(--ok)">${pc.beta}° · ${fmt(pc.n,2)}</b></div>
    <div class="stat"><small>DEVIASI δ</small><b style="color:var(--warn)">${pc.tir?'TIR':fmt(pc.dev,1)+'°'}</b></div>
    <div class="stat"><small>δ MINIMUM</small><b style="color:var(--acc2)">${pc.devMin!==null?fmt(pc.devMin,1)+'°':'—'}</b></div>`;
  scatterChart($('ch1'),'θ₁ (°)','deviasi δ (°)',85,0,75,x=>{
   const r1=Math.asin(clamp(Math.sin(x*DEG)/pc.n,-1,1))/DEG;
   const s2=pc.n*Math.sin((pc.beta-r1)*DEG);
   if(Math.abs(s2)>=1)return null;
   return x+Math.asin(s2)/DEG-pc.beta},S.pts.PRISMA);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.65)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText('Kurva parabola deviasi memiliki titik terendah di δmin',W/2,H/2)}}
 else if(e==='LENSA_CEMBUNG'||e==='LENSA_CEKUNG'){
  const concave=e==='LENSA_CEKUNG';
  const cc=lensCalc(p,concave);
  $('gStats').innerHTML=cc.inf?
   `<div class="stat"><small>f</small><b>${fmt(p.f,2)} m</b></div>
    <div class="stat"><small>s′</small><b style="color:var(--warn)">∞</b></div>
    <div class="stat"><small>SINAR BIAS</small><b style="color:var(--warn)">SEJAJAR</b></div>`:
   `<div class="stat"><small>s′</small><b style="color:var(--warn)">${fmt(cc.sPrime,2)} m</b></div>
    <div class="stat"><small>M</small><b style="color:${cc.tegak?'var(--ok)':'var(--bad)'}">${fmt(cc.M,2)}×</b></div>
    <div class="stat"><small>BAYANGAN</small><b style="color:${cc.real?'var(--ok)':'var(--acc2)'}">${cc.real?'NYATA':'MAYA'}</b></div>`;
  const fT=concave?-p.f:p.f;
  const yb=Math.max(Math.abs(1/fT)*1.4,.4);
  scatterChart($('ch1'),'1/s','1/s′',1.2,yb*-1.2,yb*1.2,x=>1/fT-x,S.pts[e]);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H,L,R,T,B}=F2;c.clearRect(0,0,W,H);axes(c,W,H,L,R,T,B);
   const smax=26,Mlim=Math.max(Math.abs(cc.inf?5:cc.M)*2,5);
   const X=x=>L+clamp(x,.5,smax)/smax*(W-L-R);
   const Yc=m=>(H-B)-clamp(m,-Mlim,Mlim)/Mlim*(H-T-B);
   c.setLineDash([2,5]);c.strokeStyle='rgba(255,255,255,.18)';
   c.beginPath();c.moveTo(L,Yc(0));c.lineTo(W-R,Yc(0));c.stroke();c.setLineDash([]);
   c.strokeStyle='rgba(65,232,165,.55)';c.lineWidth=1.5;
   c.beginPath();let st=false;
   for(let x=.5;x<=smax;x+=.12){
    if(Math.abs(x-fT)<.25){st=false;continue}
    const m=-fT/(x-fT);
    if(Math.abs(m)>Mlim*1.5){st=false;continue}
    const px=X(x),py=Yc(m);
    st?c.lineTo(px,py):c.moveTo(px,py);st=true}
   c.stroke();
   c.fillStyle='#9D7BFF';
   S.ptsM[e].forEach(pt=>{c.beginPath();c.arc(X(pt.x),Yc(pt.y),3.4,0,7);c.fill()});
   if(!cc.inf){c.fillStyle=accCol();c.shadowColor=accCol();c.shadowBlur=6;
    c.beginPath();c.arc(X(p.s),Yc(cc.M),4.4,0,7);c.fill();c.shadowBlur=0}
   c.fillStyle='rgba(148,166,195,.9)';c.textAlign='left';c.font='9px JetBrains Mono';
   c.fillText('M vs s (asimtot di s = f) — '+S.ptsM[e].length+' data',L+6,T+4)}}
 else if(e==='CELAH_TUNGGAL'){
  const sc=singleSlitCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>CELAH a</small><b style="color:var(--ok)">${fmt(sc.a_mm,2)} mm</b></div>
    <div class="stat"><small>JARAK y₁</small><b style="color:var(--warn)">${sc.y1_mm!==null?fmt(sc.y1_mm,2)+' mm':'—'}</b></div>
    <div class="stat"><small>2y₁ PUSAT</small><b style="color:var(--acc2)">${sc.width_mm!==null?fmt(sc.width_mm,2)+' mm':'—'}</b></div>`;
  const slope=sc.lam_nm*1e-6*sc.L*1e3;
  scatterChart($('ch1'),'1/a (mm⁻¹)','y₁ (mm)',50,0,60,x=>slope*x,S.pts.CELAH_TUNGGAL);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H,L,R,T,B}=F2;c.clearRect(0,0,W,H);axes(c,W,H,L,R,T,B);
   const col=wavelengthToHex(sc.lam_nm),yMax=0.06;
   c.strokeStyle=col;c.lineWidth=2;c.beginPath();
   for(let i=0;i<=120;i++){
    const ym=-yMax+(2*yMax*i/120);
    const I=sc.intensity(ym);
    const px=L+(i/120)*(W-L-R),py=(H-B)-I*(H-T-B-6);
    i?c.lineTo(px,py):c.moveTo(px,py)}
   c.stroke();
   c.fillStyle='rgba(148,166,195,.9)';c.textAlign='left';c.font='9px JetBrains Mono';
   c.fillText('Profil Intensitas I/I₀ = (sin β / β)² (λ = '+sc.lam_nm+' nm)',L+6,T+4)}}
 else if(e==='KISI_DIFRAKSI'){
  const gc=gratingCalc(p),o1=gc.orders[1];
  $('gStats').innerHTML=
   `<div class="stat"><small>KONSTANTA d</small><b style="color:var(--ok)">${fmt(gc.d_um,2)} μm</b></div>
    <div class="stat"><small>θ₁ ORDE 1</small><b style="color:var(--warn)">${o1?fmt(o1.th,2)+'°':'—'}</b></div>
    <div class="stat"><small>ORDE MAKS</small><b style="color:var(--acc2)">${gc.mMax}</b></div>`;
  const slope=(gc.lam_nm*1e-9)/gc.d_m;
  scatterChart($('ch1'),'orde m','sin θₘ',6,0,1,x=>slope*x<=1?slope*x:null,S.pts.KISI_DIFRAKSI);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.7)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText('Gradien garis = λ / d = '+fmt(slope,4),W/2,H/2)}}
 else if(e==='SPEKTROMETER_KISI'){
  const spc=spectroCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>KISI · ORDE</small><b style="color:var(--ok)">${spc.N} · m=${spc.mOrd}</b></div>
    <div class="stat"><small>LEBAR Δy</small><b style="color:var(--warn)">${spc.fullVis?fmt(spc.dy_cm,2)+' cm':'—'}</b></div>
    <div class="stat"><small>TUMPANG TINDIH</small><b style="color:${spc.overlap?'var(--bad)':'var(--ok)'}">${spc.overlap?'YA':'TIDAK'}</b></div>`;
  scatterChart($('ch1'),'N (grs/mm)','lebar pita Δy (cm)',800,0,120,x=>{
   const t=spectroCalc({...p,N:Math.max(50,x)});return t.fullVis?t.dy_cm:null},S.pts.SPEKTROMETER_KISI);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.7)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText('Semakin rapat kisi N, semakin lebar spektrum Δy',W/2,H/2)}}
 else if(e==='CELAH_GANDA'){
  const yc=youngCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>CELAH d</small><b style="color:var(--ok)">${fmt(yc.d_mm,2)} mm</b></div>
    <div class="stat"><small>FRINJI Δy</small><b style="color:var(--warn)">${fmt(yc.dy_mm,2)} mm</b></div>
    <div class="stat"><small>GELAP KE-1</small><b style="color:var(--acc2)">${fmt(yc.dy_mm*0.5,2)} mm</b></div>`;
  const slope=yc.lam_nm*1e-6*yc.L*1e3;
  scatterChart($('ch1'),'1/d (mm⁻¹)','Δy (mm)',20,0,30,x=>slope*x,S.pts.CELAH_GANDA);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H,L,R,T,B}=F2;c.clearRect(0,0,W,H);axes(c,W,H,L,R,T,B);
   const col=wavelengthToHex(yc.lam_nm),yMax=0.025;
   c.strokeStyle=col;c.lineWidth=2;c.beginPath();
   for(let i=0;i<=120;i++){
    const ym=-yMax+(2*yMax*i/120);
    const I=yc.intensity(ym);
    const px=L+(i/120)*(W-L-R),py=(H-B)-I*(H-T-B-6);
    i?c.lineTo(px,py):c.moveTo(px,py)}
   c.stroke();
   c.fillStyle='rgba(148,166,195,.9)';c.textAlign='left';c.font='9px JetBrains Mono';
   c.fillText('Profil Intensitas I/I₀ = cos²(πd sinθ / λ)',L+6,T+4)}}
 else if(e==='LAPISAN_TIPIS'){
  const tc=thinFilmCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>LINTASAN 2nd</small><b style="color:var(--ok)">${fmt(tc.opd_nm,0)} nm</b></div>
    <div class="stat"><small>INTENSITAS</small><b style="color:var(--warn)">${fmt(tc.relInt*100,0)}%</b></div>
    <div class="stat"><small>STATUS</small><b style="color:var(--acc2)">${tc.relInt>=0.85?'TERANG':tc.relInt<=0.15?'GELAP':'PARSIAL'}</b></div>`;
  scatterChart($('ch1'),'tebal d (nm)','intensitas (%)',800,0,100,x=>{
   const tmp=thinFilmCalc({...p,d:x});return tmp.relInt*100},S.pts.LAPISAN_TIPIS);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.7)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText('Kurva sinusoidal pantulan I(d) = sin²(2πnd cos r / λ)',W/2,H/2)}}
 else if(e==='CINCIN_NEWTON'){
  const nc=newtonCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>RADIUS R</small><b style="color:var(--ok)">${fmt(nc.R,1)} m</b></div>
    <div class="stat"><small>GELAP r₁</small><b style="color:var(--warn)">${fmt(nc.rDark1_mm,2)} mm</b></div>
    <div class="stat"><small>GELAP r₂</small><b style="color:var(--acc2)">${fmt(nc.rDark2_mm,2)} mm</b></div>`;
  const slope=(nc.lam_nm*1e-9*1e6)/nc.n;
  scatterChart($('ch1'),'radius lensa R (m)','r₁² (mm²)',4,0,4,x=>slope*x,S.pts.CINCIN_NEWTON);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H,L,R,T,B}=F2;c.clearRect(0,0,W,H);axes(c,W,H,L,R,T,B);
   const col=wavelengthToHex(nc.lam_nm),rMax=4.0;
   c.strokeStyle=col;c.lineWidth=2;c.beginPath();
   for(let i=0;i<=120;i++){
    const rm=(rMax*i)/120;
    const I=nc.intensity(rm);
    const px=L+(i/120)*(W-L-R),py=(H-B)-I*(H-T-B-6);
    i?c.lineTo(px,py):c.moveTo(px,py)}
   c.stroke();
   c.fillStyle='rgba(148,166,195,.9)';c.textAlign='left';c.font='9px JetBrains Mono';
   c.fillText('Profil Intensitas Radial I(r) — pusat r=0 selalu gelap',L+6,T+4)}}
 else{const convex=e==='CEMBUNG';
  const cc=curvedCalc(p,convex);
  $('gStats').innerHTML=cc.inf?
   `<div class="stat"><small>f</small><b>${fmt(p.R/2,2)} m</b></div>
    <div class="stat"><small>s′</small><b style="color:var(--warn)">∞</b></div>
    <div class="stat"><small>SINAR PANTUL</small><b style="color:var(--warn)">SEJAJAR</b></div>`:
   `<div class="stat"><small>s′</small><b style="color:var(--warn)">${fmt(cc.sPrime,2)} m</b></div>
    <div class="stat"><small>M</small><b style="color:${cc.tegak?'var(--ok)':'var(--bad)'}">${fmt(cc.M,2)}×</b></div>
    <div class="stat"><small>BAYANGAN</small><b style="color:${cc.real?'var(--ok)':'var(--acc2)'}">${cc.real?'NYATA':'MAYA'}</b></div>`;
  const fT=convex?-p.R/2:p.R/2;
  const yb=Math.max(Math.abs(1/fT)*1.4,.4);
  scatterChart($('ch1'),'1/s','1/s′',2,yb*-1.2,yb*1.2,x=>1/fT-x,S.pts[e]);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H,L,R,T,B}=F2;c.clearRect(0,0,W,H);axes(c,W,H,L,R,T,B);
   const smax=30,Mlim=Math.max(Math.abs(cc.inf?5:cc.M)*2,5);
   const X=x=>L+clamp(x,.5,smax)/smax*(W-L-R);
   const Yc=m=>(H-B)-clamp(m,-Mlim,Mlim)/Mlim*(H-T-B);
   c.setLineDash([2,5]);c.strokeStyle='rgba(255,255,255,.18)';
   c.beginPath();c.moveTo(L,Yc(0));c.lineTo(W-R,Yc(0));c.stroke();c.setLineDash([]);
   const fs=convex?-p.R/2:p.R/2;
   c.strokeStyle='rgba(65,232,165,.55)';c.lineWidth=1.5;
   c.beginPath();let st=false;
   for(let x=.5;x<=smax;x+=.12){
    if(Math.abs(x-fs)<.25){st=false;continue}
    const m=-fs/(x-fs);
    if(Math.abs(m)>Mlim*1.5){st=false;continue}
    const px=X(x),py=Yc(m);
    st?c.lineTo(px,py):c.moveTo(px,py);st=true}
   c.stroke();
   c.fillStyle='#9D7BFF';
   S.ptsM[e].forEach(pt=>{c.beginPath();c.arc(X(pt.x),Yc(pt.y),3.4,0,7);c.fill()});
   if(!cc.inf){c.fillStyle=accCol();c.shadowColor=accCol();c.shadowBlur=6;
    c.beginPath();c.arc(X(p.s),Yc(cc.M),4.4,0,7);c.fill();c.shadowBlur=0}
   c.fillStyle='rgba(148,166,195,.9)';c.textAlign='left';c.font='9px JetBrains Mono';
   c.fillText('M vs s (asimtot di s = f) — '+S.ptsM[e].length+' data',L+6,T+4)}}}
function dlCSV(name,rows){const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['﻿'+rows.join('\n')],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();toast('Diunduh: '+name)}
export function expGraph(){
 const e=S.exp,R=S.rows[e]||[];if(!R.length)return toast('Belum ada data');
 let rows=null;
 if(e==='DATAR')rows=['no;s_m;sp_m;h_m;hp_m;sifat',...R.map(r=>`${r.n};${fmt(r.s,1)};${fmt(r.sp,1)};${fmt(r.h,1)};${fmt(r.hp,1)};${r.sifat}`)];
 else if(e==='BAUR')rows=['no;kekasaran_pct;sebaran_derajat',...R.map(r=>`${r.n};${r.rough};${fmt(r.sp,1)}`)];
 else if(e==='KALEIDO')rows=['no;theta_derajat;n_bayangan',...R.map(r=>`${r.n};${r.th};${r.nB}`)];
 else if(e==='SNELLIUS')rows=['no;n1;n2;theta1;theta2;keterangan',...R.map(r=>`${r.n};${r.n1};${r.n2};${r.th1};${r.th2};${r.ket}`)];
 else if(e==='PRISMA')rows=['no;beta;n;theta1;theta2;deviasi',...R.map(r=>`${r.n};${r.beta};${r.nKaca};${r.th1};${r.th2};${r.dev}`)];
 else if(e==='CELAH_TUNGGAL')rows=['no;a_mm;lam_nm;L_m;y1_mm;lebar_pusat_mm',...R.map(r=>`${r.n};${r.a};${r.lam};${r.L};${r.y1};${r.lebar}`)];
 else if(e==='KISI_DIFRAKSI')rows=['no;N_grs_mm;d_um;lam_nm;theta1;y1',...R.map(r=>`${r.n};${r.N};${r.d_um};${r.lam};${r.th1};${r.y1}`)];
 else if(e==='SPEKTROMETER_KISI')rows=['no;N_grs_mm;orde_m;theta_ungu;theta_merah;lebar_pita',...R.map(r=>`${r.n};${r.N};${r.m};${r.thV};${r.thR};${r.dy}`)];
 else if(e==='CELAH_GANDA')rows=['no;d_mm;lam_nm;L_m;dy_mm;yg1_mm',...R.map(r=>`${r.n};${r.d};${r.lam};${r.L};${r.dy};${r.yg1}`)];
 else if(e==='LAPISAN_TIPIS')rows=['no;n;d_nm;lam_nm;opd_nm;status',...R.map(r=>`${r.n};${r.nf};${r.d};${r.lam};${r.opd};${r.status}`)];
 else if(e==='CINCIN_NEWTON')rows=['no;R_m;lam_nm;n_medium;r1_mm;r2_mm',...R.map(r=>`${r.n};${r.R};${r.lam};${r.nMed};${r.r1};${r.r2}`)];
 else rows=['no;s_m;sp_m;M;sifat',...R.map(r=>`${r.n};${fmt(r.s,1)};${fmt(r.sp,2)};${fmt(r.M,3)};${r.sifat}`)];
 dlCSV('axiom_data_'+e.toLowerCase()+'.csv',rows)}

/* ================= TABEL DATA PERCOBAAN ================= */
const DATACOLS={
 DATAR:[['s (m)',r=>fmt(r.s,1)],["s′ (m)",r=>fmt(r.sp,1)],['h (m)',r=>fmt(r.h,1)],["h′ (m)",r=>fmt(r.hp,1)],['Sifat Bayangan',r=>r.sifat]],
 BAUR:[['Kekasaran (%)',r=>r.rough],['Sebaran (°)',r=>'±'+fmt(r.sp,0)]],
 CEKUNG:[['s (m)',r=>fmt(r.s,1)],["s′ (m)",r=>fmt(r.sp,2)],['M',r=>fmt(r.M,3)],['Sifat Bayangan',r=>r.sifat]],
 CEMBUNG:[['s (m)',r=>fmt(r.s,1)],["s′ (m)",r=>fmt(r.sp,2)],['M',r=>fmt(r.M,3)],['Sifat Bayangan',r=>r.sifat]],
 KALEIDO:[['θ (°)',r=>r.th],['n bayangan',r=>r.nB]],
 SNELLIUS:[['n₁',r=>fmt(r.n1,2)],['n₂',r=>fmt(r.n2,2)],['θ₁ (°)',r=>r.th1],['θ₂',r=>r.th2],['Keterangan',r=>r.ket]],
 PRISMA:[['β (°)',r=>r.beta],['n',r=>fmt(r.nKaca,2)],['θ₁ (°)',r=>r.th1],['θ₂',r=>r.th2],['Deviasi δ',r=>r.dev]],
 LENSA_CEMBUNG:[['s (m)',r=>fmt(r.s,1)],["s′ (m)",r=>fmt(r.sp,2)],['M',r=>fmt(r.M,3)],['Sifat Bayangan',r=>r.sifat]],
 LENSA_CEKUNG:[['s (m)',r=>fmt(r.s,1)],["s′ (m)",r=>fmt(r.sp,2)],['M',r=>fmt(r.M,3)],['Sifat Bayangan',r=>r.sifat]],
 CELAH_TUNGGAL:[['a (mm)',r=>fmt(r.a,2)],['λ (nm)',r=>r.lam],['L (m)',r=>fmt(r.L,1)],['y₁ (mm)',r=>r.y1],['2y₁ (mm)',r=>r.lebar]],
 KISI_DIFRAKSI:[['N (grs/mm)',r=>r.N],['d (μm)',r=>r.d_um],['λ (nm)',r=>r.lam],['θ₁',r=>r.th1],['y₁',r=>r.y1]],
 SPEKTROMETER_KISI:[['N (grs/mm)',r=>r.N],['Orde m',r=>r.m],['θ Ungu',r=>r.thV],['θ Merah',r=>r.thR],['Lebar Δy',r=>r.dy]],
 CELAH_GANDA:[['d (mm)',r=>fmt(r.d,2)],['λ (nm)',r=>r.lam],['L (m)',r=>fmt(r.L,1)],['Δy (mm)',r=>r.dy],['y_g1 (mm)',r=>r.yg1]],
 LAPISAN_TIPIS:[['n',r=>r.nf],['d (nm)',r=>r.d],['λ (nm)',r=>r.lam],['2nd cos r',r=>r.opd+' nm'],['Status',r=>r.status]],
 CINCIN_NEWTON:[['R (m)',r=>r.R],['λ (nm)',r=>r.lam],['n celah',r=>r.nMed],['r₁ gelap (mm)',r=>r.r1],['r₂ gelap (mm)',r=>r.r2]]};
export function renderDataTable(){
 const el=$('dtExp'),th=$('dtHead'),tb=$('dtBody');
 if(!el||!th||!tb)return;
 const e=S.exp,cols=DATACOLS[e]||[],R=S.rows[e]||[];
 el.textContent=EXPS[e].short;
 th.innerHTML='<tr><th>#</th>'+cols.map(c=>`<th>${c[0]}</th>`).join('')+'</tr>';
 tb.innerHTML=R.length?R.map((r,i)=>`<tr><td>${r.n||i+1}</td>${cols.map(c=>`<td>${c[1](r)}</td>`).join('')}</tr>`).join('')
  :`<tr><td colspan="${cols.length+1}" style="color:var(--dim)">Belum ada data — klik Catat Data untuk merekam percobaan.</td></tr>`}
export function expData(){
 const e=S.exp,cols=DATACOLS[e]||[],R=S.rows[e]||[];
 if(!R.length)return toast('Tabel data kosong');
 dlCSV('axiom_tabel_'+e.toLowerCase()+'.csv',
  ['no;'+cols.map(c=>c[0]).join(';'),
   ...R.map(r=>`${r.n};${cols.map(c=>c[1](r)).join(';')}`)])}
export function clrData(){
 S.rows[S.exp]=[];
 store.set('rows_v2',S.rows);
 renderDataTable();
 dispatchEvent(new Event('axiom:data-changed'));
 toast('Tabel data '+S.exp+' dihapus');
}

/* ================= SOLVER ================= */
export function renderCalc(){
 const c=EXPS[S.exp].calc;
 $('calcDesc').textContent='Solver '+EXPS[S.exp].short+' — masukkan nilai yang diketahui, besaran turunan dihitung otomatis.';
 $('calcInputs').innerHTML=c.ins.map(i=>`
  <div class="calcIn"><label>${i.l}</label><input type="number" step="any" id="ci_${i.k}" value="${i.d}"></div>`).join('');
 $('calcForm').textContent='Σ  '+c.f;doCalc()}
export function doCalc(){
 const c=EXPS[S.exp].calc,inp={};
 c.ins.forEach(i=>inp[i.k]=+$('ci_'+i.k).value||0);
 // sudut datang & kekasaran boleh 0; besaran lain harus positif (hindari ∞/NaN di hasil)
 const bad=c.ins.find(i=>!isFinite(inp[i.k])||(['i','rough'].includes(i.k)?inp[i.k]<0:inp[i.k]<=0));
 if(bad){$('calcOuts').innerHTML=`<div class="resRow"><small>Input tidak valid</small><b style="color:var(--bad)">${bad.l} harus ${['i','rough'].includes(bad.k)?'≥ 0':'> 0'}</b></div>`;return}
 $('calcOuts').innerHTML=c.run(inp,{preset:(S.presetMap&&S.presetMap[S.exp])||'default'}).map(([l,v])=>
  `<div class="resRow"><small>${l}</small><b>${v}</b></div>`).join('')}

/* ================= AI ================= */
export function renderAIHead(){
 $('aiCtx').innerHTML=`● MEMANTAU <b style="color:var(--acc)">${EXPS[S.exp].short}</b> — ${EXPS[S.exp].params.map(pp=>`${pp.k}=${fmt(P()[pp.k],pp.step<1?2:0)}${pp.u}`).join(' · ')}`}
function aiBubble(content,me){const d=document.createElement('div');d.className='bub'+(me?' me':'');
 if(me)d.textContent=content;else d.innerHTML=content; // input pengguna tidak boleh dirender sebagai HTML
 $('aiMsgs').appendChild(d);$('aiMsgs').scrollTop=1e9;return d}
function aiReply(q){
 const e=S.exp,lq=q.toLowerCase();let a;
 if(lq.includes('rumus')){
  a=`Rumus kunci <b>${EXPS[e].short}</b>:<br><span style="font-family:var(--fm);color:var(--ok)">${EXPS[e].calc.f}</span>`}
 else if(lq.includes('young')||lq.includes('celah ganda')||lq.includes('frinji')){
  a='Pada eksperimen <b>celah ganda Young</b>, jarak antar pita terang berdekatan memenuhi <b>Δy = λL / d</b>. Semakin rapat jarak celah <b>d</b> atau semakin jauh layar <b>L</b>, pita terang-gelap tampak semakin melebar.'}
 else if(lq.includes('lapisan')||lq.includes('tipis')||lq.includes('sabun')||lq.includes('anti-refleksi')||lq.includes('fase')){
  a='Pada <b>lapisan tipis</b> di udara (n > 1), sinar pantul permukaan atas mengalami loncatan fase <b>π (½λ)</b>, sedangkan pantulan batas bawah tidak. Akibatnya syarat terang menjadi <b>2nd cos r = (m + ½)λ</b> dan syarat gelap menjadi <b>2nd cos r = mλ</b>. Pada lapisan anti-refleksi di atas kaca (n_kaca > n), kedua pantulan sama-sama terbalik fase sehingga syaratnya bertukar: tebal <b>d = λ/4n</b> menghasilkan gelap.'}
 else if(lq.includes('newton')||lq.includes('cincin')){
  a='Pada <b>Cincin Newton</b>, pemantulan di pelat kaca datar bawah mengalami pembalikan fase <b>π</b> sehingga pusat kontak lensa (d = 0) selalu tampak <b>GELAP</b>. Jari-jari cincin gelap ke-m memenuhi <b>rₘ = √(mλR / n)</b>.'}
 else if(lq.includes('kisi')||lq.includes('difraksi')||lq.includes('orde')||lq.includes('konstanta')){
  a='Pada kisi difraksi dengan kerapatan <b>N garis/mm</b>, jarak antar celah adalah <b>d = 1/N</b>. Garis terang ke-m terbentuk pada sudut <b>d sin θₘ = m λ</b>. Semakin besar N (celah makin rapat), sudut belok θₘ dan jarak antar titik terang di layar semakin lebar.'}
 else if(lq.includes('celah tunggal')||lq.includes('fraunhofer')||lq.includes('gelap')){
  a='Pada difraksi celah tunggal selebar <b>a</b>, pita gelap ke-p memenuhi <b>a sin θ = p λ</b>. Lebar pita terang pusat (<b>2y₁ = 2λL/a</b>) berbanding terbalik dengan lebar celah a — makin sempit celah, makin melebar pola difraksinya.'}
 else if(lq.includes('spektro')||lq.includes('spektrum')||lq.includes('warna')||lq.includes('panjang gelombang')){
  a='Kisi difraksi menguraikan cahaya putih berdasarkan <b>sin θ = mλ/d</b>. Berbeda dari prisma, pada kisi difraksi cahaya <b>merah</b> (λ ≈ 680 nm) dibelokkan paling jauh dari pusat, sedangkan <b>ungu</b> (λ ≈ 400 nm) paling dekat.'}
 else if(lq.includes('snell')||lq.includes('bias')||lq.includes('kritis')||lq.includes('tir')||lq.includes('serat')){
  a='Hukum Snellius: <b>n₁ sin θ₁ = n₂ sin θ₂</b>. Jika cahaya menuju medium lebih rapat (n₂ > n₁), sinar mendekati normal. Jika menuju medium kurang rapat (n₁ > n₂) dan sudut datang melebihi sudut kritis <b>θc = arcsin(n₂/n₁)</b>, terjadi <b>Pemantulan Internal Total (TIR)</b>.'}
 else if(lq.includes('prisma')||lq.includes('dispersi')||lq.includes('deviasi')){
  a='Pada prisma bersudut pembias β, sinar membelok sebesar sudut deviasi <b>δ = θ₁ + θ₂ − β</b>. Karena indeks bias kaca berbeda untuk tiap panjang gelombang, cahaya putih terurai menjadi spektrum warna.'}
 else if(lq.includes('lensa')||lq.includes('lup')||lq.includes('miopi')){
  a='<b>Lensa cembung (f > 0)</b> bersifat konvergen: menghasilkan bayangan nyata terbalik di kanan lensa (s > f) atau maya diperbesar di kiri lensa (s < f). <b>Lensa cekung (f < 0)</b> bersifat divergen: selalu menghasilkan bayangan maya, tegak, diperkecil.'}
 else if(lq.includes('zona')||lq.includes('lima')||lq.includes('posisi')){
  a='Pembagian zona cermin cekung / lensa cembung:<br>1. s < f → <b>maya, tegak, diperbesar</b><br>2. s = f → bayangan di <b>tak hingga</b><br>3. f < s < 2f → nyata, terbalik, diperbesar<br>4. s = 2f → nyata, terbalik, <b>sama besar</b><br>5. s > 2f → nyata, terbalik, diperkecil'}
 else if(lq.includes('apa')||lq.includes('jelaskan')||lq.includes('konsep')){
  a=CONCEPT[e]}
 else a=`Sedang memantau <b>${EXPS[e].short}</b>. ${CONCEPT[e].split('.')[0]}. Coba tanya: "rumus", "celah ganda", "lapisan tipis", "cincin newton", atau "kisi difraksi".`;
 return a+'<br><small>— asisten lokal · berbasis konsep eksperimen</small>'}
const aiHist=[]; // riwayat percakapan untuk AI online: {role:'user'|'model', text}
const escHtml=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// jawaban AI di-escape dulu; hanya **tebal** dan baris baru yang dijadikan HTML; pembatas LaTeX $..$ dibuang
const mdLite=s=>escHtml(s).replace(/\$([^$\n]+)\$/g,'$1').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
const aiContext=()=>EXPS[S.exp].name+' — '+EXPS[S.exp].params.map(pp=>`${pp.l} = ${fmt(P()[pp.k],pp.step<1?2:0)} ${pp.u}`).join(', ');
export async function aiSend(){
 const q=$('aiIn').value.trim();if(!q)return;
 aiBubble(q,true);$('aiIn').value='';sfx.click();
 if(!AI_URL){setTimeout(()=>aiBubble(aiReply(q)),460);return}
 aiHist.push({role:'user',text:q.slice(0,1500)});
 const b=aiBubble('<small>AXIOM AI sedang berpikir…</small>');
 try{
  const r=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({context:aiContext(),messages:aiHist.slice(-11)})}); // ganjil: riwayat selalu diawali pesan user
  const d=await r.json().catch(()=>({}));
  if(!r.ok||!d.text)throw r.status;
  aiHist.push({role:'model',text:d.text});
  b.innerHTML=mdLite(d.text)+'<br><small>— AXIOM AI · Gemini</small>';
 }catch(status){
  aiHist.pop(); // pertanyaan yang gagal tidak ikut riwayat
  b.innerHTML=status===429?'Terlalu banyak pertanyaan dalam semenit. Tunggu sebentar, lalu coba lagi.'
   :aiReply(q).replace('— asisten lokal','— AI online tidak tersedia, memakai asisten lokal');
 }
 $('aiMsgs').scrollTop=1e9}
 $('aiChips').innerHTML=['Jelaskan konsepnya','Rumus kunci','Celah ganda Young','Lapisan tipis & Cincin Newton']
 .map(c=>`<button>${c}</button>`).join('');
 [...$('aiChips').children].forEach(b=>b.onclick=()=>{$('aiIn').value=b.textContent;aiSend()});

/* ================= RIWAYAT PER EKSPERIMEN ================= */
const HISTCOLS={
 DATAR:{params:[['s (m)',p=>fmt(p.s,1)],['h (m)',p=>fmt(p.h,1)],['D (cm)',p=>p.D]],
  result:p=>`Benda h = ${fmt(p.h,1)} m di s = ${fmt(p.s,1)} m dari cermin datar → bayangan MAYA, TEGAK, SAMA BESAR (s′ = ${fmt(p.s,1)} m, h′ = ${fmt(p.h,1)} m).`},
 BAUR:{params:[['i (°)',p=>fmt(p.i,0)],['Kekasaran (%)',p=>fmt(p.rough,0)]],
  result:p=>`Kekasaran ${p.rough}% → sebaran pantul ±${fmt(p.rough/100*60,0)}° di sekitar θᵣ = ${fmt(p.i,0)}° (${p.rough<10?'specular':'difus'}).`},
 CEKUNG:{params:[['R (m)',p=>fmt(p.R,1)],['s (m)',p=>fmt(p.s,1)],['h (m)',p=>fmt(p.h,1)]],
  result:p=>{const c=curvedCalc(p,false);
   return c.inf?`s = f = ${fmt(p.R/2,2)} m → sinar pantul sejajar (s′ = ∞).`:`Cermin cekung f = ${fmt(c.fAbs,2)} m, s = ${fmt(p.s,1)} m → s′ = ${fmt(c.sPrime,2)} m (${c.real?'nyata':'maya'}, ${c.tegak?'tegak':'terbalik'}, ${c.size}, M = ${fmt(c.M,3)}).`}},
 CEMBUNG:{params:[['R (m)',p=>fmt(p.R,1)],['s (m)',p=>fmt(p.s,1)],['h (m)',p=>fmt(p.h,1)]],
  result:p=>{const c=curvedCalc(p,true);
   return`Cermin cembung f = −${fmt(c.fAbs,2)} m, s = ${fmt(p.s,1)} m → s′ = ${fmt(c.sPrime,2)} m (maya, tegak, diperkecil, M = ${fmt(c.M,3)}).`}},
 KALEIDO:{params:[['θ (°)',p=>p.theta],['Jarak (%)',p=>p.dist],['Ukuran',p=>p.hh]],
  result:p=>`Dua cermin bersudut θ = ${p.theta}° → n = ${kaleidoN(p.theta)} bayangan.`},
 SNELLIUS:{params:[['n₁',p=>fmt(p.n1,2)],['n₂',p=>fmt(p.n2,2)],['θ₁ (°)',p=>fmt(p.i,0)]],
  result:p=>{const c=snellCalc(p);
   return c.tir?`n₁ = ${fmt(c.n1,2)} → n₂ = ${fmt(c.n2,2)} pada θ₁ = ${fmt(c.th1,0)}° (> θc = ${fmt(c.thC,1)}°) → Pemantulan Internal Total (TIR).`
    :`n₁ = ${fmt(c.n1,2)} → n₂ = ${fmt(c.n2,2)}, θ₁ = ${fmt(c.th1,0)}° → θ₂ = ${fmt(c.th2,2)}° (${c.n2>c.n1?'mendekati':'menjauhi'} normal).`}},
 PRISMA:{params:[['β (°)',p=>p.beta],['n',p=>fmt(p.n,2)],['θ₁ (°)',p=>fmt(p.i,0)]],
  result:p=>{const c=prismCalc(p);
   return c.tir?`Prisma β = ${c.beta}°, n = ${fmt(c.n,2)}, θ₁ = ${fmt(c.th1,0)}° → TIR di sisi keluar prisma.`
    :`Prisma β = ${c.beta}°, n = ${fmt(c.n,2)}, θ₁ = ${fmt(c.th1,0)}° → θ₂ = ${fmt(c.th2,2)}°, deviasi δ = ${fmt(c.dev,2)}° (δmin = ${fmt(c.devMin,2)}°).`}},
 LENSA_CEMBUNG:{params:[['f (m)',p=>fmt(p.f,1)],['s (m)',p=>fmt(p.s,1)],['h (m)',p=>fmt(p.h,1)]],
  result:p=>{const c=lensCalc(p,false);
   return c.inf?`Lensa cembung s = f = ${fmt(p.f,1)} m → sinar bias sejajar (s′ = ∞).`:`Lensa cembung f = +${fmt(c.fAbs,1)} m, s = ${fmt(p.s,1)} m → s′ = ${fmt(c.sPrime,2)} m (${c.real?'nyata':'maya'}, ${c.tegak?'tegak':'terbalik'}, ${c.size}, M = ${fmt(c.M,3)}).`}},
 LENSA_CEKUNG:{params:[['|f| (m)',p=>fmt(p.f,1)],['s (m)',p=>fmt(p.s,1)],['h (m)',p=>fmt(p.h,1)]],
  result:p=>{const c=lensCalc(p,true);
   return`Lensa cekung f = −${fmt(c.fAbs,1)} m, s = ${fmt(p.s,1)} m → s′ = ${fmt(c.sPrime,2)} m (maya, tegak, diperkecil, M = ${fmt(c.M,3)}).`}},
 CELAH_TUNGGAL:{params:[['a (mm)',p=>fmt(p.a,2)],['λ (nm)',p=>p.lam],['L (m)',p=>fmt(p.L,1)]],
  result:p=>{const c=singleSlitCalc(p);
   return c.y1_mm!==null?`Celah a = ${fmt(c.a_mm,2)} mm, λ = ${c.lam_nm} nm, L = ${fmt(c.L,1)} m → gelap ke-1 di y₁ = ${fmt(c.y1_mm,2)} mm (lebar terang pusat ${fmt(c.width_mm,2)} mm).`:'Pita gelap ke-1 tidak terbentuk (λ ≥ a).'}},
 KISI_DIFRAKSI:{params:[['N (grs/mm)',p=>p.N],['λ (nm)',p=>p.lam],['L (m)',p=>fmt(p.L,1)]],
  result:p=>{const c=gratingCalc(p),o1=c.orders[1];
   return`Kisi N = ${c.N} grs/mm (d = ${fmt(c.d_um,2)} μm), λ = ${c.lam_nm} nm → ${c.mMax} orde terang`+(o1?`, orde 1 pada θ₁ = ${fmt(o1.th,2)}° (y₁ = ${fmt(o1.y_cm,2)} cm).`:'.')}},
 SPEKTROMETER_KISI:{params:[['N (grs/mm)',p=>p.N],['L (m)',p=>fmt(p.L,1)],['Orde m',p=>p.mOrd]],
  result:p=>{const c=spectroCalc(p);
   return`Spektrometer N = ${c.N} grs/mm, orde m = ${c.mOrd} → lebar spektrum Δy = ${c.fullVis?fmt(c.dy_cm,2)+' cm':'terpotong'} (${c.overlap?'tumpang tindih':'terpisah'}).`}},
 CELAH_GANDA:{params:[['d (mm)',p=>fmt(p.d,2)],['λ (nm)',p=>p.lam],['L (m)',p=>fmt(p.L,1)]],
  result:p=>{const c=youngCalc(p);
   return`Celah ganda d = ${fmt(c.d_mm,2)} mm, λ = ${c.lam_nm} nm, L = ${fmt(c.L,1)} m → jarak antar frinji Δy = ${fmt(c.dy_mm,2)} mm (gelap ke-1 di ${fmt(c.dy_mm*0.5,2)} mm).`}},
 LAPISAN_TIPIS:{params:[['n',p=>fmt(p.nf,2)],['d (nm)',p=>p.d],['λ (nm)',p=>p.lam],['θ₁ (°)',p=>p.i]],
  result:p=>{const c=thinFilmCalc(p);
   return`Lapisan n = ${fmt(c.nf,2)}, tebal d = ${c.d_nm} nm, λ = ${c.lam_nm} nm → beda lintasan 2nd cos r = ${fmt(c.opd_nm,1)} nm (${c.state}).`}},
 CINCIN_NEWTON:{params:[['R (m)',p=>fmt(p.R,1)],['λ (nm)',p=>p.lam],['n celah',p=>fmt(p.n,2)]],
  result:p=>{const c=newtonCalc(p);
   return`Cincin Newton R = ${fmt(c.R,1)} m, λ = ${c.lam_nm} nm, n = ${fmt(c.n,2)} → cincin gelap ke-1 di r₁ = ${fmt(c.rDark1_mm,2)} mm, ke-2 di r₂ = ${fmt(c.rDark2_mm,2)} mm.`}}};

export function addHist(){
 const e=S.exp,hc=HISTCOLS[e];
 const snap={...P()};
 const res=hc&&hc.result?hc.result(snap):'';
 const R=S.histBy[e]||[];
 R.unshift({ts:new Date().toLocaleString('id-ID'),p:snap,res});
 if(R.length>60)R.pop();
 S.histBy[e]=R;store.set('histBy',S.histBy);renderHist()}
export function renderHist(){
 const el=$('hExp'),th=$('hHead'),tb=$('hBody');
 if(!el||!th||!tb)return;
 const cols=(HISTCOLS[S.exp]||{params:[]}).params;
 const R=S.histBy[S.exp]||[];
 el.textContent=EXPS[S.exp].short;
 th.innerHTML='<tr><th>WAKTU</th>'+cols.map(c=>`<th>${c[0]}</th>`).join('')+'<th>HASIL</th></tr>';
 tb.innerHTML=R.length?R.map(r=>
  `<tr><td>${r.ts}</td>${cols.map(c=>`<td>${c[1](r.p)}</td>`).join('')}
   <td style="max-width:280px;text-align:left;line-height:1.6">${r.res}</td></tr>`).join('')
  :'<tr><td colspan="99" style="color:var(--dim)">Belum ada riwayat untuk eksperimen ini.</td></tr>'}
export function expHist(){
 const e=S.exp,cols=(HISTCOLS[e]||{params:[]}).params,R=S.histBy[e]||[];
 if(!R.length)return toast('Riwayat kosong');
 dlCSV('axiom_riwayat_'+e.toLowerCase()+'.csv',
  ['waktu;'+cols.map(c=>c[0]).join(';')+';hasil',
   ...R.map(r=>`"${r.ts}";${cols.map(c=>c[1](r.p)).join(';')};"${r.res}"`)])}
export function clrHist(){S.histBy[S.exp]=[];store.set('histBy',S.histBy);renderHist();toast('Riwayat '+S.exp+' dihapus')}
renderHist();