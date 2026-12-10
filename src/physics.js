/* ============================================================
   AXIOM | physics.js — fungsi fisika murni (tanpa UI)
   ============================================================ */
import {C,DEG,clamp} from './core.js';
import {t} from './i18n.js';

/* cermin lengkung: f bertanda (cekung +, cembung −); inf jika s = f */
export function curvedCalc(p,convex){
 const f=(convex?-1:1)*p.R/2,den=p.s-f;
 if(Math.abs(den)<.06)return{f,fAbs:p.R/2,inf:true};
 const sp=f*p.s/den,M=-sp/p.s,hp=M*p.h;
 let size=t('diperkecil');
 if(Math.abs(Math.abs(M)-1)<.03)size=t('sama besar');
 else if(Math.abs(M)>1)size=t('diperbesar');
 return{f,fAbs:p.R/2,inf:false,sPrime:sp,M,hp,
  real:sp>0,tegak:hp>0,size}}

/* cermin datar — jarak benda s dan tinggi benda h */
export function physDatar(p){
 const s=+(p.s||0),h=+(p.h||0);
 return{sPrime:s,hPrime:h,M:1,path:2*s,tns:2*s/C*1e9}}

/* mode pengamat: mata di puncak benda, tepi atas cermin sejajar mata, panjang cermin D (cm).
   Sinar dari kaki memantul di ketinggian h/2 → seluruh tubuh terlihat bila D ≥ h/2 (tak bergantung s). */
export const datarFull=p=>p.D/100>=p.h/2-1e-9;

/* nama medium optik berdasarkan indeks bias n */
export function mediumName(n){
 if(Math.abs(n-1.0)<.03)return t('Udara');
 if(Math.abs(n-1.33)<.03)return t('Air');
 if(Math.abs(n-1.36)<.03)return t('Etanol');
 if(Math.abs(n-1.46)<.03)return t('Kuarsa');
 if(Math.abs(n-1.50)<.04)return t('Kaca Kerona');
 if(Math.abs(n-1.65)<.04)return t('Kaca Flinta');
 if(Math.abs(n-2.42)<.05)return t('Berlian');
 return t('Medium')}

/* pembiasan bidang batas: Hukum Snellius & Pemantulan Internal Total (TIR) */
export function snellCalc(p){
 const n1=+(p.n1||1),n2=+(p.n2||1.5),th1=+(p.i||0);
 const sin2=(n1/n2)*Math.sin(th1*DEG);
 const tir=n1>n2&&sin2>=1-1e-9;
 const th2=tir?null:Math.asin(clamp(sin2,-1,1))/DEG;
 const thC=n1>n2?Math.asin(n2/n1)/DEG:null;
 return{n1,n2,th1,th2,tir,thC,n21:n2/n1}}

/* pembiasan prisma segitiga: sudut pembias beta, indeks bias n, sudut datang th1 */
export function prismCalc(p){
 const n=+(p.n||1.52),beta=+(p.beta||60),th1=+(p.i||45);
 const r1=Math.asin(clamp(Math.sin(th1*DEG)/n,-1,1))/DEG;
 const r2=beta-r1;
 const sin2=n*Math.sin(r2*DEG);
 const tir=Math.abs(sin2)>=1-1e-9;
 const th2=tir?null:Math.asin(clamp(sin2,-1,1))/DEG;
 const dev=tir?null:(th1+th2-beta);
 const sinMin=n*Math.sin((beta/2)*DEG);
 const devMin=sinMin<1?(2*Math.asin(sinMin)/DEG-beta):null;
 return{n,beta,th1,r1,r2,th2,tir,dev,devMin}}

/* lensa tipis: f bertanda (cembung +, cekung −); s' > 0 nyata (kanan), s' < 0 maya (kiri) */
export function lensCalc(p,concave){
 const fAbs=+(p.f??6),f=(concave?-1:1)*fAbs,den=p.s-f;
 if(Math.abs(den)<.06)return{f,fAbs,inf:true};
 const sp=f*p.s/den,M=-sp/p.s,hp=M*p.h;
 let size=t('diperkecil');
 if(Math.abs(Math.abs(M)-1)<.03)size=t('sama besar');
 else if(Math.abs(M)>1)size=t('diperbesar');
 return{f,fAbs,inf:false,sPrime:sp,M,hp,
  real:sp>0,tegak:hp>0,size}}

