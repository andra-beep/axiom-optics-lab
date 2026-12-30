/* ============================================================
   AXIOM | nyata.js: preview "Nyata", pendamping diagram sinar.
   Hanya tampilan: membaca parameter aktif, tidak mengubahnya.
   Tersedia untuk percobaan di ADEGAN, di luar mode LKPD. Gambar benda ada di nyata_art.js.
   ============================================================ */
import {$,fmt,sfx,clamp,DEG} from './core.js';
import {S,P} from './state.js';
import {datarFull,curvedCalc,lensCalc,snellCalc,mediumName,prismCalc,wavelengthToHex,lupCalc,LUP_STATE,microCalc,teleCalc,TELE_JENIS,obscuraCalc,OBS_KET} from './physics.js';
import {t} from './i18n.js';
import {DEFS,ORANG,ORANG_DEPAN,ORANG2_DEPAN,JENDELA,TANAMAN,ORANG2,POHON,BUNGA,PION,LILIN,KEPIK,KUTU_AIR,BULAN,MERCUSUAR,MIKROSKOP,TEROPONG,LATAR} from './nyata_art.js';

const W=640,H=270,X0=W/2,LT=186,KAKI=206; // cermin datar di X0, batas lantai, garis kaki
const teks=(x,y,isi)=>`<text x="${x}" y="${y}">${isi}</text>`;
const ukur=(y,a,c,x,isi)=>`<path d="M${a} ${y}H${c}M${a} ${y-5}V${y+5}M${c} ${y-5}V${y+5}" stroke="#111827" stroke-width="1.6"/>${teks(clamp(x,48,W-48),y+(y===226?26:18),isi)}`;

/* ---------- CERMIN DATAR ---------- */
// Bagian bawah bayangan (meter dari lantai) yang tidak tampak di cermin bila tepi atasnya setinggi mata
const takTerlihat=p=>datarFull(p)?0:p.h-2*p.D/100;
const BAGIAN=[[.05,'mata kaki'],[.17,'betis'],[.28,'lutut'],[.4,'paha'],[.48,'pinggang'],[.6,'perut']]; // tinggi relatif pada gambar orang
function ketDatar(p){
 if(datarFull(p))return t('Seluruh tubuh terlihat di cermin.');
 const f=takTerlihat(p)/p.h,b=BAGIAN.reduce((a,c)=>Math.abs(c[0]-f)<Math.abs(a[0]-f)?c:a)[1];
 return t('Terlihat dari kepala sampai {b}. Cermin minimal {d} cm agar seluruh tubuh terlihat.',{b:t(b),d:fmt(p.h*50,0)})}

// Semua benda memakai satu skala k (piksel per meter) supaya perbandingan jarak dan tinggi tetap benar
function cerminDatar({s,h,D}){
 const k=Math.min(280/s,158/h,95),o=X0-s*k,b=X0+s*k;
 const taruh=(x,y,isi,f=k/100)=>`<g transform="translate(${x} ${y}) scale(${f})">${isi}</g>`;
 let jendela=''; // dinding di belakang kepala dibiarkan kosong
 for(let m=1.05;m*k<X0+k;m+=3.4)if(Math.abs(m-s)>.9){const x=X0-m*k;
  jendela+=taruh(x,LT-1.1*k,JENDELA)+`<path d="M${x-.5*k} ${LT}H${x+.5*k}L${x+.15*k} ${H}H${x-.95*k}Z" fill="url(#ny-sinar)"/>`}
 let ubin='';for(let x=X0-.5*k;x>0;x-=.5*k)ubin+=`M${x} 0V${LT}`;for(let y=LT-.5*k;y>0;y-=.5*k)ubin+=`M0 ${y}H${X0}`;
 const orang=taruh(o,KAKI,ORANG,k*h/175);
 const ruang=`<rect width="${X0}" height="${LT}" fill="url(#ny-dinding)"/><path d="${ubin}" stroke="#c9d6e5" stroke-width=".8"/><path d="${ubin}" stroke="#fff" stroke-width=".8" transform="translate(1 1)"/>
  <rect y="${LT}" width="${X0}" height="${H-LT}" fill="url(#ny-lantai)"/><path d="M0 ${LT+34}H${X0}M0 ${LT+62}H${X0}" stroke="#b3c1d3" stroke-width=".8"/>
  ${jendela}<rect y="${LT-.09*k}" width="${X0}" height="${.09*k}" fill="url(#ny-lis)"/>${s>=2?taruh(X0-.6*k,LT+8,TANAMAN,k/72):''}`;
 const batas=KAKI-takTerlihat({h,D})*k,kaburkan=batas<KAKI;
 // tepi atas cermin setinggi mata, sama dengan mode pengamat di diagram
 const d=D/100*k,bawah=Math.max(0,h*k-d);
 const nama=(x,isi)=>teks(Math.min(W-80,Math.max(38,x)),KAKI-h*k-11,isi);
 const geser=Math.max(s*k/2,52);
 const maya=(y,tinggi,op,id)=>`<clipPath id="${id}"><rect y="${y}" width="${W}" height="${tinggi}"/></clipPath><g clip-path="url(#${id})" opacity="${op}"><g transform="translate(${W} 0) scale(-1 1)">${orang}</g></g>`;
 return `${ruang}${orang}<g transform="translate(${W} 0) scale(-1 1)">${ruang}</g><rect x="${X0}" width="${X0}" height="${H}" fill="#e9f3fb" opacity=".5"/>
  ${kaburkan?maya(0,batas,.6,'ny-a')+maya(batas,H,.13,'ny-b')+`<path d="M${b-.35*k} ${batas}H${b+.45*k}" stroke="#111827" stroke-width="1.4" stroke-dasharray="5 4"/>`:maya(0,H,.6,'ny-a')}
  <rect x="${X0+9}" width="11" height="${KAKI+5}" fill="url(#ny-sekat)"/><rect x="${X0+1}" y="${KAKI-bawah-d-4}" width="10" height="${d+8}" rx="3" fill="url(#ny-bingkai)"/><rect x="${X0}" y="${KAKI-bawah-d}" width="6" height="${d}" rx="1.5" fill="url(#ny-kaca)" stroke="#3aa4dc"/>
  ${s*k>125?teks(X0+6,Math.max(20,KAKI-bawah-d-14),t('Cermin')):''}
  ${ukur(226,o,X0,X0-geser,`s = ${fmt(s,1)} m`)}${ukur(226,X0,b,X0+geser,`|s′| = ${fmt(s,1)} m`)}${nama(o,t('Benda'))}${nama(b,t('Bayangan maya'))}`}

// Yang terlihat oleh mata setinggi h di jarak s. Pada bidang cermin, bayangan (jarak 2s) selalu setinggi h/2.
// m = piksel per meter pada bidang cermin, dipilih supaya tubuh dan cermin selalu cukup besar.
export function tataDatar({h,D}){
 const d=D/100,m=196/Math.max(Math.min(d,h),h/2),y0=44; // y0 = ketinggian mata
 return{m,y0,tubuh:h/2*m,atas:y0-Math.max(0,d-h)*m,bawah:y0+Math.min(d,h)*m}}
function lihatDatar(p){
 const {s,h,D}=p,{m,y0,tubuh,atas,bawah}=tataDatar(p),w=clamp(tubuh*1.5,150,290),x=X0-w/2,q=m*s/(2*s+2.5),yd=y0+h*q; // q = skala dinding 2,5 m di belakang pengamat
 const petak=(k,y)=>{let d='';for(let i=.25;i*k<X0;i+=.5)d+=`M${X0-i*k} 0V${y}M${X0+i*k} 0V${y}`;for(let j=y-.5*k;j>0;j-=.5*k)d+=`M0 ${j}H${W}`;return`<path d="${d}" stroke="#c9d6e5" stroke-width=".8"/>`};
 let papan='';for(let i=-14;i<=14;i++)papan+=`M${X0+i*.5*q} ${yd}L${X0+i*.5*q*(H+60-y0)/(yd-y0)} ${H+60}`;
 const lantai=y0+h*m,nampak=lantai<H; // lantai di depan cermin
 const g=`<rect width="${W}" height="${H}" fill="url(#ny-dinding)"/>${petak(m,Math.min(lantai,H))}${nampak?`<rect y="${lantai-9}" width="${W}" height="9" fill="url(#ny-lis)"/><rect y="${lantai}" width="${W}" height="${H-lantai}" fill="url(#ny-lantai)"/>`:''}
  <rect x="${x-3}" y="${atas-1}" width="${w+12}" height="${bawah-atas+10}" rx="6" fill="#0d1930" opacity=".16"/><rect x="${x-7}" y="${atas-7}" width="${w+14}" height="${bawah-atas+14}" rx="6" fill="url(#ny-bingkai)"/>
  <clipPath id="ny-c"><rect x="${x}" y="${atas}" width="${w}" height="${bawah-atas}" rx="2"/></clipPath><g clip-path="url(#ny-c)"><rect width="${W}" height="${H}" fill="url(#ny-dinding)"/>${petak(q,yd)}<rect y="${yd}" width="${W}" height="${H}" fill="url(#ny-lantai)"/><path d="${papan}" stroke="#b3c1d3" stroke-width=".8"/><rect y="${yd-.09*q}" width="${W}" height="${.09*q}" fill="url(#ny-lis)"/><g transform="translate(${x+w*.88} ${yd+.08*q}) scale(${q/72})">${TANAMAN}</g>
  <g transform="translate(${X0} ${y0+tubuh}) scale(${tubuh/175})">${ORANG_DEPAN}</g><path d="M${x} ${atas}H${W}V${H}H${x}Z" fill="#dff3ff" opacity=".14"/><path d="M${x+w*.06} ${bawah}L${x+w*.3} ${atas}H${x+w*.38}L${x+w*.14} ${bawah}Z" fill="#fff" opacity=".22"/></g>`;
 const xr=x+w+22,xt=(x-7)/2,yt=Math.min(y0+tubuh*.45,bawah-10);
 return g+(atas<8?'':`<path d="M${xr} ${atas}V${bawah}M${xr-5} ${atas}H${xr+5}M${xr-5} ${bawah}H${xr+5}" stroke="#111827" stroke-width="1.6"/>`)+teks(xr+62,(Math.max(atas,0)+bawah)/2+5,`D = ${fmt(D,0)} cm`)
  +teks(xt,yt,t('Bayangan maya'))+`<path d="M${xt+70} ${yt-5}H${X0-tubuh*.13}" stroke="#111827" stroke-width="1.4"/><circle cx="${X0-tubuh*.13}" cy="${yt-5}" r="2.6" fill="#111827"/>`}

