/* ============================================================
   AXIOM | scene.js — render canvas semua eksperimen (Modul 01 & 02)
   ============================================================ */
import {$,fmt,clamp,DEG} from './core.js';
import {S,P,l1,l2} from './state.js';
import {t as tx} from './i18n.js'; // t = waktu animasi di fungsi gambar
import {kaleidoN,curvedCalc,mediumName,snellCalc,prismCalc,lensCalc} from './physics.js';
import {curFrame} from './engine.js';
import {drawDiffractionScene} from './scene_diffraction.js';
import {drawInterferenceScene} from './scene_interference.js';

export const vp=$('bench');let vc=null;
export function fitScene(){const d=devicePixelRatio||1;
 vp.width=innerWidth*d;vp.height=innerHeight*d;
  vc=vp.getContext('2d',{willReadFrequently:true});vc.setTransform(d,0,0,d,0,0)}
addEventListener('resize',fitScene);
const STARS=Array.from({length:110},()=>({x:Math.random(),y:Math.random()*.75,r:Math.random()*1.3+.3,ph:Math.random()*7}));
export const trailPts=[],burst=[];
const ambPh=Array.from({length:14},()=>({p:Math.random()}));
let lastPx=0,lastPy=0;
export function spawnBurst(hit){for(let i=0;i<30;i++){const a=Math.random()*7,sp=60+Math.random()*200;
 burst.push({x:lastPx,y:lastPy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:1,hit})}}
function lerp(a,b,t){return a+(b-a)*t}
function arrow(x1,y1,x2,y2,col,w,dash){
 vc.strokeStyle=col;vc.fillStyle=col;vc.lineWidth=w||2.5;vc.setLineDash(dash||[]);
 vc.beginPath();vc.moveTo(x1,y1);vc.lineTo(x2,y2);vc.stroke();vc.setLineDash([]);
 const a=Math.atan2(y2-y1,x2-x1);
 vc.beginPath();vc.moveTo(x2,y2);
 vc.lineTo(x2-9*Math.cos(a-.42),y2-9*Math.sin(a-.42));
 vc.lineTo(x2-9*Math.cos(a+.42),y2-9*Math.sin(a+.42));vc.closePath();vc.fill()}
function drawScaleBar(x,y,scalePxPerM){
 const cands=[.1,.2,.5,1,2,5,10,20];
 let m=cands[cands.length-1];
 for(const c of cands){if(c*scalePxPerM>=70){m=c;break}}
 const len=m*scalePxPerM;
 vc.strokeStyle='rgba(237,242,252,.55)';vc.lineWidth=1.5;
 vc.beginPath();vc.moveTo(x,y);vc.lineTo(x+len,y);vc.stroke();
 vc.beginPath();vc.moveTo(x,y-5);vc.lineTo(x,y+5);vc.moveTo(x+len,y-5);vc.lineTo(x+len,y+5);vc.stroke();
 vc.fillStyle='rgba(237,242,252,.6)';vc.font='9px JetBrains Mono';vc.textAlign='center';
 vc.fillText(fmt(m,m<1?1:0)+' m',x+len/2,y-9)}
function drawBackdrop(W,H,t,c1,c2){
 const bg=vc.createLinearGradient(0,0,0,H);
 bg.addColorStop(0,'#0A0E20');bg.addColorStop(.6,'#0D1226');bg.addColorStop(1,'#111A38');
 vc.fillStyle=bg;vc.fillRect(0,0,W,H);
 const nb=(x,y,r,col)=>{const g=vc.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,'transparent');vc.fillStyle=g;vc.fillRect(x-r,y-r,r*2,r*2)};
 nb(W*.82,H*.12,300,c1+'20');nb(W*.12,H*.85,280,c2+'20');
 STARS.forEach(s=>{vc.fillStyle=`rgba(210,228,255,${.2+.35*Math.abs(Math.sin(t*.7+s.ph))})`;
  vc.fillRect(s.x*W,s.y*H,s.r,s.r)});
 const hor=H*.74,vpx=W/2;
 vc.strokeStyle=c1+'12';vc.lineWidth=1;
 for(let i=-9;i<=9;i++){vc.beginPath();vc.moveTo(vpx+i*26,hor);vc.lineTo(vpx+i*W*.16,H);vc.stroke()}
 let yy=hor,hh=.5;
 while(yy<H){vc.beginPath();vc.moveTo(0,yy);vc.lineTo(W,yy);vc.stroke();yy+=hh;hh*=1.5}
 const hz=vc.createLinearGradient(0,hor-60,0,hor);
 hz.addColorStop(0,'transparent');hz.addColorStop(1,c1+'1C');
 vc.fillStyle=hz;vc.fillRect(0,hor-60,W,60)}
export function drawScene(now){
 if(!vc)fitScene();
 const W=innerWidth,H=innerHeight,t=(now||0)/1000;
 const c1=l1(),c2=l2(),p=P(),f=curFrame(),e=S.exp;
 vc.clearRect(0,0,W,H);
 drawBackdrop(W,H,t,c1,c2);
 if(e==='DATAR')drawDatar(W,H,t,c1,c2,p,f);
 else if(e==='BAUR')drawBaur(W,H,t,c1,c2,p);
 else if(e==='KALEIDO')drawKaleido(W,H,t,c1,c2,p);
 else if(e==='SNELLIUS')drawSnellius(W,H,t,c1,c2,p);
 else if(e==='PRISMA')drawPrism(W,H,t,c1,c2,p);
 else if(e==='LENSA_CEMBUNG'||e==='LENSA_CEKUNG')drawLens(W,H,t,c1,c2,p);
 else if(drawDiffractionScene(vc,W,H,now)){}
 else if(drawInterferenceScene(vc,W,H,now)){}
 else drawCurved(W,H,t,c1,c2,p,f);
 for(let i=burst.length-1;i>=0;i--){const b=burst[i];
  b.x+=b.vx/60;b.y+=b.vy/60;b.l-=.02;
  if(b.l<=0){burst.splice(i,1);continue}
  vc.fillStyle=(b.hit?'#41E8A5':c1)+Math.round(b.l*200).toString(16).padStart(2,'0');
  vc.beginPath();vc.arc(b.x,b.y,2.6,0,7);vc.fill()}}
