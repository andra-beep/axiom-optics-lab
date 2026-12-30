/* ============================================================
   AXIOM | analisis_data.js: isi analisis tiap percobaan untuk tab Analisis (mesinnya di analisis.js).
   ubah    variabel yang memengaruhi hasil, dari yang utama; hasil = besaran yang dibaca
   tetap   pengelompokan tambahan (mode mata, jenis teropong): data beda kelompok tidak dibandingkan
   pakai   baris yang punya hasil (mis. bukan TIR); gol = golongan yang polanya dibahas terpisah
   keadaan [judul,isi] tentang data terakhir; netral = variabel yang tidak memengaruhi hasil
   simpul  per variabel: [arah hasil pertama yang diharapkan (1 naik, -1 turun, 0 tetap, null bebas), kesimpulan]
   galat   [hasil ukur, hasil hitung] untuk data ber-noise
   ============================================================ */
import {fmt,DEG} from './core.js';
import {t} from './i18n.js';
import {mediumName,snellCalc,prismCalc,lupCalc,LUP_STATE,obscuraCalc,OBS_KET,singleSlitCalc,gratingCalc,spectroCalc,youngCalc,thinFilmCalc,newtonCalc} from './physics.js';

const V=(n,k,d,u,v)=>({n,k,v:v||(r=>r[k]),f:x=>fmt(x,d)+(u==='°'?u:u?' '+u:'')});
const kali=(n,v,d=2)=>({n,v,f:x=>t('{m} kali',{m:fmt(x,d)})});
const sama=(a,b)=>Math.abs(a-b)<.005;
const akhir=(k,x,isi)=>t('Data terakhir ({k} = {x}): {i}',{k,x,i:isi});

/* ---------- CERMIN LENGKUNG & LENSA ---------- */
const besar=M=>{const m=Math.abs(M);return sama(m,1)?t('sama besar'):t(m>1?'diperbesar {m} kali':'diperkecil menjadi {m} kali',{m:fmt(m,2)})};
// q = variabel fokus (R atau f), fokus = jarak fokus |f|
function bayangan({cermin,sebar}){
 const q=cermin?'R':'f',fokus=r=>cermin?r.R/2:r.f,alat=cermin?'cermin':'lensa';
 const letak={nyata:cermin?'di depan cermin':'di belakang lensa',maya:cermin?'di belakang cermin':'di depan lensa'};
 const ruang=r=>{const f=fokus(r);return r.s<f?t(cermin?'di antara cermin dan F':'di antara lensa dan F'):sama(r.s,2*f)?t('tepat di 2F'):t(r.s<2*f?'di antara F dan 2F':'di luar 2F')};
 return{
  noise:true,ubah:[V('s','s',1,'m'),V(q,q,1,'m')],
  hasil:[V('jarak bayangan','',2,'m',r=>Math.abs(r.sp)),kali('perbesaran',r=>Math.abs(r.M))],
  gol:sebar?undefined:r=>r.sp>0?'Bayangan nyata':'Bayangan maya',
  keadaan(z){const n=z.sp>0?'nyata':'maya',f=fokus(z);return[
   ['Sifat bayangan',akhir('s',fmt(z.s,1)+' m',t(n==='nyata'?'bayangan nyata, terbalik, {b}, berada {d} m {l}.':'bayangan maya, tegak, {b}, berada {d} m {l}.',{b:besar(z.M),d:fmt(Math.abs(z.sp),2),l:t(letak[n])}))],
   ['Titik fokus',sebar
    ?t(cermin?'f = −R/2 = −{f} m. F berada di belakang cermin, jadi bayangannya selalu maya, di antara cermin dan F.':'f = −{f} m. Lensa menyebarkan sinar, jadi bayangannya selalu maya, di antara F dan lensa.',{f:fmt(f,2)})
    :t('{r} = {f} m dan 2F = {g} m. Benda berada {l}, sehingga bayangannya {n}.',{r:cermin?'f = R/2':'f',f:fmt(f,2),g:fmt(2*f,1),l:ruang(z),n:t(n)})]]},
  netral:{h:'Tinggi benda h hanya mengubah h′, bukan s′ atau M.'},
  rumus:'1/s + 1/s′ = 1/f',galat:r=>[1/(1/r.s+1/r.sp),(sebar?-1:1)*fokus(r)],
  catatanNoise:'Selisih ini membesar bila benda dekat F.',
  simpul:sebar?{
   s:[1,t('Makin jauh benda, makin kecil bayangannya. Letak bayangan makin mendekati F, tetapi tidak melewatinya.')],
   [q]:[1,t('Pada jarak benda yang sama, makin besar {q}, makin jauh dan makin besar bayangan mayanya.',{q:cermin?'R':'|f|'})]}
  :{'s|Bayangan nyata':[-1,t('Di luar F, makin dekat benda ke F, makin jauh dan makin besar bayangan nyatanya.')],
   's|Bayangan maya':[1,t('Di dalam F, makin dekat benda ke F, makin jauh dan makin besar bayangan mayanya.')],
   [q+'|Bayangan nyata']:[1,t('Pada jarak benda yang sama, makin besar {q}, makin jauh dan makin besar bayangan nyatanya.',{q})],
   [q+'|Bayangan maya']:[-1,t('Pada jarak benda yang sama, makin besar {q}, makin dekat dan makin kecil bayangan mayanya.',{q})]},
  umum:A=>sebar?t(`Pada semua data, bayangan ${alat} ini maya, tegak, dan diperkecil.`)
   :A.some(r=>r.sp>0)&&A.some(r=>r.sp<0)?t('Titik fokus menjadi batas: benda di luar F menghasilkan bayangan nyata, benda di dalam F menghasilkan bayangan maya.'):'',
  lanjut:(A,z)=>sebar?'':!A.some(r=>r.sp<0)?t('Belum ada data di dalam F. Coba s kurang dari {f} m.',{f:fmt(fokus(z),2)}):!A.some(r=>r.sp>0)?t('Belum ada data di luar F. Coba s lebih dari {f} m.',{f:fmt(fokus(z),2)}):''}}