/* Lup (kaca pembesar), satuan cm. Mata normal menempel di belakang lensa, titik dekat Sn, titik jauh ∞.
   Perbesaran anguler M = θ′/θ₀, θ₀ = h/Sn (benda di titik dekat tanpa lup), θ′ = h/s (mata di lensa)
   → M = Sn/s untuk s ≤ f; khusus akomodasi maksimum (s′ = −Sn): M = Sn/f + 1; tanpa akomodasi (s = f): M = Sn/f. */
export function lupS(p){
 const f=+(p.f??5),Sn=+(p.Sn??25);
 return p.ako==='maks'?Sn*f/(Sn+f):p.ako==='tanpa'?f:+(p.s??4.2)}
export function lupCalc(p){
 const f=+(p.f??5),Sn=+(p.Sn??25),s=lupS(p);
 const c=lensCalc({f,s,h:+(p.h??1)},false);
 const real=!c.inf&&c.sPrime>0;
 const x=c.inf?Infinity:-c.sPrime; // jarak bayangan maya dari mata
 let state='sebagian';
 if(real)state='nyata';
 else if(c.inf)state='tanpa';
 else if(Math.abs(x-Sn)<=.05)state='maks';
 else if(x<Sn)state='dekat';
 return{...c,f,Sn,s,x,state,Ma:real?null:Sn/s,Mmaks:Sn/f+1,Mtanpa:Sn/f}}
export const LUP_STATE={
 tanpa:'Mata tidak berakomodasi (rileks)',
 maks:'Mata berakomodasi maksimum',
 sebagian:'Mata berakomodasi sebagian',
 dekat:'Bayangan lebih dekat dari titik dekat — kabur',
 nyata:'Benda di luar F — bayangan nyata, bukan fungsi lup'};

/* Mikroskop (cm). Objektif: bayangan nyata, terbalik, diperbesar; okuler dipakai sebagai lup.
   Mob = s′ob/sob · tanpa akomodasi: sok = fok, Mok = Sn/fok, d = s′ob + fok
   · akomodasi maksimum: s′ok = −Sn, sok = Sn·fok/(Sn+fok), Mok = Sn/fok + 1, d = s′ob + sok · M = Mob × Mok */
export function microCalc(p){
 const fob=+(p.fob??1),fok=+(p.fok??5),sob=+(p.sob??1.2),Sn=+(p.Sn??25),h=+(p.h??.2),maks=p.ako==='maks';
 if(sob<=fob+1e-9)return{ok:false,fob,fok,sob,Sn,h,maks};
 const spob=sob*fob/(sob-fob),Mob=spob/sob;
 const sok=maks?Sn*fok/(Sn+fok):fok,Mok=maks?Sn/fok+1:Sn/fok;
 const h1=-Mob*h; // bayangan objektif terbalik
 return{ok:true,fob,fok,sob,Sn,h,maks,spob,Mob,sok,Mok,d:spob+sok,M:Mob*Mok,h1,
  h2:maks?h1*Sn/sok:null}} // bayangan akhir di titik dekat, searah bayangan objektif

/* Teropong (cm), benda di tak hingga dengan sudut pandang α. Objektif membentuk bayangan di fokusnya.
   Perbesaran anguler M = fob/sok (|sok| = jarak bayangan objektif ke okuler):
   tanpa akomodasi sok = fok → M = fob/fok · akomodasi maks. (bayangan akhir di Sn):
   okuler cembung sok = Sn·fok/(Sn+fok), okuler cekung (panggung) |sok| = Sn·fok/(Sn−fok).
   Panjang: bintang d = fob + sok · bumi d = fob + 4fp + sok · panggung d = fob − |sok|. */
export const TELE_JENIS={bintang:'Teropong bintang',bumi:'Teropong bumi',panggung:'Teropong panggung (Galileo)'};
export function teleCalc(p){
 const fob=+(p.fob??50),fok=+(p.fok??5),fp=+(p.fp??2),Sn=+(p.Sn??25),al=+(p.alpha??1);
 const jenis=TELE_JENIS[p.jenis]?p.jenis:'bintang',maks=p.ako==='maks',gal=jenis==='panggung';
 const sok=maks?(gal?Sn*fok/(Sn-fok):Sn*fok/(Sn+fok)):fok;
 const ok=!gal||(fok<Sn&&sok<fob);
 const d=gal?fob-sok:fob+(jenis==='bumi'?4*fp:0)+sok,M=fob/sok;
 return{ok,fob,fok,fp,Sn,al,jenis,maks,gal,sok,d,M,tegak:jenis!=='bintang',
  beta:Math.atan(M*Math.tan(al*DEG))/DEG}}

