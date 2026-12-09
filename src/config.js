/* ============================================================
   AXIOM | config.js — data statis: modul, laser, eksperimen, LKPD
   ============================================================ */
import {fmt} from './core.js';
import {t,tr} from './i18n.js';
import {kaleidoN,curvedCalc,snellCalc,prismCalc,lensCalc,singleSlitCalc,gratingCalc,spectroCalc,youngCalc,thinFilmCalc,newtonCalc,lupCalc,LUP_STATE,microCalc,teleCalc,TELE_JENIS,obscuraCalc,OBS_KET} from './physics.js';

// Alamat Cloudflare Worker AXIOM AI (folder worker/). Kosong = pakai asisten lokal saja.
export const AI_URL='https://axiom-ai.andraizazi.workers.dev';

export const MODULES=[
 {tag:'MODUL 01',name:'Pemantulan Cahaya',icon:'mirrorFlat',orb:'reflection',pm:'#3ED6FF',p1:'#1a6fd4',p2:'#4fe0c8',live:true,
  desc:'Lima eksperimen bertahap: cermin datar, baur vs teratur, dua cermin bersudut, cermin cekung, dan cermin cembung — lengkap dengan ray diagram dan tabel data.',
  chips:['5 Eksperimen','Ray Diagram','Tabel Data']},
 {tag:'MODUL 02',name:'Pembiasan Cahaya',icon:'refract',orb:'refraction',pm:'#9D7BFF',p1:'#5b3cc4',p2:'#b18cff',live:true,
  desc:'Empat eksperimen optik pembiasan: Hukum Snellius & TIR, dispersi prisma, lensa cembung, dan lensa cekung dengan konstruksi sinar presisi.',
  chips:['4 Eksperimen','Hukum Snellius','Lensa Optik']},
 {tag:'MODUL 03',name:'Alat Optik',icon:'magnifier',orb:'instruments',pm:'#FFB547',p1:'#c4700f',p2:'#ffd27a',live:true,
  desc:'Penerapan optika pada alat optik: lup, mikroskop, teropong (bintang, bumi, panggung) dengan mode akomodasi mata, dan kamera obscura (lubang jarum).',
  chips:['4 Eksperimen','Lup · Mikroskop · Teropong · Obscura','Akomodasi Mata']},
 {tag:'MODUL 04',name:'Kisi Difraksi',icon:'diffract',orb:'diffraction',pm:'#41E8A5',p1:'#0f8f5e',p2:'#7de38a',live:true,
  desc:'Tiga eksperimen optik fisis: difraksi celah tunggal Fraunhofer, kisi difraksi monokromatik d·sinθ = mλ, dan spektrometer dispersi cahaya putih.',
  chips:['3 Eksperimen','d·sinθ = mλ','Profil Intensitas']},
 {tag:'MODUL 05',name:'Interferensi Cahaya',icon:'interfere',orb:'interference',pm:'#5EA0FF',p1:'#2b5fd9',p2:'#9ec3ff',live:true,
  desc:'Tiga eksperimen superposisi gelombang koheren: celah ganda Young Δy = λL/d, interferensi lapisan tipis, dan cincin Newton.',
  chips:['3 Eksperimen','Celah Ganda Young','Lapisan Tipis']}];

export const LASERS=[
 {id:'cyan',label:'Cyan 488nm',c1:'#3ED6FF',c2:'#2B8FD9'},
 {id:'emerald',label:'Emerald 532nm',c1:'#41E8A5',c2:'#2BD9C8'},
 {id:'ruby',label:'Ruby 694nm',c1:'#FF5C7A',c2:'#C22545'},
 {id:'violet',label:'Violet 405nm',c1:'#B48CFF',c2:'#7B4FD4'}];

