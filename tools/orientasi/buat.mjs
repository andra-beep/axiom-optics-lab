// node buat.mjs <port> <lebar> <detik> nama nama ...
import {tmpdir} from 'node:os';import {spawn} from 'node:child_process';import fs from 'node:fs';
const [,,port,w,dt,...nm]=process.argv,sleep=ms=>new Promise(r=>setTimeout(r,ms)),exe='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',R=f=>fs.readFileSync(f,'utf8');
const js='const INTI='+JSON.stringify(R('inti.glsl'))+',LACAK='+JSON.stringify(R('lacak.glsl'))+',AKHIR='+JSON.stringify(R('akhir.glsl'))+';const ADEGAN={};'+fs.readdirSync('.').filter(f=>/^ad_.*\.js$/.test(f)).map(R).join('\n')+R('mesin.js');
const p=spawn(exe,['--headless=new','--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(process.env.ANG||'d3d11'),'--remote-debugging-port='+port,'--user-data-dir='+tmpdir()+'/axiom_prof_'+port,'about:blank']);
try{let t;for(let i=0;i<60&&!t;i++){await sleep(250);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const W={};ws.onmessage=m=>{const d=JSON.parse(m.data);W[d.id]?.(d.result)};
 const ev=e=>new Promise(r=>{W[++id]=r;ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:e,awaitPromise:true,returnByValue:true}}))});
 const s=await ev(js+';1');if(s.exceptionDetails)console.log(s.exceptionDetails.exception?.description);
 for(const n of nm){const r=(await ev(`gambar('${n}',${w},${w*.625},${dt})`)),v=r.result?.value;if(!v?.url){console.log(typeof v==='string'?v:JSON.stringify(r).slice(0,500));continue}fs.writeFileSync(n+'.webp',Buffer.from(v.url.split(',')[1],'base64'));console.log(n,'spp',v.n,'kompilasi',v.tk,'ms gl',v.gl,v.gpu.slice(0,60),fs.statSync(n+'.webp').size>>10,'KB')}
}finally{p.kill()}
