/* ============================================================
   AXIOM | config.js — data statis: modul, laser, eksperimen, LKPD
   ============================================================ */
import {fmt} from './core.js';
import {kaleidoN,curvedCalc} from './physics.js';

export const MODULES=[
 {tag:'MODUL 01',name:'Pemantulan Cahaya',icon:'mirrorFlat',orb:'reflection',pm:'#3ED6FF',p1:'#1a6fd4',p2:'#4fe0c8',live:true,
  desc:'Lima eksperimen bertahap: cermin datar, baur vs teratur, dua cermin bersudut, cermin cekung, dan cermin cembung — lengkap dengan ray diagram dan tabel data.',
  chips:['5 Eksperimen','Ray Diagram','Tabel Data']},
 {tag:'MODUL 02',name:'Pembiasan Cahaya',icon:'refract',orb:'refraction',pm:'#9D7BFF',p1:'#5b3cc4',p2:'#b18cff',live:false,
  desc:'Hukum Snellius n₁sinθ₁ = n₂sinθ₂ dan pemantulan internal total pada batas dua medium optik.',chips:['Snellius','n₁ ≠ n₂']},
 {tag:'MODUL 03',name:'Kisi Difraksi',icon:'diffract',orb:'diffraction',pm:'#41E8A5',p1:'#0f8f5e',p2:'#7de38a',live:false,
  desc:'Lenturan berkas monokromatik melalui celah kisi d·sinθ = mλ dan pengukuran panjang gelombang.',chips:['d·sinθ = mλ','Orde m']},
 {tag:'MODUL 04',name:'Interferensi Cahaya',icon:'interfere',orb:'interference',pm:'#5EA0FF',p1:'#2b5fd9',p2:'#9ec3ff',live:false,
  desc:'Superposisi gelombang celah ganda Young d·sinθ = mλ dan pola frinji terang-gelap pada layar.',chips:['Celah Ganda','Frinji']}];

export const LASERS=[
 {id:'cyan',label:'Cyan 488nm',c1:'#3ED6FF',c2:'#2B8FD9'},
 {id:'emerald',label:'Emerald 532nm',c1:'#41E8A5',c2:'#2BD9C8'},
 {id:'ruby',label:'Ruby 694nm',c1:'#FF5C7A',c2:'#C22545'},
 {id:'violet',label:'Violet 405nm',c1:'#B48CFF',c2:'#7B4FD4'}];

