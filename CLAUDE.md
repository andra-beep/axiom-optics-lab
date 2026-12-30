# AXIOM OPTICS LABORATORY

Laboratorium optik virtual untuk siswa SMA, guru, dan penelitian/tugas akhir pemilik proyek.
Target: laptop + HP. Distribusi: GitHub Pages (live) dan nanti APK.
Pemilik proyek berkomunikasi dalam Bahasa Indonesia — balas dalam Bahasa Indonesia.

- Repo: https://github.com/andra-beep/axiom-optics-lab
- Live: https://andra-beep.github.io/axiom-optics-lab/ (auto-deploy setiap push ke `main` via `.github/workflows/deploy.yml`)

## Perintah

```
npm run dev       # server dev Vite (port 5173)
npm run build     # hasil ke dist/
npm run preview   # cek hasil build
```

Tidak ada test otomatis dan tidak ada linter. Verifikasi = jalankan di browser, cek lebar HP (375px) dan laptop.

## Arsitektur

Vanilla JS (ES modules) + Vite + Canvas 2D. Tanpa framework, tanpa dependensi runtime.

| File | Isi |
|---|---|
| `index.html` | Seluruh markup: splash `#splash` (setiap halaman dimuat kecuali setelah ganti bahasa, skrip kecil di tempat; gaya di `styles.css`), beranda `#home`, lab `#lab`, panel kiri `#pDrawer`, panel kanan `#panel`, overlay `.ovl` |
| `src/main.js` | Entry; mendaftarkan fungsi ke `window` (untuk `onclick` di HTML) |
| `src/state.js` | State global `S`, `P()` = parameter percobaan aktif, simpanan via `store` (localStorage) |
| `src/config.js` | `MODULES`, `LASERS`, `EXPS` (definisi percobaan, slider, preset, overlay), `LKPD`, `CONCEPT` (teks AI), `DEF` (nilai awal) |
| `src/physics.js` | Rumus fisika murni (`curvedCalc`, `snellCalc`, `prismCalc`, `lensCalc`, `lupCalc`, `microCalc`, `teleCalc`, `obscuraCalc`, `singleSlitCalc`, `gratingCalc`, `spectroCalc`, `youngCalc`, `thinFilmCalc`, `newtonCalc`, `wavelengthToHex`) |
| `src/scene.js` | Di ≤720px diagram digeser turun (`atas` di `drawScene`) supaya lepas dari menu samping. Kanvas Modul 01–03 (cermin, Snellius, prisma, lensa, lup, mikroskop, teropong, kamera obscura — lup memakai `drawLens` dengan opsi satuan cm; mikroskop `drawMicroscope` dan teropong `drawTelescope` memakai `opticKit` bersama dan skala tegak terpisah) + router `drawScene` |
| `src/scene_diffraction.js` | Kanvas Modul 04 (celah tunggal, kisi, spektrometer) |
| `src/scene_interference.js` | Kanvas Modul 05 (Young, lapisan tipis, cincin Newton) |
| `src/engine.js` | Loop animasi, HUD "Hasil Pengukuran", catat data (`S.pts`, `S.rows`) |
| `src/analisis.js` | Panel `#liveResultPanel` (letak tetap di kanan bawah, sebaris dengan `#dock`; bisa diperkecil) dengan tab Analisis dan Hasil (tertutup di awal dan saat ganti percobaan lewat `tutupPanel`, `uilab.js`; terbuka dengan efek menulis saat data dicatat). Analisis dibuat dari `S.rows` tanpa AI, hanya mode bebas: `analisis(exp,rows)` hanya membandingkan data yang beda satu variabel (minimal 3 nilai). Di ≤720px tab-nya ada di kotak `#dockTabs` sebelah kanan bilah bawah (`#dockAn`, `#dockUk`, `tabDock`) dan panel hanya tampil saat terbuka. Ketuk di luar panel menutup semua panel lab (`uilab.js`), kecuali ketukan di `#barBawah` |
| `src/analisis_data.js` | Isi analisis per percobaan (`SPEK`): variabel, besaran hasil, keadaan data terakhir, kesimpulan beserta arah yang diharapkan |
| `src/panels.js` | Panel kanan: grafik, solver, AI percobaan (`labChat`, + cadangan lokal `aiReply`), tabel data/riwayat, export CSV |
| `src/ai.js` | Komponen chat AI bersama (`mountChat`): streaming, pilih model, gambar, tombol hentikan, Markdown + rumus KaTeX (dibersihkan DOMPurify) |
| `src/ai_fitur.js` | Fitur chat beranda (opsi `full` di `mountChat`): mode Bimbing dan Kuis (pop-up tombol `.chat-mode` di kotak tanya) lewat `konteks()` (maks 1000 karakter, batas worker), baris perintah `@@TANYA` dan `@@LAB KODE` di akhir jawaban AI (dibuang dari tampilan oleh `pisah()`, menjadi tombol pertanyaan lanjutan dan tombol buka percobaan), kuis JSON (`bacaKuis`), riwayat di simpanan `aiObrolan` (maks 20 obrolan dan 500 ribu karakter, karena localStorage dipakai bersama E-LKPD) |
| `src/uilab.js` | UI lab: daftar percobaan/laser, slider, overlay, preset, LKPD |
| `src/home.js` | Beranda (hero, carousel kartu modul + putar otomatis), routing hash `#/` (Eksperimen), `#/ai`, `#/panduan`, `#/tentang` (halaman di dalam `#home`, dipilih lewat `#home[data-page]`) ↔ `#/lab`, lapisan history tombol Back; semua pergantian halaman lewat `show()` (transisi View Transitions API: kabur → fokus; gaya `::view-transition-*` di `styles.css`). Navigasi: di laptop baris atas, di ≤720px bilah bawah berlekuk dengan bola menu aktif yang melompat (`navTo()` mengisi `--i`/`--j`, gaya "NAVBAR BAWAH" di `styles.css`; tinggi bilah `--nb`). Penggambaran halaman terjadi di frame berikutnya, jadi jangan membaca DOM halaman baru tepat setelah `show()` |
| `src/info.js` | Halaman Panduan (`#/panduan`) & Tentang (`#/tentang`): tanpa daftar isi; hanya `.doc` yang bergulir, juga di HP; daftar modul dari `MODULES`/`EXPS`. Isi teks di `index.html`; versi Inggris per bagian di kunci `html.gd-*` / `html.ab-*` (`en.js`), jadi ubah keduanya. Kepala halaman dan judul bagian berupa pita kaca bening (`--pita` warna modul transparan + `--kilap`) dengan nomor, tanpa gambar. Alamat WhatsApp dan email di `KONTAK` (`config.js`). Warna butir (`--cc`) dan susunan tiap bagian diatur di `styles.css` lewat id bagian dan urutan elemen; ikon kartu di `CARD_ICONS` mengikuti urutan kartu |
| `src/help.js` | Bantuan Modul di lab (tombol Bantuan di bilah kanan, pintasan `?`): tab Cara Pakai, Ambil Data, Baca Data, Tombol, Tutorial; teks per percobaan di `ISI`, per modul di `PAKAI`. Bantuan pintasan keyboard tetap `#ovlHelp` |
| `src/nyata.js` | Panel "Nyata" (ikon mata di bilah bawah, `#nyata`): gambar keadaan sebenarnya untuk percobaan di `ADEGAN` (Modul 01–03), di luar mode LKPD; yang tampil yang ada di `SIAP` (Modul 01 sampai 03). Hanya membaca `P()`; digambar ulang lewat `updateNyata()` dari `updateHUD`. Jarak dan tinggi memakai satu skala `k` dan rumus `physics.js`, kecuali cermin lengkung dan lensa (`tataCermin`, `tataLensa`: skala tinggi dan skala jarak terpisah); lup, mikroskop, teropong memakai skala sudut pandang `KS`. Tab "Yang terlihat" (pemandangan dari mata pengamat) ada untuk percobaan di `LIHAT` (semua kecuali prisma). Modul 02 memakai fenomena pembiasan (cahaya masuk air, garis buku patah, pelangi prisma, tetes hujan, dasar gelas); alat optik hanya di Modul 03. Gambar SVG benda dan latar di `src/nyata_art.js` |
| `src/elkpd.js` | Halaman E-LKPD `#/lkpd` (Inkuiri Terbimbing 8 tahap: Identitas → … → Evaluasi dua tingkat → Pengumpulan PDF lewat cetak browser); tahap terkunci berurutan dan tampil sebagai baris mendatar di bilah atas `#lkTop` (di luar area gulir); data eksperimen diambil dari `S.rows` sejak rancangan dikunci. Setiap tugas diberi label sub-kecakapan berpikir kritis **Facione (1990, Delphi Report)** — peta nama di `FAC`; skor evaluasi per indikator. Tombol lab menyalakan mode khusus (`toLab`): `S.mystery={exp,k,v,v0}` (nilai misterius dari `ELKPD[m].mystery`, mis. R cermin cekung atau n₂ Snellius: dipaksa lewat `P()` dan disembunyikan dari slider, HUD, grafik, preset, riwayat, AI — cek `hideF()`/`hidden(k)`), `S.o.hideTc` (flag `tc`: sudut kritis Snellius disembunyikan, `hideTc()`), `S.o.viewer` (cermin datar mode pengamat, `datarFull`), `S.o.noise`; semuanya dimatikan `elkpdLeaveLab()` saat keluar lab. `elkpdLabBox()` mengganti kotak LKPD lama di lab. Jawaban di localStorage `elkpd_v2` per modul |
| `src/elkpd_data.js` | Isi E-LKPD per modul (kunci = indeks modul): fenomena + pengelompokan, diagnostik, variabel, kegiatan `acts` (prediksi → data → kesimpulan, `filter(row)`), misi (`test(row)`), klaim teman, kesimpulan, refleksi, evaluasi dua tingkat (`ok`/`rok`), semua dengan kode indikator `ind`; `mystery` (nilai rahasia + toleransi jawaban), `sort.heads` (judul kolom pengelompokan), `rubric[k].ctx` (data siswa yang dikirim ke AI umpan balik). Tabel data kegiatan per percobaan di `TCOLS` (`elkpd.js`). Modul 01 (Pemantulan), 02 (Pembiasan), 03 (Alat Optik: lup, mikroskop dengan fob misterius, kamera obscura dengan noise), 04 (Kisi Difraksi: spektrometer, laser dengan λ misterius, celah tunggal dengan noise; slider λ berlangkah 5 nm, jadi langkah/misi memakai 530 nm, bukan 532), dan 05 (Interferensi: lapisan tipis, cincin Newton dengan n cairan misterius, celah ganda Young dengan noise; `mystery.start` = pengaturan awal yang valid saat mode misterius dinyalakan) |
| `src/assets/orientasi/` | Gambar stimulus tahap Orientasi E-LKPD (WebP 960×600, nama berkas = kunci di `orient.pics`, `elkpd_data.js`, Modul 01 sampai 03). Tanpa sinar atau keterangan yang membocorkan jawaban. Dibuat dengan pelacak cahaya di `tools/orientasi/`: `cd tools/orientasi && node buat.mjs 9381 960 60 spion` (butuh Edge dan GPU; adegan di `ad_*.js`), lalu salin hasilnya ke folder ini |
| `src/elkpd_ai.js` | Umpan balik AI formatif untuk isian terbuka E-LKPD: rubrik per isian di `ELKPD[m].rubric` (kunci = `data-k`), worker mode `feedback` → JSON tingkat Mahir/Berkembang/Perlu bimbingan. Tombol manual maks 2×/isian (min 15 kata), pemeriksaan otomatis sekali per tahap saat Lanjut (Hipotesis: saat Kunci Rancangan), hanya saran. Gagal → `localCheck` berbasis aturan. Riwayat di `s.fb` ikut dicetak di PDF. Nilai R/f misterius tidak pernah dikirim. **Skor penelitian** (permintaan dosen, data keterlaksanaan): Mahir=3, Berkembang=2, Perlu bimbingan=1 (`SKOR` di `elkpd.js`), tampil di kartu; sebelum PDF/CSV `finalize()` menilai semua isian yang belum dinilai atau berubah (6 isian per permintaan = `FB_ITEMS` worker). Skor awal = penilaian pertama, skor akhir = penilaian jawaban yang dikumpulkan. Rekap per isian/tahap/sub-kecakapan di PDF (bagian 7) + tombol Unduh Data Skor (CSV, `;`, satu baris per isian) |
| `src/music.js` | Musik latar `src/assets/neon-lab.mp3`, di Eksperimen, Panduan, dan Tentang (`PAGES`; jendela Bantuan di atasnya tidak menghentikan musik), volume 7% (`VOL`), mulai setelah ketukan pertama (aturan browser); `syncMusic()` dipanggil setiap ganti halaman. Tombol suara `#hpSnd` (pojok kanan bawah) dan `#btnSnd` (lab) memakai simpanan `snd` yang sama |
| `src/icons.js` | `ICONS` + `icon(name,size)`; nama tak dikenal jatuh ke ikon `axiom` (logo; bentuk yang sama juga ada di `#splash` dan ikon tab di `index.html`, jadi ubah ketiganya) tanpa error |
| `src/i18n.js` | Bahasa: `LANG`, `t()`, `tr()`, `setLang()`; penerjemah otomatis DOM + kanvas |
| `src/lang/en.js` | Kamus Inggris; kunci = teks asli Bahasa Indonesia |
| `src/styles.css` | Semua gaya; breakpoint ≤960, ≤720, ≤560 dan laptop pendek (≥961 & tinggi ≤720) |

