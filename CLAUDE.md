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
| `index.html` | Seluruh markup: beranda `#home`, lab `#lab`, panel kiri `#pDrawer`, panel kanan `#panel`, overlay `.ovl` |
| `src/main.js` | Entry; mendaftarkan fungsi ke `window` (untuk `onclick` di HTML) |
| `src/state.js` | State global `S`, `P()` = parameter percobaan aktif, simpanan via `store` (localStorage) |
| `src/config.js` | `MODULES`, `LASERS`, `EXPS` (definisi percobaan, slider, preset, overlay), `LKPD`, `CONCEPT` (teks AI), `DEF` (nilai awal) |
| `src/physics.js` | Rumus fisika murni (`curvedCalc`, `snellCalc`, `prismCalc`, `lensCalc`, `singleSlitCalc`, `gratingCalc`, `spectroCalc`, `youngCalc`, `thinFilmCalc`, `newtonCalc`, `wavelengthToHex`) |
| `src/scene.js` | Kanvas Modul 01–02 (cermin, Snellius, prisma, lensa) + router `drawScene` |
| `src/scene_diffraction.js` | Kanvas Modul 03 (celah tunggal, kisi, spektrometer) |
| `src/scene_interference.js` | Kanvas Modul 04 (Young, lapisan tipis, cincin Newton) |
| `src/engine.js` | Loop animasi, HUD "Hasil Pengukuran", analisis otomatis, catat data (`S.pts`) |
| `src/panels.js` | Panel kanan: grafik, solver, AI (lokal, berbasis aturan), tabel data/riwayat, export CSV |
| `src/uilab.js` | UI lab: daftar percobaan/laser, slider, overlay, preset, LKPD |
| `src/home.js` | Beranda (hero, kartu modul), routing hash `#/` ↔ `#/lab`, lapisan history tombol Back |
| `src/icons.js` | `ICONS` + `icon(name,size)`; nama tak dikenal jatuh ke ikon `axiom` (globe) tanpa error |
| `src/styles.css` | Semua gaya; breakpoint ≤960, ≤720, ≤560 dan laptop pendek (≥961 & tinggi ≤720) |

Event `axiom:data-changed` memicu render ulang LKPD.

**AXIOM AI**: panel AI memanggil Cloudflare Worker di `worker/` (proxy ke Google Gemini; kunci disimpan sebagai secret `GEMINI_API_KEY`, tidak pernah di kode situs). Alamatnya di `AI_URL` (`src/config.js`); jika kosong atau gagal, panel memakai asisten lokal berbasis aturan (`aiReply` di `panels.js`). Tes worker: `node --test worker/`. Deploy worker: `cd worker && npx wrangler deploy`.

## Menambah / mengubah percobaan

Kunci percobaan (mis. `CINCIN_NEWTON`) muncul di banyak tempat. Kalau menambah percobaan baru, sentuh semuanya:

1. `config.js`: `EXPS`, `LKPD`, `CONCEPT`, `DEF`
2. `state.js`: entri di `S.presetMap` dan `S.lkpdStep`
3. `physics.js`: fungsi `...Calc`
4. Fungsi gambar di `scene*.js` + cabang di routernya
5. `engine.js`: `analyzeExp`, pencatatan `S.pts`, `updateHUD`
6. `panels.js`: grafik, kolom CSV, kolom tabel, riwayat

Cari referensi dengan `grep -n NAMA_KUNCI src/*.js`.

## Aturan

- Parameter fisika yang bisa bernilai 0 dibaca dengan `??`, bukan `||`.
- Nilai preset harus jatuh tepat di grid `step` slider-nya.
- Fungsi yang dipanggil dari `onclick` di HTML wajib didaftarkan di `Object.assign(window,{...})` di `main.js`.
- Jangan ubah `base:'./'` di `vite.config.js` dan routing hash — dibutuhkan untuk subpath GitHub Pages dan WebView APK. Jangan pakai fitur yang butuh server.
- Fisika dipakai untuk kelas dan tugas akhir: periksa rumus dan teks penjelasan dengan teliti. Model lapisan tipis memakai substrat `ns`: `netFlip=(nf>1)!==(ns>nf)` → sin² bila satu pembalikan fase, cos² bila tidak.
- Tes setiap perubahan UI di lebar HP. `.scr` adalah `position:fixed; inset:0`; di ≤960px `#home` scroll di dalam dirinya sendiri.
- Font dari Google Fonts (butuh internet) — perlu dibundel lokal untuk APK.
- Teks UI saat ini Bahasa Indonesia, hardcode di HTML/JS; toggle EN di `shortcuts.js` masih stub.
