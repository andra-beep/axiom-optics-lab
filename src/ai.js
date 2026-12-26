/* ============================================================
   AXIOM | ai.js — obrolan AXIOM AI (Gemini lewat Cloudflare Worker di worker/)
   Satu komponen dipakai dua kali: AI percobaan (lab) dan AI umum (beranda).
   ============================================================ */
import {Marked} from 'marked';
import markedKatex from 'marked-katex-extension';
import DOMPurify from 'dompurify';
import 'katex/dist/katex.min.css';
import {store,sfx,toast,noDash} from './core.js';
import {icon} from './icons.js';
import {AI_URL,EXPS} from './config.js';
import {konteks,pisah,sepertiKuis,bacaKuis,teksKuis,gambarKuis,simpanObrolan} from './ai_fitur.js';
import {t,LANG} from './i18n.js'; // isi .chat-msgs tidak diterjemahkan otomatis

// Harus sama dengan MODELS di worker/index.js. Hanya model yang tersedia di paket gratis Gemini.
export const AI_MODELS=[
 ['gemini-3.5-flash-lite','Gemini 3.5 Flash-Lite · cepat'],
 ['gemini-3.8-flash','Gemini 3.8 Flash · lebih teliti, lebih lambat'],
 ['gemini-4-hydrogen','Gemini 4 Hydrogen · paling pintar, paling lambat']];

const md=new Marked(markedKatex({throwOnError:false,nonStandard:true}));
DOMPurify.addHook('afterSanitizeAttributes',n=>{if(n.tagName==='A'){n.setAttribute('target','_blank');n.setAttribute('rel','noopener')}});
// \[..\] dan \(..\) diubah ke $$..$$ / $..$ supaya ikut dirender KaTeX
const texDelims=t=>t.replace(/\\\[([\s\S]+?)\\\]/g,(_,x)=>`$$${x}$$`).replace(/\\\((.+?)\\\)/g,(_,x)=>`$${x}$`);
// jawaban AI tidak tepercaya: Markdown + LaTeX dirender lalu disaring DOMPurify
export const renderMd=t=>DOMPurify.sanitize(md.parse(texDelims(noDash(t))));

// Foto HP bisa belasan MB; kecilkan ke sisi terpanjang 1600 px (teks soal tetap terbaca) dalam JPEG.
async function shrinkImage(file){
 const bmp=await createImageBitmap(file);
 const k=Math.min(1,1600/Math.max(bmp.width,bmp.height));
 const c=document.createElement('canvas');
 c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
 c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
 const url=c.toDataURL('image/jpeg',.85);
 return {url,data:url.slice(url.indexOf(',')+1)}}

const LABS=Object.keys(EXPS),Suara=window.SpeechRecognition||window.webkitSpeechRecognition;

