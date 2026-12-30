/* ============================================================
   AXIOM | home.js — split hero, optical transitions, lab HUD & back nav
   ============================================================ */
import {$,sfx,store,toast,showOvl,hideOvl} from './core.js';
import {MODULES,EXPS} from './config.js';
import {S,l1} from './state.js';
import {icon} from './icons.js';
import {t,tr} from './i18n.js';
import {resetRun} from './engine.js';
import {fitScene} from './scene.js';
import {renderElkpd,hasElkpd,elkpdLeaveLab} from './elkpd.js';
import {syncMusic} from './music.js';
import {tutupPanel,setExp} from './uilab.js';

export const OPTICAL_ART={
 reflection:`<svg viewBox="0 0 220 220" fill="none">
  <line x1="20" y1="110" x2="198" y2="110" stroke="rgba(255,255,255,.22)" stroke-width="1" stroke-dasharray="4 4"/>
  <path d="M168 38 Q194 110 168 182" stroke="#E8F9FF" stroke-width="4" stroke-linecap="round"/>
  <path d="M174 44 L182 38 M179 66 L187 60 M182 88 L190 82 M183 110 L191 104 M182 132 L190 126 M179 154 L187 148 M174 176 L182 170" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>
  <g stroke="#42DAFF" stroke-width="2" stroke-linecap="round">
   <line x1="34" y1="56" x2="173" y2="56"/><polyline points="96,51 104,56 96,61"/>
   <line x1="34" y1="83" x2="179" y2="83"/><polyline points="96,78 104,83 96,88"/>
   <line x1="34" y1="137" x2="179" y2="137"/><polyline points="96,132 104,137 96,142"/>
   <line x1="34" y1="164" x2="173" y2="164"/><polyline points="96,159 104,164 96,169"/>
  </g>
  <g stroke="#7EE8FF" stroke-width="1.6" stroke-opacity=".85">
   <line x1="173" y1="56" x2="88" y2="134"/>
   <line x1="179" y1="83" x2="88" y2="122"/>
   <line x1="179" y1="137" x2="88" y2="98"/>
   <line x1="173" y1="164" x2="88" y2="86"/>
  </g>
  <circle cx="64" cy="110" r="2.8" fill="#8FB4E8"/>
  <text x="64" y="124" text-anchor="middle" fill="#8FB4E8" font-family="JetBrains Mono" font-size="9">C</text>
  <circle cx="118" cy="110" r="9" fill="rgba(255,212,112,.25)"/>
  <circle cx="118" cy="110" r="3.6" fill="#FFE08A"/>
  <text x="118" y="126" text-anchor="middle" fill="#FFE08A" font-family="JetBrains Mono" font-size="9.5" font-weight="600">F</text>
 </svg>`,
 refraction:`<svg viewBox="0 0 220 220" fill="none"><defs><linearGradient id="spB" gradientUnits="userSpaceOnUse" x1="83.0" y1="0" x2="165.3" y2="0"><stop stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <line x1="110" y1="24" x2="110" y2="196" stroke="rgba(255,255,255,.22)" stroke-width="1" stroke-dasharray="4 4"/>
  <polygon points="110,44 166,156 54,156" fill="rgba(167,139,250,.14)" stroke="#DDD6FE" stroke-width="2.6" stroke-linejoin="round"/>
  <g stroke-width=".8" stroke-linejoin="round"><path d="M83.0 98.0L135.9 95.8L201.0 106.9L199.5 120.2L137.2 98.4Z" fill="#ff0000" stroke="#ff0000"/><path d="M83.0 98.0L135.9 95.9L201.0 107.2L199.5 120.2L137.2 98.4Z" fill="#ff0000" stroke="#ff0000"/><path d="M83.0 98.0L136.0 96.0L201.0 107.4L199.5 120.2L137.2 98.4Z" fill="#ff0000" stroke="#ff0000"/><path d="M83.0 98.0L136.0 96.0L201.0 107.7L199.5 120.2L137.2 98.4Z" fill="#ff0000" stroke="#ff0000"/><path d="M83.0 98.0L136.0 96.1L200.9 108.0L199.5 120.2L137.2 98.4Z" fill="#ff1200" stroke="#ff1200"/><path d="M83.0 98.0L136.1 96.1L200.9 108.3L199.5 120.2L137.2 98.4Z" fill="#ff4a00" stroke="#ff4a00"/><path d="M83.0 98.0L136.1 96.2L200.9 108.6L199.5 120.2L137.2 98.4Z" fill="#ff7900" stroke="#ff7900"/><path d="M83.0 98.0L136.1 96.3L200.9 109.0L199.5 120.2L137.2 98.4Z" fill="#ffa500" stroke="#ffa500"/><path d="M83.0 98.0L136.2 96.3L200.9 109.3L199.5 120.2L137.2 98.4Z" fill="#ffce00" stroke="#ffce00"/><path d="M83.0 98.0L136.2 96.4L200.9 109.7L199.5 120.2L137.2 98.4Z" fill="#fff500" stroke="#fff500"/><path d="M83.0 98.0L136.3 96.5L200.8 110.1L199.5 120.2L137.2 98.4Z" fill="#e5ff00" stroke="#e5ff00"/><path d="M83.0 98.0L136.3 96.6L200.8 110.5L199.5 120.2L137.2 98.4Z" fill="#c0ff00" stroke="#c0ff00"/><path d="M83.0 98.0L136.3 96.7L200.8 111.0L199.5 120.2L137.2 98.4Z" fill="#99ff00" stroke="#99ff00"/><path d="M83.0 98.0L136.4 96.8L200.7 111.5L199.5 120.2L137.2 98.4Z" fill="#70ff00" stroke="#70ff00"/><path d="M83.0 98.0L136.4 96.9L200.7 112.0L199.5 120.2L137.2 98.4Z" fill="#43ff00" stroke="#43ff00"/><path d="M83.0 98.0L136.5 97.0L200.6 112.6L199.5 120.2L137.2 98.4Z" fill="#0dff00" stroke="#0dff00"/><path d="M83.0 98.0L136.6 97.1L200.6 113.2L199.5 120.2L137.2 98.4Z" fill="#00ff90" stroke="#00ff90"/><path d="M83.0 98.0L136.6 97.2L200.5 113.8L199.5 120.2L137.2 98.4Z" fill="#00f7ff" stroke="#00f7ff"/><path d="M83.0 98.0L136.7 97.4L200.4 114.5L199.5 120.2L137.2 98.4Z" fill="#00c4ff" stroke="#00c4ff"/><path d="M83.0 98.0L136.8 97.5L200.3 115.3L199.5 120.2L137.2 98.4Z" fill="#008dff" stroke="#008dff"/><path d="M83.0 98.0L136.8 97.7L200.2 116.1L199.5 120.2L137.2 98.4Z" fill="#0052ff" stroke="#0052ff"/><path d="M83.0 98.0L136.9 97.8L200.1 117.0L199.5 120.2L137.2 98.4Z" fill="#0007ff" stroke="#0007ff"/><path d="M83.0 98.0L137.0 98.0L199.9 118.0L199.5 120.2L137.2 98.4Z" fill="#4100ff" stroke="#4100ff"/><path d="M83.0 98.0L137.1 98.2L199.7 119.0L199.5 120.2L137.2 98.4Z" fill="#7000f4" stroke="#7000f4"/><path d="M83.0 98.0L137.2 98.4L199.5 120.2L199.5 120.2L137.2 98.4Z" fill="#8200cb" stroke="#8200cb"/></g>
  <g stroke-width="2.6" stroke-linecap="round"><line x1="26" y1="116" x2="83" y2="98" stroke="#fff"/><path d="M83.0 98.0L136.3 96.7L165.3 103.1" stroke="url(#spB)"/></g>
 </svg>`,
 diffraction:`<svg viewBox="0 0 220 220" fill="none">
  <g stroke="#FFB547" stroke-width="2" stroke-linecap="round">
   <line x1="28" y1="74" x2="84" y2="74"/><line x1="28" y1="110" x2="84" y2="110"/><line x1="28" y1="146" x2="84" y2="146"/>
  </g>
  <g stroke="#FFE3B0" stroke-width="3.2" stroke-linecap="round">
   <line x1="90" y1="42" x2="90" y2="66"/><line x1="90" y1="78" x2="90" y2="104"/>
   <line x1="90" y1="116" x2="90" y2="142"/><line x1="90" y1="154" x2="90" y2="178"/>
  </g>
  <g stroke="#FFD27A" stroke-width="1.7" fill="none">
   <path d="M98 84 A32 32 0 0 1 98 136"/>
   <path d="M108 66 A54 54 0 0 1 108 154"/>
   <path d="M118 48 A76 76 0 0 1 118 172"/>
  </g>
  <line x1="184" y1="38" x2="184" y2="182" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/>
  <circle cx="184" cy="110" r="4.5" fill="#FFD27A"/>
  <circle cx="184" cy="76" r="2.8" fill="#FFB547"/><circle cx="184" cy="144" r="2.8" fill="#FFB547"/>
 </svg>`,
 instruments:`<svg viewBox="0 0 220 220" fill="none">
  <line x1="22" y1="120" x2="200" y2="120" stroke="rgba(255,255,255,.22)" stroke-width="1" stroke-dasharray="4 4"/>
  <path d="M150 46 Q170 120 150 194 Q130 120 150 46Z" fill="rgba(65,232,165,.16)" stroke="#D1FAE5" stroke-width="2.6" stroke-linejoin="round"/>
  <line x1="112" y1="120" x2="112" y2="96" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>
  <line x1="58" y1="120" x2="58" y2="58" stroke="#41E8A5" stroke-width="2.4" stroke-dasharray="5 4" stroke-linecap="round"/>
  <g stroke="#6EE7B7" stroke-width="2" stroke-linecap="round">
   <line x1="112" y1="96" x2="150" y2="96"/><line x1="150" y1="96" x2="200" y2="140"/>
   <line x1="112" y1="96" x2="200" y2="148"/>
  </g>
  <g stroke="#6EE7B7" stroke-width="1.4" stroke-opacity=".6" stroke-dasharray="4 4">
   <line x1="150" y1="96" x2="58" y2="58"/><line x1="112" y1="96" x2="58" y2="58"/>
  </g>
  <path d="M176 120 Q186 111 196 120 Q186 129 176 120Z" stroke="#FFFFFF" stroke-width="1.6"/>
  <circle cx="183" cy="120" r="3" fill="#41E8A5"/>
  <circle cx="122" cy="120" r="3" fill="#FFE08A"/>
  <text x="122" y="136" text-anchor="middle" fill="#FFE08A" font-family="JetBrains Mono" font-size="9.5" font-weight="600">F</text>
 </svg>`,
 interference:`<svg viewBox="0 0 220 220" fill="none">
  <g stroke="#FDE68A" stroke-width="3" stroke-linecap="round">
   <line x1="68" y1="42" x2="68" y2="82"/><line x1="68" y1="96" x2="68" y2="124"/><line x1="68" y1="138" x2="68" y2="178"/>
  </g>
  <g stroke="#FBBF24" stroke-width="1.5" stroke-opacity=".85">
   <path d="M74 68 A30 30 0 0 1 74 110"/><path d="M82 52 A50 50 0 0 1 82 126"/><path d="M90 36 A72 72 0 0 1 90 142"/>
   <path d="M74 110 A30 30 0 0 1 74 152"/><path d="M82 94 A50 50 0 0 1 82 168"/><path d="M90 78 A72 72 0 0 1 90 184"/>
  </g>
  <line x1="178" y1="38" x2="178" y2="182" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/>
  <line x1="178" y1="101" x2="178" y2="119" stroke="#FDE68A" stroke-width="4" stroke-linecap="round"/>
  <line x1="178" y1="74" x2="178" y2="86" stroke="#FBBF24" stroke-width="3" stroke-linecap="round"/>
  <line x1="178" y1="134" x2="178" y2="146" stroke="#FBBF24" stroke-width="3" stroke-linecap="round"/>
 </svg>`
};

