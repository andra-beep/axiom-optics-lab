/* ============================================================
   AXIOM | i18n.js — pengaturan bahasa
   Teks sumber tetap Bahasa Indonesia dan sekaligus menjadi kunci kamus.
   - t('teks {x}',{x:1}) untuk teks yang dirangkai dengan angka/variabel.
   - Teks yang tampil utuh (HTML statis, innerHTML, textContent, toast, label kanvas)
     diterjemahkan otomatis lewat MutationObserver + fillText di bawah.
   - Blok HTML kaya: <el data-i18n="kunci"> → innerHTML diganti kamus[kunci].
   Ganti bahasa = simpan + muat ulang halaman, jadi t() aman dipanggil saat modul dimuat.
   Menambah bahasa: buat src/lang/xx.js, daftarkan di LANGS dan DICTS.
   ============================================================ */
import {store} from './core.js';
import en from './lang/en.js';

export const LANGS=[['id','Bahasa Indonesia','ID'],['en','English','EN']];
const DICTS={en};
const saved=store.get('lang','id');
export const LANG=LANGS.some(l=>l[0]===saved)?saved:'id';
const D=DICTS[LANG]||null;

export function t(s,v){
 let r=(D&&D[s])||s;
 if(v)r=r.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m);
 return r}

// Terjemahkan semua string di dalam objek/array (data statis di config/home).
export function tr(o){
 if(!D)return o;
 for(const k in o){const v=o[k];
  if(typeof v==='string')o[k]=D[v]||v;
  else if(v&&typeof v==='object')tr(v)}
 return o}

export function setLang(l){if(l===LANG)return;store.set('lang',l);try{sessionStorage.setItem('noSplash','1')}catch(e){}location.reload()}

if(D){
 document.documentElement.lang=LANG;
 // teks yang sudah diterjemahkan tidak diterjemahkan lagi (mis. 'Udara'→'Air', jangan 'Air'→'Water')
 const DONE=new Set(Object.values(D));
 const tl=k=>DONE.has(k)?null:D[k];
 const MISS=import.meta.env.DEV?(window.__i18nMiss=new Set()):null;
 const ATTR=['title','placeholder','aria-label','alt'];
 // isi chat (pertanyaan pengguna & jawaban AI) tidak boleh diubah
 const SKIP='.chat-msgs,.katex,textarea,script,style';
 const text=n=>{const s=n.nodeValue,k=s.trim();if(!k)return;
  const v=tl(k);if(v&&v!==k)n.nodeValue=s.replace(k,v);
  else if(MISS&&!v&&!DONE.has(k)&&/[a-z]{3}/.test(k))MISS.add(k)};
 const elem=e=>{
  if(e.closest(SKIP))return false;
  const key=e.dataset.i18n;
  if(key&&D[key]&&!e._i18n){e._i18n=1;e.innerHTML=D[key]}
  for(const a of ATTR){const v=e.getAttribute(a),r=v&&tl(v.trim());if(r)e.setAttribute(a,r)}
  return true};
 const walk=root=>{
  if(root.nodeType===3){if(!root.parentElement?.closest(SKIP))text(root);return}
  if(root.nodeType!==1||!elem(root))return;
  const w=document.createTreeWalker(root,5,{acceptNode:n=>n.nodeType===1&&n.matches(SKIP)?2:1});
  for(let n=w.nextNode();n;n=w.nextNode())n.nodeType===3?text(n):elem(n)};
 walk(document.body);document.title=t(document.title);
 new MutationObserver(ms=>{for(const m of ms){
  if(m.type==='childList')m.addedNodes.forEach(walk);
  else if(m.type==='characterData'){if(!m.target.parentElement?.closest(SKIP))text(m.target)}
  else elem(m.target)}})
  .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
 const fill=CanvasRenderingContext2D.prototype.fillText;
 CanvasRenderingContext2D.prototype.fillText=function(s,...a){return fill.call(this,tl(s)||s,...a)};
}
