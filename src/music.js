/* ============================================================
   AXIOM | music.js — musik latar di Eksperimen, Panduan, dan Tentang
   ============================================================ */
import {$,sndOn} from './core.js';
import url from './assets/neon-lab.mp3';

const PAGES=['exp','panduan','tentang'];
const VOL=.07,FADE=.8,LAP=1.5; // volume 7%, pudar masuk/keluar (dtk), tumpang tindih sambungan putaran (dtk)
let ctx=null,gain=null,loading=null,touched=false,timer=0;

const wanted=()=>sndOn&&!document.hidden&&$('home').classList.contains('on')&&PAGES.includes($('home').dataset.page);

// Web Audio, bukan <audio>: iOS mengabaikan audio.volume, dan putaran MP3 di <audio> berjeda
async function load(){
 const buf=await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer()),n=Math.round(LAP*buf.sampleRate);
 // ujung lagu dilebur ke awalnya supaya putaran tidak terdengar terputus
 for(let c=0;c<buf.numberOfChannels;c++){
  const d=buf.getChannelData(c),o=d.length-n;
  for(let i=0;i<n;i++){const a=i/n*Math.PI/2;d[i]=d[i]*Math.sin(a)+d[o+i]*Math.cos(a)}
 }
 const src=ctx.createBufferSource();
 src.buffer=buf;src.loop=true;src.loopEnd=buf.duration-LAP;src.connect(gain);src.start();
}

function fade(v){
 const g=gain.gain,now=ctx.currentTime;
 g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(v,now+FADE);
}

export function syncMusic(){
 if(!touched)return; // browser melarang suara sebelum ada ketukan/tombol
 clearTimeout(timer);
 if(wanted()){
  if(!ctx){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   ctx=new AC();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
  }
  loading=loading||load().catch(()=>{loading=null}); // gagal unduh → dicoba lagi pada ketukan berikutnya
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  fade(VOL);
 }else if(ctx){
  fade(0);
  if(document.hidden)ctx.suspend();else timer=setTimeout(()=>ctx.suspend(),FADE*1000);
 }
}

// tetap terpasang: ketukan juga membangunkan suara yang dihentikan sistem (telepon masuk, iOS)
for(const ev of ['click','keydown'])addEventListener(ev,()=>{touched=true;if(!ctx||(wanted()&&ctx.state!=='running')||!loading)syncMusic()});
addEventListener('axiom:sound',syncMusic);
document.addEventListener('visibilitychange',syncMusic);
