/* ============================================================
   AXIOM | config.js — data statis: modul, laser, eksperimen
   ============================================================ */
import {C,fmt} from './core.js';
import {kaleidoN,curvedCalc} from './physics.js';

export const MODULES=[
 {tag:'MODUL 01',name:'Pemantulan Cahaya',icon:'🪞',pm:'#3ED6FF',p1:'#1a6fd4',p2:'#4fe0c8',live:true,
  desc:'Empat eksperimen bertahap: cermin datar, dua cermin bersudut, cermin cekung, dan cermin cembung - lengkap dengan ray diagram dan tabel data.',
  chips:['4 Eksperimen','Ray Diagram','Tabel Data']},
 {tag:'MODUL 02',name:'Pembiasan Cahaya',icon:'🔷',pm:'#9D7BFF',p1:'#5b3cc4',p2:'#b18cff',live:false,
  desc:'Hukum Snellius n₁sinθ₁ = n₂sinθ₂ dan pemantulan total pada batas dua medium.',chips:['Snellius','n₁ ≠ n₂']},
 {tag:'MODUL 03',name:'Kisi Difraksi',icon:'📏',pm:'#41E8A5',p1:'#0f8f5e',p2:'#7de38a',live:false,
  desc:'Cahaya menekuk melalui kisi d×sinθ = mλ — orde terang dan pengukuran panjang gelombang.',chips:['d·sinθ = mλ','Orde m']},
 {tag:'MODUL 04',name:'Interferensi Cahaya',icon:'🌊',pm:'#5EA0FF',p1:'#2b5fd9',p2:'#9ec3ff',live:false,
  desc:'Pola pita terang-gelap interferensi Young d sinθ = mλ pada layar pengamatan.',chips:['Young','Pita']}];

export const LASERS=[
 {id:'cyan',label:'Cyan 488nm',c1:'#3ED6FF',c2:'#2B8FD9'},
 {id:'emerald',label:'Emerald 532nm',c1:'#41E8A5',c2:'#2BD9C8'},
 {id:'ruby',label:'Ruby 694nm',c1:'#FF5C7A',c2:'#C22545'},
 {id:'violet',label:'Violet 405nm',c1:'#B48CFF',c2:'#7B4FD4'}];