export const EXPS={
 /* ==================== MODUL 01: PEMANTULAN CAHAYA ==================== */
 DATAR:{mod:0,name:'Pemantulan Cermin Datar',short:'DATAR',icon:'mirrorFlat',photon:false,
  params:[{k:'s',l:'Jarak benda s',min:1,max:10,step:.5,u:'m',d:5},
          {k:'h',l:'Tinggi benda h',min:.5,max:3,step:.1,u:'m',d:1.5},
          {k:'D',l:'Diameter cermin',min:60,max:220,step:10,u:'cm',d:120}],
  rays:'marginal',
  overlays:[['Titik Kedua (oranye)','titik2'],['Perpanjangan maya (dashed)','dash'],['Bayangan maya','img'],['Label teks','labels']],
  calc:{ins:[{k:'s',l:'s — jarak benda (m)',d:5},{k:'h',l:'h — tinggi benda (m)',d:1.5}],
   f:'s′ = s  ·  h′ = h  ·  bayangan: maya, tegak, sama besar',
   run:i=>[['Jarak bayangan s′',fmt(i.s,1)+' m (= s)'],['Tinggi bayangan h′',fmt(i.h,1)+' m (= h)'],['Sifat bayangan','maya, tegak, sama besar']]},
  tutorial:'Konstruksi presisi ala PhET: semua sinar berasal dari puncak lilin (A). Marginal = 2 sinar ke tepi cermin. Principal = sinar tegak lurus + sinar ke kaki cermin. Many = 9 sinar rapat. Aktifkan Titik Kedua untuk melihat titik di ujung bawah benda membentuk bayangannya sendiri (oranye).'},
 BAUR:{mod:0,name:'Pemantulan Baur vs Teratur',short:'BAUR',icon:'diffuse',photon:false,
  params:[{k:'i',l:'Sudut datang θᵢ',min:0,max:80,step:5,u:'°',d:35},
          {k:'rough',l:'Kekasaran permukaan',min:0,max:100,step:5,u:'%',d:30}],
  overlays:[['Partikel foton (amb)','amb'],['Jejak foton (trail)','trail']],
  calc:{ins:[{k:'i',l:'θᵢ (°)',d:35},{k:'rough',l:'Kekasaran (%)',d:30}],
   f:'θᵣ = θᵢ · sebaran Δθ ≈ 0,6 × kekasaran',
   run:i=>[['Sudut pantul θᵣ',fmt(i.i,0)+'° (θᵢ = θᵣ)'],['Sebaran pantul','±'+fmt(i.rough/100*60,0)+'°'],['Jenis permukaan',i.rough<10?'TERATUR (specular)':i.rough>60?'BAUR (difus)':'semi-baur']]},
  tutorial:'Permukaan licin memantulkan TERATUR (specular): seluruh berkas pantul menyatu searah, θᵢ = θᵣ. Permukaan kasar memantulkan BAUR (difus): tiap titik mikroskopis punya normal berbeda sehingga berkas menyebar.'},
 KALEIDO:{mod:0,name:'Dua Cermin Bersudut',short:'KALEIDO',icon:'kaleido',photon:false,
  params:[{k:'theta',l:'Sudut antar cermin θ',min:10,max:90,step:5,u:'°',d:45},
          {k:'dist',l:'Posisi benda dari poros',min:20,max:80,step:5,u:'%',d:45},
          {k:'hh',l:'Ukuran benda',min:20,max:60,step:5,u:'u',d:35}],
  overlays:[['Label bayangan','klabel']],
  calc:{ins:[{k:'theta',l:'θ (°)',d:45}],
   f:'n = 360/θ − 1 (benda pada garis bagi; 360/θ genap)',
   run:i=>[['Jumlah bayangan n',t('{n} buah',{n:kaleidoN(i.theta)})],['360/θ',fmt(360/i.theta,1)],['Aplikasi','kaleidoskop']]},
  tutorial:'Dua cermin membentuk sudut θ. Bayangan terakhir dari satu cermin menjadi benda bagi cermin lain sehingga jumlah bayangan berlipat sesuai n = 360/θ − 1.'},
 CEKUNG:{mod:0,name:'Pemantulan Cermin Cekung',short:'CEKUNG',icon:'mirrorConcave',photon:false,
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
     ['Bayangan',t(c.real?'nyata':'maya')+', '+t(c.tegak?'tegak':'terbalik')+', '+c.size]]}},
  tutorial:'Cermin cekung memiliki fokus nyata f = R/2. Jelajahi 5 zona benda: s<f maya tegak diperbesar; s=f pantulan sejajar; f<s<2f nyata terbalik diperbesar; s=2f nyata sama besar; s>2f nyata terbalik diperkecil.'},
 CEMBUNG:{mod:0,name:'Pemantulan Cermin Cembung',short:'CEMBUNG',icon:'mirrorConvex',photon:false,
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
  tutorial:'Cermin cembung memiliki F & R di belakang cermin. Bayangan selalu maya, tegak, diperkecil untuk posisi benda apa pun sehingga memperluas medan pandang.'},

 /* ==================== MODUL 02: PEMBIASAN CAHAYA ==================== */
 SNELLIUS:{mod:1,name:'Hukum Snellius & TIR',short:'SNELLIUS',icon:'refract',photon:false,
  params:[{k:'n1',l:'Indeks bias medium 1 (n₁)',min:1,max:2.5,step:.01,u:'',d:1.0},
          {k:'n2',l:'Indeks bias medium 2 (n₂)',min:1,max:2.5,step:.01,u:'',d:1.5},
          {k:'i',l:'Sudut datang θ₁',min:0,max:85,step:1,u:'°',d:45}],
  presets:[['default','Udara→Kaca','refract'],['air','Udara→Air','refract'],['tir','Kaca→Udara (TIR)','bolt'],['berlian','Berlian→Udara','target']],
  overlays:[['Busur sudut θ₁ & θ₂','arcs'],['Sinar pantul parsial','refl'],['Label medium & θc','labels'],['Partikel foton (amb)','amb']],
  calc:{ins:[{k:'n1',l:'n₁ — medium datang',d:1.0},{k:'n2',l:'n₂ — medium bias',d:1.5},{k:'i',l:'θ₁ — sudut datang (°)',d:45}],
   f:'n₁ · sin θ₁ = n₂ · sin θ₂  ·  sin θc = n₂ / n₁ (n₁ > n₂)',
   run:i=>{const c=snellCalc(i);
    return[['Sudut bias θ₂',c.tir?t('TIR (terpantul total)'):fmt(c.th2,2)+'°'],
     ['Sudut kritis θc',c.thC!==null?fmt(c.thC,2)+'°':t('Tidak ada (n₁ ≤ n₂)')],
     ['Arah pembelokan',c.tir?'Pemantulan internal total':c.n2>c.n1?'Mendekati garis normal':c.n2<c.n1?'Menjauhi garis normal':'Lurus tanpa pembiasan']]}},
  tutorial:'Hukum Snellius: n₁ sin θ₁ = n₂ sin θ₂. Ketika cahaya merambat dari medium kurang rapat ke lebih rapat (n₁ < n₂), sinar dibiaskan mendekati normal. Sebaliknya, jika n₁ > n₂ dan sudut datang θ₁ melebihi sudut kritis θc = arcsin(n₂/n₁), seluruh cahaya dipantulkan sempurna (Total Internal Reflection / TIR) — prinsip serat optik!'},

 PRISMA:{mod:1,name:'Pembiasan & Dispersi Prisma',short:'PRISMA',icon:'refract',photon:false,
  params:[{k:'beta',l:'Sudut pembias prisma β',min:30,max:75,step:5,u:'°',d:60},
          {k:'n',l:'Indeks bias kaca n',min:1.3,max:2.0,step:.02,u:'',d:1.52},
          {k:'i',l:'Sudut datang θ₁',min:10,max:80,step:1,u:'°',d:45}],
  overlays:[['Dispersi cahaya putih','disp'],['Garis normal bidang','arcs'],['Label sudut deviasi','labels']],
  calc:{ins:[{k:'beta',l:'β — sudut pembias (°)',d:60},{k:'n',l:'n — indeks bias kaca',d:1.52},{k:'i',l:'θ₁ — sudut datang (°)',d:45}],
   f:'δ = θ₁ + θ₂ − β  ·  δmin = 2 arcsin(n sin(β/2)) − β',
   run:i=>{const c=prismCalc(i);
    return[['Sudut bias dalam (r₁, r₂)',fmt(c.r1,1)+'°, '+fmt(c.r2,1)+'°'],
     ['Sudut keluar θ₂',c.tir?t('TIR di sisi keluar'):fmt(c.th2,2)+'°'],
     ['Sudut deviasi δ',c.tir?t('Terpantul internal'):fmt(c.dev,2)+'° (δmin = '+fmt(c.devMin,2)+'°)']]}},
  tutorial:'Berkas cahaya mengalami dua kali pembiasan pada sisi masuk dan sisi keluar prisma sehingga membelok sebesar sudut deviasi δ = θ₁ + θ₂ − β. Aktifkan overlay Dispersi cahaya putih untuk mengamati penguraian spektrum merah hingga ungu akibat perbedaan indeks bias tiap panjang gelombang.'},

 LENSA_CEMBUNG:{mod:1,name:'Pembiasan Lensa Cembung',short:'LENSA +',icon:'refract',photon:false,
  params:[{k:'f',l:'Jarak fokus f',min:2,max:14,step:.5,u:'m',d:6},
          {k:'s',l:'Jarak benda s',min:1,max:26,step:.5,u:'m',d:10},
          {k:'h',l:'Tinggi benda h',min:.5,max:4,step:.1,u:'m',d:1.5}],
  rays:'marginal',
  presets:[['default','Bebas','presetFree'],['lup','Lup (s < f)','presetFlashlight'],['kamera','Kamera (s > 2f)','presetTelescope']],
  overlays:[['Titik Kedua (oranye)','titik2'],['Perpanjangan maya (dashed)','dash'],
   ['Bayangan','img'],['Label teks','labels'],['Label titik F₁, F₂ & 2F','fclabel'],
   ['Zona I–III','zone'],['Noise pengukuran ±2%','noise']],
  calc:{ins:[{k:'f',l:'f — jarak fokus (m)',d:6},{k:'s',l:'s — jarak benda (m)',d:10},{k:'h',l:'h — tinggi benda (m)',d:1.5}],
   f:'1/f = 1/s + 1/s′  ·  M = −s′/s  ·  h′ = M·h',
   run:i=>{const c=lensCalc(i,false);
    if(c.inf)return[['f',fmt(i.f,2)+' m'],['s′','∞ (bayangan tak hingga)'],['Sinar bias','SEJAJAR — prinsip kolimator']];
    return[['s′',fmt(c.sPrime,2)+' m ('+t(c.real?'kanan lensa':'kiri lensa')+')'],['M = −s′/s',fmt(c.M,3)],
     ['Bayangan',t(c.real?'nyata':'maya')+', '+t(c.tegak?'tegak':'terbalik')+', '+c.size]]}},
  tutorial:'Lensa cembung (konvergen, f > 0) mengumpulkan sinar sejajar menuju titik fokus F₂ di sisi kanan lensa. Jika s > f terbentuk bayangan NYATA terbalik di kanan lensa; jika s < f terbentuk bayangan MAYA tegak diperbesar di kiri lensa (prinsip lup/kaca pembesar).'},

 LENSA_CEKUNG:{mod:1,name:'Pembiasan Lensa Cekung',short:'LENSA −',icon:'refract',photon:false,
  params:[{k:'f',l:'Jarak fokus |f|',min:2,max:14,step:.5,u:'m',d:6},
          {k:'s',l:'Jarak benda s',min:1,max:26,step:.5,u:'m',d:9},
          {k:'h',l:'Tinggi benda h',min:.5,max:4,step:.1,u:'m',d:1.5}],
  rays:'marginal',
  presets:[['default','Bebas','presetFree'],['miopi','Kacamata Miopi','presetCar']],
  overlays:[['Titik Kedua (oranye)','titik2'],['Perpanjangan maya (dashed)','dash'],
   ['Bayangan maya','img'],['Label teks','labels'],['Label titik F₁, F₂ & 2F','fclabel'],
   ['Noise pengukuran ±2%','noise']],
  calc:{ins:[{k:'f',l:'|f| — jarak fokus (m)',d:6},{k:'s',l:'s — jarak benda (m)',d:9},{k:'h',l:'h — tinggi benda (m)',d:1.5}],
   f:'1/(−f) = 1/s + 1/s′  ·  M = −s′/s',
   run:i=>{const c=lensCalc(i,true);
    return[['f (maya)',fmt(-c.fAbs,2)+' m'],['s′ (maya)',fmt(c.sPrime,2)+' m ('+t('kiri lensa')+')'],['M',fmt(c.M,3)],
     ['Bayangan','SELALU: maya, tegak, diperkecil']]}},
  tutorial:'Lensa cekung (divergen, f < 0) menyebarkan berkas sinar seolah-olah berasal dari titik fokus maya F₁ di depan lensa. Bayangan yang dihasilkan SELALU maya, tegak, dan diperkecil di depan lensa — dimanfaatkan pada kacamata penderita rabun jauh (miopi).'},

 /* ==================== MODUL 03: ALAT OPTIK (satuan cm) ==================== */
 LUP:{mod:2,name:'Lup (Kaca Pembesar)',short:'LUP',icon:'magnifier',photon:false,
  params:[{k:'f',l:'Jarak fokus lup f',min:2,max:15,step:.5,u:'cm',d:5},
          {k:'s',l:'Jarak benda s',min:1,max:15,step:.1,u:'cm',d:4.2},
          {k:'Sn',l:'Titik dekat mata Sn',min:15,max:40,step:1,u:'cm',d:25},
          {k:'h',l:'Tinggi benda h',min:.5,max:3,step:.1,u:'cm',d:1}],
  rays:'principal',
  overlays:[['Perpanjangan maya (dashed)','dash'],['Bayangan maya','img'],['Label teks','labels'],
   ['Label titik F & titik dekat PP','fclabel'],['Sudut pandang mata θ′','arcs']],
  calc:{ins:[{k:'f',l:'f — jarak fokus lup (cm)',d:5},{k:'Sn',l:'Sn — titik dekat mata (cm)',d:25},{k:'s',l:'s — jarak benda (cm)',d:4.2}],
   f:'Akomodasi maks.: M = Sn/f + 1  ·  Tanpa akomodasi: M = Sn/f  ·  Umum (s ≤ f): M = Sn/s',
   run:i=>{const c=lupCalc({f:i.f,Sn:i.Sn,s:i.s,ako:'bebas',h:1});
    return[['M akomodasi maksimum',fmt(c.Mmaks,2)+'× (s = '+fmt(c.Sn*c.f/(c.Sn+c.f),2)+' cm)'],
     ['M tanpa akomodasi',fmt(c.Mtanpa,2)+'× (s = f = '+fmt(c.f,2)+' cm)'],
     ['M pada s ini',c.Ma===null?'— (s > f)':fmt(c.Ma,2)+'×'],
     ['Keadaan mata',t(LUP_STATE[c.state])]]}},
  tutorial:'Lup adalah lensa cembung yang dipakai dengan benda di antara lensa dan titik fokus (s ≤ f), sehingga terbentuk bayangan maya, tegak, diperbesar. Pilih Mode Pengamatan: Akomodasi maksimum (bayangan tepat di titik dekat Sn) atau Tanpa akomodasi (benda di F, mata rileks). Perbesaran anguler M membandingkan sudut pandang bayangan dengan sudut pandang benda yang diletakkan di titik dekat tanpa lup.'},

 MIKROSKOP:{mod:2,name:'Mikroskop',short:'MIKROSKOP',icon:'microscope',photon:false,
  params:[{k:'fob',l:'Fokus objektif fob',min:.5,max:2,step:.1,u:'cm',d:1},
          {k:'fok',l:'Fokus okuler fok',min:2,max:8,step:.5,u:'cm',d:5},
          {k:'sob',l:'Jarak benda ke objektif sob',min:.6,max:3,step:.1,u:'cm',d:1.2},
          {k:'Sn',l:'Titik dekat mata Sn',min:15,max:40,step:1,u:'cm',d:25},
          {k:'h',l:'Tinggi benda h',min:.1,max:.5,step:.1,u:'cm',d:.2}],
  overlays:[['Bayangan objektif & bayangan akhir','img'],['Perpanjangan maya (dashed)','dash'],['Label teks','labels'],['Label titik fokus & titik dekat PP','fclabel']],
  calc:{ins:[{k:'fob',l:'fob — fokus objektif (cm)',d:1},{k:'fok',l:'fok — fokus okuler (cm)',d:5},{k:'sob',l:'sob — jarak benda (cm)',d:1.2},{k:'Sn',l:'Sn — titik dekat mata (cm)',d:25}],
   f:'Mob = s′ob/sob  ·  Tanpa akomodasi: M = Mob·Sn/fok, d = s′ob + fok  ·  Akomodasi maks.: M = Mob·(Sn/fok + 1), d = s′ob + sok',
   run:i=>{const a=microCalc({...i,ako:'tanpa'}),b=microCalc({...i,ako:'maks'});
    if(!a.ok)return[['Objektif','sob ≤ fob → tidak terbentuk bayangan nyata']];
    return[['s′ob · Mob',fmt(a.spob,2)+' cm · '+fmt(a.Mob,2)+'×'],
     ['Tanpa akomodasi',t('M = {m}× · d = {d} cm',{m:fmt(a.M,1),d:fmt(a.d,2)})],
     ['Akomodasi maksimum',t('M = {m}× · d = {d} cm',{m:fmt(b.M,1),d:fmt(b.d,2)})]]}},
  tutorial:'Mikroskop memakai dua lensa cembung. Objektif (fokus pendek) membentuk bayangan NYATA, terbalik, diperbesar di dalam tabung. Bayangan ini menjadi benda bagi okuler, yang bekerja seperti lup sehingga bayangan akhir MAYA, terbalik terhadap benda, dan sangat diperbesar. Perbesaran total M = Mob × Mok, dengan panjang tabung d = s′ob + sok.'},

 TEROPONG:{mod:2,name:'Teropong',short:'TEROPONG',icon:'telescope',photon:false,
  params:[{k:'fob',l:'Fokus objektif fob',min:20,max:100,step:5,u:'cm',d:50},
          {k:'fok',l:'Fokus okuler fok',min:2,max:10,step:.5,u:'cm',d:5},
          {k:'fp',l:'Fokus lensa pembalik fp (teropong bumi)',min:1,max:5,step:.5,u:'cm',d:2},
          {k:'Sn',l:'Titik dekat mata Sn',min:15,max:40,step:1,u:'cm',d:25},
          {k:'alpha',l:'Sudut pandang benda α',min:.5,max:3,step:.5,u:'°',d:1}],
  overlays:[['Bayangan antara & bayangan akhir','img'],['Perpanjangan maya (dashed)','dash'],['Label teks','labels'],['Label titik fokus & titik dekat PP','fclabel']],
  calc:{ins:[{k:'fob',l:'fob — fokus objektif (cm)',d:50},{k:'fok',l:'fok — fokus okuler (cm)',d:5},{k:'fp',l:'fp — fokus lensa pembalik (cm)',d:2},{k:'Sn',l:'Sn — titik dekat mata (cm)',d:25}],
   f:'Tanpa akomodasi: M = fob/fok  ·  Akomodasi maks.: M = fob/sok  ·  d bintang = fob + sok · d bumi = fob + 4fp + sok · d panggung = fob − |sok|',
   run:i=>['bintang','bumi','panggung'].map(j=>{const a=teleCalc({...i,jenis:j,ako:'tanpa'}),b=teleCalc({...i,jenis:j,ako:'maks'});
    return[t(TELE_JENIS[j]),a.ok?t('tanpa akomodasi: M = {m}×, d = {d} cm',{m:fmt(a.M,1),d:fmt(a.d,1)})+(b.ok?' · '+t('akomodasi maks.: M = {m}×, d = {d} cm',{m:fmt(b.M,1),d:fmt(b.d,1)}):''):t('tidak dapat dibentuk (fok ≥ fob)')]})},
  tutorial:'Teropong mengamati benda sangat jauh (di tak hingga) yang tampak dengan sudut pandang kecil α. Objektif (fokus panjang) membentuk bayangan di titik fokusnya; okuler memperbesar bayangan itu seperti lup. Perbesaran anguler M = fob/fok (tanpa akomodasi). Teropong bintang: bayangan terbalik. Teropong bumi: lensa pembalik membuat bayangan tegak, tabung lebih panjang 4fp. Teropong panggung (Galileo): okuler cekung, bayangan tegak, tabung pendek d = fob − fok.'},

 OBSCURA:{mod:2,name:'Kamera Obscura',short:'OBSCURA',icon:'camera',photon:false,
  params:[{k:'h',l:'Tinggi benda (lilin) h',min:5,max:30,step:1,u:'cm',d:15},
          {k:'s',l:'Jarak benda ke lubang s',min:20,max:200,step:5,u:'cm',d:60},
          {k:'sp',l:'Panjang kotak (lubang ke layar) s′',min:5,max:40,step:1,u:'cm',d:15},
          {k:'D',l:'Diameter lubang jarum D',min:.2,max:3,step:.1,u:'mm',d:1}],
  overlays:[['Sinar dari ujung benda','rays'],['Tampilan layar (diperbesar)','inset'],['Label teks','labels']],
  calc:{ins:[{k:'h',l:'h — tinggi benda (cm)',d:15},{k:'s',l:'s — jarak benda (cm)',d:60},{k:'sp',l:'s′ — panjang kotak (cm)',d:15},{k:'D',l:'D — diameter lubang (mm)',d:1}],
   f:'M = s′/s  ·  h′ = h·s′/s (terbalik)  ·  buram B ≈ D(s+s′)/s + 2,44λs′/D  ·  D_opt = √(2,44λ·s′·s/(s+s′)), λ = 550 nm',
   run:i=>{const c=obscuraCalc(i);return[
    ['M · h′',t('{m}× · {h} cm (terbalik)',{m:fmt(c.M,3),h:fmt(Math.abs(c.hp),2)})],
    [t('Buram B'),t('{b} mm (geometri {g} + difraksi {d})',{b:fmt(c.B,2),g:fmt(c.Bg,2),d:fmt(c.Bd,2)})],
    [t('D optimum'),fmt(c.Dopt,2)+' mm']]}},
  tutorial:'Kamera obscura adalah kotak gelap berlubang kecil. Cahaya dari setiap titik benda masuk lewat lubang dan merambat lurus ke layar, sehingga terbentuk bayangan nyata dan terbalik tanpa lensa. Ukuran bayangan h′ = h·s′/s. Lubang besar membuat bayangan terang tetapi buram; lubang terlalu kecil juga buram karena difraksi. Ada diameter lubang optimum yang paling tajam.'},

 /* ==================== MODUL 04: KISI DIFRAKSI ==================== */
 CELAH_TUNGGAL:{mod:3,name:'Difraksi Celah Tunggal',short:'CELAH 1',icon:'diffract',photon:false,
  params:[{k:'a',l:'Lebar celah a',min:.02,max:.30,step:.01,u:'mm',d:.08},
          {k:'lam',l:'Panjang gelombang λ',min:400,max:700,step:5,u:'nm',d:532},
          {k:'L',l:'Jarak celah ke layar L',min:.5,max:3.0,step:.1,u:'m',d:1.5}],
  presets:[['default','Hijau 532nm','refract'],['merah','Merah 650nm','bolt'],['celah_sempit','Celah Sempit','target']],
  overlays:[['Kurva intensitas I(y)','inten'],['Garis orde gelap p','orders'],['Label jarak & sudut','labels']],
  calc:{ins:[{k:'a',l:'a — lebar celah (mm)',d:.08},{k:'lam',l:'λ — panjang gelombang (nm)',d:532},{k:'L',l:'L — jarak ke layar (m)',d:1.5}],
   f:'a · sin θ = p · λ (pita gelap ke-p)  ·  Lebar terang pusat = 2 y₁',
   run:i=>{const c=singleSlitCalc(i);
    if(c.th1===null)return[['Sudut gelap ke-1 θ₁','Tidak terbentuk (λ ≥ a)'],['Pola layar','Difraksi melebar penuh (180°)']];
    return[['Sudut gelap ke-1 θ₁',fmt(c.th1,2)+'°'],['Jarak gelap ke-1 y₁',fmt(c.y1_mm,2)+' mm'],
     ['Lebar terang pusat (2y₁)',t('{w} mm (maks p = {p})',{w:fmt(c.width_mm,2),p:c.pMax})]]}},
  tutorial:'Ketika berkas laser melewati celah tunggal sempit berukuran a, muka gelombang melentur dan membentuk pola pita terang pusat yang lebar diapit pita-pita gelap (a sin θ = p λ). Semakin sempit lebar celah a, semakin lebar pita terang pusat yang terbentuk di layar.'},

 KISI_DIFRAKSI:{mod:3,name:'Kisi Difraksi Monokromatik',short:'KISI',icon:'diffract',photon:false,
  params:[{k:'N',l:'Kerapatan kisi N',min:100,max:1000,step:50,u:'grs/mm',d:300},
          {k:'lam',l:'Panjang gelombang λ',min:400,max:700,step:5,u:'nm',d:532},
          {k:'L',l:'Jarak kisi ke layar L',min:.5,max:3.0,step:.1,u:'m',d:1.2}],
  presets:[['default','300 grs/mm','diffract'],['kisi100','100 grs/mm','refract'],['kisi600','600 grs/mm','bolt'],['violet','Violet 405nm','target']],
  overlays:[['Kurva puncak intensitas','inten'],['Label orde m & sudut θₘ','labels'],['Busur sudut θ₁','arcs']],
  calc:{ins:[{k:'N',l:'N — kerapatan kisi (garis/mm)',d:300},{k:'lam',l:'λ — panjang gelombang (nm)',d:532},{k:'L',l:'L — jarak ke layar (m)',d:1.2}],
   f:'d = 1 / N  ·  d · sin θₘ = m · λ  ·  yₘ = L · tan θₘ',
   run:i=>{const c=gratingCalc(i);
    const o1=c.orders[1];
    return[['Konstanta kisi d',fmt(c.d_um,2)+' μm ('+fmt(c.d_m*1e6,2)+'×10⁻⁶ m)'],
     ['Orde 1 (θ₁ · y₁)',o1?fmt(o1.th,2)+'° · '+fmt(o1.y_cm,2)+' cm':t('Tidak terbentuk')],
     ['Orde maksimum m_max',t('m = {m} orde terang',{m:c.mMax})]]}},
  tutorial:'Kisi difraksi memiliki ratusan celah sejajar per milimeter (d = 1/N). Interferensi konstruktif antar ribuan celah menghasilkan titik-titik terang sangat tajam pada sudut d sin θₘ = m λ. Ubah kerapatan kisi N atau panjang gelombang λ untuk mengukur jarak antar orde.'},

 SPEKTROMETER_KISI:{mod:3,name:'Spektrometer & Dispersi Kisi',short:'SPEKTRO',icon:'diffract',photon:false,
  params:[{k:'N',l:'Kerapatan kisi N',min:100,max:800,step:50,u:'grs/mm',d:300},
          {k:'L',l:'Jarak kisi ke layar L',min:.5,max:2.5,step:.1,u:'m',d:1.0},
          {k:'mOrd',l:'Orde spektrum m',min:1,max:3,step:1,u:'',d:1}],
  presets:[['default','Orde 1 (300 grs/mm)','diffract'],['orde2','Orde 2 (Dispersi Lebar)','bolt'],['kisi600_sp','Kisi Resolusi Tinggi','target']],
  overlays:[['Tampilkan spektrum orde lain','multiord'],['Label panjang gelombang','labels'],['Garis ukur lebar pita Δy','arcs']],
  calc:{ins:[{k:'N',l:'N — kerapatan kisi (garis/mm)',d:300},{k:'L',l:'L — jarak ke layar (m)',d:1.0},{k:'mOrd',l:'m — orde spektrum',d:1}],
   f:'d · sin θ(λ) = m · λ  ·  Lebar pita Δy = y_merah − y_ungu',
   run:i=>{const c=spectroCalc(i);
    return[['Sudut Ungu → Merah',c.fullVis?fmt(c.vLine.th,2)+'° → '+fmt(c.rLine.th,2)+'°':t('Terpotong (> 90°)')],
     ['Lebar spektrum Δy',c.fullVis?fmt(c.dy_cm,2)+' cm':t('Sebagian di luar layar')],
     ['Status tumpang tindih',c.overlap?t('Tumpang tindih dengan orde {m}',{m:c.mOrd+1}):t('Terpisah bersih')]]}},
  tutorial:'Berbeda dengan prisma yang membelokkan ungu lebih besar daripada merah, pada kisi difraksi sudut belok sebanding dengan panjang gelombang (sin θ = mλ/d) sehingga warna MERAH dibelokkan paling jauh dari terang pusat (orde 0) dan UNGU paling dekat.'},

 /* ==================== MODUL 05: INTERFERENSI CAHAYA ==================== */
 CELAH_GANDA:{mod:4,name:'Interferensi Celah Ganda Young',short:'YOUNG',icon:'interfere',photon:false,
  params:[{k:'d',l:'Jarak antar celah d',min:.05,max:.50,step:.01,u:'mm',d:.20},
          {k:'lam',l:'Panjang gelombang λ',min:400,max:700,step:5,u:'nm',d:532},
          {k:'L',l:'Jarak celah ke layar L',min:.5,max:3.0,step:.1,u:'m',d:1.5}],
  presets:[['default','Hijau 532nm','interfere'],['merah_yg','Merah 650nm','bolt'],['celah_rapat','Celah Rapat (d=0,1mm)','target']],
  overlays:[['Muka gelombang superposisi','waves'],['Kurva intensitas cos²','inten'],['Label frinji terang & gelap','labels']],
  calc:{ins:[{k:'d',l:'d — jarak antar celah (mm)',d:.20},{k:'lam',l:'λ — panjang gelombang (nm)',d:532},{k:'L',l:'L — jarak ke layar (m)',d:1.5}],
   f:'Δy = (λ · L) / d  ·  Terang: y = m·Δy  ·  Gelap: y = (m − ½)·Δy',
   run:i=>{const c=youngCalc(i);
    return[['Jarak antar frinji Δy',fmt(c.dy_mm,2)+' mm'],['Terang ke-1 (y₁)',fmt(c.dy_mm,2)+' mm (θ₁ = '+fmt(c.th1,3)+'°)'],
     ['Gelap ke-1 (y_g1)',fmt(c.dy_mm*0.5,2)+' mm']]}},
  tutorial:'Eksperimen celah ganda Thomas Young membuktikan sifat gelombang cahaya. Dua berkas koheren dari celah S₁ dan S₂ yang terpisah sejauh d saling berinterferensi di layar membentuk pita terang-gelap berjarak seragam Δy = λL/d.'},

 LAPISAN_TIPIS:{mod:4,name:'Interferensi Lapisan Tipis',short:'THIN FILM',icon:'interfere',photon:false,
  params:[{k:'nf',l:'Indeks bias lapisan n',min:1.20,max:2.20,step:.02,u:'',d:1.33},
          {k:'d',l:'Ketebalan lapisan d',min:50,max:800,step:10,u:'nm',d:300},
          {k:'lam',l:'Panjang gelombang λ',min:400,max:700,step:5,u:'nm',d:532},
          {k:'i',l:'Sudut datang θ₁',min:0,max:60,step:2,u:'°',d:15}],
  presets:[['default','Gelembung Sabun (n=1,33)','interfere'],['minyak','Lapisan Minyak (n=1,46)','refract'],['anti_refleksi','Anti-Refleksi MgF₂','target']],
  overlays:[['Gelombang pantul Sinar 1 & 2','waves'],['Busur sudut datang & bias','arcs'],['Label beda lintasan optik','labels']],
  calc:{ins:[{k:'nf',l:'n — indeks bias lapisan',d:1.33},{k:'d',l:'d — tebal lapisan (nm)',d:300},{k:'lam',l:'λ — panjang gelombang (nm)',d:532},{k:'i',l:'θ₁ — sudut datang (°)',d:15}],
   f:'ΔL = 2 n d cos r  ·  Terang: 2nd cos r = (m + ½)λ  ·  Gelap: 2nd cos r = mλ',
   run:i=>{const c=thinFilmCalc(i);
    return[['Beda lintasan optik 2nd cos r',fmt(c.opd_nm,1)+' nm ('+fmt(c.orderRatio,2)+' λ)'],
     ['Intensitas pantul relatif',t('{i}% (sudut bias r = {r}°)',{i:fmt(c.relInt*100,0),r:fmt(c.r_deg,1)})],
     ['Status interferensi',c.state]]}},
  tutorial:'Cahaya yang mengenai lapisan tipis (seperti gelembung sabun di udara) sebagian dipantulkan di permukaan atas (mengalami pembalikan fase π) dan sebagian masuk lalu dipantulkan di permukaan bawah. Selisih lintasan optik 2nd cos r menentukan apakah kedua gelombang saling menguatkan (warna cerah) atau meniadakan (gelap/anti-refleksi).'},

 CINCIN_NEWTON:{mod:4,name:'Interferensi Cincin Newton',short:'NEWTON',icon:'interfere',photon:false,
  params:[{k:'R',l:'Radius lensa plan-konveks R',min:.5,max:4.0,step:.1,u:'m',d:1.5},
          {k:'lam',l:'Panjang gelombang λ',min:400,max:700,step:5,u:'nm',d:532},
          {k:'n',l:'Indeks bias medium celah n',min:1.00,max:1.50,step:.01,u:'',d:1.00}],
  presets:[['default','Celah Udara (n=1,00)','interfere'],['celah_air','Celah Air (n=1,33)','refract'],['lensa_landai','Lensa Landai (R=3,0m)','target']],
  overlays:[['Garis ukur jari-jari rₘ','orders'],['Kurva intensitas radial I(r)','inten'],['Label orde cincin gelap','labels']],
  calc:{ins:[{k:'R',l:'R — radius kelengkungan lensa (m)',d:1.5},{k:'lam',l:'λ — panjang gelombang (nm)',d:532},{k:'n',l:'n — indeks bias celah',d:1.00}],
   f:'r_gelap,m = √(m · λ · R / n)  ·  r_terang,m = √((m − ½) · λ · R / n)',
   run:i=>{const c=newtonCalc(i);
    return[['Jari-jari gelap ke-1 (r₁)',fmt(c.rDark1_mm,2)+' mm'],['Jari-jari gelap ke-2 (r₂)',fmt(c.rDark2_mm,2)+' mm'],
     ['Jari-jari terang ke-1 (r_t1)',t('{r} mm (pusat = GELAP)',{r:fmt(c.rBright1_mm,2)})]]}} ,
  tutorial:'Ketika lensa plan-konveks diletakkan di atas kaca datar, terbentuk lapisan udara tipis berbentuk baji melingkar. Pemantulan di pelat bawah mengalami loncatan fase π sehingga titik sentuh pusat (d = 0) tampak GELAP, dikelilingi cincin-cincin gelap dan terang konsentris dengan rₘ = √(mλR/n).'}
};
export const EXPIDS=Object.keys(EXPS);
tr(MODULES);tr(LASERS);tr(EXPS);

