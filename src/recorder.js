/* ============================================================
   AXIOM | recorder.js — perekam simulasi (.webm)
   ============================================================ */
import {toast,sfx} from './core.js';
import {S} from './state.js';
import {EXPS} from './config.js';
import {t} from './i18n.js';
const vp=document.getElementById('bench');
let rec=null,recChunks=[];
export function toggleRec(){
 const btn=document.getElementById('btnRec');
 if(rec){rec.stop();return}
 if(!vp.captureStream||!window.MediaRecorder)return toast('Browser tidak mendukung');
 try{
  const stream=vp.captureStream(30);
  const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm';
  rec=new MediaRecorder(stream,{mimeType:mime});recChunks=[];
  rec.ondataavailable=e=>recChunks.push(e.data);
  rec.onstop=()=>{const b=new Blob(recChunks,{type:'video/webm'});
   const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='axiom_optika.webm';a.click();
   rec=null;btn.classList.remove('rec');toast('Rekaman .webm tersimpan ✔')};
  rec.start();btn.classList.add('rec');toast('Merekam meja optik… (klik lagi untuk berhenti)');sfx.start();
 }catch(e){toast('Gagal memulai perekaman')}}
/* Tangkapan layar meja optik (.png): latar gelap + kanvas + keterangan percobaan & waktu (berguna untuk laporan) */
export function snapShot(){
 const W=vp.width,H=vp.height;if(!W||!H)return;
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const x=c.getContext('2d');
 x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||'#060A15';x.fillRect(0,0,W,H);
 x.drawImage(vp,0,0);
 const now=new Date(),pad=n=>String(n).padStart(2,'0');
 const stamp=`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
 const s=Math.max(1,W/1400);
 x.font=`600 ${13*s}px "JetBrains Mono",monospace`;x.fillStyle='rgba(226,232,240,.75)';x.textBaseline='bottom';
 x.fillText(`AXIOM · ${t(EXPS[S.exp].name)} · ${stamp}`,16*s,H-14*s);
 c.toBlob(b=>{
  if(!b)return toast('Gagal mengambil tangkapan layar');
  const a=document.createElement('a');a.href=URL.createObjectURL(b);
  a.download=`axiom_${S.exp.toLowerCase()}_${stamp.replace(/[-: ]/g,'')}.png`;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  const btn=document.getElementById('btnShot');btn?.classList.add('flash');setTimeout(()=>btn?.classList.remove('flash'),350);
  sfx.click();toast('Tangkapan layar .png tersimpan ✔');
 },'image/png');
}
