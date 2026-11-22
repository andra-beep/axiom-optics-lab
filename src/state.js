/* ============================================================
   AXIOM | state.js — satu sumber kebenaran state aplikasi
   ============================================================ */
import {store} from './core.js';
import {DEF,EXPIDS,LASERS} from './config.js';

export const S={laser:'cyan',exp:'DATAR',appMode:store.get('mode','free'),
 presetMap:{CEKUNG:'default',CEMBUNG:'default'},
 p:JSON.parse(JSON.stringify(DEF)),
 o:{trail:true,dash:true,titik2:true,img:true,amb:true,labels:true,klabel:true,zone:true,fclabel:true,arcs:true,
    noise:false},
 running:false,paused:false,finished:false,data:[],frame:0,speed:1,
 pts:store.get('pts',{}),ptsM:store.get('ptsM',{}),
 rows:store.get('rows_v2',{}),
 histBy:store.get('histBy',{}),
 lkpdStep:store.get('lkpd_step',{DATAR:0,BAUR:0,KALEIDO:0,CEKUNG:0,CEMBUNG:0}),
 lkpdMin:false,
 welcomed:store.get('welcomed',false),tan:null};
EXPIDS.forEach(k=>{
 if(!S.pts[k])S.pts[k]=[];
 if(!S.ptsM[k])S.ptsM[k]=[];
 if(!S.rows[k])S.rows[k]=[];
 if(!S.histBy[k])S.histBy[k]=[];
});

export const P=()=>S.p[S.exp];
export function noisy(v){return S.o.noise?v*(1+(Math.random()-.5)*.04):v}
export function l1(){return LASERS.find(x=>x.id===S.laser).c1}
export function l2(){return LASERS.find(x=>x.id===S.laser).c2}