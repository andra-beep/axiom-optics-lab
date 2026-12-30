/* ============================================================
   AXIOM | elkpd.js — E-LKPD Inkuiri Terbimbing per modul (halaman #/lkpd)
   8 tahap: Identitas → Orientasi → Hipotesis → Eksperimen → Uji Hipotesis
            → Kesimpulan & Refleksi → Evaluasi (dua tingkat) → Pengumpulan (PDF lewat cetak browser).
   Setiap tugas diberi label sub-kecakapan berpikir kritis Facione (1990, The Delphi Report).
   Isi soal ada di elkpd_data.js. Jawaban disimpan per modul di localStorage (elkpd_v2).
   ============================================================ */
import {$,store,sfx,fmt,tirTeks,toast} from './core.js';
import {S} from './state.js';
import {EXPS,MODULES} from './config.js';
import {t} from './i18n.js';
import {OPTICAL_ART} from './home.js';
import {icon} from './icons.js';
import {CP,ELKPD} from './elkpd_data.js';
import {dlCSV} from './panels.js';
import {askFeedback,rubricText,localCheck,words,FB_MIN,FB_MAX} from './elkpd_ai.js';

const STAGES=['Identitas','Orientasi','Hipotesis','Eksperimen','Uji Hipotesis','Kesimpulan','Evaluasi','Pengumpulan'];
const STAGE_TAG=['Mulai Pembelajaran','Tahap 1 · Mengamati Fenomena','Tahap 2 · Merumuskan Masalah dan Hipotesis','Tahap 3 · Melakukan Penyelidikan',
 'Tahap 4 · Menguji Hipotesis','Tahap 5 · Menyimpulkan dan Refleksi','Tahap 6 · Evaluasi','Pengumpulan'];
// Facione (1990) Tabel 3 & 4 — kecakapan inti dan sub-kecakapan
const FAC={'1':'Interpretasi','2':'Analisis','3':'Evaluasi','4':'Inferensi','5':'Eksplanasi','6':'Regulasi diri',
 '1.1':'Kategorisasi','1.2':'Memaknai signifikansi','1.3':'Memperjelas makna',
 '2.1':'Memeriksa gagasan','2.2':'Mendeteksi argumen','2.3':'Menganalisis argumen',
 '3.1':'Menilai klaim','3.2':'Menilai argumen',
 '4.1':'Mempertanyakan bukti','4.2':'Menduga alternatif','4.3':'Menarik kesimpulan',
 '5.1':'Menyatakan hasil','5.2':'Membenarkan prosedur','5.3':'Menyajikan argumen',
 '6.1':'Pemeriksaan diri','6.2':'Koreksi diri'};

export const hasElkpd=mod=>Boolean(ELKPD[mod]);
const all=store.get('elkpd_v2',{});
function st(mod=S.mod){
 // nilai misterius modul (mysR: nama lama, dipakai semua modul); tepat di grid slider, bukan nilai awal
 const my=ELKPD[mod]?.mystery,pick=()=>my?my.vals[Math.floor(Math.random()*my.vals.length)]:null;
 if(all[mod]&&all[mod].mysR==null)all[mod].mysR=pick();
 if(all[mod]&&!all[mod].fb)Object.assign(all[mod],{fb:{},fbStage:{}}); // simpanan sebelum ada umpan balik AI
 return all[mod]||(all[mod]={stage:0,id:{nama:'',kelas:'',kelompok:'',sekolah:''},
  obs:'',sort:{},meaning:'',diag:[],prob:'',hypo:'',vb:'',vt:'',vk:'',locked:false,base:{},
  mysR:pick(),pre:{},post:{},fTries:[],
  tested:false,results:[],claimPart:null,stance:null,evidence:'',reason:'',
  concl:[],reflDiag:'',hypRev:'',eva:[],evr:[],checked:false,score:null,byInd:{},printed:false,
  fb:{},fbStage:{}}); // fb[data-k] = riwayat umpan balik AI; fbStage[i] = tahap i sudah diperiksa otomatis
}
const save=()=>store.set('elkpd_v2',all);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const filled=v=>Boolean(String(v??'').trim());
const inds=list=>`<div class="lk-inds">${list.map(c=>`<span class="lk-ind" title="Facione (1990) · ${t(FAC[c[0]])}"><b>${c}</b>${t(FAC[c])}</span>`).join('')}</div>`;

/* ---------- data eksperimen sejak rancangan dikunci ---------- */
// base = nomor data terakhir (n) saat dikunci, bukan indeks: baris lama dibuang saat tabel penuh, nomornya tetap
const lastN=exp=>S.rows[exp]?.at(-1)?.n??0;
function rowsSince(s,exp){
 const R=S.rows[exp]||[],b=s.base[exp]||0;
 return b>lastN(exp)?R:R.filter(r=>r.n>b); // b lebih besar = tabel pernah dihapus → hitung dari awal lagi
}
const actRows=(s,a)=>rowsSince(s,a.exp).filter(a.filter);
const hit=(st,r)=>st.test?st.test(r):Object.entries(st.at).every(([k,v])=>Math.abs((r[k]??NaN)-v)<1e-9);
// jumlah langkah plan yang sudah terpenuhi, berurutan; data di luar langkah tetap tercatat tapi tidak memajukan langkah
function planDone(s,a){let i=0;for(const r of actRows(s,a))if(i<a.plan.length&&hit(a.plan[i],r))i++;return i}
const planOk=(s,a)=>planDone(s,a)>=a.plan.length;
const actDone=(s,a)=>filled(s.pre[a.id])&&planOk(s,a)&&filled(s.post[a.id])&&(!a.fit||s.fTries.length>0);
const fTrue=(s,d)=>d.mystery.answer(s.mysR);

/* ---------- syarat selesai tiap tahap ---------- */
function done(i,s,d){
 switch(i){
  case 0:return Object.values(s.id).every(filled);
  case 1:return filled(s.obs)&&filled(s.meaning)&&d.orient.sort.items.every((_,k)=>s.sort['m'+k]&&s.sort['t'+k])&&d.diag.every((_,k)=>s.diag[k]!=null);
  case 2:return s.locked;
  case 3:return s.locked&&d.acts.every(a=>actDone(s,a));
  case 4:return s.tested&&s.claimPart!=null&&s.stance!=null&&filled(s.evidence)&&filled(s.reason);
  case 5:return d.concl.every((_,k)=>filled(s.concl[k]))&&filled(s.reflDiag)&&filled(s.hypRev);
  case 6:return s.checked;
  case 7:return s.printed;
 }
}
const open=(i,s,d)=>STAGES.slice(0,i).every((_,j)=>done(j,s,d));

/* ---------- mode khusus lab yang dinyalakan E-LKPD ---------- */
let labFlags={};
export function elkpdLeaveLab(){
 if(S.mystery){S.p[S.mystery.exp][S.mystery.k]=S.mystery.v0;S.mystery=null}
 if(labFlags.viewer)S.o.viewer=false;
 if(labFlags.noise)S.o.noise=false;
 if(labFlags.tc)S.o.hideTc=false;
 labFlags={};
}
function toLab(exp,flag){
 const s=st();
 elkpdLeaveLab();
 S.appMode='guided';store.set('mode','guided');
 if(flag==='viewer'){S.o.viewer=true;labFlags.viewer=true}
 if(flag==='noise'){S.o.noise=true;labFlags.noise=true}
 if(flag==='tc'){S.o.hideTc=true;labFlags.tc=true}
 if(flag==='mystery'){const my=ELKPD[S.mod].mystery;S.mystery={exp,k:my.k,v:s.mysR,v0:S.p[exp][my.k]};Object.assign(S.p[exp],my.start)} // start: pengaturan awal yang pasti valid
 window.setExp(exp,true);location.hash='#/lab';
}

// pindah kegiatan langsung dari kotak E-LKPD di lab
export function elkpdGoAct(id){
 const d=ELKPD[S.mod];if(!d)return;
 const a=d.acts.find(x=>x.id===id),s=st();
 if(!s.locked){toast(t('Kunci rancangan penyelidikan di E-LKPD terlebih dahulu.'));return}
 if(!filled(s.pre[a.id])){toast(t('Tulis dulu {p} Kegiatan {k} di E-LKPD.',{p:t(a.preLabel).toLowerCase(),k:a.id}));return}
 toLab(a.exp,a.flag);
}

