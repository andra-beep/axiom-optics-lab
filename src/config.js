/* ============================================================
   AXIOM | config.js — data statis: modul, laser, eksperimen, LKPD
   ============================================================ */
import {fmt} from './core.js';
import {t,tr} from './i18n.js';
import {curvedCalc,snellCalc,prismCalc,lensCalc,singleSlitCalc,gratingCalc,spectroCalc,youngCalc,thinFilmCalc,newtonCalc,lupCalc,microCalc,teleCalc,obscuraCalc,OBS_KET} from './physics.js';

// Alamat Cloudflare Worker AXIOM AI (folder worker/). Kosong = pakai asisten lokal saja.
export const AI_URL='https://axiom-ai.andraizazi.workers.dev';

export const MODULES=[
 {tag:'MODUL 01',name:'Pemantulan Cahaya',icon:'mirrorFlat',orb:'reflection',pm:'#3ED6FF',p1:'#1a6fd4',p2:'#4fe0c8',live:true,
  desc:'Tiga eksperimen bertahap: cermin datar, cermin cekung, dan cermin cembung — lengkap dengan ray diagram dan tabel data.',
  chips:['3 Eksperimen','Ray Diagram','Tabel Data']},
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
  overlays:[['Titik Kedua (oranye)','titik2'],['Perpanjangan maya (dashed)','dash'],['Bayangan maya','img'],['Label teks','labels'],['Pengamat & tinggi cermin','viewer']],
  calc:{ins:[{k:'s',l:'Jarak benda',x:'s',u:'m',d:5},{k:'h',l:'Tinggi benda',x:'h',u:'m',d:1.5}],
   f:[['Jarak bayangan','s\'=s'],
    ['Tinggi bayangan','h\'=h']],
   run:i=>[['Jarak bayangan',fmt(i.s,2)+' m','s\''],['Tinggi bayangan',fmt(i.h,2)+' m','h\''],['Sifat bayangan','maya, tegak, sama besar']]},
  tutorial:'Konstruksi presisi ala PhET: semua sinar berasal dari puncak lilin (A). Marginal = 2 sinar ke tepi cermin. Principal = sinar tegak lurus + sinar ke kaki cermin. Many = 9 sinar rapat. Aktifkan Titik Kedua untuk melihat titik di ujung bawah benda membentuk bayangannya sendiri (oranye).'},
 CEKUNG:{mod:0,name:'Pemantulan Cermin Cekung',short:'CEKUNG',icon:'mirrorConcave',photon:false,
  params:[{k:'R',l:'Radius kelengkungan R',min:2,max:20,step:.5,u:'m',d:8},
          {k:'s',l:'Jarak benda s',min:.5,max:30,step:.1,u:'m',d:12},
          {k:'h',l:'Tinggi benda h',min:1,max:10,step:.5,u:'m',d:1}],
  rays:'marginal',
  presets:[['default','Bebas','presetFree'],['reflektor','Reflektor','presetFlashlight'],['teleskop','Teleskop','presetTelescope']],
  overlays:[['Titik Kedua (oranye)','titik2'],['Perpanjangan maya (dashed)','dash'],
   ['Bayangan','img'],['Label teks','labels'],['Label titik F & R','fclabel'],
   ['Zona I–IV','zone'],['Busur i = r','arcs'],['Noise pengukuran ±2%','noise']],
  calc:{ins:[{k:'R',l:'Radius kelengkungan',x:'R',u:'m',d:8},{k:'s',l:'Jarak benda',x:'s',u:'m',d:12},{k:'h',l:'Tinggi benda',x:'h',u:'m',d:1}],
   f:[['Jarak fokus','f=\\dfrac{R}{2}'],
    ['Persamaan cermin','\\dfrac{1}{f}=\\dfrac{1}{s}+\\dfrac{1}{s\'}'],
    ['Perbesaran','M=\\dfrac{h\'}{h}=-\\dfrac{s\'}{s}']],
   run:i=>{const c=curvedCalc(i,false),f=['Jarak fokus',fmt(i.R/2,2)+' m','f'];
    if(c.inf)return[f,['Jarak bayangan','∞','s\''],['Sinar pantul','sejajar']];
    return[f,['Jarak bayangan',fmt(c.sPrime,2)+' m','s\''],['Tinggi bayangan',fmt(Math.abs(c.M*i.h),2)+' m','h\''],['Perbesaran',fmt(c.M,2)+'×','M'],
     ['Sifat bayangan',[c.real?'nyata':'maya',c.tegak?'tegak':'terbalik'].map(k=>t(k)).join(', ')+', '+c.size]]}},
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
  calc:{ins:[{k:'R',l:'Radius kelengkungan',x:'R',u:'m',d:8},{k:'s',l:'Jarak benda',x:'s',u:'m',d:6},{k:'h',l:'Tinggi benda',x:'h',u:'m',d:1}],
   f:[['Jarak fokus','f=-\\dfrac{R}{2}'],
    ['Persamaan cermin','\\dfrac{1}{f}=\\dfrac{1}{s}+\\dfrac{1}{s\'}'],
    ['Perbesaran','M=\\dfrac{h\'}{h}=-\\dfrac{s\'}{s}']],
   run:i=>{const c=curvedCalc(i,true);
    return[['Jarak fokus',fmt(-c.fAbs,2)+' m','f'],['Jarak bayangan',fmt(c.sPrime,2)+' m','s\''],['Tinggi bayangan',fmt(Math.abs(c.M*i.h),2)+' m','h\''],['Perbesaran',fmt(c.M,2)+'×','M'],
     ['Sifat bayangan','maya, tegak, diperkecil']]}},
  tutorial:'Cermin cembung memiliki F & R di belakang cermin. Bayangan selalu maya, tegak, diperkecil untuk posisi benda apa pun sehingga memperluas medan pandang.'},

 /* ==================== MODUL 02: PEMBIASAN CAHAYA ==================== */
 SNELLIUS:{mod:1,name:'Hukum Snellius & TIR',short:'SNELLIUS',icon:'refract',photon:false,
  params:[{k:'n1',l:'Indeks bias medium 1 (n₁)',min:1,max:2.5,step:.01,u:'',d:1.0},
          {k:'n2',l:'Indeks bias medium 2 (n₂)',min:1,max:2.5,step:.01,u:'',d:1.5},
          {k:'i',l:'Sudut datang θ₁',min:0,max:85,step:1,u:'°',d:45}],
  presets:[['default','Udara→Kaca','refract'],['air','Udara→Air','refract'],['tir','Kaca→Udara (TIR)','bolt'],['berlian','Berlian→Udara','target']],
  overlays:[['Busur sudut θ₁ & θ₂','arcs'],['Sinar pantul parsial','refl'],['Label medium & θc','labels'],['Partikel foton (amb)','amb']],
  calc:{ins:[{k:'n1',l:'Indeks bias medium 1',x:'n_1',u:'',d:1.0},{k:'n2',l:'Indeks bias medium 2',x:'n_2',u:'',d:1.5},{k:'i',l:'Sudut datang',x:'\\theta_1',u:'°',d:45}],
   f:[['Hukum Snellius','n_1\\sin\\theta_1=n_2\\sin\\theta_2'],
    ['Sudut kritis','\\sin\\theta_c=\\dfrac{n_2}{n_1},\\;\\; n_1>n_2']],
   run:i=>{const c=snellCalc(i);
    return[['Sudut bias',c.tir?'pemantulan total':fmt(c.th2,2)+'°','\\theta_2'],
     ['Sudut kritis',c.thC!==null?fmt(c.thC,2)+'°':'tidak ada','\\theta_c'],
     ['Arah pembelokan',c.tir?'pemantulan total':i.i===0||c.n2===c.n1?'lurus':c.n2>c.n1?'mendekati normal':'menjauhi normal']]}},
  tutorial:'Hukum Snellius: n₁ sin θ₁ = n₂ sin θ₂. Ketika cahaya merambat dari medium kurang rapat ke lebih rapat (n₁ < n₂), sinar dibiaskan mendekati normal. Sebaliknya, jika n₁ > n₂ dan sudut datang θ₁ melebihi sudut kritis θc = arcsin(n₂/n₁), seluruh cahaya dipantulkan sempurna (Total Internal Reflection / TIR) — prinsip serat optik!'},

 PRISMA:{mod:1,name:'Pembiasan & Dispersi Prisma',short:'PRISMA',icon:'refract',photon:false,
  params:[{k:'beta',l:'Sudut pembias prisma β',min:30,max:75,step:5,u:'°',d:60},
          {k:'n',l:'Indeks bias kaca n',min:1.3,max:2.0,step:.02,u:'',d:1.52},
          {k:'i',l:'Sudut datang θ₁',min:10,max:80,step:1,u:'°',d:45}],
  overlays:[['Dispersi cahaya putih','disp'],['Garis normal bidang','arcs'],['Label sudut deviasi','labels']],
  calc:{ins:[{k:'beta',l:'Sudut pembias',x:'\\beta',u:'°',d:60},{k:'n',l:'Indeks bias kaca',x:'n',u:'',d:1.52},{k:'i',l:'Sudut datang',x:'\\theta_1',u:'°',d:45}],
   f:[['Sudut deviasi','\\delta=\\theta_1+\\theta_2-\\beta'],
    ['Deviasi minimum','\\dfrac{\\sin\\frac{\\beta+\\delta_{\\min}}{2}}{\\sin\\frac{\\beta}{2}}=n']],
   run:i=>{const c=prismCalc(i);
    return[['Sudut bias sisi masuk',fmt(c.r1,2)+'°','r_1'],['Sudut datang sisi keluar',fmt(c.r2,2)+'°','r_2'],
     ['Sudut keluar',c.tir?'pemantulan total':fmt(c.th2,2)+'°','\\theta_2'],
     ['Sudut deviasi',c.tir?'tidak ada':fmt(c.dev,2)+'°','\\delta'],
     ['Deviasi minimum',c.devMin===null?'tidak ada':fmt(c.devMin,2)+'°','\\delta_{\\min}']]}},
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
  calc:{ins:[{k:'f',l:'Jarak fokus',x:'f',u:'m',d:6},{k:'s',l:'Jarak benda',x:'s',u:'m',d:10},{k:'h',l:'Tinggi benda',x:'h',u:'m',d:1.5}],
   f:[['Persamaan lensa','\\dfrac{1}{f}=\\dfrac{1}{s}+\\dfrac{1}{s\'}'],
    ['Perbesaran','M=\\dfrac{h\'}{h}=-\\dfrac{s\'}{s}']],
   run:i=>{const c=lensCalc(i,false);
    if(c.inf)return[['Jarak bayangan','∞','s\''],['Sinar bias','sejajar']];
    return[['Jarak bayangan',fmt(c.sPrime,2)+' m','s\''],['Tinggi bayangan',fmt(Math.abs(c.M*i.h),2)+' m','h\''],['Perbesaran',fmt(c.M,2)+'×','M'],
     ['Sifat bayangan',[c.real?'nyata':'maya',c.tegak?'tegak':'terbalik'].map(k=>t(k)).join(', ')+', '+c.size]]}},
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
  calc:{ins:[{k:'f',l:'Jarak fokus',x:'|f|',u:'m',d:6},{k:'s',l:'Jarak benda',x:'s',u:'m',d:9},{k:'h',l:'Tinggi benda',x:'h',u:'m',d:1.5}],
   f:[['Jarak fokus','f=-|f|'],
    ['Persamaan lensa','\\dfrac{1}{f}=\\dfrac{1}{s}+\\dfrac{1}{s\'}'],
    ['Perbesaran','M=\\dfrac{h\'}{h}=-\\dfrac{s\'}{s}']],
   run:i=>{const c=lensCalc(i,true);
    return[['Jarak fokus',fmt(-c.fAbs,2)+' m','f'],['Jarak bayangan',fmt(c.sPrime,2)+' m','s\''],['Tinggi bayangan',fmt(Math.abs(c.M*i.h),2)+' m','h\''],['Perbesaran',fmt(c.M,2)+'×','M'],
     ['Sifat bayangan','maya, tegak, diperkecil']]}},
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
  calc:{ins:[{k:'f',l:'Jarak fokus',x:'f',u:'cm',d:5},{k:'Sn',l:'Titik dekat mata',x:'S_n',u:'cm',d:25},{k:'s',l:'Jarak benda',x:'s',u:'cm',d:4.2}],
   f:[['Akomodasi maksimum','M=\\dfrac{S_n}{f}+1'],
    ['Tanpa akomodasi','M=\\dfrac{S_n}{f}'],
    ['Umum','M=\\dfrac{S_n}{s},\\;\\; s\\le f']],
   run:i=>{const c=lupCalc({f:i.f,Sn:i.Sn,s:i.s,ako:'bebas',h:1});
    return[['Akomodasi maksimum'],['Perbesaran',fmt(c.Mmaks,2)+'×','M'],['Jarak benda',fmt(c.Sn*c.f/(c.Sn+c.f),2)+' cm','s'],
     ['Tanpa akomodasi'],['Perbesaran',fmt(c.Mtanpa,2)+'×','M'],['Jarak benda',fmt(c.f,2)+' cm','s'],
     ['Jarak benda masukan'],['Perbesaran',c.Ma===null?'tidak ada':fmt(c.Ma,2)+'×','M'],
     ['Keadaan mata',{tanpa:'tanpa akomodasi',maks:'akomodasi maksimum',sebagian:'akomodasi sebagian',dekat:'bayangan kabur',nyata:'bukan fungsi lup'}[c.state]]]}},
  tutorial:'Lup adalah lensa cembung yang dipakai dengan benda di antara lensa dan titik fokus (s ≤ f), sehingga terbentuk bayangan maya, tegak, diperbesar. Pilih Mode Pengamatan: Akomodasi maksimum (bayangan tepat di titik dekat Sn) atau Tanpa akomodasi (benda di F, mata rileks). Perbesaran anguler M membandingkan sudut pandang bayangan dengan sudut pandang benda yang diletakkan di titik dekat tanpa lup.'},

 MIKROSKOP:{mod:2,name:'Mikroskop',short:'MIKROSKOP',icon:'microscope',photon:false,
  params:[{k:'fob',l:'Fokus objektif fob',min:.5,max:2,step:.1,u:'cm',d:1},
          {k:'fok',l:'Fokus okuler fok',min:2,max:8,step:.5,u:'cm',d:5},
          {k:'sob',l:'Jarak benda ke objektif sob',min:.6,max:3,step:.1,u:'cm',d:1.2},
          {k:'Sn',l:'Titik dekat mata Sn',min:15,max:40,step:1,u:'cm',d:25},
          {k:'h',l:'Tinggi benda h',min:.1,max:.5,step:.1,u:'cm',d:.2}],
  overlays:[['Bayangan objektif & bayangan akhir','img'],['Perpanjangan maya (dashed)','dash'],['Label teks','labels'],['Label titik fokus & titik dekat PP','fclabel']],
  calc:{ins:[{k:'fob',l:'Fokus objektif',x:'f_{\\mathrm{ob}}',u:'cm',d:1},{k:'fok',l:'Fokus okuler',x:'f_{\\mathrm{ok}}',u:'cm',d:5},{k:'sob',l:'Jarak benda',x:'s_{\\mathrm{ob}}',u:'cm',d:1.2},{k:'Sn',l:'Titik dekat mata',x:'S_n',u:'cm',d:25}],
   f:[['Perbesaran objektif','M_{\\mathrm{ob}}=\\dfrac{s\'_{\\mathrm{ob}}}{s_{\\mathrm{ob}}}'],
    ['Tanpa akomodasi','\\begin{aligned}M&=M_{\\mathrm{ob}}\\,\\dfrac{S_n}{f_{\\mathrm{ok}}}\\\\[4pt]d&=s\'_{\\mathrm{ob}}+f_{\\mathrm{ok}}\\end{aligned}'],
    ['Akomodasi maksimum','\\begin{aligned}M&=M_{\\mathrm{ob}}\\left(\\dfrac{S_n}{f_{\\mathrm{ok}}}+1\\right)\\\\[4pt]d&=s\'_{\\mathrm{ob}}+s_{\\mathrm{ok}}\\end{aligned}']],
   run:i=>{const a=microCalc({...i,ako:'tanpa'}),b=microCalc({...i,ako:'maks'});
    if(!a.ok)return[['Bayangan objektif','tidak terbentuk']];
    const r=c=>[['Perbesaran total',fmt(c.M,1)+'×','M'],['Panjang tabung',fmt(c.d,2)+' cm','d']];
    return[['Jarak bayangan objektif',fmt(a.spob,2)+' cm','s\'_{\\mathrm{ob}}'],['Perbesaran objektif',fmt(a.Mob,2)+'×','M_{\\mathrm{ob}}'],
     ['Tanpa akomodasi'],...r(a),['Akomodasi maksimum'],...r(b)]}},
  tutorial:'Mikroskop memakai dua lensa cembung. Objektif (fokus pendek) membentuk bayangan NYATA, terbalik, diperbesar di dalam tabung. Bayangan ini menjadi benda bagi okuler, yang bekerja seperti lup sehingga bayangan akhir MAYA, terbalik terhadap benda, dan sangat diperbesar. Perbesaran total M = Mob × Mok, dengan panjang tabung d = s′ob + sok.'},

 TEROPONG:{mod:2,name:'Teropong',short:'TEROPONG',icon:'telescope',photon:false,
  params:[{k:'fob',l:'Fokus objektif fob',min:20,max:100,step:5,u:'cm',d:50},
          {k:'fok',l:'Fokus okuler fok',min:2,max:10,step:.5,u:'cm',d:5},
          {k:'fp',l:'Fokus lensa pembalik fp (teropong bumi)',min:1,max:5,step:.5,u:'cm',d:2},
          {k:'Sn',l:'Titik dekat mata Sn',min:15,max:40,step:1,u:'cm',d:25},
          {k:'alpha',l:'Sudut pandang benda α',min:.5,max:3,step:.5,u:'°',d:1}],
  overlays:[['Bayangan antara & bayangan akhir','img'],['Perpanjangan maya (dashed)','dash'],['Label teks','labels'],['Label titik fokus & titik dekat PP','fclabel']],
  calc:{ins:[{k:'fob',l:'Fokus objektif',x:'f_{\\mathrm{ob}}',u:'cm',d:50},{k:'fok',l:'Fokus okuler',x:'f_{\\mathrm{ok}}',u:'cm',d:5},{k:'fp',l:'Fokus lensa pembalik',x:'f_p',u:'cm',d:2},{k:'Sn',l:'Titik dekat mata',x:'S_n',u:'cm',d:25}],
   f:[['Tanpa akomodasi','M=\\dfrac{f_{\\mathrm{ob}}}{f_{\\mathrm{ok}}}'],
    ['Akomodasi maksimum','M=\\dfrac{f_{\\mathrm{ob}}}{|s_{\\mathrm{ok}}|}'],
    ['Teropong bintang','d=f_{\\mathrm{ob}}+s_{\\mathrm{ok}}'],
    ['Teropong bumi','d=f_{\\mathrm{ob}}+4f_p+s_{\\mathrm{ok}}'],
    ['Teropong panggung','d=f_{\\mathrm{ob}}-|s_{\\mathrm{ok}}|']],
   run:i=>['bintang','bumi','panggung'].flatMap(j=>[['Teropong '+j],...[['Tanpa akomodasi','tanpa'],['Akomodasi maksimum','maks']].map(([l,ako])=>{
    const c=teleCalc({...i,jenis:j,ako});return[l,c.ok?fmt(c.M,1)+'×  ·  '+fmt(c.d,1)+' cm':'tidak terbentuk','M,\\,d']})])},
  tutorial:'Teropong mengamati benda sangat jauh (di tak hingga) yang tampak dengan sudut pandang kecil α. Objektif (fokus panjang) membentuk bayangan di titik fokusnya; okuler memperbesar bayangan itu seperti lup. Perbesaran anguler M = fob/fok (tanpa akomodasi). Teropong bintang: bayangan terbalik. Teropong bumi: lensa pembalik membuat bayangan tegak, tabung lebih panjang 4fp. Teropong panggung (Galileo): okuler cekung, bayangan tegak, tabung pendek d = fob − fok.'},

 OBSCURA:{mod:2,name:'Kamera Obscura',short:'OBSCURA',icon:'camera',photon:false,
  params:[{k:'h',l:'Tinggi benda (lilin) h',min:5,max:30,step:1,u:'cm',d:15},
          {k:'s',l:'Jarak benda ke lubang s',min:20,max:200,step:5,u:'cm',d:60},
          {k:'sp',l:'Panjang kotak (lubang ke layar) s′',min:5,max:40,step:1,u:'cm',d:15},
          {k:'D',l:'Diameter lubang jarum D',min:.2,max:3,step:.1,u:'mm',d:1}],
  overlays:[['Sinar dari ujung benda','rays'],['Tampilan layar (diperbesar)','inset'],['Label teks','labels']],
  calc:{ins:[{k:'h',l:'Tinggi benda',x:'h',u:'cm',d:15},{k:'s',l:'Jarak benda',x:'s',u:'cm',d:60},{k:'sp',l:'Panjang kotak',x:'s\'',u:'cm',d:15},{k:'D',l:'Diameter lubang',x:'D',u:'mm',d:1}],
   f:[['Perbesaran','M=\\dfrac{h\'}{h}=\\dfrac{s\'}{s}'],
    ['Buram total','B\\approx\\dfrac{D(s+s\')}{s}+\\dfrac{2{,}44\\,\\lambda s\'}{D}'],
    ['Diameter optimum','D_{\\mathrm{opt}}=\\sqrt{\\dfrac{2{,}44\\,\\lambda s s\'}{s+s\'}}'],
    ['Panjang gelombang','\\lambda=550\\ \\mathrm{nm}']],
   run:i=>{const c=obscuraCalc(i);return[
    ['Perbesaran',fmt(c.M,3)+'×','M'],['Tinggi bayangan',fmt(Math.abs(c.hp),2)+' cm','h\''],['Sifat bayangan','nyata, terbalik'],
    ['Buram geometri',fmt(c.Bg,2)+' mm'],['Buram difraksi',fmt(c.Bd,2)+' mm'],['Buram total',fmt(c.B,2)+' mm','B'],
    ['Diameter optimum',fmt(c.Dopt,2)+' mm','D_{\\mathrm{opt}}']]}},
  tutorial:'Kamera obscura adalah kotak gelap berlubang kecil. Cahaya dari setiap titik benda masuk lewat lubang dan merambat lurus ke layar, sehingga terbentuk bayangan nyata dan terbalik tanpa lensa. Ukuran bayangan h′ = h·s′/s. Lubang besar membuat bayangan terang tetapi buram; lubang terlalu kecil juga buram karena difraksi. Ada diameter lubang optimum yang paling tajam.'},

 /* ==================== MODUL 04: KISI DIFRAKSI ==================== */
 CELAH_TUNGGAL:{mod:3,name:'Difraksi Celah Tunggal',short:'CELAH 1',icon:'diffract',photon:false,
  params:[{k:'a',l:'Lebar celah a',min:.02,max:.30,step:.01,u:'mm',d:.08},
          {k:'lam',l:'Panjang gelombang λ',min:400,max:700,step:5,u:'nm',d:530},
          {k:'L',l:'Jarak celah ke layar L',min:.5,max:3.0,step:.1,u:'m',d:1.5}],
  presets:[['default','Hijau 530nm','refract'],['merah','Merah 650nm','bolt'],['celah_sempit','Celah Sempit','target']],
  overlays:[['Kurva intensitas I(y)','inten'],['Garis orde gelap p','orders'],['Label jarak & sudut','labels']],
  calc:{ins:[{k:'a',l:'Lebar celah',x:'a',u:'mm',d:.08},{k:'lam',l:'Panjang gelombang',x:'\\lambda',u:'nm',d:530},{k:'L',l:'Jarak ke layar',x:'L',u:'m',d:1.5}],
   f:[['Pita gelap','a\\sin\\theta_p=p\\lambda,\\;\\; p=1,2,\\dots'],
    ['Lebar terang pusat','2y_1=2L\\tan\\theta_1']],
   run:i=>{const c=singleSlitCalc(i);
    if(c.th1===null)return[['Pita gelap pertama','tidak terbentuk']];
    return[['Sudut gelap pertama',fmt(c.th1,2)+'°','\\theta_1'],['Jarak gelap pertama',fmt(c.y1_mm,2)+' mm','y_1'],
     ['Lebar terang pusat',fmt(c.width_mm,2)+' mm','2y_1'],['Orde gelap maksimum',c.pMax,'p_{\\max}']]}},
  tutorial:'Ketika berkas laser melewati celah tunggal sempit berukuran a, muka gelombang melentur dan membentuk pola pita terang pusat yang lebar diapit pita-pita gelap (a sin θ = p λ). Semakin sempit lebar celah a, semakin lebar pita terang pusat yang terbentuk di layar.'},

 KISI_DIFRAKSI:{mod:3,name:'Kisi Difraksi Monokromatik',short:'KISI',icon:'diffract',photon:false,
  params:[{k:'N',l:'Kerapatan kisi N',min:100,max:1000,step:50,u:'grs/mm',d:300},
          {k:'lam',l:'Panjang gelombang λ',min:400,max:700,step:5,u:'nm',d:530},
          {k:'L',l:'Jarak kisi ke layar L',min:.5,max:3.0,step:.1,u:'m',d:1.2}],
  presets:[['default','300 grs/mm','diffract'],['kisi100','100 grs/mm','refract'],['kisi600','600 grs/mm','bolt'],['violet','Violet 405nm','target']],
  overlays:[['Kurva puncak intensitas','inten'],['Label orde m & sudut θₘ','labels'],['Busur sudut θ₁','arcs']],
  calc:{ins:[{k:'N',l:'Kerapatan kisi',x:'N',u:'/mm',d:300},{k:'lam',l:'Panjang gelombang',x:'\\lambda',u:'nm',d:530},{k:'L',l:'Jarak ke layar',x:'L',u:'m',d:1.2}],
   f:[['Konstanta kisi','d=\\dfrac{1}{N}'],
    ['Pita terang','d\\sin\\theta_m=m\\lambda'],
    ['Jarak orde','y_m=L\\tan\\theta_m']],
   run:i=>{const c=gratingCalc(i),o=c.orders[1];
    return[['Konstanta kisi',fmt(c.d_um,2)+' μm','d'],['Sudut orde pertama',o?fmt(o.th,2)+'°':'tidak terbentuk','\\theta_1'],
     ['Jarak orde pertama',o?fmt(o.y_cm,2)+' cm':'tidak terbentuk','y_1'],['Orde maksimum',c.mMax,'m_{\\max}']]}},
  tutorial:'Kisi difraksi memiliki ratusan celah sejajar per milimeter (d = 1/N). Interferensi konstruktif antar ribuan celah menghasilkan titik-titik terang sangat tajam pada sudut d sin θₘ = m λ. Ubah kerapatan kisi N atau panjang gelombang λ untuk mengukur jarak antar orde.'},

 SPEKTROMETER_KISI:{mod:3,name:'Spektrometer & Dispersi Kisi',short:'SPEKTRO',icon:'diffract',photon:false,
  params:[{k:'N',l:'Kerapatan kisi N',min:100,max:800,step:50,u:'grs/mm',d:300},
          {k:'L',l:'Jarak kisi ke layar L',min:.5,max:2.5,step:.1,u:'m',d:1.0},
          {k:'mOrd',l:'Orde spektrum m',min:1,max:3,step:1,u:'',d:1}],
  presets:[['default','Orde 1 (300 grs/mm)','diffract'],['orde2','Orde 2 (Dispersi Lebar)','bolt'],['kisi600_sp','Kisi Resolusi Tinggi','target']],
  overlays:[['Tampilkan spektrum orde lain','multiord'],['Label panjang gelombang','labels'],['Garis ukur lebar pita Δy','arcs']],
  calc:{ins:[{k:'N',l:'Kerapatan kisi',x:'N',u:'/mm',d:300},{k:'L',l:'Jarak ke layar',x:'L',u:'m',d:1.0},{k:'mOrd',l:'Orde spektrum',x:'m',u:'',d:1}],
   f:[['Pita terang','d\\sin\\theta=m\\lambda,\\;\\; d=\\dfrac{1}{N}'],
    ['Lebar spektrum','\\Delta y=L\\,(\\tan\\theta_{680}-\\tan\\theta_{400})']],
   run:i=>{const c=spectroCalc(i),a=b=>b.vis?fmt(b.th,2)+'°':'tidak terbentuk';
    return[['Sudut ungu (400 nm)',a(c.vLine),'\\theta_{400}'],['Sudut merah (680 nm)',a(c.rLine),'\\theta_{680}'],
     ['Lebar spektrum',c.fullVis?fmt(c.dy_cm,2)+' cm':'tidak terbentuk','\\Delta y'],
     ['Tumpang tindih',c.overlap?t('dengan orde {m}',{m:c.mOrd+1}):'tidak ada']]}},
  tutorial:'Berbeda dengan prisma yang membelokkan ungu lebih besar daripada merah, pada kisi difraksi sudut belok sebanding dengan panjang gelombang (sin θ = mλ/d) sehingga warna MERAH dibelokkan paling jauh dari terang pusat (orde 0) dan UNGU paling dekat.'},

 /* ==================== MODUL 05: INTERFERENSI CAHAYA ==================== */
 CELAH_GANDA:{mod:4,name:'Interferensi Celah Ganda Young',short:'YOUNG',icon:'interfere',photon:false,
  params:[{k:'d',l:'Jarak antar celah d',min:.05,max:.50,step:.01,u:'mm',d:.20},
          {k:'lam',l:'Panjang gelombang λ',min:400,max:700,step:5,u:'nm',d:530},
          {k:'L',l:'Jarak celah ke layar L',min:.5,max:3.0,step:.1,u:'m',d:1.5}],
  presets:[['default','Hijau 530nm','interfere'],['merah_yg','Merah 650nm','bolt'],['celah_rapat','Celah Rapat (d=0,1mm)','target']],
  overlays:[['Muka gelombang superposisi','waves'],['Kurva intensitas cos²','inten'],['Label frinji terang & gelap','labels']],
  calc:{ins:[{k:'d',l:'Jarak antarcelah',x:'d',u:'mm',d:.20},{k:'lam',l:'Panjang gelombang',x:'\\lambda',u:'nm',d:530},{k:'L',l:'Jarak ke layar',x:'L',u:'m',d:1.5}],
   f:[['Jarak antarpita','\\Delta y=\\dfrac{\\lambda L}{d}'],
    ['Pita terang','y_m=m\\,\\Delta y'],
    ['Pita gelap','y_m=\\left(m-\\tfrac12\\right)\\Delta y']],
   run:i=>{const c=youngCalc(i);
    return[['Jarak antarpita',fmt(c.dy_mm,2)+' mm','\\Delta y'],['Terang pertama',fmt(c.dy_mm,2)+' mm','y_1'],
     ['Sudut terang pertama',fmt(c.th1,3)+'°','\\theta_1'],['Gelap pertama',fmt(c.dy_mm*.5,2)+' mm']]}},
  tutorial:'Eksperimen celah ganda Thomas Young membuktikan sifat gelombang cahaya. Dua berkas koheren dari celah S₁ dan S₂ yang terpisah sejauh d saling berinterferensi di layar membentuk pita terang-gelap berjarak seragam Δy = λL/d.'},

 LAPISAN_TIPIS:{mod:4,name:'Interferensi Lapisan Tipis',short:'THIN FILM',icon:'interfere',photon:false,
  params:[{k:'nf',l:'Indeks bias lapisan n',min:1.20,max:2.20,step:.01,u:'',d:1.33},
          {k:'d',l:'Ketebalan lapisan d',min:50,max:800,step:10,u:'nm',d:300},
          {k:'lam',l:'Panjang gelombang λ',min:400,max:700,step:5,u:'nm',d:530},
          {k:'i',l:'Sudut datang θ₁',min:0,max:60,step:1,u:'°',d:15}],
  presets:[['default','Gelembung Sabun (n=1,33)','interfere'],['minyak','Lapisan Minyak (n=1,46)','refract'],['anti_refleksi','Anti-Refleksi MgF₂','target']],
  overlays:[['Gelombang pantul Sinar 1 & 2','waves'],['Busur sudut datang & bias','arcs'],['Label beda lintasan optik','labels']],
  calc:{ins:[{k:'nf',l:'Indeks bias lapisan',x:'n',u:'',d:1.33},{k:'d',l:'Tebal lapisan',x:'d',u:'nm',d:300},{k:'lam',l:'Panjang gelombang',x:'\\lambda',u:'nm',d:530},{k:'i',l:'Sudut datang',x:'\\theta_1',u:'°',d:15}],
   f:[['Beda lintasan optik','\\Delta L=2nd\\cos r'],
    ['Pita terang','2nd\\cos r=\\left(m+\\tfrac12\\right)\\lambda'],
    ['Pita gelap','2nd\\cos r=m\\lambda']],
   run:i=>{const c=thinFilmCalc(i);
    return[['Sudut bias',fmt(c.r_deg,1)+'°','r'],['Beda lintasan optik',fmt(c.opd_nm,1)+' nm','\\Delta L'],
     ['Perbandingan terhadap λ',fmt(c.orderRatio,2),'\\Delta L/\\lambda'],['Intensitas pantul',fmt(c.relInt*100,0)+'%'],
     ['Status interferensi',c.relInt>=.85?'konstruktif':c.relInt<=.15?'destruktif':'parsial']]}},
  tutorial:'Cahaya yang mengenai lapisan tipis (seperti gelembung sabun di udara) sebagian dipantulkan di permukaan atas (mengalami pembalikan fase π) dan sebagian masuk lalu dipantulkan di permukaan bawah. Selisih lintasan optik 2nd cos r menentukan apakah kedua gelombang saling menguatkan (warna cerah) atau meniadakan (gelap/anti-refleksi).'},

 CINCIN_NEWTON:{mod:4,name:'Interferensi Cincin Newton',short:'NEWTON',icon:'interfere',photon:false,
  params:[{k:'R',l:'Radius lensa plan-konveks R',min:.5,max:4.0,step:.1,u:'m',d:1.5},
          {k:'lam',l:'Panjang gelombang λ',min:400,max:700,step:5,u:'nm',d:530},
          {k:'n',l:'Indeks bias medium celah n',min:1.00,max:1.50,step:.01,u:'',d:1.00}],
  presets:[['default','Celah Udara (n=1,00)','interfere'],['celah_air','Celah Air (n=1,33)','refract'],['lensa_landai','Lensa Landai (R=3,0m)','target']],
  overlays:[['Garis ukur jari-jari rₘ','orders'],['Kurva intensitas radial I(r)','inten'],['Label orde cincin gelap','labels']],
  calc:{ins:[{k:'R',l:'Radius kelengkungan',x:'R',u:'m',d:1.5},{k:'lam',l:'Panjang gelombang',x:'\\lambda',u:'nm',d:530},{k:'n',l:'Indeks bias medium',x:'n',u:'',d:1.00}],
   f:[['Cincin gelap','r_m=\\sqrt{\\dfrac{m\\lambda R}{n}}'],
    ['Cincin terang','r_m=\\sqrt{\\dfrac{(m-\\frac12)\\lambda R}{n}}']],
   run:i=>{const c=newtonCalc(i);
    return[['Gelap pertama',fmt(c.rDark1_mm,2)+' mm','r_1'],['Gelap kedua',fmt(c.rDark2_mm,2)+' mm','r_2'],
     ['Terang pertama',fmt(c.rBright1_mm,2)+' mm'],['Pusat pola','gelap']]}},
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
  {t:'1 · Pengaruh Lebar Celah a',d:'Buka panel Parameter, geser lebar celah a dari 0.25 mm menuju 0.03 mm pada λ = 530 nm tetap. Amati melebarnya pita terang pusat pada layar.'},
  {t:'2 · Pengumpulan Data (3 Variasi)',d:'Rekam minimal 3 variasi lebar celah a (mis. 0.05 mm, 0.10 mm, 0.20 mm) menggunakan tombol Catat Data.'},
  {t:'3 · Analisis Hubungan 1/a vs y₁',d:'Buka panel Grafik & Data untuk memverifikasi bahwa jarak pita gelap pertama y₁ berbanding terbalik dengan lebar celah a.'}
 ]},
 KISI_DIFRAKSI:{minRows:3,steps:[
  {t:'1 · Identifikasi Konstanta Kisi',d:'Atur kerapatan kisi N = 300 garis/mm (d = 3,33 μm) dan λ = 530 nm. Amati posisi titik terang orde m = 0, ±1, ±2 pada layar.'},
  {t:'2 · Pengukuran Berbagai Kisi & Warna',d:'Uji dan tekan Catat Data pada N = 100, 300, dan 600 garis/mm (atau ganti panjang gelombang λ ke merah 650 nm dan biru 450 nm).'},
  {t:'3 · Verifikasi Hukum Kisi d·sinθ = mλ',d:'Buka panel Grafik untuk memeriksa kelinieran sin θₘ terhadap orde m, lalu bandingkan nilai λ dengan hasil kalkulator Solver.'}
 ]},
 SPEKTROMETER_KISI:{minRows:3,steps:[
  {t:'1 · Pengamatan Dispersi Cahaya Putih',d:'Amati urutan spektrum warna pada orde m = 1. Perhatikan warna mana yang paling dekat dengan terang pusat (ungu) dan paling jauh (merah).'},
  {t:'2 · Variasi Kerapatan Kisi & Orde',d:'Catat data pada m = 1 dan m = 2 untuk N = 300 garis/mm, lalu ubah ke N = 600 garis/mm untuk mengamati pelebaran pita spektrum Δy.'},
  {t:'3 · Analisis Tumpang Tindih Orde',d:'Periksa pada orde ke berapa spektrum merah orde m mulai bertumpuk dengan spektrum ungu orde m + 1.'}
 ]},
 CELAH_GANDA:{minRows:3,steps:[
  {t:'1 · Eksplorasi Jarak Antar Celah d',d:'Buka panel Parameter, ubah jarak antar celah d dari 0.10 mm hingga 0.40 mm pada λ = 530 nm dan L = 1.5 m tetap. Amati perubahan kerapatan pita terang-gelap.'},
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
 CEKUNG:'Cermin cekung: f = R/2. Lima zona benda: s<f → maya tegak diperbesar; s=f → pantulan sejajar; f<s<2f → nyata terbalik diperbesar; s=2f → nyata sama besar; s>2f → nyata terbalik diperkecil.',
 CEMBUNG:'Cermin cembung: f maya (−R/2). Bayangan SELALU maya, tegak, diperkecil untuk posisi apa pun → medan pandang luas (spion).',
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
 CEKUNG:{R:8,s:12,h:1,rays:'marginal'},
 CEMBUNG:{R:8,s:6,h:1,rays:'marginal'},
 SNELLIUS:{n1:1.0,n2:1.5,i:45},
 PRISMA:{beta:60,n:1.52,i:45},
 LENSA_CEMBUNG:{f:6,s:10,h:1.5,rays:'marginal'},
 LENSA_CEKUNG:{f:6,s:9,h:1.5,rays:'marginal'},
 LUP:{f:5,s:4.2,Sn:25,h:1,ako:'bebas',rays:'principal'},
 MIKROSKOP:{fob:1,fok:5,sob:1.2,Sn:25,h:.2,ako:'tanpa'},
 TEROPONG:{fob:50,fok:5,fp:2,Sn:25,alpha:1,jenis:'bintang',ako:'tanpa'},
 OBSCURA:{h:15,s:60,sp:15,D:1},
 CELAH_TUNGGAL:{a:.08,lam:530,L:1.5},
 KISI_DIFRAKSI:{N:300,lam:530,L:1.2},
 SPEKTROMETER_KISI:{N:300,L:1.0,mOrd:1},
 CELAH_GANDA:{d:.20,lam:530,L:1.5},
 LAPISAN_TIPIS:{nf:1.33,d:300,lam:530,i:15,ns:1.00},
 CINCIN_NEWTON:{R:1.5,lam:530,n:1.00}
};