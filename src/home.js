/* ============================================================
   AXIOM | home.js — split hero, optical transitions, lab HUD & back nav
   ============================================================ */
import {$,sfx,store,toast,showOvl,hideOvl} from './core.js';
import {MODULES} from './config.js';
import {S,l1} from './state.js';
import {icon} from './icons.js';
import {t,tr} from './i18n.js';
import {resetRun} from './engine.js';
import {fitScene} from './scene.js';

const OPTICAL_ART={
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
 refraction:`<svg viewBox="0 0 220 220" fill="none">
  <line x1="110" y1="24" x2="110" y2="196" stroke="rgba(255,255,255,.22)" stroke-width="1" stroke-dasharray="4 4"/>
  <polygon points="110,44 166,156 54,156" fill="rgba(167,139,250,.14)" stroke="#DDD6FE" stroke-width="2.6" stroke-linejoin="round"/>
  <line x1="26" y1="116" x2="83" y2="98" stroke="#C4B5FD" stroke-width="2.4" stroke-linecap="round"/>
  <line x1="83" y1="98" x2="139" y2="104" stroke="#E9D5FF" stroke-width="2.2"/>
  <line x1="139" y1="104" x2="194" y2="134" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round"/>
  <line x1="139" y1="104" x2="190" y2="148" stroke="#F472B6" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="83" cy="98" r="3.2" fill="#FFF"/>
  <circle cx="139" cy="104" r="3.2" fill="#FFF"/>
 </svg>`,
 diffraction:`<svg viewBox="0 0 220 220" fill="none">
  <g stroke="#34D399" stroke-width="2" stroke-linecap="round">
   <line x1="28" y1="74" x2="84" y2="74"/><line x1="28" y1="110" x2="84" y2="110"/><line x1="28" y1="146" x2="84" y2="146"/>
  </g>
  <g stroke="#D1FAE5" stroke-width="3.2" stroke-linecap="round">
   <line x1="90" y1="42" x2="90" y2="66"/><line x1="90" y1="78" x2="90" y2="104"/>
   <line x1="90" y1="116" x2="90" y2="142"/><line x1="90" y1="154" x2="90" y2="178"/>
  </g>
  <g stroke="#6EE7B7" stroke-width="1.7" fill="none">
   <path d="M98 84 A32 32 0 0 1 98 136"/>
   <path d="M108 66 A54 54 0 0 1 108 154"/>
   <path d="M118 48 A76 76 0 0 1 118 172"/>
  </g>
  <line x1="184" y1="38" x2="184" y2="182" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/>
  <circle cx="184" cy="110" r="4.5" fill="#6EE7B7"/>
  <circle cx="184" cy="76" r="2.8" fill="#34D399"/><circle cx="184" cy="144" r="2.8" fill="#34D399"/>
 </svg>`,
 instruments:`<svg viewBox="0 0 220 220" fill="none">
  <line x1="22" y1="120" x2="200" y2="120" stroke="rgba(255,255,255,.22)" stroke-width="1" stroke-dasharray="4 4"/>
  <path d="M150 46 Q170 120 150 194 Q130 120 150 46Z" fill="rgba(255,181,71,.16)" stroke="#FFE3B0" stroke-width="2.6" stroke-linejoin="round"/>
  <line x1="112" y1="120" x2="112" y2="96" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>
  <line x1="58" y1="120" x2="58" y2="58" stroke="#FFB547" stroke-width="2.4" stroke-dasharray="5 4" stroke-linecap="round"/>
  <g stroke="#FFD27A" stroke-width="2" stroke-linecap="round">
   <line x1="112" y1="96" x2="150" y2="96"/><line x1="150" y1="96" x2="200" y2="140"/>
   <line x1="112" y1="96" x2="200" y2="148"/>
  </g>
  <g stroke="#FFD27A" stroke-width="1.4" stroke-opacity=".6" stroke-dasharray="4 4">
   <line x1="150" y1="96" x2="58" y2="58"/><line x1="112" y1="96" x2="58" y2="58"/>
  </g>
  <path d="M176 120 Q186 111 196 120 Q186 129 176 120Z" stroke="#FFFFFF" stroke-width="1.6"/>
  <circle cx="183" cy="120" r="3" fill="#FFB547"/>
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
  title:'Pemantulan<br><span>Cahaya</span>',
  desc:'Kenapa bayanganmu di cermin tampak terbalik? Cari tahu lewat 3 percobaan: cermin datar, cermin cekung, dan cermin cembung.',
  pills:[
   {ico:'flask',txt:'3 percobaan'},
   {ico:'clock',txt:'±30 menit'},
   {ico:'ray',txt:'Gambar sinar interaktif'},
   {ico:'table',txt:'Tabel data'}
  ],
  cta:'Mulai Bereksperimen',
  fTop:{sym:'θ',eq:'θᵢ = θᵣ',sub:'Hukum pemantulan cahaya'},
  fBot:{sym:'f',eq:'f = R / 2',sub:'Titik fokus cermin lengkung'}
 },
 refraction:{
  title:'Pembiasan<br><span>Cahaya</span>',
  desc:'Mengapa sedotan terlihat patah di dalam gelas berisi air? Amati pembelokan sinar lintas medium, dispersi prisma, hingga lensa optik.',
  pills:[
   {ico:'flask',txt:'4 percobaan'},
   {ico:'refract',txt:'Hukum Snellius & TIR'},
   {ico:'ray',txt:'Dispersi prisma'},
   {ico:'table',txt:'Lensa cembung & cekung'}
  ],
  cta:'Mulai Bereksperimen',
  fTop:{sym:'n',eq:'n₁ sin θ₁ = n₂ sin θ₂',sub:'Hukum pembiasan Snellius'},
  fBot:{sym:'θc',eq:'sin θc = n₂ / n₁',sub:'Syarat sudut kritis TIR'}
 },
 instruments:{
  title:'Alat<br><span>Optik</span>',
  desc:'Bagaimana lup, mikroskop, dan teropong membuat benda tampak lebih besar, dan bagaimana lubang jarum membentuk bayangan? Selidiki perbesaran anguler, akomodasi mata, dan ketajaman kamera obscura.',
  pills:[
   {ico:'flask',txt:'4 percobaan'},
   {ico:'magnifier',txt:'Lup sampai kamera obscura'},
   {ico:'ray',txt:'Akomodasi mata'},
   {ico:'chart',txt:'Grafik perbesaran'}
  ],
  cta:'Mulai Bereksperimen',
  fTop:{sym:'M',eq:'M = Sn / f + 1',sub:'Lup, akomodasi maksimum'},
  fBot:{sym:'Sn',eq:'Sn = 25 cm',sub:'Titik dekat mata normal'}
 },
 diffraction:{
  title:'Kisi<br><span>Difraksi</span>',
  desc:'Bagaimana celah mikroskopis memecah berkas laser menjadi pola terang-gelap? Eksplorasi difraksi celah tunggal, kisi monokromatik, dan spektrometer.',
  pills:[
   {ico:'flask',txt:'3 percobaan'},
   {ico:'diffract',txt:'Konstanta kisi d = 1/N'},
   {ico:'chart',txt:'Profil intensitas I(y)'},
   {ico:'table',txt:'Spektrometer dispersi'}
  ],
  cta:'Mulai Bereksperimen',
  fTop:{sym:'d',eq:'d sin θ = m λ',sub:'Syarat maksimum difraksi'},
  fBot:{sym:'N',eq:'d = 1 / N',sub:'Jarak antar celah kisi'}
 },
 interference:{
  title:'Interferensi<br><span>Cahaya</span>',
  desc:'Apa yang terjadi ketika dua gelombang cahaya koheren saling bertemu? Eksplorasi celah ganda Young, lapisan tipis anti-refleksi, dan cincin Newton.',
  pills:[
   {ico:'flask',txt:'3 percobaan'},
   {ico:'interfere',txt:'Celah ganda Young'},
   {ico:'ray',txt:'Lapisan tipis'},
   {ico:'table',txt:'Cincin Newton'}
  ],
  cta:'Mulai Bereksperimen',
  fTop:{sym:'Δy',eq:'Δy = λ L / d',sub:'Jarak antar pita terang'},
  fBot:{sym:'rₘ',eq:'rₘ = √(m λ R / n)',sub:'Jari-jari cincin Newton'}
 }
};
tr(HERO_DATA);

const MOD_ICONS={reflection:'mirrorFlat',refraction:'refract',instruments:'magnifier',diffraction:'diffract',interference:'interfere'};
const N=MODULES.length;
let curIdx=0,switchT=null;

export function syncModePill(){
 const isGuided=S.appMode==='guided';
 const hpPill=$('hpModePill'),hpLbl=$('hpModeLbl');
 if(hpPill&&hpLbl){
  hpPill.classList.toggle('guided',isGuided);
  hpLbl.textContent=isGuided?'Mode LKPD':'Mode Bebas';
 }
 const labPill=$('labModePill'),labLbl=$('labModeLbl');
 if(labPill&&labLbl){
  labPill.classList.toggle('guided',isGuided);
  labLbl.textContent=isGuided?'LKPD':'Bebas';
 }
}

function syncLabIndicators(){
 const activeExp=document.querySelector('#expList .mi.on b');
 const sub=$('labSubTitle');
 if(activeExp&&sub){
  const nextTitle=activeExp.textContent.trim();
  if(sub.textContent!==nextTitle)sub.textContent=nextTitle;
 }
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

window.toggleResultCard=function(){
 const card=$('liveResultPanel'),btn=$('btnMinResult');
 if(!card||!btn)return;
 const isMin=card.classList.toggle('min');
 btn.textContent=isMin?'+':'−';
 sfx.click();
};

function buildBottomDock(){
 const grid=$('modGrid');
 if(!grid)return;
 const liveCount=MODULES.filter(m=>m.live).length;
 $('dockCount').textContent=t('{n} dari {N} modul tersedia',{n:liveCount,N});

 grid.innerHTML=MODULES.map((mod,idx)=>{
  const num=String(idx+1).padStart(2,'0');
  const stText=mod.live?(idx===curIdx?'Tersedia · sedang dibuka':'Tersedia'):'Segera hadir';
  return `
   <button class="mod-card ${idx===curIdx?'on':''}" data-mod-idx="${idx}" style="--mc-pm:${mod.pm}">
    <span class="mc-ico">${icon(MOD_ICONS[mod.orb]||'axiom',18)}</span>
    <span class="mc-body">
     <span class="mc-num">${num}</span>
     <b>${mod.name}</b>
     <span class="mc-st ${mod.live?'live':''}"><i></i><span>${stText}</span></span>
    </span>
   </button>`;
 }).join('');

 grid.querySelectorAll('.mod-card').forEach(card=>{
  card.onclick=()=>{
   const idx=+card.dataset.modIdx;
   if(idx===curIdx){
    if(MODULES[idx].live)modEnter(idx);
    else toast(t('Modul {m} sedang dalam tahap pengembangan',{m:MODULES[idx].name}));
   }else{
    expandFrom(card,idx);
    setMod(idx);
    sfx.click();
    // HP: kartu ada di bawah hero, jadi tampilkan hero yang baru berganti
    if(innerWidth<=960)$('heroStage').scrollIntoView({behavior:'smooth'});
   }
  };
 });
}

export function buildCarousel(){
 buildBottomDock();
 syncModePill();
 renderShowcase(true,1);
}

function triggerOpticalFX(){
 const pulse=$('orbPulseWave'),orb=$('opticOrb'),sweep=$('opticSweep'),svg=$('opticSvg');
 [pulse,orb,sweep,svg].forEach(el=>{
  if(!el)return;
  el.classList.remove('fire','morphing','ignite');
  void el.offsetWidth;
 });
 if(pulse)pulse.classList.add('fire');
 if(orb)orb.classList.add('morphing');
 if(sweep)sweep.classList.add('fire');
 if(svg)svg.classList.add('ignite');
}

function renderShowcase(instant,dir=1){
 const m=MODULES[curIdx];
 const info=HERO_DATA[m.orb]||HERO_DATA.reflection;
 const homeEl=$('home');
 homeEl.style.setProperty('--hm-pm',m.pm);
 homeEl.style.setProperty('--hm-p1',m.p1);
 homeEl.style.setProperty('--hm-p2',m.p2);
 homeEl.style.setProperty('--dir',String(dir));

 const hero=$('heroStage'),fcTop=$('fcTop'),fcBot=$('fcBot');
 const applyContent=()=>{
  $('heroTitle').innerHTML=info.title||m.name;
  $('heroDesc').textContent=info.desc||m.desc;

  $('heroPills').innerHTML=(info.pills||[]).map(p=>`
   <span class="hp-pill">${icon(p.ico,13)}<span>${p.txt}</span></span>`).join('');

  const cta=$('hpStartBtn');
  cta.classList.toggle('locked',!m.live);
  $('hpStartTxt').textContent=m.live?(info.cta||'Mulai Bereksperimen'):'Segera Hadir';
  $('hpStartIco').innerHTML=icon(m.live?'arrowRight':'lock',15);

  $('opticSvg').innerHTML=OPTICAL_ART[m.orb]||OPTICAL_ART.reflection;

  if(info.fTop){
   $('fcTopSym').textContent=info.fTop.sym;
   $('fcTopEq').textContent=info.fTop.eq;
   $('fcTopSub').textContent=info.fTop.sub;
  }
  if(info.fBot){
   $('fcBotSym').textContent=info.fBot.sym;
   $('fcBotEq').textContent=info.fBot.eq;
   $('fcBotSub').textContent=info.fBot.sub;
  }
 };

 if(instant){
  applyContent();
 }else{
  clearTimeout(switchT);
  hero.classList.remove('prep');
  hero.classList.add('out');
  if(fcTop)fcTop.classList.add('card-out');
  if(fcBot)fcBot.classList.add('card-out');
  triggerOpticalFX();

  switchT=setTimeout(()=>{
   applyContent();
   hero.classList.remove('out');
   hero.classList.add('prep');
   void hero.offsetWidth;
   hero.classList.remove('prep');
   if(fcTop)fcTop.classList.remove('card-out');
   if(fcBot)setTimeout(()=>fcBot.classList.remove('card-out'),70);
  },185);
 }

 $('hpNum').textContent=String(curIdx+1).padStart(2,'0');
 $('hpTotal').textContent=String(N).padStart(2,'0');
 $('hpProg').style.width=`${(curIdx+1)/N*100}%`;

 document.querySelectorAll('#modGrid .mod-card').forEach((card,i)=>{
  const active=i===curIdx;
  card.classList.toggle('on',active);
  const stLabel=card.querySelector('.mc-st span');
  if(stLabel&&MODULES[i].live){
   stLabel.textContent=active?'Tersedia · sedang dibuka':'Tersedia';
  }
 });
}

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
 showOvl('ovlMode');
}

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
 _showLab();
 if(location.hash!=='#/lab')location.hash='#/lab';
}

export function goHome(){
 sfx.click();
 closeAllLayers();
 if(location.hash==='#/lab'){
  location.hash='#/';
 }
 _showHome();
}

export function route(){
 if(location.hash==='#/lab')_showLab();else _showHome();
}

function _showLab(){
 closeAllLayers();
 $('home').classList.remove('on');$('lab').classList.add('on');
 $('pDrawer')?.classList.remove('open');
 syncDrawerLayout();
 syncLabIndicators();
 syncModePill();
 fitScene();resetRun(true);
}

function _showHome(){
 closeAllLayers();
 $('pDrawer')?.classList.remove('open');
 syncDrawerLayout();
 $('lab').classList.remove('on');$('home').classList.add('on');
 if(typeof S.mod==='number'&&S.mod!==curIdx&&MODULES[S.mod]){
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
 if(!$('lab').classList.contains('on'))enterLab();
 else toast(m==='guided'?'Mode Pembelajaran Terbimbing (LKPD) aktif':'Mode Eksperimen Bebas aktif');
}
export function askMode(){showOvl('ovlMode')}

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

document.addEventListener('keydown',e=>{
 if($('home').classList.contains('on')&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){
  if(e.key==='ArrowLeft')moveMod(-1);
  if(e.key==='ArrowRight')moveMod(1);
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