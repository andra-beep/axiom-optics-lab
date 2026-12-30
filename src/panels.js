/* ============================================================
   AXIOM | panels.js — grafik, solver, AI, data & riwayat
   ============================================================ */
import katex from 'katex';
import {$,fmt,tirTeks,clamp,DEG,store,sfx,toast} from './core.js';
import {MODULES,EXPS,EXPIDS,CONCEPT} from './config.js';
import {mountChat} from './ai.js';
import {LANG,t,tr} from './i18n.js';
import {S,P,hideF,hidden,hideTc} from './state.js';
import {curvedCalc,snellCalc,prismCalc,lensCalc,wavelengthToHex,singleSlitCalc,gratingCalc,spectroCalc,youngCalc,thinFilmCalc,newtonCalc,lupCalc,LUP_STATE,microCalc,teleCalc,TELE_JENIS,obscuraCalc,OBS_KET} from './physics.js';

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
 if(tab==='ai')labChat.focus();if(tab==='riwayat'){renderDataTable();renderHist()}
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
 c.fillText(t(xl)+' vs '+t(yl)+' · '+pts.length+' data',L+6,T+4);
 if(!pts.length){c.fillStyle='rgba(148,166,195,.6)';c.textAlign='center';c.font='10px JetBrains Mono';
  c.fillText('Klik Catat Data untuk menambah titik',W/2,H/2)}}