Event `axiom:data-changed` memicu render ulang LKPD.

**AXIOM AI**: ada dua chat dari `mountChat` (`src/ai.js`): AI percobaan di panel kanan (mengirim konteks percobaan aktif) dan AI umum di halaman `#/ai` (navigasi beranda). AI percobaan hanya menjawab topik modul yang dibuka: aturannya di `aiContext` (`panels.js`), dikirim sebagai `context` (worker memotong di 1000 karakter), dan riwayat obrolannya terpisah per modul (`room`). Keduanya memanggil Cloudflare Worker di `worker/` (proxy ke Google Gemini, paket gratis; kunci disimpan sebagai secret `GEMINI_API_KEY`, tidak pernah di kode situs). Worker mengalirkan teks biasa; header `X-AI-Model` = model yang dipakai (bisa pindah ke cadangan flash-lite saat model pilihan sibuk); karakter NUL (`INTERRUPTED` di `worker/index.js`) = jawaban diputus Gemini di tengah jalan (klien mengulang sekali, lalu menampilkan tombol Ulangi). Daftar model harus sama di `MODELS` (worker) dan `AI_MODELS` (`ai.js`). Alamat worker di `AI_URL` (`src/config.js`); jika kosong atau gagal, AI percobaan memakai asisten lokal berbasis aturan. Pencarian internet (Google Search grounding) tidak dipakai karena tidak ada di paket gratis. Body `{mode:'feedback',items,lang}` = umpan balik E-LKPD (tidak streaming, `responseSchema` JSON, model bawaan `FB_MODEL`). Tes worker: `node --test worker/`. Deploy worker: `cd worker && npx wrangler deploy`.