export const EXPS={
 DATAR:{name:'Pemantulan Cermin Datar',short:'DATAR',icon:'mirrorFlat',photon:false,
  params:[{k:'s',l:'Jarak benda s',min:1,max:10,step:.5,u:'m',d:5},
          {k:'h',l:'Tinggi benda h',min:.5,max:3,step:.1,u:'m',d:1.5},
          {k:'D',l:'Diameter cermin',min:60,max:220,step:10,u:'cm',d:120}],
  rays:'marginal',
  overlays:[['Titik Kedua (oranye)','titik2'],['Perpanjangan maya (dashed)','dash'],['Bayangan maya','img'],['Label teks','labels']],
  calc:{ins:[{k:'s',l:'s — jarak benda (m)',d:5},{k:'h',l:'h — tinggi benda (m)',d:1.5}],
   f:'s′ = s  ·  h′ = h  ·  bayangan: maya, tegak, sama besar',
   run:i=>[['Jarak bayangan s′',fmt(i.s,1)+' m (= s)'],['Tinggi bayangan h′',fmt(i.h,1)+' m (= h)'],['Sifat bayangan','maya, tegak, sama besar']]},
  tutorial:'Konstruksi presisi ala PhET: SEMUA sinar berasal dari PUNCAK lilin (A). Marginal = 2 sinar ke tepi cermin. Principal = sinar tegak lurus + sinar ke KAKI cermin yang memantul miring (perhatikan i = r!). Many = 9 sinar rapat. Aktifkan Titik Kedua untuk melihat titik lain pada badan lilin membentuk bayangannya sendiri (oranye). PERPANJANGAN sinar pantul (garis putus-putus) selalu bertemu TEPAT di belakang cermin → bayangan MAYA: tegak, sama besar, dengan s′ = s dan h′ = h. Ganti Mode Sinar di drawer. Setiap ▶ merekam satu baris ke Tabel Data!'},
 BAUR:{name:'Pemantulan Baur vs Teratur',short:'BAUR',icon:'diffuse',photon:false,
  params:[{k:'i',l:'Sudut datang θᵢ',min:0,max:80,step:5,u:'°',d:35},
          {k:'rough',l:'Kekasaran permukaan',min:0,max:100,step:5,u:'%',d:30}],
  overlays:[['Partikel foton (amb)','amb'],['Jejak foton (trail)','trail']],
  calc:{ins:[{k:'i',l:'θᵢ (°)',d:35},{k:'rough',l:'Kekasaran (%)',d:30}],
   f:'θᵣ = θᵢ · sebaran Δθ ≈ 0,6 × kekasaran',
   run:i=>[['Sudut pantul θᵣ',fmt(i.i,0)+'° (θᵢ = θᵣ)'],['Sebaran pantul','±'+fmt(i.rough/100*60,0)+'°'],['Jenis permukaan',i.rough<10?'TERATUR (specular)':i.rough>60?'BAUR (difus)':'semi-baur']]},
  tutorial:'Permukaan licin memantulkan TERATUR (specular): seluruh berkas pantul menyatu searah, θᵢ = θᵣ → bisa membentuk bayangan seperti cermin. Permukaan kasar (kertas, dinding) memantulkan BAUR (difus): tiap titik mikroskopis punya normal berbeda → berkas menyebar hingga ±60°×kekasaran; benda terlihat dari segala arah tapi TIDAK membentuk bayangan. Geser kekasaran 0% ↔ 100% dan amati perubahannya. Setiap ▶ merekam satu baris ke Tabel Data!'},
 KALEIDO:{name:'Dua Cermin Bersudut',short:'KALEIDO',icon:'kaleido',photon:false,
  params:[{k:'theta',l:'Sudut antar cermin θ',min:10,max:90,step:5,u:'°',d:45},
          {k:'dist',l:'Posisi benda dari poros',min:20,max:80,step:5,u:'%',d:45},
          {k:'hh',l:'Ukuran benda',min:20,max:60,step:5,u:'u',d:35}],
  overlays:[['Label bayangan','klabel']],
  calc:{ins:[{k:'theta',l:'θ (°)',d:45}],
   f:'n = 360/θ − 1 (benda pada garis bagi; 360/θ genap)',
   run:i=>[['Jumlah bayangan n',kaleidoN(i.theta)+' buah'],['360/θ',fmt(360/i.theta,1)],['Aplikasi','kaleidoskop']]},
  tutorial:'Dua cermin membentuk sudut θ. Bayangan terakhir dari satu cermin menjadi benda bagi cermin lain → bayangan berlipat. Benda pada garis bagi: n = 360/θ − 1 (jika 360/θ genap). Coba θ=60° → n=5; θ=90° → n=3; θ→0° (sejajar) → bayangan tak terhingga!'},
 CEKUNG:{name:'Pemantulan Cermin Cekung',short:'CEKUNG',icon:'mirrorConcave',photon:false,
  params:[{k:'R',l:'Radius kelengkungan R',min:2,max:20,step:.5,u:'m',d:8},
          {k:'s',l:'Jarak benda s',min:.5,max:30,step:.1,u:'m',d:12},
          {k:'h',l:'Tinggi benda h',min:1,max:10,step:.5,u:'m',d:1}],
  rays:'marginal',
  presets:[['default','Bebas','presetFree'],['reflektor','Reflektor','presetFlashlight'],['teleskop','Teleskop','presetTelescope']],
  overlays:[['Titik Kedua (oranye)','titik2'],['Perpanjangan maya (dashed)','dash'],
   ['Bayangan','img'],['Label teks','labels'],['Label titik F & R','fclabel'],
   ['Zona I–IV','zone'],['Busur i = r','arcs'],['Noise pengukuran ±2%','noise']],
  calc:{ins:[{k:'R',l:'R (m)',d:8},{k:'s',l:'s (m)',d:12},{k:'h',l:'h (m)',d:1}],
   f:'f = R/2 · 1/f = 1/s + 1/s′ · M = −s′/s',
   run:i=>{const c=curvedCalc(i,false);
    if(c.inf)return[['f = R/2',fmt(i.R/2,2)+' m'],['s′','∞ (bayangan tak hingga)'],['Sinar pantul','SEJAJAR — prinsip reflektor!']];
    return[['f = R/2',fmt(c.fAbs,2)+' m'],['s′',fmt(c.sPrime,2)+' m'],['M = −s′/s',fmt(c.M,3)],
     ['Bayangan',(c.real?'nyata':'maya')+', '+(c.tegak?'tegak':'terbalik')+', '+c.size]]}},
  tutorial:'Konstruksi presisi ala PhET: SEMUA sinar berasal dari PUNCAK lilin. Marginal = 3 sinar (puncak cermin + 2 tepi busur). Principal = 3 sinar istimewa sekaligus: sejajar sumbu (pantul menuju/menjauhi F), melalui puncak cermin (pantul simetris, i = r), dan menuju F (pantul sejajar sumbu). Many = kipas 20 sinar; yang meleset diteruskan lurus. Jelajahi 5 zona: s<f maya tegak diperbesar (kaca rias); s=f pantulan sejajar (reflektor); f<s<2f nyata terbalik diperbesar; s=2f nyata sama besar; s>2f nyata terbalik diperkecil. Setiap perubahan tercatat di Tabel Data!'},
 CEMBUNG:{name:'Pemantulan Cermin Cembung',short:'CEMBUNG',icon:'mirrorConvex',photon:false,
  params:[{k:'R',l:'Radius kelengkungan R',min:2,max:20,step:.5,u:'m',d:8},
          {k:'s',l:'Jarak benda s',min:.5,max:30,step:.1,u:'m',d:6},
          {k:'h',l:'Tinggi benda h',min:1,max:10,step:.5,u:'m',d:1}],
  rays:'marginal',
  presets:[['default','Bebas','presetFree'],['spion','Spion','presetCar']],
  overlays:[['Titik Kedua (oranye)','titik2'],['Perpanjangan maya (dashed)','dash'],
   ['Bayangan maya','img'],['Label teks','labels'],['Label titik F','fclabel'],
   ['Zona (I & IV)','zone'],['Noise pengukuran ±2%','noise']],
  calc:{ins:[{k:'R',l:'R (m)',d:8},{k:'s',l:'s (m)',d:6},{k:'h',l:'h (m)',d:1}],
   f:'f = −R/2 (maya) · 1/f = 1/s + 1/s′',
   run:i=>{const c=curvedCalc(i,true);
    return[['f = −R/2',fmt(-c.fAbs,2)+' m'],['s′ (maya)',fmt(c.sPrime,2)+' m'],['M',fmt(c.M,3)],
     ['Bayangan','SELALU: maya, tegak, diperkecil']]}},
  tutorial:'Cermin cembung: F & R di BELAKANG cermin. Bayangan SELALU maya, tegak, diperkecil — untuk posisi benda APA PUN. Konstruksi presisi ala PhET: Marginal = 3 sinar dari puncak lilin (puncak cermin + 2 tepi busur); Principal = sejajar sumbu + melalui puncak + menuju F maya (pantulnya sejajar sumbu); perpanjangan putus-putus sewarna setnya selalu bertemu TEPAT di belakang cermin. Many = kipas 20 sinar; yang meleset diteruskan lurus. Preset Spion: bayangan diperkecil → bidang pandang luas, "objects are closer than they appear"!'}
};
export const EXPIDS=Object.keys(EXPS);