/* Kamera obscura (lubang jarum). h, s, s′ dalam cm; D dalam mm; cahaya λ = 550 nm.
   Bayangan nyata terbalik: M = s′/s, h′ = −h·M.
   Diameter bercak buram di layar ≈ buram geometri D·(s+s′)/s + buram difraksi 2,44·λ·s′/D;
   minimum di D_opt = √(2,44·λ·s′·s/(s+s′)). (Penjumlahan dua buram = pendekatan.) */
export function obscuraCalc(p){
 const h=+(p.h??15),s=+(p.s??60),sp=+(p.sp??15),D=+(p.D??1),lam=550e-6; // lam dalam mm
 const M=sp/s,hp=-h*M,Bg=D*(s+sp)/s,Bd=2.44*lam*sp*10/D,B=Bg+Bd;
 const Dopt=Math.sqrt(2.44*lam*sp*10*s/(s+sp)),rel=B/(Math.abs(hp)*10);
 return{h,s,sp,D,M,hp,Bg,Bd,B,Dopt,rel,ket:rel<.03?'tajam':rel<.1?'agak buram':'buram'}}
export const OBS_KET={tajam:'Tajam','agak buram':'Agak buram',buram:'Buram'};

/* konversi panjang gelombang (380-750 nm) menjadi warna hex RGB */
export function wavelengthToHex(nm){
 const w=clamp(+(nm||532),380,750);
 let r=0,g=0,b=0,f=1;
 if(w<440){r=-(w-440)/(440-380);b=1}
 else if(w<490){g=(w-440)/(490-440);b=1}
 else if(w<510){g=1;b=-(w-510)/(510-490)}
 else if(w<580){r=(w-510)/(580-510);g=1}
 else if(w<645){r=1;g=-(w-645)/(645-580)}
 else{r=1}
 if(w<420)f=.35+.65*(w-380)/(420-380);
 else if(w>700)f=.35+.65*(750-w)/(750-700);
 const toHex=v=>Math.round(255*Math.pow(clamp(v*f,0,1),.82)).toString(16).padStart(2,'0');
 return'#'+toHex(r)+toHex(g)+toHex(b)}

/* difraksi celah tunggal Fraunhofer: a (mm), lam (nm), L (m) */
export function singleSlitCalc(p){
 const a_mm=+(p.a||0.08),lam_nm=+(p.lam||532),L=+(p.L||1.5);
 const a=a_mm*1e-3,lam=lam_nm*1e-9;
 const sin1=lam/a;
 const pMax=Math.floor(a/lam);
 const th1=sin1<1?Math.asin(sin1)/DEG:null;
 const y1_m=th1!==null?L*Math.tan(th1*DEG):null;
 const y1_mm=y1_m!==null?y1_m*1e3:null;
 const width_mm=y1_mm!==null?2*y1_mm:null;
 return{a_mm,lam_nm,L,sin1,th1,y1_m,y1_mm,width_mm,pMax,
  intensity:y_m=>{
   const sinTh=y_m/Math.hypot(y_m,L);
   const beta=Math.PI*a*sinTh/lam;
   if(Math.abs(beta)<1e-6)return 1;
   const s=Math.sin(beta)/beta;
   return s*s}}}

/* kisi difraksi monokromatik: N (garis/mm), lam (nm), L (m) */
export function gratingCalc(p){
 const N=+(p.N||300),lam_nm=+(p.lam||532),L=+(p.L||1.2);
 const d_m=1e-3/N,d_um=1000/N,lam=lam_nm*1e-9;
 const mMax=Math.floor(d_m/lam);
 const orders=[];
 for(let m=0;m<=Math.min(mMax,6);m++){
  const sinTh=m*lam/d_m;
  if(sinTh>=1-1e-9)break;
  const th=Math.asin(sinTh)/DEG;
  const y_m=L*Math.tan(th*DEG);
  orders.push({m,sinTh,th,y_m,y_cm:y_m*100});
 }
 return{N,d_m,d_um,lam_nm,L,mMax,orders}}