export const LKPD={
 DATAR:{minRows:3,steps:[
  {t:'1 · Identifikasi Variabel & Sinar',d:'Buka panel Parameter, ubah Mode Sinar ke Principal, lalu geser jarak benda s dan tinggi h. Amati titik temu perpanjangan sinar putus-putus di belakang cermin.'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Atur 3 nilai jarak benda s berbeda (mis. 2 m, 5 m, 8 m). Tekan Catat Data setiap kali mengubah s untuk merekam minimal 3 baris ke Tabel Data.'},
  {t:'3 · Analisis & Verifikasi',d:'Buka panel Grafik dan Data di sisi kanan. Bandingkan s dengan s′ serta h dengan h′, lalu simpulkan sifat bayangan cermin datar.'}
 ]},
 BAUR:{minRows:3,steps:[
  {t:'1 · Orientasi Permukaan',d:'Buka panel Parameter, geser Kekasaran permukaan dari 0% (licin) ke 100% (kasar) pada sudut datang θᵢ tetap. Amati perubahan penyebaran sinar pantul.'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Rekam pada kekasaran 0%, 50%, dan 100% untuk membandingkan sebaran sudut pantul pada Tabel Data.'},
  {t:'3 · Analisis & Aplikasi',d:'Periksa grafik kekasaran vs sebaran sudut di panel Grafik. Mengapa kertas dapat dilihat dari segala arah tetapi tidak membentuk bayangan seperti cermin?'}
 ]},
 KALEIDO:{minRows:3,steps:[
  {t:'1 · Eksplorasi Sudut Cermin',d:'Buka panel Parameter dan geser sudut antar cermin θ dari 90° menuju 30°. Amati pertambahan jumlah bayangan melingkar di sekitar poros.'},
  {t:'2 · Pengumpulan Data (3 Sudut)',d:'Uji dan tekan Catat Data pada θ = 90°, θ = 60°, dan θ = 45° untuk mencatat hubungan θ dengan jumlah bayangan n.'},
  {t:'3 · Verifikasi Persamaan',d:'Cocokkan data tabelmu di panel Data dengan rumus n = (360°/θ) − 1. Apa yang terjadi bila dua cermin dipasang sejajar (θ → 0°)?'}
 ]},
 CEKUNG:{minRows:4,steps:[
  {t:'1 · Eksplorasi 5 Zona Benda',d:'Pilih Mode Sinar Principal. Geser jarak benda s melewati titik fokus F (s < f, s = f, f < s < 2f, s > 2f) dan amati perubahan nyata/maya serta orientasi bayangan.'},
  {t:'2 · Pengumpulan Data (4 Zona)',d:'Rekam minimal 4 posisi benda s pada zona berbeda (termasuk s < f dan s > 2f) agar terpetakan di grafik 1/s vs 1/s′.'},
  {t:'3 · Analisis Grafik & Aplikasi',d:'Buka panel Grafik untuk memeriksa kelinieran 1/s + 1/s′ = 1/f, lalu uji preset Reflektor dan Teleskop di panel Parameter.'}
 ]},
 CEMBUNG:{minRows:3,steps:[
  {t:'1 · Pengamatan Sifat Bayangan',d:'Buka panel Parameter, aktifkan Mode Sinar Principal, lalu geser jarak benda s dari dekat (1 m) hingga jauh (20 m). Amati posisi perpotongan sinar maya.'},
  {t:'2 · Pengumpulan Data (3 Jarak)',d:'Rekam pada 3 variasi jarak benda s berbeda untuk menguji konsistensi sifat bayangan cermin cembung.'},
  {t:'3 · Analisis Bidang Pandang',d:'Buka panel Grafik & Data, pastikan s′ selalu bernilai negatif (maya) dan |M| < 1, lalu uji preset Spion di panel Parameter.'}
 ]},
 SNELLIUS:{minRows:4,steps:[
  {t:'1 · Pembiasan Medium Rapat',d:'Atur n₁ = 1.00 (Udara) dan n₂ = 1.50 (Kaca). Geser sudut datang θ₁ dari 15° hingga 75° dan amati bagaimana sinar dibiaskan mendekati garis normal.'},
  {t:'2 · Eksplorasi Sudut Kritis & TIR',d:'Pilih preset Kaca→Udara (n₁ = 1.50, n₂ = 1.00). Naikkan θ₁ perlahan melewati θc ≈ 41.8° hingga terjadi Pemantulan Internal Total (TIR).'},
  {t:'3 · Verifikasi Grafik Snellius',d:'Catat minimal 4 variasi sudut, lalu buka panel Grafik untuk memverifikasi kelinieran hubungan sin θ₁ terhadap sin θ₂.'}
 ]},
 PRISMA:{minRows:3,steps:[
  {t:'1 · Pembelokan Dua Bidang',d:'Atur sudut pembias β = 60° dan n = 1.52. Geser sudut datang θ₁ dari 25° hingga 70° dan amati perubahan sudut deviasi δ.'},
  {t:'2 · Pencarian Deviasi Minimum',d:'Catat data pada beberapa sudut datang (mis. 35°, 48°, 65°) untuk menemukan sudut datang yang menghasilkan deviasi terkecil (δmin).'},
  {t:'3 · Pengamatan Dispersi Spektrum',d:'Aktifkan overlay Dispersi cahaya putih di panel Parameter dan amati urutan pembelokan warna merah hingga ungu.'}
 ]},
 LENSA_CEMBUNG:{minRows:4,steps:[
  {t:'1 · Eksplorasi Zona Lensa Positif',d:'Pilih Mode Sinar Principal. Geser jarak benda s melewati titik fokus F₁ (s < f, f < s < 2f, s > 2f) dan amati perpindahan posisi bayangan.'},
  {t:'2 · Pengumpulan Data (4 Posisi)',d:'Catat minimal 4 posisi benda pada jarak berbeda (termasuk s < f untuk mode Lup) agar terpetakan di grafik 1/s vs 1/s′.'},
  {t:'3 · Verifikasi Persamaan Lensa',d:'Buka panel Grafik & Data untuk memverifikasi 1/s + 1/s′ = 1/f dan perbesaran M = −s′/s.'}
 ]},
 LUP:{minRows:3,steps:[
  {t:'1 · Dua Cara Memakai Lup',d:'Di panel Parameter, pilih Mode Pengamatan Akomodasi maksimum lalu Tanpa akomodasi. Amati letak bayangan maya terhadap titik dekat PP dan perubahan perbesaran M.'},
  {t:'2 · Pengumpulan Data (3 Lup)',d:'Pada mode Tanpa akomodasi, catat data untuk 3 jarak fokus f berbeda (mis. 2,5 cm, 5 cm, 10 cm). Ulangi pada mode Akomodasi maksimum.'},
  {t:'3 · Analisis Perbesaran',d:'Buka panel Grafik & Data. Bandingkan M dengan Sn/f dan Sn/f + 1. Mengapa lup dengan f kecil menghasilkan perbesaran lebih besar, dan mode mana yang lebih nyaman untuk mata?'}
 ]},
 MIKROSKOP:{minRows:3,steps:[
  {t:'1 · Dua Tahap Pembesaran',d:'Amati bayangan objektif (nyata, terbalik) di dalam tabung, lalu bayangan akhir yang dibentuk okuler. Ganti Mode Pengamatan dan perhatikan perubahan panjang tabung d.'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Catat data untuk 3 jarak benda sob berbeda (mis. 1,1 cm, 1,2 cm, 1,5 cm) dengan fob = 1 cm. Amati perubahan Mob dan perbesaran total M.'},
  {t:'3 · Analisis Perbesaran Total',d:'Buka panel Grafik & Data. Periksa bahwa M = Mob × Mok. Mengapa benda harus diletakkan sedikit di luar fokus objektif, dan apa pengaruh fokus okuler terhadap M?'}
 ]},
 OBSCURA:{minRows:3,steps:[
  {t:'1 · Bayangan Terbalik',d:'Amati sinar dari ujung atas dan bawah lilin yang bersilangan di lubang jarum. Mengapa bayangan di layar terbalik?'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Ubah jarak benda s (mis. 40, 60, 120 cm) dengan s′ tetap, lalu catat data. Bandingkan tinggi bayangan h′ dengan h·s′/s.'},
  {t:'3 · Ketajaman & Ukuran Lubang',d:'Geser diameter lubang D dari besar ke kecil sambil melihat Tampilan layar dan grafik B–D. Tentukan D yang paling tajam dan jelaskan peran difraksi.'}
 ]},
 TEROPONG:{minRows:3,steps:[
  {t:'1 · Tiga Jenis Teropong',d:'Pilih Jenis Teropong bintang, bumi, lalu panggung. Amati arah bayangan akhir (tegak/terbalik), letak lensa pembalik, dan perubahan panjang teropong d.'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Pada mode Tanpa akomodasi, catat data untuk 3 pasangan fob dan fok berbeda (mis. fob = 50 cm dengan fok = 2,5 cm, 5 cm, 10 cm).'},
  {t:'3 · Analisis Perbesaran & Panjang',d:'Buka panel Grafik & Data. Periksa M = fob/fok dan bandingkan panjang ketiga jenis teropong. Mengapa teropong bintang tidak memerlukan bayangan tegak?'}
 ]},
 LENSA_CEKUNG:{minRows:3,steps:[
  {t:'1 · Sifat Sinar Divergen',d:'Pilih Mode Sinar Principal dan geser jarak benda s dari dekat hingga jauh. Amati arah sinar bias yang menyebar dan perpanjangan putus-putusnya di depan lensa.'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Catat minimal 3 variasi jarak benda s berbeda ke dalam Tabel Data.'},
  {t:'3 · Analisis Kacamata Miopi',d:'Periksa panel Grafik & Data, pastikan s′ selalu negatif (maya di depan lensa) dan 0 < M < 1, lalu uji preset Kacamata Miopi.'}
 ]},
 CELAH_TUNGGAL:{minRows:3,steps:[
  {t:'1 · Pengaruh Lebar Celah a',d:'Buka panel Parameter, geser lebar celah a dari 0.25 mm menuju 0.03 mm pada λ = 532 nm tetap. Amati melebarnya pita terang pusat pada layar.'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Rekam minimal 3 variasi lebar celah a (mis. 0.05 mm, 0.10 mm, 0.20 mm) menggunakan tombol Catat Data.'},
  {t:'3 · Analisis Hubungan 1/a vs y₁',d:'Buka panel Grafik & Data untuk memverifikasi bahwa jarak pita gelap pertama y₁ berbanding terbalik dengan lebar celah a.'}
 ]},
 KISI_DIFRAKSI:{minRows:3,steps:[
  {t:'1 · Identifikasi Konstanta Kisi',d:'Atur kerapatan kisi N = 300 garis/mm (d = 3,33 μm) dan λ = 532 nm. Amati posisi titik terang orde m = 0, ±1, ±2 pada layar.'},
  {t:'2 · Pengukuran Berbagai Kisi & Warna',d:'Uji dan tekan Catat Data pada N = 100, 300, dan 600 garis/mm (atau ganti panjang gelombang λ ke merah 650 nm dan biru 450 nm).'},
  {t:'3 · Verifikasi Hukum Kisi d·sinθ = mλ',d:'Buka panel Grafik untuk memeriksa kelinieran sin θₘ terhadap orde m, lalu bandingkan nilai λ dengan hasil kalkulator Solver.'}
 ]},
 SPEKTROMETER_KISI:{minRows:3,steps:[
  {t:'1 · Pengamatan Dispersi Cahaya Putih',d:'Amati urutan spektrum warna pada orde m = 1. Perhatikan warna mana yang paling dekat dengan terang pusat (ungu) dan paling jauh (merah).'},
  {t:'2 · Variasi Kerapatan Kisi & Orde',d:'Catat data pada m = 1 dan m = 2 untuk N = 300 garis/mm, lalu ubah ke N = 600 garis/mm untuk mengamati pelebaran pita spektrum Δy.'},
  {t:'3 · Analisis Tumpang Tindih Orde',d:'Periksa pada orde ke berapa spektrum merah orde m mulai bertumpuk dengan spektrum ungu orde m + 1.'}
 ]},
 CELAH_GANDA:{minRows:3,steps:[
  {t:'1 · Eksplorasi Jarak Antar Celah d',d:'Buka panel Parameter, ubah jarak antar celah d dari 0.10 mm hingga 0.40 mm pada λ = 532 nm dan L = 1.5 m tetap. Amati perubahan kerapatan pita terang-gelap.'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Catat minimal 3 variasi jarak celah d (atau variasi panjang gelombang λ) menggunakan tombol Catat Data.'},
  {t:'3 · Verifikasi Persamaan Δy = λL/d',d:'Buka panel Grafik & Data untuk memverifikasi kelinieran jarak frinji Δy terhadap 1/d.'}
 ]},
 LAPISAN_TIPIS:{minRows:3,steps:[
  {t:'1 · Pengaruh Ketebalan Lapisan d',d:'Atur indeks bias lapisan n = 1.33 (gelembung sabun) dan geser tebal lapisan d dari 100 nm ke 600 nm. Amati perubahan fase gelombang pantul Sinar 1 dan Sinar 2.'},
  {t:'2 · Pengumpulan Data (3 Ketebalan)',d:'Rekam pada 3 ketebalan lapisan berbeda (saat interferensi konstruktif/terang dan destruktif/gelap) ke Tabel Data.'},
  {t:'3 · Analisis Lapisan Anti-Refleksi',d:'Uji preset Anti-Refleksi MgF₂ dan amati bagaimana ketebalan seperempat panjang gelombang (d = λ / 4n) meredam pantulan.'}
 ]},
 CINCIN_NEWTON:{minRows:3,steps:[
  {t:'1 · Pengamatan Pola Konsentris',d:'Amati bagian pusat Cincin Newton yang tampak gelap, lalu geser radius kelengkungan lensa R dari 0.5 m ke 3.5 m.'},
  {t:'2 · Pengumpulan Data (3 Radius)',d:'Catat minimal 3 variasi radius lensa R (atau ubah medium celah ke Air n = 1.33) menggunakan tombol Catat Data.'},
  {t:'3 · Verifikasi Hukum r₁² ∝ R',d:'Buka panel Grafik & Data untuk memeriksa kelinieran kuadrat jari-jari cincin gelap pertama r₁² terhadap radius lensa R.'}
 ]}
};

export const CONCEPT={
 DATAR:'Hukum pemantulan: sinar datang, normal, dan sinar pantul satu bidang; θᵢ = θᵣ diukur dari normal. Pada cermin datar bayangan bersifat MAYA: tegak, sama besar, dengan s′ = s dan h′ = h.',
 BAUR:'Pemantulan teratur (specular) pada permukaan licin → arah pantul seragam, gambar terbentuk. Pemantulan baur (difus) pada permukaan kasar → sinar menyebar, tak ada gambar, tapi benda terlihat dari segala arah.',
 CEKUNG:'Cermin cekung: f = R/2. Lima zona benda: s<f → maya tegak diperbesar; s=f → pantulan sejajar; f<s<2f → nyata terbalik diperbesar; s=2f → nyata sama besar; s>2f → nyata terbalik diperkecil.',
 CEMBUNG:'Cermin cembung: f maya (−R/2). Bayangan SELALU maya, tegak, diperkecil untuk posisi apa pun → medan pandang luas (spion).',
 KALEIDO:'Dua cermin bersudut θ: bayangan terakhir pada satu cermin menjadi benda bagi cermin lain → n = 360/θ − 1 bayangan (bila 360/θ genap).',
 SNELLIUS:'Hukum Snellius: n₁ sin θ₁ = n₂ sin θ₂. Perbandingan indeks bias menentukan kelajuan cahaya v = c/n dan arah pembelokan sinar. Jika n₁ > n₂ dan θ₁ > θc = arcsin(n₂/n₁), terjadi pemantulan internal total (TIR).',
 PRISMA:'Prisma membiaskan cahaya dua kali sehingga menghasilkan sudut deviasi δ = θ₁ + θ₂ − β. Karena indeks bias bergantung panjang gelombang (dispersi), cahaya putih terurai menjadi spektrum warna.',
 LENSA_CEMBUNG:'Lensa cembung bersifat konvergen (f > 0). Sinar sejajar sumbu utama dibiaskan melalui titik fokus F₂. Bayangan nyata terbentuk di kanan lensa (s > f), sedangkan bayangan maya diperbesar terbentuk di kiri lensa (s < f).',
 LENSA_CEKUNG:'Lensa cekung bersifat divergen (f < 0). Sinar sejajar sumbu utama dibiaskan menyebar seolah berasal dari fokus depan F₁. Bayangan selalu maya, tegak, dan diperkecil di depan lensa.',
 LUP:'Lup adalah lensa cembung dengan benda di antara lensa dan fokus (s ≤ f) sehingga bayangan maya, tegak, diperbesar. Perbesaran anguler M = Sn/s dengan Sn titik dekat mata (25 cm untuk mata normal). Akomodasi maksimum (bayangan di titik dekat): M = Sn/f + 1. Tanpa akomodasi (benda di F, bayangan di tak hingga, mata rileks): M = Sn/f.',
 MIKROSKOP:'Mikroskop: objektif (fob kecil) dengan benda sedikit di luar fokus (fob < sob < 2fob) membentuk bayangan nyata, terbalik, diperbesar, Mob = s′ob/sob. Okuler berfungsi sebagai lup. Tanpa akomodasi: Mok = Sn/fok, d = s′ob + fok. Akomodasi maksimum: Mok = Sn/fok + 1, d = s′ob + sok. Perbesaran total M = Mob × Mok; bayangan akhir maya dan terbalik terhadap benda.',
 TEROPONG:'Teropong mengamati benda di tak hingga. Objektif membentuk bayangan di titik fokusnya, okuler berfungsi sebagai lup. Perbesaran anguler tanpa akomodasi M = fob/fok, akomodasi maksimum M = fob/sok. Teropong bintang: d = fob + fok, bayangan terbalik. Teropong bumi: lensa pembalik (fp) membalik bayangan sehingga tegak, d = fob + 4fp + fok. Teropong panggung (Galileo): okuler cekung, bayangan tegak, d = fob − fok.',
 OBSCURA:'Kamera obscura (kamera lubang jarum) membentuk bayangan nyata dan terbalik karena cahaya merambat lurus melalui lubang kecil. Perbesaran M = s′/s, tinggi bayangan h′ = h·s′/s. Lubang berdiameter D menghasilkan bercak buram geometri D(s+s′)/s; lubang yang terlalu kecil menimbulkan buram difraksi ≈ 2,44λs′/D. Diameter optimum D_opt = √(2,44λ·s′·s/(s+s′)). Lubang lebih besar membuat bayangan lebih terang (∝ D²).',
 CELAH_TUNGGAL:'Difraksi celah tunggal Fraunhofer terjadi akibat superposisi gelombang sekunder Huygens di dalam celah selebar a. Pita gelap ke-p memenuhi a sin θ = p λ, dengan terang pusat selebar 2y₁ = 2λL/a.',
 KISI_DIFRAKSI:'Kisi difraksi terdiri atas banyak celah sejajar dengan jarak antar celah d = 1/N. Interferensi konstruktif menghasilkan garis terang tajam pada sudut d sin θₘ = m λ (m = 0, 1, 2, ...).',
 SPEKTROMETER_KISI:'Kisi difraksi menguraikan cahaya polikromatik berdasarkan persamaan sin θ = mλ/d. Karena sudut belok berbanding lurus dengan λ, cahaya merah (λ besar) dibelokkan lebih jauh dibanding cahaya ungu (λ kecil).',
 CELAH_GANDA:'Interferensi celah ganda Young memadukan dua gelombang cahaya koheren dari celah terpisah sejauh d. Pita terang-gelap berjarak seragam Δy = λL/d terbentuk pada layar berjarak L.',
 LAPISAN_TIPIS:'Interferensi lapisan tipis terjadi akibat superposisi pantulan permukaan atas dan bawah lapisan (beda lintasan optik 2nd cos r) disertai pembalikan fase π pada batas medium lebih rapat.',
 CINCIN_NEWTON:'Cincin Newton terbentuk oleh lapisan udara tipis di antara lensa plan-konveks beradius R dan pelat kaca datar. Pusatnya gelap akibat pembalikan fase π, dengan jari-jari cincin gelap rₘ = √(mλR/n).'};

tr(LKPD);tr(CONCEPT);

export const DEF={
 DATAR:{s:5,h:1.5,D:120,rays:'marginal'},
 BAUR:{i:35,rough:30},
 CEKUNG:{R:8,s:12,h:1,rays:'marginal'},
 CEMBUNG:{R:8,s:6,h:1,rays:'marginal'},
 KALEIDO:{theta:45,dist:45,hh:35},
 SNELLIUS:{n1:1.0,n2:1.5,i:45},
 PRISMA:{beta:60,n:1.52,i:45},
 LENSA_CEMBUNG:{f:6,s:10,h:1.5,rays:'marginal'},
 LENSA_CEKUNG:{f:6,s:9,h:1.5,rays:'marginal'},
 LUP:{f:5,s:4.2,Sn:25,h:1,ako:'bebas',rays:'principal'},
 MIKROSKOP:{fob:1,fok:5,sob:1.2,Sn:25,h:.2,ako:'tanpa'},
 TEROPONG:{fob:50,fok:5,fp:2,Sn:25,alpha:1,jenis:'bintang',ako:'tanpa'},
 OBSCURA:{h:15,s:60,sp:15,D:1},
 CELAH_TUNGGAL:{a:.08,lam:532,L:1.5},
 KISI_DIFRAKSI:{N:300,lam:532,L:1.2},
 SPEKTROMETER_KISI:{N:300,L:1.0,mOrd:1},
 CELAH_GANDA:{d:.20,lam:532,L:1.5},
 LAPISAN_TIPIS:{nf:1.33,d:300,lam:532,i:15,ns:1.00},
 CINCIN_NEWTON:{R:1.5,lam:532,n:1.00}
};