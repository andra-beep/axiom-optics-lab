/* ============================================================
   AXIOM | help.js: jendela Bantuan Modul di laboratorium (#ovlMod)
   Isi per modul (PAKAI) dan per percobaan (ISI: ambil data, baca data, contoh).
   Rentang parameter, preset, dan tampilan diagram diambil dari EXPS.
   ============================================================ */
import {$,showOvl,hideOvl,showKeys,sfx} from './core.js';
import {MODULES,EXPS,EXPIDS} from './config.js';
import {S} from './state.js';
import {icon} from './icons.js';
import {t} from './i18n.js';

const PAKAI=[
 'Pilih Mode Sinar istimewa untuk melihat sinar yang membentuk bayangan. Satuan meter dipakai agar jaraknya mudah diatur; rumusnya sama untuk cm asalkan semua jarak satuannya sama.',
 'Pada lensa, pilih Mode Sinar istimewa. Pada prisma, nyalakan Dispersi cahaya putih untuk melihat spektrum.',
 'Pilih Mode Pengamatan sesuai keadaan mata. Pada teropong, pilih juga jenisnya. Kamera obscura tidak memakai mode ini.',
 'Atur λ dan jarak layar L lewat slider. Spektrometer memakai cahaya putih, jadi yang diatur adalah orde m.',
 'Atur λ lewat slider. Pada lapisan tipis, ubah juga tebal d dan sudut datang θ₁ untuk melihat terang dan gelap.'];