/* ---------- CERMIN LENGKUNG ---------- */
// Jarak memakai skala k dan tinggi memakai skala sendiri: dengan satu skala, benda 1 m pada jarak 12 m terlalu kecil untuk dilihat.
// Perbandingan antarjarak (s, s′, f) dan antartinggi (h, h′) tetap sesuai rumus.
export function tataCermin({s},c,lebar){
 const M=c.inf?0:Math.abs(c.M),sp=c.inf?0:Math.abs(c.sPrime),coba=ada=>{
  const nyata=ada&&c.real,maya=ada&&!c.real;
  let B=Math.min(118,ada?150/M:118),g=4; // tinggi benda (px) dan jarak layar dari lantai
  const kiri=lebar*Math.max(B,nyata?B*M:0)+14,kanan=maya?Math.max(lebar*B*M+10,110):50;
  const k=Math.min(100,(W-20-kiri-kanan)/(Math.max(s,nyata?sp:0)+(maya?Math.max(sp,-c.f):0)));
  if(nyata){ // benda dan layar berdekatan: layar dinaikkan ke atas kepala supaya keduanya terlihat
   const q=clamp(1.6-Math.abs(s-sp)*k/(lebar*(B+B*M)+12),0,1);B+=q*(Math.min(B,152/(1+M))-B);g+=q*(B+4)}
  return{k,B,g,kiri,kanan,maya}};
 const tanpa=coba(false),a=c.inf?tanpa:coba(true),tampak=!c.inf&&a.B>=30&&a.k*s>=Math.min(62,.9*tanpa.k*s),{k,B,g,kiri,kanan,maya}=tampak?a:tanpa;
 const L=Math.max(s,tampak&&c.real?sp:0)*k,R=maya?Math.max(sp,-c.f)*k:0,x0=10+kiri+L+(W-20-kiri-kanan-L-R)/2;
 return{k,B,g,x0,xo:x0-s*k,xb:tampak?x0-c.sPrime*k:null,tb:M*B,tampak}}

function cerminLengkung(p,cekung){
 const c=curvedCalc(p,!cekung),{s,h,R}=p,besar=h>3,lebar=besar?.34:.16,{k,B,g,x0,xo,xb,tb,tampak}=tataCermin(p,c,lebar),nyata=tampak&&c.real;
 const gambar=besar?`<g transform="translate(34 0)">${POHON}</g>`:cekung?ORANG:ORANG2,u=besar?100:175,polos=gambar.replace(/<ellipse[^>]*ny-teduh[^>]*>/,'');
 const taruh=(x,y,fx,fy,isi)=>`<g transform="translate(${x} ${y}) scale(${fx/u} ${fy/u})">${isi}</g>`;
 let z=LATAR[besar?(cekung?'taman':'jalan'):cekung?'galeri':'toko'];
 if(nyata){const y=KAKI-g-tb,w=lebar*tb+7; // layar berkaki tiga
  z+=`<ellipse cx="${xb}" cy="${KAKI}" rx="20" ry="3" fill="url(#ny-teduh)"/><path d="M${xb} ${y}V${KAKI-9}M${xb-13} ${KAKI}L${xb} ${KAKI-11}L${xb+13} ${KAKI}" fill="none" stroke="#4a5a75" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="${xb-w}" y="${y-5}" width="${w*2}" height="${tb+9}" rx="2" fill="#fff" stroke="#33415a" stroke-width="2"/>${taruh(xb,y,-tb,-tb,polos)}`}
 // cermin: titik tengah mukanya di x0, lengkungnya makin tajam bila R kecil
 const Hm=clamp(Math.max(B,tampak&&!nyata?tb:0)*1.1,112,160),b=clamp(5+46/R,7,26)*(cekung?-1:1),ya=KAKI-8-Hm,yb=KAKI-8,yt=(ya+yb)/2,e=x0+b,q=x0-b;
 const muka=`M${e} ${ya}Q${q} ${yt} ${e} ${yb}`,tebal=9;
 if(tampak&&!nyata)z+=`<path d="M${x0+4} 0H${W}V${H}H${x0+4}Z" fill="#eef6fc" opacity=".55"/>`;
 z+=`<ellipse cx="${x0+12}" cy="${KAKI+2}" rx="30" ry="4.5" fill="url(#ny-teduh)"/><path d="M${x0+tebal} ${yt}H${x0+21}V${KAKI}" fill="none" stroke="#33415a" stroke-width="5" stroke-linejoin="round"/><path d="M${x0-6} ${KAKI+2}Q${x0-6} ${KAKI-4} ${x0+2} ${KAKI-4}H${x0+30}Q${x0+38} ${KAKI-4} ${x0+38} ${KAKI+2}Z" fill="url(#ny-bingkai)"/>
  <path d="${muka}L${e+tebal} ${yb}Q${q+tebal} ${yt} ${e+tebal} ${ya}Z" fill="url(#ny-bingkai)"/><path d="${muka}L${e+4} ${yb}Q${q+4} ${yt} ${e+4} ${ya}Z" fill="url(#ny-kaca)" stroke="#3aa4dc"/><path d="M${e+tebal/2-7} ${ya}h14M${e+tebal/2-7} ${yb}h14" stroke="#1c2740" stroke-width="5" stroke-linecap="round"/>`;
 if(tampak&&!nyata)z+=`<g opacity=".62">${taruh(xb,KAKI,-tb,tb,polos)}</g>`;
 z+=taruh(xo,KAKI,B,B,gambar);

 const yo=KAKI-B-11;let ym=KAKI-(nyata?g:0)-tb-12;
 const kb=tampak&&clamp(nyata?Math.min(xb,x0-78):Math.max(xb,x0+92),64,W-64);
 if(tampak&&Math.abs(kb-xo)<100&&Math.abs(ym-yo)<20&&g<20)ym=Math.min(ym,yo)-20;
 const dekat=nyata&&g>20&&Math.abs(xb-xo)<110; // layar di atas kepala: nama benda pindah ke samping badan
 z+=teks(dekat?xo+lebar*B+36:clamp(xo,30,W-30),dekat?KAKI-B/2:yo,t('Benda'));
 if(tampak)z+=teks(kb,Math.max(17,ym),t(c.real?'Bayangan nyata':'Bayangan maya'));
 const ls=`s = ${fmt(s,1)} m`,lb=tampak&&`s′ = ${fmt(c.sPrime,1).replace('-','−')} m`,y1=nyata?218:226;
 if(nyata)z+=ukur(218,xo,x0,(xo+x0)/2,ls)+ukur(244,xb,x0,(xb+x0)/2,lb);
 else if(tampak){const j=Math.max(0,108-(xb-xo)/2)/2;z+=ukur(226,xo,x0,(xo+x0)/2-j,ls)+ukur(226,x0,xb,(x0+xb)/2+j,lb)}
 else z+=ukur(226,xo,x0,(xo+x0)/2,ls);
 const xf=x0-c.f*k;if(xf>8&&xf<W-8)z+=`<circle cx="${xf}" cy="${y1}" r="3.4" fill="#111827"/>${teks(xf+(Math.abs(xf-xo)<16?16:0),y1-6,'F')}`;

 let ket=c.inf?t('Benda tepat di F. Cahaya keluar sejajar, jadi tidak terbentuk bayangan.'):t(c.real?'Bayangan nyata, terbalik, {u}. Terlihat di layar.':'Bayangan maya, tegak, {u}. Terlihat saat memandang ke cermin.',{u:c.size});
 if(!c.inf&&!tampak)ket+=' '+t('Jaraknya {x} m, di luar gambar.',{x:fmt(Math.abs(c.sPrime),1)});
 return[z,ket,t(cekung?(besar?'Contoh: cermin cekung besar di taman sains.':'Contoh: cermin cekung di ruang pamer sains.'):besar?'Contoh: cermin cembung di tikungan jalan.':'Contoh: cermin cembung di minimarket.')
  +(tampak?' '+t(c.real?'Layar digambar menghadap kita agar bayangannya terlihat.':'Di tempat bayangan tidak ada benda. Warna pucat hanya penanda.'):'')+' '+t('Skala tinggi dan skala jarak berbeda.')]}

// Yang terlihat oleh mata di tempat benda. Titik setinggi y di jarak Z tampak di cermin pada u=(e+y·s/Z)/(1+s/Z-s/f),
// e = tinggi mata dari tengah cermin. Cermin setinggi dada (a), jadi tubuh selalu tampak di tengah dengan skala f/(R-s).
export const skalaLihat=({s},c)=>{const d=2*c.f-s;return Math.abs(d)<.03?Infinity:c.f/d};
function lihatLengkung(p,cekung){
 const c=curvedCalc(p,!cekung),{s,h}=p,besar=h>3,Dm=besar?5:1.2,r=112,cy=135,px=2*r/Dm,k0=skalaLihat(p,c),k=clamp(k0,-30,30);
 const a=.715*h,e=.215*h,q=s/(s+2.5),n=1+q-s/c.f,nb=Math.abs(n)<.03?.03:n,kd=q/nb,yd=cy-(e-a*q)/nb*px; // dinding 2,5 m di belakang pengamat
 const latar=LATAR[besar?(cekung?'taman':'jalan'):cekung?'galeri':'toko'],sk=clamp(kd*px/(besar?25:72),-30,30),as=clamp(yd,-9999,9999);
 const [atas,dasar]=besar?['#7cc8f6',cekung?'#d3efc6':'#d8dfe8']:cekung?['#fdfbf7','#f0d9b8']:['#ffffff','#dbe4ee'];
 const ruang=`<g transform="translate(${X0} ${as}) scale(${sk})"><rect x="-9999" y="-9999" width="19998" height="9999" fill="${atas}"/><rect x="-9999" width="19998" height="9999" fill="${dasar}"/><g id="ny-l" transform="translate(-320 -186)">${latar}</g><use href="#ny-l" x="-640"/><use href="#ny-l" x="640"/></g>`;
 const u=besar?100:175,f=k*h*px/u,gambar=besar?`<g transform="translate(34 0)">${POHON}</g>`:cekung?ORANG_DEPAN:ORANG2_DEPAN;
 const penuh=Math.abs(k)*h>Dm,nyata=s>2*c.f&&cekung&&k0!==Infinity;
 let g=`${besar?latar:`<rect width="${W}" height="${H}" fill="url(#ny-${cekung?'galeri':'toko'})"/>`}<path d="M${X0} ${cy+r}V${H}" stroke="#33415a" stroke-width="12"/><circle cx="${X0+3}" cy="${cy+5}" r="${r+10}" fill="#0d1930" opacity=".16"/><circle cx="${X0}" cy="${cy}" r="${r+9}" fill="url(#ny-bingkai)"/>
  <clipPath id="ny-c"><circle cx="${X0}" cy="${cy}" r="${r}"/></clipPath><g clip-path="url(#ny-c)">${ruang}<g transform="translate(${X0} ${cy}) scale(${f}) translate(0 ${u/2})">${gambar}</g>
  <circle cx="${X0}" cy="${cy}" r="${r}" fill="url(#ny-${cekung?'cekung':'cembung'})"/><path d="M${X0-82} ${cy-38}Q${X0-64} ${cy-74} ${X0-30} ${cy-88}" fill="none" stroke="#fff" stroke-width="9" opacity="${cekung?.28:.55}" stroke-linecap="round"/></g>`;
 const xt=(X0-r-9)/2,tepi=X0-Math.min(Math.abs(k)*h*px*(besar?.2:.11),r*.75);
 g+=teks(xt,cy+5,t(k0===Infinity||c.inf||cekung&&!nyata&&s>c.f?'Yang tampak':nyata?'Bayangan nyata':'Bayangan maya'))+`<path d="M${xt+70} ${cy}H${tepi}" stroke="#111827" stroke-width="1.4"/><circle cx="${tepi}" cy="${cy}" r="2.6" fill="#111827"/>`
  +teks(X0+r+9+xt,cy+5,t(cekung?'Cermin cekung':'Cermin cembung'));
 let ket=k0===Infinity?t('Bayangan nyata jatuh tepat di mata, jadi benda tidak bisa dikenali.')
  :nyata?t('Benda tampak terbalik. Bayangan nyatanya ada di depan pengamat, {d} m dari mata.',{d:fmt(s-c.sPrime,1)})
  :c.inf?t('Benda tampak tegak dan diperbesar. Cahaya pantulnya sejajar, seolah datang dari tempat yang sangat jauh.')
  :cekung&&s>c.f?t('Benda tampak tegak dan sangat besar. Bayangan nyatanya ada di belakang pengamat, jadi hanya bisa dilihat di layar.')
  :t('Bayangan maya, tegak, {u}. Terlihat saat memandang ke cermin.',{u:c.size});
 if(penuh&&k0!==Infinity)ket+=' '+t('Hanya sebagian yang muat di cermin.');
 return[g,ket,t('Dilihat dari tempat benda, {s} m dari cermin. Besar yang tampak juga bergantung pada jarak bayangan ke mata, jadi tidak selalu sama dengan perbesaran M. Garis tengah cermin dalam gambar {d} m.',{s:fmt(s,1),d:fmt(Dm,1)})]}

