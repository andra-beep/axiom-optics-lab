/* ============================================================
   AXIOM | analisis.js: panel mengambang "Hasil Pengukuran" + tab "Analisis".
   Analisis dibuat dari data yang dicatat (S.rows), bukan dari posisi slider, dan hanya di mode bebas:
   di E-LKPD kesimpulan harus ditulis siswa sendiri.
   Semua angka dihitung di sini; teksnya sudah disiapkan per kondisi, tanpa AI.
   ============================================================ */
import {$,fmt,clamp,store,sfx} from './core.js';
import {S} from './state.js';
import {t} from './i18n.js';
import {SPEK} from './analisis_data.js';

/* ---------- MESIN ANALISIS ---------- */
const nilai=(R,v)=>[...new Set(R.map(v).filter(x=>x!==undefined))];
const deret=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' '+t('dan')+' '+a.at(-1);

// Perbandingan yang adil: hanya variabel x yang berbeda, variabel lain sama. Minimal 3 nilai; bila ada beberapa kelompok, pakai yang terbaru.
function banding(B,q,x){
 const g={};
 for(const r of B)if(x.v(r)!==undefined)(g[[q.tetap?.(r),...q.ubah.filter(o=>o!==x).map(o=>o.v(r))].join('|')]??=[]).push(r);
 const isi=Object.values(g);
 return{x,G:isi.filter(G=>nilai(G,x.v).length>=3).sort((a,b)=>a.at(-1).n-b.at(-1).n).at(-1),terakhir:isi.find(G=>G.includes(B.at(-1)))}}

// Nilai hasil untuk tiap nilai x (rata-rata bila berulang) dan arahnya: 1 naik, -1 turun, 0 tetap, 2 naik dan turun
function pola(G,x,o){
 const X=nilai(G,x.v).sort((a,b)=>a-b),Y=X.map(a=>{const g=G.filter(r=>x.v(r)===a);return g.reduce((q,r)=>q+o.v(r),0)/g.length});
 const tol=1e-3*Math.max(...Y.map(Math.abs)),naik=Y.some((y,i)=>i&&y-Y[i-1]>tol),turun=Y.some((y,i)=>i&&Y[i-1]-y>tol);
 return{X,Y,arah:naik&&turun?2:naik?1:turun?-1:0}}
function kalimat(p,x,o){
 const n=t(o.n),{X,Y,arah}=p;
 if(arah===2){const i=Y.indexOf(Math.min(...Y)),j=Y.indexOf(Math.max(...Y));
  return t('{o} paling kecil {c} pada {k} = {a} dan paling besar {d} pada {k} = {b}',{o:n,k:x.n,c:o.f(Y[i]),a:x.f(X[i]),d:o.f(Y[j]),b:x.f(X[j])})}
 return arah?t(arah>0?'{o} naik dari {c} ke {d}':'{o} turun dari {c} ke {d}',{o:n,c:o.f(Y[0]),d:o.f(Y.at(-1))}):t('{o} tetap {c}',{o:n,c:o.f(Y[0])})}