const ISI={
 DATAR:['Ubah s ke 2, 4, 6, dan 8 m dengan h tetap.',
  'Grafik |s′| terhadap s berupa garis lurus dengan gradien 1, artinya |s′| = s.',
  'Atur s = 5 m dan h = 1,5 m. Bayangan terbentuk 5 m di belakang cermin, maya, dan sama besar.'],
 CEKUNG:['Dengan R tetap, ambil s di tiga zona: s < f, antara f dan 2f, lalu s > 2f.',
  'Grafik 1/s′ terhadap 1/s berupa garis lurus yang memotong sumbu tegak di 1/f. s′ positif berarti bayangan nyata, negatif berarti maya.',
  'Atur R = 8 m dan s = 12 m. Bayangan nyata dan terbalik muncul di s′ = 6 m dengan M = -0,5. Lalu geser s ke 2 m: bayangan menjadi maya dan tegak.'],
 CEMBUNG:['Dengan R tetap, ubah s ke 2, 5, 10, dan 20 m.',
  's′ selalu negatif (maya) dan M selalu di antara 0 dan 1. Titik potong grafik bernilai negatif karena f negatif.',
  'Atur R = 8 m dan s = 6 m. Bayangan maya muncul di s′ = -2,4 m dengan M = 0,4.'],
 SNELLIUS:['Dengan n₁ dan n₂ tetap, ubah θ₁ ke 15°, 30°, 45°, dan 60°. Untuk melihat pemantulan internal total, buat n₁ > n₂ lalu naikkan θ₁.',
  'Gradien grafik sin θ₂ terhadap sin θ₁ sama dengan n₁/n₂. Data pantul total hanya masuk tabel karena tidak ada sinar bias.',
  'Atur n₁ = 1,00, n₂ = 1,50, dan θ₁ = 45°. Sinar mendekati normal dengan θ₂ = 28,13°.'],
 PRISMA:['Dengan β dan n tetap, ubah θ₁ dari 35° sampai 70° setiap 5°.',
  'Grafik δ terhadap θ₁ berbentuk lembah. Titik terendahnya adalah deviasi minimum.',
  'Atur β = 60°, n = 1,52, dan θ₁ = 49°. Deviasi mendekati nilai minimum, sekitar 38,9°.'],
 LENSA_CEMBUNG:['Dengan f tetap, ambil s di tiga zona: s < f, antara f dan 2f, lalu s > 2f.',
  'Grafik 1/s′ terhadap 1/s memotong sumbu tegak di 1/f. Grafik kedua menunjukkan perbesaran M terhadap s.',
  'Atur f = 6 m dan s = 10 m. Bayangan nyata dan terbalik muncul di s′ = 15 m dengan M = -1,5.'],
 LENSA_CEKUNG:['Dengan f tetap, ubah s ke 3, 6, 12, dan 24 m.',
  's′ selalu negatif (maya) dan M selalu di antara 0 dan 1, di jarak benda mana pun.',
  'Atur |f| = 6 m dan s = 9 m. Bayangan maya muncul di s′ = -3,6 m dengan M = 0,4.'],
 LUP:['Pilih Tanpa akomodasi, lalu ubah f ke 2,5; 5; dan 10 cm. Ulangi pada Akomodasi maksimum.',
  'Titik data terletak pada garis M = Sn/s. Grafik kedua membandingkan M kedua keadaan mata untuk tiap f.',
  'Atur f = 5 cm dan Sn = 25 cm. Tanpa akomodasi M = 5×, akomodasi maksimum M = 6×.'],
 MIKROSKOP:['Dengan fob dan fok tetap, ubah sob beberapa kali, mulai sedikit di luar fokus objektif.',
  'Makin dekat sob ke fokus objektif, makin besar Mob. Periksa di tabel bahwa M = Mob × Mok.',
  'Atur fob = 1 cm, sob = 1,2 cm, dan fok = 5 cm. Tanpa akomodasi, Mob = 5× dan M = 25×.'],
 TEROPONG:['Dengan fob = 50 cm, ubah fok ke 2,5; 5; dan 10 cm. Ulangi untuk jenis teropong lain.',
  'Data tanpa akomodasi terletak pada garis M = fob/fok. Grafik kedua membandingkan panjang ketiga jenis teropong.',
  'Pilih teropong bintang, fob = 50 cm dan fok = 5 cm, tanpa akomodasi. Hasilnya M = 10× dan d = 55 cm.'],
 OBSCURA:['Dengan s′ tetap, ubah s ke 40, 60, dan 120 cm. Setelah itu, ubah D untuk mencari bayangan paling tajam.',
  'Grafik h′/h terhadap s′/s berupa garis lurus dengan gradien 1. Grafik kedua menunjukkan buram B paling kecil di D opt.',
  'Atur h = 15 cm, s = 60 cm, dan s′ = 15 cm. Bayangan terbalik setinggi 3,75 cm.'],
 CELAH_TUNGGAL:['Dengan λ dan L tetap, ubah a ke 0,05, 0,10, dan 0,20 mm.',
  'Grafik y₁ terhadap 1/a berupa garis lurus dengan gradien λL. Celah makin sempit, pola makin lebar.',
  'Atur a = 0,08 mm, λ = 530 nm, dan L = 1,5 m. Pita gelap pertama berada di y₁ = 9,94 mm.'],
 KISI_DIFRAKSI:['Dengan λ dan L tetap, ubah N ke 100, 300, dan 600 garis/mm.',
  'Gradien grafik sin θₘ terhadap orde m sama dengan λ/d, jadi λ = gradien × d. Gunakan data dengan N yang sama.',
  'Atur N = 300 garis/mm, λ = 530 nm, dan L = 1,2 m. Orde 1 berada di θ₁ = 9,15° dan y₁ = 19,33 cm.'],
 SPEKTROMETER_KISI:['Dengan L tetap dan m = 1, ubah N ke 200, 300, 400, dan 500 garis/mm.',
  'Grafik Δy terhadap N naik: kisi makin rapat, spektrum makin lebar. TUMPANG TINDIH berarti spektrum dua orde saling menutupi.',
  'Atur N = 300 garis/mm, L = 1 m, dan m = 1. Ungu berada di 6,9° dan merah di 11,8°.'],
 CELAH_GANDA:['Dengan λ dan L tetap, ubah d ke 0,10, 0,20, dan 0,40 mm.',
  'Grafik Δy terhadap 1/d berupa garis lurus dengan gradien λL. Celah makin rapat, pita makin renggang.',
  'Atur d = 0,20 mm, λ = 530 nm, dan L = 1,5 m. Jarak antar pita terang Δy = 3,98 mm.'],
 LAPISAN_TIPIS:['Dengan n, λ, dan θ₁ tetap, ubah d dari 100 sampai 400 nm setiap 50 nm.',
  'Grafik intensitas terhadap d naik turun berulang. Puncak berarti pantulan terang, lembah berarti gelap.',
  'Atur n = 1,33, λ = 530 nm, dan θ₁ = 0°. Pada d = 100 nm pantulan terang, pada d = 200 nm gelap.'],
 CINCIN_NEWTON:['Dengan λ dan n tetap, ubah R ke 1, 2, 3, dan 4 m.',
  'Grafik r₁² terhadap R berupa garis lurus dengan gradien λ/n.',
  'Atur R = 1,5 m, λ = 530 nm, dan n = 1,00. Cincin gelap pertama berjari-jari 0,89 mm.']};
const TAB=['Cara Pakai','Ambil Data','Baca Data','Tombol','Tutorial'];

