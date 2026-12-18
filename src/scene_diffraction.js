/* ============================================================
   AXIOM | scene_diffraction.js — visualisasi kanvas Modul 03 (Kisi Difraksi)
   ============================================================ */
import {t} from './i18n.js';
import {fmt,clamp,DEG} from './core.js';
import {S,P,hidden} from './state.js';
import {singleSlitCalc,gratingCalc,spectroCalc,wavelengthToHex} from './physics.js';
const uw=W=>W<600?W-78:W; // lebar terpakai: di HP menu kanan menutupi ±78 px

function hexRgba(hex,a){
 const h=hex.replace('#','');
 const r=parseInt(h.slice(0,2),16);
 const g=parseInt(h.slice(2,4),16);
 const b=parseInt(h.slice(4,6),16);
 return`rgba(${r},${g},${b},${a})`;
}

function drawLaserEmitter(ctx,x,cy,col,label){
 ctx.save();
 const grad=ctx.createLinearGradient(x-38,cy-14,x+14,cy+14);
 grad.addColorStop(0,'#1e293b');
 grad.addColorStop(1,'#0f172a');
 ctx.fillStyle=grad;
 ctx.strokeStyle='rgba(255,255,255,.22)';
 ctx.lineWidth=1.3;
 ctx.beginPath();
 ctx.roundRect(x-38,cy-14,48,28,6);
 ctx.fill();
 ctx.stroke();

 ctx.fillStyle=col;
 ctx.shadowColor=col;
 ctx.shadowBlur=12;
 ctx.beginPath();
 ctx.roundRect(x+8,cy-6,6,12,2);
 ctx.fill();
 ctx.shadowBlur=0;

 if(S.o.labels&&label){
  ctx.font='600 10px "JetBrains Mono",monospace';
  ctx.fillStyle='rgba(226,232,240,.85)';
  ctx.textAlign='center';
  ctx.fillText(label,Math.max(x-14,ctx.measureText(label).width/2+4),cy-22); // jangan terpotong tepi kiri
 }
 ctx.restore();
}

function drawPlaneWaves(ctx,x1,x2,cy,halfH,col,now){
 ctx.save();
 const step=22;
 const shift=((now||0)*0.035)%step;
 ctx.strokeStyle=hexRgba(col,.32);
 ctx.lineWidth=1.3;
 for(let x=x1+shift;x<x2-6;x+=step){
  ctx.beginPath();
  ctx.moveTo(x,cy-halfH);
  ctx.lineTo(x,cy+halfH);
  ctx.stroke();
 }
 ctx.restore();
}

function drawDistanceBracket(ctx,x1,x2,y,text){
 ctx.save();
 ctx.strokeStyle='rgba(148,166,195,.35)';
 ctx.fillStyle='rgba(203,213,225,.85)';
 ctx.lineWidth=1;
 ctx.setLineDash([3,4]);
 ctx.beginPath();
 ctx.moveTo(x1,y-14);ctx.lineTo(x1,y+6);
 ctx.moveTo(x2,y-14);ctx.lineTo(x2,y+6);
 ctx.stroke();
 ctx.setLineDash([]);

 ctx.beginPath();
 ctx.moveTo(x1+4,y);ctx.lineTo(x2-4,y);
 ctx.stroke();

 ctx.font='500 10.5px "JetBrains Mono",monospace';
 ctx.textAlign='center';
 ctx.fillText(text,(x1+x2)/2,y+15);
 ctx.restore();
}

function drawScreenBase(ctx,scrX,cy,scrH){
 ctx.save();
 ctx.strokeStyle='rgba(226,232,240,.32)';
 ctx.lineWidth=3;
 ctx.beginPath();
 ctx.moveTo(scrX,cy-scrH);
 ctx.lineTo(scrX,cy+scrH);
 ctx.stroke();

 if(S.o.labels){
  ctx.font='600 10px "JetBrains Mono",monospace';
  ctx.fillStyle='rgba(148,166,195,.8)';
  ctx.textAlign='center';
  ctx.fillText('LAYAR',scrX,cy-scrH-12);
 }
 ctx.restore();
}