/* ---- E1: cermin datar ---- */
function drawDatar(W,H,t,c1,c2,p){
 const OX=Math.round(W*.5),OY=Math.round(H*.48);
 const scale=Math.max(10,Math.min(48,(OX-200)/Math.max(p.s,1.5),
  (W-OX-130)/Math.max(p.s,1.5),(OY-95)/Math.max(p.h,1)));
 const halfLenPx=Math.max(55,Math.min((p.D/100)*scale*5,OY-85,H-OY-95));
 const bs=p.s*scale;
 const mode=p.rays||'marginal';
 const ORANGE='#FF7A1A';

 vc.setLineDash([6,6]);vc.strokeStyle='rgba(140,160,220,.5)';vc.lineWidth=1.5;
 vc.beginPath();vc.moveTo(70,OY);vc.lineTo(W-80,OY);vc.stroke();vc.setLineDash([]);
 vc.fillStyle='rgba(148,166,195,.75)';vc.font='9px JetBrains Mono';vc.textAlign='left';
 vc.fillText('Optical Axis',74,OY-8);

 vc.strokeStyle='rgba(157,123,255,.15)';vc.lineWidth=1;
 vc.beginPath();vc.moveTo(OX,18);vc.lineTo(OX,H-26);vc.stroke();

 vc.save();vc.shadowColor='rgba(200,220,255,.7)';vc.shadowBlur=14;
 const mg=vc.createLinearGradient(0,OY-halfLenPx,0,OY+halfLenPx);
 mg.addColorStop(0,'#6E7F99');mg.addColorStop(.5,'#E8F0FC');mg.addColorStop(1,'#6E7F99');
 vc.strokeStyle=mg;vc.lineWidth=6;vc.lineCap='round';
 vc.beginPath();vc.moveTo(OX,OY-halfLenPx);vc.lineTo(OX,OY+halfLenPx);vc.stroke();
 vc.shadowBlur=0;vc.strokeStyle='rgba(255,255,255,.25)';vc.lineWidth=8;
 vc.beginPath();vc.moveTo(OX+5,OY-halfLenPx+6);vc.lineTo(OX+5,OY+halfLenPx-6);vc.stroke();
 vc.restore();vc.lineCap='butt';

 const bx=OX-bs,byTop=OY-p.h*scale;
 const bw=Math.max(9,scale*.38);
 const drawCandle=(x,topY,ghost)=>{
  vc.save();
  const fl=1+.12*Math.sin(t*9);
  if(ghost){
   vc.fillStyle='rgba(157,123,255,.10)';
   vc.strokeStyle='#9D7BFF';vc.lineWidth=2;vc.setLineDash([5,4]);
   vc.beginPath();vc.roundRect(x-bw/2,topY,bw,OY-topY,3);vc.fill();vc.stroke();
   vc.beginPath();vc.arc(x,topY-6*fl,7*fl,0,7);vc.stroke();
   vc.setLineDash([]);vc.restore();return}
  vc.fillStyle='rgba(237,242,252,.85)';
  vc.beginPath();vc.roundRect(x-bw/2,topY,bw,OY-topY,3);vc.fill();
  vc.fillStyle='rgba(255,255,255,.25)';
  vc.fillRect(x+bw*.3,topY+3,bw*.15,OY-topY-6);
  vc.shadowColor='#FFC46B';vc.shadowBlur=14;
  const fg2=vc.createRadialGradient(x,topY-6*fl,0,x,topY-6*fl,10*fl);
  fg2.addColorStop(0,'#FFF3C9');fg2.addColorStop(.5,'#FFC46B');fg2.addColorStop(1,'rgba(255,140,60,0)');
  vc.fillStyle=fg2;vc.beginPath();vc.arc(x,topY-6*fl,10*fl,0,7);vc.fill();
  vc.restore()};

 const An={x:bx,y:byTop};
 const C2={x:bx,y:OY};
 const img={x:2*OX-bx,y:byTop};

 if(S.o.img!==false){
  drawCandle(img.x,byTop,true);
  if(S.o.titik2!==false){
   vc.save();vc.strokeStyle=ORANGE;vc.lineWidth=1.8;vc.setLineDash([3,3]);
   vc.beginPath();vc.arc(img.x,C2.y,4.5,0,7);vc.stroke();vc.setLineDash([]);vc.restore()}}
 drawCandle(bx,byTop,false);

 const raySet=(sx,sy,hits,col)=>{
  const ix=2*OX-sx,iy=sy;
  hits.forEach(m=>{
   let dx=m.x-sx,dy=m.y-sy;const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
   const rx=-dx,ry=dy;
   vc.save();vc.shadowColor=col;vc.shadowBlur=8;
   vc.strokeStyle=col;vc.lineWidth=2.4;
   vc.beginPath();vc.moveTo(sx,sy);vc.lineTo(m.x,m.y);vc.stroke();
   const L=(sx+40)/(-rx||1e-6);
   vc.beginPath();vc.moveTo(m.x,m.y);vc.lineTo(m.x+rx*L,m.y+ry*L);vc.stroke();
   vc.shadowBlur=0;
   if(S.o.dash!==false){
    vc.globalAlpha=.62;vc.setLineDash([6,6]);vc.lineWidth=1.7;vc.strokeStyle=col;
    vc.beginPath();vc.moveTo(m.x,m.y);vc.lineTo(ix,iy);vc.stroke();
    vc.setLineDash([])}
   vc.restore()})};

 const topM={x:OX,y:OY-halfLenPx+8},botM={x:OX,y:OY+halfLenPx-8},foot={x:OX,y:OY};
 const hitsFor=sy=>{
  if(mode==='marginal')return[topM,botM];
  if(mode==='principal')return[{x:OX,y:sy},foot];
  if(mode==='many'){const a=[];for(let k=0;k<9;k++)a.push({x:OX,y:topM.y+(botM.y-topM.y)*k/8});return a}
  return[]};

 if(mode!=='none'){
  if(S.o.titik2!==false)raySet(C2.x,C2.y,hitsFor(C2.y),ORANGE);
  raySet(An.x,An.y,hitsFor(An.y),c1)}

 if(S.o.titik2!==false){
  vc.save();vc.fillStyle=ORANGE;vc.shadowColor=ORANGE;vc.shadowBlur=8;
  vc.beginPath();vc.arc(C2.x,C2.y,4.5,0,7);vc.fill();vc.restore()}

 vc.font='10px JetBrains Mono';vc.textAlign='center';
 if(S.o.labels!==false){
  vc.fillStyle='rgba(237,242,252,.75)';vc.fillText('Object',bx,OY+18);
  if(S.o.img!==false){
   vc.fillStyle='#9D7BFF';vc.fillText('Virtual Image',img.x,OY+18);
   vc.fillStyle='rgba(237,242,252,.55)';vc.fillText('s='+fmt(p.s,1)+'m',(bx+OX)/2,OY+34);
   vc.fillStyle='#9D7BFF';vc.fillText("s'="+fmt(p.s,1)+'m',(OX+img.x)/2,OY+34)}}

 if(S.o.amb&&mode!=='none'){
  const h0=hitsFor(An.y)[0];
  let adx=h0.x-An.x,ady=h0.y-An.y;const adl=Math.hypot(adx,ady)||1;adx/=adl;ady/=adl;
  const arx=-adx,ary=ady,RL=h0.x/(-arx||1e-6);
  ambPh.forEach((q,k)=>{
   q.p=(q.p+.004+.002*(k%3))%1;
   let ax,ay;
   if(q.p<.45){const u2=q.p/.45;ax=lerp(An.x,h0.x,u2);ay=lerp(An.y,h0.y,u2)}
   else{const u2=(q.p-.45)/.55;ax=h0.x+arx*u2*RL;ay=h0.y+ary*u2*RL}
   vc.fillStyle=c1+'40';vc.beginPath();vc.arc(ax,ay,1.6,0,7);vc.fill()})}
}

/* ---- E2: baur vs teratur ---- */
function drawBaur(W,H,t,c1,c2,p){
 const OX=W*.42,OY=H*.5;
 const dInX=Math.sin(p.i*DEG),dInY=Math.cos(p.i*DEG);
 const rX=Math.sin(p.i*DEG),rY=-Math.cos(p.i*DEG);
 const len=200,inX=OX-dInX*len,inY=OY-dInY*len;
 vc.shadowColor=c1;vc.shadowBlur=12;
 let g1=vc.createLinearGradient(inX,inY,OX,OY);
 g1.addColorStop(0,c1+'33');g1.addColorStop(1,c1+'EE');
 vc.strokeStyle=g1;vc.lineWidth=3.5;
 vc.beginPath();vc.moveTo(inX,inY);vc.lineTo(OX,OY);vc.stroke();
 const spread=p.rough/100*60*DEG;
 const NR=13;
 for(let k=0;k<NR;k++){
  const frac=NR===1?0:k/(NR-1)*2-1;
  const off=frac*spread;
  const ang=Math.atan2(rY,rX)+off;
  const rr=len*(1-Math.abs(frac)*.35);
  const ex=OX+Math.cos(ang)*rr,ey=OY+Math.sin(ang)*rr;
  const alpha=Math.max(16,Math.round(220*(1-Math.abs(frac)*.8)));
  vc.strokeStyle=c1+alpha.toString(16).padStart(2,'0');
  vc.lineWidth=off===0?3:1.6;
  vc.beginPath();vc.moveTo(OX,OY);vc.lineTo(ex,ey);vc.stroke()}
 vc.shadowBlur=0;
 vc.strokeStyle='#E8F0FC';vc.lineWidth=4;vc.lineCap='round';
 vc.shadowColor='rgba(200,220,255,.6)';vc.shadowBlur=12;
 vc.beginPath();
 for(let x=-110;x<=110;x+=6){
  const y=OY+120+(p.rough/100)*6*Math.sin(x*.9);
  x===-110?vc.moveTo(OX+x,y):vc.lineTo(OX+x,y)}
 vc.stroke();vc.shadowBlur=0;vc.lineCap='butt';
 vc.fillStyle='rgba(237,242,252,.65)';vc.font='10px JetBrains Mono';vc.textAlign='center';
 vc.fillText(p.rough<10?'PERMUKAAN HALUS → TERATUR (specular)':'PERMUKAAN KASAR → BAUR (difus)',OX,OY+155);
 if(S.o.amb){ambPh.forEach((q)=>{
  q.p=(q.p+.005)%1;
  let ax,ay;
  if(q.p<.5){ax=lerp(inX,OX,q.p*2);ay=lerp(inY,OY,q.p*2)}
  else{const ang=Math.atan2(rY,rX)+((q.p*7%1)-.5)*spread;const rr=(q.p-.5)*2*len*.8;
   ax=OX+Math.cos(ang)*rr;ay=OY+Math.sin(ang)*rr}
  vc.fillStyle=c1+'55';vc.beginPath();vc.arc(ax,ay,1.8,0,7);vc.fill()})}
 const u=(curFrame().u||0)*2;
 if(u>0){const uu=Math.min(u,1);
  if(uu<.5){lastPx=lerp(inX,OX,uu*2);lastPy=lerp(inY,OY,uu*2)}
  else{const ang=Math.atan2(rY,rX);const rr=(uu-.5)*2*len*.8;
   lastPx=OX+Math.cos(ang)*rr;lastPy=OY+Math.sin(ang)*rr}
  if(S.o.trail){trailPts.push({x:lastPx,y:lastPy});if(trailPts.length>30)trailPts.shift()}
  trailPts.forEach((tp,i)=>{const fr=i/trailPts.length;
   vc.fillStyle=c1+Math.round(fr*100).toString(16).padStart(2,'0');
   vc.beginPath();vc.arc(tp.x,tp.y,2+fr*4,0,7);vc.fill()});
  vc.save();vc.shadowColor='#fff';vc.shadowBlur=16;
  vc.fillStyle='#fff';vc.beginPath();vc.arc(lastPx,lastPy,6,0,7);vc.fill();vc.restore()}}