/* ---------- LENSA ---------- */
// Fenomena pembiasan sehari-hari, bukan alat optik (lup, kamera, dan sejenisnya dibahas di Modul 03).
// Cembung: tetes hujan di kaca jendela, 1 m di slider = 1 mm. Cekung: dasar gelas yang cekung, 1 m di slider = 1 cm.
// Skala seperti cermin lengkung; bayangan nyata ada di kanan lensa, bayangan maya di kiri bersama bendanya.
export function tataLensa({s},c){
 const lebar=.2,M=c.inf?0:Math.abs(c.M),sp=c.inf?0:Math.abs(c.sPrime),coba=ada=>{
  const nyata=ada&&c.real,maya=ada&&!c.real,B=Math.min(118,ada?150/M:118),L=Math.max(s,maya?sp:0),R=nyata?sp:0;
  const kiri=lebar*Math.max(B,maya?B*M:0)+14,kanan=nyata?lebar*B*M+14:c.f<0?172:110; // 172: panjang gelas
  return{B,L,R,kiri,kanan,k:Math.min(100,(W-20-kiri-kanan)/(L+R))}};
 const tanpa=coba(false),a=c.inf?tanpa:coba(true),tampak=!c.inf&&a.B>=30&&a.k*s>=Math.min(62,.9*tanpa.k*s),{B,L,R,kiri,kanan,k}=tampak?a:tanpa;
 const x0=10+kiri+L*k+(W-20-kiri-kanan-(L+R)*k)/2;
 return{k,B,x0,xo:x0-s*k,xb:tampak?x0+c.sPrime*k:null,tb:M*B,tampak}}

const tetesKaca=(x,y0,y1)=>{let g='';for(let i=0,y=y0;y<y1;i++,y+=17+i*7%11)g+=`<path d="M${x} ${y}a${3+i%3} ${4+i%3} 0 0 0 0 ${8+i%3*2}Z" fill="#d8f3ff" stroke="#6db7d8" stroke-width=".8"/>`;return g};
function tetesSamping(x0,yt,Hm,f){
 const w=clamp(9+46/f,12,32),a=Hm/2; // makin kecil f, tetes makin cembung
 return `<rect x="${x0}" width="${W-x0}" height="196" fill="url(#ny-dapur)"/><rect x="${x0}" y="196" width="${W-x0}" height="74" fill="#e6c49c"/><rect x="${x0}" y="196" width="${W-x0}" height="4" fill="#f5dfc1"/>
  <rect x="${x0-1}" width="7" height="${KAKI}" fill="url(#ny-kaca)" stroke="#8cc4dc" stroke-width=".8"/><rect x="${x0-9}" y="${KAKI-4}" width="24" height="13" rx="2" fill="#fff" stroke="#b9c8d6"/>${tetesKaca(x0-1,8,yt-a-14)}
  <path d="M${x0-1} ${yt-a}C${x0-w*.9} ${yt-a*.9} ${x0-w*1.25} ${yt-a*.2} ${x0-w*1.2} ${yt+a*.25}C${x0-w*1.15} ${yt+a*.8} ${x0-w*.6} ${yt+a} ${x0-1} ${yt+a}Z" fill="url(#ny-kaca)" fill-opacity=".88" stroke="#3aa4dc" stroke-width="1.6"/><path d="M${x0-w*.62} ${yt-a*.6}Q${x0-w*.95} ${yt-a*.25} ${x0-w*.95} ${yt+a*.15}" fill="none" stroke="#fff" stroke-width="3" opacity=".9" stroke-linecap="round"/>`}
function gelasSamping(x0,yt,Hm,f){
 const a=Hm/2,w=clamp(2+26/f,4,14),x1=x0+12,x2=x0+160,ya=yt-a,yb=yt+a; // makin kecil f, dasar gelas makin cekung
 return `<ellipse cx="${x0+80}" cy="${yb+1}" rx="92" ry="5" fill="url(#ny-teduh)"/><path d="M${x1} ${ya}L${x2} ${ya-7}V${yb}H${x1}Z" fill="#dff5ff" opacity=".42"/><path d="M${x1} ${ya}L${x2} ${ya-7}M${x1} ${yb}H${x2}" stroke="#6db7d8" stroke-width="3" stroke-linecap="round"/><ellipse cx="${x2}" cy="${yt-3.5}" rx="11" ry="${a+3.5}" fill="#eefaff" fill-opacity=".5" stroke="#6db7d8" stroke-width="2.4"/><path d="M${x1+22} ${ya+9}L${x2-22} ${ya+4}" stroke="#fff" stroke-width="4" opacity=".8" stroke-linecap="round"/>
  <path d="M${x0-w} ${ya}H${x1}V${yb}H${x0-w}Q${x0+w} ${yt} ${x0-w} ${ya}Z" fill="url(#ny-kaca)" stroke="#3aa4dc" stroke-width="1.6" stroke-linejoin="round"/>`}

function lensaSamping(p,cekung){
 const c=lensCalc(p,cekung),{s}=p,{k,B,x0,xo,xb,tb,tampak}=tataLensa(p,c),nyata=tampak&&c.real,maya=tampak&&!c.real,sat=cekung?'cm':'mm';
 const gambar=cekung?PION:BUNGA,polos=gambar.replace(/<ellipse[^>]*ny-teduh[^>]*>/,'');
 const taruh=(x,y,fx,fy,isi)=>`<g transform="translate(${x} ${y}) scale(${fx/100} ${fy/100})">${isi}</g>`;
 const Hm=clamp(Math.max(B,maya?tb:0)*1.1,112,160);
 let z=LATAR[cekung?'dapur':'hujan']+(cekung?gelasSamping:tetesSamping)(x0,KAKI-Hm/2-(cekung?0:10),Hm,c.fAbs);
 if(maya)z+=`<g opacity=".5">${taruh(xb,KAKI,tb,tb,polos)}</g>`;
 if(nyata){const y=KAKI-4-tb,w=.2*tb+7; // selembar kertas sebagai layar
  z+=`<ellipse cx="${xb}" cy="${KAKI}" rx="${w+4}" ry="3" fill="url(#ny-teduh)"/><path d="M${xb-w} ${y-6}H${xb+w-8}L${xb+w} ${y+2}V${KAKI}H${xb-w}Z" fill="#fff" stroke="#7c8ca6" stroke-width="1.4" stroke-linejoin="round"/><path d="M${xb+w-8} ${y-6}V${y+2}H${xb+w}Z" fill="#dbe4ee" stroke="#7c8ca6" stroke-width="1"/>${taruh(xb,y,-tb,-tb,polos)}`}
 z+=taruh(xo,KAKI,B,B,gambar);

 const yo=KAKI-B-11;let ym=KAKI-(nyata?4:0)-tb-12,kb=tampak&&clamp(xb,64,W-64);
 if(nyata)kb=clamp(Math.max(xb,x0+82),64,W-64);
 if(maya)kb=Math.min(kb,x0-94);
 if(maya&&cekung&&xb-xo<.2*B+72){const kn=xo+.2*B+72; // nama bayangan ke kanan benda bila muat sebelum lensa, kalau tidak ke atasnya
  if(kn+84<x0)kb=kn;else{kb=Math.max(kb,64);ym=Math.min(ym,yo-20)}}
 else if(maya&&Math.abs(kb-xo)<100&&Math.abs(ym-yo)<20)ym=Math.min(ym,yo)-20;
 z+=teks(clamp(xo,30,W-30),yo,t('Benda'));
 if(tampak)z+=teks(kb,Math.max(17,ym),t(c.real?'Bayangan nyata':'Bayangan maya'));
 const ls=`s = ${fmt(s,1)} ${sat}`,lm=tampak&&`s′ = ${fmt(c.sPrime,1).replace('-','−')} ${sat}`,y1=maya?218:226;
 if(maya)z+=ukur(218,xo,x0,(xo+x0)/2,ls)+ukur(244,xb,x0,(xb+x0)/2,lm);
 else if(nyata){const j=Math.max(0,116-(xb-xo)/2)/2;z+=ukur(226,xo,x0,(xo+x0)/2-j,ls)+ukur(226,x0,xb,(x0+xb)/2+j,lm)}
 else z+=ukur(226,xo,x0,(xo+x0)/2,ls);
 for(const xf of[x0-c.fAbs*k,x0+c.fAbs*k])if(xf>8&&xf<W-8)z+=`<circle cx="${xf}" cy="${y1}" r="3.4" fill="#111827"/>${teks(xf+(Math.abs(xf-xo)<16?16:0),y1-6,'F')}`;

 let ket=c.inf?t('Benda tepat di F. Cahaya keluar sejajar, jadi tidak terbentuk bayangan.'):t(c.real?'Bayangan nyata, terbalik, {u}. Terlihat di layar.':'Bayangan maya, tegak, {u}. Terlihat saat memandang lewat lensa.',{u:c.size});
 if(!c.inf&&!tampak)ket+=' '+t('Bayangannya {x} {u} dari lensa, di luar gambar.',{x:fmt(Math.abs(c.sPrime),1),u:sat});
 return[z,ket,t(cekung?'Contoh: dasar gelas yang cekung, membiaskan cahaya seperti lensa cekung. 1 m di slider digambar sebagai 1 cm.':'Contoh: tetes hujan di kaca jendela, membiaskan cahaya seperti lensa cembung. 1 m di slider digambar sebagai 1 mm.')
  +(tampak?' '+t(c.real?'Layarnya selembar kertas, digambar menghadap kita.':'Di tempat bayangan tidak ada benda. Warna pucat hanya penanda.'):'')+' '+t('Skala tinggi dan skala jarak berbeda.')]}