const HERO_DATA={
 reflection:{
  field:'Optika Geometri',
  title:'Pemantulan<br><span>Cahaya</span>',
  desc:'Kenapa bayanganmu di cermin tampak terbalik? Cari tahu lewat 3 percobaan: cermin datar, cermin cekung, dan cermin cembung.',
  cta:'Mulai Bereksperimen'
 },
 refraction:{
  field:'Optika Geometri',
  title:'Pembiasan<br><span>Cahaya</span>',
  desc:'Mengapa sedotan terlihat patah di dalam gelas berisi air? Amati pembiasan, dispersi prisma, dan lensa.',
  cta:'Mulai Bereksperimen'
 },
 instruments:{
  field:'Optika Geometri',
  title:'Alat<br><span>Optik</span>',
  desc:'Bagaimana lup, mikroskop, dan teropong membuat benda tampak lebih besar? Selidiki juga kamera obscura.',
  cta:'Mulai Bereksperimen'
 },
 diffraction:{
  field:'Optika Fisis',
  title:'Kisi<br><span>Difraksi</span>',
  desc:'Bagaimana celah sempit mengubah laser menjadi pola terang-gelap? Selidiki celah tunggal, kisi, dan spektrometer.',
  cta:'Mulai Bereksperimen'
 },
 interference:{
  field:'Optika Fisis',
  title:'Interferensi<br><span>Cahaya</span>',
  desc:'Apa yang terjadi ketika dua gelombang cahaya bertemu? Selidiki celah ganda Young, lapisan tipis, dan cincin Newton.',
  cta:'Mulai Bereksperimen'
 }
};
tr(HERO_DATA);