export function drawCharts(){
 const e=S.exp,p=P();
 if(e==='DATAR'){
  $('gStats').innerHTML=
   `<div class="stat"><small>|s′| = s</small><b style="color:var(--ok)">${fmt(p.s,1)} m</b></div>
    <div class="stat"><small>h′ = h</small><b style="color:var(--acc2)">${fmt(p.h,1)} m</b></div>
    <div class="stat"><small>SIFAT</small><b style="color:var(--warn)">MAYA·TEGAK</b></div>`;
  scatterChart($('ch1'),'s (m)','|s′| (m)',10,0,10,x=>x,
   S.rows.DATAR.map(r=>({x:r.s,y:r.sp})));
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.6)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText('Tabel data lengkap tersedia di tab DATA',W/2,H/2)}}
 else if(e==='SNELLIUS'){
  const sc=snellCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>n₁ / n₂</small><b style="color:var(--ok)">${hidden('n2')?'?':fmt(sc.n1/sc.n2,2)}</b></div>
    <div class="stat"><small>θ₂ BIAS</small><b style="color:${sc.tir?'var(--bad)':'var(--warn)'}">${sc.tir?t('PANTUL TOTAL'):fmt(sc.th2,1)+'°'}</b></div>
    <div class="stat"><small>θc KRITIS</small><b style="color:var(--acc2)">${hideTc()?'?':sc.thC!==null?fmt(sc.thC,1)+'°':'-'}</b></div>`;
  scatterChart($('ch1'),'sin θ₁','sin θ₂',1,0,1,hidden('n2')?null:x=>{const y=(sc.n1/sc.n2)*x;return y<=1?y:null},S.pts.SNELLIUS);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.65)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText(hidden('n2')?t('Gradien garis = n₁/n₂, cari n₂ dari datamu'):t('Gradien garis')+' = n₁/n₂ = '+fmt(sc.n1/sc.n2,3),W/2,H/2)}}
 else if(e==='PRISMA'){
  const pc=prismCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>β · n</small><b style="color:var(--ok)">${pc.beta}° · ${fmt(pc.n,2)}</b></div>
    <div class="stat"><small>DEVIASI δ</small><b style="color:var(--warn)">${pc.tir?t('PANTUL TOTAL'):fmt(pc.dev,1)+'°'}</b></div>
    <div class="stat"><small>δ MINIMUM</small><b style="color:var(--acc2)">${pc.devMin!==null?fmt(pc.devMin,1)+'°':'-'}</b></div>`;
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
   c.fillText(t('M vs s (asimtot di s = f)')+' · '+S.ptsM[e].length+' data',L+6,T+4)}}
 else if(e==='LUP'){
  const c=lupCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>M = Sn/s</small><b style="color:var(--warn)">${c.Ma===null?'-':fmt(c.Ma,2)+'×'}</b></div>
    <div class="stat"><small>M TANPA AKOMODASI</small><b style="color:var(--ok)">${fmt(c.Mtanpa,2)}×</b></div>
    <div class="stat"><small>M AKOMODASI MAKS</small><b style="color:var(--acc2)">${fmt(c.Mmaks,2)}×</b></div>`;
  scatterChart($('ch1'),'1/s (cm⁻¹)','M',1,0,c.Sn,x=>c.Sn*x,S.pts.LUP);
  const F2=chartFrame($('ch2'));
  if(F2){const{c:g,W,H,L,R,T,B}=F2;g.clearRect(0,0,W,H);axes(g,W,H,L,R,T,B);
   const fmin=2,fmax=15,Mmax=c.Sn/fmin+1;
   const X=f=>L+(f-fmin)/(fmax-fmin)*(W-L-R),Y=m=>(H-B)-clamp(m/Mmax,0,1)*(H-T-B);
   g.textAlign='center';for(let f=fmin;f<=fmax;f+=3.25)g.fillText(fmt(f,1),X(f),H-7);
   g.textAlign='right';for(let i=0;i<=4;i++)g.fillText(fmt(Mmax*i/4,0),L-5,Y(Mmax*i/4)+3);
   [[1,'#9D7BFF'],[0,'rgba(65,232,165,.8)']].forEach(([k,col])=>{
    g.strokeStyle=col;g.lineWidth=1.6;g.beginPath();
    for(let f=fmin;f<=fmax;f+=.1){const m=c.Sn/f+k;f===fmin?g.moveTo(X(f),Y(m)):g.lineTo(X(f),Y(m))}
    g.stroke()});
   if(c.Ma!==null){g.fillStyle=accCol();g.shadowColor=accCol();g.shadowBlur=6;
    g.beginPath();g.arc(X(c.f),Y(c.Ma),4.4,0,7);g.fill();g.shadowBlur=0}
   g.textAlign='left';g.font='9px JetBrains Mono';
   g.fillStyle='#9D7BFF';g.fillText('Sn/f + 1 '+t('(akomodasi maks.)'),L+6,T+4);
   g.fillStyle='rgba(65,232,165,.9)';g.fillText('Sn/f '+t('(tanpa akomodasi)'),L+6,T+16);
   g.fillStyle='rgba(148,166,195,.9)';g.textAlign='right';g.fillText(t('M vs f'),W-R-4,T+4)}}
 else if(e==='MIKROSKOP'){
  const c=microCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>Mob</small><b style="color:var(--warn)">${c.ok?fmt(c.Mob,2)+'×':'-'}</b></div>
    <div class="stat"><small>Mok</small><b style="color:var(--acc2)">${fmt(c.ok?c.Mok:c.Sn/c.fok,2)}×</b></div>
    <div class="stat"><small>M TOTAL</small><b style="color:var(--ok)">${c.ok?fmt(c.M,1)+'×':'-'}</b></div>`;
  scatterChart($('ch1'),'sob (cm)','Mob',3,0,10,hidden('fob')?null:x=>x>c.fob?c.fob/(x-c.fob):null,S.pts.MIKROSKOP);
  const F2=chartFrame($('ch2'));
  if(F2){const{c:g,W,H,L,R,T,B}=F2;g.clearRect(0,0,W,H);axes(g,W,H,L,R,T,B);
   const fmin=2,fmax=8,Mmax=c.Sn/fmin+1;
   const X=f=>L+(f-fmin)/(fmax-fmin)*(W-L-R),Y=m=>(H-B)-clamp(m/Mmax,0,1)*(H-T-B);
   g.textAlign='center';for(let f=fmin;f<=fmax;f+=1.5)g.fillText(fmt(f,1),X(f),H-7);
   g.textAlign='right';for(let i=0;i<=4;i++)g.fillText(fmt(Mmax*i/4,0),L-5,Y(Mmax*i/4)+3);
   [[1,'#9D7BFF'],[0,'rgba(65,232,165,.8)']].forEach(([k,col])=>{
    g.strokeStyle=col;g.lineWidth=1.6;g.beginPath();
    for(let f=fmin;f<=fmax+1e-9;f+=.05){const m=c.Sn/f+k;f===fmin?g.moveTo(X(f),Y(m)):g.lineTo(X(f),Y(m))}
    g.stroke()});
   if(c.ok){g.fillStyle=accCol();g.shadowColor=accCol();g.shadowBlur=6;
    g.beginPath();g.arc(X(c.fok),Y(c.Mok),4.4,0,7);g.fill();g.shadowBlur=0}
   g.textAlign='left';g.font='9px JetBrains Mono';
   g.fillStyle='#9D7BFF';g.fillText('Sn/fok + 1 '+t('(akomodasi maks.)'),L+6,T+4);
   g.fillStyle='rgba(65,232,165,.9)';g.fillText('Sn/fok '+t('(tanpa akomodasi)'),L+6,T+16);
   g.fillStyle='rgba(148,166,195,.9)';g.textAlign='right';g.fillText('Mok vs fok',W-R-4,T+4)}}
 else if(e==='OBSCURA'){
  const c=obscuraCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>h′</small><b style="color:var(--acc2)">${fmt(Math.abs(c.hp),2)} cm</b></div>
    <div class="stat"><small>B</small><b style="color:var(--warn)">${fmt(c.B,2)} mm</b></div>
    <div class="stat"><small>D opt</small><b style="color:var(--ok)">${fmt(c.Dopt,2)} mm</b></div>`;
  scatterChart($("ch1"),"s′/s","h′/h",2,0,2,x=>x,S.pts.OBSCURA);
  const F2=chartFrame($('ch2'));
  if(F2){const{c:g,W,H,L,R,T,B}=F2;g.clearRect(0,0,W,H);axes(g,W,H,L,R,T,B);
   const Bat=D=>obscuraCalc({...p,D}).B,Dmax=3,Bmax=Math.max(Bat(.2),Bat(Dmax))*1.1;
   const X=D=>L+D/Dmax*(W-L-R),Y=b=>(H-B)-clamp(b/Bmax,0,1)*(H-T-B);
   g.textAlign='center';for(let D=0;D<=Dmax;D+=.5)g.fillText(fmt(D,1),X(D),H-7);
   g.textAlign='right';for(let i=0;i<=4;i++)g.fillText(fmt(Bmax*i/4,1),L-5,Y(Bmax*i/4)+3);
   g.strokeStyle='#9D7BFF';g.lineWidth=1.6;g.beginPath();
   for(let D=.1;D<=Dmax+1e-9;D+=.02){D<.11?g.moveTo(X(D),Y(Bat(D))):g.lineTo(X(D),Y(Bat(D)))}g.stroke();
   g.strokeStyle='rgba(65,232,165,.6)';g.setLineDash([4,4]);g.beginPath();g.moveTo(X(c.Dopt),T);g.lineTo(X(c.Dopt),H-B);g.stroke();g.setLineDash([]);
   g.fillStyle=accCol();g.shadowColor=accCol();g.shadowBlur=6;g.beginPath();g.arc(X(c.D),Y(c.B),4.4,0,7);g.fill();g.shadowBlur=0;
   g.font='9px JetBrains Mono';g.textAlign='left';g.fillStyle='#9D7BFF';g.fillText(t('buram B (mm) vs D (mm)'),L+6,T+4);
   g.fillStyle='rgba(65,232,165,.9)';g.fillText('D opt = '+fmt(c.Dopt,2)+' mm',L+6,T+16)}}
 else if(e==='TEROPONG'){
  const c=teleCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>M</small><b style="color:var(--warn)">${c.ok?fmt(c.M,1)+'×':'-'}</b></div>
    <div class="stat"><small>fob/fok</small><b style="color:var(--acc2)">${fmt(c.fob/c.fok,1)}</b></div>
    <div class="stat"><small>d</small><b style="color:var(--ok)">${c.ok?fmt(c.d,1)+' cm':'-'}</b></div>`;
  scatterChart($('ch1'),'fob/fok','M',50,0,60,x=>x,S.pts.TEROPONG);
  const F2=chartFrame($('ch2'));
  if(F2){const{c:g,W,H,L,R,T,B}=F2;g.clearRect(0,0,W,H);axes(g,W,H,L,R,T,B);
   const ks=['bintang','bumi','panggung'],ds=ks.map(j=>teleCalc({...p,jenis:j})),dmax=Math.max(...ds.map(o=>o.ok?o.d:0),1)*1.15;
   const bw=(W-L-R)/3,Y=v=>(H-B)-v/dmax*(H-T-B);
   g.textAlign='right';for(let i=0;i<=4;i++)g.fillText(fmt(dmax*i/4,0),L-5,Y(dmax*i/4)+3);
   ds.forEach((o,i)=>{const x=L+bw*i+bw*.2,on=ks[i]===c.jenis;
    g.fillStyle=on?accCol():'rgba(148,166,195,.35)';if(o.ok)g.fillRect(x,Y(o.d),bw*.6,(H-B)-Y(o.d));
    g.fillStyle='rgba(148,166,195,.9)';g.textAlign='center';g.fillText(t(['Bintang','Bumi','Panggung'][i]),x+bw*.3,H-7);
    if(o.ok){g.fillStyle='rgba(237,242,252,.85)';g.fillText(fmt(o.d,1),x+bw*.3,Y(o.d)-4)}});
   g.textAlign='right';g.fillStyle='rgba(148,166,195,.9)';g.fillText(t('panjang d (cm)'),W-R-4,T+4)}}
 else if(e==='CELAH_TUNGGAL'){
  const sc=singleSlitCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>CELAH a</small><b style="color:var(--ok)">${fmt(sc.a_mm,2)} mm</b></div>
    <div class="stat"><small>JARAK y₁</small><b style="color:var(--warn)">${sc.y1_mm!==null?fmt(sc.y1_mm,2)+' mm':'-'}</b></div>
    <div class="stat"><small>2y₁ PUSAT</small><b style="color:var(--acc2)">${sc.width_mm!==null?fmt(sc.width_mm,2)+' mm':'-'}</b></div>`;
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
   c.fillText(t('Profil Intensitas')+' I/I₀ = (sin β / β)² (λ = '+sc.lam_nm+' nm)',L+6,T+4)}}
 else if(e==='KISI_DIFRAKSI'){
  const gc=gratingCalc(p),o1=gc.orders[1];
  $('gStats').innerHTML=
   `<div class="stat"><small>KONSTANTA d</small><b style="color:var(--ok)">${fmt(gc.d_um,2)} μm</b></div>
    <div class="stat"><small>θ₁ ORDE 1</small><b style="color:var(--warn)">${o1?fmt(o1.th,2)+'°':'-'}</b></div>
    <div class="stat"><small>ORDE MAKS</small><b style="color:var(--acc2)">${gc.mMax}</b></div>`;
  const slope=(gc.lam_nm*1e-9)/gc.d_m;
  scatterChart($('ch1'),'orde m','sin θₘ',6,0,1,hidden('lam')?null:x=>slope*x<=1?slope*x:null,S.pts.KISI_DIFRAKSI);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H}=F2;c.clearRect(0,0,W,H);
   c.fillStyle='rgba(148,166,195,.7)';c.textAlign='center';c.font='10px JetBrains Mono';
   c.fillText(hidden('lam')?t('Gradien garis = λ / d, cari λ dari datamu'):t('Gradien garis')+' = λ / d = '+fmt(slope,4),W/2,H/2)}}
 else if(e==='SPEKTROMETER_KISI'){
  const spc=spectroCalc(p);
  $('gStats').innerHTML=
   `<div class="stat"><small>KISI · ORDE</small><b style="color:var(--ok)">${spc.N} · m=${spc.mOrd}</b></div>
    <div class="stat"><small>LEBAR Δy</small><b style="color:var(--warn)">${spc.fullVis?fmt(spc.dy_cm,2)+' cm':'-'}</b></div>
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
  scatterChart($('ch1'),'radius lensa R (m)','r₁² (mm²)',4,0,4,hidden('n')?null:x=>slope*x,S.pts.CINCIN_NEWTON);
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
   c.fillText('Intensitas Radial I(r), pusat selalu gelap',L+6,T+4)}}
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
  const yb=hideF()?.6:Math.max(Math.abs(1/fT)*1.4,.4); // skala tetap agar sumbu tak membocorkan f
  scatterChart($('ch1'),'1/s','1/s′',2,yb*-1.2,yb*1.2,hideF()?null:x=>1/fT-x,S.pts[e]);
  const F2=chartFrame($('ch2'));
  if(F2){const{c,W,H,L,R,T,B}=F2;c.clearRect(0,0,W,H);axes(c,W,H,L,R,T,B);
   const smax=30,Mlim=Math.max(Math.abs(cc.inf?5:cc.M)*2,5);
   const X=x=>L+clamp(x,.5,smax)/smax*(W-L-R);
   const Yc=m=>(H-B)-clamp(m,-Mlim,Mlim)/Mlim*(H-T-B);
   c.setLineDash([2,5]);c.strokeStyle='rgba(255,255,255,.18)';
   c.beginPath();c.moveTo(L,Yc(0));c.lineTo(W-R,Yc(0));c.stroke();c.setLineDash([]);
   const fs=convex?-p.R/2:p.R/2;
   c.strokeStyle=hideF()?'transparent':'rgba(65,232,165,.55)';c.lineWidth=1.5;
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
   c.fillText(t('M vs s (asimtot di s = f)')+' · '+S.ptsM[e].length+' data',L+6,T+4)}}}