// Yang terlihat oleh mata di belakang lensa sejauh E, setinggi tengah lensa. Titik setinggi y di jarak Z
// tampak di bidang lensa pada y·(E/Z)/(1+E/Z-E/f); tanpa lensa f = ∞. Untuk bayangan nyata mata harus di belakang bayangannya.
export const skalaLensa=(Z,E,f)=>E/Z/(1+E/Z-E/f);
export const jarakMata=c=>c.f<0?12:Math.max(100,c.real?5*c.sPrime:0); // gelas dalam cm, tetes air dalam mm
function lihatLensa(p,cekung){
 const c=lensCalc(p,cekung),{s,h}=p,Dm=cekung?3:2*c.fAbs/3,r=112,cy=135,px=2*r/Dm,E=jarakMata(c),k=clamp(skalaLensa(s,E,c.f),-30,30); // tetes setengah bola: R = f(n-1) = f/3
 const benda=m=>`<g transform="translate(${X0} ${cy}) scale(${m*h*px/100}) translate(0 50)">${cekung?PION:BUNGA}</g>`;
 let g;
 if(cekung){const Z=s+8, // dinding 8 cm di belakang benda
   adegan=(kb,kd)=>`<g transform="translate(${X0} ${cy+h/2*kd*px}) scale(${kd*px/16})"><rect x="-9999" y="-9999" width="19998" height="9999" fill="#fff8ec"/><rect x="-9999" width="19998" height="9999" fill="#e0b98a"/>${[-3,-2,-1,0,1,2,3].map(i=>`<use href="#ny-l" x="${i*640}"/>`).join('')}</g>${benda(kb)}`;
  g=`<defs><g id="ny-l" transform="translate(-320 -196)">${LATAR.dapur}</g></defs>${adegan(skalaLensa(s,E,Infinity),skalaLensa(Z,E,Infinity))}<rect width="${W}" height="${H}" fill="#fff" opacity=".35"/>
  <circle cx="${X0}" cy="${cy}" r="132" fill="none" stroke="#cdeefb" stroke-width="34" opacity=".72"/><circle cx="${X0}" cy="${cy}" r="149" fill="none" stroke="#6db7d8" stroke-width="3"/><path d="M${X0-136} ${cy+40}A142 142 0 0 1 ${X0-110} ${cy-88}M${X0+128} ${cy+52}A138 138 0 0 0 ${X0+137} ${cy-10}" fill="none" stroke="#fff" stroke-width="6" opacity=".85" stroke-linecap="round"/>
  <clipPath id="ny-c"><circle cx="${X0}" cy="${cy}" r="${r}"/></clipPath><g clip-path="url(#ny-c)">${adegan(k,skalaLensa(Z,E,c.f))}</g><circle cx="${X0}" cy="${cy}" r="${r}" fill="url(#ny-cekung)" stroke="#3aa4dc" stroke-width="4"/>`}
 else{const bulat=`M${X0} ${cy-r}C${X0+r*.6} ${cy-r} ${X0+r} ${cy-r*.5} ${X0+r} ${cy+r*.08}C${X0+r} ${cy+r*.62} ${X0+r*.55} ${cy+r} ${X0} ${cy+r}C${X0-r*.55} ${cy+r} ${X0-r} ${cy+r*.62} ${X0-r} ${cy+r*.08}C${X0-r} ${cy-r*.5} ${X0-r*.6} ${cy-r} ${X0} ${cy-r}Z`;
  // taman jauh di belakang selalu terbalik di dalam tetes, karena jaraknya jauh lebih besar dari f
  g=`<defs><g id="ny-l">${LATAR.hujan}</g></defs><use href="#ny-l"/><rect width="${W}" height="${H}" fill="#fff" opacity=".3"/>${[[34,40,9],[96,78,13],[168,30,10],[52,206,14],[150,222,9],[480,36,12],[560,70,9],[608,200,13],[500,226,10],[424,14,6],[216,252,7]].map(([x,y,q])=>`<g transform="translate(${x} ${y}) scale(${q/112})"><path d="${bulat}" transform="translate(${-X0} ${-cy})" fill="url(#ny-tetes)" stroke="#6c93a3" stroke-width="5"/><path d="M-62 -34Q-50 -66 -18 -78" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/></g>`).join('')}
  <path d="${bulat}" transform="translate(3 6)" fill="#0d1930" opacity=".18"/><clipPath id="ny-c"><path d="${bulat}"/></clipPath><g clip-path="url(#ny-c)"><rect width="${W}" height="${cy}" fill="#c3ccd4"/><rect y="${cy}" width="${W}" height="${cy}" fill="#e3ecf1"/><use href="#ny-l" transform="translate(${X0} ${cy}) scale(-.42) translate(${-X0} ${-cy})"/>${benda(k)}</g>
  <path d="${bulat}" fill="url(#ny-cekung)" stroke="#4d7f93" stroke-width="2"/><path d="M${X0-84} ${cy-34}Q${X0-66} ${cy-74} ${X0-30} ${cy-88}" fill="none" stroke="#fff" stroke-width="11" opacity=".85" stroke-linecap="round"/><path d="M${X0+52} ${cy+84}Q${X0+80} ${cy+64} ${X0+90} ${cy+34}" fill="none" stroke="#fff" stroke-width="5" opacity=".6" stroke-linecap="round"/>`}
 const xt=cekung?84:100,tepi=X0-Math.min(Math.abs(k)*h*px*(cekung?.12:.02),r*.75);
 g+=teks(xt,cy+5,t(c.inf?'Yang tampak':c.real?'Bayangan nyata':'Bayangan maya'))+`<path d="M${xt+70} ${cy}H${tepi}" stroke="#111827" stroke-width="1.4"/><circle cx="${tepi}" cy="${cy}" r="2.6" fill="#111827"/>`+teks(W-xt,cy+5,t(cekung?'Dasar gelas':'Tetes air'));
 let ket=c.inf?t('Benda tampak tegak dan diperbesar. Cahaya biasnya sejajar, seolah datang dari tempat yang sangat jauh.')
  :c.real?t('Benda tampak terbalik. Bayangan nyatanya ada di antara lensa dan mata.'):t('Bayangan maya, tegak, {u}. Terlihat saat memandang lewat lensa.',{u:c.size});
 if(Math.abs(k)*h>Dm)ket+=' '+t('Hanya sebagian yang muat di lensa.');
 return[g,ket,cekung?t('Dilihat dari mulut gelas, {e} cm dari dasarnya. Di luar dasar gelas terlihat pemandangan tanpa lensa. Garis tengah dasar gelas {d} cm.',{e:fmt(E,0),d:fmt(Dm,0)})
  :t('Dilihat dari dalam rumah, {e} cm dari kaca. Taman yang jauh selalu tampak terbalik di dalam tetes air. Garis tengah tetes {d} mm.',{e:fmt(E/10,0),d:fmt(Dm,1)})]}

