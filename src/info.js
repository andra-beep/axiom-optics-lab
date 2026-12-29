/* ============================================================
   AXIOM | info.js — halaman Panduan & Tentang: daftar modul, ikon, kontak
   Isi halaman ada di index.html (Inggris: kunci html.gd-* / html.ab-* di lang/en.js).
   ============================================================ */
import {$} from './core.js';
import {MODULES,EXPS,EXPIDS,KONTAK} from './config.js';
import {icon} from './icons.js';
import {OPTICAL_ART} from './home.js';
import foto from './assets/pengembang.webp';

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
 'ab-sasaran':['flask','compass','chart'],'ab-fitur':['sliders','eye','table','book','check','ai']};
for(const id in CARD_ICONS)$(id).querySelectorAll('.doc-card').forEach((c,i)=>c.insertAdjacentHTML('afterbegin',`<span class="doc-ic">${icon(CARD_ICONS[id][i],20)}</span>`));

document.querySelector('.kt-nama span').innerHTML=`<img src="${foto}" alt="Riandra Izazi" width="132" height="132">`;

// kontak: kartu WhatsApp dan email, kotak pesan membuka aplikasi email di HP, Gmail di laptop (sering tanpa aplikasi email)
const KT={wa:{href:'https://wa.me/'+KONTAK.wa,teks:KONTAK.wa.replace(/^62(\d{3})(\d{4})(\d+)$/,'+62 $1-$2-$3')},
 email:{href:'mailto:'+KONTAK.email,teks:KONTAK.email,ic:'mail'}};
document.querySelectorAll('[data-kt]').forEach(a=>{const k=KT[a.dataset.kt];
 if(!k.teks){a.remove();return}
 a.href=k.href;a.querySelector('span').textContent=k.teks;
 a.insertAdjacentHTML('afterbegin',`<i class="doc-ic">${icon(k.ic||'wa',20)}</i>`)});
export function kirimEmail(e){
 e.preventDefault();
 const f=new FormData(e.target),su=encodeURIComponent('[AXIOM] '+f.get('perihal')),body=encodeURIComponent(f.get('pesan'));
 if(matchMedia('(pointer:coarse)').matches)open(`mailto:${KONTAK.email}?subject=${su}&body=${body}`,'_self');
 else open(`https://mail.google.com/mail/?view=cm&to=${KONTAK.email}&su=${su}&body=${body}`,'_blank','noopener');
}

// U+2060 setelah tanda hubung: "E-LKPD" tidak terpotong di ujung baris
document.querySelectorAll('.doc :is(p,li,dd)').forEach(e=>{if(e.innerHTML.includes('E-LKPD'))e.innerHTML=e.innerHTML.replaceAll('E-LKPD','E-\u2060LKPD')});