export function dlCSV(name,rows){const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['﻿'+rows.join('\n')],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();toast(t('Diunduh: {f}',{f:name}))}
export function expGraph(){
 const e=S.exp,R=S.rows[e]||[];if(!R.length)return toast(t('Belum ada data'));
 let rows=null;
 if(e==='DATAR')rows=[t('no;s_m;sp_m;h_m;hp_m;sifat'),...R.map(r=>`${r.n};${fmt(r.s,1)};${fmt(r.sp,1)};${fmt(r.h,1)};${fmt(r.hp,1)};${r.sifat}`)];
 else if(e==='SNELLIUS')rows=[t('no;n1;n2;theta1;theta2;keterangan'),...R.map(r=>`${r.n};${r.n1};${r.n2??'?'};${r.th1};${tirTeks(r.th2)};${r.ket}`)];
 else if(e==='PRISMA')rows=[t('no;beta;n;theta1;theta2;deviasi'),...R.map(r=>`${r.n};${r.beta};${r.nKaca};${r.th1};${tirTeks(r.th2)};${tirTeks(r.dev)}`)];
 else if(e==='LUP')rows=[t('no;f_cm;s_cm;Sn_cm;jarak_bayangan_cm;M;keadaan_mata'),...R.map(r=>`${r.n};${fmt(r.f,1)};${fmt(r.s,2)};${fmt(r.Sn,0)};${r.x==null?'inf':fmt(r.x,1)};${fmt(r.M,2)};${r.mata}`)];
 else if(e==='OBSCURA')rows=[t('no;h_cm;s_cm;s_aksen_cm;h_aksen_cm;M;D_mm;buram_mm;ketajaman'),...R.map(r=>`${r.n};${fmt(r.h,0)};${fmt(r.s,0)};${fmt(r.sp,0)};${fmt(r.hp,2)};${fmt(r.M,3)};${fmt(r.D,1)};${fmt(r.B,2)};${r.ket}`)];
 else if(e==='TEROPONG')rows=[t('no;jenis;fob_cm;fok_cm;sok_cm;d_cm;M;mode;bayangan'),...R.map(r=>`${r.n};${r.jenis};${fmt(r.fob,0)};${fmt(r.fok,1)};${fmt(r.sok,2)};${fmt(r.d,2)};${fmt(r.M,1)};${r.mode};${r.bay}`)];
 else if(e==='MIKROSKOP')rows=[t('no;fob_cm;fok_cm;sob_cm;spob_cm;d_cm;Mob;Mok;M;mode'),...R.map(r=>`${r.n};${r.fob==null?'?':fmt(r.fob,1)};${fmt(r.fok,1)};${fmt(r.sob,1)};${fmt(r.spob,2)};${fmt(r.d,2)};${fmt(r.Mob,2)};${fmt(r.Mok,2)};${fmt(r.M,1)};${r.mode}`)];
 else if(e==='CELAH_TUNGGAL')rows=[t('no;a_mm;lam_nm;L_m;y1_mm;lebar_pusat_mm'),...R.map(r=>`${r.n};${r.a};${r.lam};${r.L};${r.y1};${r.lebar}`)];
 else if(e==='KISI_DIFRAKSI')rows=[t('no;N_grs_mm;d_um;lam_nm;theta1;y1'),...R.map(r=>`${r.n};${r.N};${r.d_um};${r.lam??'?'};${r.th1};${r.y1}`)];
 else if(e==='SPEKTROMETER_KISI')rows=[t('no;N_grs_mm;orde_m;theta_ungu;theta_merah;lebar_pita'),...R.map(r=>`${r.n};${r.N};${r.m};${r.thV};${r.thR};${r.dy}`)];
 else if(e==='CELAH_GANDA')rows=[t('no;d_mm;lam_nm;L_m;dy_mm;yg1_mm'),...R.map(r=>`${r.n};${r.d};${r.lam};${r.L};${r.dy};${r.yg1}`)];
 else if(e==='LAPISAN_TIPIS')rows=[t('no;n;d_nm;lam_nm;opd_nm;status'),...R.map(r=>`${r.n};${r.nf};${r.d};${r.lam};${r.opd};${r.status}`)];
 else if(e==='CINCIN_NEWTON')rows=[t('no;R_m;lam_nm;n_medium;r1_mm;r2_mm'),...R.map(r=>`${r.n};${r.R};${r.lam};${r.nMed??'?'};${r.r1};${r.r2}`)];
 else rows=[t('no;s_m;sp_m;M;sifat'),...R.map(r=>`${r.n};${fmt(r.s,1)};${fmt(r.sp,2)};${fmt(r.M,3)};${r.sifat}`)];
 dlCSV('axiom_data_'+e.toLowerCase()+'.csv',rows)}