/* ---------- KOTAK E-LKPD DI LAB (tahap eksperimen) ---------- */
export function elkpdLabBox(){
 const d=ELKPD[S.mod];if(!d)return null;
 const s=st(),allOk=d.acts.every(a=>planOk(s,a));
 const lines=d.acts.map(a=>{const n=planDone(s,a),ok=n>=a.plan.length;
  return `<button class="lkTask ${ok?'ok':''} ${a.exp===S.exp?'cur':''}" onclick="elkpdGoAct('${a.id}')"><span class="lk-dot ${ok?'ok':''}"></span><b>${t('Kegiatan {k}',{k:a.id})} · ${esc(t(EXPS[a.exp].name))}</b><i>${n}/${a.plan.length}</i></button>`}).join('');
 // langkah aktif untuk kegiatan yang sedang dibuka di lab
 const cur=d.acts.find(a=>a.exp===S.exp&&(a.flag!=='mystery'||S.mystery)&&(a.flag!=='viewer'||S.o.viewer)&&(a.flag!=='noise'||S.o.noise)&&(a.flag!=='tc'||S.o.hideTc));
 let step='';
 if(cur&&s.locked){const i=planDone(s,cur);
  step=i<cur.plan.length?`<div class="lkStep"><span>${t('Langkah {i} dari {n}',{i:i+1,n:cur.plan.length})}</span><b>${esc(t(cur.plan[i].txt))}</b><small>${cur.plan[i].test?t('Lalu tekan Catat Data.'):t('Atur slider ke nilai ini, lalu tekan Catat Data.')}</small></div>`
   :`<div class="lkStep ok"><b>✓ ${t('Semua langkah Kegiatan {k} selesai. Kembali ke E-LKPD untuk menyimpulkan.',{k:cur.id})}</b></div>`}
 const note=S.mystery?t(d.mystery.note)
  :S.o.hideTc&&S.exp==='SNELLIUS'?t('Sudut kritis disembunyikan: temukan sendiri batas terjadinya pemantulan internal total dari datamu.')
  :S.o.viewer&&S.exp==='DATAR'?t('Mode Pengamat aktif: ubah D, h, dan s, lalu catat data.')
  :S.o.noise?t('Mode noise ±2% aktif: data mengandung ketidakpastian pengukuran.'):'';
 return `<div class="lkHead"><span class="lkTag">${t('E-LKPD · TAHAP EKSPERIMEN')}</span>
   <span class="lkBadge ${allOk?'done':''}">${allOk?t('DATA LENGKAP'):t('Catat Data')}</span>
   <button class="lkMinBtn" id="lkMinE" aria-expanded="${!S.lkpdMin}" aria-label="${S.lkpdMin?t('Perluas panduan'):t('Perkecil')}">${S.lkpdMin?'+':'−'}</button></div>
  ${S.lkpdMin?step:`
  ${s.locked?'':`<div class="lkText">${t('Lengkapi dan kunci rancangan penyelidikan (Hipotesis) di E-LKPD terlebih dahulu agar datamu terhitung.')}</div>`}
  ${note?`<div class="lkText">${note}</div>`:''}
  ${step}<div class="lkTasks">${lines}</div>
  <div class="lkActions"><button class="pri" onclick="location.hash='#/lkpd'">${t('Kembali ke E-LKPD')}</button></div>`}`;
}

/* ---------- HALAMAN ---------- */
const LEAD=['Lengkapi identitasmu, lalu baca tujuan pembelajaran.',
 'Amati peristiwa sehari-hari berikut, kelompokkan, lalu jawab soal pemahaman awal.',
 'Tuliskan rumusan masalah, hipotesis, dan variabel penyelidikanmu. Laboratorium akan terbuka setelah rancangan dikunci.',
 'Tulis prediksi atau rencana, ambil data di laboratorium, lalu tulis kesimpulan.',
 'Selesaikan misi di laboratorium, lalu nilai pendapat seorang teman berdasarkan datamu.',
 'Jawablah setiap pertanyaan dengan pola Klaim, Bukti, dan Penalaran. Setelah itu, tinjau kembali pemahaman awalmu.',
 'Pilih jawaban, lalu pilih alasannya. Soal dinilai benar jika keduanya benar.',
 'Periksa identitas dan hasilmu, lalu unduh PDF dan kirimkan kepada gurumu.'];
const TITLE=['Selamat Datang','Orientasi Masalah','Rancang Penyelidikanmu','Laboratorium Virtual','Analisis Hasil Eksperimen','Kesimpulan & Refleksi','Penilaian Hasil Belajar','Kumpulkan E-LKPD'];

// bilah atas sendiri: E-LKPD tampil sebagai ruang kerja penuh, navigasi beranda disembunyikan
// tahap (tabs) ikut di bilah ini, di luar area gulir, supaya isi tenggelam di bawah garis tanpa latar penutup
const topBar=(name,tabs='')=>{$('lkTop').innerHTML=`
  <button class="lk-back" onclick="location.hash='#/'" aria-label="${t('Beranda')}" title="${t('Beranda')}">${icon('arrowLeft',18)}</button>
  <strong class="lk-top-tt">${esc(t(name))}</strong>
  ${tabs}
  <i class="lk-top-line"></i>`};

export function renderElkpd(){
 const root=$('lkpdRoot');if(!root)return;
 const d=ELKPD[S.mod],m=MODULES[S.mod];
 if(!d){
  topBar(m.name);
  root.innerHTML=`<div class="lk-hero"><div class="lk-chip">${t('E-LKPD Interaktif')}</div><h1>${esc(m.name)}</h1>
   <p>${t('E-LKPD untuk modul ini sedang disusun. Sementara itu, gunakan panduan LKPD singkat di dalam laboratorium.')}</p>
   <div class="lk-row"><button class="lk-btn pri" onclick="location.hash='#/lab'">${t('Buka Laboratorium')}</button></div></div>`;
  return;
 }
 const s=st();
 if(!open(s.stage,s,d))s.stage=STAGES.findIndex((_,i)=>!done(i,s,d));
 const i=s.stage;
 topBar(i?m.name:'E-LKPD',`<nav class="lk-tabs" aria-label="${t('Tahap')}">${STAGES.map((n,j)=>`<button class="lk-tab ${j===i?'on':''} ${done(j,s,d)?'ok':''}" data-go="${j}" aria-label="${t(n)}" ${j===i?'aria-current="step"':''} ${open(j,s,d)?'':'disabled'}>
  <span class="lk-dotx">${icon('check',14)}</span><span class="lk-tab-tx">${t(n)}</span></button>`).join('')}</nav>`);
 root.innerHTML=`
   <section class="lk-card">
    <header class="lk-head ${i?'':'cover'}">${i?`<span class="lk-eyebrow">${t(STAGE_TAG[i])}</span><h3>${t(TITLE[i])}</h3><p class="lk-lead">${t(LEAD[i])}</p>`
     :`<span class="lk-art" aria-hidden="true">${OPTICAL_ART[m.orb]}</span><h1>${esc(t(d.title))}</h1><p class="lk-lead">${esc(t(d.subtitle))}</p>`}</header>
    <div class="lk-body">${STAGE_VIEW[i](s,d)}</div>
    <div class="lk-nav">
     ${i?`<button class="lk-btn gho" data-act="prev">${icon('chevronLeft',16)} ${t('Kembali')}</button>`:''}
     ${i<7?`<button class="lk-btn pri" data-act="next">${t('Lanjut ke {s}',{s:t(STAGES[i+1])})} ${icon('chevronRight',16)}</button>`
      :`<button class="lk-btn gho lk-reset" data-act="reset">${icon('replay',15)} ${t('Mulai Ulang E-LKPD')}</button>`}
    </div>
    <div class="lk-msg" id="lkMsg"></div>
   </section>`;
 bind(root,s,d);
 const tabs=$('lkTop').querySelector('.lk-tabs'),on=tabs.querySelector('.on');
 if(tabs.scrollWidth>tabs.clientWidth)tabs.scrollLeft=on.offsetLeft-(tabs.clientWidth-on.offsetWidth)/2;
}

const area=(k,val,ph,dis,rows=3)=>`<textarea class="lk-in" data-k="${k}" rows="${rows}" ${dis?'disabled':''} placeholder="${esc(ph||t('Isi jawabanmu di sini…'))}">${esc(val)}</textarea>`;
const CER_PH='Klaim: …\nBukti (data no. …): …\nPenalaran: …';
const KEYS='ABCDE';
// radio pilihan ganda; checked = tandai benar/salah setelah diperiksa
function radios(key,opts,sel,ok,checked){
 return `<div class="lk-opts">${opts.map((o,j)=>{const mark=checked?(j===ok?'right':j===sel?'wrong':''):'';
  return `<label class="lk-opt ${sel===j?'sel':''} ${mark}"><input type="radio" name="${key}" data-k="${key}" value="${j}" ${sel===j?'checked':''} ${checked?'disabled':''}><span class="lk-key">${KEYS[j]}</span><span class="lk-opt-tx">${esc(t(o))}</span></label>`}).join('')}</div>`;
}
// kartu bagian bernomor otomatis (CSS counter); ind = label Facione
const sec=(title,body,ind,cls='')=>`<section class="lk-sec ${cls}"><header class="lk-sec-h"><h4>${title}</h4>${ind?inds(ind):''}</header>${body}</section>`;
// soal bernomor; no = 1, 'a', dst.
const qa=(no,q,body,ind)=>`<div class="lk-q"><span class="lk-qno">${no}</span><div class="lk-qb">${ind?inds(ind):''}<p class="lk-qt">${q.replace(/ …/g,'\u00a0…')}</p>${body}</div></div>`;
const mcq=(key,q,i,sel,checked)=>qa(i+1,esc(t(q.q)),radios(key+'.'+i,q.o,sel,q.ok,checked));
const field=(label,inner,hint)=>`<label class="lk-field"><span>${label}</span>${inner}${hint?`<small>${hint}</small>`:''}</label>`;

