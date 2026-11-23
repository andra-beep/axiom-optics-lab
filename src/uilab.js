/* ============================================================
   AXIOM | uilab.js — popover, drawer parameter, panduan LKPD
   ============================================================ */
import {$,fmt,sfx,store,toast,showOvl} from './core.js';
import {EXPS,EXPIDS,MODULES,LASERS,DEF,LKPD} from './config.js';
import {S} from './state.js';
import {icon} from './icons.js';
import {resetRun,updateHUD} from './engine.js';
import {openPanel,renderCalc,renderAIHead,renderHist} from './panels.js';

export function togglePop(id){const el=$(id),was=el.classList.contains('show');
 document.querySelectorAll('.pop').forEach(p=>p.classList.remove('show'));
 if(!was)el.classList.add('show');sfx.click()}
document.addEventListener('click',e=>{
 if(!e.target.closest('.pop')&&!e.target.closest('#labTR'))
  document.querySelectorAll('.pop').forEach(p=>p.classList.remove('show'));
 if($('pDrawer').classList.contains('open')&&!e.target.closest('#pDrawer')&&!e.target.closest('#labTL')&&!e.target.closest('.ovl')&&!e.target.closest('#panel'))
  $('pDrawer').classList.remove('open')});
export function toggleDrawerLab(){$('pDrawer').classList.toggle('open')}

export function renderExpList(){
 $('expList').innerHTML=EXPIDS.map(id=>{const e=EXPS[id];
  return`<button class="mi ${id===S.exp?'on':''}" data-e="${id}">
   <span class="ic">${icon(e.icon,16)}</span><span><b>${e.name}</b>
   <small>eksperimen ${EXPIDS.indexOf(id)+1} dari ${EXPIDS.length}</small></span><span class="dot"></span></button>`}).join('');
 [...$('expList').children].forEach(b=>b.onclick=()=>{setExp(b.dataset.e);togglePop('pMode')});
 $('soonList').innerHTML=MODULES.slice(1).map(m=>`
  <button class="mi" data-soon="${m.name}">
  <span class="ic">${icon(m.icon,16)}</span><span><b>${m.name}</b><small>segera hadir</small></span></button>`).join('');
 [...$('soonList').children].forEach(b=>b.onclick=()=>toast('Modul '+b.dataset.soon+' sedang dibangun'))}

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

export function renderParams(){
 const ps=EXPS[S.exp].params;
 $('paramList').innerHTML=ps.map(p=>`
  <div class="prow"><label>${p.l} <b><span id="pv_${p.k}">${fmt(S.p[S.exp][p.k],p.step<1?1:0)}</span> ${p.u}</b></label>
  <input type="range" id="ps_${p.k}" min="${p.min}" max="${p.max}" step="${p.step}" value="${S.p[S.exp][p.k]}"></div>`).join('');
 ps.forEach(p=>{$('ps_'+p.k).oninput=e=>{
  S.p[S.exp][p.k]=+e.target.value;$('pv_'+p.k).textContent=fmt(e.target.value,p.step<1?1:0);
  resetRun(true);updateHUD()}});
 if(S.exp==='DATAR'||S.exp==='CEKUNG'||S.exp==='CEMBUNG'){
  const d=document.createElement('div');d.className='prow';
  const modes=S.exp==='DATAR'
   ?[['marginal','Marginal (2 sinar tepi)'],['principal','Principal (konstruksi)'],['many','Many (banyak sinar)'],['none','None (tanpa sinar)']]
   :[['marginal','Marginal (3 sinar: puncak + 2 tepi)'],['principal','Principal (3 sinar istimewa)'],['many','Many (kipas ±60°)'],['none','None (tanpa sinar)']];
  d.innerHTML=`<label style="margin-bottom:4px">Mode Sinar</label>
   <div style="display:flex;flex-direction:column;gap:6px">
   ${modes.map(([v,l])=>`<button class="mbtn" style="width:100%;${(S.p[S.exp].rays||'marginal')===v?'color:var(--acc);border-color:color-mix(in srgb,var(--acc) 40%,transparent)':''}" data-m="${v}">${l}</button>`).join('')}
   </div>`;
  d.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   S.p[S.exp].rays=b.dataset.m;renderParams();sfx.click()});
  $('paramList').appendChild(d)}}