// rows → [[judul,isi],...]
export function analisis(e,rows){
 const q=SPEK[e],A=rows.filter(r=>!r.mys);if(!A.length)return[]; // data E-LKPD misterius tidak ikut
 const z=A.at(-1),B=q.pakai?A.filter(q.pakai):A,out=q.keadaan(z),nz=A.some(r=>r.nz);
 const C=B.length?q.ubah.map(x=>banding(B,q,x)):[],adil=C.filter(c=>c.G);
 const diubah=q.ubah.filter(x=>nilai(A,x.v).length>1),netral=Object.entries(q.netral||{}).filter(([k])=>nilai(A,r=>r[k]).length>1).map(([,v])=>t(v));
 const tambah=(judul,isi)=>{isi=[...new Set(isi.filter(Boolean))].join(' ');if(isi)out.push([judul,isi])};
 if(!adil.length){
  tambah('Faktor yang memengaruhi',[diubah.length>1&&t('Kamu mengubah {v}, jadi pengaruh masing-masing belum bisa dipisahkan. Ubah satu variabel saja.',{v:deret(diubah.map(x=>x.n))}),...netral]);
  let k=q.ubah.find(x=>x.v(z)!==undefined),n=1; // lanjutkan variabel yang datanya paling banyak
  for(const c of C){const m=c.terakhir?nilai(c.terakhir,c.x.v).length:0;if(m>n){n=m;k=c.x}}
  tambah('Langkah berikutnya',[q.lanjut?.(A,z),t('Catat {n} data lagi dengan {k} berbeda dan variabel lain tetap untuk melihat hubungan antarvariabel.',{n:3-n,k:k.n})]);
  return out}
 const hub=[],sim=[],faktor=[];
 for(const {x,G} of adil){
  for(const g of q.gol?nilai(G,q.gol):['']){
   const D=q.gol?G.filter(r=>q.gol(r)===g):G;if(nilai(D,x.v).length<2)continue;
   const P=q.hasil.map(o=>pola(D,x,o)),X=P[0].X;
   const s=t('Saat {k} naik dari {a} ke {b}, {h}.',{k:x.n,a:x.f(X[0]),b:x.f(X.at(-1)),h:deret(P.map((p,i)=>kalimat(p,x,q.hasil[i])))});
   hub.push(g?t(g)+': '+s[0].toLowerCase()+s.slice(1):s);
   const w=q.simpul[g?x.k+'|'+g:x.k],[a,teks]=typeof w==='function'?w(P.map(p=>p.arah),D.at(-1)):w,ada=P[0].arah;
   sim.push(a===null||ada===a?teks:G.some(r=>r.nz)?t('Rentang {k} terlalu sempit dibandingkan noise, jadi polanya belum terlihat. Perlebar rentangnya.',{k:x.n})
    :ada===0?t('Pada data ini perubahan {k} tidak mengubah {o}.',{k:x.n,o:t(q.hasil[0].n)}):'')}
  const lain=q.ubah.filter(o=>o!==x&&o.v(G[0])!==undefined).map(o=>o.n+' = '+o.f(o.v(G[0])));
  faktor.push(t('Pengaruh {k} dibaca dari {n} data dengan {l}.',{k:x.n,n:G.length,l:deret(lain)}))}
 tambah('Hubungan antarvariabel',hub);
 tambah('Faktor yang memengaruhi',[...(diubah.length>1?[...faktor,t('Mengubah satu variabel saja setiap kali membuat perbandingan adil.')]:[t('Hanya {a} yang diubah, jadi perubahan yang terlihat berasal dari {a}.',{a:diubah[0].n})]),...netral]);
 const N=q.galat?A.filter(r=>r.nz).map(q.galat):[];
 tambah('Kesesuaian dengan teori',nz&&N.length
  ?[t('Data ber-noise rata-rata berbeda {g}% dari hitungan {r}. Selisih ini berasal dari noise pengukuran ±2%.',{g:fmt(N.reduce((a,[m,h])=>a+Math.abs(m/h-1)*100,0)/N.length,1),r:q.rumus}),q.catatanNoise&&t(q.catatanNoise)]
  :[q.teori||t('Semua data mengikuti {r}.',{r:q.rumus}),t('Simulasi ini ideal, jadi hasilnya tepat sama dengan hitungan.'),q.noise&&t('Nyalakan Noise pengukuran agar mirip praktikum nyata.')]);
 tambah('Kesimpulan',[...sim,q.umum?.(A)]);
 tambah('Langkah berikutnya',[q.lanjut?.(A,z)]);
 return out}

/* ---------- PANEL ---------- */
let kunci='',mode=null,tulis=false,ketik=0;
const lipat=min=>{$('liveResultPanel').classList.toggle('min',min);$('btnMinResult').textContent=$('dockMin').textContent=min?'+':'−';tandaiDock()};
// tab di bilah bawah (HP): menyala selama panelnya terbuka
const tandaiDock=()=>{const c=$('liveResultPanel').classList,an=c.contains('an'),buka=!c.contains('min');
 $('dockAn').classList.toggle('on',buka&&an);$('dockUk').classList.toggle('on',buka&&!an)};
