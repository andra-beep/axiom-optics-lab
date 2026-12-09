/* ============================================================
   AXIOM | engine.js — state operasional, loop 60fps, HUD, analisis
   ============================================================ */
import {$,fmt,clamp,FDT,DUR,DEG,store,sfx,toast} from './core.js';
import {EXPS,LKPD} from './config.js';
import {S,P,noisy} from './state.js';
import {icon} from './icons.js';
import {t,tr} from './i18n.js';
import {kaleidoN,curvedCalc,physDatar,snellCalc,prismCalc,lensCalc,singleSlitCalc,gratingCalc,spectroCalc,youngCalc,thinFilmCalc,newtonCalc,lupCalc,LUP_STATE,microCalc,teleCalc,TELE_JENIS,obscuraCalc,OBS_KET} from './physics.js';
import {drawScene,trailPts,burst,positionConsole} from './scene.js';
import {addHist,drawCharts,renderDataTable,renderHist,renderAIHead} from './panels.js';

const PRESET_NAMES=tr({spion:'Spion (cembung)',reflektor:'Reflektor (cekung)',teleskop:'Teleskop (cekung)',
 lup:'Lup (lensa cembung)',kamera:'Kamera (lensa cembung)',miopi:'Kacamata Miopi'});

export function playPause(){
 if(S.finished){startRun();return}
 S.running&&!S.paused?pauseRun():startRun();sfx.click()}
export function startRun(){
 if(S.running&&!S.paused)return;
 if(S.running&&S.paused){S.paused=false;$('btnPlay').innerHTML=icon('pause',18);return}
 resetRun(true);S.running=true;acc=0;
 $('btnPlay').innerHTML=icon('pause',18);$('scrub').disabled=false;sfx.start()}
export function pauseRun(){S.paused=true;$('btnPlay').innerHTML=icon('play',18)}
export function resetRun(silent){
 S.running=false;S.paused=false;S.finished=false;S.frame=0;trailPts.length=0;burst.length=0;
 S.data=[];$('scrub').value=0;$('scrub').max=0;$('scrub').disabled=true;
 $('btnPlay').innerHTML=icon('play',18);$('tTot').textContent=EXPS[S.exp].photon?'0.0':'100';
 $('console').classList.remove('show');renderAIHead();updateHUD()}