const N=MODULES.length;
let curIdx=0,switchT=null;

export function syncModePill(){
 const isGuided=S.appMode==='guided';
 const labPill=$('labModePill'),labLbl=$('labModeLbl');
 if(labPill&&labLbl){
  labPill.classList.toggle('guided',isGuided);
  labLbl.textContent=isGuided?'LKPD':'Bebas';
 }
}

function syncLabIndicators(){
 const activeLaser=document.querySelector('#laserList .mi.on');
 const dot=$('topLaserDot'),lbl=$('topLaserLbl');
 if(activeLaser&&dot&&lbl){
  const rawName=activeLaser.querySelector('b')?.textContent.trim()||'';
  const shortName=rawName.split(' ')[0]||'Laser';
  const c=l1();
  dot.style.background=c;
  dot.style.boxShadow=`0 0 9px ${c}`;
  if(lbl.textContent!==shortName)lbl.textContent=shortName;
 }
}

function syncDrawerLayout(){
 const isOpen=Boolean($('pDrawer')?.classList.contains('open'));
 document.body.classList.toggle('lab-drawer-open',isOpen);
 $('btnRailParam')?.classList.toggle('on',isOpen);
}

window.toggleLeftDrawer=function(){
 const dr=$('pDrawer');
 if(!dr)return;
 document.querySelectorAll('.pop.show').forEach(p=>p.classList.remove('show'));
 dr.classList.toggle('open');
 syncDrawerLayout();
 sfx.click();
};