/* ==================== 1. DIFRAKSI CELAH TUNGGAL ==================== */
function drawSingleSlit(ctx,W,H,now){
 const p=P();
 const sc=singleSlitCalc(p);
 const col=wavelengthToHex(p.lam);

 const cy=H*0.50;
 const laserX=Math.max(W<600?30:54,W*0.09);
 const slitX=Math.max(W<600?95:155,W*0.29);
 const scrX=Math.min(uw(W)-(S.o.inten?(W<600?100:130):75),W*0.74);
 const plateH=Math.min(H*0.34,175);
 const scrH=Math.min(H*0.36,185);
 const dist=scrX-slitX;

 // Sumbu optik
 ctx.save();
 ctx.strokeStyle='rgba(255,255,255,.10)';
 ctx.setLineDash([4,5]);
 ctx.beginPath();ctx.moveTo(laserX,cy);ctx.lineTo(scrX+16,cy);ctx.stroke();
 ctx.restore();

 // Berkas datang & muka gelombang datar
 ctx.save();
 const beamGrad=ctx.createLinearGradient(laserX,cy,slitX,cy);
 beamGrad.addColorStop(0,hexRgba(col,.65));
 beamGrad.addColorStop(1,hexRgba(col,.26));
 ctx.fillStyle=beamGrad;
 ctx.fillRect(laserX+10,cy-18,slitX-laserX-10,36);
 ctx.restore();
 drawPlaneWaves(ctx,laserX+16,slitX,cy,18,col,now);
 drawLaserEmitter(ctx,laserX,cy,col,hidden('lam')?'λ = ?':`λ=${p.lam}nm`);

 // Pelat celah tunggal (lebar celah visual proporsional terhadap a)
 const gapHalf=clamp(4+(p.a-0.02)*52,4,20);
 ctx.save();
 ctx.strokeStyle='#CBD5E1';
 ctx.lineWidth=4.5;
 ctx.lineCap='round';
 ctx.beginPath();
 ctx.moveTo(slitX,cy-plateH);ctx.lineTo(slitX,cy-gapHalf);
 ctx.moveTo(slitX,cy+gapHalf);ctx.lineTo(slitX,cy+plateH);
 ctx.stroke();

 if(S.o.labels){
  ctx.font='600 10px "JetBrains Mono",monospace';
  ctx.fillStyle='#E2E8F0';
  ctx.textAlign='center';
  ctx.fillText(`a = ${fmt(p.a,2)} mm`,slitX,cy-plateH-12);
 }
 ctx.restore();

 // Muka gelombang melingkar Huygens setelah melewati celah
 ctx.save();
 const wavePhase=((now||0)*0.045)%26;
 for(let r=18+wavePhase;r<dist*0.72;r+=26){
  const alpha=clamp(0.32*(1-r/(dist*0.75)),0.03,0.32);
  ctx.strokeStyle=hexRgba(col,alpha);
  ctx.lineWidth=1.2;
  ctx.beginPath();
  ctx.arc(slitX,cy,r,-0.62,0.62);
  ctx.stroke();
 }
 ctx.restore();

 // Skala layar: y_screen (px) memetakan rentang fisik ±40 mm
 const ySpanMm=42;
 const pxPerMm=scrH/ySpanMm;

 // Berkas difraksi menuju layar sesuai profil intensitas I(y)
 ctx.save();
 const strips=64;
 for(let i=0;i<strips;i++){
  const f1=-1+(2*i)/strips;
  const f2=-1+(2*(i+1))/strips;
  const fm=(f1+f2)*0.5;
  const ym_mm=fm*ySpanMm;
  const inten=sc.intensity(ym_mm*1e-3);
  if(inten<0.015)continue;
  ctx.fillStyle=hexRgba(col,clamp(inten*0.34,0.02,0.36));
  ctx.beginPath();
  ctx.moveTo(slitX,cy-gapHalf*0.5);
  ctx.lineTo(scrX,cy+f1*scrH);
  ctx.lineTo(scrX,cy+f2*scrH);
  ctx.lineTo(slitX,cy+gapHalf*0.5);
  ctx.closePath();
  ctx.fill();
 }
 ctx.restore();

 // Pola terang-gelap pada permukaan layar
 drawScreenBase(ctx,scrX,cy,scrH);
 ctx.save();
 for(let py=-scrH;py<=scrH;py+=2){
  const ym_mm=py/pxPerMm;
  const inten=sc.intensity(ym_mm*1e-3);
  if(inten>0.01){
   ctx.fillStyle=hexRgba(col,clamp(Math.pow(inten,0.68),0.04,1));
   ctx.fillRect(scrX-3,cy+py-1,6,2.5);
  }
 }
 ctx.restore();

 // Penanda pita gelap ke-p (p = 1, 2, 3)
 if(S.o.orders&&sc.y1_mm!==null){
  ctx.save();
  for(let ord=1;ord<=3;ord++){
   const yPx=ord*sc.y1_mm*pxPerMm;
   if(yPx>scrH-6)break;
   [-1,1].forEach(dir=>{
    const yy=cy+dir*yPx;
    ctx.strokeStyle='rgba(248,113,113,.75)';
    ctx.setLineDash([3,3]);
    ctx.beginPath();
    ctx.moveTo(scrX-12,yy);ctx.lineTo(scrX+12,yy);
    ctx.stroke();
    if(S.o.labels&&ord<=2){
     ctx.setLineDash([]);
     ctx.font='500 9.5px "JetBrains Mono",monospace';
     ctx.fillStyle='rgba(248,113,113,.92)';
     ctx.textAlign='left';
     ctx.fillText(`${t('gelap')} p=${ord}`,scrX+15,yy+3);
    }
   });
  }
  ctx.restore();
 }

 // Kurva intensitas I(y) di sisi kanan layar
 if(S.o.inten){
  const profW=Math.min(92,uw(W)-scrX-12);
  if(profW>28){
   ctx.save();
   ctx.strokeStyle=col;
   ctx.lineWidth=2;
   ctx.shadowColor=col;
   ctx.shadowBlur=8;
   ctx.beginPath();
   for(let py=-scrH;py<=scrH;py+=2){
    const ym_mm=py/pxPerMm;
    const inten=sc.intensity(ym_mm*1e-3);
    const gx=scrX+8+inten*profW;
    const gy=cy+py;
    py===-scrH?ctx.moveTo(gx,gy):ctx.lineTo(gx,gy);
   }
   ctx.stroke();
   ctx.shadowBlur=0;
   if(S.o.labels){
    ctx.font='500 9.5px "JetBrains Mono",monospace';
    ctx.fillStyle=col;
    ctx.textAlign='left';
    ctx.fillText('I(y)',scrX+10,cy-scrH+10);
   }
   ctx.restore();
  }
 }

 // Label lebar terang pusat 2y1
 if(S.o.labels&&sc.y1_mm!==null){
  const y1Px=clamp(sc.y1_mm*pxPerMm,10,scrH-10);
  ctx.save();
  ctx.strokeStyle='rgba(65,232,165,.75)';
  ctx.lineWidth=1.3;
  ctx.beginPath();
  ctx.moveTo(scrX-22,cy-y1Px);ctx.lineTo(scrX-22,cy+y1Px);
  ctx.moveTo(scrX-26,cy-y1Px);ctx.lineTo(scrX-18,cy-y1Px);
  ctx.moveTo(scrX-26,cy+y1Px);ctx.lineTo(scrX-18,cy+y1Px);
  ctx.stroke();

  ctx.font='600 10px "JetBrains Mono",monospace';
  ctx.fillStyle='#41E8A5';
  ctx.textAlign='right';
  ctx.fillText(`2y₁=${fmt(sc.width_mm,1)}mm`,scrX-28,cy-y1Px-4);
  ctx.restore();
 }

 drawDistanceBracket(ctx,slitX,scrX,cy+scrH+24,`L = ${fmt(p.L,1)} m`);
}

