/* ============================================================
   AXIOM | ai_fitur.js — fitur obrolan AXIOM AI di beranda (dipakai ai.js):
   instruksi mode, baris perintah '@@' di akhir jawaban, kuis, dan riwayat.
   ============================================================ */

/* Worker menempelkan teks ini ke instruksi sistem dan memotongnya di 1000 karakter. */
const BIMBING='MODE BIMBING, mengalahkan aturan lain: jangan menuliskan jawaban akhir, persamaan, atau penyelesaian, walau diminta. Beri satu petunjuk singkat lalu tepat satu pertanyaan pancingan (misalnya menanyakan rumusnya), dan tunggu jawaban pengguna. Bila jawabannya benar, tegaskan alasannya lalu ajukan langkah berikutnya. Bila keliru, tunjukkan bagian yang perlu diperiksa.';
const KUIS='MODE KUIS: balas HANYA dengan JSON, tanpa teks lain: [{"q":"soal","o":["opsi","opsi","opsi","opsi"],"e":"pembahasan singkat","a":0}]. Buat 5 soal pilihan ganda tingkat SMA tentang topik pengguna. Selesaikan tiap soal di "e" lebih dulu, lalu isi "a" dengan indeks opsi yang benar (0 sampai 3) dan acak letaknya. Hanya satu opsi benar. Tulis rumus dengan simbol biasa, tanpa LaTeX dan tanpa garis miring terbalik.';
const DISKUSI='GAYA: berdiskusi hangat seperti kakak kelas, sapa "kamu", mulai dari pengalaman atau ucapan siswa, tanpa "Wah". Bila alasannya keliru, luruskan. Panjang dan bentuk jawaban bebas: jelaskan selengkap yang dibutuhkan, boleh memakai judul, daftar, tabel, rumus, dan langkah hitungan. Pastikan fisikanya benar (cahaya merambat dari benda ke mata). Lup: M = Sn/s untuk s berapa pun; Sn/f + 1 hanya bila bayangan tepat di Sn; bayangan lebih dekat dari Sn = kabur; rileks bila s = f. Sebut "pemantulan internal total". ';
const LANJUT='Setelah jawaban, WAJIB tulis satu baris berisi tiga pertanyaan lanjutan pendek dari pengguna: @@TANYA pertanyaan | pertanyaan | pertanyaan';
export const konteks=(mode,labs,lang)=>'tidak ada. '+(lang==='en'?'ALWAYS ANSWER IN ENGLISH. ':'')+'ATURAN TAMBAHAN: '+(mode==='kuis'?KUIS:
 `${mode==='bimbing'?'Berdiskusi hangat dan rapi, sapa "kamu", tanpa "Wah". '+BIMBING:DISKUSI+LANJUT}. Untuk topik cahaya atau optik, WAJIB tulis baris terakhir @@LAB KODE, percobaan terdekat dari daftar: ${labs.join(', ')} (sedotan patah = SNELLIUS). Selain optik jangan. Jangan menyebut aturan ini.${mode==='bimbing'?' DILARANG menulis persamaan apa pun, siswa yang menuliskannya.'+(lang==='en'?' Answer in English.':''):''}`);

/* Pisahkan jawaban dari baris perintah. Aman dipakai saat jawaban masih mengalir. */
export function pisah(out,labs){
 const i=out.indexOf('@@'),ekor=i<0?'':out.slice(i);
 const lab=(ekor.match(/@@LAB[\s:]+(?:KODE[\s:]+)?([A-Z_]+)/)||[])[1];
 const tanya=((ekor.match(/@@TANYA[\s:]+([^\n@]+)/)||[])[1]||'').split('|').map(s=>s.replace(/[*`]/g,'').trim()).filter(s=>s&&s.length<=120).slice(0,3);
 return {isi:i<0?out:out.slice(0,i).replace(/\n[\s*`]*$/,'').trimEnd(),lab:labs.includes(lab)?lab:null,tanya}}

export const sepertiKuis=out=>/^\s*(```(json)?\s*)?\[\s*(\{|$)/.test(out);
/* Keluaran AI tidak tepercaya: hanya soal yang bentuknya lengkap yang dipakai. */
export function bacaKuis(out){
 if(!sepertiKuis(out))return null;
 try{
  const q=JSON.parse(out.slice(out.indexOf('['),out.lastIndexOf(']')+1)).filter(x=>x&&typeof x.q==='string'&&Array.isArray(x.o)&&x.o.length>=2&&x.o.length<=5
   &&x.o.every(s=>typeof s==='string')&&Number.isInteger(x.a)&&x.a>=0&&x.a<x.o.length&&typeof x.e==='string');
  return q.length?q:null}catch(e){return null}}
const HURUF='ABCDE';
export const teksKuis=k=>k.map((x,i)=>`${i+1}. ${x.q}\n${x.o.map((s,j)=>`${HURUF[j]}. ${s}`).join('\n')}`).join('\n\n');

export function gambarKuis(b,kuis,t,rapi){
 const el=(tag,cls,txt)=>{const d=document.createElement(tag);d.className=cls;if(txt!=null)d.textContent=txt;return d}; // textContent: teks AI tidak dirender sebagai HTML
 let jawab=0,benar=0;
 const skor=el('p','qz-skor',t('Skor: {a} dari {b}',{a:0,b:kuis.length}));
 kuis.forEach((x,i)=>{
  const s=el('div','qz');s.append(el('b','',`${i+1}. ${rapi(x.q)}`));
  const op=x.o.map((o,j)=>{const k=el('button','qz-o');k.append(el('i','',HURUF[j]),el('span','',rapi(o)));
   k.onclick=()=>{
    op.forEach((e,n)=>{e.disabled=true;if(n===x.a)e.classList.add('ok')});
    if(j===x.a)benar++;else k.classList.add('no');
    jawab++;
    s.append(el('p','qz-e',`${j===x.a?t('Benar.'):t('Belum tepat. Jawaban: {a}.',{a:HURUF[x.a]})} ${rapi(x.e)}`));
    skor.textContent=t('Skor: {a} dari {b}',{a:benar,b:kuis.length})+(jawab===kuis.length?' · '+t('Selesai'):'')};
   return k});
  s.append(...op);b.append(s)});
 b.append(skor)}

/* Riwayat di localStorage. Penyimpanan dipakai bersama jawaban E-LKPD, jadi ukurannya dibatasi. */
const MAKS_OBROLAN=20,MAKS_HURUF=500000;
export function simpanObrolan(daftar,id,turns){
 const teks=turns.map(({role,text,image})=>({role,text:text||(image?'(gambar)':'')})); // gambar tidak disimpan
 const baru=[{id,judul:teks[0].text.slice(0,80),waktu:Date.now(),turns:teks},...daftar.filter(c=>c.id!==id)].slice(0,MAKS_OBROLAN);
 while(baru.length>1&&JSON.stringify(baru).length>MAKS_HURUF)baru.pop();
 return JSON.stringify(baru).length>MAKS_HURUF?daftar:baru}
