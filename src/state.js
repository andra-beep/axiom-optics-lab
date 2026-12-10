/* ============================================================
   AXIOM | state.js — satu sumber kebenaran state aplikasi
   ============================================================ */
import {store} from './core.js';
import {DEF,EXPIDS,LASERS} from './config.js';

export const S={laser:'cyan',mod:0,exp:'DATAR',appMode:store.get('mode','free'),
 presetMap:{CEKUNG:'default',CEMBUNG:'default',SNELLIUS:'default',LENSA_CEMBUNG:'default',LENSA_CEKUNG:'default',
  CELAH_TUNGGAL:'default',KISI_DIFRAKSI:'default',SPEKTROMETER_KISI:'default',
  CELAH_GANDA:'default',LAPISAN_TIPIS:'default',CINCIN_NEWTON:'default'},
 p:JSON.parse(JSON.stringify(DEF)),
 o:{trail:true,dash:true,titik2:true,img:true,amb:true,labels:true,klabel:true,zone:true,fclabel:true,arcs:true,
    refl:true,disp:false,inten:true,orders:true,multiord:false,waves:true,noise:false,rays:true,inset:true,viewer:false},
 mystery:null, // {exp,R,R0}: E-LKPD "cermin misterius" — R dipaksa & disembunyikan
 running:false,paused:false,finished:false,data:[],frame:0,speed:1,
 pts:store.get('pts',{}),ptsM:store.get('ptsM',{}),
 rows:store.get('rows_v2',{}),
 histBy:store.get('histBy',{}),
 lkpdStep:store.get('lkpd_step',{DATAR:0,CEKUNG:0,CEMBUNG:0,SNELLIUS:0,PRISMA:0,LENSA_CEMBUNG:0,LENSA_CEKUNG:0,LUP:0,MIKROSKOP:0,TEROPONG:0,OBSCURA:0,
  CELAH_TUNGGAL:0,KISI_DIFRAKSI:0,SPEKTROMETER_KISI:0,CELAH_GANDA:0,LAPISAN_TIPIS:0,CINCIN_NEWTON:0}),
 lkpdMin:false,
 welcomed:store.get('welcomed',false),tan:null};
EXPIDS.forEach(k=>{
 if(!S.pts[k])S.pts[k]=[];
 if(!S.ptsM[k])S.ptsM[k]=[];
 if(!S.rows[k])S.rows[k]=[];
 if(!S.histBy[k])S.histBy[k]=[];
});

export const hideF=()=>Boolean(S.mystery)&&S.exp===S.mystery.exp;
// preset/reset tidak boleh membocorkan atau mengganti R cermin misterius
export const P=()=>{const p=S.p[S.exp];if(hideF())p.R=S.mystery.R;return p};
export function noisy(v){return S.o.noise?v*(1+(Math.random()-.5)*.04):v}
export function l1(){return LASERS.find(x=>x.id===S.laser).c1}
export function l2(){return LASERS.find(x=>x.id===S.laser).c2}