window.closeLeftDrawer=function(){
 const dr=$('pDrawer');
 if(!dr)return;
 dr.classList.remove('open');
 syncDrawerLayout();
 sfx.click();
};

// Carousel kartu vertikal: modul aktif jadi latar + teks hero, kartu = modul-modul berikutnya (urut melingkar)
function buildRail(){
 const rail=$('modGrid');
 if(!rail)return;
 rail.innerHTML=Array.from({length:N-1},(_,k)=>{
  const idx=(curIdx+1+k)%N,mod=MODULES[idx];
  return `
   <button class="mod-card" data-mod-idx="${idx}" style="--mc-pm:${mod.pm};--mc-p1:${mod.p1};--k:${k}">
    <span class="mc-art">${OPTICAL_ART[mod.orb]||''}</span>
    <span class="mc-body">
     <i class="mc-bar"></i>
     <span class="mc-num">${mod.tag}</span>
     <b>${mod.name}</b>
    </span>
   </button>`;
 }).join('');
 rail.scrollLeft=0;
 rail.querySelectorAll('.mod-card').forEach(card=>{
  card.onclick=()=>{
   const idx=+card.dataset.modIdx;
   expandFrom(card,idx);
   setMod(idx);
   sfx.click();
   // HP: kartu ada di bawah hero, jadi tampilkan hero yang baru berganti
   if(innerWidth<=960)$('home').scrollTo({top:0,behavior:'smooth'}); // scrollIntoView ikut menggeser ke samping
  };
 });
}