/* ---------- SNELLIUS ---------- */
const CAIR=n=>n>=1.3&&n<1.4,UDARA=n=>n<1.03;
const namaMedium=(n,s)=>`${mediumName(n)}, ${s} = ${fmt(n,2)}`;
// medium 1 di atas, medium 2 di bawah, sama dengan diagram
function cahayaMedium(p){
 const c=snellCalc(p),y0=136,i=c.th1,sin=a=>Math.sin(a*DEG),cos=a=>Math.cos(a*DEG),matahari=UDARA(c.n1);
 const isi=(n,y,h,bawah)=>{
  if(UDARA(n))return bawah?`<rect y="${y}" width="${W}" height="${h}" fill="url(#ny-dapur)"/>`
   :`<rect y="${y}" width="${W}" height="${h}" fill="url(#ny-cerah)"/><g fill="#fff" opacity=".9"><ellipse cx="452" cy="40" rx="34" ry="10"/><ellipse cx="440" cy="33" rx="17" ry="11"/><ellipse cx="562" cy="72" rx="27" ry="8"/></g><path d="M0 120Q90 96 190 118T400 112T640 118V${y+h}H0Z" fill="#a9d9ae"/>`;
  if(CAIR(n))return `<rect y="${y}" width="${W}" height="${h}" fill="url(#ny-air)"/><g fill="#fff" opacity=".6"><circle cx="212" cy="${y+h*.5}" r="4"/><circle cx="222" cy="${y+h*.35}" r="2.6"/><circle cx="206" cy="${y+h*.28}" r="2"/></g>
   ${bawah?`<path d="M0 ${y+h}V${y+h-12}${Array.from({length:16},(_,j)=>`q20 ${-8-j%3*4} 40 0`).join('')}V${y+h}Z" fill="#8fa9b5"/>`:''}<g transform="translate(560 ${y+h*(bawah?.46:.7)})"><path d="M-22 0Q-4 -15 16 0Q-4 13 -22 0ZM-18 0L-32 -9V9Z" fill="#ff9a3d"/><circle cx="7" cy="-2" r="2" fill="#16202c"/><path d="M-4 -7Q-8 0 -4 6" stroke="#fff" stroke-width="2" fill="none"/></g>`;
  let g=`<rect y="${y}" width="${W}" height="${h}" fill="url(#ny-balok)"/>`;
  if(n>2.3){let d='';for(let j=0;j<8;j++)d+=`M${j*80} ${y}l40 ${h}l40 ${-h}M${j*80+20} ${y+h/2}h40`;g+=`<path d="${d}" stroke="#fff" stroke-width="1.6" opacity=".6" fill="none"/>`}
  else g+=`<path d="M470 ${y+h}l${h*.8} ${-h}M500 ${y+h}l${h*.8} ${-h}" stroke="#fff" stroke-width="9" opacity=".4"/>`;
  return g};
 const sinar=(dx,dy,op,maks=400)=>{const q=Math.min(maks,(dy>0?H-y0+12:y0+12)/Math.max(Math.abs(dy),.001),(W/2+12)/Math.max(Math.abs(dx),.001)),e=`M${X0} ${y0}L${X0+dx*q} ${y0+dy*q}`;
  return `<g opacity="${op}" fill="none" stroke-linecap="round"><path d="${e}" stroke="#ffb300" stroke-width="13" opacity=".35"/><path d="${e}" stroke="#f59e0b" stroke-width="6"/><path d="${e}" stroke="#fffbe0" stroke-width="3"/></g>`};
 const ux=-sin(i),uy=-cos(i),sx=X0+ux*118,sy=y0+uy*118,busur=(a,d,r)=>a<3?'':`<path d="M${X0} ${y0+d*r}A${r} ${r} 0 0 ${0} ${X0+d*sin(a)*r} ${y0+d*cos(a)*r}" fill="none" stroke="#111827" stroke-width="1.6"/>`;
 const g=`${isi(c.n1,0,y0)}${isi(c.n2,y0,H-y0,true)}<path d="M0 ${y0}H${W}" stroke="#fff" stroke-width="3" opacity=".9"/><path d="M${X0} 10V${H-8}" stroke="#111827" stroke-width="1.2" stroke-dasharray="5 5" opacity=".7"/>
  ${sinar(ux,uy,1,118)}${sinar(-ux,uy,c.tir?1:.25)}${c.tir?'':sinar(sin(c.th2),cos(c.th2),.95)}${busur(i,-1,34)}${c.tir?'':busur(c.th2,1,40)}
  ${matahari?`<circle cx="${sx}" cy="${sy}" r="30" fill="url(#ny-nyala)"/><circle cx="${sx}" cy="${sy}" r="15" fill="#ffc83d" stroke="#f59e0b" stroke-width="2"/>`
   :`<g transform="translate(${sx} ${sy}) rotate(${-i})"><circle r="24" fill="url(#ny-nyala)"/><path d="M-9 -2H9L6 -15H-6Z" fill="url(#ny-bingkai)"/><ellipse rx="9" ry="3.5" fill="#fff6cf" stroke="#f59e0b"/></g>`}`;
 const m1=mediumName(c.n1),m2=mediumName(c.n2),sama=Math.abs(c.n1-c.n2)<.005;
 return[g+teks(92,24,namaMedium(c.n1,'n₁'))+teks(92,45,`θ₁ = ${fmt(i,0)}°`)+teks(92,c.tir?250:229,namaMedium(c.n2,'n₂'))+(c.tir?'':teks(92,250,`θ₂ = ${fmt(c.th2,1)}°`)),
  c.tir?t('Cahaya tidak bisa keluar. Semuanya dipantulkan kembali.'):i===0?t('Cahaya masuk tegak lurus, jadi arahnya tidak berubah.'):sama?t('Kedua medium sama rapat, jadi cahaya tidak membelok.'):c.n2>c.n1?t('Cahaya membelok mendekati garis normal.'):t('Cahaya membelok menjauhi garis normal.'),
  matahari?t('Contoh: cahaya matahari dari udara mengenai {b}.',{b:m2.toLowerCase()}):t('Contoh: lampu kecil di dalam {a}, cahayanya menuju {b}.',{a:m1.toLowerCase(),b:m2.toLowerCase()})]}

// Yang terlihat: buku bergaris di bawah balok setebal d, dipandang pada sudut i dari normal. Cahaya dari kertas ke mata
// menempuh lintasan yang sama, hanya arahnya dibalik, jadi garisnya bergeser sejauh d·sin(θ₁-θ₂)/cos θ₂.
export const geserGaris=(c,d)=>c.tir?null:d*Math.sin((c.th1-c.th2)*DEG)/Math.cos(c.th2*DEG);
function lihatGaris(p){
 const c=snellCalc(p),i=c.th1,si=Math.sin(i*DEG),co=Math.cos(i*DEG),d=78,D=82,x1=170,x2=470,cy=138+d/2*si,g0=geserGaris(c,d);
 const kertas=dy=>{let b='';for(let j=-60;j<=60;j++)if(j){const y=cy-j*27*co-dy;if(y>-5&&y<H+5)b+=`M40 ${y}H600`}
  return `<rect x="40" y="-9" width="560" height="${H+18}" fill="#fffdf6"/><path d="${b}" stroke="#9fc0e6" stroke-width="1.4"/><path d="M40 ${cy-dy}H600" stroke="#e0352f" stroke-width="5"/>`};
 const ya=cy-D*co-d*si,yb=cy+D*co-d*si,yc=cy+D*co,udara=UDARA(c.n2),warna=udara?'#ffffff':CAIR(c.n2)?'#7fd0ee':'#8fd6c9';
 const g=`<rect width="${W}" height="${H}" fill="url(#ny-kayu)"/>${kertas(0)}<rect x="${x1+6}" y="${ya+8}" width="${x2-x1+4}" height="${yc-ya}" fill="#0d1930" opacity=".14" filter="url(#ny-kabur)"/>
  <clipPath id="ny-c"><rect x="${x1}" y="${ya}" width="${x2-x1}" height="${yb-ya}"/></clipPath><g clip-path="url(#ny-c)">${g0===null?`<rect x="${x1}" y="${ya}" width="${x2-x1}" height="${yb-ya}" fill="url(#ny-tiang)"/>`:kertas(g0)}</g>
  <rect x="${x1}" y="${ya}" width="${x2-x1}" height="${yb-ya}" fill="${warna}" opacity="${g0===null?.1:.24}"/><rect x="${x1}" y="${yb}" width="${x2-x1}" height="${yc-yb}" fill="${warna}"/><rect x="${x1}" y="${yb}" width="${x2-x1}" height="${yc-yb}" fill="#0d1930" opacity="${udara?.06:.16}"/>
  <path d="M${x1} ${yb}H${x2}M${x1} ${ya}H${x2}V${yc}H${x1}Z" fill="none" stroke="${udara?'#7c8ca6':'#3f9fb5'}" stroke-width="1.8"/>${UDARA(c.n1)?'':`<rect width="${W}" height="${H}" fill="${CAIR(c.n1)?'#5fbbe6':'#a6dcd6'}" opacity=".26"/>`}`;
 const sama=Math.abs(c.n1-c.n2)<.005;
 return[g+teks(X0,ya>26?ya-9:18,namaMedium(c.n2,'n₂')),
  c.tir?t('Permukaannya tampak seperti cermin, karena sudut pandangnya melewati sudut kritis.'):i===0?t('Dilihat tegak lurus, garisnya tidak tampak patah.'):sama?t('Garisnya tidak tampak patah, karena kedua medium sama rapat.'):c.n2>c.n1?t('Garis tampak patah. Bagian di bawahnya tampak terangkat.'):t('Garis tampak patah. Bagian di bawahnya tampak lebih dalam.'),
  t('Buku bergaris di bawah {b}, dipandang {i}° dari garis normal.',{b:t(udara||CAIR(c.n2)?'kotak bening berisi {b}':'balok {b}',{b:mediumName(c.n2).toLowerCase()}),i:fmt(i,0)})+(c.tir?'':' '+t('Sama seperti sedotan yang tampak patah di gelas air: yang membelok cahayanya, bukan bendanya.'))]}

/* ---------- PRISMA: cahaya matahari dari jendela, meja dilihat dari atas ---------- */
function prismaMeja(p){
 const c=prismCalc(p),hb=c.beta/2*DEG,sisi=150,ht=sisi*Math.cos(hb),hw=sisi*Math.sin(hb),A={x:290,y:134-ht*.55},B={x:290-hw,y:A.y+ht},C={x:290+hw,y:B.y};
 const M={x:A.x+(B.x-A.x)*.33,y:A.y+ht*.33},d0=hb-c.th1*DEG; // titik masuk; normal sisi kiri ke dalam = hb, sinar datang dari sisi alas
 const jejak=n=>{const q=prismCalc({...p,n});if(q.tir)return null;
  const a=hb-q.r1*DEG,dx=Math.cos(a),dy=Math.sin(a),k=((C.x-A.x)*(A.y-M.y)-(C.y-A.y)*(A.x-M.x))/((C.x-A.x)*dy-(C.y-A.y)*dx);
  const x=M.x+dx*k,y=M.y+dy*k,o=q.th2*DEG-hb,j=Math.cos(o)>.05?Math.min(420,(W-34-x)/Math.cos(o)):420;
  return{x,y,ox:x+Math.cos(o)*j,oy:y+Math.sin(o)*j}};
 // rentang n(λ) sama dengan diagram
 const X=l=>1e6/(l*l),kipas=[];
 for(let i=0;i<=32;i++){const lam=690-285*i/32,j=jejak(c.n-.028+.062*(X(lam)-X(690))/(X(405)-X(690)));if(!j)break;kipas.push({...j,w:wavelengthToHex(lam)})}
 const z=kipas.at(-1),S0={x:M.x-Math.cos(d0)*700,y:M.y-Math.sin(d0)*700},segi=`M${A.x} ${A.y}L${B.x} ${B.y}L${C.x} ${C.y}Z`,berkas=`M${S0.x} ${S0.y}L${M.x} ${M.y}`;
 let dalam=''; // terpantul total: cahaya berbelok ke sisi alas
 if(c.tir){const a=hb-c.r1*DEG,dx=Math.cos(a),dy=Math.sin(a),k=((C.x-A.x)*(A.y-M.y)-(C.y-A.y)*(A.x-M.x))/((C.x-A.x)*dy-(C.y-A.y)*dx),x=M.x+dx*k,y=M.y+dy*k;
  const q=2*(dx*Math.cos(hb)-dy*Math.sin(hb)),ex=dx-q*Math.cos(hb),ey=dy+q*Math.sin(hb),m=ey>.01?(B.y-y)/ey:0,sk=c.n*ex;
  dalam=`M${M.x} ${M.y}L${x} ${y}L${x+ex*m} ${y+ey*m}`+(Math.abs(sk)<1?`l${sk*90} ${Math.sqrt(1-sk*sk)*90}`:'')}
 const yj=S0.y+(26-S0.x)*Math.tan(d0),celah=clamp(yj,24,H-24); // tempat cahaya masuk di jendela
 const g=`<rect width="${W}" height="${H}" fill="#b98a5c"/><path d="M0 54H640M0 108H640M0 162H640M0 216H640" stroke="#9a6f45" stroke-width="1.2"/><rect x="52" y="10" width="${W-112}" height="${H-20}" fill="#0d1930" opacity=".16" transform="translate(4 5)"/><rect x="52" y="10" width="${W-112}" height="${H-20}" fill="#aebdd1"/>
  <rect width="26" height="${H}" fill="#e8eef5"/><rect x="5" y="${celah-34}" width="14" height="68" rx="2" fill="#fff6cf" stroke="#fff" stroke-width="3"/><rect x="26" width="4" height="${H}" fill="#7d8ea8"/>
  <rect x="${W-34}" width="34" height="${H}" fill="#f4f7fb"/><rect x="${W-34}" width="4" height="${H}" fill="#fff"/><path d="${segi}" transform="translate(5 7)" fill="#0d1930" opacity=".25" filter="url(#ny-kabur)"/>
  <path d="${berkas}" stroke="#fff3c4" stroke-width="15" opacity=".5"/><path d="${berkas}" stroke="#fffdf2" stroke-width="6"/><path d="${segi}" fill="url(#ny-kaca)" fill-opacity=".7" stroke="#5aa9cf" stroke-width="2" stroke-linejoin="round"/>
  ${kipas.map(f=>`<path d="M${M.x} ${M.y}L${f.x} ${f.y}L${f.ox} ${f.oy}L${z.ox} ${z.oy}L${z.x} ${z.y}Z" fill="${f.w}" stroke="${f.w}" stroke-width=".8"/>`).join('')}${dalam&&`<path d="${dalam}" fill="none" stroke="#fffdf2" stroke-width="5" stroke-linejoin="round" opacity=".9"/>`}
  <path d="M${A.x+(C.x-A.x)*.12-9} ${A.y+ht*.2}L${A.x+(C.x-A.x)*.42-14} ${A.y+ht*.55}" stroke="#fff" stroke-width="4" opacity=".55" stroke-linecap="round"/>`;
 return[g+teks(A.x,B.y+22,`β = ${c.beta}°`)+teks(W-74,26,t('Dinding'))+teks(74,26,t('Jendela'))+(c.tir?'':teks(420,26,`δ = ${fmt(c.dev,1)}°`)),
  kipas.length===33?t('Cahaya putih terurai menjadi pelangi. Ungu membelok paling jauh.'):kipas.length?t('Sebagian warna terpantul total di dalam prisma.'):t('Cahaya terpantul total di dalam prisma. Tidak ada pelangi di dinding.'),
  t('Contoh: cahaya matahari dari jendela mengenai prisma kaca. Meja dilihat dari atas. Sebaran warna dilebihkan agar terlihat.')]}