const langkah=a=>`<ol class="doc-steps mh-steps">${a.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const gabung=a=>[...new Set(a)].join(', ');

function isi(i){
 const ids=EXPIDS.filter(k=>EXPS[k].mod===S.mod);
 const tiap=f=>ids.map(k=>`<section class="mh-exp${k===S.exp?' on':''}"><h3>${icon(EXPS[k].icon,15)}<span>${EXPS[k].name}</span>${k===S.exp?'<small>sedang dibuka</small>':''}</h3>${f(k)}</section>`).join('');
 if(i===0)return langkah(['Tekan Percobaan di bilah kiri, lalu pilih percobaannya.','Tekan Parameter, lalu geser slider. Gambar dan Hasil Pengukuran langsung berubah.',PAKAI[S.mod],'Tekan Catat Data, lalu buka Grafik dan Data di bilah kanan.'])
  +'<div class="sec-lbl">Rentang parameter</div>'+tiap(k=>`<ul class="mh-par">${EXPS[k].params.map(p=>`<li><span>${p.l}</span><b>${p.min} - ${p.max} ${p.u}</b></li>`).join('')}</ul>`);
 if(i===1)return langkah(['Pilih satu variabel yang diubah. Jaga variabel lain tetap.','Atur nilainya, lalu tekan Catat Data.','Ulangi dengan nilai lain sampai ada minimal 3 data.'])+tiap(k=>`<p>${ISI[k][0]}</p>`);
 if(i===2)return '<p class="mh-lead">Titik pada grafik adalah datamu. Garis adalah teori. Cocokkan keduanya, lalu periksa angkanya di tab Data.</p>'+tiap(k=>`<p>${ISI[k][1]}</p>`);
 if(i===4)return tiap(k=>`<p>${EXPS[k].tutorial}</p><p class="mh-try"><b>Coba:</b> <span>${ISI[k][2]}</span></p>`);
 const pre=gabung(ids.flatMap(k=>(EXPS[k].presets||[]).filter(p=>p[1]!==t('Bebas')).map(p=>p[1])));
 const baris=[['Percobaan','Pindah ke percobaan lain di modul ini.'],['Parameter','Membuka slider dan pilihan tampilan.'],
  S.mod<3&&['Mode Sinar','Memilih sinar yang digambar: sinar tepi, sinar istimewa, banyak sinar, atau tanpa sinar.'],
  S.mod===2&&['Mode Pengamatan','Mengatur akomodasi mata pada lup, mikroskop, dan teropong.'],
  pre&&['Pengaturan Siap Pakai',t('Nilai dari contoh nyata: {x}.',{x:pre})],
  S.mod<2&&['Tebak Posisi Bayangan','Latihan menebak jarak benda dari sifat bayangan yang diminta.'],
  ['Tampilan Diagram',t('Menyalakan atau mematikan: {x}.',{x:gabung(ids.flatMap(k=>EXPS[k].overlays.map(o=>o[0])))})],
  ['Laser','Mengganti warna tampilan. Hasil hitungan tidak berubah.'],['Bebas / LKPD','Mengganti mode belajar.'],
  !$('btnNyata').hidden&&['Ikon mata','Membuka gambar keadaan sebenarnya untuk percobaan ini. Nilainya mengikuti slider.'],
  ['Catat Data','Menyimpan hasil ukur ke tabel dan grafik.'],['Reset','Memilih Reset Percobaan (ulangi simulasi) atau Reset Parameter (kembali ke nilai awal). Data tetap tersimpan.'],['Rekam dan kamera','Menyimpan video .webm atau gambar .png.'],
  ['Grafik','Menggambar data yang kamu catat.'],['Kalkulator','Menghitung besaran dari nilai masukanmu.'],['Tanya AI','Menjawab pertanyaan tentang modul ini.'],['Data','Tabel data, riwayat, dan unduhan .csv.']].filter(Boolean);
 return `<dl class="mh-dl">${baris.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><button class="mbtn mh-keys">Pintasan keyboard</button>`}

function buka(i){
 $('mhTabs').innerHTML=TAB.map((x,j)=>`<button role="tab" aria-selected="${j===i}" class="${j===i?'on':''}">${x}</button>`).join('');
 [...$('mhTabs').children].forEach((b,j)=>b.onclick=()=>{buka(j);sfx.click()});
 const on=$('mhTabs').children[i];$('mhTabs').scrollLeft=on.offsetLeft-$('mhTabs').clientWidth/2+on.offsetWidth/2;
 $('mhBody').innerHTML=isi(i);$('mhBody').scrollTop=0;
 const k=$('mhBody').querySelector('.mh-keys');if(k)k.onclick=()=>{hideOvl('ovlMod');showKeys()}}

export function showModHelp(){
 $('mhName').textContent=MODULES[S.mod].name;
 $('ovlMod').style.setProperty('--acc',MODULES[S.mod].pm);
 showOvl('ovlMod');buka(0)}