export function buildCarousel(){
 syncModePill();
 renderShowcase(true,1);
}

function renderShowcase(instant,dir=1){
 const m=MODULES[curIdx];
 const info=HERO_DATA[m.orb]||HERO_DATA.reflection;
 const homeEl=$('home');
 homeEl.style.setProperty('--hm-pm',m.pm);
 homeEl.style.setProperty('--hm-p1',m.p1);
 homeEl.style.setProperty('--hm-p2',m.p2);
 homeEl.style.setProperty('--dir',String(dir));

 const hero=$('heroStage');
 const applyContent=()=>{
  $('heroTag').textContent=`${m.tag} · ${info.field}`;
  $('heroTitle').innerHTML=info.title||m.name;
  $('heroDesc').textContent=info.desc||m.desc;
  const cta=$('hpStartBtn');
  cta.classList.toggle('locked',!m.live);
  $('hpStartTxt').textContent=m.live?(info.cta||'Mulai Bereksperimen'):'Segera Hadir';
  $('hpStartIco').innerHTML=icon(m.live?'arrowRight':'lock',15);
 };

 buildRail();
 if(instant){
  applyContent();
 }else{
  clearTimeout(switchT);
  hero.classList.remove('prep');
  hero.classList.add('out');
  switchT=setTimeout(()=>{
   applyContent();
   hero.classList.remove('out');
   hero.classList.add('prep');
   void hero.offsetWidth;
   hero.classList.remove('prep');
  },185);
 }

 $('hpNum').textContent=String(curIdx+1).padStart(2,'0');
 $('hpTotal').textContent=String(N).padStart(2,'0');
 $('hpProg').style.width=`${(curIdx+1)/N*100}%`;
 scheduleAuto();
}

// Putar otomatis: pindah ke modul berikutnya tiap 3 detik; hitungan diulang setiap kali modul berganti (juga saat dipilih manual).
const AUTO_MS=3000;
let autoT=null,railHover=false;
function scheduleAuto(){
 clearTimeout(autoT);
 autoT=setTimeout(()=>{
  const busy=!$('home').classList.contains('on')||$('home').dataset.page!=='exp'||document.hidden||railHover||document.querySelector('.ovl.show')
   ||matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(busy)return scheduleAuto();
  const next=(curIdx+1)%N;
  expandFrom(document.querySelector(`#modGrid .mod-card[data-mod-idx="${next}"]`),next);
  setMod(next);
 },AUTO_MS);
}
// jeda selama kursor di atas kartu/kontrol, supaya kartu tidak berpindah saat hendak diklik
const railSec=document.querySelector('.hp-rail-sec');
railSec?.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')railHover=true});
railSec?.addEventListener('pointerleave',()=>{railHover=false});