export function analyzeExp(){
 const p=P(),e=S.exp;let txt='',mis='',hit=null;
 if(e==='DATAR'){
  txt=t('Konstruksi bayangan cermin datar: bayangan bersifat MAYA, TEGAK, SAMA BESAR — jarak bayangan s′ = s = {a} m, tinggi h′ = h = {b} m, terletak simetris di belakang cermin. Satu baris data masuk Tabel Data.',{a:fmt(p.s,1),b:fmt(p.h,1)});
  if(p.h*100>p.D)mis=t('Catatan: Tinggi benda ({h} m) melebihi panjang cermin ({d} cm) — perbesar Diameter cermin (D) di panel Parameter.',{h:fmt(p.h,1),d:p.D});
 }
 else if(e==='BAUR'){const sp=p.rough/100*60;
  txt=p.rough<5?
   t('Kekasaran ~0% → pemantulan TERATUR (specular): seluruh berkas pantul menyatu pada satu arah θᵢ = θᵣ = {a}°.',{a:fmt(p.i,0)}):
   t('Kekasaran {a}% → berkas pantul menyebar ±{b}° (pemantulan {c}).',{a:p.rough,b:fmt(sp,0),c:p.rough>60?t('BAUR kuat'):t('semi-baur')});
  if(p.rough>0&&p.rough<40)mis='Catatan: Bandingkan ekstrem kekasaran 0% vs 100% untuk melihat konsentrasi berkas pantul.';}
 else if(e==='KALEIDO'){const n=kaleidoN(p.theta);
  txt=t('θ = {a}° → 360/θ = {b} → jumlah bayangan n = {c}. Bayangan terletak merata pada lingkaran berpusat di poros.',{a:p.theta,b:fmt(360/p.theta,1),c:n});
  if(360/p.theta<=2.5)mis='Catatan: θ sangat kecil → n sangat besar. Cermin sejajar (θ→0) memberi bayangan tak terhingga.';}
 else if(e==='SNELLIUS'){
  const c=snellCalc(p);
  if(c.tir){
   txt=t('Pemantulan Internal Total (TIR): karena n₁ ({a}) > n₂ ({b}) dan sudut datang θ₁ = {c}° melebihi sudut kritis θc = {d}°, tidak ada sinar bias yang keluar ke medium 2 — seluruh berkas dipantulkan sempurna dengan θᵣ = {e}°.',{a:fmt(c.n1,2),b:fmt(c.n2,2),c:fmt(c.th1,0),d:fmt(c.thC,2),e:fmt(c.th1,0)});
   mis='Aplikasi nyata: prinsip pemantulan internal total ini digunakan pada kabel serat optik dan berlian.';
  }else{
   const arah=t(c.n2>c.n1?'mendekati garis normal (medium lebih rapat)':c.n2<c.n1?'menjauhi garis normal (medium kurang rapat)':'lurus tanpa pembelokan (n₁ = n₂)');
   txt=t('Hukum Snellius: n₁ sin {a}° = n₂ sin θ₂ → diperoleh sudut bias θ₂ = {b}°. Sinar dibiaskan {c}.',{a:fmt(c.th1,0),b:fmt(c.th2,2),c:arah});
   if(c.thC!==null)mis=t('Catatan: Sudut kritis batas medium ini adalah θc = {a}°. Naikkan θ₁ di atas {b}° untuk mengamati TIR.',{a:fmt(c.thC,2),b:fmt(c.thC,1)});
  }
 }
 else if(e==='PRISMA'){
  const c=prismCalc(p);
  if(c.tir){
   txt=t('Pada sudut datang θ₁ = {a}° dan prisma β = {b}° (n = {c}), sudut datang di sisi keluar (r₂ = {d}°) melampaui sudut kritis kaca → sinar mengalami pemantulan internal di dalam prisma.',{a:fmt(c.th1,0),b:c.beta,c:fmt(c.n,2),d:fmt(c.r2,1)});
   mis='Catatan: Perbesar sudut datang θ₁ atau perkecil sudut pembias β agar sinar dapat menembus keluar sisi kanan prisma.';
  }else{
   txt=t('Pembiasan prisma (β = {a}°, n = {b}): sinar datang θ₁ = {c}° dibiaskan di dalam kaca (r₁ = {d}°, r₂ = {e}°) dan keluar dengan sudut θ₂ = {f}°. Total pembelokan sudut deviasi δ = {g}° (deviasi minimum δmin = {h}°).',{a:c.beta,b:fmt(c.n,2),c:fmt(c.th1,0),d:fmt(c.r1,1),e:fmt(c.r2,1),f:fmt(c.th2,2),g:fmt(c.dev,2),h:fmt(c.devMin,2)});
   if(!S.o.disp)mis='Tips: Aktifkan overlay "Dispersi cahaya putih" di panel Parameter untuk melihat penguraian spektrum merah hingga ungu.';
  }
 }
 else if(e==='LENSA_CEMBUNG'||e==='LENSA_CEKUNG'){
  const concave=e==='LENSA_CEKUNG';
  const c=lensCalc(p,concave);
  const preset=S.presetMap[e];
  const nm=preset&&PRESET_NAMES[preset]?PRESET_NAMES[preset]:EXPS[e].short;
  if(c.inf){
   txt=t('{a}: s = f = {b} m → s′ = ∞. Sinar bias keluar SEJAJAR sumbu utama — bayangan terbentuk di tak hingga.',{a:nm,b:fmt(p.f,2)});
   mis='Catatan: Ketika benda berada tepat di titik fokus F₁ lensa cembung, berkas bias menjadi sejajar (kolimator).';
  }else{
   const nm2=t(c.real?'NYATA':'MAYA')+', '+t(c.tegak?'TEGAK':'TERBALIK')+', '+c.size+' ('+fmt(Math.abs(c.M),2)+'×)';
   txt=t('{a}: s = {b} m, f = {c}{d} m → s′ = {e} m ({f} lensa). M = −s′/s = {g}. Bayangan: {h}. h′ = {i} m.',{a:nm,b:fmt(p.s,1),c:concave?'−':'',d:fmt(c.fAbs,2),e:fmt(c.sPrime,2),f:c.real?t('di kanan / belakang'):t('di kiri / depan'),g:fmt(c.M,3),h:nm2,i:fmt(c.hp,2)});
   if(concave)mis='Catatan: Lensa cekung selalu menghasilkan bayangan maya, tegak, diperkecil di depan lensa — digunakan untuk mengoreksi rabun jauh (miopi).';
   else if(p.s<p.f)mis='Catatan: s < f pada lensa cembung menghasilkan bayangan maya, tegak, diperbesar di depan lensa — prinsip kerja lup (kaca pembesar).';
  }
 }
 else if(e==='LUP'){
  const c=lupCalc(p);
  if(c.state==='nyata'){
   txt=t('Lup f = {a} cm dengan benda s = {b} cm (> f): bayangan NYATA terbalik di belakang lensa (s′ = {c} cm). Lensa tidak berfungsi sebagai lup.',{a:fmt(c.f,1),b:fmt(c.s,2),c:fmt(c.sPrime,2)});
   mis='Catatan: Lup bekerja bila benda diletakkan di antara lensa dan titik fokus (s ≤ f).';
  }else if(c.inf){
   txt=t('Tanpa akomodasi: benda di titik fokus (s = f = {a} cm) → sinar masuk mata sejajar, bayangan di tak hingga, mata rileks. Perbesaran anguler M = Sn/f = {b}/{a} = {c}×.',{a:fmt(c.f,1),b:fmt(c.Sn,0),c:fmt(c.Ma,2)});
   mis=t('Bandingkan dengan akomodasi maksimum: M = Sn/f + 1 = {a}× — lebih besar, tetapi mata cepat lelah.',{a:fmt(c.Mmaks,2)});
  }else{
   txt=t('Lup f = {a} cm, s = {b} cm → bayangan maya, tegak, diperbesar pada {c} cm di depan lensa (s′ = {d} cm). Perbesaran anguler M = Sn/s = {e}/{b} = {f}×. {g}.',{a:fmt(c.f,1),b:fmt(c.s,2),c:fmt(c.x,1),d:fmt(c.sPrime,1),e:fmt(c.Sn,0),f:fmt(c.Ma,2),g:t(LUP_STATE[c.state])});
   if(c.state==='maks')mis=t('Akomodasi maksimum: M = Sn/f + 1 = {a} + 1 = {b}× (perbesaran terbesar lup ini).',{a:fmt(c.Mtanpa,2),b:fmt(c.Mmaks,2)});
   else if(c.state==='dekat')mis=t('Bayangan berada {a} cm dari mata, lebih dekat dari titik dekat Sn = {b} cm sehingga tidak dapat dilihat jelas. Jauhkan benda mendekati F.',{a:fmt(c.x,1),b:fmt(c.Sn,0)});
   else mis=t('Perbesaran lup ini berkisar dari {a}× (tanpa akomodasi) sampai {b}× (akomodasi maksimum).',{a:fmt(c.Mtanpa,2),b:fmt(c.Mmaks,2)});
  }
 }
 else if(e==='MIKROSKOP'){
  const c=microCalc(p);
  if(!c.ok){
   txt=t('Benda diletakkan pada sob = {a} cm, tidak lebih jauh dari fokus objektif fob = {b} cm, sehingga objektif tidak membentuk bayangan nyata. Mikroskop tidak berfungsi.',{a:fmt(c.sob,1),b:fmt(c.fob,1)});
   mis='Catatan: Letakkan benda sedikit di luar fokus objektif (fob < sob < 2fob) agar bayangan objektif nyata dan diperbesar.';
  }else{
   txt=t('Objektif fob = {a} cm, sob = {b} cm → s′ob = {c} cm, Mob = {d}×. Okuler fok = {e} cm ({f}) → sok = {g} cm, Mok = {h}×. Panjang tabung d = {i} cm. Perbesaran total M = Mob × Mok = {j}×; bayangan akhir maya dan terbalik terhadap benda.',
    {a:fmt(c.fob,1),b:fmt(c.sob,1),c:fmt(c.spob,2),d:fmt(c.Mob,2),e:fmt(c.fok,1),f:t(c.maks?'akomodasi maksimum':'tanpa akomodasi'),g:fmt(c.sok,2),h:fmt(c.Mok,2),i:fmt(c.d,2),j:fmt(c.M,1)});
   const o=microCalc({...p,ako:c.maks?'tanpa':'maks'});
   mis=t('Bandingkan: pada {m} perbesaran menjadi {M}× dengan panjang tabung {d} cm.',{m:t(c.maks?'tanpa akomodasi':'akomodasi maksimum'),M:fmt(o.M,1),d:fmt(o.d,2)});
  }
 }
 else if(e==='OBSCURA'){
  const c=obscuraCalc(p);
  txt=t('Lilin setinggi h = {h} cm pada jarak s = {s} cm dari lubang jarum membentuk bayangan nyata dan terbalik di layar s′ = {sp} cm: M = s′/s = {m}×, h′ = {hp} cm. Lubang D = {D} mm menghasilkan bercak buram B ≈ {B} mm (geometri {g} mm + difraksi {d} mm) → bayangan {k}.',
   {h:fmt(c.h,0),s:fmt(c.s,0),sp:fmt(c.sp,0),m:fmt(c.M,3),hp:fmt(Math.abs(c.hp),2),D:fmt(c.D,1),B:fmt(c.B,2),g:fmt(c.Bg,2),d:fmt(c.Bd,2),k:t(OBS_KET[c.ket]).toLowerCase()});
  mis=Math.abs(c.D-c.Dopt)<.1?t('Catatan: D sudah mendekati diameter optimum {o} mm — bayangan paling tajam untuk s dan s′ ini.',{o:fmt(c.Dopt,2)})
   :c.D>c.Dopt?t('Catatan: Lubang lebih besar dari optimum ({o} mm): bayangan terang tetapi buram karena berkas dari tiap titik benda melebar. Perkecil D.',{o:fmt(c.Dopt,2)})
   :t('Catatan: Lubang lebih kecil dari optimum ({o} mm): difraksi mulai membuat bayangan buram dan bayangan juga redup. Perbesar D.',{o:fmt(c.Dopt,2)});
 }
 else if(e==='TEROPONG'){
  const c=teleCalc(p);
  if(!c.ok){
   txt=t('Pada akomodasi maksimum, okuler cekung harus berada {s} cm di depan bayangan objektif — lebih jauh dari panjang fokus objektif fob = {f} cm. Teropong panggung ini tidak dapat dibentuk.',{s:fmt(c.sok,2),f:fmt(c.fob,0)});
   mis='Catatan: Perbesar fob atau perkecil fok.';
  }else{
   txt=t('{j}: fob = {a} cm, fok = {b} cm ({m}) → |sok| = {s} cm, perbesaran anguler M = fob/|sok| = {M}×. Benda yang tampak dengan sudut α = {al}° terlihat dengan sudut β = {be}°. Panjang teropong d = {d} cm; bayangan akhir {o}.',
    {j:t(TELE_JENIS[c.jenis]),a:fmt(c.fob,0),b:fmt(c.fok,1),m:t(c.maks?'akomodasi maksimum':'tanpa akomodasi'),s:fmt(c.sok,2),M:fmt(c.M,1),al:fmt(c.al,1),be:fmt(c.beta,1),d:fmt(c.d,2),o:t(c.tegak?'tegak':'terbalik')});
   mis=c.jenis==='bintang'?'Catatan: Bayangan terbalik tidak menjadi masalah untuk mengamati bintang. Untuk benda di bumi dipakai lensa pembalik (teropong bumi) atau okuler cekung (teropong panggung).'
    :c.jenis==='bumi'?t('Catatan: Lensa pembalik membalik bayangan tanpa mengubah perbesaran, tetapi menambah panjang teropong sebesar 4fp = {p} cm.',{p:fmt(4*c.fp,1)})
    :'Catatan: Okuler cekung diletakkan sebelum bayangan objektif terbentuk, sehingga bayangan tegak dan teropong lebih pendek, tetapi medan pandangnya sempit.';
  }
 }
 else if(e==='CELAH_TUNGGAL'){
  const c=singleSlitCalc(p);
  if(c.th1===null){
   txt=t('Lebar celah a = {a} mm terlalu kecil dibanding panjang gelombang λ = {b} nm sehingga pita gelap pertama tidak terbentuk.',{a:fmt(c.a_mm,2),b:c.lam_nm});
  }else{
   txt=t('Difraksi celah tunggal (a = {a} mm, λ = {b} nm, L = {c} m): pita gelap pertama (p = 1) terletak pada sudut θ₁ = {d}° atau y₁ = {e} mm dari pusat, menghasilkan lebar terang pusat 2y₁ = {f} mm.',{a:fmt(c.a_mm,2),b:c.lam_nm,c:fmt(c.L,1),d:fmt(c.th1,2),e:fmt(c.y1_mm,2),f:fmt(c.width_mm,2)});
   mis='Hubungan terbalik: mempersempit celah a membuat pola difraksi semakin melebar di layar.';
  }
 }
 else if(e==='KISI_DIFRAKSI'){
  const c=gratingCalc(p);
  const o1=c.orders[1];
  txt=t('Kisi difraksi N = {a} garis/mm (konstanta kisi d = {b} μm) disinari λ = {c} nm pada jarak layar L = {d} m. Teramati hingga orde m_max = {e}',{a:c.N,b:fmt(c.d_um,2),c:c.lam_nm,d:fmt(c.L,1),e:c.mMax})
   +(o1?t(', dengan orde pertama pada θ₁ = {a}° (y₁ = {b} cm).',{a:fmt(o1.th,2),b:fmt(o1.y_cm,2)}):'.');
  mis='Persamaan kisi: d sin θₘ = m λ. Semakin besar N (celah makin rapat), sudut belok θₘ semakin besar.';
 }
 else if(e==='SPEKTROMETER_KISI'){
  const c=spectroCalc(p);
  txt=t('Spektrometer kisi N = {a} garis/mm pada orde m = {b} (L = {c} m): spektrum cahaya putih terurai dari ungu ({d}°) hingga merah ({e})',{a:c.N,b:c.mOrd,c:fmt(c.L,1),d:fmt(c.vLine.th,1),e:c.rLine.vis?fmt(c.rLine.th,1)+'°':'>90°'})
   +(c.fullVis?t(' dengan lebar pita Δy = {a} cm di layar.',{a:fmt(c.dy_cm,2)}):'.');
  if(c.overlap)mis=t('Perhatian: Pada orde m = {a}, ujung merah spektrum bertumpuk dengan ungu orde m = {b}.',{a:c.mOrd,b:c.mOrd+1});
  else mis='Kebalikan dari prisma: pada kisi difraksi, cahaya merah dibelokkan lebih jauh daripada ungu karena λ_merah > λ_ungu.';
 }
 else if(e==='CELAH_GANDA'){
  const c=youngCalc(p);
  txt=t('Interferensi celah ganda Young (d = {a} mm, λ = {b} nm, L = {c} m): jarak antar pita terang berdekatan Δy = λL/d = {d} mm, dengan pita gelap pertama terletak di setengah jaraknya ({e} mm).',{a:fmt(c.d_mm,2),b:c.lam_nm,c:fmt(c.L,1),d:fmt(c.dy_mm,2),e:fmt(c.dy_mm*0.5,2)});
  mis='Hubungan kunci: memperkecil jarak antar celah d atau memperpanjang jarak layar L membuat jarak antar frinji Δy semakin lebar.';
 }
 else if(e==='LAPISAN_TIPIS'){
  const c=thinFilmCalc(p);
  txt=t('Interferensi lapisan tipis (n = {a}, tebal d = {b} nm, λ = {c} nm, θ₁ = {d}°): selisih lintasan optik 2nd cos r = {e} nm ({f} λ) menghasilkan intensitas pantul relatif {g}% ({h}).',{a:fmt(c.nf,2),b:c.d_nm,c:c.lam_nm,d:c.th1,e:fmt(c.opd_nm,1),f:fmt(c.orderRatio,2),g:fmt(c.relInt*100,0),h:c.state});
  mis=c.netFlip
   ?'Hanya pantulan batas atas (udara → lapisan) yang mengalami pembalikan fase π, sehingga tebal d = λ / 4n justru menghasilkan pantulan TERANG.'
   :'Kedua pantulan (udara → lapisan dan lapisan → kaca) mengalami pembalikan fase π sehingga saling meniadakan; tebal d = λ / 4n menghasilkan interferensi destruktif (lapisan anti-refleksi).';
 }
 else if(e==='CINCIN_NEWTON'){
  const c=newtonCalc(p);
  txt=t('Cincin Newton (R = {a} m, λ = {b} nm, medium celah n = {c}): pusat lensa tampak GELAP akibat pembalikan fase π, dikelilingi cincin gelap ke-1 pada r₁ = {d} mm dan ke-2 pada r₂ = {e} mm.',{a:fmt(c.R,1),b:c.lam_nm,c:fmt(c.n,2),d:fmt(c.rDark1_mm,2),e:fmt(c.rDark2_mm,2)});
  mis='Jika ruang udara di bawah lensa diisi cairan (n > 1), jari-jari cincin menyusut sebesar faktor 1/√n.';
 }
 else{const convex=e==='CEMBUNG';
  const c=curvedCalc(p,convex);
  const preset=S.presetMap[e];
  const nm=preset&&PRESET_NAMES[preset]?PRESET_NAMES[preset]:EXPS[e].short;
  if(c.inf){txt=t('{a}: s = f = {b} m → s′ = ∞. Sinar-sinar pantul SEJAJAR — bayangan terbentuk di tak hingga.',{a:nm,b:fmt(p.R/2,2)});
   mis='Catatan: Sinar pantul paralel satu sama lain — prinsip reflektor senter.';}
  else{const nm2=t(c.real?'NYATA':'MAYA')+', '+t(c.tegak?'TEGAK':'TERBALIK')+', '+c.size+' ('+fmt(Math.abs(c.M),2)+'×)';
   txt=t('{a}: s={b} m, f={c} m → s′ = {d} m ({e} cermin). M = −s′/s = {f}. Bayangan: {g}. h′ = {h} m.',{a:nm,b:fmt(p.s,1),c:fmt(c.fAbs,2),d:fmt(c.sPrime,2),e:c.real?t('di depan'):t('di belakang'),f:fmt(c.M,3),g:nm2,h:fmt(c.hp,2)});
   if(e==='CEMBUNG')mis='Catatan: Cermin cembung selalu menghasilkan bayangan maya, tegak, diperkecil.';
   if(e==='CEKUNG'&&p.s<p.R/2)mis='Catatan: s < f membuat sinar pantul divergen sehingga terbentuk bayangan maya tegak diperbesar.';
   if(S.o.noise)mis='Catatan: Mode noise aktif — titik rekaman mengandung ketidakpastian ±2%.';}}
 return{txt,mis,hit}}