/* ================= TABEL DATA PERCOBAAN ================= */
const DATACOLS=tr({
 DATAR:[['s (m)',r=>fmt(r.s,1)],['|s′| (m)',r=>fmt(r.sp,1)],['h (m)',r=>fmt(r.h,1)],["h′ (m)",r=>fmt(r.hp,1)],['Sifat Bayangan',r=>r.sifat]],
 CEKUNG:[['s (m)',r=>fmt(r.s,1)],["s′ (m)",r=>fmt(r.sp,2)],['M',r=>fmt(r.M,3)],['Sifat Bayangan',r=>r.sifat]],
 CEMBUNG:[['s (m)',r=>fmt(r.s,1)],["s′ (m)",r=>fmt(r.sp,2)],['M',r=>fmt(r.M,3)],['Sifat Bayangan',r=>r.sifat]],
 SNELLIUS:[['n₁',r=>fmt(r.n1,2)],['n₂',r=>r.n2==null?'?':fmt(r.n2,2)],['θ₁ (°)',r=>r.th1],['θ₂',r=>tirTeks(r.th2)],['Keterangan',r=>r.ket]],
 PRISMA:[['β (°)',r=>r.beta],['n',r=>fmt(r.nKaca,2)],['θ₁ (°)',r=>r.th1],['θ₂',r=>tirTeks(r.th2)],['Deviasi δ',r=>tirTeks(r.dev)]],
 LENSA_CEMBUNG:[['s (m)',r=>fmt(r.s,1)],["s′ (m)",r=>fmt(r.sp,2)],['M',r=>fmt(r.M,3)],['Sifat Bayangan',r=>r.sifat]],
 LENSA_CEKUNG:[['s (m)',r=>fmt(r.s,1)],["s′ (m)",r=>fmt(r.sp,2)],['M',r=>fmt(r.M,3)],['Sifat Bayangan',r=>r.sifat]],
 LUP:[['f (cm)',r=>fmt(r.f,1)],['s (cm)',r=>fmt(r.s,2)],['Bayangan (cm)',r=>r.x==null?'∞':fmt(r.x,1)],['M',r=>fmt(r.M,2)+'×'],['Mata',r=>r.mata]],
 OBSCURA:[['s (cm)',r=>fmt(r.s,0)],["s′ (cm)",r=>fmt(r.sp,0)],["h′ (cm)",r=>fmt(r.hp,2)],['D (mm)',r=>fmt(r.D,1)],['B (mm)',r=>fmt(r.B,2)],['Ketajaman',r=>r.ket]],
 TEROPONG:[['Jenis',r=>r.jenis],['fob (cm)',r=>fmt(r.fob,0)],['fok (cm)',r=>fmt(r.fok,1)],['d (cm)',r=>fmt(r.d,2)],['M',r=>fmt(r.M,1)+'×'],['Bayangan',r=>r.bay]],
 MIKROSKOP:[['sob (cm)',r=>fmt(r.sob,1)],['d (cm)',r=>fmt(r.d,2)],['Mob',r=>fmt(r.Mob,2)+'×'],['Mok',r=>fmt(r.Mok,2)+'×'],['M',r=>fmt(r.M,1)+'×'],['Mode',r=>r.mode]],
 CELAH_TUNGGAL:[['a (mm)',r=>fmt(r.a,2)],['λ (nm)',r=>r.lam],['L (m)',r=>fmt(r.L,1)],['y₁ (mm)',r=>r.y1],['2y₁ (mm)',r=>r.lebar]],
 KISI_DIFRAKSI:[['N (grs/mm)',r=>r.N],['d (μm)',r=>r.d_um],['λ (nm)',r=>r.lam],['θ₁',r=>r.th1],['y₁',r=>r.y1]],
 SPEKTROMETER_KISI:[['N (grs/mm)',r=>r.N],['Orde m',r=>r.m],['θ Ungu',r=>r.thV],['θ Merah',r=>r.thR],['Lebar Δy',r=>r.dy]],
 CELAH_GANDA:[['d (mm)',r=>fmt(r.d,2)],['λ (nm)',r=>r.lam],['L (m)',r=>fmt(r.L,1)],['Δy (mm)',r=>r.dy],['y_g1 (mm)',r=>r.yg1]],
 LAPISAN_TIPIS:[['n',r=>r.nf],['d (nm)',r=>r.d],['λ (nm)',r=>r.lam],['2nd cos r',r=>r.opd+' nm'],['Status',r=>r.status]],
 CINCIN_NEWTON:[['R (m)',r=>r.R],['λ (nm)',r=>r.lam],['n celah',r=>r.nMed],['r₁ gelap (mm)',r=>r.r1],['r₂ gelap (mm)',r=>r.r2]]});
export function renderDataTable(){
 const el=$('dtExp'),th=$('dtHead'),tb=$('dtBody');
 if(!el||!th||!tb)return;
 const e=S.exp,cols=DATACOLS[e]||[],R=S.rows[e]||[];
 el.textContent=EXPS[e].short;
 th.innerHTML='<tr><th>#</th>'+cols.map(c=>`<th>${c[0]}</th>`).join('')+'</tr>';
 tb.innerHTML=R.length?R.map((r,i)=>`<tr><td>${r.n||i+1}</td>${cols.map(c=>`<td>${c[1](r)}</td>`).join('')}</tr>`).join('')
  :`<tr><td colspan="${cols.length+1}" style="color:var(--dim)">Belum ada data. Tekan Catat Data.</td></tr>`}
export function expData(){
 const e=S.exp,cols=DATACOLS[e]||[],R=S.rows[e]||[];
 if(!R.length)return toast(t('Tabel data kosong'));
 dlCSV('axiom_tabel_'+e.toLowerCase()+'.csv',
  ['no;'+cols.map(c=>c[0]).join(';'),
   ...R.map(r=>`${r.n};${cols.map(c=>c[1](r)).join(';')}`)])}
export function clrData(){
 S.rows[S.exp]=[];
 store.set('rows_v2',S.rows);
 renderDataTable();
 dispatchEvent(new Event('axiom:data-changed'));
 toast(t('Tabel data {e} dihapus',{e:EXPS[S.exp].short}));
}

/* ================= SOLVER ================= */
// koma desimal 2{,}44 hanya untuk Bahasa Indonesia
const tex=x=>katex.renderToString(LANG==='id'?x:x.replace('{,}','.'),{throwOnError:false});
const eqRows=f=>f.map(([l,x])=>`<div class="eqRow"><small>${t(l)}</small>${tex(x)}</div>`).join('');
export function renderCalc(){
 const c=EXPS[S.exp].calc;
 $('calcForm').innerHTML=eqRows(c.f);
 $('calcInputs').innerHTML=c.ins.map(i=>`
  <div class="calcIn"><label for="ci_${i.k}">${i.l} ${tex(i.x)}</label><span><input type="number" step="any" inputmode="decimal" id="ci_${i.k}" value="${i.d}"><em>${i.u}</em></span></div>`).join('');
 doCalc()}