export const LKPD={
 DATAR:{minRows:3,steps:[
  {t:'1 · Identifikasi Variabel & Sinar',d:'Buka drawer parameter (kiri atas), ubah Mode Sinar ke Principal, lalu geser jarak benda s dan tinggi h. Amati titik temu perpanjangan sinar putus-putus di belakang cermin.'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Atur 3 nilai jarak benda s berbeda (mis. 2 m, 5 m, 8 m). Tekan tombol Play setiap kali mengubah s untuk merekam minimal 3 baris ke Tabel Data.'},
  {t:'3 · Analisis & Verifikasi',d:'Buka panel Grafik dan Data di sisi kanan. Bandingkan s dengan s′ serta h dengan h′, lalu simpulkan sifat bayangan cermin datar.'}
 ]},
 BAUR:{minRows:3,steps:[
  {t:'1 · Orientasi Permukaan',d:'Buka drawer parameter, geser Kekasaran permukaan dari 0% (licin) ke 100% (kasar) pada sudut datang θᵢ tetap. Amati perubahan penyebaran sinar pantul.'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Rekam pada kekasaran 0%, 50%, dan 100% untuk membandingkan sebaran sudut pantul pada Tabel Data.'},
  {t:'3 · Analisis & Aplikasi',d:'Periksa grafik kekasaran vs sebaran sudut di panel Grafik. Mengapa kertas dapat dilihat dari segala arah tetapi tidak membentuk bayangan seperti cermin?'}
 ]},
 KALEIDO:{minRows:3,steps:[
  {t:'1 · Eksplorasi Sudut Cermin',d:'Buka drawer parameter dan geser sudut antar cermin θ dari 90° menuju 30°. Amati pertambahan jumlah bayangan melingkar di sekitar poros.'},
  {t:'2 · Pengumpulan Data (3 Sudut)',d:'Uji dan tekan Play pada θ = 90°, θ = 60°, dan θ = 45° untuk mencatat hubungan θ dengan jumlah bayangan n.'},
  {t:'3 · Verifikasi Persamaan',d:'Cocokkan data tabelmu di panel Data dengan rumus n = (360°/θ) − 1. Apa yang terjadi bila dua cermin dipasang sejajar (θ → 0°)?'}
 ]},
 CEKUNG:{minRows:4,steps:[
  {t:'1 · Eksplorasi 5 Zona Benda',d:'Pilih Mode Sinar Principal. Geser jarak benda s melewati titik fokus F (s < f, s = f, f < s < 2f, s > 2f) dan amati perubahan nyata/maya serta orientasi bayangan.'},
  {t:'2 · Pengumpulan Data (4 Zona)',d:'Rekam minimal 4 posisi benda s pada zona berbeda (termasuk s < f dan s > 2f) agar terpetakan di grafik 1/s vs 1/s′.'},
  {t:'3 · Analisis Grafik & Aplikasi',d:'Buka panel Grafik untuk memeriksa kelinieran 1/s + 1/s′ = 1/f, lalu uji preset Reflektor dan Teleskop di drawer parameter.'}
 ]},
 CEMBUNG:{minRows:3,steps:[
  {t:'1 · Pengamatan Sifat Bayangan',d:'Buka drawer parameter, aktifkan Mode Sinar Principal, lalu geser jarak benda s dari dekat (1 m) hingga jauh (20 m). Amati posisi perpotongan sinar maya.'},
  {t:'2 · Pengumpulan Data (3 Jarak)',d:'Rekam pada 3 variasi jarak benda s berbeda untuk menguji konsistensi sifat bayangan cermin cembung.'},
  {t:'3 · Analisis Bidang Pandang',d:'Buka panel Grafik & Data, pastikan s′ selalu bernilai negatif (maya) dan |M| < 1, lalu uji preset Spion di drawer parameter.'}
 ]}
};

export const CONCEPT={
 DATAR:'Hukum pemantulan (Snellius): sinar datang, normal, dan sinar pantul satu bidang; θᵢ = θᵣ diukur dari normal. Pada cermin datar bayangan bersifat MAYA: tegak, sama besar, dengan s′ = s dan h′ = h.',
 BAUR:'Pemantulan teratur (specular) pada permukaan licin → arah pantul seragam, gambar terbentuk. Pemantulan baur (difus) pada permukaan kasar → sinar menyebar, tak ada gambar, tapi benda TERLIHAT dari segala arah. Kertas = baur; cermin = teratur.',
 CEKUNG:'Cermin cekung: f = R/2. Lima zona benda: s<f → maya tegak diperbesar (kaca rias); s=f → pantulan sejajar (reflektor); f<s<2f → nyata terbalik diperbesar; s=2f → nyata sama besar; s>2f → nyata terbalik diperkecil.',
 CEMBUNG:'Cermin cembung: f maya (−R/2). Bayangan SELALU maya, tegak, diperkecil untuk posisi apa pun → medan pandang luas (spion). Sinar pantul divergen; perpanjangannya bertemu di belakang cermin.',
 KALEIDO:'Dua cermin bersudut θ: bayangan terakhir pada satu cermin menjadi benda bagi cermin lain → n bayangan. Benda di garis bagi: n = 360/θ − 1 bila 360/θ genap. θ mengecil → n bertambah; θ→0 (sejajar) → n tak hingga.'};

export const DEF={
 DATAR:{s:5,h:1.5,D:120,rays:'marginal'},
 BAUR:{i:35,rough:30},
 CEKUNG:{R:8,s:12,h:1,rays:'marginal'},
 CEMBUNG:{R:8,s:6,h:1,rays:'marginal'},
 KALEIDO:{theta:45,dist:45,hh:35}
};