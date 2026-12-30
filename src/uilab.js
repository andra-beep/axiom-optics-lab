/* ============================================================
   AXIOM | uilab.js — popover, drawer parameter, panduan LKPD
   ============================================================ */
import {$,fmt,sfx,store,toast,showOvl} from './core.js';
import {EXPS,EXPIDS,MODULES,LASERS,DEF,LKPD} from './config.js';
import {S,hideF,hidden} from './state.js';
import {lupS} from './physics.js';
import {icon} from './icons.js';
import {t,tr} from './i18n.js';
import {resetRun,updateHUD} from './engine.js';
import {openPanel,closePanel,renderCalc,renderAIHead,renderHist} from './panels.js';
import {elkpdLabBox} from './elkpd.js';
import {tutupNyata} from './nyata.js';
import {tutupHasil,toggleResultCard} from './analisis.js';

export function togglePop(id){const el=$(id),was=el.classList.contains('show');
 document.querySelectorAll('.pop').forEach(p=>p.classList.remove('show'));
 if(!was)el.classList.add('show');sfx.click()}
document.addEventListener('click',e=>{
 if(!e.target.closest('.pop')&&!e.target.closest('#labTR'))
  document.querySelectorAll('.pop').forEach(p=>p.classList.remove('show'));
 if($('pDrawer').classList.contains('open')&&!e.target.closest('#pDrawer')&&!e.target.closest('#labTL')&&!e.target.closest('.ovl')&&!e.target.closest('#panel'))
  $('pDrawer').classList.remove('open');
 // panel lain juga tertutup; bilah bawah dikecualikan karena Catat Data mengisi panel itu
 // HP: Tampilan nyata dan Analisis/Hasil menempati tempat yang sama, jadi bergantian
 if(innerWidth<=720&&S.appMode!=='guided'){
  if(e.target.closest('#dockTabs,#btnRecordObs'))tutupNyata();
  else if(e.target.closest('#btnNyata')&&!$('liveResultPanel').classList.contains('min'))toggleResultCard()}
 if(e.target.closest('#barBawah,.ovl')||!e.target.closest('#lab'))return;
 closePanel();if($('nyata').classList.contains('show'))tutupNyata();
 if(S.appMode!=='guided'&&!$('liveResultPanel').classList.contains('min'))toggleResultCard()});
// menu samping: membuka satu menutup yang lain (capture: berjalan sebelum onclick tombolnya).
// Di laptop Parameter dan panel kanan boleh berdampingan karena tidak bertumpuk.
document.addEventListener('click',e=>{
 const b=e.target.closest('.rail-btn');if(!b)return;
 const berdampingan=innerWidth>960&&(b.id==='btnRailParam'||b.dataset.panel);
 if(b.id!=='btnPickLaser'&&b.id!=='btnPickExp')document.querySelectorAll('.pop').forEach(p=>p.classList.remove('show'));
 if(b.id!=='btnRailParam'&&!berdampingan)$('pDrawer').classList.remove('open');
 if(!b.dataset.panel&&!berdampingan)closePanel()},true);
export function toggleDrawerLab(){$('pDrawer').classList.toggle('open')}

export function setModule(modIdx,silent){
 const idx=MODULES[modIdx]?modIdx:0;
 S.mod=idx;
 const modExps=EXPIDS.filter(id=>(EXPS[id].mod||0)===idx);
 if(modExps.length&&!modExps.includes(S.exp)){
  setExp(modExps[0],true);
 }else{
  renderExpList();
 }
 if(!silent){
  toast(MODULES[idx].tag+' · '+MODULES[idx].name);
  sfx.param();
 }
}
window.setModule=setModule;

export function renderExpList(){
 const curMod=S.mod||0;
 const modExps=EXPIDS.filter(id=>(EXPS[id].mod||0)===curMod);
 const ptEl=document.querySelector('#pMode .pt');
 if(ptEl)ptEl.textContent=t('PILIH PERCOBAAN')+' · '+MODULES[curMod].name.toUpperCase();

 $('expList').innerHTML=modExps.map((id,idx)=>{const e=EXPS[id];
  return`<button class="mi ${id===S.exp?'on':''}" data-e="${id}">
   <span class="ic">${icon(e.icon,16)}</span><span><b>${e.name}</b>
   <small>${t('eksperimen {i} dari {n}',{i:idx+1,n:modExps.length})}</small></span><span class="dot"></span></button>`}).join('');
 [...$('expList').children].forEach(b=>b.onclick=()=>{setExp(b.dataset.e);togglePop('pMode')});}