/* ---------- ALAT OPTIK: apa yang dilihat mata ---------- */
const KS=600; // piksel per radian, sama untuk gambar kiri dan lingkaran, jadi perbandingannya = perbesaran anguler
const lingkaran=(isi,latar)=>`<clipPath id="ny-l"><circle cx="470" cy="112" r="94"/></clipPath><circle cx="473" cy="117" r="100" fill="#0d1930" opacity=".28" filter="url(#ny-kabur)"/><g clip-path="url(#ny-l)"><rect x="370" y="12" width="200" height="200" fill="${latar}"/>${isi}<path d="M392 92Q400 44 452 30" fill="none" stroke="#fff" stroke-width="7" opacity=".4" stroke-linecap="round"/></g>`;
const cincin=w=>`<circle cx="470" cy="112" r="97" fill="none" stroke="${w}" stroke-width="8"/>`;
const sudut=(g,x,y,px,balik,kabur)=>`<g${kabur?' filter="url(#ny-kabur)"':''}><g transform="translate(${x} ${y}) scale(${(balik?-1:1)*px/100})">${g}</g></g>`;
const garis=(x0,x1,jarak)=>{let d='';for(let y=112%jarak;y<H;y+=jarak)d+=`M${x0} ${y}H${x1}`;return`<path d="${d}" stroke="#a9c4e4"/>`};

function lihatLup(p){
 const c=lupCalc(p),h=+(p.h??1)*KS,kabur=c.state==='nyata'||c.state==='dekat';
 const g=`<rect width="${W}" height="${H}" fill="#fdf9ee"/>${garis(0,W,.8*KS/c.Sn)}<path d="M36 0V${H}" stroke="#f0a7a0" stroke-width="1.4"/>${sudut(KEPIK,170,112,h/c.Sn)}
  <path d="M543 189L603 251" stroke="#0d1930" stroke-width="18" opacity=".18" stroke-linecap="round"/><path d="M540 184L602 248" stroke="#26344f" stroke-width="16" stroke-linecap="round"/><path d="M538 180L598 242" stroke="#6f83a5" stroke-width="3" stroke-linecap="round"/>
  ${lingkaran(garis(370,570,.8*KS/c.s)+sudut(KEPIK,470,112,h/c.s,false,kabur),'#fffdf6')}${cincin('url(#ny-sekat)')}`;
 return[g+teks(170,236,t('Tanpa lup'))+teks(440,240,c.Ma?t('Dengan lup, {m}×',{m:fmt(c.Ma,1)}):t('Dengan lup')),t(LUP_STATE[c.state])+'.',t('Kiri: serangga dilihat pada titik dekat {a} cm. Kanan: mata menempel di lup.',{a:fmt(c.Sn,0)})]}

function lihatMikroskop(p){
 const c=microCalc(p),px=c.h/c.Sn*KS;
 const g=`${LATAR.meja}<g transform="translate(96 206) scale(1.55)">${MIKROSKOP}</g><rect x="196" y="98" width="112" height="34" rx="2" fill="#e8f8ff" stroke="#8fc3da"/><circle cx="252" cy="115" r="13" fill="#cfeefa"/>${sudut(KUTU_AIR,252,115,px)}
  ${lingkaran(c.ok?sudut(KUTU_AIR,470,112,px*c.M,true):'','#eefbe9')}${cincin('#1c2740')}`;
 return[g+teks(252,158,t('Tanpa mikroskop'))+teks(470,240,c.ok?t('Lewat okuler, {m}×',{m:fmt(c.M,0)}):t('Lewat okuler')),
  c.ok?t('Kutu air tampak jauh lebih besar dan terbalik.'):t('Benda harus di luar fokus objektif. Bayangan tidak terbentuk.'),t('Kiri: kutu air pada kaca preparat dilihat dari jarak {a} cm.',{a:fmt(c.Sn,0)})]}

