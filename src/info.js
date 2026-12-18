/* ============================================================
   AXIOM | info.js — halaman Panduan & Tentang: daftar isi + daftar modul
   Isi halaman ada di index.html (Inggris: kunci html.gd-* / html.ab-* di lang/en.js).
   ============================================================ */
import {$} from './core.js';
import {MODULES,EXPS,EXPIDS} from './config.js';
import {icon} from './icons.js';
import {OPTICAL_ART} from './home.js';

const num=i=>String(i+1).padStart(2,'0');
$('docMods').innerHTML=MODULES.map((m,i)=>`<article class="doc-mod" style="--cc:${m.pm}">
  <span class="doc-mod-art" aria-hidden="true">${OPTICAL_ART[m.orb]}</span>
  <h3><small>${num(i)}</small>${m.name}</h3>
  <p>${m.desc}</p>
  <ul>${EXPIDS.filter(id=>EXPS[id].mod===i).map(id=>`<li>${EXPS[id].name}</li>`).join('')}</ul>
  <button class="doc-go" onclick="modEnter(${i})">Mulai modul ini</button></article>`).join('');

// Tentang: lima modul sebagai deretan kartu kecil
$('ab-apa').insertAdjacentHTML('beforeend',`<div class="doc-strip">${MODULES.map((m,i)=>`<button style="--cc:${m.pm}" onclick="modEnter(${i})">
  <span aria-hidden="true">${OPTICAL_ART[m.orb]}</span><small>${num(i)}</small><b>${m.name}</b></button>`).join('')}</div>`);

// ikon kartu, urut sesuai kartu di index.html
const CARD_ICONS={'gd-mode':['flask','book'],'gd-data':['chart','calc','ai','table'],
 'ab-sasaran':['flask','compass','chart'],'ab-fitur':['sliders','table','calc','book','check','ai']};
for(const id in CARD_ICONS)$(id).querySelectorAll('.doc-card').forEach((c,i)=>c.insertAdjacentHTML('afterbegin',`<span class="doc-ic">${icon(CARD_ICONS[id][i],20)}</span>`));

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
  const b=document.createElement('button');b.textContent=s.querySelector('h2').textContent;b.style.setProperty('--sc',getComputedStyle(s).getPropertyValue('--sc'));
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