export function renderLaserList(){
 $('laserList').innerHTML=LASERS.map(e=>`
  <button class="mi ${e.id===S.laser?'on':''}" data-e="${e.id}">
  <span class="ic" style="background:radial-gradient(circle at 35% 30%,${e.c1},${e.c2})"></span>
  <span><b>${e.label}</b><small>warna berkas & antarmuka</small></span><span class="dot"></span></button>`).join('');
 [...$('laserList').children].forEach(b=>b.onclick=()=>{
  S.laser=b.dataset.e;store.set('laser',S.laser);applyLaser();renderLaserList();togglePop('pLaser')})}

export function applyLaser(){const e=LASERS.find(x=>x.id===S.laser);
 document.documentElement.style.setProperty('--acc',e.c1);
 document.documentElement.style.setProperty('--acc2',e.c2)}

// Lup: pada mode akomodasi maks./tanpa akomodasi, s dihitung dari f & Sn dan slider s dikunci
function syncLup(){
 const p=S.p.LUP;if(S.exp!=='LUP')return;
 if(p.ako!=='bebas')p.s=lupS(p);
 const sl=$('ps_s');if(!sl)return;
 sl.disabled=p.ako!=='bebas';sl.value=p.s;$('pv_s').textContent=fmt(p.s,2)}

export function renderParams(){
 const ps=EXPS[S.exp].params.filter(p=>!hidden(p.k)); // mode misterius: parameternya disembunyikan
 $('paramList').innerHTML=ps.map(p=>{
  const dec=p.step<0.05?2:(p.step<1?1:0);
  return`<div class="prow"><label for="ps_${p.k}">${p.l} <b><span id="pv_${p.k}">${fmt(S.p[S.exp][p.k],dec)}</span> ${p.u}</b></label>
  <input type="range" id="ps_${p.k}" min="${p.min}" max="${p.max}" step="${p.step}" value="${S.p[S.exp][p.k]}"></div>`}).join('');
 ps.forEach(p=>{
  const dec=p.step<0.05?2:(p.step<1?1:0);
  $('ps_'+p.k).oninput=e=>{
   S.p[S.exp][p.k]=+e.target.value;$('pv_'+p.k).textContent=fmt(e.target.value,dec);
   syncLup();resetRun(true);updateHUD()}});
 /* grup tombol pilihan alat optik: [kunci parameter, judul, opsi] */
 const GROUPS={LUP:[['ako','Mode Pengamatan',[['bebas','Bebas (atur jarak benda s)'],['maks','Akomodasi maksimum (s′ = −Sn)'],['tanpa','Tanpa akomodasi (s = f)']]]],
  MIKROSKOP:[['ako','Mode Pengamatan',[['tanpa','Tanpa akomodasi (sok = fok)'],['maks','Akomodasi maksimum (s′ok = −Sn)']]]],
  TEROPONG:[['jenis','Jenis Teropong',[['bintang','Teropong bintang (2 lensa cembung)'],['bumi','Teropong bumi (+ lensa pembalik)'],['panggung','Teropong panggung (okuler cekung)']]],
   ['ako','Mode Pengamatan',[['tanpa','Tanpa akomodasi (sok = fok)'],['maks','Akomodasi maksimum (bayangan di Sn)']]]]}[S.exp]||[];
 GROUPS.forEach(([key,title,opts])=>{
  const p=S.p[S.exp],d=document.createElement('div');d.className='prow';
  d.innerHTML=`<label style="margin-bottom:4px">${title}</label>
   <div style="display:flex;flex-direction:column;gap:6px">
   ${opts.map(([v,l])=>`<button class="mbtn" style="width:100%" aria-pressed="${p[key]===v}" data-a="${v}">${l}</button>`).join('')}
   </div>`;
  d.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   p[key]=b.dataset.a;
   if(S.exp==='LUP'&&p.ako==='bebas')p.s=Math.round(p.s*10)/10; // kembali ke grid step 0,1
   renderParams();resetRun(true);updateHUD();sfx.click()});
  $('paramList').appendChild(d)});
 syncLup();
 const rayExps=['DATAR','CEKUNG','CEMBUNG','LENSA_CEMBUNG','LENSA_CEKUNG','LUP'];
 if(rayExps.includes(S.exp)){
  const d=document.createElement('div');d.className='prow';
  const modes=S.exp==='DATAR'
   ?[['marginal','Sinar tepi (2 sinar)'],['principal','Sinar istimewa (2 sinar)'],['many','Banyak sinar (9 sinar)'],['none','Tanpa sinar']]
   :[['marginal','Sinar pusat dan tepi (3 sinar)'],['principal','Sinar istimewa (3 sinar)'],['many','Banyak sinar (kipas ±60°)'],['none','Tanpa sinar']];
  d.innerHTML=`<label style="margin-bottom:4px">Mode Sinar</label>
   <div style="display:flex;flex-direction:column;gap:6px">
   ${modes.map(([v,l])=>`<button class="mbtn" style="width:100%" aria-pressed="${(S.p[S.exp].rays||'marginal')===v}" data-m="${v}">${l}</button>`).join('')}
   </div>`;
  d.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   S.p[S.exp].rays=b.dataset.m;renderParams();sfx.click()});
  $('paramList').appendChild(d)}}