## Menambah / mengubah percobaan

Modul 04 dan 05 sedang disembunyikan lewat `MODUL_TAMPIL` di `config.js` (kodenya tetap ada; `MODULES` dan `EXPS` dipotong saat dimuat). Memunculkannya lagi: ubah ke 5 dan kembalikan teks Panduan/Tentang di `index.html` dan `en.js`.

Kunci percobaan (mis. `CINCIN_NEWTON`) muncul di banyak tempat. Kalau menambah percobaan baru, sentuh semuanya:

1. `config.js`: `EXPS`, `LKPD`, `CONCEPT`, `DEF`
2. `state.js`: entri di `S.presetMap` dan `S.lkpdStep`
3. `physics.js`: fungsi `...Calc`
4. Fungsi gambar di `scene*.js` + cabang di routernya
5. `analisis_data.js`: entri `SPEK`; `engine.js`: pencatatan `S.pts`, `updateHUD`
6. `panels.js`: grafik, kolom CSV, kolom tabel, riwayat, kata kunci `TOPIK` (batas topik asisten lokal `aiReply`)
7. `help.js`: `ISI` (ambil data, baca data, contoh)

Cari referensi dengan `grep -n NAMA_KUNCI src/*.js`.

## Aturan

- Parameter fisika yang bisa bernilai 0 dibaca dengan `??`, bukan `||`.
- Angka yang ditampilkan memakai `fmt()` (koma untuk bahasa Indonesia, titik untuk Inggris). Angka yang masih dihitung lagi memakai `fix()` (`core.js`); jangan `parseFloat` hasil `fmt()`.
- Soal evaluasi E-LKPD: sebar letak kunci (`ok`, `rok`) dan jangan jadikan kunci selalu opsi terpanjang.
- Nilai preset harus jatuh tepat di grid `step` slider-nya.
- Fungsi yang dipanggil dari `onclick` di HTML wajib didaftarkan di `Object.assign(window,{...})` di `main.js`.
- Jangan ubah `base:'./'` di `vite.config.js` dan routing hash — dibutuhkan untuk subpath GitHub Pages dan WebView APK. Jangan pakai fitur yang butuh server.
- Fisika dipakai untuk kelas dan tugas akhir: periksa rumus dan teks penjelasan dengan teliti. Model lapisan tipis memakai substrat `ns`: `netFlip=(nf>1)!==(ns>nf)` → sin² bila satu pembalikan fase, cos² bila tidak.
- Teks yang tampil di aplikasi tidak memakai tanda dash panjang (U+2014) dan ditulis singkat. Nilai kosong memakai `-`; jawaban AI disaring `noDash` (`core.js`).
- Tes setiap perubahan UI di lebar HP. `.scr` adalah `position:fixed; inset:0`; di ≤960px `#home` scroll di dalam dirinya sendiri.
- Font dari Google Fonts (butuh internet) — perlu dibundel lokal untuk APK.
- **Bahasa (i18n)**: teks sumber tetap Bahasa Indonesia di HTML/JS dan sekaligus jadi kunci kamus `src/lang/en.js`. Tombol bahasa (`toggleLang`) langsung berganti ID ↔ EN, disimpan lalu halaman dimuat ulang, jadi `t()` boleh dipanggil saat modul dimuat.
  - Teks yang tampil **utuh** (HTML statis, `textContent`/`innerHTML`, toast, label kanvas `fillText`) diterjemahkan otomatis — cukup tambah entri kamus.
  - Teks yang **dirangkai** dengan angka/variabel wajib `t('… {a} …',{a:x})`; potongan kata di dalamnya juga `t()`. Data statis yang dirangkai (config, `HERO_DATA`, nama preset) dibungkus `tr()`.
  - Isi `.chat-msgs` tidak diterjemahkan otomatis (jawaban AI); teks UI di dalamnya pakai `t()`. Blok HTML kaya pakai `data-i18n="kunci"`.
  - Fungsi gambar di `scene.js` punya parameter waktu `t`, jadi penerjemah di sana diimpor sebagai `tx`.
  - Cek teks yang belum diterjemahkan: mode dev, bahasa EN, lalu lihat `window.__i18nMiss` di konsol. Data/riwayat yang sudah tersimpan tetap dalam bahasa saat direkam.
  - Menambah bahasa: buat `src/lang/xx.js`, daftarkan di `LANGS` dan `DICTS` (`i18n.js`).