export function bukaAnalisis(){lipat(false);tabHasil('analisis');tulis=true} // dipanggil saat data dicatat
// mode bebas tertutup; E-LKPD terbuka karena langkahnya menyuruh membaca "panel Hasil Pengukuran"
export function tutupHasil(){lipat(S.appMode!=='guided');tabHasil('ukur')}
// efek menulis, sekitar 3 detik berapa pun panjangnya; tinggi kotak mengikuti teks yang sudah muncul
function menulis(D){
 const isi=D.map(d=>d.lastChild.textContent),total=isi.join('').length,mulai=performance.now();
 const maju=()=>{
  let sisa=Math.ceil((performance.now()-mulai)/3000*total);
  if(sisa>=total)clearInterval(ketik);
  D.forEach((d,i)=>{const x=isi[i];d.hidden=i>0&&sisa<=0;d.lastChild.textContent=sisa>=x.length?x:sisa>0?x.slice(0,sisa)+' ▌':'';sisa-=x.length})};
 ketik=setInterval(maju,16);maju()}
export function updateAnalisis(){
 const e=S.exp,R=S.rows[e],bebas=S.appMode!=='guided',q=[e,bebas,R.length,R.at(-1)?.n].join();
 if(q===kunci)return;kunci=q;
 $('lrTabAn').hidden=$('dockAn').hidden=!bebas;
 if(mode!==bebas){mode=bebas;tutupHasil();$('lrTabUk').textContent=t(bebas?'Hasil':'Hasil Pengukuran')}
 clearInterval(ketik);
 const isi=bebas?analisis(e,R):[],D=isi.map(([j,x])=>{const d=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');
  b.textContent=j;p.textContent=x;d.append(b,p);return d});
 $('lrAnIsi').replaceChildren(...D);
 if(tulis&&D.length&&!matchMedia('(prefers-reduced-motion:reduce)').matches)menulis(D);
 tulis=false;
 $('lrAnIsi').scrollTop=0;
 $('lrKosong').hidden=isi.length>0}

export function tabHasil(k){
 const an=k==='analisis';
 $('liveResultPanel').classList.toggle('an',an);
 $('lrTabUk').setAttribute('aria-selected',!an);$('lrTabAn').setAttribute('aria-selected',an);tandaiDock()}
export function pilihTab(k){if($('liveResultPanel').classList.contains('min'))toggleResultCard();else sfx.click();tabHasil(k)}
export function tabDock(k){$(k==='analisis'?'dockAn':'dockUk').classList.contains('on')?toggleResultCard():pilihTab(k)} // ketuk lagi = tutup
export function toggleResultCard(){
 lipat(!$('liveResultPanel').classList.contains('min'));sfx.click()}

// Geser lewat kepala panel (tablet/laptop). pos = letak pilihan pengguna; yang tampil selalu dijepit ke layar.
const kartu=$('liveResultPanel'),kepala=kartu.querySelector('.lr-head');
let pos=store.get('panelPos',null);
const pasang=()=>{
 const bisa=pos&&innerWidth>720,st=kartu.style;
 st.right=st.bottom=bisa?'auto':'';
 st.left=bisa?clamp(pos[0],8,Math.max(8,innerWidth-kartu.offsetWidth-8))+'px':'';
 st.top=bisa?clamp(pos[1],8,Math.max(8,innerHeight-kartu.offsetHeight-8))+'px':''};
kepala.addEventListener('pointerdown',e=>{
 if(innerWidth<=720||e.button)return;
 const r=kartu.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;let geser=false;
 const gerak=v=>{
  if(!geser&&Math.hypot(v.clientX-e.clientX,v.clientY-e.clientY)<5)return; // ketukan biasa tetap menekan tab
  geser=true;pos=[v.clientX-dx,v.clientY-dy];pasang()};
 const lepas=()=>{
  removeEventListener('pointermove',gerak);removeEventListener('pointerup',lepas);removeEventListener('pointercancel',lepas);
  if(!geser)return;
  const b=kartu.getBoundingClientRect();pos=[b.left,b.top];store.set('panelPos',pos);
  const tahan=c=>{c.stopPropagation();c.preventDefault()}; // selesai menggeser bukan klik
  kepala.addEventListener('click',tahan,{capture:true,once:true});setTimeout(()=>kepala.removeEventListener('click',tahan,true))};
 addEventListener('pointermove',gerak);addEventListener('pointerup',lepas);addEventListener('pointercancel',lepas)});
new ResizeObserver(pasang).observe(kartu);addEventListener('resize',pasang);
// menggeser slider = ingin melihat angka lagi
$('pDrawer').addEventListener('input',()=>tabHasil('ukur'));