// Kartu modul "membuka": warna modul membesar dari kartu/tombol asal sampai memenuhi layar, lalu memudar ke latar.
function expandFrom(src,idx){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const W=innerWidth,H=innerHeight,m=MODULES[idx];
 let r=src?.getBoundingClientRect();
 // asal di luar layar (mis. kartu di bawah pada HP, atau tombol keyboard) → mulai dari tengah
 if(!r||r.bottom<0||r.top>H||!r.width)r={left:W/2-40,right:W/2+40,top:H/2-40,bottom:H/2+40};
 const el=document.createElement('div');
 el.className='mod-expand';
 el.style.setProperty('--x-pm',m.pm);el.style.setProperty('--x-p1',m.p1);
 $('home').appendChild(el);
 const from=`inset(${r.top}px ${W-r.right}px ${H-r.bottom}px ${r.left}px round 16px)`,to='inset(0px 0px 0px 0px round 0px)';
 el.animate([{clipPath:from,opacity:1},{clipPath:to,opacity:1,offset:.55},{clipPath:to,opacity:0}],
  {duration:1150,easing:'cubic-bezier(.65,0,.35,1)'}).onfinish=()=>el.remove();
}

export function setMod(idx){
 const next=((idx%N)+N)%N;
 const dir=next>=curIdx?1:-1;
 curIdx=next;
 renderShowcase(false,dir);
}
export function applyCar(){renderShowcase(true,1)}
export function jumpMod(i){if(i!==curIdx&&MODULES[i])moveMod(i-curIdx)}
export function moveMod(d,src){
 const next=((curIdx+d)%N+N)%N;
 expandFrom(src||document.querySelector(`#modGrid .mod-card[data-mod-idx="${next}"]`),next);
 curIdx=next;
 renderShowcase(false,d>=0?1:-1);
 sfx.click();
}

export function enterActiveMod(){modEnter(curIdx)}
export function modEnter(ri){
 const m=MODULES[ri];
 if(!m||!m.live){toast(t('Modul {m} sedang dalam tahap pengembangan',{m:m?m.name:''}));return}
 curIdx=ri;
 if(window.setModule)window.setModule(ri,true);
 askMode();
}

// tombol "Buka percobaan" di AXIOM AI: langsung ke lab, mode bebas
export function openExp(id){curIdx=EXPS[id].mod;setExp(id,true);applyCar();chooseMode('free')}

/* ---------- ROUTING & RIWAYAT BACK (APLIKASI, HP & PC) ---------- */
let layerPushed=false,ignorePop=false;

function hasOpenLayer(){
 const isMobileDrawer=window.innerWidth<=960 && $('pDrawer')?.classList.contains('open');
 return Boolean(
  document.querySelector('.ovl.show')||
  isMobileDrawer||
  $('panel')?.classList.contains('open')||
  document.querySelector('.pop.show')
 );
}

function closeTopLayer(){
 const openOvl=document.querySelector('.ovl.show');
 if(openOvl){hideOvl(openOvl.id);layerPushed=false;return true}
 const drawer=$('pDrawer');
 if(window.innerWidth<=960 && drawer?.classList.contains('open')){
  drawer.classList.remove('open');syncDrawerLayout();layerPushed=false;return true;
 }
 const panel=$('panel');
 if(panel?.classList.contains('open')){panel.classList.remove('open');layerPushed=false;return true}
 const openPop=document.querySelector('.pop.show');
 if(openPop){openPop.classList.remove('show');layerPushed=false;return true}
 return false;
}

function closeAllLayers(){
 document.querySelectorAll('.ovl.show').forEach(el=>hideOvl(el.id));
 $('panel')?.classList.remove('open');
 document.querySelectorAll('.pop.show').forEach(el=>el.classList.remove('show'));
 if(window.innerWidth<=960){
  $('pDrawer')?.classList.remove('open');
  syncDrawerLayout();
 }
 layerPushed=false;
}

const layerObserver=new MutationObserver(()=>{
 syncDrawerLayout();
 syncLabIndicators();
 const open=hasOpenLayer();
 if(open && !layerPushed){
  layerPushed=true;
  history.pushState({axiomLayer:1},'',location.href);
 }else if(!open&&layerPushed){
  layerPushed=false;
  // lapisan ditutup lewat UI: buang entri riwayatnya agar tombol Back tidak "kosong"
  if(history.state&&history.state.axiomLayer){ignorePop=true;history.back()}
 }
});
layerObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});