/* ==================== 2. KISI DIFRAKSI MONOKROMATIK ==================== */
function drawDiffractionGrating(ctx,W,H,now){
 const p=P();
 const gc=gratingCalc(p);
 const col=wavelengthToHex(p.lam);

 const cy=H*0.50;
 const laserX=Math.max(W<600?30:54,W*0.09);
 const gratX=Math.max(W<600?95:155,W*0.29);
 const scrX=Math.min(uw(W)-(S.o.inten?(W<600?100:130):85),W*0.74);
 const plateH=Math.min(H*0.34,175);
 const scrH=Math.min(H*0.36,185);
 const dist=scrX-gratX;

 // Sumbu optik
 ctx.save();
 ctx.strokeStyle='rgba(255,255,255,.10)';
 ctx.setLineDash([4,5]);
 ctx.beginPath();ctx.moveTo(laserX,cy);ctx.lineTo(scrX+16,cy);ctx.stroke();
 ctx.restore();

 // Berkas laser datang
 ctx.save();
 ctx.strokeStyle=col;
 ctx.lineWidth=4;
 ctx.shadowColor=col;
 ctx.shadowBlur=12;
 ctx.beginPath();ctx.moveTo(laserX+10,cy);ctx.lineTo(gratX,cy);ctx.stroke();
 ctx.restore();
 drawPlaneWaves(ctx,laserX+16,gratX,cy,16,col,now);
 drawLaserEmitter(ctx,laserX,cy,col,hidden('lam')?'λ = ?':`λ=${p.lam}nm`);

 // Pelat kisi difraksi dengan banyak celah mikro
 const slitStep=clamp(18-(p.N/1000)*11,6,18);
 ctx.save();
 ctx.strokeStyle='#CBD5E1';
 ctx.lineWidth=3.5;
 for(let y=-plateH;y<plateH;y+=slitStep){
  ctx.beginPath();
  ctx.moveTo(gratX,cy+y);
  ctx.lineTo(gratX,cy+Math.min(plateH,y+slitStep*0.58));
  ctx.stroke();
 }
 if(S.o.labels){
  ctx.font='600 10px "JetBrains Mono",monospace';
  ctx.fillStyle='#E2E8F0';
  ctx.textAlign='center';
  ctx.fillText(`N=${p.N} ${t('grs/mm')}`,gratX,cy-plateH-22);
  ctx.fillStyle='#41E8A5';
  ctx.fillText(`d=${fmt(gc.d_um,2)} μm`,gratX,cy-plateH-9);
 }
 ctx.restore();

 // Muka gelombang difraksi dari kisi
 ctx.save();
 const wavePhase=((now||0)*0.045)%28;
 for(let r=20+wavePhase;r<dist*0.55;r+=28){
  const alpha=clamp(0.24*(1-r/(dist*0.58)),0.02,0.24);
  ctx.strokeStyle=hexRgba(col,alpha);
  ctx.lineWidth=1.1;
  ctx.beginPath();
  ctx.arc(gratX,cy,r,-0.68,0.68);
  ctx.stroke();
 }
 ctx.restore();

 drawScreenBase(ctx,scrX,cy,scrH);

 // Proyeksi sinar terang orde m = 0, ±1, ±2, ...
 const maxAngTan=Math.tan(52*DEG);
 const visibleOrders=[];

 gc.orders.forEach(o=>{
  const dirs=o.m===0?[0]:[-1,1];
  const strength=o.m===0?1:clamp(1/(1+o.m*0.42),0.32,0.85);
  dirs.forEach(dir=>{
   const rawOffset=(Math.tan(o.th*DEG)/maxAngTan)*scrH;
   if(rawOffset>scrH-6)return;
   const targetY=cy+dir*rawOffset;
   if(dir>=0)visibleOrders.push({m:o.m,th:o.th,y_cm:o.y_cm,yPx:targetY,strength});

   // Berkas sinar ke orde m
   ctx.save();
   ctx.strokeStyle=hexRgba(col,o.m===0?0.92:0.55*strength);
   ctx.lineWidth=o.m===0?2.6:1.7;
   ctx.beginPath();
   ctx.moveTo(gratX,cy);
   ctx.lineTo(scrX,targetY);
   ctx.stroke();

   // Titik terang tajam pada layar
   ctx.fillStyle=col;
   ctx.shadowColor=col;
   ctx.shadowBlur=o.m===0?16:10;
   ctx.beginPath();
   ctx.arc(scrX,targetY,o.m===0?5.2:3.8,0,Math.PI*2);
   ctx.fill();
   ctx.restore();

   // Label orde m di samping layar
   if(S.o.labels&&o.m<=3){
    ctx.save();
    ctx.font='600 9.5px "JetBrains Mono",monospace';
    ctx.fillStyle=o.m===0?'#F8FAFC':col;
    ctx.textAlign='left';
    const mStr=o.m===0?'m = 0':`m = ${dir>0?'+':'−'}${o.m} (${fmt(o.th,1)}°)`;
    const lblX=S.o.inten?scrX+12:scrX+10;
    if(!S.o.inten||o.m<=1)ctx.fillText(mStr,lblX,targetY+3);
    ctx.restore();
   }
  });
 });

 // Busur sudut orde pertama θ1
 if(S.o.arcs&&visibleOrders.length>1){
  const o1=visibleOrders[1];
  const ang=Math.atan2(o1.yPx-cy,dist);
  const rad=Math.min(72,dist*0.34);
  ctx.save();
  ctx.strokeStyle='rgba(255,224,102,.85)';
  ctx.lineWidth=1.5;
  ctx.beginPath();
  ctx.arc(gratX,cy,rad,0,ang);
  ctx.stroke();

  ctx.font='600 10px "JetBrains Mono",monospace';
  ctx.fillStyle='#FFE066';
  ctx.textAlign='left';
  ctx.fillText(`θ₁=${fmt(o1.th,1)}°`,gratX+rad+7,cy+Math.sin(ang*0.5)*rad+4);
  ctx.restore();
 }

 // Kurva puncak intensitas tajam kisi difraksi
 if(S.o.inten){
  const profW=Math.min(92,uw(W)-scrX-12);
  if(profW>28){
   ctx.save();
   ctx.strokeStyle=col;
   ctx.lineWidth=1.8;
   ctx.beginPath();
   for(let py=-scrH;py<=scrH;py+=2){
    const yy=cy+py;
    let peak=0;
    gc.orders.forEach(o=>{
     const rawOffset=(Math.tan(o.th*DEG)/maxAngTan)*scrH;
     const strength=o.m===0?1:clamp(1/(1+o.m*0.42),0.3,0.85);
     [-1,1].forEach(d=>{
      if(o.m===0&&d===-1)return;
      const dy=yy-(cy+d*rawOffset);
      peak+=strength*Math.exp(-(dy*dy)/14);
     });
    });
    const gx=scrX+6+clamp(peak,0,1)*profW;
    py===-scrH?ctx.moveTo(gx,yy):ctx.lineTo(gx,yy);
   }
   ctx.stroke();
   ctx.restore();
  }
 }

 drawDistanceBracket(ctx,gratX,scrX,cy+scrH+24,`L = ${fmt(p.L,1)} m`);
}