const STAGE_VIEW=[
 // 0 Identitas
 (s,d)=>`${sec(t('Identitas Peserta Didik'),`<div class="lk-grid4">${[['nama','Nama Peserta Didik'],['kelas','Kelas'],['kelompok','Kelompok'],['sekolah','Asal Sekolah']].map(([k,l])=>
   field(t(l),`<input class="lk-in" data-k="id.${k}" value="${esc(s.id[k])}" placeholder="${esc(t(l))}">`)).join('')}</div>`)}
  ${sec(t('Capaian Pembelajaran'),`<p class="lk-p">${esc(t(CP))}</p>`)}
  <div class="lk-grid2">
   ${sec(t('Informasi Pembelajaran'),`<dl class="lk-dl">${d.info.map(([a,b])=>`<div><dt>${esc(t(a))}</dt><dd>${esc(t(b))}</dd></div>`).join('')}</dl>`)}
   ${sec(t('Tujuan Pembelajaran'),`<p class="lk-p">${t('Setelah mengikuti kegiatan ini, kamu diharapkan dapat:')}</p><ul class="lk-goals">${d.goals.map(g=>`<li>${icon('target',14)}<span>${esc(t(g))}</span></li>`).join('')}</ul>`)}
  </div>
  ${sec(t('Petunjuk Penggunaan'),`<ol class="lk-howto">${['Lengkapi identitas diri terlebih dahulu agar seluruh aktivitas tercatat di laporan.',
   'Amati fenomena yang disajikan dan jawab pertanyaan sebelum melakukan eksperimen.',
   'Rumuskan masalah dan hipotesis berdasarkan pengamatan dan pengetahuan awalmu.',
   'Pada setiap kegiatan, tulis prediksi atau rencanamu dulu, lalu kumpulkan data di laboratorium dan simpulkan hasilnya.',
   'Gunakan data sebagai bukti setiap kali kamu menjawab, menilai klaim, atau menyimpulkan.',
   'Kerjakan evaluasi, lalu unduh PDF E-LKPD dan kumpulkan kepada gurumu.'].map((x,j)=>`<li><b>${j+1}</b><span>${t(x)}</span></li>`).join('')}</ol>`)}`,
 // 1 Orientasi
 (s,d)=>{const o=d.orient,so=o.sort;
  const sel=(k,list)=>`<select class="lk-in" data-k="sort.${k}"><option value="">${t('Pilih…')}</option>${list.map(v=>`<option value="${esc(v)}" ${s.sort[k]===v?'selected':''}>${esc(t(v))}</option>`).join('')}</select>`;
  return `${sec(esc(t(o.title)),`<div class="lk-story">${o.text.map(p=>`<p>${esc(t(p))}</p>`).join('')}</div>
   ${o.videos.map(u=>{const id=(u.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)||[])[1];
    return id?`<div class="lk-video"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video" allowfullscreen loading="lazy"></iframe></div>`:''}).join('')}
   ${o.pics?`<ul class="lk-pics">${o.pics.map(([k,a,b])=>`<li><img src="${new URL(`./assets/orientasi/${k}.webp`,import.meta.url).href}" alt="${esc(t(a))}" width="960" height="600" decoding="async"><b>${esc(t(a))}</b><p>${esc(t(b))}</p></li>`).join('')}</ul>`:''}`)}
  ${sec(t('Tulis Pengamatan dan Dugaanmu'),`<div class="lk-callout">${icon('help',18)}<div><b>${esc(t(o.question))}</b><span>${esc(t(o.prompt))}</span></div></div>
   ${area('obs',s.obs)}${fbBox(s,'obs')}`)}
  ${sec(esc(t(so.q)),`<div class="lk-sort"><div class="lk-sort-h"><span>${t('Fenomena')}</span><span>${t(so.heads[0])}</span><span>${t(so.heads[1])}</span></div>
   ${so.items.map((it,k)=>`<div class="lk-sort-r"><b>${esc(t(it))}</b>${sel('m'+k,so.mirrors)}${sel('t'+k,so.traits)}</div>`).join('')}</div>`,so.ind)}
  ${sec(esc(t(o.meaning.q)),area('meaning',s.meaning)+fbBox(s,'meaning'),o.meaning.ind)}
  ${sec(t('Diagnostik Konsepsi Awal'),`<div class="lk-note">${icon('compass',15)}<span>${t('Jawablah sesuai dengan pengetahuanmu saat ini. Bagian ini tidak dinilai.')}</span></div>
   ${d.diag.map((q,i)=>mcq('diag',q,i,s.diag[i],false)).join('')}`)}`},
 // 2 Hipotesis
 (s,d)=>{const dis=s.locked?'disabled':'';
  const sel=(k,list)=>`<select class="lk-in" data-k="${k}" ${dis}><option value="">${t('Pilih…')}</option>${list.map(v=>`<option value="${esc(v)}" ${s[k]===v?'selected':''}>${esc(t(v))}</option>`).join('')}</select>`;
  return `${sec(t('Rumusan Masalah & Hipotesis'),`<div class="lk-grid2">
    ${field(t('Rumusan masalah'),`<textarea class="lk-in" data-k="prob" rows="4" ${dis} placeholder="${esc(t(d.hyp.problemHint))}">${esc(s.prob)}</textarea>${fbBox(s,'prob',s.locked)}`)}
    ${field(t('Hipotesis'),`<textarea class="lk-in" data-k="hypo" rows="4" ${dis} placeholder="${esc(t(d.hyp.hypoHint))}">${esc(s.hypo)}</textarea>${fbBox(s,'hypo',s.locked)}`)}</div>`,d.hyp.ind)}
  ${sec(t('Variabel Penyelidikan'),`<div class="lk-grid3 lk-vars">
    ${field(t('Variabel bebas'),sel('vb',d.hyp.indep),t('Yang sengaja kamu ubah'))}
    ${field(t('Variabel terikat'),sel('vt',d.hyp.dep),t('Yang kamu ukur'))}
    ${field(t('Variabel kontrol'),sel('vk',d.hyp.indep),t('Yang dibuat tetap'))}</div>`)}
  <div class="lk-lockbar ${s.locked?'ok':''}">${icon(s.locked?'check':'lock',18)}<span>${s.locked?t('Rancangan terkunci. Laboratorium terbuka untuk tahap Eksperimen.'):t('Laboratorium terbuka setelah rancangan penyelidikan dikunci.')}</span>
   ${s.locked?(done(3,s,d)?'':`<button class="lk-btn gho sm" data-act="unlock">${t('Perbaiki Rancangan')}</button>`):`<button class="lk-btn pri sm" data-act="lock">${t('Kunci Rancangan')}</button>`}</div>`},
 // 3 Eksperimen
 (s,d)=>d.acts.map(a=>{const R=actRows(s,a),ok=actDone(s,a),preOk=filled(s.pre[a.id]),n=planDone(s,a),N=a.plan.length,postOk=filled(s.post[a.id]);
   const [kick,q]=t(a.title).split(': ');
   const status=ok?`<span class="lk-status ok">${icon('check',13)} ${t('Selesai')}</span>`:n||preOk?`<span class="lk-status run">${t('Sedang dikerjakan')}</span>`:`<span class="lk-status">${t('Belum mulai')}</span>`;
   return `<article class="lk-act ${ok?'ok':''}">
    <header class="lk-act-h"><span class="lk-act-id">${a.id}</span><div class="lk-act-tt"><small>${esc(kick)}</small><h4>${esc(q||kick)}</h4></div>${status}</header>
    ${inds(a.ind)}
    <ol class="lk-tl">
     <li class="${preOk?'done':''}"><span class="lk-tl-n">${preOk?icon('check',13):1}</span><div class="lk-tl-b"><b>${esc(t(a.preLabel))}</b><p>${esc(t(a.pre))}</p>${area('pre.'+a.id,s.pre[a.id]||'')}${fbBox(s,'pre.'+a.id)}</div></li>
     <li class="${n>=N?'done':''}"><span class="lk-tl-n">${n>=N?icon('check',13):2}</span><div class="lk-tl-b"><b>${t('Kumpulkan data')}</b><p>${esc(t(a.steps))}</p>
      <ul class="lk-plan">${a.plan.map((p,j)=>`<li class="${j<n?'ok':j===n?'cur':''}"><span class="lk-ck">${j<n?icon('check',11):j+1}</span><span>${esc(t(p.txt))}</span>${j===n&&preOk?`<em>${t('Berikutnya')}</em>`:''}</li>`).join('')}</ul>
      <div class="lk-labbar"><div class="lk-mini"><span>${t('{n} dari {N} langkah',{n,N})}</span><div class="lk-bar"><i style="width:${n/N*100}%"></i></div></div>
       <button class="lk-btn ${preOk?'pri':'gho'}" data-act-lab="${a.id}">${icon(preOk?'flask':'lock',15)} ${t('Buka di Laboratorium')}</button></div>
      ${dataTable(a,R)}
      ${a.fit?fitBox(s,d):''}</div></li>
     <li class="${postOk?'done':''}"><span class="lk-tl-n">${postOk?icon('check',13):3}</span><div class="lk-tl-b"><b>${t('Kesimpulan')}</b><p>${esc(t(a.post))}</p>${area('post.'+a.id,s.post[a.id]||'',t(CER_PH),false,4)}${fbBox(s,'post.'+a.id)}</div></li>
    </ol></article>`}).join(''),
 // 4 Uji Hipotesis
 (s,d)=>{const c=d.claim;
  return `${sec(t('Misi Laboratorium'),`<p class="lk-p">${t('Selesaikan setiap misi di laboratorium dan catat datanya, lalu tekan Yuk, kita uji! Misi dinilai berdasarkan data yang sudah kamu catat.')}</p>
   <div class="lk-mis-grid">${d.missions.map((x,i)=>{const r=s.results[i];
    return `<div class="lk-mis ${r===true?'ok':r===false?'bad':''}"><div class="lk-mis-top"><span class="lk-mis-no">${i+1}</span>${r===true?`<span class="lk-status ok">${icon('check',13)} ${t('Tercapai')}</span>`:r===false?`<span class="lk-status bad">${t('Belum tercapai')}</span>`:''}</div>
     <h5>${esc(t(x.title))}</h5><code>${esc(t(x.goal))}</code><p>${esc(t(x.text))}</p>
     <button class="lk-btn gho sm" data-mis="${i}">${icon('flask',14)} ${t('Buka di Laboratorium')}</button></div>`}).join('')}</div>
   <div class="lk-center"><button class="lk-btn pri" data-act="test">${icon('target',16)} ${t('Yuk, kita uji!')}</button></div>`)}
  ${sec(t('Mengapa rancanganmu berhasil atau belum berhasil? Jelaskan alasan ilmiahnya.'),area('reason',s.reason)+fbBox(s,'reason'))}
  ${sec(t('Menilai Klaim Teman'),`<figure class="lk-claim"><span class="lk-ava">${esc(c.who[0])}</span><div><figcaption>${esc(c.who)}</figcaption><blockquote>${esc(t(c.text))}</blockquote></div></figure>
   ${c.take?`<p class="lk-p">${esc(t(c.take))}</p><button class="lk-btn gho sm" data-clm>${icon('flask',14)} ${t('Buka di Laboratorium')}</button>`:''}
   ${qa('a',esc(t(c.part.q)),radios('claimPart',c.part.o,s.claimPart,c.part.ok,false))}
   ${qa('b',esc(t(c.stanceQ)),radios('stance',c.stance,s.stance,c.ok,false))}
   ${qa('c',esc(t(c.evidence)),area('evidence',s.evidence)+fbBox(s,'evidence'))}`,c.ind)}`},
 // 5 Kesimpulan & refleksi
 (s,d)=>`${sec(t('Kesimpulan Pembelajaran'),`<div class="lk-cer">${[['Klaim','Pernyataan jawabanmu.'],['Bukti','Data pendukung (sebutkan nomor data).'],['Penalaran','Konsep fisika yang menghubungkan bukti dengan klaim.']].map(([a,b])=>`<div><b>${t(a)}</b><span>${t(b)}</span></div>`).join('')}</div>
   ${d.concl.map((q,i)=>qa(i+1,esc(t(q.q)),area('concl.'+i,s.concl[i]||'',t(CER_PH),false,4)+fbBox(s,'concl.'+i),q.ind)).join('')}`)}
  ${sec(t('Refleksi Diri'),`<div class="lk-tbl"><table><tr><th>${t('Soal')}</th><th>${t('Jawaban awalmu')}</th><th>${t('Kunci')}</th></tr>
   ${d.diag.map((q,i)=>{const ok=s.diag[i]===q.ok;return `<tr><td>${i+1}</td><td><span class="lk-pill ${ok?'ok':'bad'}">${ok?'✓':'✗'}</span> ${esc(t(q.o[s.diag[i]]??'-'))}</td><td>${esc(t(q.o[q.ok]))}</td></tr>`}).join('')}</table></div>
   ${qa(1,esc(t(d.reflect.diagQ)),area('reflDiag',s.reflDiag)+fbBox(s,'reflDiag'))}
   ${qa(2,esc(t(d.reflect.hypQ)),`<div class="lk-quote"><small>${t('Hipotesis awalmu')}</small>${esc(s.hypo)}</div>${area('hypRev',s.hypRev)}${fbBox(s,'hypRev')}`)}`,d.reflect.ind)}`,
 // 6 Evaluasi dua tingkat
 (s,d)=>`${s.checked?scoreBox(s,d):''}
  ${d.eval.map((q,i)=>`<div class="lk-sec lk-eval">${qa(i+1,esc(t(q.q)),`<div class="lk-tier">${t('Tingkat 1 · Jawaban')}</div>${radios('eva.'+i,q.o,s.eva[i],q.ok,s.checked)}
   <div class="lk-tier">${t('Tingkat 2 · Alasan')}</div>${radios('evr.'+i,q.r,s.evr[i],q.rok,s.checked)}`,[q.ind])}</div>`).join('')}
  ${s.checked?'':`<div class="lk-center"><button class="lk-btn pri" data-act="check">${icon('check',16)} ${t('Periksa Evaluasi')}</button></div>`}`,
 // 7 Pengumpulan
 (s,d)=>{
  const dl=R=>`<dl class="lk-dl">${R.map(([a,b])=>`<div><dt>${t(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
  const file=(ic,name,desc,btn,ok='')=>`<li><span class="lk-file-ic">${icon(ic,20)}</span><div><b>${t(name)}</b><p>${t(desc)}</p>${ok}</div>${btn}</li>`;
  return `<div class="lk-grid2">
   ${sec(t('Identitas di Laporan'),dl(idRows(s)))}
   ${sec(t('Hasil Kerjamu'),dl(stats(s,d)))}
  </div>
  ${sec(t('File untuk Gurumu'),`<ul class="lk-files">
   ${file('download','Laporan E-LKPD (PDF)','Berisi semua jawaban, data, dan nilaimu. Di jendela cetak, pilih "Simpan sebagai PDF".',
    `<button class="lk-btn pri" data-act="pdf">${icon('download',16)} ${t('Cetak / Unduh PDF')}</button>`,s.printed?`<span class="lk-ok">✓ ${t('PDF E-LKPD sudah dibuat.')}</span>`:'')}
   ${file('table','Data Skor (CSV)','Berisi skor tiap jawaban untuk dibuka di Excel. Unduh hanya jika gurumu memintanya.',
    `<button class="lk-btn gho" data-act="csv">${icon('download',16)} ${t('Unduh Data Skor (CSV)')}</button>`)}</ul>`)}`}
];

/* ---------- nilai misterius: siswa memasukkan hasil analisisnya (d.mystery) ---------- */
const fitVal=(d,v)=>fmt(v,2)+(d.mystery.unit?' '+d.mystery.unit:'');
function fitFeedback(s,d){
 const last=s.fTries[s.fTries.length-1];if(!last)return'';
 const my=d.mystery,pct=Math.round(my.tol*100),wrong=s.fTries.filter(x=>!x.ok).length,reveal=last.ok||wrong>=3;
 return `<p class="lk-fb ${last.ok?'ok':'bad'}">${last.ok?'✓ '+t('Tepat! Selisihnya tidak lebih dari {p}%.',{p:pct}):'✗ '+t('Belum tepat (selisih lebih dari {p}%). Periksa kembali data atau grafikmu, lalu coba lagi.',{p:pct})}</p>
  ${reveal?`<p class="lk-p">${t(my.reveal,{v:fitVal(d,fTrue(s,d)),r:fmt(s.mysR,2),a:s.fTries.map(x=>fitVal(d,x.v)).join(', ')})}</p>`:''}`;
}
const fitBox=(s,d)=>`<div class="lk-fit"><b>${icon('target',15)} ${t(d.mystery.label)}</b>
  <div class="lk-fit-row"><div class="lk-unit"><input class="lk-in" id="lkFitIn" type="number" step="0.01" min="0" inputmode="decimal" placeholder="${d.mystery.sym}">${d.mystery.unit?`<span>${d.mystery.unit}</span>`:''}</div><button class="lk-btn pri sm" data-act="fit">${t('Periksa {s}',{s:d.mystery.sym})}</button></div>
  ${fitFeedback(s,d)}</div>`;

function scoreBox(s,d){
 const E=Object.entries(s.byInd),right=E.filter(([,v])=>v).length;
 return `<div class="lk-score"><div class="lk-ring" style="--p:${s.score}"><b>${s.score}</b><small>${t('Nilai')}</small></div>
  <div class="lk-score-b"><h4>${t('{n} dari {N} soal benar',{n:right,N:E.length})}</h4>
   <ul class="lk-bi">${E.map(([c,v])=>`<li><span class="lk-pill ${v?'ok':'bad'}">${v?'✓':'✗'}</span><b>${c}</b><span>${t(FAC[c[0]])} · ${t(FAC[c])}</span></li>`).join('')}</ul></div></div>`;
}

/* ---------- tabel data per kegiatan (No = nomor data di tabel lab) ---------- */
const CURVED=[['R','R (m)',r=>r.R!=null?fmt(r.R,1):'-'],['s','s (m)',r=>fmt(r.s,2)],['sp','s′ (m)',r=>fmt(r.sp,2)],['M','M',r=>fmt(r.M,3)],['sifat','Sifat',r=>r.sifat]];
const LENS=[['f','f (m)',r=>r.f!=null?fmt(r.f,1):'-'],['s','s (m)',r=>fmt(r.s,2)],['sp','s′ (m)',r=>fmt(r.sp,2)],['M','M',r=>fmt(r.M,3)],['sifat','Sifat',r=>r.sifat]];
const TCOLS={DATAR:[['s','s (m)',r=>fmt(r.s,1)],['h','h (m)',r=>fmt(r.h,1)],['D','D (cm)',r=>r.D],['utuh','Terlihat utuh',r=>r.utuh?t('Ya'):t('Tidak')]],
 CEKUNG:CURVED,CEMBUNG:CURVED,LENSA_CEMBUNG:LENS,LENSA_CEKUNG:LENS,
 LUP:[['f','f (cm)',r=>fmt(r.f,1)],['s','s (cm)',r=>fmt(r.s,2)],['x','Letak bayangan (cm)',r=>r.x==null?'∞':fmt(r.x,1)],['M','M',r=>fmt(r.M,2)+'×'],['mata','Keadaan mata',r=>r.mata]],
 MIKROSKOP:[['fob','fob (cm)',r=>r.fob==null?'?':fmt(r.fob,1)],['sob','sob (cm)',r=>fmt(r.sob,1)],['spob','s′ob (cm)',r=>fmt(r.spob,2)],['Mob','Mob',r=>fmt(r.Mob,2)+'×'],['fok','fok (cm)',r=>fmt(r.fok,1)],['d','d (cm)',r=>fmt(r.d,2)],['M','M',r=>fmt(r.M,1)+'×']],
 OBSCURA:[['h','h (cm)',r=>fmt(r.h,0)],['s','s (cm)',r=>fmt(r.s,0)],['sp','s′ (cm)',r=>fmt(r.sp,0)],['hp','h′ (cm)',r=>fmt(r.hp,2)],['ket','Ketajaman',r=>r.ket]],
 TEROPONG:[['jenis','Jenis',r=>r.jenis],['fob','fob (cm)',r=>fmt(r.fob,0)],['fok','fok (cm)',r=>fmt(r.fok,1)],['d','d (cm)',r=>fmt(r.d,1)],['M','M',r=>fmt(r.M,1)+'×'],['bay','Bayangan',r=>r.bay]],
 SPEKTROMETER_KISI:[['N','N (grs/mm)',r=>r.N],['m','Orde m',r=>r.m],['L','L (m)',r=>r.L==null?'-':fmt(r.L,1)],['thV','θ ungu',r=>r.thV],['thR','θ merah',r=>r.thR],['dy','Δy',r=>r.dy]],
 KISI_DIFRAKSI:[['N','N (grs/mm)',r=>r.N],['d_um','d (μm)',r=>r.d_um],['lam','λ (nm)',r=>r.lam??'?'],['L','L (m)',r=>r.L==null?'-':fmt(r.L,1)],['th1','θ₁',r=>r.th1],['y1','y₁',r=>r.y1],['mMax','Orde maks',r=>r.mMax??'-']],
 CELAH_TUNGGAL:[['a','a (mm)',r=>fmt(r.a,2)],['lam','λ (nm)',r=>r.lam],['L','L (m)',r=>fmt(r.L,1)],['y1','y₁ (mm)',r=>r.y1],['lebar','Lebar terang pusat (mm)',r=>r.lebar]],
 LAPISAN_TIPIS:[['nf','n lapisan',r=>r.nf],['ns','Di atas',r=>r.ns>1?t('kaca'):t('udara')],['d','Tebal (nm)',r=>r.d],['lam','λ (nm)',r=>r.lam],['i','θ₁',r=>r.i==null?'-':r.i+'°'],['opd','2nd cos r (nm)',r=>r.opd],['I','Pantulan',r=>r.I==null?'-':fmt(r.I,0)+'%'],['status','Status',r=>r.status]],
 CINCIN_NEWTON:[['R','R (m)',r=>r.R],['lam','λ (nm)',r=>r.lam],['n','n celah',r=>r.nMed??'?'],['r1','r₁ (mm)',r=>r.r1],['r2','r₂ (mm)',r=>r.r2]],
 CELAH_GANDA:[['d','d (mm)',r=>fmt(r.d,2)],['lam','λ (nm)',r=>r.lam],['L','L (m)',r=>fmt(r.L,1)],['dy','Δy (mm)',r=>r.dy]],
 SNELLIUS:[['n1','n₁',r=>fmt(r.n1,2)],['n2','n₂',r=>r.n2==null?'?':fmt(r.n2,2)],['th1','θ₁ (°)',r=>r.th1],['th2','θ₂',r=>tirTeks(r.th2)],['ket','Keterangan',r=>r.ket]]};
function tableRows(a,R){
 let head,body;
 // kolom parameter misterius tidak ditampilkan (nilainya memang tidak tersimpan)
 const cols=(TCOLS[a.exp]||[]).filter(c=>!(a.flag==='mystery'&&c[0]===ELKPD[S.mod].mystery?.k));
 head=['No',...cols.map(c=>c[1])];body=R.map(r=>[r.n,...cols.map(c=>c[2](r))]);
 return {head,body};
}
function dataTable(a,R){
 if(!R.length)return'';
 const {head,body}=tableRows(a,R);
 return `<div class="lk-tbl"><table><tr>${head.map(h=>`<th>${t(h)}</th>`).join('')}</tr>${body.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
}

/* ---------- interaksi ---------- */
/* ---------- umpan balik AI per isian terbuka (rubrik di elkpd_data.js) ---------- */
// isian per tahap yang diperiksa otomatis saat siswa menekan Lanjut (tahap Hipotesis: saat Kunci Rancangan)
const stageFb=(d,i)=>({1:['obs','meaning'],2:['prob','hypo'],3:d.acts.flatMap(a=>['pre.'+a.id,'post.'+a.id]),
 4:['reason','evidence'],5:[...d.concl.map((_,j)=>'concl.'+j),'reflDiag','hypRev']})[i];
// skor rubrik untuk data penelitian: awal = penilaian pertama, akhir = penilaian jawaban yang dikumpulkan
const SKOR={'Mahir':3,'Berkembang':2,'Perlu bimbingan':1};
const allFb=d=>[1,2,3,4,5].flatMap(i=>stageFb(d,i).map(k=>[k,i]));
const scored=(s,k)=>fbList(s,k).filter(x=>SKOR[x.lvl]);
function itemLabel(d,k){
 const [p,x]=k.split('.'),a=d.acts.find(y=>y.id===x);
 return {obs:'Pengamatan dan prediksi',meaning:'Makna konsep',prob:'Rumusan masalah',hypo:'Hipotesis',
  pre:a&&t('{l} Kegiatan {k}',{l:t(a.preLabel),k:x}),post:t('Kesimpulan Kegiatan {k}',{k:x}),reason:'Alasan ilmiah',
  evidence:'Bukti menilai klaim teman',concl:t('Kesimpulan nomor {n}',{n:+x+1}),reflDiag:'Refleksi konsepsi awal',hypRev:'Revisi hipotesis'}[p];
}
const getPath=(s,k)=>{const p=k.split('.');return String((p.length===1?s[k]:s[p[0]][p[1]])??'')};
const fbList=(s,k)=>s.fb[k]||[];
const fbLeft=(s,k)=>FB_MAX-fbList(s,k).filter(x=>!x.auto&&!x.local).length;
const rowsText=(a,R)=>{if(!R.length)return'(belum ada data)';const {head,body}=tableRows(a,R);return [head,...body].map(r=>r.join(' | ')).join('\n')};
function itemQ(d,k){
 const [p,x]=k.split('.'),a=d.acts.find(y=>y.id===x);
 return {obs:d.orient.question+' '+d.orient.prompt,meaning:d.orient.meaning.q,prob:'Tuliskan rumusan masalah penyelidikan.',
  hypo:'Tuliskan hipotesis penyelidikan.',pre:a?.pre,post:a?.post,reason:'Jelaskan alasan ilmiah mengapa rancanganmu berhasil atau belum berhasil.',
  evidence:`Klaim ${d.claim.who}: ${d.claim.text} ${d.claim.evidence}`,concl:d.concl[+x]?.q,reflDiag:d.reflect.diagQ,hypRev:d.reflect.hypQ}[p];
}
// data siswa yang relevan untuk tiap isian (teks), dipilih oleh rubric[k].ctx: huruf = data kegiatan itu,
// fit = jawaban nilai misterius, vars, hypo, diag, missions, stance, plan:X = rencana kegiatan X, exp:NAMA = semua data percobaan.
// Nilai misterius yang benar tidak pernah dikirim.
function fbData(s,d,k){
 const out=[],l=s.fTries[s.fTries.length-1],my=d.mystery;
 for(const tk of (d.rubric[k].ctx||'').split(' ').filter(Boolean)){
  const [w,arg]=tk.split(':'),a=d.acts.find(x=>x.id===w);
  if(a)out.push(`Data Kegiatan ${a.id} (${EXPS[a.exp].name}${a.flag?', mode '+a.flag:''}):\n`+rowsText(a,actRows(s,a)));
  else if(w==='fit')out.push(l?`Nilai ${my.sym} terakhir yang dimasukkan siswa: ${fitVal(d,l.v)}, dinyatakan aplikasi ${l.ok?`TEPAT (selisih ≤ ${my.tol*100}%)`:`BELUM TEPAT (selisih > ${my.tol*100}%)`}.`:`Siswa belum memasukkan nilai ${my.sym}.`);
  else if(w==='vars')out.push(`Variabel bebas: ${s.vb||'-'}; terikat: ${s.vt||'-'}; kontrol: ${s.vk||'-'}`);
  else if(w==='hypo')out.push('Hipotesis awal siswa: '+(s.hypo||'-'));
  else if(w==='plan')out.push(`Rencana awal siswa (Kegiatan ${arg}): `+(s.pre[arg]||'-'));
  else if(w==='exp')out.push(`Semua data ${EXPS[arg].name}:\n`+rowsText({exp:arg},rowsSince(s,arg)));
  else if(w==='stance')out.push(`Sikap siswa terhadap klaim: ${s.stance==null?'-':d.claim.stance[s.stance]}`);
  else if(w==='missions')out.push(d.missions.map((x,i)=>`Misi ${x.title} (target ${x.goal}): ${s.tested?(s.results[i]?'tercapai':'belum tercapai'):'belum diuji'}`).join('\n'));
  else if(w==='diag')out.push(d.diag.map((q,i)=>`Soal ${i+1}: ${q.q}\nJawaban siswa: ${q.o[s.diag[i]]??'-'}\nKunci: ${q.o[q.ok]}`).join('\n'));
 }
 return out.join('\n');
}
// nomor data yang benar-benar ada (untuk pemeriksa cadangan)
const validNs=(s,d)=>[...new Set(Object.keys(S.rows).flatMap(e=>(S.rows[e]||[]).map(r=>r.n)))];
// catatan umpan balik; entri lama (sebelum 2026-12-18) menyimpan baik + daftar perbaikan
const fbText=x=>x.note??[x.baik,...(x.fix||[])].filter(Boolean).join(' ');
const prevText=(s,k)=>{const l=fbList(s,k).filter(x=>!x.local).at(-1);return l?[fbText(l),l.ask].filter(Boolean).join(' ').slice(0,1500):''};

async function review(s,d,keys,auto){
 const items=keys.map(k=>({id:k,q:itemQ(d,k),rubric:rubricText(d.rubric[k]),answer:getPath(s,k).slice(0,3000),
  data:fbData(s,d,k).slice(0,3000),prev:prevText(s,k)}));
 let res=null;
 try{res=await askFeedback(items)}catch{/* AI tidak tersedia → pemeriksa cadangan */}
 const at=Date.now();
 items.forEach(it=>{
  const h=res?.hasil?.find(x=>x.id===it.id);
  (s.fb[it.id]||(s.fb[it.id]=[])).push(h?{at,ans:it.answer,auto,lvl:h.tingkat,crit:h.kriteria,note:h.catatan??[h.baik,...(h.perbaiki||[])].filter(Boolean).join(' '),ask:h.pertanyaan,model:res.model}
   :{at,ans:it.answer,auto,local:true,...localCheck(d.rubric[it.id],it.answer,validNs(s,d))});
 });
 s.printed=false;save();
}
const busy=(b,txt)=>{if(b){b.disabled=true;b.innerHTML=`<span class="lk-spin"></span> ${txt}`}};
async function askOne(s,d,k,btn){
 const ans=getPath(s,k),last=fbList(s,k).at(-1);
 if(words(ans)<FB_MIN){msg(t('Tulis jawaban minimal {n} kata sebelum meminta analisis jawaban.',{n:FB_MIN}));return}
 if(last&&!last.local&&last.ans===ans){msg(t('Perbaiki dulu jawabanmu sebelum meminta analisis lagi.'));return}
 busy(btn,t('Menganalisis jawabanmu…'));
 await review(s,d,[k],false);renderElkpd();
}
// pemeriksaan otomatis sekali per tahap; hanya saran: tekan sekali lagi untuk lanjut
async function gate(s,d,btn){
 const i=s.stage;if(s.fbStage[i]||!stageFb(d,i))return true;
 s.fbStage[i]=true;save();
 const keys=stageFb(d,i).filter(k=>{const a=getPath(s,k),l=fbList(s,k).filter(x=>!x.local).at(-1);return a.trim()&&!(l&&l.ans===a)});
 if(!keys.length)return true;
 busy(btn,t('Memeriksa jawaban di tahap ini…'));
 await review(s,d,keys,true);renderElkpd();
 document.querySelector(`[data-fb="${keys[0]}"]`)?.scrollIntoView({behavior:'smooth',block:'center'});
 msg(t('Umpan balik muncul di bawah jawabanmu. Perbaiki bila perlu, lalu tekan tombol itu sekali lagi.'));
 return false;
}
// sebelum PDF/CSV: setiap jawaban yang belum dinilai (atau berubah sejak dinilai) dinilai sekali lagi, 6 isian per permintaan
async function finalize(s,d,btn){
 const keys=allFb(d).map(([k])=>k).filter(k=>{const a=getPath(s,k),l=scored(s,k).at(-1);return a.trim()&&!(l&&l.ans===a)});
 if(!keys.length)return;
 busy(btn,t('Menilai jawabanmu…'));
 for(let i=0;i<keys.length;i+=6)await review(s,d,keys.slice(i,i+6),true);
}
const LV={'Mahir':'ok','Berkembang':'mid','Perlu bimbingan':'bad'};
const fbCard=x=>`<div class="lk-fbk ${x.local?'loc':LV[x.lvl]||''}">
  <div class="lk-fbk-h"><span class="lk-fbk-ic">${icon(x.local?'help':{ok:'check',mid:'target',bad:'compass'}[LV[x.lvl]],18)}</span>
   <b>${x.local?t('Belum dinilai'):t(x.lvl)}</b>
   ${x.local?'':`<span class="lk-fbk-r" style="--n:${SKOR[x.lvl]}" role="img" aria-label="${t('skor {n}/3',{n:SKOR[x.lvl]})}">${SKOR[x.lvl]}/3</span>`}</div>
  <p>${esc(x.local&&x.fix.length?t('Penilaian belum bisa dilakukan sekarang. Sementara itu, periksa hal berikut:')+' '+x.fix.join(' '):fbText(x))}</p>
  ${x.ask?`<div class="lk-fbk-q">${icon('help',16)}<div><small>${t('Coba pikirkan')}</small><p>${esc(x.ask)}</p></div></div>`:''}</div>`;
function fbBox(s,k,dis){
 const last=fbList(s,k).at(-1),left=fbLeft(s,k);
 return `<div class="lk-ai" data-fb="${k}">${last?fbCard(last):''}
  ${dis?'':`<button class="lk-btn gho sm lk-ai-btn" data-fbk="${k}" ${left>0?'':'disabled'}>${icon('target',14)} ${left>0?t('Analisis jawaban ({n} tersisa)',{n:left}):t('Jatah analisis jawaban sudah habis')}</button>`}</div>`;
}

function setPath(s,k,v){const p=k.split('.');if(p.length===1)s[k]=v;else s[p[0]][/^\d+$/.test(p[1])?+p[1]:p[1]]=v}
// pesan juga muncul sebagai toast: kotak #lkMsg ada di bawah kartu dan sering di luar layar
function msg(txt){const m=$('lkMsg');if(m){m.textContent=txt;m.classList.toggle('show',!!txt)}if(txt)toast(txt)}

function bind(root,s,d){
 root.querySelectorAll('[data-k]').forEach(el=>{
  const ev=el.type==='radio'||el.tagName==='SELECT'?'change':'input';
  el.addEventListener(ev,()=>{
   const v=el.type==='radio'?+el.value:el.value;
   setPath(s,el.dataset.k,v);s.printed=false;save();
   if(el.type==='radio')root.querySelectorAll(`input[name="${el.name}"]`).forEach(o=>o.closest('.lk-opt').classList.toggle('sel',o===el));
   refreshTabs(root,s,d);
  });
 });
 document.querySelectorAll('.lk-tab').forEach(b=>b.onclick=()=>go(+b.dataset.go));
 root.querySelectorAll('[data-act-lab]').forEach(b=>b.onclick=()=>{
  const a=d.acts.find(x=>x.id===b.dataset.actLab);
  if(!filled(s.pre[a.id])){msg(t('Tuliskan dulu {p} sebelum membuka laboratorium.',{p:t(a.preLabel).toLowerCase()}));return}
  toLab(a.exp,a.flag)});
 root.querySelectorAll('[data-mis]').forEach(b=>b.onclick=()=>{const x=d.missions[+b.dataset.mis];toLab(x.exp,x.flag)});
 root.querySelectorAll('[data-clm]').forEach(b=>b.onclick=()=>toLab(d.claim.exp));
 root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>ACT[b.dataset.act](s,d,b));
 root.querySelectorAll('[data-fbk]').forEach(b=>b.onclick=()=>askOne(s,d,b.dataset.fbk,b));
}
// perbarui tab tanpa render ulang (agar fokus ketikan tidak hilang)
function refreshTabs(root,s,d){
 document.querySelectorAll('.lk-tab').forEach((b,i)=>{b.disabled=!open(i,s,d);b.classList.toggle('ok',done(i,s,d))});
}
function go(i){
 const d=ELKPD[S.mod],s=st();
 if(i<0||i>7)return;
 if(!open(i,s,d)){msg(t('Selesaikan tahap ini terlebih dahulu.'));return}
 s.stage=i;save();sfx.click();renderElkpd();
 $('home').scrollTop=0;document.querySelector('.pg-lkpd')?.scrollTo({top:0});
}
const ACT={
 prev:s=>go(s.stage-1),
 next:async(s,d,b)=>{if(!done(s.stage,s,d)){msg(t(HINT[s.stage]));return}if(await gate(s,d,b))go(s.stage+1)},
 lock:async(s,d,b)=>{
  if(!filled(s.prob)||!filled(s.hypo)||!s.vb||!s.vt||!s.vk){msg(t('Lengkapi rumusan masalah, hipotesis, dan ketiga variabel.'));return}
  if(s.vb===s.vk){msg(t('Variabel bebas dan variabel kontrol tidak boleh sama.'));return}
  if(!await gate(s,d,b))return;
  [...d.acts,...d.missions].forEach(k=>{if(s.base[k.exp]==null)s.base[k.exp]=lastN(k.exp)});
  s.locked=true;save();sfx.click();renderElkpd();
 },
 unlock:s=>{s.locked=false;save();renderElkpd()},
 fit:(s,d)=>{
  const a=d.acts.find(x=>x.fit);
  if(!planOk(s,a)){msg(t('Selesaikan dulu semua langkah pengambilan data Kegiatan {k}.',{k:a.id}));return}
  const v=parseFloat(String($('lkFitIn').value).replace(',','.'));
  if(!(v>0)){msg(t('Masukkan nilai {s} hasil analisismu, misalnya {e}.',{s:d.mystery.sym,e:d.mystery.eg}));return}
  const T=fTrue(s,d);s.fTries.push({v,ok:Math.abs(v-T)/T<=d.mystery.tol});s.printed=false;save();renderElkpd();
 },
 test:(s,d)=>{
  s.results=d.missions.map(x=>rowsSince(s,x.exp).some(x.test));s.tested=true;save();renderElkpd();
  const n=s.results.filter(Boolean).length;
  msg(t('{n} dari {N} misi tercapai.',{n,N:d.missions.length}));
 },
 check:(s,d)=>{
  if(d.eval.some((_,i)=>s.eva[i]==null||s.evr[i]==null)){msg(t('Jawab semua soal beserta alasannya terlebih dahulu.'));return}
  s.byInd={};let right=0;
  d.eval.forEach((q,i)=>{const ok=s.eva[i]===q.ok&&s.evr[i]===q.rok;s.byInd[q.ind]=ok;if(ok)right++});
  s.score=Math.round(right/d.eval.length*100);s.checked=true;save();sfx.click();renderElkpd();
 },
 pdf:async(s,d,b)=>{await finalize(s,d,b);buildReport(s,d);s.printed=true;save();setTimeout(()=>{window.print();renderElkpd()},60)},
 csv:async(s,d,b)=>{await finalize(s,d,b);renderElkpd();exportCSV(s,d)},
 reset:()=>{
  if(!confirm(t('Hapus semua jawaban E-LKPD modul ini dan mulai dari awal?')))return;
  delete all[S.mod];save();renderElkpd();
 }
};
const HINT=['Lengkapi seluruh identitas terlebih dahulu.','Lengkapi pengamatan, pengelompokan fenomena, makna bayangan maya, dan semua soal diagnostik.',
 'Kunci rancangan penyelidikan terlebih dahulu.','Selesaikan semua kegiatan: prediksi/rencana, semua langkah pengambilan data, kesimpulan, dan jawaban nilai misterius.',
 'Tekan Yuk, kita uji!, tuliskan alasan ilmiahmu, dan nilai klaim teman.','Jawab semua pertanyaan kesimpulan dan refleksi diri.','Periksa evaluasi terlebih dahulu.',''];

/* ---------- laporan PDF (dicetak lewat jendela cetak browser) ---------- */
// memuat seluruh pekerjaan siswa: semua jawaban akhir, data, pilihan, dan riwayat umpan balik beserta jawaban saat dinilai
function buildReport(s,d){
 let el=$('lkpdPrint');if(!el){el=document.createElement('div');el.id='lkpdPrint';document.body.appendChild(el)}
 const L=document.documentElement.lang||'id',now=new Date().toLocaleString(L),o=d.orient,so=o.sort,c=d.claim;
 const txt=v=>filled(v)?esc(v).replace(/\n/g,'<br>'):'-';
 const tag=list=>list?.length?`<span class="rp-tags">${list.map(x=>`<span class="rp-tag">${x} ${esc(t(FAC[x]))}</span>`).join('')}</span>`:'';
 const H=(n,title,ind)=>`<h2 class="rp-h"><span class="rp-no">${n}</span><span class="rp-ht">${title}</span>${tag(ind)}</h2>`;
 const ok=b=>`<span class="rp-mk ${b?'ok':'bad'}">${b?'✓':'✗'}</span>`;
 const opt=(list,j)=>j==null?'-':esc(t(list[j]));
 const tm=x=>x.at?new Date(x.at).toLocaleString(L,{dateStyle:'short',timeStyle:'short'}):'';
 const fbH=k=>{const F=fbList(s,k),fin=getPath(s,k);
  if(!F.length)return `<p class="rp-none">${t('Belum ada umpan balik untuk isian ini.')}</p>`;
  return `<div class="rp-fbs"><span class="rp-lbl">${t('Riwayat umpan balik')}</span>${F.map((x,j)=>`<div class="rp-fb">
   <div class="rp-fb-h"><b>${t('Umpan balik {n}',{n:j+1})}</b><span>${x.local?t('pemeriksaan otomatis'):x.auto?t('pemeriksaan tahap'):t('diminta siswa')}${tm(x)?' · '+tm(x):''}</span>
    <span class="rp-lv ${x.local?'loc':LV[x.lvl]||''}">${x.local?t('Belum dinilai'):esc(t(x.lvl))+' · '+t('skor {n}/3',{n:SKOR[x.lvl]})}</span></div>
   <p>${esc(x.local&&x.fix?.length?x.fix.join(' '):fbText(x))}</p>${x.ask?`<p class="rp-ask">${esc(x.ask)}</p>`:''}
   ${x.ans===fin?`<p class="rp-same">${t('Jawaban saat dinilai sama dengan jawaban akhir.')}</p>`:`<div class="rp-old"><span>${t('Jawaban saat dinilai')}</span>${txt(x.ans)}</div>`}</div>`).join('')}</div>`};
 const Q=(title,ind,prompt,val,k)=>`<div class="rp-q"><div class="rp-qh"><b>${title}</b>${tag(ind)}</div>${prompt?`<p class="rp-prompt">${prompt}</p>`:''}
  <div class="rp-ans"><span class="rp-lbl">${t('Jawaban siswa')}</span>${txt(val)}</div>${k?fbH(k):''}</div>`;
 const box=(title,ind,body)=>`<div class="rp-q"><div class="rp-qh"><b>${title}</b>${tag(ind)}</div>${body}</div>`;
 const E=Object.entries(s.byInd);
 el.innerHTML=`<div class="rp">
  <header class="rp-cover"><div class="rp-brand">${icon('axiom',24)}AXIOM · ${t('Laboratorium Optik Virtual')}</div>
   <div class="rp-kick">${t('E-LKPD Interaktif')} · ${t('Model Inkuiri Terbimbing')} · ${t('Modul')} ${String(S.mod+1).padStart(2,'0')}</div>
   <h1>${esc(t(d.title))}</h1><p>${esc(t(d.subtitle))}</p></header>
  <div class="rp-two">
   <table class="rp-kv">${idRows(s).map(([l,v])=>`<tr><th>${t(l)}</th><td>${esc(v)}</td></tr>`).join('')}
    <tr><th>${t('Dicetak')}</th><td>${esc(now)}</td></tr></table>
   <table class="rp-kv">${d.info.map(([a,b])=>`<tr><th>${esc(t(a))}</th><td>${esc(t(b))}</td></tr>`).join('')}</table></div>
  <div class="rp-stats">${stats(s,d).map(([a,b])=>`<div><b>${b}</b><span>${t(a)}</span></div>`).join('')}</div>
  <div class="rp-box"><b>${t('Capaian Pembelajaran')}</b><p>${esc(t(CP))}</p><b>${t('Tujuan Pembelajaran')}</b><ol>${d.goals.map(g=>`<li>${esc(t(g))}</li>`).join('')}</ol></div>

  ${H(1,t('Orientasi'))}
  <div class="rp-box"><b>${esc(t(o.title))}</b>${o.text.map(p=>`<p>${esc(t(p))}</p>`).join('')}${o.videos.length?`<p class="rp-small">${t('Video')}: ${o.videos.map(esc).join(', ')}</p>`:''}</div>
  ${Q(esc(t(o.question)),null,esc(t(o.prompt)),s.obs,'obs')}
  ${box(esc(t(so.q)),so.ind,`<table><tr><th>${t('Fenomena')}</th><th>${t(so.heads[0])}</th><th>${t(so.heads[1])}</th></tr>
   ${so.items.map((it,k)=>`<tr><td>${esc(t(it))}</td><td>${esc(t(s.sort['m'+k]||'-'))}</td><td>${esc(t(s.sort['t'+k]||'-'))}</td></tr>`).join('')}</table>`)}
  ${Q(esc(t(o.meaning.q)),o.meaning.ind,'',s.meaning,'meaning')}
  ${box(t('Diagnostik Konsepsi Awal')+` <span class="rp-small">(${t('tidak dinilai')})</span>`,null,`<table><tr><th>No</th><th>${t('Soal')}</th><th>${t('Jawaban siswa')}</th><th>${t('Kunci')}</th><th></th></tr>
   ${d.diag.map((q,i)=>`<tr><td>${i+1}</td><td>${esc(t(q.q))}</td><td>${opt(q.o,s.diag[i])}</td><td>${esc(t(q.o[q.ok]))}</td><td>${ok(s.diag[i]===q.ok)}</td></tr>`).join('')}</table>`)}

  ${H(2,t('Hipotesis'),d.hyp.ind)}
  ${Q(t('Rumusan masalah'),null,'',s.prob,'prob')}
  ${Q(t('Hipotesis'),null,'',s.hypo,'hypo')}
  ${box(t('Variabel Penyelidikan'),null,`<table><tr><th>${t('Variabel bebas')}</th><th>${t('Variabel terikat')}</th><th>${t('Variabel kontrol')}</th></tr>
   <tr><td>${esc(t(s.vb||'-'))}</td><td>${esc(t(s.vt||'-'))}</td><td>${esc(t(s.vk||'-'))}</td></tr></table>`)}

  ${H(3,t('Eksperimen'))}
  ${d.acts.map(a=>{const Ra=actRows(s,a),n=planDone(s,a),N=a.plan.length;
   return `<div class="rp-act"><div class="rp-act-h"><span class="rp-act-id">${a.id}</span><b>${esc(t(a.title))}</b>${tag(a.ind)}</div>
    ${Q('1. '+esc(t(a.preLabel)),null,esc(t(a.pre)),s.pre[a.id],'pre.'+a.id)}
    ${box(`2. ${t('Kumpulkan data')} <span class="rp-small">(${t('{n} dari {N} langkah',{n,N})})</span>`,null,`<p class="rp-prompt">${esc(t(a.steps))}</p>
     <ul class="rp-plan">${a.plan.map((p,j)=>`<li class="${j<n?'ok':''}"><span>${j<n?'✓':'○'}</span>${esc(t(p.txt))}</li>`).join('')}</ul>
     ${dataTable(a,Ra)||`<p class="rp-none">${t('Belum ada data.')}</p>`}
     ${a.fit?`<div class="rp-fit"><b>${esc(t(d.mystery.label))}</b><table><tr><th>${t('Percobaan ke-')}</th><th>${d.mystery.sym}</th><th>${t('Hasil')}</th></tr>
      ${s.fTries.map((x,i)=>`<tr><td>${i+1}</td><td>${fitVal(d,x.v)}</td><td>${ok(x.ok)} ${x.ok?t('Tepat'):t('Belum tepat')}</td></tr>`).join('')||`<tr><td colspan="3">-</td></tr>`}</table>
      <p class="rp-small">${t('Nilai sebenarnya')}: ${d.mystery.sym} = ${fitVal(d,fTrue(s,d))}</p></div>`:''}`)}
    ${Q('3. '+t('Kesimpulan'),null,esc(t(a.post)),s.post[a.id],'post.'+a.id)}</div>`}).join('')}

  ${H(4,t('Uji Hipotesis'))}
  ${box(t('Misi Laboratorium'),null,`<table><tr><th>No</th><th>${t('Misi')}</th><th>${t('Target')}</th><th>${t('Hasil')}</th></tr>
   ${d.missions.map((x,i)=>`<tr><td>${i+1}</td><td><b>${esc(t(x.title))}</b><br><span class="rp-small">${esc(t(x.text))}</span></td><td>${esc(t(x.goal))}</td><td>${ok(s.results[i])} ${s.results[i]?t('tercapai'):t('belum tercapai')}</td></tr>`).join('')}</table>`)}
  ${Q(t('Alasan ilmiah'),null,esc(t('Mengapa rancanganmu berhasil atau belum berhasil? Jelaskan alasan ilmiahnya.')),s.reason,'reason')}
  ${box(t('Menilai Klaim Teman'),c.ind,`<blockquote class="rp-claim"><b>${esc(c.who)}:</b> ${esc(t(c.text))}</blockquote>
   <table><tr><th></th><th>${t('Pertanyaan')}</th><th>${t('Jawaban siswa')}</th><th>${t('Kunci')}</th><th></th></tr>
    <tr><td>a</td><td>${esc(t(c.part.q))}</td><td>${opt(c.part.o,s.claimPart)}</td><td>${esc(t(c.part.o[c.part.ok]))}</td><td>${ok(s.claimPart===c.part.ok)}</td></tr>
    <tr><td>b</td><td>${esc(t(c.stanceQ))}</td><td>${opt(c.stance,s.stance)}</td><td>${esc(t(c.stance[c.ok]))}</td><td>${ok(s.stance===c.ok)}</td></tr></table>`)}
  ${Q('c. '+esc(t(c.evidence)),null,'',s.evidence,'evidence')}

  ${H(5,t('Kesimpulan'))}
  ${d.concl.map((q,i)=>Q(`${i+1}. ${esc(t(q.q))}`,q.ind,'',s.concl[i],'concl.'+i)).join('')}
  <h3 class="rp-sub">${t('Refleksi Diri')} ${tag(d.reflect.ind)}</h3>
  ${Q(esc(t(d.reflect.diagQ)),null,'',s.reflDiag,'reflDiag')}
  ${Q(esc(t(d.reflect.hypQ)),null,`<span class="rp-quote"><b>${t('Hipotesis awalmu')}:</b> ${txt(s.hypo)}</span>`,s.hypRev,'hypRev')}

  ${H(6,t('Evaluasi'))}
  <p class="rp-p">${t('Nilai: {n}',{n:s.score??'-'})} · ${t('{n} dari {N} soal benar',{n:E.filter(([,v])=>v).length,N:E.length})}. ${t('Soal dinilai benar jika jawaban dan alasannya sama-sama benar.')}</p>
  <table class="rp-eval"><tr><th>No</th><th>${t('Soal')}</th><th>${t('Tingkat 1 · Jawaban')}</th><th>${t('Tingkat 2 · Alasan')}</th><th>${t('Hasil')}</th></tr>
   ${d.eval.map((q,i)=>{const a1=s.eva[i]===q.ok,a2=s.evr[i]===q.rok;
    return `<tr><td>${i+1}</td><td>${esc(t(q.q))}<br>${tag([q.ind])}</td>
     <td>${ok(a1)} ${opt(q.o,s.eva[i])}${a1?'':`<span class="rp-key">${t('Kunci')}: ${esc(t(q.o[q.ok]))}</span>`}</td>
     <td>${ok(a2)} ${opt(q.r,s.evr[i])}${a2?'':`<span class="rp-key">${t('Kunci')}: ${esc(t(q.r[q.rok]))}</span>`}</td>
     <td><b>${a1&&a2?t('Benar'):t('Salah')}</b></td></tr>`}).join('')}</table>
  <table><tr><th>${t('Kecakapan')}</th><th>${t('Sub-kecakapan')}</th><th>${t('Hasil')}</th></tr>${E.map(([k,v])=>`<tr><td>${t(FAC[k[0]])}</td><td>${k} ${t(FAC[k])}</td><td>${ok(v)}</td></tr>`).join('')}</table>

  ${scoreReport(s,d)}
  <footer class="rp-foot">${t('Dicetak')}: ${esc(now)} · AXIOM Optics Laboratory · E-LKPD ${esc(t(d.title))} · ${esc(s.id.nama)}</footer></div>`;
}

/* ---------- rekap skor jawaban terbuka (data keterlaksanaan pembelajaran) ---------- */
function scoreRows(s,d){
 return allFb(d).map(([k,i])=>{const L=scored(s,k),r=d.rubric[k],last=L.at(-1);
  return {k,code:r.code,label:t(itemLabel(d,k)),stage:t(STAGES[i]),ind:r.ind,ans:getPath(s,k),
   first:L.length?SKOR[L[0].lvl]:null,final:last&&last.ans===getPath(s,k)?SKOR[last.lvl]:null,lvl:last?.lvl,fb:last,
   asked:fbList(s,k).filter(x=>!x.auto&&!x.local).length}});
}
// identitas dan ringkasan hasil, dipakai tahap Pengumpulan dan PDF
const idRows=s=>[['Nama Peserta Didik',s.id.nama],['Kelas',s.id.kelas],['Kelompok',s.id.kelompok],['Asal Sekolah',s.id.sekolah]];
const stats=(s,d)=>[['Nilai evaluasi',s.score??'-'],['Misi tercapai',`${s.results.filter(Boolean).length}/${d.missions.length}`],
 ['Rata-rata skor akhir',avg(scoreRows(s,d).map(r=>r.final)).replace(/\d$/,'$& / 3')],['Data dicatat',d.acts.reduce((p,a)=>p+actRows(s,a).length,0)]];
const avg=a=>{const v=a.filter(x=>x!=null);return v.length?fmt(v.reduce((p,x)=>p+x,0)/v.length,2):'-'};
function scoreReport(s,d){
 const R=scoreRows(s,d),inds=[...new Set(R.flatMap(r=>r.ind))].sort();
 return `<h2 class="rp-h"><span class="rp-no">7</span><span class="rp-ht">${t('Rekap Skor Jawaban')}</span></h2>
  <p>${t('Skor rubrik: Mahir = 3, Berkembang = 2, Perlu bimbingan = 1. Skor awal = penilaian pertama; skor akhir = penilaian jawaban yang dikumpulkan.')}</p>
  <table><tr><th>${t('Kode')}</th><th>${t('Isian')}</th><th>${t('Tahap')}</th><th>${t('Indikator')}</th><th>${t('Skor awal')}</th><th>${t('Skor akhir')}</th><th>${t('Analisis diminta')}</th></tr>
   ${R.map(r=>`<tr><td>${r.code}</td><td>${esc(r.label)}</td><td>${esc(r.stage)}</td><td>${r.ind.join(', ')}</td><td>${r.first??'-'}</td><td>${r.final??'-'}</td><td>${r.asked}</td></tr>`).join('')}
   <tr><th colspan="4">${t('Rata-rata')}</th><th>${avg(R.map(r=>r.first))}</th><th>${avg(R.map(r=>r.final))}</th><th></th></tr></table>
  <table><tr><th>${t('Tahap')}</th><th>${t('Rata-rata skor akhir')}</th></tr>${[1,2,3,4,5].map(i=>`<tr><td>${t(STAGES[i])}</td><td>${avg(R.filter(r=>r.stage===t(STAGES[i])).map(r=>r.final))}</td></tr>`).join('')}</table>
  <table><tr><th>${t('Sub-kecakapan')}</th><th>${t('Rata-rata skor akhir')}</th></tr>${inds.map(c=>`<tr><td>${c} ${t(FAC[c])}</td><td>${avg(R.filter(r=>r.ind.includes(c)).map(r=>r.final))}</td></tr>`).join('')}</table>
  ${R.some(r=>r.ans.trim()&&r.final==null)?`<p><i>${t('Tanda - berarti belum dinilai (penilaian gagal atau jawaban kosong).')}</i></p>`:''}`;
}
// satu baris per isian, supaya file banyak siswa tinggal disambung di Excel
function exportCSV(s,d){
 const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"',m=MODULES[S.mod],now=new Date().toISOString();
 const head=['modul','nama','kelas','kelompok','sekolah','waktu','kode','isian','tahap','indikator','jawaban','skor_awal','skor_akhir','tingkat_akhir','analisis_diminta','umpan_balik_akhir','nilai_evaluasi'];
 const rows=scoreRows(s,d).map(r=>[t(d.title),s.id.nama,s.id.kelas,s.id.kelompok,s.id.sekolah,now,r.code,r.label,r.stage,r.ind.join(' '),r.ans,
  r.first,r.final,r.final!=null?t(r.lvl):'',r.asked,r.fb&&!r.fb.local?[fbText(r.fb),r.fb.ask].filter(Boolean).join(' '):'',s.score].map(q).join(';'));
 const nm=String(s.id.nama||'siswa').trim().replace(/[^\w-]+/g,'_');
 dlCSV(`elkpd_modul${String(S.mod+1).padStart(2,'0')}_${nm}.csv`,[head.join(';'),...rows]);
}

addEventListener('axiom:data-changed',()=>{
 // tabel dihapus: nomor data mulai lagi dari 1, jadi batas lama tidak berlaku
 if(!S.rows[S.exp]?.length){for(const s of Object.values(all))if(s.base?.[S.exp])s.base[S.exp]=0;save()}
 if($('home')?.dataset.page==='lkpd')renderElkpd()});