export function enterLab(){
 if(window.setModule&&S.mod!==curIdx)window.setModule(curIdx,true);
 show('lab');
 if(location.hash!=='#/lab')location.hash='#/lab';
}

export function goHome(){
 sfx.click();
 closeAllLayers();
 if(location.hash==='#/lab'){
  location.hash='#/';
 }
 show(PAGES[location.hash]||'exp');
}

// lapisan latar (nebula) lebih lebar dari layar; overflow-x:hidden masih bisa tergeser lewat fokus/anchor → kunci ke 0
$('home').addEventListener('scroll',e=>{if(e.target.scrollLeft)e.target.scrollLeft=0});
// Halaman di dalam beranda (header sama): #/ = Eksperimen, #/ai, #/panduan, #/tentang
const PAGES={'#/ai':'ai','#/panduan':'panduan','#/tentang':'tentang','#/lkpd':'lkpd'};
export function route(){
 show(location.hash==='#/lab'?'lab':PAGES[location.hash]||'exp');
}

/* ---------- TRANSISI ANTARHALAMAN (View Transitions API; gaya di styles.css) ----------
   Halaman memudar lalu muncul dari kabur ke tajam seperti lensa mencari fokus.
   Browser tanpa API ini, atau pengguna dengan "kurangi gerakan", berpindah langsung. */
let shown=null,vt=null;
function show(page){
 const draw=()=>page==='lab'?_showLab():_showHome(page),from=shown;
 // goHome/enterLab memanggil show() lalu hashchange memanggilnya lagi untuk halaman yang sama
 if(page===from){if(!vt)draw();return}
 shown=page;
 if(!from||!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){draw();return}
 const cur=vt=document.startViewTransition(()=>{if(shown===page)draw()}); // halaman lain sudah diminta sebelum sempat tampil → lewati
 cur.ready.catch(()=>{}); // transisi dilewati (tab tersembunyi / diganti transisi baru)
 cur.finished.catch(()=>{}).then(()=>{if(vt===cur)vt=null});
}

function _showLab(){
 closeAllLayers();
 $('home').classList.remove('on');$('lab').classList.add('on');
 syncMusic();
 tutupPanel();
 syncDrawerLayout();
 syncLabIndicators();
 syncModePill();
 fitScene();resetRun(true);
}