let typeIv=0;
export function finishRun(){
 S.running=false;S.finished=true;$('btnPlay').innerHTML=icon('replay',18);
 const r=analyzeExp();
 let row=null;
 const p=P(),R=S.rows[S.exp];if(R.length>60)R.shift();
 const nextN=(R.length?R[R.length-1].n:0)+1; // nomor tetap urut walau baris lama dibuang
 sfx.finish();
 if(S.exp==='DATAR'){
  row={n:nextN,s:p.s,sp:p.s,h:p.h,hp:p.h,sifat:t('maya, tegak, sama besar')};
 }
 else if(S.exp==='BAUR'){
  if(S.pts.BAUR.length>80)S.pts.BAUR.shift();
  S.pts.BAUR.push({x:p.rough,y:p.rough/100*60});
  row={n:nextN,rough:p.rough,sp:p.rough/100*60};
 }
 else if(S.exp==='KALEIDO'){
  if(S.pts.KALEIDO.length>80)S.pts.KALEIDO.shift();
  S.pts.KALEIDO.push({x:p.theta,y:kaleidoN(p.theta)});
  row={n:nextN,th:p.theta,nB:kaleidoN(p.theta)};
 }
 else if(S.exp==='SNELLIUS'){
  const c=snellCalc(p);
  if(!c.tir){
   if(S.pts.SNELLIUS.length>80)S.pts.SNELLIUS.shift();
   S.pts.SNELLIUS.push({x:Math.sin(c.th1*DEG),y:Math.sin(c.th2*DEG)});
  }
  row={n:nextN,n1:c.n1,n2:c.n2,th1:c.th1,th2:c.tir?'TIR':fmt(c.th2,2)+'°',
   ket:t(c.tir?'Pemantulan Total':(c.n2>c.n1?'Mendekati normal':'Menjauhi normal'))};
 }
 else if(S.exp==='PRISMA'){
  const c=prismCalc(p);
  if(!c.tir){
   if(S.pts.PRISMA.length>80)S.pts.PRISMA.shift();
   S.pts.PRISMA.push({x:c.th1,y:c.dev});
  }
  row={n:nextN,beta:c.beta,nKaca:c.n,th1:c.th1,th2:c.tir?'TIR':fmt(c.th2,2)+'°',dev:c.tir?'TIR':fmt(c.dev,2)+'°'};
 }
 else if(S.exp==='LENSA_CEMBUNG'||S.exp==='LENSA_CEKUNG'){
  const concave=S.exp==='LENSA_CEKUNG';
  const c=lensCalc(p,concave);
  if(!c.inf&&!S.o.noise){
   if(S.pts[S.exp].length>80)S.pts[S.exp].shift();
   S.pts[S.exp].push({x:1/p.s,y:1/c.sPrime});
   if(S.ptsM[S.exp].length>80)S.ptsM[S.exp].shift();
   S.ptsM[S.exp].push({x:p.s,y:c.M});
   row={n:nextN,s:p.s,sp:c.sPrime,M:c.M,
    sifat:t(c.real?'nyata':'maya')+', '+t(c.tegak?'tegak':'terbalik')+', '+c.size};
  }
  if(!c.inf&&S.o.noise){
   const spm=noisy(c.sPrime);
   if(S.pts[S.exp].length>80)S.pts[S.exp].shift();
   S.pts[S.exp].push({x:1/p.s,y:1/spm});
   const err=Math.abs((spm-c.sPrime)/c.sPrime*100);
   r.txt+=t(' [noise] s′ terukur = {a} m → error {b}% terhadap teori.',{a:fmt(spm,2),b:fmt(err,1)});
   row={n:nextN,s:p.s,sp:spm,M:c.M,
    sifat:t(c.real?'nyata':'maya')+', '+t(c.tegak?'tegak':'terbalik')+', '+t('terukur')};
  }
  if(c.inf)toast('s = f → bayangan di tak hingga; titik data tak terdefinisi');
 }
 else if(S.exp==='LUP'){
  const c=lupCalc(p);
  if(c.state==='nyata')toast('s > f → bayangan nyata; bukan fungsi lup, data tidak dicatat');
  else{
   if(S.pts.LUP.length>80)S.pts.LUP.shift();
   S.pts.LUP.push({x:1/c.s,y:c.Ma});
   row={n:nextN,f:c.f,s:c.s,Sn:c.Sn,x:c.inf?null:c.x,M:c.Ma, // null = ∞ (JSON tak bisa simpan Infinity)
    mata:t(LUP_STATE[c.state])};
  }
 }
 else if(S.exp==='MIKROSKOP'){
  const c=microCalc(p);
  if(!c.ok)toast('sob ≤ fob → bukan bayangan nyata; data tidak dicatat');
  else{
   if(S.pts.MIKROSKOP.length>80)S.pts.MIKROSKOP.shift();
   S.pts.MIKROSKOP.push({x:c.sob,y:c.Mob});
   row={n:nextN,fob:c.fob,fok:c.fok,sob:c.sob,spob:c.spob,d:c.d,Mob:c.Mob,Mok:c.Mok,M:c.M,mode:t(c.maks?'akomodasi maksimum':'tanpa akomodasi')};
  }
 }
 else if(S.exp==='OBSCURA'){
  const c=obscuraCalc(p);
  if(S.pts.OBSCURA.length>80)S.pts.OBSCURA.shift();
  S.pts.OBSCURA.push({x:c.sp/c.s,y:Math.abs(c.hp)/c.h});
  row={n:nextN,h:c.h,s:c.s,sp:c.sp,hp:Math.abs(c.hp),M:c.M,D:c.D,B:c.B,ket:t(OBS_KET[c.ket])};
 }
 else if(S.exp==='TEROPONG'){
  const c=teleCalc(p);
  if(!c.ok)toast('Teropong panggung tidak dapat dibentuk; data tidak dicatat');
  else{
   if(S.pts.TEROPONG.length>80)S.pts.TEROPONG.shift();
   S.pts.TEROPONG.push({x:c.fob/c.fok,y:c.M});
   row={n:nextN,jenis:t(TELE_JENIS[c.jenis]),fob:c.fob,fok:c.fok,sok:c.sok,d:c.d,M:c.M,mode:t(c.maks?'akomodasi maksimum':'tanpa akomodasi'),bay:t(c.tegak?'tegak':'terbalik')};
  }
 }
 else if(S.exp==='CELAH_TUNGGAL'){
  const c=singleSlitCalc(p);
  if(c.y1_mm!==null){
   if(S.pts.CELAH_TUNGGAL.length>80)S.pts.CELAH_TUNGGAL.shift();
   S.pts.CELAH_TUNGGAL.push({x:1/c.a_mm,y:c.y1_mm});
  }
  row={n:nextN,a:c.a_mm,lam:c.lam_nm,L:c.L,
   y1:c.y1_mm!==null?fmt(c.y1_mm,2):'—',lebar:c.width_mm!==null?fmt(c.width_mm,2):'—'};
 }
 else if(S.exp==='KISI_DIFRAKSI'){
  const c=gratingCalc(p);
  c.orders.forEach(o=>{
   if(S.pts.KISI_DIFRAKSI.length>80)S.pts.KISI_DIFRAKSI.shift();
   S.pts.KISI_DIFRAKSI.push({x:o.m,y:o.sinTh});
  });
  const o1=c.orders[1];
  row={n:nextN,N:c.N,d_um:fmt(c.d_um,2),lam:c.lam_nm,
   th1:o1?fmt(o1.th,2)+'°':'—',y1:o1?fmt(o1.y_cm,2)+' cm':'—'};
 }
 else if(S.exp==='SPEKTROMETER_KISI'){
  const c=spectroCalc(p);
  if(c.fullVis){
   if(S.pts.SPEKTROMETER_KISI.length>80)S.pts.SPEKTROMETER_KISI.shift();
   S.pts.SPEKTROMETER_KISI.push({x:c.N,y:c.dy_cm});
  }
  row={n:nextN,N:c.N,m:c.mOrd,
   thV:c.vLine.vis?fmt(c.vLine.th,1)+'°':'—',
   thR:c.rLine.vis?fmt(c.rLine.th,1)+'°':'—',
   dy:c.fullVis?fmt(c.dy_cm,2)+' cm':t('Terpotong')};
 }
 else if(S.exp==='CELAH_GANDA'){
  const c=youngCalc(p);
  if(S.pts.CELAH_GANDA.length>80)S.pts.CELAH_GANDA.shift();
  S.pts.CELAH_GANDA.push({x:1/c.d_mm,y:c.dy_mm});
  row={n:nextN,d:c.d_mm,lam:c.lam_nm,L:c.L,dy:fmt(c.dy_mm,2),yg1:fmt(c.dy_mm*0.5,2)};
 }
 else if(S.exp==='LAPISAN_TIPIS'){
  const c=thinFilmCalc(p);
  if(S.pts.LAPISAN_TIPIS.length>80)S.pts.LAPISAN_TIPIS.shift();
  S.pts.LAPISAN_TIPIS.push({x:c.d_nm,y:c.relInt*100});
  row={n:nextN,nf:fmt(c.nf,2),d:c.d_nm,lam:c.lam_nm,opd:fmt(c.opd_nm,1),status:c.state};
 }
 else if(S.exp==='CINCIN_NEWTON'){
  const c=newtonCalc(p);
  if(S.pts.CINCIN_NEWTON.length>80)S.pts.CINCIN_NEWTON.shift();
  S.pts.CINCIN_NEWTON.push({x:c.R,y:c.rDark1_mm*c.rDark1_mm});
  row={n:nextN,R:fmt(c.R,1),lam:c.lam_nm,nMed:fmt(c.n,2),r1:fmt(c.rDark1_mm,2),r2:fmt(c.rDark2_mm,2)};
 }
 else{
  const convex=S.exp==='CEMBUNG';
  const c=curvedCalc(p,convex);
  if(!c.inf&&!S.o.noise){
   if(S.pts[S.exp].length>80)S.pts[S.exp].shift();
   S.pts[S.exp].push({x:1/p.s,y:1/c.sPrime});
   if(S.ptsM[S.exp].length>80)S.ptsM[S.exp].shift();
   S.ptsM[S.exp].push({x:p.s,y:c.M});
   row={n:nextN,s:p.s,sp:c.sPrime,M:c.M,
    sifat:t(c.real?'nyata':'maya')+', '+t(c.tegak?'tegak':'terbalik')+', '+c.size};
  }
  if(!c.inf&&S.o.noise){
   const spm=noisy(c.sPrime);
   if(S.pts[S.exp].length>80)S.pts[S.exp].shift();
   S.pts[S.exp].push({x:1/p.s,y:1/spm});
   const err=Math.abs((spm-c.sPrime)/c.sPrime*100);
   r.txt+=t(' [noise] s′ terukur = {a} m → error {b}% terhadap teori.',{a:fmt(spm,2),b:fmt(err,1)});
   row={n:nextN,s:p.s,sp:spm,M:c.M,
    sifat:t(c.real?'nyata':'maya')+', '+t(c.tegak?'tegak':'terbalik')+', '+t('terukur')};
  }
  if(c.inf)toast('s = f → bayangan di tak hingga; titik data tak terdefinisi');
 }
 if(row){
  R.push(row);store.set('rows_v2',S.rows);
  dispatchEvent(new Event('axiom:data-changed'));
  const g=LKPD[S.exp];
  if(S.appMode==='guided'&&g&&R.length===g.minRows){
   toast(t('Target {n} data LKPD tercapai — lanjutkan ke tahap analisis',{n:g.minRows}));
  }
 }
 store.set('pts',S.pts);store.set('ptsM',S.ptsM);
 setTimeout(positionConsole,140);
 const pEl=$('conTxt');pEl.textContent='';let j=0;
 clearInterval(typeIv);
 typeIv=setInterval(()=>{pEl.textContent=r.txt.slice(0,++j)+' ▌';
  if(j>=r.txt.length){clearInterval(typeIv);pEl.textContent=r.txt}},12);
 const misEl=$('conMis');
 if(r.mis){misEl.style.display='block';misEl.textContent=r.mis}else misEl.style.display='none';
 addHist();drawCharts();renderDataTable();renderHist();
 clearTimeout(window._conTO);
 window._conTO=setTimeout(()=>$('console').classList.remove('show'),12000)}
