/* ============================================================
   AXIOM | info.js — halaman Panduan & Tentang: daftar isi + daftar modul
   Isi halaman ada di index.html (Inggris: kunci html.gd-* / html.ab-* di lang/en.js).
   ============================================================ */
import {$} from './core.js';
import {MODULES,EXPS,EXPIDS} from './config.js';
import {icon} from './icons.js';

$('docMods').innerHTML=MODULES.map((m,i)=>`<article class="doc-mod" style="--mc-pm:${m.pm}">
  <header><span class="doc-mod-ic">${icon(m.icon,18)}</span><h3><small>${String(i+1).padStart(2,'0')}</small>${m.name}</h3>
   <button class="doc-go" onclick="modEnter(${i})">Mulai modul ini</button></header>
  <p>${m.desc}</p>
  <ul>${EXPIDS.filter(id=>EXPS[id].mod===i).map(id=>`<li>${EXPS[id].name}</li>`).join('')}</ul></article>`).join('');

// Daftar isi dari judul bagian. Pakai tombol, bukan tautan #id: hash dipakai routing.
document.querySelectorAll('.doc').forEach(doc=>{
 const nav=doc.querySelector('.doc-nav'),secs=[...doc.querySelectorAll('.doc-sec')],page=doc.parentElement,home=$('home');
 const scroller=()=>innerWidth<=960?home:page; // laptop: .pg-text, HP: #home
 const mark=on=>[...nav.children].forEach((b,i)=>{
  if(i!==on){b.removeAttribute('aria-current');return}
  b.setAttribute('aria-current','true');
  nav.scrollLeft=b.offsetLeft-(nav.clientWidth-b.offsetWidth)/2; // HP: daftar isi mendatar
 });
 secs.forEach(s=>{
  const b=document.createElement('button');b.textContent=s.querySelector('h2').textContent;
  // scrollIntoView ikut menggeser #home (overflow:hidden) dan menyembunyikan header di laptop
  b.onclick=()=>{const box=scroller(),gap=box===home?nav.offsetHeight+18:8;
   box.scrollTo({top:box.scrollTop+s.getBoundingClientRect().top-box.getBoundingClientRect().top-gap,
    behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
  nav.appendChild(b)});
 // bagian aktif = judul terakhir yang melewati sepertiga atas layar
 const sync=()=>{
  if(!doc.offsetParent)return;
  const box=scroller(),end=box.scrollTop>0&&box.scrollTop+box.clientHeight>=box.scrollHeight-4;
  mark(end?secs.length-1:Math.max(0,secs.filter(s=>s.getBoundingClientRect().top<innerHeight/3).length-1))};
 mark(0);
 [page,home].forEach(b=>b.addEventListener('scroll',sync,{passive:true}));
});