/* spektrometer & dispersi cahaya putih pada kisi difraksi */
export function spectroCalc(p){
 const N=+(p.N||300),L=+(p.L||1.0),mOrd=Math.max(1,Math.round(+(p.mOrd||1)));
 const d_m=1e-3/N,d_um=1000/N;
 const bands=[
  {name:t('Ungu'),lam:400,col:'#9D7BFF'},
  {name:t('Biru'),lam:470,col:'#3ED6FF'},
  {name:t('Hijau'),lam:532,col:'#41E8A5'},
  {name:t('Kuning'),lam:585,col:'#FFE066'},
  {name:t('Merah'),lam:680,col:'#FF5C7A'}];
 const lines=bands.map(b=>{
  const sinTh=mOrd*(b.lam*1e-9)/d_m;
  const vis=sinTh<1-1e-9;
  const th=vis?Math.asin(sinTh)/DEG:null;
  const y_cm=vis?L*Math.tan(th*DEG)*100:null;
  return{...b,sinTh,vis,th,y_cm}});
 const vLine=lines[0],rLine=lines[lines.length-1];
 const fullVis=vLine.vis&&rLine.vis;
 const dTheta=fullVis?(rLine.th-vLine.th):null;
 const dy_cm=fullVis?(rLine.y_cm-vLine.y_cm):null;
 const overlap=(mOrd*680)>((mOrd+1)*400);
 return{N,d_m,d_um,L,mOrd,lines,vLine,rLine,fullVis,dTheta,dy_cm,overlap}}

/* interferensi celah ganda Young: d (mm), lam (nm), L (m) */
export function youngCalc(p){
 const d_mm=+(p.d||0.20),lam_nm=+(p.lam||532),L=+(p.L||1.5);
 const d=d_mm*1e-3,lam=lam_nm*1e-9;
 const dy_m=(lam*L)/d;
 const dy_mm=dy_m*1e3;
 const th1=Math.asin(clamp(lam/d,-1,1))/DEG;
 const mMax=Math.floor(d/lam);
 return{d_mm,lam_nm,L,dy_m,dy_mm,th1,mMax,
  intensity:y_m=>{
   const sinTh=y_m/Math.hypot(y_m,L);
   const phi=Math.PI*d*sinTh/lam;
   const c=Math.cos(phi);
   return c*c}}}

/* interferensi lapisan tipis (udara - lapisan nf - substrat ns): nf, d (nm), lam (nm), i (°), ns (default udara) */
export function thinFilmCalc(p){
 const nf=+(p.nf??1.33),d_nm=+(p.d??300),lam_nm=+(p.lam??532),th1=+(p.i??15),ns=+(p.ns??1);
 const sinR=Math.sin(th1*DEG)/nf;
 const r_deg=Math.asin(clamp(sinR,-1,1))/DEG;
 const cosR=Math.cos(r_deg*DEG);
 const opd_nm=2*nf*d_nm*cosR;
 const orderRatio=opd_nm/lam_nm;
 // pembalikan fase π di atas (nf>1) dan di bawah (ns>nf); dua-duanya atau tidak sama sekali → saling batal
 const netFlip=(nf>1)!==(ns>nf);
 const relInt=Math.pow(netFlip?Math.sin(Math.PI*orderRatio):Math.cos(Math.PI*orderRatio),2);
 let state=t('Interferensi Parsial');
 if(relInt>=0.85)state=t('KONSTRUKTIF (Terang)');
 else if(relInt<=0.15)state=t('DESTRUKTIF (Gelap)');
 return{nf,d_nm,lam_nm,th1,ns,netFlip,r_deg,cosR,opd_nm,orderRatio,relInt,state}}

/* interferensi cincin Newton: R (m), lam (nm), n (indeks medium celah) */
export function newtonCalc(p){
 const R=+(p.R||1.5),lam_nm=+(p.lam||532),n=+(p.n||1.0);
 const lam=lam_nm*1e-9;
 const rDark1_mm=Math.sqrt((1*lam*R)/n)*1e3;
 const rDark2_mm=Math.sqrt((2*lam*R)/n)*1e3;
 const rDark3_mm=Math.sqrt((3*lam*R)/n)*1e3;
 const rBright1_mm=Math.sqrt((0.5*lam*R)/n)*1e3;
 return{R,lam_nm,n,rDark1_mm,rDark2_mm,rDark3_mm,rBright1_mm,
  intensity:r_mm=>{
   const r_m=r_mm*1e-3;
   const d_m=(r_m*r_m)/(2*R);
   const phi=(2*Math.PI*n*d_m)/lam;
   const s=Math.sin(phi);
   return s*s}}}