export function renderOverlays(){
 $('ovlList').innerHTML='';
 EXPS[S.exp].overlays.forEach(([l,k])=>{
  const d=document.createElement('div');d.className='prow';
  d.innerHTML=`<label style="margin-bottom:4px">${l}</label>
   <button class="mbtn" style="width:100%" aria-pressed="${!!S.o[k]}" aria-label="${l}">${S.o[k]?'AKTIF':'NONAKTIF'}</button>`;
  d.querySelector('button').onclick=()=>{S.o[k]=!S.o[k];renderOverlays();sfx.click();updateHUD()};
  $('ovlList').appendChild(d)})}

const PRESET_VALS={
 spion:{R:2,s:4,h:1},
 reflektor:{R:8,s:4,h:1},
 teleskop:{R:8,s:18,h:1},
 air:{n1:1.0,n2:1.33,i:45},
 tir:{n1:1.5,n2:1.0,i:50},
 berlian:{n1:2.42,n2:1.0,i:30},
 lup:{f:6,s:3.5,h:1.2},
 kamera:{f:6,s:18,h:2.0},
 miopi:{f:5,s:14,h:1.8},
 merah:{a:.08,lam:650,L:1.5},
 celah_sempit:{a:.03,lam:530,L:1.5},
 kisi100:{N:100,lam:530,L:1.2},
 kisi600:{N:600,lam:530,L:1.2},
 violet:{N:300,lam:405,L:1.2},
 orde2:{N:300,L:1.0,mOrd:2},
 kisi600_sp:{N:600,L:1.0,mOrd:1},
 merah_yg:{d:.20,lam:650,L:1.5},
 celah_rapat:{d:.10,lam:530,L:1.5},
 minyak:{nf:1.46,d:360,lam:530,i:20,ns:1.00},
 anti_refleksi:{nf:1.38,d:100,lam:550,i:0,ns:1.52},
 celah_air:{R:1.5,lam:530,n:1.33},
 lensa_landai:{R:3.0,lam:530,n:1.00}};

export function renderPresets(){
 const prs=EXPS[S.exp].presets;
 if(prs&&prs.length&&!hideF()){
  $('presetSec').style.display='block';
  $('presetRow').innerHTML=prs.map(([v,l,ic])=>{
   const on=(S.presetMap[S.exp]||'default')===v;
   return`<button class="${on?'on':''}" data-p="${v}">${ic?icon(ic,13):''}<span>${l}</span></button>`}).join('');
  [...$('presetRow').children].forEach(b=>b.onclick=()=>{
   S.presetMap[S.exp]=b.dataset.p;applyPreset(b.dataset.p)})}
 else $('presetSec').style.display='none';
 const hasChallenge=['CEKUNG','CEMBUNG','LENSA_CEMBUNG','LENSA_CEKUNG'].includes(S.exp);
 $('tanSec').style.display=hasChallenge&&!hideF()?'block':'none'}

function applyPreset(v){
 const pv=PRESET_VALS[v];
 Object.assign(S.p[S.exp],pv?JSON.parse(JSON.stringify(pv)):JSON.parse(JSON.stringify(DEF[S.exp])));
 resetRun(true);renderParams();renderPresets();updateHUD();sfx.param();
 const nm=tr({spion:'Spion (cembung)',reflektor:'Reflektor (cekung)',teleskop:'Teleskop (cekung)',
  air:'Udara → Air',tir:'Kaca → Udara (pantul total)',berlian:'Berlian → Udara',
  lup:'Benda di dalam F (s < f)',kamera:'Benda di luar 2F (s > 2f)',miopi:'Benda jauh (s > 2f)',
  merah:'Laser Merah 650 nm',celah_sempit:'Celah Sempit (a = 0,03 mm)',
  kisi100:'Kisi 100 garis/mm (d = 10 μm)',kisi600:'Kisi 600 garis/mm (d = 1,67 μm)',
  violet:'Laser Violet 405 nm',orde2:'Spektrum Orde ke-2',
  kisi600_sp:'Kisi Resolusi Tinggi (600 grs/mm)',
  merah_yg:'Laser Merah 650 nm',celah_rapat:'Celah Ganda Rapat (d = 0,10 mm)',
  minyak:'Lapisan Minyak di Udara (n = 1,46)',anti_refleksi:'Anti-Refleksi MgF₂ di atas Kaca (d ≈ λ/4n)',
  celah_air:'Celah Lensa Terisi Air (n = 1,33)',lensa_landai:'Lensa Plan-Konveks Landai (R = 3,0 m)'})[v]||t('Standar');
 toast(t('Pengaturan: {p}',{p:nm}))}