// penanda halaman aktif; di HP bola navbar melompat dari menu lama (--j) ke menu baru (--i), gerakannya di styles.css (.hop)
function navTo(page){
 const nav=document.querySelector('.hp-nav'),links=[...nav.querySelectorAll('.nav-link')];
 const j=links.findIndex(a=>a.classList.contains('on')),i=links.findIndex(a=>a.dataset.page===page);
 if(i===j)return; // show() bisa menggambar halaman yang sama dua kali; lompatannya jangan terpotong
 links.forEach((a,n)=>{a.classList.toggle('on',n===i);a.classList.toggle('was',n===j&&n!==i);n===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(i<0)return;
 nav.style.setProperty('--i',i);nav.style.setProperty('--j',j<0?i:j);
 nav.classList.remove('hop');
 if(j>=0){void nav.offsetWidth;nav.classList.add('hop')}
}
function _showHome(page='exp'){
 closeAllLayers();
 const home=$('home');
 if(home.dataset.page!==page){home.dataset.page=page;home.scrollTop=0;document.querySelector(`[data-pg="${page}"] .doc`)?.scrollTo(0,0)}
 navTo(page);
 elkpdLeaveLab(); // mode khusus lab dari E-LKPD (cermin misterius, noise, pengamat) berakhir saat keluar lab
 if(page==='lkpd')renderElkpd();
 if(page==='ai'&&matchMedia('(hover:hover)').matches)setTimeout( /* di HP keyboard baru muncul saat kotaknya diketuk */()=>$('homeChat')?.querySelector('textarea')?.focus({preventScroll:true}),60);
 $('pDrawer')?.classList.remove('open');
 syncDrawerLayout();
 const ikutLab=page==='lkpd'||$('lab').classList.contains('on'); // antarhalaman beranda, modul (dan warnanya) tetap yang terakhir dipilih
 $('lab').classList.remove('on');$('home').classList.add('on');
 syncMusic();
 if(ikutLab&&typeof S.mod==='number'&&S.mod!==curIdx&&MODULES[S.mod]){
  curIdx=S.mod;
  renderShowcase(true,1);
 }
 resetRun(true);
}

addEventListener('popstate',()=>{
 if(ignorePop){ignorePop=false;return}
 if(closeTopLayer())return;
 route();
});

addEventListener('hashchange',()=>{
 if(hasOpenLayer())closeAllLayers();
 route();
});

/* ---------- PEMILIH MODE ---------- */
export function chooseMode(m){
 S.appMode=m;store.set('mode',m);hideOvl('ovlMode');
 syncModePill();
 dispatchEvent(new Event('axiom:data-changed'));
 // modul yang punya E-LKPD: mode terbimbing membuka halaman E-LKPD, bukan langsung lab
 if(m==='guided'&&hasElkpd(curIdx)&&!$('lab').classList.contains('on')){
  if(window.setModule&&S.mod!==curIdx)window.setModule(curIdx,true);
  location.hash='#/lkpd';return}
 if(!$('lab').classList.contains('on'))enterLab();
 else toast(m==='guided'?'Mode Pembelajaran Terbimbing (LKPD) aktif':'Mode Eksperimen Bebas aktif');
}
export function askMode(){
 $('ovlMode').style.setProperty('--acc',MODULES[S.mod].pm); // warna modul, bukan warna laser
 showOvl('ovlMode');
 modeWin.focus()} // awal netral: sorotan = fokus, jadi belum ada kartu yang menyala
const modeWin=document.querySelector('.md-win'),modeBtns=[...modeWin.querySelectorAll('.mode-choice')];
modeWin.onkeydown=e=>{
 const i=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key);
 if(i>=0){e.preventDefault();e.stopPropagation();modeBtns[i>>1].focus()}};
modeBtns.forEach(b=>{
 // pointermove, bukan pointerenter: jendela yang muncul di bawah kursor diam tidak ikut menyala
 b.onpointermove=e=>{if((e.movementX||e.movementY)&&document.activeElement!==b)b.focus()};
 b.onpointerleave=()=>{if(document.activeElement===b)modeWin.focus()};
});

/* Pantau perubahan telemetri #tcol agar kapsul atas selalu sinkron */
const tcolEl=$('tcol');
if(tcolEl){
 new MutationObserver(()=>syncLabIndicators()).observe(tcolEl,{childList:true,subtree:true,characterData:true});
}

/* Tutup popover Percobaan / Laser saat klik di luar rail kiri & kapsul atas */
document.addEventListener('click',e=>{
 if(!e.target.closest('.pop')&&!e.target.closest('#labLeftRail')&&!e.target.closest('#labTopHud')){
  document.querySelectorAll('.pop.show').forEach(p=>p.classList.remove('show'));
 }
});


/* partikel bintang homepage */
const fx=$('hpStars'),fctx=fx.getContext('2d');let pts=[];
function fitFx(){fx.width=innerWidth;fx.height=innerHeight;
 pts=Array.from({length:85},()=>({x:Math.random()*fx.width,y:Math.random()*fx.height,
  r:Math.random()*1.3+.35,s:Math.random()*9+3,ph:Math.random()*7}))}
fitFx();addEventListener('resize',fitFx);
(function fxLoop(now){if($('home').classList.contains('on')){
 fctx.clearRect(0,0,fx.width,fx.height);const t=(now||0)/1000;
 pts.forEach(p=>{p.y-=p.s/60;if(p.y<-4)p.y=fx.height+4;
  fctx.fillStyle=`rgba(170,205,255,${.16+.26*Math.abs(Math.sin(t*.8+p.ph))})`;
  fctx.beginPath();fctx.arc(p.x,p.y,p.r,0,7);fctx.fill()})}
 requestAnimationFrame(fxLoop)})();