export function doCalc(){
 const c=EXPS[S.exp].calc,inp={};
 c.ins.forEach(i=>inp[i.k]=+$('ci_'+i.k).value||0);
 // sudut datang & kekasaran boleh 0; besaran lain harus positif (hindari ∞/NaN di hasil)
 const bad=c.ins.find(i=>!isFinite(inp[i.k])||(['i'].includes(i.k)?inp[i.k]<0:inp[i.k]<=0));
 if(bad){$('calcOuts').innerHTML=`<div class="resRow"><small>${t('Input tidak valid')}</small><b style="color:var(--bad)">${bad.l} ${t('harus')} ${['i'].includes(bad.k)?'≥ 0':'> 0'}</b></div>`;return}
 // baris tanpa nilai = subjudul kelompok
 $('calcOuts').innerHTML=c.run(inp).map(([l,v,x])=>v===undefined?`<h4>${l}</h4>`
  :`<div class="resRow"><small>${l} ${x?tex(x):''}</small><b${/\d|∞/.test(v)?' class="num"':''}>${v}</b></div>`).join('')}

/* ================= AI ================= */
export function renderAIHead(){
 const m=MODULES[S.mod];
 $('aiCtx').innerHTML=`<b style="color:var(--acc)">${m.name}</b> · ${EXPS[S.exp].name}`;
 labChat.room(S.mod,t('Tanya tentang {m}…',{m:m.name}))}
// Batas topik asisten lokal: kata khas tiap percobaan, kata umum tiap modul, dan kata tanya yang selalu boleh.
const TOPIK={
 DATAR:/cermin datar|plane mirror/,CEKUNG:/cermin cekung|concave mirror/,CEMBUNG:/cermin cembung|convex mirror|spion/,
 SNELLIUS:/snell|\b(pem|di|mem)?bias(kan|an)?\b|refract|sudut kritis|critical angle|\btir\b|pemantulan internal|total internal|serat optik|optical fib/,
 PRISMA:/prism|dispersi|deviasi|deviation/,LENSA_CEMBUNG:/lensa cembung|convex lens/,LENSA_CEKUNG:/lensa cekung|concave lens|miopi|myopia|rabun jauh/,
 LUP:/\blup\b|kaca pembesar|magnif(ier|ying)|akomodasi|accommodat|titik dekat|near point/,MIKROSKOP:/mikroskop|microscop|objektif|okuler|objective|eyepiece/,
 TEROPONG:/teropong|teleskop|telescop|galile|binocular/,OBSCURA:/obscura|lubang jarum|pinhole/,
 CELAH_TUNGGAL:/celah tunggal|single.slit|fraunhofer/,KISI_DIFRAKSI:/\bkisi\b|grating|\borde\b/,SPEKTROMETER_KISI:/spektr|spectr|cahaya putih|white.light/,
 CELAH_GANDA:/celah ganda|double.slit|young|frinji|fringe/,LAPISAN_TIPIS:/lapisan|thin.film|sabun|soap|anti.?refle/,CINCIN_NEWTON:/cincin|\brings?\b/};
const TOPIK_MODUL=[
 /cermin|mirror|pantul|reflect|bayangan|\bimages?\b|cekung|cembung|concave|convex|fokus|focal|zona|zone/,
 /lensa|\blens(es)?\b|bayangan|warna|colou?r|sedotan|indeks|medium|\bimages?\b|cekung|cembung|concave|convex|fokus|focal|zona|zone/,
 /alat optik|optical instrument|lensa|\blens(es)?\b|bayangan|\bimages?\b|perbesaran|magnification|fokus|focal/,
 /difraksi|diffract|warna|colou?r|celah|\bslits?\b|pita gelap|dark band|terang pusat|panjang gelombang|wavelength/,
 /interferen|celah|\bslits?\b|koheren|coheren|superpos|pembalikan fase|phase reversal|pita (terang|gelap)|panjang gelombang|wavelength/];
const KATA_UMUM=new Set(('apa apakah itu ini yang dan atau dengan dari di ke pada untuk saya aku kamu tolong bagaimana mengapa kenapa berapa jelaskan sebutkan buatkan buat beri berikan hitung hitunglah '+
 'rumus rumusnya formula penting pentingnya saja soal latihan contoh nilai sekarang percobaan eksperimen praktikum modul konsep konsepnya data tabel grafik hasil kesimpulan simpulkan parameter variabel '+
 'cara kerja prinsip teori sifat cahaya sinar jarak sudut singkat secara lagi maksud maksudnya langkah membaca mencatat '+
 'what is are the this that a an of and or with from in on for to me my how why which explain give make create calculate using current values value practice questions question problems problem formulas matter key important '+
 'experiment module concept data table graph results result conclusion parameters variables principle theory light ray rays distance angle briefly work works does do').split(' '));