export const EXPS={
 DATAR:{name:'Pemantulan Cermin Datar',short:'DATAR',icon:'🪞',photon:false,
  params:[{k:'s',l:'Jarak benda s',min:1,max:10,step:.5,u:'m',d:5},
          {k:'h',l:'Tinggi benda h',min:.5,max:3,step:.1,u:'m',d:1.5},
          {k:'D',l:'Diameter cermin',min:60,max:220,step:10,u:'cm',d:120}],
  rays:'marginal',
  overlays:[['Titik Kedua (oranye)','titik2'],['Perpanjangan maya (dashed)','dash'],['Bayangan maya','img'],['Label teks','labels']],
  calc:{ins:[{k:'s',l:'s — jarak benda (m)',d:5},{k:'h',l:'h — tinggi benda (m)',d:1.5}],
   f:'s′ = s  ·  h′ = h  ·  bayangan: maya, tegak, sama besar',
   run:i=>[['Jarak bayangan s′',fmt(i.s,1)+' m (= s)'],['Tinggi bayangan h′',fmt(i.h,1)+' m (= h)'],['Sifat bayangan','maya, tegak, sama besar']]},
  tutorial:'Konstruksi presisi ala PhET: SEMUA sinar berasal dari PUNCAK lilin (A). Marginal = 2 sinar ke tepi cermin. Principal = sinar tegak lurus + sinar ke KAKI cermin yang memantul miring (perhatikan i = r!). Many = 9 sinar rapat. Aktifkan Titik Kedua untuk melihat titik lain pada badan lilin membentuk bayangannya sendiri (oranye). PERPANJANGAN sinar pantul (garis putus-putus) selalu bertemu TEPAT di belakang cermin → bayangan MAYA: tegak, sama besar, dengan s′ = s dan h′ = h. Ganti Mode Sinar di drawer. Setiap ▶ merekam satu baris ke Tabel Data!'},
 KALEIDO:{name:'Dua Cermin Bersudut',short:'KALEIDO',icon:'🔮',photon:false,
  params:[{k:'theta',l:'Sudut antar cermin θ',min:10,max:90,step:5,u:'°',d:45},
          {k:'dist',l:'Posisi benda dari poros',min:20,max:80,step:5,u:'%',d:45},
          {k:'hh',l:'Ukuran benda',min:20,max:60,step:5,u:'u',d:35}],
  overlays:[['Label bayangan','klabel']],
  calc:{ins:[{k:'theta',l:'θ (°)',d:45}],
   f:'n = 360/θ − 1 (benda pada garis bagi; 360/θ genap)',
   run:i=>[['Jumlah bayangan n',kaleidoN(i.theta)+' buah'],['360/θ',fmt(360/i.theta,1)],['Aplikasi','kaleidoskop']]},
  tutorial:'Dua cermin membentuk sudut θ. Bayangan terakhir dari satu cermin menjadi benda bagi cermin lain → bayangan berlipat. Benda pada garis bagi: n = 360/θ − 1 (jika 360/θ genap). Coba θ=60° → n=5; θ=90° → n=3; θ→0° (sejajar) → bayangan tak terhingga!'},
 CEKUNG:{name:'Pemantulan Cermin Cekung',short:'CEKUNG',icon:'🥣',photon:false,
  params:[{k:'R',l:'Radius kelengkungan R',min:2,max:20,step:.5,u:'m',d:8},
          {k:'s',l:'Jarak benda s',min:.5,max:30,step:.1,u:'m',d:12},
          {k:'h',l:'Tinggi benda h',min:1,max:10,step:.5,u:'m',d:1},
          {k:'ang',l:'Sudut sinar datang (0° = sejajar sumbu)',min:0,max:85,step:1,u:'°',d:0}],
  overlays:[['Label titik F & R','fclabel'],['Noise pengukuran ±2%','noise']],
  calc:{ins:[{k:'R',l:'R (m)',d:8},{k:'s',l:'s (m)',d:12},{k:'h',l:'h (m)',d:1}],
   f:'f = R/2 · 1/f = 1/s + 1/s′ · M = −s′/s',
   run:i=>{const c=curvedCalc(i,false);
    if(c.inf)return[['f = R/2',fmt(i.R/2,2)+' m'],['s′','∞ (bayangan tak hingga)'],['Sinar pantul','SEJAJAR — prinsip reflektor!']];
    return[['f = R/2',fmt(c.fAbs,2)+' m'],['s′',fmt(c.sPrime,2)+' m'],['M = −s′/s',fmt(c.M,3)],
     ['Bayangan',(c.real?'nyata':'maya')+', '+(c.tegak?'tegak':'terbalik')+', '+c.size]]}},
  tutorial:'Atur SUDUT SINAR DATANG lewat slider, atau pakai 3 tombol sinar istimewa: (1) sejajar sumbu → pantul melalui F; (2) melalui F → pantul sejajar; (3) melalui R (C) → pantul balik arah. Semuanya mengikuti hukum pemantulan pada permukaan lengkung! Klik ▶ untuk merekam s′ & sifat bayangan. Coba 5 zona: s<f, s=f, f<s<2f, s=2f, s>2f!'},
 CEMBUNG:{name:'Pemantulan Cermin Cembung',short:'CEMBUNG',icon:'🛡️',photon:false,
  params:[{k:'R',l:'Radius kelengkungan R',min:2,max:20,step:.5,u:'m',d:8},
          {k:'s',l:'Jarak benda s',min:.5,max:30,step:.1,u:'m',d:6},
          {k:'h',l:'Tinggi benda h',min:1,max:10,step:.5,u:'m',d:1}],
  presets:[['default','⚗️ Bebas'],['spion','🚗 Spion']],
  overlays:[['Label titik F','fclabel'],['Noise pengukuran ±2%','noise'],['Tampilkan bayangan s′','img'],['Tampilkan zona (I–IV)','zone']],
  calc:{ins:[{k:'R',l:'R (m)',d:8},{k:'s',l:'s (m)',d:6},{k:'h',l:'h (m)',d:3}],
   f:'f = −R/2 (maya) · 1/f = 1/s + 1/s′',
   run:i=>{const c=curvedCalc(i,true);
    return[['f = −R/2',fmt(-c.fAbs,2)+' m'],['s′ (maya)',fmt(c.sPrime,2)+' m'],['M',fmt(c.M,3)],
     ['Bayangan','SELALU: maya, tegak, diperkecil']]}},
  tutorial:'Cermin cembung: F & C di BELAKANG cermin. Bayangan selalu maya, tegak, diperkecil — untuk posisi benda APA PUN. Bukti: garis putus-putus (perpanjangan sinar) bertemu di belakang cermin. Preset Spion: bayangan diperkecil → bidang pandang luas, "objects are closer than they appear"!'}
};
export const EXPIDS=Object.keys(EXPS);

export const CONCEPT={
 DATAR:'Hukum pemantulan (Snellius): sinar datang, normal, dan sinar pantul satu bidang; θᵢ = θᵣ diukur dari normal. Pada cermin datar bayangan bersifat MAYA: tegak, sama besar, dengan s′ = s dan h′ = h.',
 BAUR:'Pemantulan teratur (specular) pada permukaan licin → arah pantul seragam, gambar terbentuk. Pemantulan baur (difus) pada permukaan kasar → sinar menyebar, tak ada gambar, tapi benda TERLIHAT dari segala arah. Kertas = baur; cermin = teratur.',
 CEKUNG:'Cermin cekung: f = R/2. Lima zona benda: s<f → maya tegak diperbesar (kaca rias); s=f → pantulan sejajar (reflektor); f<s<2f → nyata terbalik diperbesar; s=2f → nyata sama besar; s>2f → nyata terbalik diperkecil.',
 CEMBUNG:'Cermin cembung: f maya (−R/2). Bayangan SELALU maya, tegak, diperkecil untuk posisi apa pun → medan pandang luas (spion). Sinar pantul divergen; perpanjangannya bertemu di belakang cermin.',
 KALEIDO:'Dua cermin bersudut θ: bayangan terakhir pada satu cermin menjadi benda bagi cermin lain → n bayangan. Benda di garis bagi: n = 360/θ − 1 bila 360/θ genap. θ mengecil → n bertambah; θ→0 (sejajar) → n tak hingga.'};

export const DEF={DATAR:{s:5,h:1.5,D:120},BAUR:{i:35,rough:30},
 CEKUNG:{R:8,s:12,h:1,ang:0},CEMBUNG:{R:8,s:6,h:1},KALEIDO:{theta:45,dist:45,hh:35}};