/* ==================== 3. SPEKTROMETER & DISPERSI KISI ==================== */
function drawGratingSpectrometer(ctx,W,H,now){
 const p=P();
 const sp=spectroCalc(p);

 const cy=H*0.50;
 const srcX=Math.max(W<600?30:54,W*0.09);
 const gratX=Math.max(W<600?95:155,W*0.29);
 const scrX=Math.min(uw(W)-(W<600?95:105),W*0.74);
 const plateH=Math.min(H*0.34,175);
 const scrH=Math.min(H*0.37,190);
 const dist=scrX-gratX;

 // Sumbu optik
 ctx.save();
 ctx.strokeStyle='rgba(255,255,255,.10)';
 ctx.setLineDash([4,5]);
 ctx.beginPath();ctx.moveTo(srcX,cy);ctx.lineTo(scrX+16,cy);ctx.stroke();
 ctx.restore();

 // Berkas cahaya putih datang
 ctx.save();
 ctx.strokeStyle='#F8FAFC';
 ctx.lineWidth=4.5;
 ctx.shadowColor='rgba(255,255,255,.75)';
 ctx.shadowBlur=12;
 ctx.beginPath();ctx.moveTo(srcX+10,cy);ctx.lineTo(gratX,cy);ctx.stroke();
 ctx.restore();
 drawPlaneWaves(ctx,srcX+16,gratX,cy,16,'#E2E8F0',now);
 drawLaserEmitter(ctx,srcX,cy,'#F8FAFC','CAHAYA PUTIH');

 // Pelat kisi
 const slitStep=clamp(16-(p.N/800)*9,6,16);
 ctx.save();
 ctx.strokeStyle='#CBD5E1';
 ctx.lineWidth=3.5;
 for(let y=-plateH;y<plateH;y+=slitStep){
  ctx.beginPath();
  ctx.moveTo(gratX,cy+y);
  ctx.lineTo(gratX,cy+Math.min(plateH,y+slitStep*0.58));
  ctx.stroke();
 }
 if(S.o.labels){
  ctx.font='600 10px "JetBrains Mono",monospace';
  ctx.fillStyle='#E2E8F0';
  ctx.textAlign='center';
  ctx.fillText(`N=${p.N} ${t('grs/mm')}`,gratX,cy-plateH-12);
 }
 ctx.restore();

 drawScreenBase(ctx,scrX,cy,scrH);

 // Orde 0 (Cahaya putih lurus ke pusat layar)
 ctx.save();
 ctx.strokeStyle='rgba(248,250,252,.88)';
 ctx.lineWidth=2.5;
 ctx.beginPath();ctx.moveTo(gratX,cy);ctx.lineTo(scrX,cy);ctx.stroke();
 ctx.fillStyle='#FFFFFF';
 ctx.shadowColor='#FFFFFF';
 ctx.shadowBlur=14;
 ctx.beginPath();ctx.arc(scrX,cy,4.8,0,Math.PI*2);ctx.fill();
 ctx.restore();

 if(S.o.labels){
  ctx.save();
  ctx.font='600 9.5px "JetBrains Mono",monospace';
  ctx.fillStyle='#F8FAFC';
  ctx.textAlign='left';
  ctx.fillText('m=0 (Putih)',scrX+10,cy+3);
  ctx.restore();
 }

 const maxAngTan=Math.tan(55*DEG);

 // Fungsi bantu menggambar pita spektrum pada orde tertentu
 const renderOrderSpectrum=(ord,alphaMul,isPrimary)=>{
  const d_m=sp.d_m;
  const wMin=400,wMax=680,steps=28;
  [-1,1].forEach(dir=>{
   let yStart=null,yEnd=null;
   for(let i=0;i<steps;i++){
    const lam1=wMin+(wMax-wMin)*(i/steps);
    const lam2=wMin+(wMax-wMin)*((i+1)/steps);
    const lamM=(lam1+lam2)*0.5;
    const s1=(ord*lam1*1e-9)/d_m;
    const s2=(ord*lam2*1e-9)/d_m;
    if(s1>=0.995)break;
    const th1=Math.asin(clamp(s1,-1,1))/DEG;
    const th2=Math.asin(clamp(s2,-1,1))/DEG;
    const y1=cy+dir*clamp((Math.tan(th1*DEG)/maxAngTan)*scrH,0,scrH);
    const y2=cy+dir*clamp((Math.tan(th2*DEG)/maxAngTan)*scrH,0,scrH);
    if(yStart===null)yStart=y1;
    yEnd=y2;

    const cBand=wavelengthToHex(lamM);
    ctx.save();
    ctx.fillStyle=hexRgba(cBand,0.28*alphaMul);
    ctx.beginPath();
    ctx.moveTo(gratX,cy);
    ctx.lineTo(scrX,y1);
    ctx.lineTo(scrX,y2);
    ctx.closePath();
    ctx.fill();

    // Pita warna pada layar
    ctx.strokeStyle=hexRgba(cBand,0.95*alphaMul);
    ctx.lineWidth=isPrimary?7:4;
    ctx.beginPath();
    ctx.moveTo(scrX+(isPrimary?0:dir*5),y1);
    ctx.lineTo(scrX+(isPrimary?0:dir*5),y2);
    ctx.stroke();
    ctx.restore();
   }

   // Label & indikator lebar spektrum Δy pada orde utama
   if(isPrimary&&dir===1&&yStart!==null&&yEnd!==null){
    if(S.o.labels){
     ctx.save();
     ctx.font='600 9.5px "JetBrains Mono",monospace';
     ctx.textAlign='left';
     ctx.fillStyle='#B48CFF';
     ctx.fillText(`400nm (m=${ord})`,scrX+10,yStart-2);
     ctx.fillStyle='#FF5C7A';
     ctx.fillText(`680nm (m=${ord})`,scrX+10,yEnd+8);
     ctx.restore();
    }
    if(S.o.arcs&&sp.fullVis){
     ctx.save();
     ctx.strokeStyle='rgba(255,224,102,.8)';
     ctx.lineWidth=1.4;
     ctx.beginPath();
     ctx.moveTo(scrX-18,yStart);ctx.lineTo(scrX-18,yEnd);
     ctx.moveTo(scrX-22,yStart);ctx.lineTo(scrX-14,yStart);
     ctx.moveTo(scrX-22,yEnd);ctx.lineTo(scrX-14,yEnd);
     ctx.stroke();

     ctx.font='600 9.5px "JetBrains Mono",monospace';
     ctx.fillStyle='#FFE066';
     ctx.textAlign='right';
     ctx.fillText(`Δy=${fmt(sp.dy_cm,1)}cm`,scrX-24,(yStart+yEnd)*0.5+3);
     ctx.restore();
    }
   }
  });
 };

 // Tampilkan spektrum orde lain jika overlay aktif
 if(S.o.multiord){
  [1,2,3].forEach(o=>{
   if(o!==sp.mOrd)renderOrderSpectrum(o,0.32,false);
  });
 }
 renderOrderSpectrum(sp.mOrd,1.0,true);

 // Peringatan tumpang tindih orde
 if(S.o.labels&&sp.overlap){
  ctx.save();
  ctx.font='600 10px "JetBrains Mono",monospace';
  ctx.fillStyle='#FF5C7A';
  ctx.textAlign='center';
  ctx.fillText(`⚠ ${t('TUMPANG TINDIH ORDE')} m=${sp.mOrd} & m=${sp.mOrd+1}`,(gratX+scrX)*0.5,cy-scrH-10);
  ctx.restore();
 }

 drawDistanceBracket(ctx,gratX,scrX,cy+scrH+24,`L = ${fmt(p.L,1)} m`);
}

/* ==================== ROUTER UTAMA MODUL 03 ==================== */
export function drawDiffractionScene(ctx,W,H,now){
 if(S.exp==='CELAH_TUNGGAL'){drawSingleSlit(ctx,W,H,now);return true}
 if(S.exp==='KISI_DIFRAKSI'){drawDiffractionGrating(ctx,W,H,now);return true}
 if(S.exp==='SPEKTROMETER_KISI'){drawGratingSpectrometer(ctx,W,H,now);return true}
 return false;
}