function aiReply(q){
 const lq=q.toLowerCase(),di=(...m)=>m.includes(S.mod),sebut=EXPIDS.filter(k=>TOPIK[k].test(lq)),sini=sebut.filter(k=>EXPS[k].mod===S.mod);
 const umum=TOPIK_MODUL[S.mod].test(lq),e=sini.includes(S.exp)?S.exp:sini[0]||S.exp;let a;
 if(!sini.length&&(sebut.length||!umum&&(lq.match(/\p{L}+/gu)||['?']).some(w=>!KATA_UMUM.has(w))))
  a=t('Pertanyaan itu di luar modul <b>{m}</b>. Untuk topik lain, buka halaman AXIOM AI di beranda. Contoh pertanyaan di modul ini: "Jelaskan {e}".',{m:MODULES[S.mod].name,e:EXPS[e].name});
 else if(lq.includes('rumus')||lq.includes('formula')){
  a=`${t('Rumus kunci')} <b>${EXPS[e].short}</b>:${eqRows(EXPS[e].calc.f)}`}
 else if(di(4)&&(lq.includes('young')||lq.includes('celah ganda')||lq.includes('double slit')||lq.includes('frinji'))){
  a=t('Pada eksperimen <b>celah ganda Young</b>, jarak antar pita terang berdekatan memenuhi <b>Δy = λL / d</b>. Semakin rapat jarak celah <b>d</b> atau semakin jauh layar <b>L</b>, pita terang-gelap tampak semakin melebar.')}
 else if(di(4)&&(lq.includes('lapisan')||lq.includes('thin film')||lq.includes('tipis')||lq.includes('sabun')||lq.includes('anti-refleksi')||lq.includes('fase'))){
  a=t('Pada <b>lapisan tipis</b> di udara (n > 1), sinar pantul permukaan atas mengalami loncatan fase <b>π (½λ)</b>, sedangkan pantulan batas bawah tidak. Akibatnya syarat terang menjadi <b>2nd cos r = (m + ½)λ</b> dan syarat gelap menjadi <b>2nd cos r = mλ</b>. Pada lapisan anti-refleksi di atas kaca (n_kaca > n), kedua pantulan sama-sama terbalik fase sehingga syaratnya bertukar: tebal <b>d = λ/4n</b> menghasilkan gelap.')}
 else if(di(4)&&(lq.includes('newton')||lq.includes('cincin')||lq.includes('ring'))){
  a=t('Pada <b>Cincin Newton</b>, pemantulan di pelat kaca datar bawah mengalami pembalikan fase <b>π</b> sehingga pusat kontak lensa (d = 0) selalu tampak <b>GELAP</b>. Jari-jari cincin gelap ke-m memenuhi <b>rₘ = √(mλR / n)</b>.')}
 else if(di(3)&&(lq.includes('kisi')||lq.includes('grating')||lq.includes('difraksi')||lq.includes('orde')||lq.includes('konstanta'))){
  a=t('Pada kisi difraksi dengan kerapatan <b>N garis/mm</b>, jarak antar celah adalah <b>d = 1/N</b>. Garis terang ke-m terbentuk pada sudut <b>d sin θₘ = m λ</b>. Semakin besar N (celah makin rapat), sudut belok θₘ dan jarak antar titik terang di layar semakin lebar.')}
 else if(di(3)&&(lq.includes('celah tunggal')||lq.includes('single slit')||lq.includes('fraunhofer')||lq.includes('gelap'))){
  a=t('Pada celah tunggal selebar <b>a</b>, pita gelap ke-p memenuhi <b>a sin θ = p λ</b>. Lebar terang pusat <b>2y₁ = 2λL/a</b>: makin sempit celah, makin lebar polanya.')}
 else if(di(3)&&(lq.includes('spektro')||lq.includes('spektrum')||lq.includes('spectrum')||lq.includes('warna')||lq.includes('panjang gelombang'))){
  a=t('Kisi difraksi menguraikan cahaya putih berdasarkan <b>sin θ = mλ/d</b>. Berbeda dari prisma, pada kisi difraksi cahaya <b>merah</b> (λ ≈ 680 nm) dibelokkan paling jauh dari pusat, sedangkan <b>ungu</b> (λ ≈ 400 nm) paling dekat.')}
 else if(di(1)&&(lq.includes('snell')||lq.includes('bias')||lq.includes('kritis')||lq.includes('critical')||lq.includes('tir')||lq.includes('serat'))){
  a=t('Hukum Snellius: <b>n₁ sin θ₁ = n₂ sin θ₂</b>. Jika cahaya menuju medium lebih rapat (n₂ > n₁), sinar mendekati normal. Jika menuju medium kurang rapat (n₁ > n₂) dan sudut datang melebihi sudut kritis <b>θc = arcsin(n₂/n₁)</b>, terjadi <b>Pemantulan Internal Total</b>.')}
 else if(di(1)&&(lq.includes('prisma')||lq.includes('prism')||lq.includes('dispersi')||lq.includes('deviasi'))){
  a=t('Pada prisma bersudut pembias β, sinar membelok sebesar sudut deviasi <b>δ = θ₁ + θ₂ − β</b>. Karena indeks bias kaca berbeda untuk tiap panjang gelombang, cahaya putih terurai menjadi spektrum warna.')}
 else if(di(2)&&(lq.includes('obscura')||lq.includes('lubang jarum')||lq.includes('pinhole'))){
  a=t('<b>Kamera obscura</b> membentuk bayangan nyata dan terbalik karena cahaya merambat lurus melewati lubang kecil. Tinggi bayangan <b>h′ = h·s′/s</b>. Lubang besar → terang tetapi buram; lubang terlalu kecil → buram karena difraksi. Diameter paling tajam kira-kira <b>D = √(2,44λ·s′·s/(s+s′))</b>, sekitar 0,3–0,5 mm untuk kotak 10–20 cm.')}
 else if(di(2)&&(lq.includes('teropong')||lq.includes('telescope')||lq.includes('galileo')||lq.includes('binocular'))){
  a=t('<b>Teropong</b> mengamati benda sangat jauh. Objektif membentuk bayangan di titik fokusnya, okuler bekerja seperti lup. Perbesaran anguler tanpa akomodasi <b>M = fob/fok</b>. Teropong bintang: d = fob + fok (bayangan terbalik). Teropong bumi: ditambah lensa pembalik, d = fob + 4fp + fok (tegak). Teropong panggung: okuler cekung, d = fob − fok (tegak).')}
 else if(di(2)&&(lq.includes('mikroskop')||lq.includes('microscope')||lq.includes('objektif')||lq.includes('okuler')||lq.includes('objective')||lq.includes('eyepiece'))){
  a=t('<b>Mikroskop</b>: objektif membentuk bayangan nyata, terbalik, diperbesar (<b>Mob = s′ob/sob</b>), lalu okuler bekerja seperti lup. Tanpa akomodasi: <b>M = Mob × Sn/fok</b>, panjang tabung d = s′ob + fok. Akomodasi maksimum: <b>M = Mob × (Sn/fok + 1)</b>, d = s′ob + sok.')}
 else if(di(2)&&(lq.includes('lup')||lq.includes('magnifier')||lq.includes('akomodasi')||lq.includes('accommodat'))){
  a=t('<b>Lup</b> adalah lensa cembung dengan benda di antara lensa dan fokus (s ≤ f). Perbesaran anguler <b>M = Sn/s</b>; untuk mata <b>berakomodasi maksimum</b> M = Sn/f + 1, dan untuk mata <b>tidak berakomodasi</b> (benda di F) M = Sn/f. Sn = titik dekat mata (25 cm untuk mata normal).')}
 else if(di(1,2)&&(lq.includes('lensa')||lq.includes('lens')||lq.includes('miopi'))){
  a=t('<b>Lensa cembung (f > 0)</b> bersifat konvergen: menghasilkan bayangan nyata terbalik di kanan lensa (s > f) atau maya diperbesar di kiri lensa (s < f). <b>Lensa cekung (f < 0)</b> bersifat divergen: selalu menghasilkan bayangan maya, tegak, diperkecil.')}
 else if(di(0,1)&&(lq.includes('zona')||lq.includes('zone')||lq.includes('lima')||lq.includes('posisi'))){
  a=t('Pembagian zona cermin cekung / lensa cembung:<br>1. s < f → <b>maya, tegak, diperbesar</b><br>2. s = f → bayangan di <b>tak hingga</b><br>3. f < s < 2f → nyata, terbalik, diperbesar<br>4. s = 2f → nyata, terbalik, <b>sama besar</b><br>5. s > 2f → nyata, terbalik, diperkecil')}
 else if(sini.length||umum||lq.includes('apa')||lq.includes('what')||lq.includes('jelaskan')||lq.includes('explain')||lq.includes('konsep')){
  a=CONCEPT[e]}
 else a=`${t('Sedang memantau')} <b>${EXPS[e].short}</b>. ${CONCEPT[e].split('.')[0]}. ${t('Coba tanya: "rumus" atau "jelaskan percobaan ini".')}`;
 return a+'<br><small>'+t('Asisten lokal')+'</small>'}