export function closeConsole(){
 clearTimeout(window._conTO);
 $('console').classList.remove('show');sfx.click()}
function physStep(){
 const u=clamp(S.data.length*FDT*S.speed/DUR,0,EXPS[S.exp].photon?2:1);
 S.data.push({u});
 S.frame=S.data.length-1;$('scrub').max=S.frame;$('scrub').value=S.frame;
 if(u>=(EXPS[S.exp].photon?2:1))finishRun()}
export function curFrame(){
 return S.data.length?S.data[clamp(S.frame,0,S.data.length-1)]:{u:0}}

export function updateHUD(){
 const e=S.exp,p=P();let cells='';
 cells+=`<div class="tchip g"><small>EKSPERIMEN</small><b style="color:var(--acc)">${EXPS[e].short}</b></div>`;
 if(e==='DATAR'){
  cells+=`<div class="tchip g"><small>s′ = s</small><b style="color:var(--ok)">${fmt(p.s,1)} m</b></div>
   <div class="tchip g"><small>h′ = h</small><b style="color:var(--acc2)">${fmt(p.h,1)} m</b></div>
   <div class="tchip g"><small>SIFAT</small><b style="color:var(--warn)">MAYA·TEGAK</b></div>
   <div class="tchip g"><small>DIAMETER</small><b style="color:var(--acc)">${p.D} cm</b></div>`}
 else if(e==='BAUR'){const sp=p.rough/100*60;
  cells+=`<div class="tchip g"><small>θᵢ</small><b style="color:var(--ok)">${fmt(p.i,0)}°</b></div>
   <div class="tchip g"><small>KEKASARAN</small><b style="color:var(--acc2)">${p.rough}%</b></div>
   <div class="tchip g"><small>SEBARAN</small><b style="color:var(--warn)">±${fmt(sp,0)}°</b></div>
   <div class="tchip g"><small>JENIS</small><b style="color:${p.rough<10?'var(--ok)':'var(--warn)'}">${p.rough<10?'TERATUR':p.rough>60?'BAUR':'SEMI'}</b></div>`}
 else if(e==='KALEIDO'){const n=kaleidoN(p.theta);
  cells+=`<div class="tchip g"><small>SUDUT θ</small><b style="color:var(--ok)">${p.theta}°</b></div>
   <div class="tchip g"><small>360/θ</small><b style="color:var(--acc2)">${fmt(360/p.theta,1)}</b></div>
   <div class="tchip g"><small>BAYANGAN n</small><b style="color:var(--warn)">${n}</b></div>`}
 else if(e==='SNELLIUS'){const c=snellCalc(p);
  cells+=`<div class="tchip g"><small>n₁ → n₂</small><b style="color:var(--ok)">${fmt(c.n1,2)} → ${fmt(c.n2,2)}</b></div>
   <div class="tchip g"><small>θ₁ DATANG</small><b style="color:var(--acc2)">${fmt(c.th1,0)}°</b></div>
   <div class="tchip g"><small>θ₂ BIAS</small><b style="color:${c.tir?'var(--bad)':'var(--warn)'}">${c.tir?'TIR':fmt(c.th2,1)+'°'}</b></div>
   <div class="tchip g"><small>SUDUT KRITIS θc</small><b style="color:var(--acc)">${c.thC!==null?fmt(c.thC,1)+'°':'—'}</b></div>`}
 else if(e==='PRISMA'){const c=prismCalc(p);
  cells+=`<div class="tchip g"><small>PRISMA (β · n)</small><b style="color:var(--ok)">${c.beta}° · ${fmt(c.n,2)}</b></div>
   <div class="tchip g"><small>θ₁ → θ₂</small><b style="color:var(--acc2)">${fmt(c.th1,0)}° → ${c.tir?'TIR':fmt(c.th2,1)+'°'}</b></div>
   <div class="tchip g"><small>DEVIASI δ</small><b style="color:var(--warn)">${c.tir?'TIR':fmt(c.dev,1)+'°'}</b></div>
   <div class="tchip g"><small>δ MINIMUM</small><b style="color:var(--acc)">${c.devMin!==null?fmt(c.devMin,1)+'°':'—'}</b></div>`}
 else if(e==='LENSA_CEMBUNG'||e==='LENSA_CEKUNG'){const concave=e==='LENSA_CEKUNG';
  const c=lensCalc(p,concave);
  cells+=`<div class="tchip g"><small>FOKUS f</small><b style="color:var(--ok)">${concave?'−':''}${fmt(p.f,1)} m</b></div>
   <div class="tchip g"><small>s BENDA</small><b style="color:var(--acc2)">${fmt(p.s,1)} m</b></div>`;
  if(c.inf)cells+=`<div class="tchip g"><small>s′</small><b style="color:var(--warn)">∞</b></div>
   <div class="tchip g"><small>SINAR BIAS</small><b style="color:var(--warn)">SEJAJAR</b></div>`;
  else cells+=`<div class="tchip g"><small>s′ BAYANGAN</small><b style="color:var(--warn)">${fmt(c.sPrime,2)} m</b></div>
   <div class="tchip g"><small>M = −s′/s</small><b style="color:${c.tegak?'var(--ok)':'var(--bad)'}">${fmt(c.M,2)}×</b></div>`}
 else if(e==='LUP'){const c=lupCalc(p);
  const col={tanpa:'var(--ok)',maks:'var(--ok)',sebagian:'var(--acc)',dekat:'var(--bad)',nyata:'var(--bad)'}[c.state];
  cells+=`<div class="tchip g"><small>FOKUS f · s</small><b style="color:var(--ok)">${fmt(c.f,1)} · ${fmt(c.s,2)} cm</b></div>
   <div class="tchip g"><small>BAYANGAN DARI MATA</small><b style="color:var(--acc2)">${c.state==='nyata'?t('nyata'):c.inf?'∞':fmt(c.x,1)+' cm'}</b></div>
   <div class="tchip g"><small>M = Sn/s</small><b style="color:var(--warn)">${c.Ma===null?'—':fmt(c.Ma,2)+'×'}</b></div>
   <div class="tchip g"><small>MATA</small><b style="color:${col}">${t({tanpa:'RILEKS',maks:'AKOMODASI MAKS',sebagian:'AKOMODASI',dekat:'KABUR',nyata:'BUKAN LUP'}[c.state])}</b></div>`}
 else if(e==='MIKROSKOP'){const c=microCalc(p);
  cells+=`<div class="tchip g"><small>FOKUS fob · fok</small><b style="color:var(--ok)">${fmt(c.fob,1)} · ${fmt(c.fok,1)} cm</b></div>`;
  if(!c.ok)cells+=`<div class="tchip g"><small>OBJEKTIF</small><b style="color:var(--bad)">${t('sob ≤ fob')}</b></div>`;
  else cells+=`<div class="tchip g"><small>PANJANG TABUNG d</small><b style="color:var(--acc2)">${fmt(c.d,2)} cm</b></div>
   <div class="tchip g"><small>Mob × Mok</small><b style="color:var(--warn)">${fmt(c.Mob,2)} × ${fmt(c.Mok,2)}</b></div>
   <div class="tchip g"><small>M TOTAL</small><b style="color:var(--ok)">${fmt(c.M,1)}×</b></div>`}
 else if(e==='OBSCURA'){const c=obscuraCalc(p),col=c.ket==='tajam'?'var(--ok)':c.ket==='buram'?'var(--bad)':'var(--warn)';
  cells+=`<div class="tchip g"><small>BAYANGAN h′</small><b style="color:var(--acc2)">${fmt(Math.abs(c.hp),2)} cm</b></div>
   <div class="tchip g"><small>M = s′/s</small><b style="color:var(--warn)">${fmt(c.M,3)}×</b></div>
   <div class="tchip g"><small>BURAM B</small><b style="color:${col}">${fmt(c.B,2)} mm</b></div>
   <div class="tchip g"><small>D OPTIMUM</small><b style="color:var(--ok)">${fmt(c.Dopt,2)} mm</b></div>`}
 else if(e==='TEROPONG'){const c=teleCalc(p);
  cells+=`<div class="tchip g"><small>FOKUS fob · fok</small><b style="color:var(--ok)">${fmt(c.fob,0)} · ${fmt(c.fok,1)} cm</b></div>`;
  if(!c.ok)cells+=`<div class="tchip g"><small>OKULER</small><b style="color:var(--bad)">${t('sok ≥ fob')}</b></div>`;
  else cells+=`<div class="tchip g"><small>PANJANG d</small><b style="color:var(--acc2)">${fmt(c.d,2)} cm</b></div>
   <div class="tchip g"><small>M ANGULER</small><b style="color:var(--warn)">${fmt(c.M,1)}×</b></div>
   <div class="tchip g"><small>BAYANGAN</small><b style="color:var(--ok)">${t(c.tegak?'TEGAK':'TERBALIK')}</b></div>`}
 else if(e==='CELAH_TUNGGAL'){const c=singleSlitCalc(p);
  cells+=`<div class="tchip g"><small>CELAH a · λ</small><b style="color:var(--ok)">${fmt(c.a_mm,2)} mm · ${c.lam_nm} nm</b></div>
   <div class="tchip g"><small>GELAP KE-1 (θ₁)</small><b style="color:var(--acc2)">${c.th1!==null?fmt(c.th1,2)+'°':'—'}</b></div>
   <div class="tchip g"><small>JARAK y₁</small><b style="color:var(--warn)">${c.y1_mm!==null?fmt(c.y1_mm,2)+' mm':'—'}</b></div>
   <div class="tchip g"><small>LEBAR PUSAT (2y₁)</small><b style="color:var(--acc)">${c.width_mm!==null?fmt(c.width_mm,2)+' mm':'—'}</b></div>`}
 else if(e==='KISI_DIFRAKSI'){const c=gratingCalc(p);const o1=c.orders[1];
  cells+=`<div class="tchip g"><small>KONSTANTA d</small><b style="color:var(--ok)">${fmt(c.d_um,2)} μm</b></div>
   <div class="tchip g"><small>SUDUT ORDE 1 (θ₁)</small><b style="color:var(--acc2)">${o1?fmt(o1.th,2)+'°':'—'}</b></div>
   <div class="tchip g"><small>${t('JARAK y₁')} (L=${fmt(c.L,1)}m)</small><b style="color:var(--warn)">${o1?fmt(o1.y_cm,2)+' cm':'—'}</b></div>
   <div class="tchip g"><small>ORDE MAKS (m_max)</small><b style="color:var(--acc)">${t('{n} orde',{n:c.mMax})}</b></div>`}
 else if(e==='SPEKTROMETER_KISI'){const c=spectroCalc(p);
  cells+=`<div class="tchip g"><small>KISI · ORDE</small><b style="color:var(--ok)">${c.N} ${t('grs/mm')} · m=${c.mOrd}</b></div>
   <div class="tchip g"><small>θ UNGU → MERAH</small><b style="color:var(--acc2)">${c.vLine.vis?fmt(c.vLine.th,1)+'°':'—'} → ${c.rLine.vis?fmt(c.rLine.th,1)+'°':'—'}</b></div>
   <div class="tchip g"><small>LEBAR PITA Δy</small><b style="color:var(--warn)">${c.fullVis?fmt(c.dy_cm,2)+' cm':'Terpotong'}</b></div>
   <div class="tchip g"><small>TUMPANG TINDIH</small><b style="color:${c.overlap?'var(--bad)':'var(--ok)'}">${c.overlap?'YA (m & m+1)':'TIDAK'}</b></div>`}
 else if(e==='CELAH_GANDA'){const c=youngCalc(p);
  cells+=`<div class="tchip g"><small>CELAH d · λ</small><b style="color:var(--ok)">${fmt(c.d_mm,2)} mm · ${c.lam_nm} nm</b></div>
   <div class="tchip g"><small>JARAK FRINJI Δy</small><b style="color:var(--acc2)">${fmt(c.dy_mm,2)} mm</b></div>
   <div class="tchip g"><small>GELAP KE-1 (y_g1)</small><b style="color:var(--warn)">${fmt(c.dy_mm*0.5,2)} mm</b></div>
   <div class="tchip g"><small>SUDUT ORDE 1 (θ₁)</small><b style="color:var(--acc)">${fmt(c.th1,3)}°</b></div>`}
 else if(e==='LAPISAN_TIPIS'){const c=thinFilmCalc(p);
  cells+=`<div class="tchip g"><small>LAPISAN n · d</small><b style="color:var(--ok)">${fmt(c.nf,2)} · ${c.d_nm} nm</b></div>
   <div class="tchip g"><small>LINTASAN 2nd cos r</small><b style="color:var(--acc2)">${fmt(c.opd_nm,1)} nm</b></div>
   <div class="tchip g"><small>INTENSITAS PANTUL</small><b style="color:var(--warn)">${fmt(c.relInt*100,0)}%</b></div>
   <div class="tchip g"><small>STATUS FASE</small><b style="color:${c.relInt>=0.85?'var(--ok)':c.relInt<=0.15?'var(--bad)':'var(--acc)'}">${c.relInt>=0.85?'TERANG':c.relInt<=0.15?'GELAP':'PARSIAL'}</b></div>`}
 else if(e==='CINCIN_NEWTON'){const c=newtonCalc(p);
  cells+=`<div class="tchip g"><small>LENSA R · MEDIUM n</small><b style="color:var(--ok)">${fmt(c.R,1)} m · ${fmt(c.n,2)}</b></div>
   <div class="tchip g"><small>GELAP KE-1 (r₁)</small><b style="color:var(--acc2)">${fmt(c.rDark1_mm,2)} mm</b></div>
   <div class="tchip g"><small>GELAP KE-2 (r₂)</small><b style="color:var(--warn)">${fmt(c.rDark2_mm,2)} mm</b></div>
   <div class="tchip g"><small>TERANG KE-1 (r_t1)</small><b style="color:var(--acc)">${fmt(c.rBright1_mm,2)} mm</b></div>`}
 else{const convex=e==='CEMBUNG';
  const c=curvedCalc(p,convex);
  cells+=`<div class="tchip g"><small>f = R/2</small><b style="color:var(--ok)">${convex?'−':''}${fmt(p.R/2,2)} m</b></div>
   <div class="tchip g"><small>s BENDA</small><b style="color:var(--acc2)">${fmt(p.s,1)} m</b></div>`;
  if(c.inf)cells+=`<div class="tchip g"><small>s′</small><b style="color:var(--warn)">∞</b></div>
   <div class="tchip g"><small>SINAR PANTUL</small><b style="color:var(--warn)">SEJAJAR</b></div>`;
  else cells+=`<div class="tchip g"><small>s′ BAYANGAN</small><b style="color:var(--warn)">${fmt(c.sPrime,2)} m</b></div>
   <div class="tchip g"><small>M = −s′/s</small><b style="color:${c.tegak?'var(--ok)':'var(--bad)'}">${fmt(c.M,2)}×</b></div>`}
 if(cells!==_lastCells){$('tcol').innerHTML=cells;_lastCells=cells}
 const f=curFrame(),maxU=EXPS[e].photon?2:1;
 $('tCur').textContent=EXPS[e].photon?fmt((f.u||0)/2*physDatar(p).tns,1):fmt((f.u||0)/maxU*100,0);
 $('tUnit').textContent=EXPS[e].photon?' ns':'%';
 $('ring').style.strokeDashoffset=176*(1-clamp((f.u||0)/maxU,0,1))}
export function stepFrame(){if(S.running&&!S.paused)pauseRun();
 if(!S.data.length){startRun();return}
 if(S.frame<S.data.length-1){S.frame++;$('scrub').value=S.frame;updateHUD()}sfx.click()}
 $('scrub').oninput=e=>{S.frame=+e.target.value;updateHUD()};
 $('selSpd').onchange=e=>{S.speed=+e.target.value;toast('Playback '+S.speed+'×')};
let lastT=performance.now(),acc=0,_lastCells='';
export function loop(now){
 const dt=Math.min((now-lastT)/1000,.1);lastT=now;
 if($('lab').classList.contains('on')){
  if(S.running&&!S.paused){acc+=dt;let g=0;
   while(acc>=FDT&&g++<240&&S.running&&!S.finished){physStep();acc-=FDT}}
  updateHUD();drawScene(now)}
 requestAnimationFrame(loop)}