/* ---------- HITUNG ULANG DARI BARIS (sebagian kolom disimpan sebagai teks) ---------- */
const sn=r=>snellCalc({n1:r.n1,n2:r.n2,i:r.th1}),pr=r=>prismCalc({beta:r.beta,n:r.nKaca,i:r.th1});
const ks=r=>gratingCalc({N:r.N,lam:r.lam,L:r.L}),sp=r=>spectroCalc({N:r.N,L:r.L,mOrd:r.m});
const lt=r=>thinFilmCalc({nf:r.nf,d:r.d,lam:r.lam,i:r.i,ns:r.ns}),nw=r=>newtonCalc({R:r.R,lam:r.lam,n:r.nMed});
const ob=r=>obscuraCalc(r);

export const SPEK={
 DATAR:{
  ubah:[V('s','s',1,'m'),V('h','h',1,'m')],
  hasil:[V('jarak bayangan','sp',1,'m'),V('h′','hp',1,'m')],
  keadaan:z=>[['Sifat bayangan',akhir('s',fmt(z.s,1)+' m',t('bayangan maya, tegak, sama besar, berada {d} m di belakang cermin.',{d:fmt(z.sp,1)}))],
   ...(z.v?[['Panjang cermin',t(z.utuh?'Cermin {D} cm cukup untuk melihat seluruh tubuh. Minimal setengah tinggi benda, yaitu {m} cm.':'Cermin {D} cm belum cukup untuk melihat seluruh tubuh. Minimal setengah tinggi benda, yaitu {m} cm.',{D:z.D,m:fmt(z.h*50,0)})]]:[])],
  netral:{D:'Panjang cermin D hanya menentukan bagian tubuh yang terlihat, bukan letak atau tinggi bayangan.'},
  rumus:'|s′| = s, h′ = h',
  simpul:{s:[1,t('Jarak bayangan ke cermin selalu sama dengan jarak benda ke cermin. Tinggi bayangan tidak dipengaruhi jarak.')],
   h:[0,t('Tinggi bayangan selalu sama dengan tinggi benda. Letak bayangan tidak dipengaruhi tinggi benda.')]}},
 CEKUNG:bayangan({cermin:true}),CEMBUNG:bayangan({cermin:true,sebar:true}),
 LENSA_CEMBUNG:bayangan({}),LENSA_CEKUNG:bayangan({sebar:true}),

 SNELLIUS:{
  ubah:[V('θ₁','th1',0,'°'),V('n₂','n2',2),V('n₁','n1',2)],hasil:[V('θ₂','',1,'°',r=>sn(r).th2)],pakai:r=>!sn(r).tir,
  keadaan(z){const c=sn(z);return[
   ['Arah sinar',akhir('θ₁',fmt(c.th1,0)+'°',c.tir?t('semua cahaya dipantulkan kembali ke {m}. Tidak ada sinar bias.',{m:mediumName(c.n1)})
    :c.th1===0?t('sinar datang tegak lurus, jadi diteruskan lurus.'):sama(c.n1,c.n2)?t('kedua medium sama rapat, jadi sinar tidak membelok.')
    :t(c.n2>c.n1?'sinar dibiaskan ke θ₂ = {b}°, mendekati normal karena n₂ lebih besar dari n₁.':'sinar dibiaskan ke θ₂ = {b}°, menjauhi normal karena n₂ lebih kecil dari n₁.',{b:fmt(c.th2,1)}))],
   ['Sudut kritis',c.thC===null?t('Tidak ada, karena n₁ tidak lebih besar dari n₂. Pemantulan total tidak mungkin terjadi.')
    :t('θc = {c}°. Pemantulan total terjadi bila θ₁ melebihi sudut ini.',{c:fmt(c.thC,1)})]]},
  rumus:'n₁ sin θ₁ = n₂ sin θ₂',
  simpul:{th1:[1,t('Makin besar sudut datang, makin besar sudut biasnya. Perbandingan sin θ₁ dan sin θ₂ selalu tetap, yaitu n₂/n₁.')],
   n2:[-1,t('Makin besar n₂, makin kecil sudut bias. Sinar makin mendekati normal.')],
   n1:[1,t('Makin besar n₁, makin besar sudut bias. Sinar makin menjauhi normal.')]},
  umum:A=>A.some(r=>sn(r).tir)?t('Pemantulan total hanya terjadi bila n₁ lebih besar dari n₂ dan θ₁ melebihi sudut kritis.'):'',
  lanjut:(A,z)=>{const c=sn(z);return c.tir?t('Kecilkan θ₁ di bawah {c}° agar sinar bias muncul lagi.',{c:fmt(c.thC,1)}):c.thC!==null&&c.thC<85&&!A.some(r=>sn(r).tir)?t('Coba θ₁ di atas {c}° untuk melihat pemantulan total.',{c:fmt(c.thC,1)}):''}},

 PRISMA:{
  ubah:[V('θ₁','th1',0,'°'),V('β','beta',0,'°'),V('n','nKaca',2)],hasil:[V('sudut deviasi δ','',1,'°',r=>pr(r).dev)],pakai:r=>!pr(r).tir,
  keadaan(z){const c=pr(z);return[
   ['Arah sinar',akhir('θ₁',fmt(c.th1,0)+'°',c.tir?t('sinar dipantulkan total di dalam prisma, jadi tidak keluar dari sisi kanan.'):t('sinar keluar dengan θ₂ = {b}° dan membelok sejauh δ = {d}°.',{b:fmt(c.th2,1),d:fmt(c.dev,1)}))],
   ['Deviasi minimum',c.devMin===null?t('Tidak ada, karena pada β dan n ini sinar tidak bisa menembus kedua sisi prisma.')
    :t('δ terkecil untuk prisma ini {m}°, tercapai saat θ₁ = θ₂ = {a}°.',{m:fmt(c.devMin,1),a:fmt(Math.asin(c.n*Math.sin(c.beta/2*DEG))/DEG,1)})]]},
  rumus:'δ = θ₁ + θ₂ − β',
  simpul:{th1:a=>[null,a[0]===2?t('Saat θ₁ diperbesar, δ mengecil sampai nilai minimum, lalu membesar lagi.'):t('Pada rentang θ₁ ini δ hanya berubah searah. Data di kedua sisi sudut deviasi minimum akan menunjukkan pola turun lalu naik.')],
   beta:[1,t('Makin besar sudut pembias β, makin besar deviasinya.')],nKaca:[1,t('Makin besar indeks bias n, makin besar deviasinya. Karena n kaca berbeda untuk tiap warna, cahaya putih terurai.')]}},

 LUP:{
  ubah:[V('s','s',2,'cm',r=>r.ako&&r.ako!=='bebas'?undefined:r.s),V('f','f',1,'cm'),V('Sn','Sn',0,'cm')],hasil:[kali('perbesaran M',r=>r.M)],tetap:r=>r.ako||'bebas',
  keadaan(z){const c=lupCalc({f:z.f,s:z.s,Sn:z.Sn,ako:'bebas'});return[
   ['Sifat bayangan',akhir('s',fmt(z.s,2)+' cm',c.inf?t('bayangan maya di tak hingga, tampak {m} kali lebih besar.',{m:fmt(z.M,2)}):t('bayangan maya, tegak, berada {d} cm di depan lup, dan tampak {m} kali lebih besar.',{d:fmt(c.x,1),m:fmt(z.M,2)}))],
   ['Titik fokus',t(c.inf?'Benda tepat di F (f = {f} cm), jadi sinar masuk ke mata sejajar.':'Benda berada di antara lup dan F (f = {f} cm). Di luar F, lensa tidak lagi bekerja sebagai lup.',{f:fmt(z.f,1)})],
   ['Keadaan mata',t(LUP_STATE[c.state])+'.']]},
  rumus:'M = Sn/s',
  simpul:{s:[-1,t('Makin dekat benda ke lup, makin besar perbesarannya. Batasnya titik dekat mata: bila bayangan lebih dekat dari Sn, bayangan menjadi kabur.')],
   f:(a,r)=>r.ako&&r.ako!=='bebas'?[-1,t('Makin kecil f, makin besar perbesaran lup.')]:[0,t('Pada s yang sama, f tidak mengubah M. Namun f yang kecil memungkinkan benda didekatkan, sehingga perbesaran bisa lebih besar.')],
   Sn:[1,t('Makin besar titik dekat mata Sn, makin besar manfaat lup.')]}},

 MIKROSKOP:{
  ubah:[V('sob','sob',1,'cm'),V('fob','fob',1,'cm'),V('fok','fok',1,'cm'),V('Sn','Sn',0,'cm')],hasil:[kali('perbesaran total M',r=>r.M,1),V('panjang tabung d','d',2,'cm')],tetap:r=>r.mode,
  keadaan:z=>[['Sifat bayangan',akhir('sob',fmt(z.sob,1)+' cm',t('objektif membentuk bayangan nyata dan terbalik ({a} kali), lalu okuler memperbesarnya lagi ({b} kali). Bayangan akhir maya dan terbalik, {m} kali.',{a:fmt(z.Mob,2),b:fmt(z.Mok,2),m:fmt(z.M,1)}))],
   ['Titik fokus',t(z.sob<2*z.fob-.005?'Benda berada di antara fob ({f} cm) dan 2fob, jadi bayangan objektif diperbesar.':sama(z.sob,2*z.fob)?'Benda tepat di 2fob (fob = {f} cm), jadi bayangan objektif sama besar.':'Benda berada di luar 2fob (fob = {f} cm), jadi bayangan objektif diperkecil. Dekatkan benda ke fob.',{f:fmt(z.fob,1)})]],
  rumus:'M = Mob × Mok',
  simpul:{sob:[-1,t('Makin dekat benda ke fokus objektif, makin besar perbesarannya dan makin panjang tabungnya.')],
   fob:[1,t('Pada sob yang sama, makin besar fob, makin dekat benda ke fokus objektif, sehingga perbesaran naik.')],
   fok:[-1,t('Makin kecil fok, makin besar perbesaran okuler dan perbesaran totalnya.')],
   Sn:[1,t('Makin besar titik dekat mata Sn, makin besar perbesaran okuler.')]}},

 TEROPONG:{
  ubah:[V('fob','fob',0,'cm'),V('fok','fok',1,'cm'),V('Sn','Sn',0,'cm'),V('fp','fp',1,'cm',r=>r.fp)],hasil:[kali('perbesaran M',r=>r.M),V('panjang d','d',1,'cm')],tetap:r=>r.jenis+r.mode,
  keadaan:z=>[['Sifat bayangan',akhir('fob',fmt(z.fob,0)+' cm',t('{j}, bayangan akhir maya dan {b}, tampak {m} kali lebih besar.',{j:z.jenis,b:z.bay,m:fmt(z.M,1)}))],
   ['Titik fokus',t(z.d<z.fob?'Okuler cekung (fok = −{f} cm) menangkap sinar sebelum bayangan objektif terbentuk, sehingga bayangan akhirnya tegak.':'Benda sangat jauh, jadi bayangan objektif jatuh tepat di fokus objektif. Okuler (fok = {f} cm) memperbesarnya seperti lup.',{f:fmt(z.fok,1)})]],
  rumus:t('M = fob/sok (tanpa akomodasi, sok = fok)'),
  simpul:{fob:[1,t('Makin besar fob, makin besar perbesaran dan makin panjang teropongnya.')],
   fok:[-1,t('Makin kecil fok, makin besar perbesarannya.')],
   Sn:a=>[null,t(a[0]?'Saat mata berakomodasi maksimum, Sn ikut mengubah perbesaran.':'Tanpa akomodasi, Sn tidak memengaruhi perbesaran teropong.')],
   fp:[0,t('Lensa pembalik tidak mengubah perbesaran. Pada teropong bumi, fp hanya menambah panjangnya.')]}},

 OBSCURA:{
  ubah:[V('s','s',0,'cm'),V('s′','sp',0,'cm'),V('h','h',0,'cm'),V('D','D',1,'mm')],hasil:[V('h′','hp',2,'cm'),V('buram B','B',2,'mm')],
  keadaan(z){const c=ob(z);return[
   ['Sifat bayangan',akhir('s',fmt(z.s,0)+' cm',t('bayangan nyata, terbalik, {b}, dengan tinggi {h} cm di layar.',{b:besar(c.M),h:fmt(z.hp,2)}))],
   ['Ketajaman',t('{k}, dengan buram sekitar {b} mm. Diameter lubang paling tajam sekitar {o} mm. Kamera ini tanpa lensa, jadi tidak punya titik fokus.',{k:t(OBS_KET[c.ket]),b:fmt(c.B,2),o:fmt(c.Dopt,2)})]]},
  rumus:'h′ = h × s′/s',galat:r=>[r.hp,r.h*r.sp/r.s],
  simpul:{s:[-1,t('Makin jauh benda, makin kecil bayangannya.')],sp:[1,t('Makin panjang kotak, makin besar bayangannya, tetapi juga makin buram.')],
   h:[1,t('Tinggi bayangan sebanding dengan tinggi benda.')],
   D:[null,t('Diameter lubang tidak mengubah tinggi bayangan, hanya ketajamannya. Lubang besar buram karena berkas melebar, lubang terlalu kecil buram karena difraksi.')]}},

 CELAH_TUNGGAL:{
  ubah:[V('a','a',2,'mm'),V('λ','lam',0,'nm'),V('L','L',1,'m')],hasil:[V('lebar terang pusat','',2,'mm',r=>+r.lebar)],pakai:r=>r.lebar!=='-',
  keadaan:z=>[['Pola di layar',akhir('a',fmt(z.a,2)+' mm',t('terang pusat selebar {w} mm, dengan gelap pertama {y} mm dari pusat.',{w:z.lebar,y:z.y1}))],
   ['Penyebaran cahaya',t('Lebar celah {r} kali panjang gelombang. Makin kecil angka ini, makin lebar cahaya menyebar.',{r:fmt(z.a*1e6/z.lam,0)})]],
  rumus:'a sin θ = pλ',galat:r=>[+r.lebar,singleSlitCalc(r).width_mm],
  simpul:{a:[-1,t('Makin sempit celah, makin lebar terang pusatnya.')],lam:[1,t('Makin besar panjang gelombang, makin lebar polanya. Merah menyebar lebih lebar daripada ungu.')],L:[1,t('Makin jauh layar, makin lebar polanya, sebanding dengan L. Sudut sebarnya tetap.')]}},

 KISI_DIFRAKSI:{
  ubah:[V('N','N',0,'garis/mm'),V('λ','lam',0,'nm'),V('L','L',1,'m')],
  hasil:[V('sudut orde pertama','',1,'°',r=>ks(r).orders[1].th),V('jaraknya dari pusat','',1,'cm',r=>ks(r).orders[1].y_cm)],pakai:r=>ks(r).orders.length>1,
  keadaan:z=>[['Pola di layar',akhir('N',fmt(z.N,0)+' '+t('garis/mm'),t('terang orde pertama pada θ = {a}, sejauh {y} dari pusat.',{a:z.th1,y:z.y1}))],
   ['Orde tertinggi',t('Jarak antarcelah d = {d} μm, jadi orde tertinggi yang mungkin adalah {m}.',{d:z.d_um,m:z.mMax})]],
  rumus:'d sin θ = mλ',
  simpul:{N:[1,t('Makin rapat kisi, makin jauh jarak antarterang, tetapi makin sedikit orde yang muncul.')],lam:[1,t('Makin besar panjang gelombang, makin besar sudut belok tiap orde.')],L:[0,t('Jarak layar tidak mengubah sudut. Yang berubah hanya jarak titik terang di layar.')]}},

 SPEKTROMETER_KISI:{
  ubah:[V('N','N',0,'garis/mm'),V('m','m',0),V('L','L',1,'m')],hasil:[V('lebar spektrum','',2,'cm',r=>sp(r).dy_cm)],pakai:r=>sp(r).fullVis,
  keadaan(z){const c=sp(z);return[
   ['Urutan warna',akhir('N',fmt(z.N,0)+' '+t('garis/mm'),c.fullVis?t('ungu ({v}) paling dekat pusat dan merah ({r}) paling jauh. Lebar spektrumnya {w}.',{v:z.thV,r:z.thR,w:z.dy}):t('sebagian warna tidak muncul karena sudutnya melewati 90°.'))],
   ['Tumpang tindih',t(c.overlap?'Merah orde {m} bertumpuk dengan ungu orde {k}.':'Merah orde {m} belum bertumpuk dengan ungu orde {k}.',{m:z.m,k:z.m+1})]]},
  rumus:'d sin θ = mλ',
  simpul:{N:[1,t('Makin rapat kisi, makin lebar spektrumnya, jadi warna makin mudah dibedakan.')],m:[1,t('Makin tinggi orde, makin lebar spektrumnya, tetapi orde tinggi mulai saling bertumpuk.')],L:[1,t('Makin jauh layar, makin lebar spektrumnya, sebanding dengan L.')]},
  umum:()=>t('Pada kisi merah membelok paling jauh, kebalikan dari prisma.')},

 CELAH_GANDA:{
  ubah:[V('d','d',2,'mm'),V('λ','lam',0,'nm'),V('L','L',1,'m')],hasil:[V('jarak antarterang Δy','',2,'mm',r=>+r.dy)],
  keadaan:z=>[['Pola di layar',akhir('d',fmt(z.d,2)+' mm',t('pita terang berjarak sama, yaitu {y} mm. Gelap pertama berada {g} mm dari pusat.',{y:z.dy,g:z.yg1}))],
   ['Beda lintasan',t('Terang terjadi bila beda lintasan kelipatan bulat λ = {l} nm, gelap bila kelipatan ganjil dari ½λ.',{l:z.lam})]],
  rumus:'Δy = λL/d',galat:r=>[+r.dy,youngCalc(r).dy_mm],
  simpul:{d:[-1,t('Makin dekat kedua celah, makin renggang pitanya. Δy berbanding terbalik dengan d.')],lam:[1,t('Makin besar panjang gelombang, makin renggang pitanya. Δy sebanding dengan λ.')],L:[1,t('Makin jauh layar, makin renggang pitanya. Δy sebanding dengan L.')]}},

 LAPISAN_TIPIS:{
  ubah:[V('d','d',0,'nm'),V('λ','lam',0,'nm'),V('n','nf',2,'',r=>+r.nf),V('θ₁','i',0,'°')],tetap:r=>r.ns,
  hasil:[V('beda lintasan','',0,'nm',r=>lt(r).opd_nm),{n:'intensitas pantul',v:r=>r.I,f:x=>fmt(x,0)+'%'}],
  keadaan(z){const c=lt(z);return[
   ['Hasil interferensi',akhir('d',fmt(z.d,0)+' nm',t('{s}, intensitas pantul {i}%.',{s:c.state,i:fmt(z.I,0)}))],
   ['Beda lintasan dan fase',t('Beda lintasan {o} nm, yaitu {r} kali λ.',{o:fmt(c.opd_nm,0),r:fmt(c.orderRatio,2)})+' '+t(c.netFlip?'Satu pantulan berbalik fase, jadi terang terjadi pada kelipatan ganjil dari ½λ.':'Pembalikan fase saling meniadakan, jadi terang terjadi pada kelipatan bulat λ.')]]},
  rumus:'2nd cos r',teori:t('Beda lintasan semua data dihitung dengan 2nd cos r, dan terang atau gelapnya ditentukan bersama pembalikan fase.'),
  simpul:{d:[1,t('Beda lintasan sebanding dengan tebal lapisan. Bila tebal terus ditambah, pantulan bergantian terang dan gelap.')],
   lam:[0,t('Beda lintasan tidak berubah, tetapi terang atau gelapnya bergantung pada λ. Karena itu lapisan tipis tampak berwarna.')],
   nf:[1,t('Makin besar indeks bias lapisan, makin besar beda lintasannya.')],i:[-1,t('Makin miring cahaya datang, makin kecil beda lintasannya. Karena itu warna lapisan berubah saat dilihat dari sudut lain.')]}},

 CINCIN_NEWTON:{
  ubah:[V('R','R',1,'m',r=>+r.R),V('λ','lam',0,'nm'),V('n','nMed',2,'',r=>r.nMed===undefined?undefined:+r.nMed)],hasil:[V('r₁','',2,'mm',r=>nw(r).rDark1_mm),V('r₂','',2,'mm',r=>nw(r).rDark2_mm)],
  keadaan:z=>[['Pola cincin',akhir('R',z.R+' m',t('jari-jari cincin gelap r₁ = {a} mm dan r₂ = {b} mm. Titik pusatnya gelap.',{a:z.r1,b:z.r2}))],
   ['Jarak antarcincin',t('r₂ hanya {k} kali r₁, bukan 2 kali, karena r sebanding dengan √m. Makin ke luar, cincin makin rapat.',{k:'1.41'})]],
  rumus:'r² = mλR/n',
  simpul:{R:[1,t('Makin besar R, lensa makin datar dan cincin makin lebar. r² sebanding dengan R.')],lam:[1,t('Makin besar panjang gelombang, makin lebar cincinnya. r² sebanding dengan λ.')],nMed:[-1,t('Makin besar indeks bias medium celah, makin kecil cincinnya.')]}}
};