// Worker memotong konteks di 1000 karakter, jadi aturan dan larangan ditaruh di depan, nilai slider di belakang.
const aiContext=()=>{const m=MODULES[S.mod],x=EXPS[S.exp];
 return `${x.name}. ATURAN UTAMA, mengalahkan izin membahas topik apa pun: kamu asisten khusus praktikum modul "${m.name}" (${EXPIDS.filter(k=>EXPS[k].mod===S.mod).map(k=>EXPS[k].name).join('; ')}). Jawab semua pertanyaan tentang modul ini: semua percobaannya (tidak hanya yang sedang dibuka), konsep, rumus, data, soal, hitungan, dan penerapan sehari-hari. Di luar itu (modul optika lain, pelajaran lain, foto soal lain) jangan jawab isinya: tolak sopan dalam 1-2 kalimat, arahkan ke halaman AXIOM AI di beranda, lalu beri satu contoh pertanyaan modul ini. ${LANG==='en'?'Always answer in English, including refusals':'Selalu pakai bahasa penanya'}. Gaya: diskusi hangat dan rapi, sapa "kamu", tanpa "Wah", penjelasan selengkap yang dibutuhkan`+
 (S.mod===2?'. Lup: M = Sn/s untuk s berapa pun; Sn/f + 1 hanya bila bayangan tepat di Sn; bayangan lebih dekat dari Sn = kabur; rileks bila s = f':'')+
 (hideF()?'. Mode misterius: siswa mencari sendiri nilai yang disembunyikan, jangan sebutkan nilai itu atau turunannya':hideTc()?'. Siswa sedang mencari sudut kritis dari data, jangan sebutkan nilainya':'')+
 '. Nilai sekarang: '+x.params.filter(pp=>!hidden(pp.k)).map(pp=>`${pp.l} = ${fmt(P()[pp.k],pp.step<1?2:0)} ${pp.u}`).join(', ')};
const labChat=mountChat($('labChat'),{
 placeholder:'Tanya apa saja…',
 chips:['Jelaskan percobaan ini','Hitung dengan nilai sekarang','Buatkan 3 soal latihan','Rumus pentingnya apa saja?'],
 context:aiContext,
 fallback:q=>aiReply(q).replace(t('Asisten lokal'),t('AI online tidak tersedia, memakai asisten lokal'))});