const BINTANG=[[40,30],[120,18],[300,40],[210,70],[60,88],[330,110],[270,16],[600,40],[585,130],[350,24]];
function lihatTeropong(p){
 const c=teleCalc(p),malam=c.jenis==='bintang',B=malam?BULAN:MERCUSUAR,px=Math.tan(c.al*DEG)*KS;
 const g=`<rect width="${W}" height="200" fill="url(#ny-${malam?'malam':'cerah'})"/>${malam?`<g fill="#fff">${BINTANG.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1:1.7}"/>`).join('')}</g>`:'<path d="M0 148H640V200H0Z" fill="#7cc3e6"/><path d="M0 156H640M0 170H640" stroke="#c6e8f7" stroke-width="1.5" stroke-dasharray="26 18"/>'}
  <rect y="200" width="${W}" height="70" fill="url(#ny-${malam?'trotoar':'rumput'})"/><g transform="translate(96 218) scale(1.35)">${TEROPONG}</g>${sudut(B,252,malam?76:150-px/2,px)}
  ${lingkaran(c.ok?sudut(B,470,112,px*c.M,!c.tegak):'',malam?'#101a38':'#bfe6fa')}${cincin('#1c2740')}`;
 return[g+teks(252,236,t('Tanpa teropong'))+teks(470,240,c.ok?t('Lewat teropong, {m}×',{m:fmt(c.M,1)}):t('Lewat teropong')),
  c.ok?`${t(TELE_JENIS[c.jenis])}: ${t(c.tegak?'benda tampak lebih besar dan tegak.':'benda tampak lebih besar dan terbalik.')}`:t('Teropong ini tidak bisa dibuat dengan fokus tersebut.'),t('Kiri dan kanan memakai skala sudut pandang yang sama.')]}

// label bertumpuk: geser ke bawah agar berjarak minimal g, urutan tetap
const susun=(ys,g)=>{const r=[];ys.forEach((y,i)=>r.push(i?Math.max(y,r[i-1]+g):y));return r};
const tegak=(x,a,b)=>`<path d="M${x} ${a}V${b}M${x-5} ${a}H${x+5}M${x-5} ${b}H${x+5}" stroke="#111827" stroke-width="1.6"/>`;
const sub=(a,b)=>`${a}<tspan baseline-shift="sub" font-size="11">${b}</tspan>`;

/* ---------- MIKROSKOP: dari samping, tegak; tabung dibuka agar bayangan objektif terlihat ---------- */
function mikroskopSamping(p){
 const c=microCalc(p),d=c.ok?c.d:16,k=Math.min(20,166/(d+c.sob)),XC=250,y1=52,y2=y1+d*k,ys=y2+c.sob*k,yi=c.ok?y2-c.spob*k:null;
 const hi=c.ok?Math.abs(c.h1):c.h,kh=56/Math.max(hi,c.h),ob=Math.min(14,d*k*.3); // kh: skala ukuran benda, terpisah dari skala jarak k
 const kutu=(y,u,balik,op)=>`<g opacity="${op}" transform="translate(${XC} ${y}) rotate(${balik?-90:90}) scale(${u/100})">${KUTU_AIR}</g>`;
 let z=`<rect width="${W}" height="${H}" fill="#e9eef5"/><rect y="244" width="${W}" height="26" fill="url(#ny-kayu)"/><path d="M${XC-70} 244V234Q${XC-70} 226 ${XC-60} 226H${XC+72}Q${XC+82} 226 ${XC+82} 236V244Z" fill="#2f3d5a"/>
  <path d="M${XC+64} 228V${y1+22}Q${XC+64} ${y1+8} ${XC+34} ${y1+8}" fill="none" stroke="#2f3d5a" stroke-width="16" stroke-linecap="round"/><path d="M${XC-12} ${ys+6}H${XC+12}L${XC+6} 222H${XC-6}Z" fill="#fff3c4" opacity=".8"/><circle cx="${XC}" cy="222" r="6" fill="#ffd54a" stroke="#c9a227"/>
  <rect x="${XC-62}" y="${ys}" width="132" height="6" fill="#2f3d5a"/><rect x="${XC-40}" y="${ys-3}" width="80" height="3" fill="#d9f2ff" stroke="#8fc3da" stroke-width=".6"/>${kutu(ys-3-.3*c.h*kh,c.h*kh,false,1)}
  <rect x="${XC-30}" y="${y1}" width="60" height="${y2-ob-y1}" fill="#26344f"/><rect x="${XC-25}" y="${y1+2}" width="50" height="${Math.max(0,y2-ob-y1-4)}" fill="#dfe8f2"/><path d="M${XC-30} ${y2-ob}H${XC+30}L${XC+12} ${y2}H${XC-12}Z" fill="#26344f"/>
  <ellipse cx="${XC}" cy="${y2}" rx="11" ry="${clamp(1.5+2/c.fob,2,5)}" fill="url(#ny-kaca)" stroke="#5aa9cf"/><rect x="${XC-26}" y="${y1-12}" width="52" height="12" rx="3" fill="#26344f"/><ellipse cx="${XC}" cy="${y1}" rx="22" ry="${clamp(1+8/c.fok,2,5)}" fill="url(#ny-kaca)" stroke="#5aa9cf"/>
  ${c.ok?kutu(yi,hi*kh,true,.5):''}<path d="M${XC-15} ${y1-26}Q${XC} ${y1-37} ${XC+15} ${y1-26}Q${XC} ${y1-17} ${XC-15} ${y1-26}Z" fill="#fff" stroke="#8a5a3c" stroke-width="1.5"/><circle cx="${XC}" cy="${y1-24}" r="4.5" fill="#2a1a10"/>`;
 const nama=[[y1,'Okuler'],...(c.ok?[[yi,'Bayangan objektif']]:[]),[y2,'Objektif'],[ys,'Preparat']],ly=susun(nama.map(a=>a[0]),20);
 z+=teks(XC-70,y1-21,t('Mata'))+nama.map(([y,s],i)=>`<path d="M${XC-74} ${ly[i]}L${XC-34} ${y}" stroke="#111827" stroke-width="1.2"/>`+teks(XC-140,ly[i]+5,t(s))).join('');
 const ukr=c.ok?[[y1,yi,sub('s','ok'),c.sok],[yi,y2,sub('s′','ob'),c.spob],[y2,ys,sub('s','ob'),c.sob]]:[[y2,ys,sub('s','ob'),c.sob]],uy=susun(ukr.map(([a,b])=>(a+b)/2),20);
 z+=ukr.map(([a,b,s,v],i)=>tegak(XC+110,a,b)+`<path d="M${XC+116} ${(a+b)/2}L${XC+138} ${uy[i]}" stroke="#111827" stroke-width="1"/>`+teks(XC+196,uy[i]+5,`${s} = ${fmt(v,1)} cm`)).join('');
 return[z,c.ok?t(c.Mob<1?'Objektif membentuk bayangan nyata, terbalik, dan diperkecil {a}× di dalam tabung. Okuler memperbesarnya seperti lup.':'Objektif membentuk bayangan nyata, terbalik, dan diperbesar {a}× di dalam tabung. Okuler memperbesarnya lagi seperti lup.',{a:fmt(c.Mob,1)}):t('Benda harus di luar fokus objektif. Bayangan tidak terbentuk.'),
  t('Contoh: mengamati kutu air di kaca preparat. Tabung digambar terbuka agar bayangan di dalamnya terlihat. Ukuran benda dan jaraknya memakai skala berbeda.')]}

/* ---------- TEROPONG: dari samping, tabung tembus pandang; benda sangat jauh tidak sesuai skala ---------- */
const WAJAH=`<path d="M44 -120Q14 -106 16 -50Q16 -30 4 -12Q-2 -4 8 0Q14 16 10 30Q16 52 50 66L120 80V-120Z" fill="#f2c7a5"/><path d="M44 -120Q10 -104 18 -66Q40 -84 120 -84V-120Z" fill="#3b2a20"/><path d="M14 -24Q26 -32 40 -26" fill="none" stroke="#3b2a20" stroke-width="4" stroke-linecap="round"/><path d="M14 -10Q24 -18 34 -10Q24 -4 14 -10Z" fill="#fff" stroke="#8a5a3c"/><circle cx="19" cy="-10" r="3.6" fill="#2a1a10"/>`;
function teropongSamping(p){
 const c=teleCalc(p),malam=c.jenis==='bintang',Y=118,d=c.ok?c.d:c.fob,k=Math.min(5,380/d),xk=124,xb=xk+d*k,R=clamp(8+c.fob/6,12,24),xm=(xk+xb)/2;
 let z=malam?`<rect width="${W}" height="${H}" fill="url(#ny-malam)"/><g fill="#fff">${BINTANG.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1:1.7}"/>`).join('')}</g><g transform="translate(592 ${Y}) scale(.34)">${BULAN}</g><rect y="236" width="${W}" height="34" fill="url(#ny-trotoar)"/>`
  :`<rect width="${W}" height="${H}" fill="url(#ny-cerah)"/><rect y="150" width="${W}" height="86" fill="#7cc3e6"/><path d="M0 164H640M0 186H640M0 212H640" stroke="#c6e8f7" stroke-width="1.5" stroke-dasharray="26 18"/><g transform="translate(598 131) scale(.38)">${MERCUSUAR}</g><rect y="236" width="${W}" height="34" fill="url(#ny-rumput)"/>`;
 z+=`<path d="M${xb+R} ${Y}H570" stroke="${malam?'#fff':'#26344f'}" stroke-width="1.4" stroke-dasharray="6 6" opacity=".7"/><path d="M${xm} ${Y+10}L${xm-46} 240M${xm} ${Y+10}L${xm+46} 240M${xm} ${Y+10}V240" stroke="#3a4456" stroke-width="4" stroke-linecap="round"/>
  <path d="M${xk} ${Y-9}L${xb} ${Y-R}V${Y+R}L${xk} ${Y+9}Z" fill="#dfe8f2" fill-opacity=".55" stroke="#26344f" stroke-width="3" stroke-linejoin="round"/><rect x="${xk-12}" y="${Y-10}" width="12" height="20" rx="2" fill="#26344f"/>
  <ellipse cx="${xb}" cy="${Y}" rx="${clamp(1+60/c.fob,2,4)}" ry="${R}" fill="url(#ny-kaca)" stroke="#5aa9cf" stroke-width="1.5"/>
  ${c.gal?`<path d="M${xk-4} ${Y-8}H${xk+4}Q${xk} ${Y} ${xk+4} ${Y+8}H${xk-4}Q${xk} ${Y} ${xk-4} ${Y-8}Z" fill="url(#ny-kaca)" stroke="#5aa9cf"/>`:`<ellipse cx="${xk}" cy="${Y}" rx="3" ry="8" fill="url(#ny-kaca)" stroke="#5aa9cf"/>`}
  <g transform="translate(${xk-16} ${Y+8}) scale(-.75 .75)">${WAJAH}</g>`;
 let xp=0;if(c.ok&&c.jenis==='bumi'){xp=xb-(c.fob+2*c.fp)*k;const r=9+(R-9)*(xp-xk)/(xb-xk);z+=`<ellipse cx="${xp}" cy="${Y}" rx="3" ry="${r-1}" fill="url(#ny-kaca)" stroke="#5aa9cf"/>`+teks(Math.max(xp,xk+130),Y+r+22,t('Lensa pembalik'))}
 if(c.ok&&!c.gal){const xf=xb-c.fob*k;z+=`<circle cx="${xf}" cy="${Y}" r="3" fill="#111827"/>`+teks(xf,Y-12,sub('F','ob'))}
 z+=teks(xk+6,Y+34,t('Okuler'))+teks(xb,Y-R-12,t('Objektif'))+teks(Math.min((xb+R+570)/2,536),Y+24,t('sangat jauh'))+(c.ok?ukur(226,xk,xb,xm,`d = ${fmt(c.d,1)} cm`):'');
 return[z,c.ok?t(TELE_JENIS[c.jenis])+'. '+t('Panjang teropong {d} cm.',{d:fmt(c.d,1)}):t('Teropong ini tidak bisa dibuat dengan fokus tersebut.'),
  t(malam?'Contoh: mengamati bulan dengan teropong.':'Contoh: mengamati mercusuar di seberang laut dengan teropong.')+' '+t('Tabung digambar tembus pandang agar lensanya terlihat. Benda yang diamati sangat jauh, jaraknya tidak sesuai skala.')]}

/* ---------- KAMERA OBSCURA ---------- */
export function tataObscura(c){const hp=Math.abs(c.hp),lb=hp*.3,kr=c.h*.18,k=Math.min(556/(c.s+c.sp+kr+lb),136/c.h,124/(hp*1.35));return{k,tk:Math.max(hp*k*1.35,56)}}
// Yang terlihat: layar kertas tipis dilihat dari belakang kotak, ukurannya sama dengan di gambar samping
function lihatLayar(p){
 const c=obscuraCalc(p),hp=Math.abs(c.hp),{k,tk}=tataObscura(c),L=tk/k,kk=200/L,cy=126,u=hp*kk,j=kk>=8?1:kk>=2?5:10;
 let r='';for(let x=0;x<=L+1e-9;x+=j)r+=`M${X0-100+x*kk} ${cy+100}v-8`;
 const g=`<rect width="${W}" height="${H}" fill="#151b28"/><rect x="${X0-118}" y="${cy-118}" width="236" height="236" rx="4" fill="#5b3f27" stroke="#2c1e12" stroke-width="3"/><clipPath id="ny-c"><rect x="${X0-100}" y="${cy-100}" width="200" height="200"/></clipPath>
  <rect x="${X0-100}" y="${cy-100}" width="200" height="200" fill="#4a4740"/><filter id="ny-buram" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${c.B/10*kk/4}"/></filter>
  <g clip-path="url(#ny-c)"><g filter="url(#ny-buram)" opacity="${clamp(.35+.3*c.D,.4,1)}"><g transform="translate(${X0} ${cy-u/2}) scale(${-u/100} ${-u/100})">${LILIN}</g></g></g><path d="${r}" stroke="#e9e2cf" stroke-width="1.4"/>`;
 return[g,t('Bayangan nyata dan terbalik, tinggi {h} cm. {k}.',{h:fmt(hp,1),k:t(OBS_KET[c.ket])}),
  t('Layar kertas tipis dilihat dari belakang kotak, dalam ruang gelap. Garis skala berjarak {j} cm.',{j})+' '+t('Lubang besar membuat bayangan terang tetapi buram. Lubang terlalu kecil juga buram karena difraksi.')]}
function kotakObscura(p){
 const c=obscuraCalc(p),hp=Math.abs(c.hp),lb=hp*.3,kr=c.h*.18,{k,tk}=tataObscura(c),cy=108,G=204;
 const xo=(W-(c.s+c.sp+kr+lb)*k)/2+kr*k,x0=xo+c.s*k,x1=x0+c.sp*k,yb=cy+c.h/2*k,sl=Math.max(lb*k,10);
 const g=`${LATAR.meja}<rect x="${xo-16}" y="${yb}" width="32" height="${G-yb}" fill="url(#ny-kayu)"/><rect x="${xo-19}" y="${yb}" width="38" height="3.5" fill="#f0cb9c"/><g transform="translate(${xo} ${yb}) scale(${c.h*k/100})">${LILIN}</g>
  <path d="M${x0+6} ${cy+tk/2}V${G}M${x1-4} ${cy+tk/2}V${G}" stroke="#26344f" stroke-width="5"/><rect x="${x0}" y="${cy-tk/2}" width="${x1-x0}" height="${tk}" fill="#1a2338"/><path d="M${x1} ${cy-tk/2-2}H${x0}V${cy+tk/2+2}H${x1}" fill="none" stroke="#b27c48" stroke-width="5"/><circle cx="${x0}" cy="${cy}" r="${Math.max(2.2,c.D/20*k)}" fill="#fff3c4"/>
  <rect x="${x1-sl}" y="${cy-tk/2}" width="${sl*2}" height="${tk}" rx="1.5" fill="#39465f" stroke="#e3e9f1" stroke-width="2"/><filter id="ny-buram" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${c.B/10*k/4}"/></filter>
  <g filter="url(#ny-buram)" opacity="${clamp(.35+.3*c.D,.4,1)}"><g transform="translate(${x1} ${cy-hp*k/2}) scale(${hp*k/100} ${-hp*k/100})">${LILIN}</g></g>`;
 const j=Math.max(0,116-(x1-xo)/2)/2;
 return[g+teks(clamp(xo,38,W-38),Math.max(16,cy-c.h/2*k-8),t('Lilin'))+teks(clamp(x1,62,W-60),Math.max(16,cy-tk/2-10),t('Layar'))+ukur(226,xo,x0,(xo+x0)/2-j,`s = ${fmt(c.s,0)} cm`)+ukur(226,x0,x1,(x0+x1)/2+j,`s′ = ${fmt(c.sp,0)} cm`),
  t('Bayangan nyata dan terbalik, tinggi {h} cm. {k}.',{h:fmt(hp,1),k:t(OBS_KET[c.ket])}),t('Dinding samping kotak dibuka agar bagian dalamnya terlihat. Layar digambar menghadap kita.')]}

// tiap adegan mengembalikan [gambar, keterangan, catatan]
// Dari samping: kepik di batang tanaman, lup, dan mata yang menempel di lup. Skala jarak k, skala tinggi B per cm.
// Bayangan maya lebih dari 60 cm tidak digambar; s > f: bayangan nyata di belakang mata, juga tidak digambar.
export function tataLup(c){
 const sp=!c.real&&!c.inf?-c.sPrime:0,tampak=sp>0&&sp<=60,M=tampak?Math.abs(c.M):1,B=Math.min(90,150/M),kiri=.3*M*B+12,kanan=150;
 const k=Math.min(100,(W-kiri-kanan)/Math.max(c.s,tampak?sp:0)),x0=W-kanan;
 return{k,B,x0,xo:x0-c.s*k,xb:tampak?x0-sp*k:null,tb:M*B,tampak}}
const KEPIK_SAMPING=`<path d="M-16 -6Q40 -8 40 -50Q40 -92 -16 -94Z" fill="#e0352f" stroke="#1b1512" stroke-width="3"/><g fill="#1b1512"><circle cx="16" cy="-70" r="6"/><circle cx="24" cy="-42" r="6"/><circle cx="10" cy="-22" r="5"/><ellipse cx="-6" cy="-100" rx="13" ry="10"/></g><path d="M-16 -20L-27 -14M-16 -50L-27 -46M-16 -78L-27 -74M-10 -108L-2 -122M-2 -104L10 -114" stroke="#1b1512" stroke-width="3.5" stroke-linecap="round"/><path d="M8 -80Q22 -76 26 -62" fill="none" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/>`;
function lupSamping(p){
 const c=lupCalc(p),Y=170,a=54,{k,B,x0,xo,xb,tb,tampak}=tataLup(c),w=clamp(3+30/c.f,5,16);
 const taruh=(x,m,isi)=>`<g transform="translate(${x} ${Y}) scale(${m/100})">${isi}</g>`;
 let z=`<rect width="${W}" height="${H}" fill="#dcefd2"/><g filter="url(#ny-kabur)" opacity=".7">${[[60,60,50,'#b6dba4'],[230,30,40,'#f3e7a6'],[400,90,60,'#a9d39a'],[560,40,46,'#c9e7b8'],[140,230,54,'#9fcf8f'],[480,240,50,'#b8dcaa']].map(([x,y,r,f])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('')}</g>
  <path d="M${xo-.27*B} ${H}V0" stroke="#4f9a3c" stroke-width="7"/><path d="M${xo-.27*B} ${Y+50}q-40 -6 -52 -34q34 -4 52 22Z" fill="#5fae47"/>`;
 if(tampak)z+=`<g opacity=".45">${taruh(xb,tb,KEPIK_SAMPING)}</g>`;
 z+=taruh(xo,B,KEPIK_SAMPING)+`<path d="M${x0+4} ${Y+a-2}L${x0+40} ${H+4}" stroke="#26344f" stroke-width="13" stroke-linecap="round"/><rect x="${x0-w/2-3}" y="${Y-a-3}" width="${w+6}" height="${2*a+6}" rx="4" fill="#26344f"/>
  <path d="M${x0} ${Y-a}Q${x0+w} ${Y} ${x0} ${Y+a}Q${x0-w} ${Y} ${x0} ${Y-a}Z" fill="url(#ny-kaca)" stroke="#5aa9cf" stroke-width="1.5"/>
  <g transform="translate(${x0+22} ${Y}) scale(.85)">${WAJAH}</g>`;
 const yo=Y-1.25*B-8,ym=Y-1.25*tb-8;
 z+=teks(clamp(xo,30,W-30),Math.max(17,yo),t('Benda'))+teks(x0,Y-a-12,t('Lup'));
 if(tampak)z+=teks(clamp(Math.min(xb,x0-94),64,W-64),Math.max(17,Math.abs(xb-xo)<100&&Math.abs(ym-yo)<20?Math.min(ym,yo)-20:ym),t('Bayangan maya'));
 const ls=`s = ${fmt(c.s,1)} cm`,y1=tampak?218:226;
 z+=tampak?ukur(218,xo,x0,Math.min((xo+x0)/2,x0-60),ls)+ukur(244,xb,x0,(xb+x0)/2,`s′ = ${fmt(c.sPrime,1).replace('-','−')} cm`):ukur(226,xo,x0,(xo+x0)/2,ls);
 const xf=x0-c.f*k;if(xf>8)z+=`<circle cx="${xf}" cy="${y1}" r="3.4" fill="#111827"/>${teks(xf+(Math.abs(xf-xo)<16?16:0),y1-6,'F')}`;
 let ket=t(LUP_STATE[c.state])+'. ';
 ket+=c.real?t('Bayangannya nyata dan jatuh di belakang mata, jadi yang terlihat kabur.'):c.inf?t('Bayangan maya sangat jauh, jadi mata melihatnya tanpa berakomodasi.')
  :t('Bayangan maya {x} cm dari lup. Titik dekat mata {a} cm.',{x:fmt(-c.sPrime,1),a:fmt(c.Sn,0)});
 if(!c.real&&!c.inf&&!tampak)ket+=' '+t('Bayangannya di luar gambar.');
 return[z,ket,t('Contoh: mengamati kepik di batang tanaman dengan lup. Mata dekat lup.')+(tampak?' '+t('Di tempat bayangan tidak ada benda. Warna pucat hanya penanda.'):'')+' '+t('Skala tinggi dan skala jarak berbeda.')]}

const ADEGAN={
 DATAR:p=>[cerminDatar(p),ketDatar(p),t('Bayangan maya hanya terlihat saat memandang ke cermin. Di balik cermin tidak ada benda. Warna pucat hanya penanda.')],
 CEKUNG:p=>cerminLengkung(p,true),CEMBUNG:p=>cerminLengkung(p,false),
 LENSA_CEMBUNG:p=>lensaSamping(p,false),LENSA_CEKUNG:p=>lensaSamping(p,true),
 SNELLIUS:cahayaMedium,PRISMA:prismaMeja,LUP:lupSamping,MIKROSKOP:mikroskopSamping,TEROPONG:teropongSamping,OBSCURA:kotakObscura};
const SIAP=['DATAR','CEKUNG','CEMBUNG','SNELLIUS','PRISMA','LENSA_CEMBUNG','LENSA_CEKUNG','LUP','MIKROSKOP','TEROPONG','OBSCURA']; // adegan lain masih diperbaiki; tambahkan kuncinya di sini bila sudah pas
const ada=()=>S.appMode!=='guided'&&SIAP.includes(S.exp);

// tab "Yang terlihat": pemandangan dari mata pengamat
const LIHAT={DATAR:p=>[lihatDatar(p),ketDatar(p),t('Dilihat dari jarak {s} m. Saat mundur, bayangan tampak lebih kecil karena lebih jauh, tetapi tingginya tetap {h} m dan bagian tubuh yang terlihat tidak berubah. Gambar diperbesar mengikuti cermin.',{s:fmt(p.s,1),h:fmt(p.h,1)})],
 CEKUNG:p=>lihatLengkung(p,true),CEMBUNG:p=>lihatLengkung(p,false),
 SNELLIUS:lihatGaris,LENSA_CEMBUNG:p=>lihatLensa(p,false),LENSA_CEKUNG:p=>lihatLensa(p,true),LUP:lihatLup,MIKROSKOP:lihatMikroskop,TEROPONG:lihatTeropong,OBSCURA:lihatLayar};

let kunci='',mata=false;
export function updateNyata(){ // dipanggil tiap frame dari updateHUD, menggambar hanya saat nilai berubah
 const p=P(),k=ada()&&S.exp+mata+JSON.stringify(p);
 if(k===kunci)return;
 kunci=k;$('btnNyata').hidden=!k;
 if(!k)return tutupNyata();
 const lihat=mata&&LIHAT[S.exp],[gambar,ket,catatan]=(lihat||ADEGAN[S.exp])(p);
 $('nyTabs').hidden=!LIHAT[S.exp];$('nyTabS').setAttribute('aria-selected',!lihat);$('nyTabM').setAttribute('aria-selected',!!lihat);
 $('nyScene').innerHTML=DEFS+gambar;$('nyKet').textContent=ket;$('nyCat').textContent=catatan}
export function tutupNyata(){$('nyata').classList.remove('show','big');$('btnNyata').classList.remove('on')}
export function toggleNyata(){
 const buka=!$('nyata').classList.contains('show');tutupNyata();
 if(buka){$('nyata').classList.add('show');$('btnNyata').classList.add('on')}
 sfx.click()}
export function sisiNyata(m){mata=m;updateNyata();sfx.click()}
export function besarNyata(){$('nyata').classList.toggle('big');sfx.click()}
