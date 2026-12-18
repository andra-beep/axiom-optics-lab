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
import {AI_URL} from './config.js';
import {t} from './i18n.js'; // isi .chat-msgs tidak diterjemahkan otomatis

// Harus sama dengan MODELS di worker/index.js. Hanya model yang tersedia di paket gratis Gemini.
export const AI_MODELS=[
 ['gemini-3.5-flash-lite','Gemini 3.5 Flash-Lite · cepat'],
 ['gemini-3.8-flash','Gemini 3.8 Flash · lebih teliti, lebih lambat'],
 ['gemini-4-hydrogen','Gemini 4 Hydrogen · paling pintar, paling lambat']];
const modelLabel=id=>(AI_MODELS.find(m=>m[0]===id)||[id,id])[1].split(' · ')[0];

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

/* o: {chips:[], placeholder, context:()=>string, fallback:(teks)=>html} */
export function mountChat(root,o){
 root.classList.add('chat');
 root.innerHTML=`
 <div class="chat-bar">
  <select class="chat-model" aria-label="Pilih model AI">${AI_MODELS.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select>
  <button class="chat-new" title="Mulai percakapan baru">${icon('plus',14)}<span>Baru</span></button>
 </div>
 <div class="chat-msgs" aria-live="polite"></div>
 <div class="chat-chips">${o.chips.map(c=>`<button>${c}</button>`).join('')}</div>
 <div class="chat-att" hidden><img alt="Gambar terlampir"><button title="Hapus gambar">${icon('close',11)}</button></div>
 <div class="chat-in">
  <button class="chat-img" title="Kirim foto soal atau gambar">${icon('image',17)}</button>
  <textarea rows="1" placeholder="${o.placeholder}" aria-label="Pesan untuk AXIOM AI"></textarea>
  <button class="chat-send" title="Kirim">${icon('send',15)}</button>
  <input type="file" accept="image/*" hidden>
 </div>`;
 const q=s=>root.querySelector(s);
 const msgs=q('.chat-msgs'),ta=q('textarea'),send=q('.chat-send'),sel=q('.chat-model'),file=q('input[type=file]'),att=q('.chat-att');
 sel.value=store.get('aiModel2',AI_MODELS[0][0]);if(!sel.value)sel.value=AI_MODELS[0][0];
 let hist=[],image=null,ctrl=null;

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
 q('.chat-chips').onclick=e=>{if(e.target.tagName==='BUTTON'){ta.value=e.target.textContent;go()}};

 async function go(){
  const text=ta.value.trim();if((!text&&!image)||ctrl)return;
  const img=image;image=null;att.hidden=true;ta.value='';autoGrow();sfx.click();
  const me=bubble('me');
  if(img){const im=new Image();im.src=img.url;im.className='bub-img';im.alt=t('Gambar terkirim');me.appendChild(im)}
  if(text)me.appendChild(document.createTextNode(text)); // teks pengguna tidak dirender sebagai HTML
  if(!AI_URL){bubble('',o.fallback(text));return}

  const h=hist; // obrolan bisa berganti saat jawaban masih mengalir
  h.push(img?{role:'user',text,image:{mimeType:'image/jpeg',data:img.data}}:{role:'user',text});
  const b=bubble('ai','<span class="dots"><i></i><i></i><i></i></span>');
  ctrl=new AbortController();setBusy(true);
  let out='',model=sel.value,stopped=false,fail=null,cut=false,raf=0;
  const body=JSON.stringify({model:sel.value,context:o.context?o.context():'',messages:h.slice(-11)}); // ganjil: selalu diawali pesan user
  // Server Gemini kadang memutus jawaban (worker mengirim '\u0000'); ulangi sekali dari awal.
  for(let attempt=0;attempt<2;attempt++){
   out='';cut=false;
   try{
    const r=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body});
    if(!r.ok)throw r.status;
    model=r.headers.get('X-AI-Model')||model;
    const rd=r.body.pipeThrough(new TextDecoderStream()).getReader();
    for(;;){
     const {value,done}=await rd.read();if(done)break;
     if(value.includes('\u0000'))cut=true;
     out+=value.replaceAll('\u0000','');
     if(!raf)raf=requestAnimationFrame(()=>{raf=0;const stick=nearBottom();b.innerHTML=renderMd(out);if(stick)msgs.scrollTop=1e9});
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
   return}
  h.push({role:'model',text:out.slice(0,40000)});
  b.innerHTML=renderMd(out)+(stopped?'<p><small>('+t('dihentikan')+')</small></p>':cut?'<p><small>('+t('Jawaban terputus karena server AI sedang sibuk.')+')</small></p>':'');
  const foot=document.createElement('div');foot.className='bub-foot';
  foot.innerHTML=`<small>AXIOM AI · ${modelLabel(model)}</small>${cut&&!stopped?`<button class="retry" title="${t('Kirim ulang pertanyaan')}">${t('Ulangi')}</button>`:''}<button class="copy" title="${t('Salin jawaban')}">${icon('copy',12)}<span>${t('Salin')}</span></button>`;
  const re=foot.querySelector('.retry');
  if(re)re.onclick=()=>{if(ctrl)return;re.remove();image=img;if(img){att.querySelector('img').src=img.url;att.hidden=false}ta.value=text;go()};
  foot.querySelector('.copy').onclick=()=>navigator.clipboard.writeText(noDash(out)).then(()=>toast('Jawaban disalin'),()=>toast('Gagal menyalin'));
  b.appendChild(foot);
  if(nearBottom())msgs.scrollTop=1e9}

 // satu obrolan per ruang (mis. per modul), supaya riwayat modul lain tidak ikut terkirim
 const rooms={};let cur;
 const room=(k,ph)=>{
  if(k===cur)return;
  if(ctrl)ctrl.abort();
  rooms[cur]=[hist,[...msgs.childNodes]];cur=k;
  const [h,n]=rooms[k]||[[],[]];hist=h;msgs.replaceChildren(...n);ta.placeholder=ph};
 return {focus:()=>ta.focus(),room}}