/* ================= RIWAYAT PER EKSPERIMEN ================= */
const HISTCOLS=tr({
 DATAR:{params:[['s (m)',p=>fmt(p.s,1)],['h (m)',p=>fmt(p.h,1)],['D (cm)',p=>p.D]],
  result:p=>t('Benda h = {a} m di s = {b} m dari cermin datar → bayangan MAYA, TEGAK, SAMA BESAR (|s′| = {c} m, h′ = {d} m).',{a:fmt(p.h,1),b:fmt(p.s,1),c:fmt(p.s,1),d:fmt(p.h,1)})},
 CEKUNG:{params:[['R (m)',p=>fmt(p.R,1)],['s (m)',p=>fmt(p.s,1)],['h (m)',p=>fmt(p.h,1)]],
  result:p=>{const c=curvedCalc(p,false);
   return c.inf?t('s = f = {a} m → sinar pantul sejajar (s′ = ∞).',{a:fmt(p.R/2,2)}):t('Cermin cekung f = {a} m, s = {b} m → s′ = {c} m ({d}, {e}, {f}, M = {g}).',{a:fmt(c.fAbs,2),b:fmt(p.s,1),c:fmt(c.sPrime,2),d:c.real?t('nyata'):t('maya'),e:c.tegak?t('tegak'):t('terbalik'),f:c.size,g:fmt(c.M,3)})}},
 CEMBUNG:{params:[['R (m)',p=>fmt(p.R,1)],['s (m)',p=>fmt(p.s,1)],['h (m)',p=>fmt(p.h,1)]],
  result:p=>{const c=curvedCalc(p,true);
   return t('Cermin cembung f = −{a} m, s = {b} m → s′ = {c} m (maya, tegak, diperkecil, M = {d}).',{a:fmt(c.fAbs,2),b:fmt(p.s,1),c:fmt(c.sPrime,2),d:fmt(c.M,3)})}},
 SNELLIUS:{params:[['n₁',p=>fmt(p.n1,2)],['n₂',p=>fmt(p.n2,2)],['θ₁ (°)',p=>fmt(p.i,0)]],
  result:p=>{const c=snellCalc(p);
   return c.tir?t('n₁ = {a} → n₂ = {b} pada θ₁ = {c}° (> θc = {d}°) → Pemantulan Internal Total.',{a:fmt(c.n1,2),b:fmt(c.n2,2),c:fmt(c.th1,0),d:fmt(c.thC,1)})
    :t('n₁ = {a} → n₂ = {b}, θ₁ = {c}° → θ₂ = {d}° ({e} normal).',{a:fmt(c.n1,2),b:fmt(c.n2,2),c:fmt(c.th1,0),d:fmt(c.th2,2),e:c.n2>c.n1?t('mendekati'):t('menjauhi')})}},
 PRISMA:{params:[['β (°)',p=>p.beta],['n',p=>fmt(p.n,2)],['θ₁ (°)',p=>fmt(p.i,0)]],
  result:p=>{const c=prismCalc(p);
   return c.tir?t('Prisma β = {a}°, n = {b}, θ₁ = {c}° → pantul total di sisi keluar prisma.',{a:c.beta,b:fmt(c.n,2),c:fmt(c.th1,0)})
    :t('Prisma β = {a}°, n = {b}, θ₁ = {c}° → θ₂ = {d}°, deviasi δ = {e}° (δmin = {f}°).',{a:c.beta,b:fmt(c.n,2),c:fmt(c.th1,0),d:fmt(c.th2,2),e:fmt(c.dev,2),f:fmt(c.devMin,2)})}},
 LENSA_CEMBUNG:{params:[['f (m)',p=>fmt(p.f,1)],['s (m)',p=>fmt(p.s,1)],['h (m)',p=>fmt(p.h,1)]],
  result:p=>{const c=lensCalc(p,false);
   return c.inf?t('Lensa cembung s = f = {a} m → sinar bias sejajar (s′ = ∞).',{a:fmt(p.f,1)}):t('Lensa cembung f = +{a} m, s = {b} m → s′ = {c} m ({d}, {e}, {f}, M = {g}).',{a:fmt(c.fAbs,1),b:fmt(p.s,1),c:fmt(c.sPrime,2),d:c.real?t('nyata'):t('maya'),e:c.tegak?t('tegak'):t('terbalik'),f:c.size,g:fmt(c.M,3)})}},
 LENSA_CEKUNG:{params:[['|f| (m)',p=>fmt(p.f,1)],['s (m)',p=>fmt(p.s,1)],['h (m)',p=>fmt(p.h,1)]],
  result:p=>{const c=lensCalc(p,true);
   return t('Lensa cekung f = −{a} m, s = {b} m → s′ = {c} m (maya, tegak, diperkecil, M = {d}).',{a:fmt(c.fAbs,1),b:fmt(p.s,1),c:fmt(c.sPrime,2),d:fmt(c.M,3)})}},
 LUP:{params:[['f (cm)',p=>fmt(p.f,1)],['s (cm)',p=>fmt(lupCalc(p).s,2)],['Sn (cm)',p=>fmt(p.Sn,0)]],
  result:p=>{const c=lupCalc(p);
   return c.Ma===null?t('Lup f = {a} cm, s = {b} cm (> f) → bayangan nyata, bukan fungsi lup.',{a:fmt(c.f,1),b:fmt(c.s,2)})
    :t('Lup f = {a} cm, s = {b} cm, Sn = {c} cm → M = {d}× ({e}).',{a:fmt(c.f,1),b:fmt(c.s,2),c:fmt(c.Sn,0),d:fmt(c.Ma,2),e:t(LUP_STATE[c.state])})}},
 OBSCURA:{params:[['s (cm)',p=>fmt(p.s,0)],["s′ (cm)",p=>fmt(p.sp,0)],['D (mm)',p=>fmt(p.D,1)]],
  result:p=>{const c=obscuraCalc(p);
   return t('Kamera obscura s = {s} cm, s′ = {sp} cm, D = {D} mm → h′ = {h} cm, buram {B} mm ({k}).',{s:fmt(c.s,0),sp:fmt(c.sp,0),D:fmt(c.D,1),h:fmt(Math.abs(c.hp),2),B:fmt(c.B,2),k:t(OBS_KET[c.ket])})}},
 TEROPONG:{params:[['fob (cm)',p=>fmt(p.fob,0)],['fok (cm)',p=>fmt(p.fok,1)],['α (°)',p=>fmt(p.alpha,1)]],
  result:p=>{const c=teleCalc(p);
   return c.ok?t('{j} fob = {a} cm, fok = {b} cm ({e}) → M = {d}×, d = {f} cm.',{j:t(TELE_JENIS[c.jenis]),a:fmt(c.fob,0),b:fmt(c.fok,1),d:fmt(c.M,1),e:t(c.maks?'akomodasi maksimum':'tanpa akomodasi'),f:fmt(c.d,2)})
    :t('Teropong panggung tidak dapat dibentuk (sok ≥ fob).')}},
 MIKROSKOP:{params:[['fob (cm)',p=>fmt(p.fob,1)],['fok (cm)',p=>fmt(p.fok,1)],['sob (cm)',p=>fmt(p.sob,1)]],
  result:p=>{const c=microCalc(p);
   return c.ok?t('Mikroskop fob = {a} cm, fok = {b} cm, sob = {c} cm ({e}) → M = {d}×, d = {f} cm.',{a:fmt(c.fob,1),b:fmt(c.fok,1),c:fmt(c.sob,1),d:fmt(c.M,1),e:t(c.maks?'akomodasi maksimum':'tanpa akomodasi'),f:fmt(c.d,2)})
    :t('Mikroskop sob = {a} cm ≤ fob = {b} cm → objektif tidak membentuk bayangan nyata.',{a:fmt(c.sob,1),b:fmt(c.fob,1)})}},
 CELAH_TUNGGAL:{params:[['a (mm)',p=>fmt(p.a,2)],['λ (nm)',p=>p.lam],['L (m)',p=>fmt(p.L,1)]],
  result:p=>{const c=singleSlitCalc(p);
   return c.y1_mm!==null?t('Celah a = {a} mm, λ = {b} nm, L = {c} m → gelap ke-1 di y₁ = {d} mm (lebar terang pusat {e} mm).',{a:fmt(c.a_mm,2),b:c.lam_nm,c:fmt(c.L,1),d:fmt(c.y1_mm,2),e:fmt(c.width_mm,2)}):'Pita gelap ke-1 tidak terbentuk (λ ≥ a).'}},
 KISI_DIFRAKSI:{params:[['N (grs/mm)',p=>p.N],['λ (nm)',p=>p.lam],['L (m)',p=>fmt(p.L,1)]],
  result:p=>{const c=gratingCalc(p),o1=c.orders[1];
   return t('Kisi N = {a} grs/mm (d = {b} μm), λ = {c} nm → {d} orde terang',{a:c.N,b:fmt(c.d_um,2),c:c.lam_nm,d:c.mMax})+(o1?t(', orde 1 pada θ₁ = {a}° (y₁ = {b} cm).',{a:fmt(o1.th,2),b:fmt(o1.y_cm,2)}):'.')}},
 SPEKTROMETER_KISI:{params:[['N (grs/mm)',p=>p.N],['L (m)',p=>fmt(p.L,1)],['Orde m',p=>p.mOrd]],
  result:p=>{const c=spectroCalc(p);
   return t('Spektrometer N = {a} grs/mm, orde m = {b} → lebar spektrum Δy = {c} ({d}).',{a:c.N,b:c.mOrd,c:c.fullVis?fmt(c.dy_cm,2)+' cm':t('terpotong'),d:c.overlap?t('tumpang tindih'):t('terpisah')})}},
 CELAH_GANDA:{params:[['d (mm)',p=>fmt(p.d,2)],['λ (nm)',p=>p.lam],['L (m)',p=>fmt(p.L,1)]],
  result:p=>{const c=youngCalc(p);
   return t('Celah ganda d = {a} mm, λ = {b} nm, L = {c} m → jarak antar frinji Δy = {d} mm (gelap ke-1 di {e} mm).',{a:fmt(c.d_mm,2),b:c.lam_nm,c:fmt(c.L,1),d:fmt(c.dy_mm,2),e:fmt(c.dy_mm*0.5,2)})}},
 LAPISAN_TIPIS:{params:[['n',p=>fmt(p.nf,2)],['d (nm)',p=>p.d],['λ (nm)',p=>p.lam],['θ₁ (°)',p=>p.i]],
  result:p=>{const c=thinFilmCalc(p);
   return t('Lapisan n = {a}, tebal d = {b} nm, λ = {c} nm → beda lintasan 2nd cos r = {d} nm ({e}).',{a:fmt(c.nf,2),b:c.d_nm,c:c.lam_nm,d:fmt(c.opd_nm,1),e:c.state})}},
 CINCIN_NEWTON:{params:[['R (m)',p=>fmt(p.R,1)],['λ (nm)',p=>p.lam],['n celah',p=>fmt(p.n,2)]],
  result:p=>{const c=newtonCalc(p);
   return t('Cincin Newton R = {a} m, λ = {b} nm, n = {c} → cincin gelap ke-1 di r₁ = {d} mm, ke-2 di r₂ = {e} mm.',{a:fmt(c.R,1),b:c.lam_nm,c:fmt(c.n,2),d:fmt(c.rDark1_mm,2),e:fmt(c.rDark2_mm,2)})}}});

export function addHist(){
 if(hideF())return; // riwayat mencatat R → bocor di mode cermin misterius
 const e=S.exp,hc=HISTCOLS[e];
 const snap={...P()};
 const res=hc&&hc.result?hc.result(snap):'';
 const R=S.histBy[e]||[];
 R.unshift({ts:new Date().toLocaleString(LANG==='id'?'id-ID':'en-GB'),p:snap,res});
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
 if(!R.length)return toast(t('Riwayat kosong'));
 dlCSV('axiom_riwayat_'+e.toLowerCase()+'.csv',
  [t('waktu')+';'+cols.map(c=>c[0]).join(';')+';'+t('hasil'),
   ...R.map(r=>`"${r.ts}";${cols.map(c=>c[1](r.p)).join(';')};"${r.res}"`)])}
export function clrHist(){S.histBy[S.exp]=[];store.set('histBy',S.histBy);renderHist();toast(t('Riwayat {e} dihapus',{e:EXPS[S.exp].short}))}
renderHist();