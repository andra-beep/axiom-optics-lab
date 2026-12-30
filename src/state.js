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
 lkpdMin:innerWidth<=720, // di HP kotak E-LKPD mulai ringkas agar diagram terlihat
 welcomed:store.get('welcomed',false),tan:null};
EXPIDS.forEach(k=>{
 if(!S.pts[k])S.pts[k]=[];
 if(!S.ptsM[k])S.ptsM[k]=[];
 if(!S.rows[k])S.rows[k]=[];
 if(!S.histBy[k])S.histBy[k]=[];
 for(const r of [...S.rows[k],...S.histBy[k]])for(const f in r)if(r[f]==='—')r[f]='-'; // data lama memakai tanda lama
});

// mode misterius E-LKPD: S.mystery={exp,k,v,v0} — parameter k dipaksa bernilai v dan disembunyikan
export const hideF=()=>Boolean(S.mystery)&&S.exp===S.mystery.exp;
export const hidden=k=>hideF()&&S.mystery.k===k;
// sudut kritis disembunyikan saat n₂ misterius (θc membocorkan n₂) atau saat siswa harus menemukannya (S.o.hideTc)
export const hideTc=()=>S.exp==='SNELLIUS'&&(hidden('n2')||Boolean(S.o.hideTc));
// preset/reset tidak boleh membocorkan atau mengganti nilai misterius
export const P=()=>{const p=S.p[S.exp];if(hideF())p[S.mystery.k]=S.mystery.v;return p};
export function noisy(v){return S.o.noise?v*(1+(Math.random()-.5)*.04):v}
export function l1(){return LASERS.find(x=>x.id===S.laser).c1}
export function l2(){return LASERS.find(x=>x.id===S.laser).c2}