/* ---- E3: kaleidoskop ---- */
function drawKaleido(W,H,t,c1,c2,p){
 const OX=W/2,OY=H*.47,Rpx=Math.min(W,H)*.28;
 const th=p.theta*DEG;
 const mA=-th/2-Math.PI/2,mB=th/2-Math.PI/2;
 const drawMirror=(ang,label)=>{
  const x2=OX+Math.cos(ang)*Rpx,y2=OY+Math.sin(ang)*Rpx;
  vc.shadowColor='rgba(200,220,255,.7)';vc.shadowBlur=12;
  const mg=vc.createLinearGradient(OX,OY,x2,y2);
  mg.addColorStop(0,'#8FA2BC');mg.addColorStop(.5,'#E8F0FC');mg.addColorStop(1,'#8FA2BC');
  vc.strokeStyle=mg;vc.lineWidth=5;vc.lineCap='round';
  vc.beginPath();vc.moveTo(OX,OY);vc.lineTo(x2,y2);vc.stroke();
  vc.shadowBlur=0;vc.lineCap='butt';
  vc.fillStyle='rgba(237,242,252,.6)';vc.font='10px JetBrains Mono';vc.textAlign='center';
  vc.fillText(label,x2+Math.cos(ang)*24,y2+Math.sin(ang)*24+3)};
 drawMirror(mA,'CERMIN 1');drawMirror(mB,'CERMIN 2');
 vc.strokeStyle=c1+'66';vc.lineWidth=1.5;vc.setLineDash([4,6]);
 vc.beginPath();vc.arc(OX,OY,50,mA,mB);vc.stroke();vc.setLineDash([]);
 const midAng=(mA+mB)/2;
 vc.fillStyle=c1;vc.font='11px JetBrains Mono';vc.textAlign='center';
 vc.fillText('θ='+p.theta+'°',OX+Math.cos(midAng)*70,OY+Math.sin(midAng)*70+4);
 const rb=p.dist/100*Rpx,hh=p.hh/100*Rpx;
 const drawObjArrow=(ang,real)=>{
  const bx=OX+Math.cos(ang)*rb,by=OY+Math.sin(ang)*rb;
  const tx=OX+Math.cos(ang)*(rb+hh),ty=OY+Math.sin(ang)*(rb+hh);
  arrow(bx,by,tx,ty,real?'#EDF2FC':'#9D7BFF',real?4:3);
  if(S.o.klabel){vc.fillStyle=real?'#EDF2FC':'#9D7BFF';vc.font='9px JetBrains Mono';vc.textAlign='center';
   vc.fillText(real?'BENDA':'bayangan',tx+Math.cos(ang)*16,ty+Math.sin(ang)*16+3)}};
 const bA=-Math.PI/2;
 drawObjArrow(bA,true);
 const n=kaleidoN(p.theta);
 let placed=0;
 for(let k=1;k<=14&&placed<n;k++){
  for(const sgn of[1,-1]){
   if(placed>=n)break;
   const ang=bA+sgn*k*2*th;
   if(ang>-Math.PI-.05&&ang<Math.PI+.05){drawObjArrow(ang,false);placed++}}}
 vc.fillStyle='rgba(237,242,252,.75)';vc.font='11px JetBrains Mono';vc.textAlign='center';
 vc.fillText(tx('n = 360/θ − 1 = {n} bayangan',{n}),OX,OY+Rpx+40);
 const u=(curFrame().u||0);
 if(u>0){const a2=bA+u*Math.PI*2;
  lastPx=OX+Math.cos(a2)*rb;lastPy=OY+Math.sin(a2)*rb;
  vc.save();vc.shadowColor='#fff';vc.shadowBlur=14;
  vc.fillStyle='#fff';vc.beginPath();vc.arc(lastPx,lastPy,6,0,7);vc.fill();vc.restore()}}

