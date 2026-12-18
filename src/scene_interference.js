/* ============================================================
   AXIOM | scene_interference.js — visualisasi kanvas Modul 04 (Interferensi)
   ============================================================ */
import {t} from './i18n.js';
import {fmt,clamp,DEG} from './core.js';
import {S,P,hidden} from './state.js';
import {youngCalc,thinFilmCalc,newtonCalc,wavelengthToHex} from './physics.js';
const uw=W=>W<600?W-78:W; // lebar terpakai: di HP menu kanan menutupi ±78 px

function hexRgba(hex,a){
 const h=hex.replace('#','');
 const r=parseInt(h.slice(0,2),16);
 const g=parseInt(h.slice(2,4),16);
 const b=parseInt(h.slice(4,6),16);
 return`rgba(${r},${g},${b},${a})`;
}

function drawLaserBox(ctx,x,cy,col,label){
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

function drawScreenLine(ctx,scrX,cy,scrH){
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

function drawDistBracket(ctx,x1,x2,y,text){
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

/* ==================== 1. INTERFERENSI CELAH GANDA YOUNG ==================== */
function drawDoubleSlit(ctx,W,H,now){
 const p=P();
 const yc=youngCalc(p);
 const col=wavelengthToHex(p.lam);

 const cy=H*0.50;
 const laserX=Math.max(W<600?30:54,W*0.09);
 const slitX=Math.max(W<600?95:155,W*0.29);
 const scrX=Math.min(uw(W)-(S.o.inten?(W<600?100:135):82),W*0.74);
 const plateH=Math.min(H*0.34,175);
 const scrH=Math.min(H*0.36,185);
 const dist=scrX-slitX;

 // Sumbu optik
 ctx.save();
 ctx.strokeStyle='rgba(255,255,255,.10)';
 ctx.setLineDash([4,5]);
 ctx.beginPath();ctx.moveTo(laserX,cy);ctx.lineTo(scrX+16,cy);ctx.stroke();
 ctx.restore();

 // Jarak visual antar dua celah S1 & S2
 const sepHalf=clamp(12+(p.d-0.05)*68,12,44);
 const s1Y=cy-sepHalf;
 const s2Y=cy+sepHalf;

 // Berkas laser koheren menuju kedua celah
 ctx.save();
 const beamGrad=ctx.createLinearGradient(laserX,cy,slitX,cy);
 beamGrad.addColorStop(0,hexRgba(col,.62));
 beamGrad.addColorStop(1,hexRgba(col,.22));
 ctx.fillStyle=beamGrad;
 ctx.fillRect(laserX+10,cy-sepHalf-10,slitX-laserX-10,(sepHalf+10)*2);

 const step=22;
 const shift=((now||0)*0.035)%step;
 ctx.strokeStyle=hexRgba(col,.32);
 ctx.lineWidth=1.3;
 for(let x=laserX+16+shift;x<slitX-4;x+=step){
  ctx.beginPath();
  ctx.moveTo(x,cy-sepHalf-10);
  ctx.lineTo(x,cy+sepHalf+10);
  ctx.stroke();
 }
 ctx.restore();
 drawLaserBox(ctx,laserX,cy,col,`λ=${p.lam}nm`);

 // Pelat penghalang celah ganda (S1 atas, S2 bawah)
 const gapHalf=3.2;
 ctx.save();
 ctx.strokeStyle='#CBD5E1';
 ctx.lineWidth=4.5;
 ctx.lineCap='round';
 ctx.beginPath();
 ctx.moveTo(slitX,cy-plateH);ctx.lineTo(slitX,s1Y-gapHalf);
 ctx.moveTo(slitX,s1Y+gapHalf);ctx.lineTo(slitX,s2Y-gapHalf);
 ctx.moveTo(slitX,s2Y+gapHalf);ctx.lineTo(slitX,cy+plateH);
 ctx.stroke();

 if(S.o.labels){
  ctx.font='600 9.5px "JetBrains Mono",monospace';
  ctx.fillStyle='#E2E8F0';
  ctx.textAlign='center';
  ctx.fillText(`d = ${fmt(p.d,2)} mm`,slitX,cy-plateH-12);
  ctx.textAlign='right';
  ctx.fillStyle=col;
  ctx.fillText('S₁',slitX-8,s1Y+3);
  ctx.fillText('S₂',slitX-8,s2Y+3);
 }
 ctx.restore();

 // Superposisi muka gelombang melingkar dari S1 dan S2
 if(S.o.waves){
  ctx.save();
  const waveStep=24;
  const wavePhase=((now||0)*0.045)%waveStep;
  for(let r=14+wavePhase;r<dist*0.76;r+=waveStep){
   const alpha=clamp(0.28*(1-r/(dist*0.78)),0.03,0.28);
   ctx.strokeStyle=hexRgba(col,alpha);
   ctx.lineWidth=1.15;
   ctx.beginPath();
   ctx.arc(slitX,s1Y,r,-0.65,0.65);
   ctx.stroke();
   ctx.beginPath();
   ctx.arc(slitX,s2Y,r,-0.65,0.65);
   ctx.stroke();
  }
  ctx.restore();
 }

 // Skala layar: ±18 mm
 const ySpanMm=18;
 const pxPerMm=scrH/ySpanMm;

 // Pola interferensi cos²(φ) pada permukaan layar
 drawScreenLine(ctx,scrX,cy,scrH);
 ctx.save();
 for(let py=-scrH;py<=scrH;py+=2){
  const ym_mm=py/pxPerMm;
  const inten=yc.intensity(ym_mm*1e-3);
  if(inten>0.02){
   ctx.fillStyle=hexRgba(col,clamp(Math.pow(inten,0.72),0.05,1));
   ctx.fillRect(scrX-3.5,cy+py-1,7,2.5);
  }
 }
 ctx.restore();

 // Penanda frinji terang m = 0, ±1, ±2 & ukur jarak Δy
 if(S.o.labels){
  ctx.save();
  for(let m=0;m<=3;m++){
   const yPx=m*yc.dy_mm*pxPerMm;
   if(yPx>scrH-8)break;
   const dirs=m===0?[0]:[-1,1];
   dirs.forEach(dir=>{
    const yy=cy+dir*yPx;
    ctx.fillStyle=col;
    ctx.beginPath();
    ctx.arc(scrX,yy,m===0?4:2.8,0,Math.PI*2);
    ctx.fill();

    if(m<=2&&!S.o.inten){
     ctx.font='500 9.5px "JetBrains Mono",monospace';
     ctx.fillStyle=m===0?'#F8FAFC':col;
     ctx.textAlign='left';
     ctx.fillText(m===0?'m = 0':`m = ${dir>0?'+':'−'}${m}`,scrX+10,yy+3);
    }
   });
  }

  // Indikator Δy antara m=0 dan m=1
  const dyPx=yc.dy_mm*pxPerMm;
  if(dyPx>=10&&dyPx<=scrH-10){
   ctx.strokeStyle='rgba(255,224,102,.85)';
   ctx.lineWidth=1.3;
   ctx.beginPath();
   ctx.moveTo(scrX-20,cy);ctx.lineTo(scrX-20,cy-dyPx);
   ctx.moveTo(scrX-24,cy);ctx.lineTo(scrX-16,cy);
   ctx.moveTo(scrX-24,cy-dyPx);ctx.lineTo(scrX-16,cy-dyPx);
   ctx.stroke();

   ctx.font='600 10px "JetBrains Mono",monospace';
   ctx.fillStyle='#FFE066';
   ctx.textAlign='right';
   ctx.fillText(`Δy=${fmt(yc.dy_mm,2)}mm`,scrX-26,cy-dyPx*0.5+3);
  }
  ctx.restore();
 }

 // Kurva intensitas cos² di kanan layar
 if(S.o.inten){
  const profW=Math.min(92,uw(W)-scrX-12);
  if(profW>28){
   ctx.save();
   ctx.strokeStyle=col;
   ctx.lineWidth=1.9;
   ctx.shadowColor=col;
   ctx.shadowBlur=8;
   ctx.beginPath();
   for(let py=-scrH;py<=scrH;py+=2){
    const ym_mm=py/pxPerMm;
    const inten=yc.intensity(ym_mm*1e-3);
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
    ctx.fillText('I(y)∝cos²',scrX+10,cy-scrH+10);
   }
   ctx.restore();
  }
 }

 drawDistBracket(ctx,slitX,scrX,cy+scrH+24,`L = ${fmt(p.L,1)} m`);
}

/* ==================== 2. INTERFERENSI LAPISAN TIPIS ==================== */
function drawSinusoidAlongRay(ctx,x1,y1,x2,y2,col,phaseOffset,amp){
 const dx=x2-x1,dy=y2-y1;
 const len=Math.hypot(dx,dy);
 if(len<10)return;
 const ux=dx/len,uy=dy/len;
 const nx=-uy,ny=ux;
 ctx.save();
 ctx.strokeStyle=hexRgba(col,.72);
 ctx.lineWidth=1.4;
 ctx.beginPath();
 const k=(2*Math.PI)/26;
 for(let s=0;s<=len;s+=2.5){
  const w=Math.sin(s*k+phaseOffset)*amp;
  const px=x1+ux*s+nx*w;
  const py=y1+uy*s+ny*w;
  s===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
 }
 ctx.stroke();
 ctx.restore();
}

function drawThinFilm(ctx,W,H,now){
 const p=P();
 const tc=thinFilmCalc(p);
 const col=wavelengthToHex(p.lam);

 const cx=W*0.46;
 const topY=H*0.44;
 const filmThick=clamp(36+(p.d-50)*0.115,36,122);
 const botY=topY+filmThick;
 const filmLeft=Math.max(55,cx-Math.min(260,W*0.33));
 const filmRight=Math.min(W-55,cx+Math.min(280,W*0.35));

 // Lapisan tipis (medium nf)
 ctx.save();
 const filmGrad=ctx.createLinearGradient(0,topY,0,botY);
 filmGrad.addColorStop(0,hexRgba(col,0.14+tc.relInt*0.14));
 filmGrad.addColorStop(0.5,'rgba(94,160,255,0.16)');
 filmGrad.addColorStop(1,hexRgba(col,0.10));
 ctx.fillStyle=filmGrad;
 ctx.fillRect(filmLeft,topY,filmRight-filmLeft,filmThick);

 ctx.strokeStyle='rgba(226,232,240,.55)';
 ctx.lineWidth=2;
 ctx.beginPath();
 ctx.moveTo(filmLeft,topY);ctx.lineTo(filmRight,topY);
 ctx.moveTo(filmLeft,botY);ctx.lineTo(filmRight,botY);
 ctx.stroke();

 if(S.o.labels){
  ctx.font='600 10px "JetBrains Mono",monospace';
  ctx.fillStyle='rgba(148,166,195,.85)';
  ctx.textAlign='left';
  ctx.fillText('UDARA (n₀ = 1,00)',filmLeft+8,topY-10);
  ctx.fillStyle='#E2E8F0';
  ctx.fillText(`${t('LAPISAN TIPIS')} (n = ${fmt(p.nf,2)} · d = ${p.d} nm)`,filmLeft+8,topY+16);
  ctx.fillStyle='rgba(148,166,195,.85)';
  ctx.fillText(tc.ns>1?`${t('KACA')} (n = ${fmt(tc.ns,2)})`:'UDARA (n₀ = 1,00)',filmLeft+8,botY+16);
 }
 ctx.restore();

 // Titik datang A pada permukaan atas
 const hitAx=cx-45;
 const th1Rad=tc.th1*DEG;
 const rRad=tc.r_deg*DEG;

 // Garis normal di A
 ctx.save();
 ctx.strokeStyle='rgba(255,255,255,.24)';
 ctx.setLineDash([4,4]);
 ctx.beginPath();
 ctx.moveTo(hitAx,topY-85);ctx.lineTo(hitAx,botY+30);
 ctx.stroke();
 ctx.restore();

 // Sinar Datang (dari kiri atas ke A)
 const incLen=Math.min(135,H*0.24);
 const incX=hitAx-Math.sin(th1Rad)*incLen;
 const incY=topY-Math.cos(th1Rad)*incLen;

 ctx.save();
 ctx.strokeStyle=col;
 ctx.lineWidth=3;
 ctx.shadowColor=col;
 ctx.shadowBlur=10;
 ctx.beginPath();ctx.moveTo(incX,incY);ctx.lineTo(hitAx,topY);ctx.stroke();
 ctx.restore();

 // Sinar 1: Pantul permukaan atas (mengalami loncatan fase π)
 const refLen=Math.min(145,H*0.25);
 const r1EndX=hitAx+Math.sin(th1Rad)*refLen;
 const r1EndY=topY-Math.cos(th1Rad)*refLen;

 ctx.save();
 ctx.strokeStyle=col;
 ctx.lineWidth=2.5;
 ctx.beginPath();ctx.moveTo(hitAx,topY);ctx.lineTo(r1EndX,r1EndY);ctx.stroke();
 ctx.restore();

 // Sinar Bias dalam lapisan menuju B di batas bawah, lalu pantul ke C di batas atas
 const dxInside=Math.tan(rRad)*filmThick;
 const hitBx=hitAx+dxInside;
 const hitCx=hitBx+dxInside;

 ctx.save();
 ctx.strokeStyle=hexRgba(col,.85);
 ctx.lineWidth=2.2;
 ctx.beginPath();
 ctx.moveTo(hitAx,topY);
 ctx.lineTo(hitBx,botY);
 ctx.lineTo(hitCx,topY);
 ctx.stroke();
 ctx.restore();

 // Sinar 2: Keluar ke udara dari C sejajar Sinar 1
 const r2EndX=hitCx+Math.sin(th1Rad)*refLen;
 const r2EndY=topY-Math.cos(th1Rad)*refLen;

 ctx.save();
 ctx.strokeStyle=col;
 ctx.lineWidth=2.5;
 ctx.beginPath();ctx.moveTo(hitCx,topY);ctx.lineTo(r2EndX,r2EndY);ctx.stroke();
 ctx.restore();

 // Overlay gelombang sinus Sinar 1 vs Sinar 2 untuk memperlihatkan sefase / berlawanan fase
 if(S.o.waves){
  const anim=-((now||0)*0.008);
  const phase1=anim+Math.PI; // pembalikan fase π di permukaan atas
  const phase2=anim-(2*Math.PI*tc.orderRatio)+(tc.netFlip?0:Math.PI); // + π bila pantulan bawah juga terbalik (substrat lebih rapat)
  drawSinusoidAlongRay(ctx,hitAx,topY,r1EndX,r1EndY,col,phase1,5.5);
  drawSinusoidAlongRay(ctx,hitCx,topY,r2EndX,r2EndY,col,phase2,5.5);
 }

 // Busur sudut datang θ1 dan sudut bias r
 if(S.o.arcs&&tc.th1>2){
  ctx.save();
  ctx.strokeStyle='rgba(255,224,102,.85)';
  ctx.lineWidth=1.3;
  ctx.beginPath();
  ctx.arc(hitAx,topY,34,-Math.PI/2-th1Rad,-Math.PI/2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hitAx,topY,28,Math.PI/2-rRad,Math.PI/2);
  ctx.stroke();
  ctx.restore();
 }

 // Label Sinar 1, Sinar 2 & Beda Lintasan Optik
 if(S.o.labels){
  ctx.save();
  ctx.font='600 9.5px "JetBrains Mono",monospace';
  ctx.fillStyle='#F8FAFC';
  ctx.textAlign='left';
  // kedua ujung sinar berdekatan → label ditumpuk rapi agar tak saling tindih
  const lx=Math.max(r1EndX,r2EndX)+6,ly=Math.min(r1EndY,r2EndY)+4;
  ctx.fillText('Sinar 1 (fase +π)',lx,ly);
  ctx.fillText(tc.netFlip?'Sinar 2':'Sinar 2 (fase +π)',lx,ly+13);

  ctx.fillStyle='#FFE066';
  ctx.textAlign='center';
  ctx.fillText(`ΔL = 2nd cos r = ${fmt(tc.opd_nm,1)} nm (${fmt(tc.orderRatio,2)} λ)`,cx,botY+38);
  ctx.restore();
 }

 // Indikator hasil superposisi (kecerahan pantulan) di pojok kanan atas area simulasi
 const badgeX=Math.min(uw(W)-115,filmRight-45);
 const badgeY=topY-92;
 if(badgeY>68){
  ctx.save();
  ctx.fillStyle='rgba(15,23,42,.82)';
  ctx.strokeStyle='rgba(255,255,255,.16)';
  ctx.lineWidth=1.2;
  ctx.beginPath();
  ctx.roundRect(badgeX-62,badgeY-26,124,54,10);
  ctx.fill();
  ctx.stroke();

  // Lingkaran cahaya hasil interferensi
  ctx.fillStyle=hexRgba(col,clamp(0.08+tc.relInt*0.92,0.08,1));
  ctx.shadowColor=col;
  ctx.shadowBlur=tc.relInt*18;
  ctx.beginPath();
  ctx.arc(badgeX-38,badgeY+1,13,0,Math.PI*2);
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle='rgba(255,255,255,.35)';
  ctx.stroke();

  ctx.font='600 9.5px "JetBrains Mono",monospace';
  ctx.fillStyle='#E2E8F0';
  ctx.textAlign='left';
  ctx.fillText(`I = ${fmt(tc.relInt*100,0)}%`,badgeX-18,badgeY-4);
  ctx.font='500 8.5px "JetBrains Mono",monospace';
  ctx.fillStyle=tc.relInt>=0.85?'#41E8A5':tc.relInt<=0.15?'#FF5C7A':'#94A3B8';
  ctx.fillText(tc.relInt>=0.85?'KONSTRUKTIF':tc.relInt<=0.15?'DESTRUKTIF':'PARSIAL',badgeX-18,badgeY+11);
  ctx.restore();
 }
}

/* ==================== 3. INTERFERENSI CINCIN NEWTON ==================== */
function drawNewtonRings(ctx,W,H){
 const p=P();
 const nc=newtonCalc(p);
 const col=wavelengthToHex(p.lam);

 const isWide=W>780;
 const ringCx=isWide?W*0.56:W*0.50;
 const ringCy=isWide?H*0.49:H*0.44;
 const maxRadPx=clamp(Math.min(W*0.24,H*0.28),85,155);
 const rSpanMm=3.6; // radius tampilan 0 .. 3.6 mm
 const pxPerMm=maxRadPx/rSpanMm;

 // Panel kiri: Skema samping lensa plan-konveks di atas kaca datar
 if(isWide){
  const sx=Math.max(125,W*0.22);
  const sy=H*0.50;
  const halfW=78;
  const curveDrop=clamp(36-(p.R-0.5)*5.5,14,36);

  ctx.save();
  // Pelat kaca datar bawah
  ctx.fillStyle='rgba(148,163,184,.18)';
  ctx.strokeStyle='rgba(226,232,240,.45)';
  ctx.lineWidth=1.5;
  ctx.fillRect(sx-halfW,sy+10,halfW*2,14);
  ctx.strokeRect(sx-halfW,sy+10,halfW*2,14);

  // Lensa plan-konveks menyentuh pusat (sx, sy+10)
  ctx.fillStyle='rgba(94,160,255,.16)';
  ctx.strokeStyle='#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(sx-halfW,sy-16-curveDrop);
  ctx.lineTo(sx+halfW,sy-16-curveDrop);
  ctx.lineTo(sx+halfW,sy+10-curveDrop);
  ctx.quadraticCurveTo(sx,sy+10+curveDrop,sx-halfW,sy+10-curveDrop);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sinar datang vertikal
  [-36,0,36].forEach(dx=>{
   ctx.strokeStyle=hexRgba(col,.65);
   ctx.lineWidth=1.5;
   ctx.beginPath();
   ctx.moveTo(sx+dx,sy-62);
   ctx.lineTo(sx+dx,sy+10);
   ctx.stroke();
  });

  if(S.o.labels){
   ctx.font='600 9.5px "JetBrains Mono",monospace';
   ctx.fillStyle='#E2E8F0';
   ctx.textAlign='center';
   ctx.fillText(`${t('LENSA')} R = ${fmt(p.R,1)} m`,sx,sy-70);
   ctx.fillStyle='rgba(148,166,195,.85)';
   ctx.fillText(`${t('Celah')} n = ${hidden('n')?'?':fmt(p.n,2)}`,sx,sy+40);
  }
  ctx.restore();
 }

 // Tampilan Atas: Cincin Newton konsentris dengan pusat gelap
 ctx.save();
 // Latar aperture lingkaran
 ctx.fillStyle='#060A12';
 ctx.beginPath();
 ctx.arc(ringCx,ringCy,maxRadPx+4,0,Math.PI*2);
 ctx.fill();

 // Gambar cincin radial dari luar ke dalam dengan step 1.5 px
 for(let rp=maxRadPx;rp>=0;rp-=1.5){
  const r_mm=rp/pxPerMm;
  const inten=nc.intensity(r_mm);
  ctx.fillStyle=inten>0.03?hexRgba(col,clamp(Math.pow(inten,0.75),0.04,0.98)):'#060A12';
  ctx.beginPath();
  ctx.arc(ringCx,ringCy,rp,0,Math.PI*2);
  ctx.fill();
 }

 // Bingkai aperture
 ctx.strokeStyle='rgba(255,255,255,.28)';
 ctx.lineWidth=2;
 ctx.beginPath();
 ctx.arc(ringCx,ringCy,maxRadPx+4,0,Math.PI*2);
 ctx.stroke();
 ctx.restore();

 // Garis ukur jari-jari cincin gelap r1, r2, r3
 if(S.o.orders){
  const radii=[
   {m:1,r:nc.rDark1_mm},
   {m:2,r:nc.rDark2_mm},
   {m:3,r:nc.rDark3_mm}
  ];
  ctx.save();
  radii.forEach(item=>{
   const rPx=item.r*pxPerMm;
   if(rPx>maxRadPx-4)return;
   ctx.strokeStyle='rgba(255,224,102,.78)';
   ctx.setLineDash([3,3]);
   ctx.lineWidth=1.2;
   ctx.beginPath();
   ctx.arc(ringCx,ringCy,rPx,-0.35,0.35);
   ctx.stroke();

   if(S.o.labels&&item.m<=2){
    ctx.setLineDash([]);
    ctx.font='600 9.5px "JetBrains Mono",monospace';
    ctx.fillStyle='#FFE066';
    ctx.textAlign='left';
    ctx.fillText(`r${item.m}=${fmt(item.r,2)}mm`,ringCx+rPx+5,ringCy+(item.m===1?-6:10));
   }
  });
  ctx.restore();
 }

 if(S.o.labels){
  ctx.save();
  ctx.font='600 10px "JetBrains Mono",monospace';
  ctx.fillStyle='#E2E8F0';
  ctx.textAlign='center';
  ctx.fillText('POLA CINCIN NEWTON (PUSAT GELAP)',ringCx,ringCy-maxRadPx-14);
  ctx.restore();
 }

 // Kurva intensitas radial I(r) di bawah lingkaran
 if(S.o.inten){
  const gx1=ringCx-maxRadPx;
  const gx2=ringCx+maxRadPx;
  const gyBase=ringCy+maxRadPx+48;
  const gH=32;
  if(gyBase+14<H){
   ctx.save();
   ctx.strokeStyle='rgba(255,255,255,.18)';
   ctx.lineWidth=1;
   ctx.beginPath();
   ctx.moveTo(gx1,gyBase);ctx.lineTo(gx2,gyBase);
   ctx.stroke();

   ctx.strokeStyle=col;
   ctx.lineWidth=1.8;
   ctx.beginPath();
   for(let px=-maxRadPx;px<=maxRadPx;px+=2){
    const rm=Math.abs(px)/pxPerMm;
    const inten=nc.intensity(rm);
    const x=ringCx+px;
    const y=gyBase-inten*gH;
    px===-maxRadPx?ctx.moveTo(x,y):ctx.lineTo(x,y);
   }
   ctx.stroke();

   if(S.o.labels){
    ctx.font='500 9px "JetBrains Mono",monospace';
    ctx.fillStyle=col;
    ctx.textAlign='left';
    ctx.fillText('I(r)',gx1,gyBase-gH-4);
   }
   ctx.restore();
  }
 }
}

/* ==================== ROUTER UTAMA MODUL 04 ==================== */
export function drawInterferenceScene(ctx,W,H,now){
 if(S.exp==='CELAH_GANDA'){drawDoubleSlit(ctx,W,H,now);return true}
 if(S.exp==='LAPISAN_TIPIS'){drawThinFilm(ctx,W,H,now);return true}
 if(S.exp==='CINCIN_NEWTON'){drawNewtonRings(ctx,W,H);return true}
 return false;
}