export function resetParams(){
 Object.assign(S.p[S.exp],JSON.parse(JSON.stringify(DEF[S.exp])));
 if(S.presetMap&&S.exp in S.presetMap)S.presetMap[S.exp]='default';
 resetRun(true);renderParams();renderPresets();updateHUD();
 toast('Semua parameter dikembalikan ke nilai awal');sfx.param()}

export function renderLKPD(){
 const box=$('lkpdBox');if(!box)return;
 if(S.appMode!=='guided'){box.style.display='none';return}
 const ek=elkpdLabBox();
 if(ek){box.style.display='block';box.classList.remove('min');box.innerHTML=ek;
  $('lkMinE').onclick=()=>{S.lkpdMin=!S.lkpdMin;renderLKPD();sfx.click();$('lkMinE').focus()};return}
 const guide=LKPD[S.exp];if(!guide){box.style.display='none';return}
 box.style.display='block';
 box.classList.toggle('min',!!S.lkpdMin);
 const idx=Math.max(0,Math.min(S.lkpdStep[S.exp]||0,guide.steps.length-1));
 const step=guide.steps[idx];
 const recCount=(S.rows[S.exp]||[]).length;
 const done=recCount>=guide.minRows;
 if(S.lkpdMin){
  box.innerHTML=`<div class="lkHead">
   <span class="lkTag">LKPD · ${idx+1}/${guide.steps.length}</span>
   <span class="lkBadge ${done?'done':''}">${recCount}/${guide.minRows} data</span>
   <button class="lkMinBtn" id="lkExpand" title="Perluas panduan">+</button>
  </div>`;
  $('lkExpand').onclick=()=>{S.lkpdMin=false;renderLKPD();sfx.click()};
  return;
 }
 const isLast=idx===guide.steps.length-1;
 box.innerHTML=`
  <div class="lkHead">
   <span class="lkTag">${t('LKPD TERBIMBING · TAHAP {i}/{n}',{i:idx+1,n:guide.steps.length})}</span>
   <span class="lkBadge ${done?'done':''}">${done?t('SELESAI')+' · ':''}Data: ${recCount}/${guide.minRows}</span>
   <button class="lkMinBtn" id="lkCollapse" title="Perkecil">−</button>
  </div>
  <div class="lkTitle">${step.t}</div>
  <div class="lkText">${step.d}</div>
  <div class="lkActions">
   <button id="lkPrev" ${idx===0?'disabled':''}>← Sebelumnya</button>
   ${isLast
    ?`<button class="pri" id="lkOpenLog">Buka Tabel Data</button>`
    :`<button class="pri" id="lkNext">Tahap Berikutnya →</button>`}
  </div>`;
 $('lkCollapse').onclick=()=>{S.lkpdMin=true;renderLKPD();sfx.click()};
 $('lkPrev').onclick=()=>{
  if(idx>0){S.lkpdStep[S.exp]=idx-1;store.set('lkpd_step',S.lkpdStep);renderLKPD();sfx.click()}};
 if(isLast){
  $('lkOpenLog').onclick=()=>{openPanel('riwayat')};
 }else{
  $('lkNext').onclick=()=>{S.lkpdStep[S.exp]=idx+1;store.set('lkpd_step',S.lkpdStep);renderLKPD();sfx.click()};
 }
}
addEventListener('axiom:data-changed',renderLKPD);

// semua panel mulai tertutup, juga setiap berganti percobaan
export function tutupPanel(){
 closePanel();$('pDrawer').classList.remove('open');tutupNyata();tutupHasil()}
export function setExp(id,silent){
 S.exp=id;
 S.mod=EXPS[id]?.mod||0;
 tutupPanel();resetRun(true);
 $('bench').setAttribute('aria-label',t('Diagram {x}. Nilainya ada di panel Hasil.',{x:EXPS[id].name}));
 renderExpList();renderParams();renderOverlays();renderPresets();renderCalc();renderAIHead();renderHist();renderLKPD();
 updateHUD();
 if(!silent){toast(t('Eksperimen: {e}',{e:EXPS[id].name}));sfx.param();
  if(!store.get('tut_'+id,false)){store.set('tut_'+id,true);setTimeout(showTutor,650)}}}

export function showTutor(){
 $('tutTitle').textContent=EXPS[S.exp].name;
 $('tutText').textContent=EXPS[S.exp].tutorial;
 showOvl('ovlTutor')}