/* ---- E4: cermin cekung & cembung ---- */
function drawCurved(W,H,t,c1,c2,p){
 const convex=S.exp==='CEMBUNG';
 const cc=curvedCalc(p,convex);
 const mode=p.rays||'marginal';
 const ORANGE='#FF7A1A';
 const cy=Math.round(H*.5);
 const xL=170,xR=W-140;
 const cxS=Math.round((xL+xR)/2);
 const sImg=cc.inf?0:cc.sPrime,hImg=cc.inf?0:cc.hp;

 let scale=46,Vx=0,bx=0,Rpx=0,Rpt=0,Fpt=0,xb=0,halfH=140;
 for(let it=0;it<90;it++){
  Rpx=Math.max(90,p.R*scale);
  Vx=Math.round(cxS+p.s*scale/2);
  bx=Vx-p.s*scale;
  Rpt=convex?Vx+Rpx:Vx-Rpx;
  Fpt=convex?Vx+Rpx/2:Vx-Rpx/2;
  halfH=Math.min(Math.max(110,Rpx*.8),300,cy-75,H-125-cy,Rpx*.98);
  xb=cc.inf?Vx:Vx-sImg*scale;
  const up=Math.max(p.h,hImg>0?hImg:0)*scale,dn=(hImg<0?-hImg:0)*scale;
  if(up<=cy-75&&dn<=H-125-cy&&bx>=xL&&Math.min(Rpt,Fpt)>=xL-10&&
   Math.max(Rpt,Fpt)<=xR-10&&(cc.inf||(xb>=xL-10&&xb<=xR-10))&&Vx<=xR-90)break;
  scale*=.94;
 }
 scale=Math.max(scale,6);
 Rpx=Math.max(90,p.R*scale);
 Vx=Math.round(cxS+p.s*scale/2);
 bx=Vx-p.s*scale;
 Rpt=convex?Vx+Rpx:Vx-Rpx;
 Fpt=convex?Vx+Rpx/2:Vx-Rpx/2;
 halfH=Math.min(Math.max(110,Rpx*.8),300,cy-75,H-125-cy,Rpx*.98);
 xb=cc.inf?Vx:Vx-sImg*scale;
 const yb=cc.inf?cy:cy-hImg*scale;

 const Cc={x:convex?Vx+Rpx:Vx-Rpx,y:cy};
 const thm=Math.asin(Math.min(halfH/Rpx,.95));
 const sag=Rpx*(1-Math.cos(thm));
 const vertH={x:Vx,y:cy},topH={x:convex?Vx+sag:Vx-sag,y:cy-halfH},
  botH={x:topH.x,y:cy+halfH};

 vc.setLineDash([6,6]);vc.strokeStyle='rgba(140,160,220,.5)';vc.lineWidth=1.5;
 vc.beginPath();vc.moveTo(70,cy);vc.lineTo(W-80,cy);vc.stroke();vc.setLineDash([]);
 vc.fillStyle='rgba(148,166,195,.75)';vc.font='9px JetBrains Mono';vc.textAlign='left';
 vc.fillText('Optical Axis',74,cy-8);

 vc.strokeStyle='rgba(157,123,255,.15)';vc.lineWidth=1;
 vc.beginPath();vc.moveTo(Vx,18);vc.lineTo(Vx,H-26);vc.stroke();

 const xs=[bx,Rpt,Fpt,Vx,xb].filter(x=>isFinite(x));
 const axL=Math.max(70,Math.min(...xs)-55);
 const axR=Math.min(W-85,Math.max(...xs)+55+90);
 if(S.o.zone!==false){
  const zc=x=>clamp(x,axL+28,axR-28);
  vc.fillStyle=c1;vc.font='600 13px Outfit';vc.textAlign='center';vc.textBaseline='middle';
  if(!convex){
   vc.fillText('III',zc((axL+Rpt)/2),cy);
   vc.fillText('II',zc((Rpt+Fpt)/2),cy);
   vc.fillText('I',zc((Fpt+Vx)/2),cy);
  }else vc.fillText('I',zc((axL+Vx)/2),cy);
  vc.fillText('IV',zc(Vx+70),cy);
  vc.textBaseline='alphabetic';
 }

 if(S.o.fclabel){
  vc.save();
  vc.fillStyle='#F7D046';vc.strokeStyle='rgba(50,52,66,.85)';vc.lineWidth=1.5;
  vc.beginPath();vc.arc(Fpt,cy,5.5,0,7);vc.fill();vc.stroke();
  vc.font='10px JetBrains Mono';vc.textAlign='center';
  vc.fillText('F',Fpt,cy+19);
  vc.strokeStyle='rgba(237,242,252,.6)';
  vc.beginPath();vc.moveTo(Rpt,cy-6);vc.lineTo(Rpt,cy+6);vc.stroke();
  vc.fillText('R',Rpt,cy-12);
  vc.restore();
 }

 vc.save();
 vc.strokeStyle='rgba(18,24,44,.95)';vc.lineWidth=7;
 vc.beginPath();
 if(convex)vc.arc(Cc.x,cy,Math.max(Rpx-5,40),Math.PI-thm,Math.PI+thm);
 else vc.arc(Cc.x,cy,Rpx+5,-thm,thm);
 vc.stroke();
 const Mg=vc.createLinearGradient(Vx,cy-halfH,Vx,cy+halfH);
 Mg.addColorStop(0,'#8FA2BC');Mg.addColorStop(.5,'#E8F0FC');Mg.addColorStop(1,'#8FA2BC');
 vc.strokeStyle=Mg;vc.lineWidth=6;vc.lineCap='round';
 vc.shadowColor='rgba(200,220,255,.7)';vc.shadowBlur=14;
 vc.beginPath();
 if(convex)vc.arc(Cc.x,cy,Rpx,Math.PI-thm,Math.PI+thm);
 else vc.arc(Cc.x,cy,Rpx,-thm,thm);
 vc.stroke();
 vc.shadowBlur=0;
 vc.strokeStyle='rgba(255,255,255,.2)';vc.lineWidth=9;
 vc.beginPath();
 if(convex)vc.arc(Cc.x,cy,Rpx+4,Math.PI-thm,Math.PI+thm);
 else vc.arc(Cc.x,cy,Math.max(Rpx-4,36),-thm,thm);
 vc.stroke();
 vc.restore();vc.lineCap='butt';

 const bw=Math.max(9,scale*.38);
 const byTop=cy-p.h*scale;
 const A={x:bx,y:byTop};
 const C2={x:bx,y:cy};
 const imgVis=!cc.inf&&xb>=xL-30&&xb<=W-40&&Math.abs(yb-cy)<=H-60;
 const y2=cy;

 const drawCandle=(x,topY,ghost)=>{
  vc.save();
  const fl=1+.12*Math.sin(t*9),fd=topY>cy?1:-1,fy=topY+fd*6*fl;
  const y0=Math.min(topY,cy),hh=Math.abs(cy-topY);
  if(ghost){
   vc.fillStyle='rgba(157,123,255,.10)';
   vc.strokeStyle='#9D7BFF';vc.lineWidth=2;vc.setLineDash([5,4]);
   vc.beginPath();vc.roundRect(x-bw/2,y0,bw,hh,3);vc.fill();vc.stroke();
   vc.beginPath();vc.arc(x,fy,7*fl,0,7);vc.stroke();
   vc.setLineDash([]);vc.restore();return}
  vc.fillStyle='rgba(237,242,252,.85)';
  vc.beginPath();vc.roundRect(x-bw/2,y0,bw,hh,3);vc.fill();
  vc.fillStyle='rgba(255,255,255,.25)';
  vc.fillRect(x+bw*.3,y0+3,bw*.15,Math.max(hh-6,2));
  vc.shadowColor='#FFC46B';vc.shadowBlur=14;
  const fg2=vc.createRadialGradient(x,fy,0,x,fy,10*fl);
  fg2.addColorStop(0,'#FFF3C9');fg2.addColorStop(.5,'#FFC46B');fg2.addColorStop(1,'rgba(255,140,60,0)');
  vc.fillStyle=fg2;vc.beginPath();vc.arc(x,fy,10*fl,0,7);vc.fill();
  vc.restore()};

 if(S.o.img!==false&&!cc.inf&&imgVis)drawCandle(xb,yb,cc.sPrime<0);
 drawCandle(bx,byTop,false);

 const imgRefl=(Px,Py,tx,ty)=>{
  let ux=Px-tx,uy=Py-ty;const L=Math.hypot(ux,uy)||1;ux/=L;uy/=L;
  if(ux>0){ux=-ux;uy=-uy}
  return{ux,uy}};
 const uInf=(sx,sy)=>{let ux=sx-Cc.x,uy=sy-Cc.y;
  if(!convex){ux=-ux;uy=-uy}
  const L=Math.hypot(ux,uy)||1;
  return{ux:ux/L,uy:uy/L}};
 const edgeT=(x,y,ux,uy)=>{let T=1e5;
  if(ux<-1e-6)T=Math.min(T,(x+40)/(-ux));
  else if(ux>1e-6)T=Math.min(T,(W+40-x)/ux);
  if(uy<-1e-6)T=Math.min(T,(y+40)/(-uy));
  else if(uy>1e-6)T=Math.min(T,(H+40-y)/uy);
  return T};
 const raySet=(sx,sy,hits,col,plain,tx,ty)=>{
  hits.forEach(hP=>{
   vc.save();
   if(!plain){vc.shadowColor=col;vc.shadowBlur=8}
   vc.strokeStyle=col;vc.lineWidth=2.4;
   if(hP.free){
    const dl=Math.hypot(hP.x-sx,hP.y-sy)||1;
    const T=edgeT(sx,sy,(hP.x-sx)/dl,(hP.y-sy)/dl);
    vc.beginPath();vc.moveTo(sx,sy);
    vc.lineTo(sx+(hP.x-sx)/dl*T,sy+(hP.y-sy)/dl*T);vc.stroke();
    vc.restore();return}
   vc.beginPath();vc.moveTo(sx,sy);vc.lineTo(hP.x,hP.y);vc.stroke();
   const dir=hP.d||(cc.inf?uInf(sx,sy):imgRefl(hP.x,hP.y,tx,ty));
   const T=edgeT(hP.x,hP.y,dir.ux,dir.uy);
   vc.beginPath();vc.moveTo(hP.x,hP.y);
   vc.lineTo(hP.x+dir.ux*T,hP.y+dir.uy*T);vc.stroke();
   vc.shadowBlur=0;
   if(S.o.dash!==false&&!cc.inf&&cc.sPrime<0){
    vc.globalAlpha=.62;vc.setLineDash([6,6]);vc.lineWidth=1.7;
    vc.beginPath();vc.moveTo(hP.x,hP.y);vc.lineTo(tx,ty);vc.stroke();
    vc.setLineDash([])}
   vc.restore()})};

 const focHit=sy=>{
  const fx=convex?Vx+Rpx/2:Vx-Rpx/2;
  let dx=fx-bx,dy=cy-sy;
  if(Math.abs(dx)<Math.abs(dy)*1e-3)
   return{free:true,x:bx,y:sy+(dy>=0?1:-1)};
  if(dx<0){dx=-dx;dy=-dy}
  return{x:Vx,y:sy+dy*(Vx-bx)/dx}};
 const arcHit=(sx,sy,dxu,dyu)=>{
  const ox=sx-Cc.x,oy=sy-Cc.y;
  const bq=2*(ox*dxu+oy*dyu),cq=ox*ox+oy*oy-Rpx*Rpx;
  const disc=bq*bq-4*cq;if(disc<0)return null;
  const sq=Math.sqrt(disc);
  for(const tt of[(-bq-sq)/2,(-bq+sq)/2]){
   if(tt>0.5){
    const x=sx+dxu*tt,y=sy+dyu*tt;
    if(Math.abs(y-cy)<=halfH+.5&&(convex?x<=Vx+sag+.5:x>=Vx-sag-.5))
     return{x,y}}}
  return null};
 const buildHits=sy=>{
  if(mode==='none')return[];
  if(mode==='marginal')return[vertH,topH,botH];
  if(mode==='principal'){
   const out=[{x:Vx,y:sy},vertH];
   const h3=focHit(sy);
   if(h3)out.push(h3);
   return out}
  const out=[];
  for(let i=0;i<20;i++){
   const a=(-60+120*i/19)*DEG;
   out.push(arcHit(bx,sy,Math.cos(a),Math.sin(a))||
    {free:true,x:bx+Math.cos(a),y:sy+Math.sin(a)})}
  return out};

 if(mode!=='none'){
  const plain=mode==='many';
  if(S.o.titik2!==false)raySet(C2.x,C2.y,buildHits(C2.y),ORANGE,plain,xb,y2);
  raySet(A.x,A.y,buildHits(A.y),c1,plain,xb,yb)}

 if(S.o.arcs&&(mode==='marginal'||mode==='principal')){
  const dir=cc.inf?uInf(A.x,A.y):imgRefl(vertH.x,vertH.y,xb,yb);
  const aN=Math.PI;
  const aI=Math.atan2(A.y-vertH.y,A.x-vertH.x);
  const aR=Math.atan2(dir.uy,dir.ux);
  const arcB=(a1,a2,r)=>{let dd=a2-a1;while(dd>Math.PI)dd-=2*Math.PI;
   while(dd<-Math.PI)dd+=2*Math.PI;
   vc.beginPath();for(let k=0;k<=24;k++){const aa=a1+dd*k/24;
    const x=vertH.x+Math.cos(aa)*r,y=vertH.y+Math.sin(aa)*r;
    k?vc.lineTo(x,y):vc.moveTo(x,y)}vc.stroke()};
  vc.lineWidth=2;
  vc.strokeStyle='rgba(65,232,165,.9)';arcB(aN,aI,46);
  vc.strokeStyle=c1;arcB(aN,aR,58);
  const mid1=aN+(((aI-aN)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI)/2;
  const mid2=aN+(((aR-aN)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI)/2;
  vc.font='10px JetBrains Mono';vc.textAlign='center';
  vc.fillStyle='rgba(65,232,165,.95)';
  vc.fillText('i',vertH.x+Math.cos(mid1)*62,vertH.y+Math.sin(mid1)*62+3);
  vc.fillStyle=c1;
  vc.fillText('r',vertH.x+Math.cos(mid2)*74,vertH.y+Math.sin(mid2)*74+3);
 }

 if(S.o.titik2!==false){
  vc.save();vc.fillStyle=ORANGE;vc.shadowColor=ORANGE;vc.shadowBlur=8;
  vc.beginPath();vc.arc(C2.x,C2.y,4.5,0,7);vc.fill();vc.restore();
  if(S.o.img!==false&&!cc.inf&&imgVis){
   vc.save();vc.strokeStyle=ORANGE;vc.lineWidth=1.8;vc.setLineDash([3,3]);
   vc.beginPath();vc.arc(xb,y2,4.5,0,7);vc.stroke();vc.setLineDash([]);vc.restore()}}

 if(cc.inf){
  vc.fillStyle='rgba(237,242,252,.85)';vc.font='11px JetBrains Mono';vc.textAlign='left';
  vc.fillText('s = f → sinar pantul SEJAJAR → bayangan di tak hingga (s′ = ∞)',axL+20,cy-24)
 }else if(!imgVis){
  vc.fillStyle='rgba(255,196,107,.85)';vc.font='9px JetBrains Mono';vc.textAlign='center';
  vc.fillText('* bayangan di luar bingkai (nilai aktual di HUD)',cxS,H-34)}

 vc.font='10px JetBrains Mono';vc.textAlign='center';
 if(S.o.labels!==false){
  vc.fillStyle='rgba(237,242,252,.75)';
  vc.fillText('Object',bx,cy+18);
  vc.fillText(convex?'Convex Mirror':'Concave Mirror',Vx,Math.min(cy+halfH+22,H-16));
  if(!cc.inf&&imgVis){
   const real=cc.sPrime>0;
   vc.fillStyle=real?'#41E8A5':'#9D7BFF';
   const ly=real?Math.min(yb+16,H-10):cy+18;
   vc.fillText(real?'Real Image':'Virtual Image',xb,ly);
   vc.fillText("s'="+fmt(Math.abs(cc.sPrime),2)+'m · '+tx(real?'nyata':'maya')+' '+
    tx(cc.tegak?'tegak':'terbalik')+' '+cc.size,xb,ly+14)}}

 if(S.o.amb&&mode!=='none'){
  const hs=buildHits(A.y);
  const h0=hs.find(h=>!h.free)||hs[0];
  if(h0){
   const u2=h0.free?null:(h0.d||(cc.inf?uInf(A.x,A.y):imgRefl(h0.x,h0.y,xb,yb)));
   ambPh.forEach((q,k)=>{
    q.p=(q.p+.004+.002*(k%3))%1;
    let ax,ay;
    if(h0.free){
     const dl=Math.hypot(h0.x-A.x,h0.y-A.y)||1;
     const T=edgeT(A.x,A.y,(h0.x-A.x)/dl,(h0.y-A.y)/dl);
     ax=A.x+(h0.x-A.x)/dl*q.p*T;ay=A.y+(h0.y-A.y)/dl*q.p*T;
    }else{
     const T=edgeT(h0.x,h0.y,u2.ux,u2.uy);
     if(q.p<.45){ax=lerp(A.x,h0.x,q.p/.45);ay=lerp(A.y,h0.y,q.p/.45)}
     else{const w=(q.p-.45)/.55;ax=h0.x+u2.ux*w*T;ay=h0.y+u2.uy*w*T}}
    vc.fillStyle=c1+'40';vc.beginPath();vc.arc(ax,ay,1.6,0,7);vc.fill()})}}
 drawScaleBar(186,H-30,scale)}

/* ============================================================
   MODUL 02 — E1: HUKUM SNELLIUS & PEMANTULAN INTERNAL TOTAL
   ============================================================ */
function drawSnellius(W,H,t,c1,c2,p){
 const OX=Math.round(W*.5),OY=Math.round(H*.5);
 const sc=snellCalc(p);

 /* Latar medium 1 (atas) & medium 2 (bawah) dengan opasitas sebanding indeks bias */
 const a1=clamp((sc.n1-1)*.18,0,.32);
 const a2=clamp((sc.n2-1)*.22,0,.38);
 vc.fillStyle=`rgba(94,160,255,${a1})`;
 vc.fillRect(0,0,W,OY);
 vc.fillStyle=`rgba(157,123,255,${a2})`;
 vc.fillRect(0,OY,W,H-OY);

 /* Garis batas dua medium */
 const ig=vc.createLinearGradient(0,OY,W,OY);
 ig.addColorStop(0,'transparent');
 ig.addColorStop(.2,c1+'88');
 ig.addColorStop(.5,'#E8F0FC');
 ig.addColorStop(.8,c1+'88');
 ig.addColorStop(1,'transparent');
 vc.strokeStyle=ig;vc.lineWidth=2.5;
 vc.beginPath();vc.moveTo(0,OY);vc.lineTo(W,OY);vc.stroke();

 /* Garis normal vertikal (putus-putus) */
 const normH=Math.min(H*.36,230);
 vc.setLineDash([6,6]);vc.strokeStyle='rgba(237,242,252,.42)';vc.lineWidth=1.4;
 vc.beginPath();vc.moveTo(OX,OY-normH);vc.lineTo(OX,OY+normH);vc.stroke();vc.setLineDash([]);
 vc.fillStyle='rgba(148,166,195,.75)';vc.font='9px JetBrains Mono';vc.textAlign='center';
 vc.fillText('Garis Normal',OX,OY-normH-8);

 /* Garis referensi sudut kritis jika n1 > n2 */
 if(sc.thC!==null){
  const rc=sc.thC*DEG,Lc=normH*.92;
  vc.setLineDash([3,5]);vc.strokeStyle='rgba(255,196,107,.45)';vc.lineWidth=1.3;
  vc.beginPath();vc.moveTo(OX,OY);vc.lineTo(OX-Math.sin(rc)*Lc,OY-Math.cos(rc)*Lc);vc.stroke();
  vc.setLineDash([]);
  if(S.o.labels!==false){
   vc.fillStyle='rgba(255,196,107,.85)';vc.font='9px JetBrains Mono';
   vc.fillText('θc='+fmt(sc.thC,1)+'°',OX-Math.sin(rc)*(Lc+18),OY-Math.cos(rc)*(Lc+14))}}

 /* Sinar datang dari kuadran kiri atas menuju (OX, OY) */
 const rayLen=Math.min(W*.38,H*.42,320);
 const r1=sc.th1*DEG;
 const inX=OX-Math.sin(r1)*rayLen,inY=OY-Math.cos(r1)*rayLen;
 vc.save();
 vc.shadowColor=c1;vc.shadowBlur=12;
 vc.strokeStyle=c1;vc.lineWidth=3.2;
 vc.beginPath();vc.moveTo(inX,inY);vc.lineTo(OX,OY);vc.stroke();
 /* Panah arah datang */
 const mx1=lerp(inX,OX,.52),my1=lerp(inY,OY,.52);
 arrow(mx1-Math.sin(r1)*10,my1-Math.cos(r1)*10,mx1,my1,c1,2);

 /* Sinar pantul parsial (atau 100% terang saat TIR) */
 if(S.o.refl!==false||sc.tir){
  const reflX=OX+Math.sin(r1)*rayLen,reflY=OY-Math.cos(r1)*rayLen;
  vc.globalAlpha=sc.tir?1:.36;
  vc.strokeStyle=sc.tir?'#FF6B81':c1;
  vc.lineWidth=sc.tir?3.2:2;
  vc.beginPath();vc.moveTo(OX,OY);vc.lineTo(reflX,reflY);vc.stroke();
  if(sc.tir){
   const mrX=lerp(OX,reflX,.5),mrY=lerp(OY,reflY,.5);
   arrow(mrX-Math.sin(r1)*10,mrY+Math.cos(r1)*10,mrX,mrY,'#FF6B81',2)}
  vc.globalAlpha=1}

 /* Sinar bias di medium 2 (jika tidak TIR) */
 let outX=OX,outY=OY;
 if(!sc.tir){
  const r2=sc.th2*DEG;
  outX=OX+Math.sin(r2)*rayLen;outY=OY+Math.cos(r2)*rayLen;
  vc.shadowColor=c2;vc.shadowBlur=12;
  vc.strokeStyle=c2;vc.lineWidth=3.2;
  vc.beginPath();vc.moveTo(OX,OY);vc.lineTo(outX,outY);vc.stroke();
  const mx2=lerp(OX,outX,.52),my2=lerp(OY,outY,.52);
  arrow(mx2-Math.sin(r2)*10,my2-Math.cos(r2)*10,mx2,my2,c2,2)}
 vc.restore();

 /* Busur sudut θ1 & θ2 */
 if(S.o.arcs!==false){
  vc.lineWidth=2;
  const aN1=-Math.PI/2,aIn=-Math.PI/2-r1;
  vc.strokeStyle=c1;
  vc.beginPath();vc.arc(OX,OY,46,aIn,aN1);vc.stroke();
  vc.fillStyle=c1;vc.font='10px JetBrains Mono';vc.textAlign='center';
  vc.fillText('θ₁='+fmt(sc.th1,0)+'°',OX-Math.sin(r1/2)*68,OY-Math.cos(r1/2)*68);
  if(!sc.tir){
   const r2=sc.th2*DEG;
   const aN2=Math.PI/2,aOut=Math.PI/2-r2;
   vc.strokeStyle='#41E8A5';
   vc.beginPath();vc.arc(OX,OY,52,aOut,aN2);vc.stroke();
   vc.fillStyle='#41E8A5';
   vc.fillText('θ₂='+fmt(sc.th2,1)+'°',OX+Math.sin(r2/2)*74,OY+Math.cos(r2/2)*74+4)
  }else{
   vc.fillStyle='#FF6B81';vc.font='700 11px JetBrains Mono';
   vc.fillText(tx('PEMANTULAN INTERNAL TOTAL (TIR)')+' · θᵣ = '+fmt(sc.th1,0)+'°',OX,OY+46)}}

 /* Label nama medium & indeks bias */
 if(S.o.labels!==false){
  vc.font='600 11px JetBrains Mono';vc.textAlign='left';
  vc.fillStyle='rgba(237,242,252,.85)';
  vc.fillText(`MEDIUM 1 · ${mediumName(sc.n1)} (n₁ = ${fmt(sc.n1,2)})`,96,OY-22);
  vc.fillText(`MEDIUM 2 · ${mediumName(sc.n2)} (n₂ = ${fmt(sc.n2,2)})`,96,OY+30)}

 /* Partikel foton bergerak */
 if(S.o.amb!==false){
  ambPh.forEach((q,k)=>{
   q.p=(q.p+.005+.002*(k%3))%1;
   let ax,ay;
   if(q.p<.5){const u=q.p*2;ax=lerp(inX,OX,u);ay=lerp(inY,OY,u)}
   else{const u=(q.p-.5)*2;
    if(sc.tir){ax=lerp(OX,OX+Math.sin(r1)*rayLen,u);ay=lerp(OY,OY-Math.cos(r1)*rayLen,u)}
    else{ax=lerp(OX,outX,u);ay=lerp(OY,outY,u)}}
   vc.fillStyle=(sc.tir?'#FF6B81':c1)+'66';vc.beginPath();vc.arc(ax,ay,1.8,0,7);vc.fill()})}
}

/* ============================================================
   MODUL 02 — E2: PEMBIASAN & DISPERSI PRISMA SEGITIGA
   ============================================================ */
function drawPrism(W,H,t,c1,c2,p){
 const OX=Math.round(W*.5),OY=Math.round(H*.52);
 const pc=prismCalc(p);
 const side=Math.min(W*.34,H*.56,280);
 const halfB=(pc.beta/2)*DEG;
 const hTri=side*Math.cos(halfB),halfW=side*Math.sin(halfB);

 /* Tiga titik sudut prisma: puncak A, kiri bawah B, kanan bawah C */
 const A={x:OX,y:OY-hTri*.55};
 const B={x:OX-halfW,y:A.y+hTri};
 const C={x:OX+halfW,y:A.y+hTri};

 /* Gambar badan kaca prisma */
 vc.save();
 const pg=vc.createLinearGradient(B.x,A.y,C.x,C.y);
 pg.addColorStop(0,'rgba(157,123,255,.16)');
 pg.addColorStop(.5,'rgba(62,214,255,.10)');
 pg.addColorStop(1,'rgba(157,123,255,.18)');
 vc.fillStyle=pg;
 vc.strokeStyle='rgba(210,228,255,.78)';vc.lineWidth=2.5;
 vc.shadowColor='rgba(157,123,255,.45)';vc.shadowBlur=16;
 vc.beginPath();vc.moveTo(A.x,A.y);vc.lineTo(B.x,B.y);vc.lineTo(C.x,C.y);vc.closePath();
 vc.fill();vc.stroke();
 vc.restore();

 /* Titik masuk P1 di tengah sisi kiri AB */
 const P1={x:lerp(A.x,B.x,.52),y:lerp(A.y,B.y,.52)};
 /* Normal sisi kiri (mengarah keluar ke kiri atas) */
 const angAB=Math.atan2(B.y-A.y,B.x-A.x);
 const n1Out=angAB+Math.PI/2;
 const n1In=n1Out+Math.PI;

 /* Arah sinar datang (membentuk sudut th1 terhadap normal luar sisi AB) */
 const th1Rad=pc.th1*DEG;
 const dirInAng=n1In+th1Rad;
 const rayL=Math.min(W*.32,260);
 const S0={x:P1.x-Math.cos(dirInAng)*rayL,y:P1.y-Math.sin(dirInAng)*rayL};

 /* Arah sinar bias di dalam prisma */
 const r1Rad=pc.r1*DEG;
 const dirMidAng=n1In+r1Rad;
 const dxM=Math.cos(dirMidAng),dyM=Math.sin(dirMidAng);

 /* Perpotongan sinar dalam prisma dengan sisi kanan AC */
 const denom=(C.x-A.x)*dyM-(C.y-A.y)*dxM;
 const tHit=Math.abs(denom)>1e-5?((C.x-A.x)*(A.y-P1.y)-(C.y-A.y)*(A.x-P1.x))/denom:80;
 const P2={x:P1.x+dxM*Math.max(10,tHit),y:P1.y+dyM*Math.max(10,tHit)};

 /* Normal sisi kanan AC (mengarah keluar ke kanan atas) */
 const angAC=Math.atan2(C.y-A.y,C.x-A.x);
 const n2Out=angAC-Math.PI/2;

 /* Garis normal di P1 dan P2 */
 if(S.o.arcs!==false){
  vc.setLineDash([4,5]);vc.strokeStyle='rgba(237,242,252,.38)';vc.lineWidth=1.2;
  vc.beginPath();
  vc.moveTo(P1.x+Math.cos(n1Out)*55,P1.y+Math.sin(n1Out)*55);
  vc.lineTo(P1.x+Math.cos(n1In)*55,P1.y+Math.sin(n1In)*55);
  vc.moveTo(P2.x+Math.cos(n2Out)*55,P2.y+Math.sin(n2Out)*55);
  vc.lineTo(P2.x-Math.cos(n2Out)*55,P2.y-Math.sin(n2Out)*55);
  vc.stroke();vc.setLineDash([])}

 /* Gambar berkas sinar datang & sinar di dalam prisma */
 vc.save();
 vc.shadowColor=c1;vc.shadowBlur=10;
 vc.strokeStyle=c1;vc.lineWidth=3;
 vc.beginPath();vc.moveTo(S0.x,S0.y);vc.lineTo(P1.x,P1.y);vc.lineTo(P2.x,P2.y);vc.stroke();

 /* Sinar keluar dari sisi kanan AC */
 if(pc.tir){
  const tirAng=n2Out+Math.PI+(pc.r2*DEG);
  const P3={x:P2.x+Math.cos(tirAng)*110,y:P2.y+Math.sin(tirAng)*110};
  vc.strokeStyle='#FF6B81';
  vc.beginPath();vc.moveTo(P2.x,P2.y);vc.lineTo(P3.x,P3.y);vc.stroke();
 }else if(S.o.disp){
  /* Dispersi spektrum pelangi (Merah → Ungu) */
  const spec=[
   ['#FF4D6D',-.028],['#FF9E3B',-.016],['#FFE066',-.005],
   ['#41E8A5',.008],['#3ED6FF',.020],['#9D7BFF',.034]];
  spec.forEach(([col,dn])=>{
   const sp=prismCalc({...p,n:pc.n+dn});
   if(sp.tir)return;
   const outA=n2Out+(sp.th2*DEG);
   vc.shadowColor=col;vc.strokeStyle=col;vc.lineWidth=2.1;
   vc.beginPath();vc.moveTo(P2.x,P2.y);
   vc.lineTo(P2.x+Math.cos(outA)*rayL,P2.y+Math.sin(outA)*rayL);vc.stroke()});
 }else{
  const outAng=n2Out+(pc.th2*DEG);
  const S2={x:P2.x+Math.cos(outAng)*rayL,y:P2.y+Math.sin(outAng)*rayL};
  vc.beginPath();vc.moveTo(P2.x,P2.y);vc.lineTo(S2.x,S2.y);vc.stroke();
  /* Garis perpanjangan sinar datang & mundur sinar keluar untuk menunjukkan sudut deviasi δ */
  if(S.o.labels!==false){
   vc.shadowBlur=0;vc.setLineDash([5,5]);vc.strokeStyle='rgba(255,196,107,.55)';vc.lineWidth=1.4;
   vc.beginPath();
   vc.moveTo(P1.x,P1.y);vc.lineTo(P1.x+Math.cos(dirInAng)*180,P1.y+Math.sin(dirInAng)*180);
   vc.moveTo(P2.x,P2.y);vc.lineTo(P2.x-Math.cos(outAng)*150,P2.y-Math.sin(outAng)*150);
   vc.stroke();vc.setLineDash([])}}
 vc.restore();

 /* Label sudut pembias β & info prisma */
 vc.font='10px JetBrains Mono';vc.textAlign='center';
 vc.fillStyle='#F7D046';vc.fillText('β='+pc.beta+'°',A.x,A.y+28);
 if(S.o.labels!==false){
  vc.fillStyle='rgba(237,242,252,.78)';
  vc.fillText(`${tx('Prisma Kaca')} (n = ${fmt(pc.n,2)})`,OX,C.y+22);
  if(!pc.tir){
   vc.fillStyle='#FFC46B';
   vc.fillText(`${tx('Sudut Deviasi')} δ = ${fmt(pc.dev,2)}°`,OX,C.y+38)}}
}

/* ============================================================
   MODUL 02 — E3 & E4: LENSA CEMBUNG & LENSA CEKUNG (PRESISI PhET)
   ============================================================ */
function drawLens(W,H,t,c1,c2,p){
 const concave=S.exp==='LENSA_CEKUNG';
 const cc=lensCalc(p,concave);
 const mode=p.rays||'marginal';
 const ORANGE='#FF7A1A';
 const cy=Math.round(H*.5);
 const xL=150,xR=W-140;
 const cxS=Math.round((xL+xR)/2);
 const sImg=cc.inf?0:cc.sPrime,hImg=cc.inf?0:cc.hp;

 /* Iterasi skala agar benda, F1, F2, 2F1, 2F2, dan bayangan muat di layar */
 let scale=36,Vx=cxS,bx=0,Fpx=0,xb=0,halfH=140;
 for(let it=0;it<90;it++){
  Fpx=Math.max(55,p.f*scale);
  Vx=cxS;
  bx=Vx-p.s*scale;
  xb=cc.inf?Vx:Vx+sImg*scale;
  halfH=Math.min(Math.max(115,Fpx*.85),260,cy-75,H-115-cy);
  const up=Math.max(p.h,hImg>0?hImg:0)*scale,dn=(hImg<0?-hImg:0)*scale;
  if(up<=cy-75&&dn<=H-115-cy&&bx>=xL&&(Vx-2*Fpx)>=xL-10&&
   (Vx+2*Fpx)<=xR+10&&(cc.inf||(xb>=xL-10&&xb<=xR+10)))break;
  scale*=.94;
 }
 scale=Math.max(scale,6);
 Fpx=Math.max(55,p.f*scale);
 Vx=cxS;
 bx=Vx-p.s*scale;
 xb=cc.inf?Vx:Vx+sImg*scale;
 halfH=Math.min(Math.max(115,Fpx*.85),260,cy-75,H-115-cy);
 const yb=cc.inf?cy:cy-hImg*scale;

 const F1x=Vx-Fpx,F2x=Vx+Fpx;
 const F2L=Vx-2*Fpx,F2R=Vx+2*Fpx;

 /* Sumbu utama dashed */
 vc.setLineDash([6,6]);vc.strokeStyle='rgba(140,160,220,.5)';vc.lineWidth=1.5;
 vc.beginPath();vc.moveTo(70,cy);vc.lineTo(W-80,cy);vc.stroke();vc.setLineDash([]);
 vc.fillStyle='rgba(148,166,195,.75)';vc.font='9px JetBrains Mono';vc.textAlign='left';
 vc.fillText('Optical Axis',74,cy-8);

 /* Bidang vertikal tipis lensa */
 vc.strokeStyle='rgba(157,123,255,.16)';vc.lineWidth=1;
 vc.beginPath();vc.moveTo(Vx,18);vc.lineTo(Vx,H-26);vc.stroke();

 /* Zona I-III untuk lensa cembung */
 if(S.o.zone!==false&&!concave){
  const axL=Math.max(85,Math.min(bx,F2L)-45);
  const zc=x=>clamp(x,axL+24,Vx-24);
  vc.fillStyle=c1;vc.font='600 13px Outfit';vc.textAlign='center';vc.textBaseline='middle';
  vc.fillText('III',zc((axL+F2L)/2),cy);
  vc.fillText('II',zc((F2L+F1x)/2),cy);
  vc.fillText('I',zc((F1x+Vx)/2),cy);
  vc.textBaseline='alphabetic';
 }

 /* Titik Fokus F1, F2 & 2F */
 if(S.o.fclabel!==false){
  vc.save();
  [[F1x,'F₁'],[F2x,'F₂']].forEach(([fx,lbl])=>{
   vc.fillStyle='#F7D046';vc.strokeStyle='rgba(50,52,66,.85)';vc.lineWidth=1.5;
   vc.beginPath();vc.arc(fx,cy,5,0,7);vc.fill();vc.stroke();
   vc.font='10px JetBrains Mono';vc.textAlign='center';
   vc.fillText(lbl,fx,cy+19)});
  [[F2L,'2F₁'],[F2R,'2F₂']].forEach(([fx,lbl])=>{
   vc.strokeStyle='rgba(237,242,252,.55)';vc.fillStyle='rgba(237,242,252,.7)';
   vc.beginPath();vc.moveTo(fx,cy-5);vc.lineTo(fx,cy+5);vc.stroke();
   vc.font='9px JetBrains Mono';vc.textAlign='center';
   vc.fillText(lbl,fx,cy-11)});
  vc.restore();
 }

 /* Gambar Lensa Kaca Transparan (Bikonveks atau Bikonkaf) */
 vc.save();
 const lg=vc.createLinearGradient(Vx-22,cy-halfH,Vx+22,cy+halfH);
 lg.addColorStop(0,'rgba(157,123,255,.24)');
 lg.addColorStop(.5,'rgba(62,214,255,.16)');
 lg.addColorStop(1,'rgba(157,123,255,.24)');
 vc.fillStyle=lg;
 vc.strokeStyle='rgba(200,225,255,.82)';vc.lineWidth=2.5;
 vc.shadowColor='rgba(157,123,255,.5)';vc.shadowBlur=15;
 vc.beginPath();
 if(!concave){
  const bulge=Math.min(26,halfH*.18);
  vc.moveTo(Vx,cy-halfH);
  vc.quadraticCurveTo(Vx+bulge,cy,Vx,cy+halfH);
  vc.quadraticCurveTo(Vx-bulge,cy,Vx,cy-halfH);
 }else{
  const edgeW=18,waist=6;
  vc.moveTo(Vx-edgeW,cy-halfH);
  vc.lineTo(Vx+edgeW,cy-halfH);
  vc.quadraticCurveTo(Vx+waist,cy,Vx+edgeW,cy+halfH);
  vc.lineTo(Vx-edgeW,cy+halfH);
  vc.quadraticCurveTo(Vx-waist,cy,Vx-edgeW,cy-halfH);
 }
 vc.closePath();vc.fill();vc.stroke();
 vc.restore();

 /* Benda lilin & bayangan */
 const bw=Math.max(9,scale*.38);
 const byTop=cy-p.h*scale;
 const A={x:bx,y:byTop};
 const C2={x:bx,y:cy}; /* Titik kedua tepat di ujung bawah benda */
 const imgVis=!cc.inf&&xb>=70&&xb<=W-70&&Math.abs(yb-cy)<=H-60;

 const drawCandle=(x,topY,ghost)=>{
  vc.save();
  const fl=1+.12*Math.sin(t*9),fd=topY>cy?1:-1,fy=topY+fd*6*fl;
  const y0=Math.min(topY,cy),hh=Math.abs(cy-topY);
  if(ghost){
   vc.fillStyle='rgba(157,123,255,.10)';
   vc.strokeStyle='#9D7BFF';vc.lineWidth=2;vc.setLineDash([5,4]);
   vc.beginPath();vc.roundRect(x-bw/2,y0,bw,hh,3);vc.fill();vc.stroke();
   vc.beginPath();vc.arc(x,fy,7*fl,0,7);vc.stroke();
   vc.setLineDash([]);vc.restore();return}
  vc.fillStyle='rgba(237,242,252,.85)';
  vc.beginPath();vc.roundRect(x-bw/2,y0,bw,hh,3);vc.fill();
  vc.fillStyle='rgba(255,255,255,.25)';
  vc.fillRect(x+bw*.3,y0+3,bw*.15,Math.max(hh-6,2));
  vc.shadowColor='#FFC46B';vc.shadowBlur=14;
  const fg2=vc.createRadialGradient(x,fy,0,x,fy,10*fl);
  fg2.addColorStop(0,'#FFF3C9');fg2.addColorStop(.5,'#FFC46B');fg2.addColorStop(1,'rgba(255,140,60,0)');
  vc.fillStyle=fg2;vc.beginPath();vc.arc(x,fy,10*fl,0,7);vc.fill();
  vc.restore()};

 if(S.o.img!==false&&!cc.inf&&imgVis)drawCandle(xb,yb,cc.sPrime<0);
 drawCandle(bx,byTop,false);

 /* Mesin sinar bias tipis lensa (merambat ke kanan +x) */
 const edgeT=(x,y,ux,uy)=>{let T=1e5;
  if(ux>1e-6)T=Math.min(T,(W+40-x)/ux);
  else if(ux<-1e-6)T=Math.min(T,(x+40)/(-ux));
  if(uy>1e-6)T=Math.min(T,(H+40-y)/uy);
  else if(uy<-1e-6)T=Math.min(T,(y+40)/(-uy));
  return T};

 const lensRefrDir=(hy,ty)=>{
  /* Jika bayangan nyata (xb > Vx): sinar bias menuju (xb, ty) */
  if(cc.sPrime>0){
   let ux=xb-Vx,uy=ty-hy;const L=Math.hypot(ux,uy)||1;
   return{ux:ux/L,uy:uy/L}}
  /* Jika bayangan maya (xb < Vx): sinar bias divergen seolah berasal dari (xb, ty) */
  let ux=Vx-xb,uy=hy-ty;const L=Math.hypot(ux,uy)||1;
  return{ux:ux/L,uy:uy/L}};

 const uInf=(sy)=>{
  let ux=Vx-bx,uy=cy-sy;const L=Math.hypot(ux,uy)||1;
  return{ux:ux/L,uy:uy/L}};

 const raySet=(sx,sy,hits,col,plain,ty)=>{
  hits.forEach(hP=>{
   vc.save();
   if(!plain){vc.shadowColor=col;vc.shadowBlur=8}
   vc.strokeStyle=col;vc.lineWidth=2.3;
   if(hP.free){
    const dl=Math.hypot(hP.x-sx,hP.y-sy)||1;
    const T=edgeT(sx,sy,(hP.x-sx)/dl,(hP.y-sy)/dl);
    vc.beginPath();vc.moveTo(sx,sy);vc.lineTo(sx+(hP.x-sx)/dl*T,sy+(hP.y-sy)/dl*T);vc.stroke();
    vc.restore();return}
   /* Sinar datang dari benda ke bidang lensa */
   vc.beginPath();vc.moveTo(sx,sy);vc.lineTo(Vx,hP.y);vc.stroke();
   /* Arah sinar bias ke kanan lensa */
   const dir=cc.inf?uInf(sy):lensRefrDir(hP.y,ty);
   const T=edgeT(Vx,hP.y,dir.ux,dir.uy);
   vc.beginPath();vc.moveTo(Vx,hP.y);vc.lineTo(Vx+dir.ux*T,hP.y+dir.uy*T);vc.stroke();
   vc.shadowBlur=0;
   /* Perpanjangan maya ke kiri lensa bila bayangan maya (s' < 0) */
   if(S.o.dash!==false&&!cc.inf&&cc.sPrime<0){
    vc.globalAlpha=.62;vc.setLineDash([6,6]);vc.lineWidth=1.7;
    vc.beginPath();vc.moveTo(Vx,hP.y);vc.lineTo(xb,ty);vc.stroke();
    vc.setLineDash([])}
   vc.restore()})};

 const buildHits=sy=>{
  if(mode==='none')return[];
  if(mode==='marginal')return[{y:cy-halfH+8},{y:cy},{y:cy+halfH-8}];
  if(mode==='principal'){
   const out=[{y:sy},{y:cy}];
   const fTarget=concave?F2x:F1x;
   const dx=fTarget-bx;
   if(Math.abs(dx)>1e-3){
    const hy=sy+(cy-sy)*(Vx-bx)/dx;
    out.push({y:hy});
   }
   return out}
  const out=[];
  for(let i=0;i<18;i++){
   const a=(-55+110*i/17)*DEG;
   const hy=sy+Math.tan(a)*(Vx-bx);
   if(Math.abs(hy-cy)<=halfH)out.push({y:hy});
   else out.push({free:true,x:bx+Math.cos(a),y:sy+Math.sin(a)})}
  return out};

 if(mode!=='none'){
  const plain=mode==='many';
  if(S.o.titik2!==false)raySet(C2.x,C2.y,buildHits(C2.y),ORANGE,plain,cy);
  raySet(A.x,A.y,buildHits(A.y),c1,plain,yb)}

 /* Titik kedua oranye tepat di ujung bawah benda & cincin bayangannya */
 if(S.o.titik2!==false){
  vc.save();vc.fillStyle=ORANGE;vc.shadowColor=ORANGE;vc.shadowBlur=8;
  vc.beginPath();vc.arc(C2.x,C2.y,4.5,0,7);vc.fill();vc.restore();
  if(S.o.img!==false&&!cc.inf&&imgVis){
   vc.save();vc.strokeStyle=ORANGE;vc.lineWidth=1.8;vc.setLineDash([3,3]);
   vc.beginPath();vc.arc(xb,cy,4.5,0,7);vc.stroke();vc.setLineDash([]);vc.restore()}}

 if(cc.inf){
  vc.fillStyle='rgba(237,242,252,.85)';vc.font='11px JetBrains Mono';vc.textAlign='center';
  vc.fillText('s = f → sinar bias SEJAJAR → bayangan di tak hingga (s′ = ∞)',cxS,cy-halfH-14)
 }else if(!imgVis){
  vc.fillStyle='rgba(255,196,107,.85)';vc.font='9px JetBrains Mono';vc.textAlign='center';
  vc.fillText('* bayangan di luar bingkai (nilai aktual pada Hasil Pengukuran)',cxS,H-34)}

 vc.font='10px JetBrains Mono';vc.textAlign='center';
 if(S.o.labels!==false){
  vc.fillStyle='rgba(237,242,252,.75)';
  vc.fillText('Object',bx,cy+18);
  vc.fillText(concave?'Concave Lens':'Convex Lens',Vx,Math.min(cy+halfH+22,H-16));
  if(!cc.inf&&imgVis){
   const real=cc.sPrime>0;
   vc.fillStyle=real?'#41E8A5':'#9D7BFF';
   const ly=real?Math.min(yb+16,H-10):cy+18;
   vc.fillText(real?'Real Image':'Virtual Image',xb,ly);
   vc.fillText("s'="+fmt(Math.abs(cc.sPrime),2)+'m · '+tx(real?'nyata':'maya')+' '+
    tx(cc.tegak?'tegak':'terbalik')+' '+cc.size,xb,ly+14)}}

 drawScaleBar(186,H-30,scale)}

/* ============================================================
   CONSOLE ANALISIS (Terparkir di Tumpukan Pojok Kiri Bawah)
   ============================================================ */
export function positionConsole(){
 const c=document.getElementById('console');if(!c)return;
 c.style.left='';c.style.top='';
 c.classList.add('show');
}