/* o: {chips:[], placeholder, context:()=>string, fallback:(teks)=>html, full:true = mode, riwayat, suara, dan tombol percobaan (openExp(kunci))} */
export function mountChat(root,o){
 root.classList.add('chat');
 root.innerHTML=`
 <div class="chat-bar">${o.full?`
  <button class="chat-his" title="Riwayat percakapan" aria-label="Riwayat percakapan" aria-expanded="false">${icon('history',17)}</button>`:''}
  <label class="chat-pick">${icon('sliders',17)}<select class="chat-model" aria-label="Pilih model AI" title="Pilih model AI">${AI_MODELS.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label>
  <button class="chat-new" title="Mulai percakapan baru">${icon('plus',14)}<span>Baru</span></button>
 </div>
 <div class="chat-msgs" aria-live="polite"></div>
 <h2 class="chat-hi">Mau belajar apa hari ini?</h2>
 ${o.chips?`<div class="chat-chips">${o.chips.map(c=>`<button>${c}</button>`).join('')}</div>`:''}
 <div class="chat-att" hidden><img alt="Gambar terlampir"><button title="Hapus gambar">${icon('close',11)}</button></div>
 <div class="chat-in">
  <button class="chat-img" title="Kirim foto soal atau gambar">${icon('image',17)}</button>
  <textarea rows="1" placeholder="${o.placeholder}" aria-label="Pesan untuk AXIOM AI"></textarea>
  ${o.full?`<button class="chat-mode" title="Mode belajar" aria-label="Mode belajar" aria-expanded="false"></button>`:''}
  ${o.full&&Suara?`<button class="chat-mic" title="Bertanya lewat suara" aria-label="Bertanya lewat suara">${icon('mic',17)}</button>`:''}
  <button class="chat-send" title="Kirim">${icon('send',15)}</button>
  <input type="file" accept="image/*" hidden>${o.full?`
  <div class="chat-modes" hidden>
   <button data-m="bimbing" aria-pressed="false">${icon('compass',18)}<span><b>Bimbing</b><small>AI memberi petunjuk, bukan jawaban jadi</small></span></button>
   <button data-m="kuis" aria-pressed="false">${icon('target',18)}<span><b>Kuis</b><small>AI membuat 5 soal pilihan ganda</small></span></button>
  </div>`:''}
 </div>${o.full?`
 <div class="chat-hist" hidden></div>`:''}`;
 const q=s=>root.querySelector(s);
 const msgs=q('.chat-msgs'),ta=q('textarea'),send=q('.chat-send'),sel=q('.chat-model'),file=q('input[type=file]'),att=q('.chat-att');
 sel.value=store.get('aiModel2',AI_MODELS[0][0]);if(!sel.value)sel.value=AI_MODELS[0][0];
 let hist=[],image=null,ctrl=null,mode='';

 const nearBottom=()=>msgs.scrollHeight-msgs.scrollTop-msgs.clientHeight<80;
 const bubble=(cls,html)=>{const d=document.createElement('div');d.className='bub '+cls;
  if(html!=null)d.innerHTML=html;msgs.appendChild(d);msgs.scrollTop=1e9;return d};
 const setBusy=b=>{send.innerHTML=icon(b?'stop':'send',15);send.title=b?'Hentikan jawaban':'Kirim';send.classList.toggle('stop',b)};
 const autoGrow=()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,140)+'px'};

 sel.onchange=()=>store.set('aiModel2',sel.value);
 ta.oninput=autoGrow;
 ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();go()}};
 send.onclick=()=>ctrl?ctrl.abort():go();
 q('.chat-img').onclick=()=>file.click();
 file.onchange=async()=>{const f=file.files[0];file.value='';if(!f)return;
  try{image=await shrinkImage(f);att.querySelector('img').src=image.url;att.hidden=false}
  catch(e){toast('Gambar tidak bisa dibaca')}};
 att.querySelector('button').onclick=()=>{image=null;att.hidden=true};
 q('.chat-new').onclick=()=>{if(ctrl)ctrl.abort();hist=[];msgs.innerHTML=''};
 if(o.chips)q('.chat-chips').onclick=e=>{if(e.target.tagName==='BUTTON'){ta.value=e.target.textContent;go()}};

 // old: giliran lama yang dibuat ulang atau diedit (pertanyaan lanjutan: tanpa nodes); ketikan dan gambar yang belum terkirim tidak disentuh
 async function go(old){
  const text=old?old.text:ta.value.trim(),img=old?old.img:image,m=old?old.mode:mode;if((!text&&!img)||ctrl)return;
  if(old)old.nodes?.forEach(n=>n.remove());else{image=null;att.hidden=true;ta.value='';autoGrow()}
  sfx.click();
  const me=bubble('me');
  if(!AI_URL){isiTanya(me,{h:hist,text,img,mode:m});bubble('',o.fallback(text));return}

  const h=hist; // obrolan bisa berganti saat jawaban masih mengalir
  h.push(img?{role:'user',text,image:{mimeType:'image/jpeg',data:img.data}}:{role:'user',text});
  isiTanya(me,{h,turn:h[h.length-1],text,img,mode:m});
  const b=bubble('ai','<span class="dots"><i></i><i></i><i></i></span>');
  ctrl=new AbortController();setBusy(true);
  let out='',stopped=false,fail=null,cut=false,raf=0;
  const body=JSON.stringify({model:sel.value,context:o.full?konteks(m,LABS,LANG):o.context?o.context():'',messages:h.slice(-11)}); // ganjil: selalu diawali pesan user
  // Server Gemini kadang memutus jawaban (worker mengirim '\u0000'); ulangi sekali dari awal.
  for(let attempt=0;attempt<2;attempt++){
   out='';cut=false;
   try{
    const r=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body});
    if(!r.ok)throw r.status;
    const rd=r.body.pipeThrough(new TextDecoderStream()).getReader();
    for(;;){
     const {value,done}=await rd.read();if(done)break;
     if(value.includes('\u0000'))cut=true;
     out+=value.replaceAll('\u0000','');
     if(!raf)raf=requestAnimationFrame(()=>{raf=0;const stick=nearBottom();b.innerHTML=!o.full?renderMd(out):sepertiKuis(out)?t('Menyusun kuis…'):renderMd(pisah(out,LABS).isi);if(stick)msgs.scrollTop=1e9});
    }
   }catch(err){if(err&&err.name==='AbortError')stopped=true;else fail=err}
   if(!cut||stopped)break;
  }
  cancelAnimationFrame(raf);ctrl=null;setBusy(false); // render tertunda jangan menimpa hasil akhir

  if(!out.trim()){
   h.pop(); // giliran yang gagal tidak ikut riwayat
   b.innerHTML=stopped?'<small>'+t('Jawaban dihentikan.')+'</small>'
    :fail===429?t('Terlalu banyak pertanyaan dalam semenit. Tunggu sebentar, lalu coba lagi.')
    :o.fallback(text||'gambar');
   if(old?.nodes){h.push(...old.turns);toast(b.textContent);me.replaceWith(...old.nodes);b.remove()}
   return}
  h.push({role:'model',text:out.slice(0,40000)});
  isiJawaban(b,{me,h,text,img,mode:m,out,stopped,cut});
  if(o.full){simpan(h);if(m==='kuis'&&h===hist)setMode('')}
  if(nearBottom()||m==='kuis')msgs.scrollTop=m==='kuis'?me.offsetTop-msgs.offsetTop:1e9}

 // pertanyaan siswa, dengan tombol edit dan salin di bawah gelembungnya
 function isiTanya(me,d){
  const {h,turn,text,img,mode}=d;me.replaceChildren();me.classList.remove('edit');
  if(img){const im=new Image();im.src=img.url;im.className='bub-img';im.alt=t('Gambar terkirim');me.appendChild(im)}
  if(!text)return;
  me.appendChild(document.createTextNode(text)); // teks pengguna tidak dirender sebagai HTML
  const a=document.createElement('div');a.className='bub-foot bub-my';
  a.innerHTML=['edit','copy'].map((ic,i)=>{const s=t(i?'Salin pertanyaan':'Edit pertanyaan');return `<button title="${s}" aria-label="${s}">${icon(ic,15)}</button>`}).join('');
  a.children[1].onclick=()=>navigator.clipboard.writeText(text).then(()=>toast('Pertanyaan disalin'),()=>toast('Gagal menyalin'));
  a.children[0].onclick=()=>{if(ctrl)return;
   const e=document.createElement('textarea'),r=document.createElement('div');r.className='bub-ed';
   e.value=text;e.maxLength=4000;e.setAttribute('aria-label',t('Edit pertanyaan'));
   r.innerHTML=`<button>${t('Batal')}</button><button>${t('Kirim')}</button>`;
   const batal=()=>isiTanya(me,d);
   // kirim: pertanyaan ini dan semua sesudahnya diganti (kembali seperti semula bila AI gagal menjawab)
   const kirim=()=>{const x=e.value.trim();if(!x||ctrl)return;if(x===text)return batal();
    batal();const k=h.indexOf(turn),semua=[...msgs.children],i=semua.indexOf(me);
    go({text:x,img,mode,nodes:k<0?[]:semua.slice(i),turns:k<0?[]:h.splice(k)})};
   r.children[0].onclick=batal;r.children[1].onclick=kirim;
   e.onkeydown=v=>{if(v.key==='Enter'&&!v.shiftKey){v.preventDefault();kirim()}else if(v.key==='Escape'){v.stopPropagation();batal()}};
   me.classList.add('edit');me.replaceChildren(e,r);e.style.height=Math.min(e.scrollHeight,220)+'px';e.focus()};
  me.appendChild(a)}

 // jawaban jadi: isi, kuis, tombol percobaan, pertanyaan lanjutan, dan tombol ikon
 function isiJawaban(b,{me,h,text,img,mode,out,stopped,cut}){
  const {isi,lab,tanya}=o.full?pisah(out,LABS):{isi:out,tanya:[]},kuis=o.full&&bacaKuis(out),teks=noDash(kuis?teksKuis(kuis):isi);
  if(kuis){b.innerHTML='';gambarKuis(b,kuis,t,noDash)}
  else b.innerHTML=(o.full&&sepertiKuis(out)?t('Kuis gagal disusun. Tekan tombol buat ulang.'):renderMd(isi))+(stopped?'<p><small>('+t('dihentikan')+')</small></p>':cut?'<p><small>('+t('Jawaban terputus karena server AI sedang sibuk.')+')</small></p>':'');
  if(lab){const k=document.createElement('button');k.className='bub-lab';
   k.innerHTML=icon(EXPS[lab].icon,17)+'<span></span>'+icon('arrowRight',14);k.children[1].textContent=t('Buka percobaan: {e}',{e:t(EXPS[lab].name)});
   k.onclick=()=>o.openExp(lab);b.appendChild(k)}
  const foot=document.createElement('div');foot.className='bub-foot';
  const act=(cls,ic,title)=>`<button class="${cls}" title="${t(title)}" aria-label="${t(title)}">${icon(ic,16)}</button>`;
  foot.innerHTML=act('retry'+(cut&&!stopped?' cut':''),'replay','Buat ulang jawaban')+(navigator.share?act('share','share','Bagikan jawaban'):'')+act('copy','copy','Salin jawaban');
  // hanya jawaban terakhir yang bisa dibuat ulang (disembunyikan di CSS untuk yang lain): giliran lama dilepas dari riwayat, dikembalikan bila gagal
  foot.querySelector('.retry').onclick=()=>{if(ctrl||h!==hist)return;go({text,img,mode,nodes:[me,b],turns:h.splice(-2)})};
  const sh=foot.querySelector('.share');
  if(sh)sh.onclick=()=>navigator.share({title:'AXIOM AI',text:teks}).catch(e=>{if(e.name!=='AbortError')toast('Gagal membagikan')});
  foot.querySelector('.copy').onclick=()=>navigator.clipboard.writeText(teks).then(()=>toast('Jawaban disalin'),()=>toast('Gagal menyalin'));
  b.appendChild(foot);
  if(tanya.length){const d=document.createElement('div');d.className='bub-next';
   d.append(...tanya.map(x=>{const k=document.createElement('button');k.textContent=noDash(x);k.onclick=()=>{if(!ctrl)go({text:k.textContent,mode})};return k}));
   b.appendChild(d)}}

 /* ---- khusus beranda (o.full): mode, riwayat, suara ---- */
 function simpan(h){h.id??=Date.now();store.set('aiObrolan',simpanObrolan(store.get('aiObrolan',[]),h.id,h))}
 function setMode(m){mode=m;
  root.querySelectorAll('.chat-modes button').forEach(k=>k.setAttribute('aria-pressed',k.dataset.m===m));
  const k=q('.chat-mode'),nama={bimbing:'Bimbing',kuis:'Kuis'}[m];
  k.classList.toggle('on',!!m);k.innerHTML=icon({bimbing:'compass',kuis:'target'}[m]||'bolt',17)+(nama?`<span>${t(nama)}</span>`:'');
  ta.placeholder=t({bimbing:'Mau paham apa?',kuis:'Topik kuis apa?'}[m]||o.placeholder)}
 function bukaObrolan(c){
  if(ctrl)ctrl.abort();
  hist=c.turns.map(x=>({...x}));hist.id=c.id;msgs.innerHTML='';
  for(let i=0;i+1<hist.length;i+=2){const me=bubble('me'),out=hist[i+1].text;
   isiTanya(me,{h:hist,turn:hist[i],text:hist[i].text,mode:sepertiKuis(out)?'kuis':''});
   isiJawaban(bubble('ai'),{me,h:hist,text:hist[i].text,mode:sepertiKuis(out)?'kuis':'',out})}
  msgs.scrollTop=1e9}
 if(o.full){
  // kartu kecil yang dibuka tombolnya; tertutup lewat ketukan di luar atau Esc
  const popup=(kartu,tombol,isi)=>{
   const tutup=()=>{kartu.hidden=true;tombol.setAttribute('aria-expanded',false)};
   tombol.onclick=()=>{if(!kartu.hidden)return tutup();isi?.();kartu.hidden=false;tombol.setAttribute('aria-expanded',true)};
   document.addEventListener('pointerdown',e=>{if(!kartu.hidden&&!kartu.contains(e.target)&&!tombol.contains(e.target))tutup()});
   root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!kartu.hidden){e.stopPropagation();tutup();tombol.focus()}});
   return tutup};
  setMode('');
  const tutupMode=popup(q('.chat-modes'),q('.chat-mode'));
  root.querySelectorAll('.chat-modes button').forEach(k=>k.onclick=()=>{setMode(mode===k.dataset.m?'':k.dataset.m);tutupMode();ta.focus()});
  const kartu=q('.chat-hist');
  const daftar=()=>{const d=store.get('aiObrolan',[]);
   kartu.innerHTML='<b></b>';kartu.firstChild.textContent=t(d.length?'Riwayat percakapan':'Belum ada percakapan');
   d.forEach(c=>{const r=document.createElement('div');r.innerHTML=`<button class="hs-buka"><span></span><small></small></button><button class="hs-hapus" title="${t('Hapus')}" aria-label="${t('Hapus')}">${icon('trash',15)}</button>`;
    const [bk,hp]=r.children;bk.children[0].textContent=c.judul;bk.children[1].textContent=new Date(c.waktu).toLocaleString(LANG,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
    bk.onclick=()=>{bukaObrolan(c);tutup()};
    hp.onclick=()=>{if(!hp.classList.contains('yakin')){hp.classList.add('yakin');hp.textContent=t('Hapus?');return} // tekan dua kali
     store.set('aiObrolan',store.get('aiObrolan',[]).filter(x=>x.id!==c.id));if(hist.id===c.id)q('.chat-new').click();daftar()};
    kartu.appendChild(r)})};
  const tutup=popup(kartu,q('.chat-his'),daftar);
  const mic=q('.chat-mic');
  if(mic){let rec=null;
   mic.onclick=()=>{if(rec){rec.stop();return}
    const awal=ta.value?ta.value.trimEnd()+' ':'';
    rec=new Suara();rec.lang=LANG==='en'?'en-US':'id-ID';rec.interimResults=true;
    rec.onresult=e=>{ta.value=awal+[...e.results].map(r=>r[0].transcript).join('');autoGrow()};
    rec.onerror=e=>{if(e.error!=='aborted')toast(e.error==='not-allowed'?'Izinkan mikrofon di browser, lalu coba lagi':'Suara tidak tertangkap. Coba lagi')};
    rec.onend=()=>{rec=null;mic.classList.remove('on');ta.focus()};
    mic.classList.add('on');rec.start()}}
 }

 // satu obrolan per ruang (mis. per modul), supaya riwayat modul lain tidak ikut terkirim
 const rooms={};let cur;
 const room=(k,ph)=>{
  if(k===cur)return;
  if(ctrl)ctrl.abort();
  rooms[cur]=[hist,[...msgs.childNodes]];cur=k;
  const [h,n]=rooms[k]||[[],[]];hist=h;msgs.replaceChildren(...n);ta.placeholder=ph};
 return {focus:()=>ta.focus(),room}}
