/* ============================================================
   AXIOM | elkpd_ai.js — umpan balik AI formatif untuk isian terbuka E-LKPD
   Rubrik per isian ada di elkpd_data.js (rubric). Worker (mode 'feedback') mengembalikan
   JSON {model, hasil:[{id,tingkat,kriteria,catatan,pertanyaan}]}.
   Bila AI gagal/tidak ada, localCheck memberi daftar periksa berbasis aturan (tanpa tingkat).
   ============================================================ */
import {AI_URL} from './config.js';
import {noDash} from './core.js';
import {LANG,t} from './i18n.js';

export const FB_MIN=15; // kata minimal sebelum boleh minta umpan balik
export const FB_MAX=2;  // umpan balik manual per isian
export const words=v=>String(v??'').trim().split(/\s+/).filter(Boolean).length;

export function rubricText(r){
 return [`Kode ${r.code} · indikator Facione ${r.ind.join(', ')}`,'Kriteria:',...r.crit.map((c,i)=>`${i+1}. ${c}`),
  ...(r.miss?['Miskonsepsi inti:',...r.miss.map(m=>'- '+m)]:[]),...(r.note?['Catatan: '+r.note]:[])].join('\n');
}

export async function askFeedback(items){
 if(!AI_URL)throw new Error('no_ai');
 const r=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(60000),
  body:JSON.stringify({mode:'feedback',lang:LANG==='en'?'en':'id',items})});
 if(!r.ok)throw new Error('http_'+r.status);
 return JSON.parse(noDash(await r.text()));
}

// Pemeriksa cadangan (dokumen rubrik, bagian "Pemeriksa cadangan tanpa AI"); ns = nomor data yang ada di tabel siswa.
export function localCheck(r,ans,ns){
 const a=String(ans),fix=[],chk=r.chk||'';
 if(words(a)<FB_MIN)fix.push(t('Jawabanmu masih terlalu singkat. Jelaskan lebih lengkap.'));
 if(chk.includes('d')){
  const cited=[...a.matchAll(/data\s*(?:no\.?|nomor|ke-?|#)?\s*(\d+)/gi)].map(m=>+m[1]);
  if(!cited.length)fix.push(t('Sebutkan nomor data yang menjadi buktimu.'));
  const bad=cited.filter(n=>!ns.includes(n));
  if(bad.length)fix.push(t('Data no. {n} tidak ada di tabelmu. Periksa lagi.',{n:bad.join(', ')}));
 }
 if(chk.includes('c')&&!(/klaim|claim/i.test(a)&&/bukti|evidence/i.test(a)&&/penalaran|reasoning/i.test(a)))
  fix.push(t('Lengkapi bagian Klaim, Bukti, dan Penalaran.'));
 if(chk.includes('j')&&!/\b(tetap|unchanged)\b/i.test(a)&&!(/\b(jika|bila|apabila|if)\b/i.test(a)&&/\b(maka|then)\b/i.test(a)))
  fix.push(t('Coba tulis hipotesismu dengan pola jika …, maka ….'));
 return {fix,baik:fix.length?'':t('Jawabanmu sudah memenuhi pemeriksaan dasar. Periksa lagi isinya dengan datamu.')};
}