export function renderOverlays(){
 $('ovlList').innerHTML='';
 EXPS[S.exp].overlays.forEach(([l,k])=>{
  const d=document.createElement('div');d.className='prow';
  d.innerHTML=`<label style="margin-bottom:4px">${l}</label>
   <button class="mbtn" style="width:100%;${S.o[k]?'color:var(--acc);border-color:color-mix(in srgb,var(--acc) 40%,transparent)':''}">${S.o[k]?'AKTIF':'NONAKTIF'}</button>`;
  d.querySelector('button').onclick=()=>{S.o[k]=!S.o[k];renderOverlays();sfx.click();updateHUD()};
  $('ovlList').appendChild(d)})}

const PRESET_VALS={
 spion:{R:2,s:4,h:1},
 reflektor:{R:8,s:4,h:1},
 teleskop:{R:8,s:18,h:1}};

export function renderPresets(){
 const prs=EXPS[S.exp].presets;
 if(prs&&prs.length){
  $('presetSec').style.display='block';
  $('presetRow').innerHTML=prs.map(([v,l,ic])=>{
   const on=(S.presetMap[S.exp]||'default')===v;
   return`<button class="${on?'on':''}" data-p="${v}">${ic?icon(ic,13):''}<span>${l}</span></button>`}).join('');
  [...$('presetRow').children].forEach(b=>b.onclick=()=>{
   S.presetMap[S.exp]=b.dataset.p;applyPreset(b.dataset.p)})}
 else $('presetSec').style.display='none';
 $('tanSec').style.display=(S.exp==='CEKUNG'||S.exp==='CEMBUNG')?'block':'none'}

function applyPreset(v){
 const pv=PRESET_VALS[v];
 Object.assign(S.p[S.exp],pv?JSON.parse(JSON.stringify(pv)):JSON.parse(JSON.stringify(DEF[S.exp])));
 resetRun(true);renderParams();renderPresets();updateHUD();sfx.param();
 const nm={spion:'Spion (cembung)',reflektor:'Reflektor (cekung)',teleskop:'Teleskop (cekung)'}[v]||'Bebas';
 toast('Preset: '+nm)}

export function resetParams(){
 Object.assign(S.p[S.exp],JSON.parse(JSON.stringify(DEF[S.exp])));
 if(S.presetMap&&S.exp in S.presetMap)S.presetMap[S.exp]='default';
 resetRun(true);renderParams();renderPresets();updateHUD();
 toast('Semua parameter dikembalikan ke nilai awal');sfx.param()}

export function renderLKPD(){
 const bFree=$('btnModeFree'),bGuided=$('btnModeGuided');
 if(bFree&&bGuided){
  bFree.classList.toggle('on',S.appMode!=='guided');
  bGuided.classList.toggle('on',S.appMode==='guided');
 }
 const box=$('lkpdBox');if(!box)return;
 if(S.appMode!=='guided'){box.style.display='none';return}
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
   <span class="lkTag">LKPD TERBIMBING · TAHAP ${idx+1}/${guide.steps.length}</span>
   <span class="lkBadge ${done?'done':''}">${done?'SELESAI · ':''}Data: ${recCount}/${guide.minRows}</span>
   <button class="lkMinBtn" id="lkCollapse" title="Perkecil">—</button>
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

export function setExp(id,silent){
 S.exp=id;resetRun(true);
 renderExpList();renderParams();renderOverlays();renderPresets();renderCalc();renderAIHead();renderHist();renderLKPD();
 updateHUD();$('console').classList.remove('show');
 if(!silent){toast('Eksperimen: '+EXPS[id].name);sfx.param();
  if(!store.get('tut_'+id,false)){store.set('tut_'+id,true);setTimeout(showTutor,650)}}}

export function showTutor(){
 $('tutTitle').textContent='Tutorial — '+EXPS[S.exp].name;
 $('tutText').textContent=EXPS[S.exp].tutorial;
 showOvl('ovlTutor')}