/* ============================================================
   AXIOM | elkpd_data.js — ISI E-LKPD per modul (Model Inkuiri Terbimbing)
   Kerangka berpikir kritis: Facione (1990), The Delphi Report — 6 kecakapan inti.
   Kode `ind` = nomor sub-kecakapan Facione (mis. '4.3' = Inferensi · Menarik kesimpulan),
   namanya ada di FACIONE (elkpd.js).
   Kunci objek = indeks modul di MODULES (0 = Pemantulan Cahaya).
   Pilihan ganda: `ok` = indeks jawaban benar (mulai 0); evaluasi dua tingkat: `r` alasan, `rok` alasan benar.
   Baris data dari S.rows[exp]: cermin datar {s,sp,h,hp,v,D,utuh}, cermin lengkung {s,sp,M,mys,nz}.
   ============================================================ */
export const ELKPD={
 0:{
  title:'Pemantulan Cahaya',
  subtitle:'Menyelidiki Pembentukan Bayangan pada Cermin Datar, Cekung, dan Cembung',
  intro:'Pernahkah kamu memperhatikan mengapa bayanganmu di cermin kamar tampak sama besar, tetapi di sendok bisa terbalik dan di spion motor tampak mengecil? Melalui E-LKPD ini, kamu akan menyelidiki secara virtual bagaimana jenis cermin dan jarak benda menentukan sifat bayangan.',
  info:[['Jenjang','SMA/MA Kelas XI'],['Materi','Pemantulan Cahaya pada Cermin'],['Model Pembelajaran','Inkuiri Terbimbing'],['Alokasi Waktu','2 × 45 menit']],
  goals:[
   'Mengelompokkan fenomena pemantulan sehari-hari berdasarkan jenis cermin dan sifat bayangannya.',
   'Menyimpulkan panjang cermin datar minimal untuk melihat seluruh tubuh dari data percobaan.',
   'Menentukan jarak fokus cermin cekung dari data dan grafik hubungan 1/s dan 1/s′.',
   'Menilai kredibilitas data pengukuran dan argumen tentang pembentukan bayangan.',
   'Menyusun kesimpulan berbasis bukti serta merefleksikan dan memperbaiki pemahaman awal.'
  ],
  orient:{
   title:'Mengapa Bayanganmu Bisa Berubah-ubah?',
   text:[
    'Di cermin kamar, bayanganmu tampak tegak dan sama besar. Namun saat bercermin di bagian dalam sendok (permukaan cekung), wajahmu tampak terbalik. Sebaliknya, spion motor (permukaan cembung) memperlihatkan jalan yang luas, tetapi kendaraan di belakang tampak lebih kecil.',
    'Ketiga benda itu sama-sama memantulkan cahaya, tetapi bentuk permukaannya berbeda. Perhatikan fenomena tersebut, lalu gunakan pengamatanmu sebagai dasar untuk merumuskan dugaan awal sebelum melakukan eksperimen virtual.'
   ],
   question:'Mengapa cermin datar, cekung, dan cembung menghasilkan bayangan yang berbeda, dan besaran apa yang menentukan sifat bayangan tersebut?',
   prompt:'Tuliskan pengamatanmu terhadap fenomena di atas, kemudian buatlah prediksi awal tentang apa yang menentukan sifat bayangan pada cermin.',
   videos:[], // tautan YouTube, contoh: 'https://www.youtube.com/watch?v=XXXXXXXXXXX'
   sort:{ind:['1.1'],
    q:'Kelompokkan setiap fenomena berikut menurut jenis cermin dan sifat bayangan yang terbentuk.',
    items:['Cermin rias di kamar','Bagian dalam sendok (wajah agak jauh)','Spion motor'],
    mirrors:['Cermin datar','Cermin cekung','Cermin cembung'],
    traits:['Maya, tegak, sama besar','Nyata, terbalik, diperkecil','Maya, tegak, diperkecil','Maya, tegak, diperbesar']},
   meaning:{ind:['1.3'],q:'Jelaskan dengan kata-katamu sendiri: apa arti "bayangan maya", dan bagaimana membedakannya dari bayangan nyata? Berikan satu contoh.'}
  },
  diag:[
   {q:'Saat kamu berjalan mundur menjauhi cermin datar, ukuran bayanganmu (bukan kesan yang terlihat oleh mata) akan ….',
    o:['Mengecil, karena jarak bayangan bertambah.','Tetap sama besar, hanya letaknya makin jauh di belakang cermin.','Membesar, karena cermin memantulkan lebih banyak cahaya.'],ok:1},
   {q:'Bayangan yang dibentuk cermin cembung, misalnya pada spion kendaraan, selalu ….',
    o:['Nyata dan terbalik.','Maya, tegak, dan diperkecil.','Diperbesar jika benda diletakkan sangat dekat dengan cermin.'],ok:1},
   {q:'Sebuah benda diletakkan di antara titik fokus dan cermin cekung (s < f). Bayangan yang terbentuk ….',
    o:['Nyata, terbalik, dan diperkecil.','Tidak terbentuk sama sekali.','Maya, tegak, dan diperbesar.'],ok:2}
  ],
  hyp:{ind:['2.1','4.2'],
   problemHint:'Contoh: Bagaimana pengaruh jarak benda terhadap jarak bayangan dan perbesaran pada cermin cekung?',
   hypoHint:'Contoh: Jika jarak benda pada cermin cekung diperbesar (s > f), maka jarak bayangan dan perbesarannya semakin kecil.',
   indep:['Jarak benda (s)','Tinggi benda (h)','Jari-jari kelengkungan cermin (R)','Jenis cermin','Panjang cermin (D)'],
   dep:['Jarak bayangan (s′)','Perbesaran bayangan (M)','Tinggi bayangan (h′)','Sifat bayangan','Bagian tubuh yang terlihat']
  },
  // tahap eksperimen: setiap kegiatan = prediksi/rencana → data di lab → kesimpulan
  acts:[
   {id:'A',exp:'DATAR',flag:'viewer',ind:['4.2','4.3'],
    title:'Kegiatan A · Cermin Datar — Berapa Panjang Cermin yang Dibutuhkan?',
    pre:'Tinggi badanmu 1,6 m. Berapa panjang cermin minimal agar kamu dapat melihat seluruh tubuhmu? Apakah jawabannya berubah jika kamu berdiri lebih jauh dari cermin? Tuliskan prediksi dan alasanmu.',
    preLabel:'Prediksi',
    steps:'Mode Pengamat akan aktif: mata berada di puncak benda dan tepi atas cermin sejajar mata. Ikuti langkah di bawah secara berurutan; setiap langkah tercentang otomatis setelah kamu menekan Catat Data dengan pengaturan yang tepat. Perhatikan apakah tubuh terlihat utuh.',
    // langkah berurutan; at = nilai slider yang harus tepat, test = langkah bebas (pilihan siswa)
    plan:[
     {txt:'h = 1,6 m · D = 100 cm · s = 3 m',at:{h:1.6,D:100,s:3}},
     {txt:'h = 1,6 m · D = 60 cm · s = 3 m',at:{h:1.6,D:60,s:3}},
     {txt:'h = 1,6 m · D = 60 cm · s = 6 m (mundur menjauhi cermin)',at:{h:1.6,D:60,s:6}},
     {txt:'h = 1,2 m · D = 60 cm · s = 3 m (benda lebih pendek)',at:{h:1.2,D:60,s:3}},
     {txt:'Langkah bebas: pilih sendiri h dan D, tebak dulu apakah tubuh terlihat utuh, lalu catat',test:r=>true}],
    post:'Bandingkan hasil percobaan dengan prediksimu. Simpulkan berapa panjang cermin minimal dibandingkan tinggi badan, dan apakah jarak ke cermin berpengaruh. Sebutkan nomor data yang menjadi bukti.',
    filter:r=>r.v},
   {id:'B',exp:'CEKUNG',flag:'mystery',ind:['4.1','1.2','4.3'],
    title:'Kegiatan B · Cermin Cekung Misterius — Temukan Jarak Fokusnya',
    pre:'Jari-jari cermin ini dirahasiakan. Data apa yang perlu kamu ambil untuk menemukan jarak fokusnya? Tentukan nilai-nilai s yang akan kamu coba dan jelaskan alasannya.',
    preLabel:'Rencana pengambilan data',
    steps:'Slider R akan disembunyikan. Ikuti langkah di bawah (nilai s′ terbaca di HUD), lalu buka panel Grafik untuk melihat hubungan 1/s dan 1/s′.',
    plan:[ // s > f maksimum (6 m) dan tidak sama dengan f mana pun → bayangan selalu nyata
     {txt:'s = 8 m',at:{s:8}},{txt:'s = 10 m',at:{s:10}},{txt:'s = 15 m',at:{s:15}},{txt:'s = 20 m',at:{s:20}},
     {txt:'Langkah bebas: pilih sendiri satu nilai s lain yang menurutmu membantu menemukan f',test:r=>![8,10,15,20].includes(r.s)}],
    post:'Jelaskan bagaimana kamu menentukan jarak fokus dari data atau grafik.',
    fit:true,filter:r=>r.mys},
   {id:'C',exp:'CEMBUNG',flag:'noise',ind:['3.1'],
    title:'Kegiatan C · Cermin Cembung — Seberapa Dapat Dipercaya Datamu?',
    pre:'Pengukuran akan mengandung ketidakpastian ±2%, seperti alat ukur sungguhan. Menurutmu, bagaimana cara mengetahui apakah sebuah data pengukuran dapat dipercaya?',
    preLabel:'Dugaan awal',
    steps:'Mode noise akan aktif. Ikuti langkah di bawah. Nilai R terlihat, sehingga kamu dapat menghitung s′ teoretis dengan 1/f = 1/s + 1/s′, dengan f = −R/2.',
    plan:[
     {txt:'R = 8 m · s = 4 m',at:{R:8,s:4}},
     {txt:'R = 8 m · s = 4 m (ulangi dengan pengaturan yang sama — apakah hasilnya sama?)',at:{R:8,s:4}},
     {txt:'R = 8 m · s = 10 m',at:{R:8,s:10}},
     {txt:'Langkah bebas: R = 8 m dengan jarak s pilihanmu sendiri',test:r=>r.R===8}],
    post:'Hitung s′ teoretis untuk setiap datamu, lalu hitung kesalahan relatifnya. Data mana yang paling meragukan? Apakah datamu masih dapat dipercaya untuk menyimpulkan sifat bayangan cermin cembung? Jelaskan.',
    filter:r=>r.nz}
  ],
  missions:[
   {title:'Proyektor sederhana',goal:'−2,2 ≤ M ≤ −1,8',exp:'CEKUNG',
    text:'Dengan cermin cekung, hasilkan bayangan nyata, terbalik, dan diperbesar sekitar 2 kali.',
    test:r=>r.sp>0&&r.M<=-1.8&&r.M>=-2.2},
   {title:'Spion kendaraan',goal:'s ≥ 10 m dan 0 < M ≤ 0,30',exp:'CEMBUNG',
    text:'Dengan cermin cembung, catat benda yang jaraknya minimal 10 m dengan bayangan tegak dan diperkecil.',
    test:r=>r.s>=10&&r.M>0&&r.M<=0.3},
   {title:'Cermin hemat',goal:'h = 1,6 m · cermin sependek mungkin · terlihat utuh',exp:'DATAR',flag:'viewer',
    text:'Dengan mode Pengamat, temukan cermin terpendek (kelipatan 10 cm) yang masih memperlihatkan seluruh tubuh setinggi 1,6 m.',
    test:r=>r.v&&Math.abs(r.h-1.6)<1e-9&&r.D===80&&r.utuh}
  ],
  claim:{ind:['2.2','3.2'],who:'Raka',
   text:'"Cermin cembung juga bisa menghasilkan bayangan nyata, asalkan bendanya diletakkan sangat dekat dengan cermin. Buktinya, makin dekat benda ke cermin cembung, bayangannya makin besar."',
   part:{q:'Manakah yang merupakan KLAIM utama Raka?',
    o:['Makin dekat benda ke cermin cembung, bayangannya makin besar.','Cermin cembung bisa menghasilkan bayangan nyata jika benda sangat dekat.','Cermin cembung dipakai pada spion kendaraan.'],ok:1},
   stanceQ:'Apakah data percobaanmu mendukung klaim Raka?',stance:['Mendukung','Menolak'],ok:1,
   evidence:'Tuliskan bukti dari datamu (sebutkan nomor data dan nilai s′ atau M). Jelaskan bagian mana dari argumen Raka yang benar dan bagian mana yang keliru.'},
  concl:[
   {ind:['5.1'],q:'Bagaimana sifat dan letak bayangan pada cermin datar, dan berapa panjang cermin minimal untuk melihat seluruh tubuh?'},
   {ind:['5.3'],q:'Bagaimana pengaruh jarak benda (s) terhadap jarak bayangan (s′) dan perbesaran (M) pada cermin cekung? Berapa jarak fokus cermin misterius?'},
   {ind:['5.3'],q:'Mengapa cermin cembung selalu menghasilkan bayangan maya, tegak, dan diperkecil?'},
   {ind:['5.2'],q:'Mengapa kamu memilih nilai-nilai s tersebut pada Kegiatan B? Apakah prosedurmu sudah cukup? Apa yang akan kamu ubah jika mengulanginya?'}
  ],
  reflect:{ind:['6.1','6.2'],
   diagQ:'Bandingkan jawaban diagnostik awalmu dengan hasil penyelidikan. Bagian mana yang keliru, dan apa yang mengubah pemahamanmu?',
   hypQ:'Apakah hipotesismu perlu direvisi? Tuliskan hipotesis yang sudah diperbaiki beserta alasannya (tulis "tetap" jika tidak perlu, dan jelaskan mengapa).'},
  eval:[
   {ind:'1.2',q:'Grafik 1/s′ terhadap 1/s dari sebuah cermin cekung berupa garis lurus yang memotong sumbu 1/s′ di 0,25 m⁻¹. Jarak fokus cermin tersebut adalah ….',
    o:['0,25 m','4 m','2 m','8 m'],ok:1,
    r:['Saat 1/s = 0, persamaan 1/f = 1/s + 1/s′ menjadi 1/s′ = 1/f, sehingga f = 1/0,25.','Titik potong grafik langsung menunjukkan nilai f.','Jarak fokus sama dengan kemiringan garis grafik.','f = R/2, dan R terbaca dari titik potong grafik.'],rok:0},
   {ind:'2.3',q:'Dina berpendapat: "Bayangan di cermin datar sama besar dengan benda, jadi agar seluruh tubuh setinggi 1,6 m terlihat, cermin harus setinggi 1,6 m juga." Asumsi tersembunyi yang membuat argumen Dina keliru adalah ….',
    o:['Cermin datar menghasilkan bayangan maya','Bayangan harus muat seutuhnya pada permukaan cermin dengan ukuran sebenarnya','Cahaya merambat lurus','Jarak bayangan sama dengan jarak benda'],ok:1,
    r:['Bayangan maya tidak dapat dilihat seluruhnya.','Cermin harus lebih tinggi dari badan karena ada jarak.','Mata hanya membutuhkan bagian cermin yang dilalui sinar dari kepala dan kaki menuju mata, yaitu setengah tinggi badan.','Panjang cermin yang dibutuhkan bergantung pada jarak pengamat ke cermin.'],rok:2},
   {ind:'3.1',q:'Tiga kelompok mengukur jarak fokus cermin cekung yang sama (nilai acuan 10,0 cm). Kelompok A: 10,1; 9,9; 10,0 cm. Kelompok B: 12,5; 8,0; 10,2 cm. Kelompok C: 13,0; 13,1; 12,9 cm. Data yang paling dapat dipercaya adalah milik kelompok ….',
    o:['A','B','C','B dan C sama baiknya'],ok:0,
    r:['Rata-rata data B paling dekat dengan 10,0 cm, jadi sebarannya tidak penting.','Data A berdekatan satu sama lain (presisi) dan dekat dengan nilai acuan (akurat).','Data C paling konsisten sehingga pasti paling benar.','Semua data sama baiknya karena diukur dengan alat yang sama.'],rok:1},
   {ind:'4.3',q:'Benda diletakkan 30 cm di depan cermin cekung dan bayangan nyata yang tajam terbentuk di layar pada jarak 15 cm. Jika benda dipindahkan ke jarak 15 cm, bayangan akan terbentuk pada jarak ….',
    o:['15 cm','7,5 cm','30 cm','60 cm'],ok:2,
    r:['Jarak bayangan selalu sama dengan jarak benda.','Jarak benda menjadi setengahnya, maka jarak bayangan juga setengahnya.','Jarak benda menjadi setengahnya, maka jarak bayangan menjadi dua kali lipat karena berbanding terbalik.','Dari data awal f = 10 cm, sehingga untuk s = 15 cm diperoleh 1/s′ = 1/10 − 1/15, yaitu s′ = 30 cm.'],rok:3},
   {ind:'5.3',q:'Pernyataan yang paling tepat sebagai alasan spion kendaraan menggunakan cermin cembung adalah ….',
    o:['Bayangannya nyata sehingga terlihat lebih jelas','Bayangannya maya, tegak, dan diperkecil sehingga bidang pandang lebih luas','Bayangannya diperbesar sehingga kendaraan di belakang terlihat jelas','Bayangannya terbalik sehingga pengemudi lebih waspada'],ok:1,
    r:['Cermin cembung memantulkan lebih banyak cahaya daripada cermin datar.','Bayangan cermin cembung selalu berada di depan cermin.','Karena f bernilai negatif, s′ selalu negatif dan M = |f|/(s + |f|) selalu di antara 0 dan 1 untuk setiap jarak benda.','Jarak fokus cermin cembung lebih besar daripada cermin cekung.'],rok:2},
   {ind:'6.1',q:'Seorang siswa menghitung bayangan benda yang berjarak 10 cm dari cermin cembung yang jarak fokusnya 10 cm. Ia menyimpulkan: "s = f, jadi bayangan berada di tak hingga." Hasil yang benar adalah ….',
    o:['s′ = ∞, kesimpulannya sudah benar','s′ = 5 cm (nyata, di depan cermin)','s′ = −10 cm (maya, sama besar)','s′ = −5 cm (maya, di belakang cermin)'],ok:3,
    r:['Aturan s = f → s′ = ∞ berlaku untuk semua jenis cermin.','Ia mengabaikan tanda negatif jarak fokus cermin cembung: 1/s′ = −1/10 − 1/10, sehingga s′ = −5 cm.','Ia lupa bahwa f = R/2 sehingga f seharusnya 5 cm.','Bayangan cermin cembung selalu sama besar dengan benda.'],rok:1}
  ]
 }
};
