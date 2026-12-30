// tokoh siswa menghadap +z, pusat kepala di (0,0,0), tinggi kepala sekitar 2
const TOKOH=`
float rambut(vec3 p){vec3 q=p-vec3(0,.23,-.10);float h=ell(q,vec3(.905,.98,1.0));float a=atan(p.x,p.z+.2);h+=.016*sin(a*34.+p.y*9.+3.*vn(p*3.))+.045*(vn(vec3(a*5.,p.y*2.,0.))-.5);
 float muka=ell(p-vec3(0,-.42,1.02),vec3(.80,.98+.05*sin(p.x*9.+1.),.86));h=smax(h,-muka,.05);h=smax(h,-(p.y+.55+.35*smoothstep(.2,-.6,p.z)*-1.),.06);
 vec3 f=p-vec3(.10,.70,.66);f.xy*=rot(.08);h=smin(h,ell(f,vec3(.52,.15,.25))+.014*sin(p.x*40.+p.y*14.),.10);return h;}
float kulit(vec3 p){vec3 s=vec3(abs(p.x),p.yz);float d=ell(p,vec3(.80,1.0,.86));d=smin(d,ell(p-vec3(0,-.46,.12),vec3(.56,.60,.62)),.38);d=smin(d,length(s-vec3(.38,-.30,.50))-.23,.28);
 d=smin(d,cap(p,vec3(0,.12,.80),vec3(0,-.13,.90),.045),.13);d=smin(d,length(p-vec3(0,-.17,.93))-.088,.09);d=smin(d,length(s-vec3(.075,-.19,.87))-.055,.05);
 d=smax(d,-(ell(s-vec3(.30,.09,.95),vec3(.21,.14,.20))),.12);
 float bx=clamp(p.x,-.26,.26);vec3 mu=vec3(bx,-.53+.75*bx*bx,.825-.55*bx*bx);d=smin(d,length(p-mu+vec3(0,.045,.01))-.040,.06);d=smin(d,length(p-mu-vec3(0,.034,.0))-.030,.05);
 vec3 e=s-vec3(.80,.0,-.04);e.xz*=rot(.35);float t=ell(e,vec3(.085,.23,.15));t=smax(t,-ell(e-vec3(.075,.01,.03),vec3(.05,.14,.085)),.04);d=smin(d,t,.06);
 return smin(d,cap(p,vec3(0,-.8,-.12),vec3(0,-1.7,-.18),.33),.16);}
#define MT vec3(.30,.075,.625)
float orang(vec3 p,inout int m,float d){float b=length(p-vec3(0,-.6,0));if(b>7.2)return min(d,b-6.8);
 if(p.y>-1.9){U(d,m,kulit(p),20);U(d,m,rambut(p),21);vec3 s=vec3(abs(p.x),p.yz),e=s-MT;U(d,m,length(e)-.190,22);
  float k=max(max(length(e)-.212,.187-length(e)),-(e.y-.075+.25*e.x*e.x*-1.));U(d,m,max(length(e)-.208,.085-e.y-.55*(.03-e.x*e.x)),20);U(d,m,max(length(e)-.204,e.y+.118),20);
  float al=clamp((s.x-.13)/.36,0.,1.);U(d,m,length(s-vec3(mix(.15,.49,al),.375+.055*sin(al*2.7),mix(.845,.665,al*al)))-mix(.036,.018,al),21);}
 vec3 s=vec3(abs(p.x),p.yz);float t=ell(p-vec3(0,-3.05,-.2),vec3(1.45,1.55,.80));t=smin(t,ell(p-vec3(0,-4.7,-.2),vec3(1.22,2.6,.70)),.3);t=smin(t,length((s-vec3(1.25,-2.35,-.2))*vec3(1,1,1.05))-.50,.45);t+=.02*sin(p.x*5.+p.y*4.+2.*vn(p*2.))+.018*(fbm(p*2.5)-.5);t=max(t,-(length(p.xz-vec2(0,-.15))-.36));U(d,m,t*.8,23);
 vec3 c=p-vec3(0,-1.42,-.12);c.yz*=rot(.18);float r=length(c.xz),g=atan(c.x,c.z);float ko=abs(r-.43-.38*max(-c.y,0.))-.018;ko=max(ko,abs(c.y+.10+.12*cos(g))-.15-.05*cos(g));ko=max(ko,.17*smoothstep(-.0,-.25,c.y)+.03-abs(g)*r);U(d,m,ko*.7,24);
 vec3 y=p-vec3(0,-1.70,.52);y.yz*=rot(-.30);U(d,m,box(y,vec3(.085,.085,.05),.03)*.8,25);y=p-vec3(0,-2.35,.68);y.yz*=rot(-.12);U(d,m,box(y,vec3(.09+.07*clamp(-y.y+.5,0.,1.),.60,.03),.02)*.8,25);
 return d;}
Mat orangM(int m,vec3 p,inout vec3 n){vec3 s=vec3(abs(p.x),p.yz);
 if(m==20){vec3 c=vec3(.70,.405,.255);c*=.94+.12*fbm(p*5.);float me=exp(-dot(s-vec3(.42,-.26,.66),s-vec3(.42,-.26,.66))*13.)+.8*exp(-dot(p-vec3(0,-.17,1.),p-vec3(0,-.17,1.))*40.)+.7*smoothstep(.72,.9,s.x);c=mix(c,vec3(.78,.29,.19),me*.42);
  float bx=clamp(p.x,-.27,.27),y=p.y-(-.53+.75*bx*bx);if(p.z>.4){float bi=smoothstep(.085,.055,abs(y+.008))*smoothstep(.29,.22,abs(p.x));c=mix(c,vec3(.62,.20,.16),bi*.75);c=mix(c,vec3(.16,.03,.03),smoothstep(.016,.007,abs(y-.002))*smoothstep(.29,.25,abs(p.x)));}
  vec3 e=s-MT;float le=length(e);if(le<.215&&e.z>0.)c=mix(c,vec3(.12,.05,.035),smoothstep(.028,.010,abs(e.y-.085+.55*(.03-e.x*e.x)))*.85);
  n=normalize(n+vec3(vn(p*85.)-.5,vn(p*85.+3.)-.5,vn(p*85.+7.)-.5)*.05);Mat a=M(c,.42);a.f0=.035;a.em=vec3(.020,.006,.003);return a;}
 if(m==21){float g=vn(vec3(atan(p.x,p.z+.2)*60.,p.y*3.,length(p.xz)*4.));n=normalize(n+vec3(g-.5,0,g-.5)*.55);Mat a=M(mix(vec3(.012,.008,.006),vec3(.045,.026,.017),g),.36);a.f0=.06;return a;}
 if(m==22){vec3 e=s-MT;vec3 v=normalize(e);vec3 pd=normalize(vec3(sign(p.x)*.02,-.02,1.));float a=acos(clamp(dot(v,pd),-1.,1.));vec3 c=vec3(.86,.84,.81);float ir=.47;if(a<ir){float g=vn(vec3(atan(e.y,e.x)*16.,1.,2.));c=mix(vec3(.17,.075,.03),vec3(.36,.18,.07),g*smoothstep(.2,ir,a));c*=smoothstep(ir,ir-.09,a)*.9+.1;if(a<.22)c=vec3(.004);}Mat x=M(c,.03);x.f0=.05;vec3 h=normalize(vec3(-.35*1.,.42,1.));if(dot(normalize(vec3(p.x-sign(p.x)*MT.x,p.y-MT.y,p.z-MT.z)),h)>.988)x.em=vec3(1.1);return x;}
 if(m==25){float f=step(.5,fract((p.x+p.y)*4.2));Mat a=M(mix(vec3(.028,.05,.13),vec3(.05,.085,.20),f*.7),.6);return a;}
 float w=vn(vec3(p.x*120.,p.y*120.,p.z*20.));n=normalize(n+vec3(w-.5,.5-w,0)*.08);return M((p.y<-4.3?vec3(.05,.065,.12):vec3(.80,.83,.88))*(.95+.08*fbm(p*3.)),.9);}
`;
ADEGAN.cerminKamar={warna:[.70,1.2,.03,.36],def:{Ld:'normalize(vec3(-.95,.80,-.10))',Lc:'vec3(1.5,1.32,1.08)',Lpw:'260.',BNC:'7',STEP:'.72',MARCH:'150',MAXT:'22.',Co:'vec3(-1.18,.32,-3.15)',Ct:'vec3(.42,.02,1.2)',Cf:'1.95',Ca:'.055',Cd:'5.4'},
kode:RUANG+TOKOH+`
#define ZM 1.15
float solid(vec3 p,out int m){m=0;float d=ZM+.10-p.z;vec3 q=p-vec3(.50,.10,ZM);float f=max(box(q,vec3(.86,.98,.075),.03),-box(q-vec3(0,0,-.05),vec3(.735,.855,.09),.005));f=min(f,length(max(abs(vec2(abs(q.x)-.755,q.z+.055)),0.))+max(abs(q.y)-.87,0.)-.018);U(d,m,f,1);U(d,m,box(q-vec3(0,0,.03),vec3(.76,.88,.02),.002),2);
 U(d,m,box(p-vec3(0,-1.10,ZM-.24),vec3(4.,.05,.36),.015),3);
 if(p.z<-2.){vec3 r=p-vec3(3.5,-.9,-5.);U(d,m,max(box(r,vec3(1.15,2.1,.3),.02),-box(vec3(r.x,mod(r.y+2.05,.82)-.41,r.z-.2),vec3(1.05,.36,.3),.0)),9);vec3 b=vec3(r.x,mod(r.y+2.05,.82)-.41,r.z-.02);float i=floor(b.x/.17),k=floor((r.y+2.05)/.82);vec2 h=h22(vec2(i,k));b.x-=(i+.5)*.17;if(abs(r.x)<1.02&&abs(r.y)<2.05)U(d,m,box(b-vec3(0,-.10+.05*h.x-.03,0),vec3(.07,.24+.05*h.x,.17),.01)*.7,10);}
 vec3 v=p-vec3(-.98,-1.05,ZM-.26);if(length(v-vec3(0,.4,0))<.9){float r=length(v.xz);U(d,m,max(cyl(v-vec3(0,.15,0),.135+.10*(v.y-.1)*.5,.15,.02),-cyl(v-vec3(0,.32,0),.125,.06,.0)),4);U(d,m,cyl(v-vec3(0,.255,0),.125,.012,.0),5);
  for(int i=0;i<9;i++){float a=float(i)*2.4,s=.35+.35*fract(float(i)*.618);vec3 l=v-vec3(0,.26,0);l.xz*=rot(a);l.xy*=rot(-.28-.55*fract(float(i)*.37));float t=clamp(l.y/(s*1.15),0.,1.);l.x-=.22*t*t;float w=.085*sin(pow(t,.75)*PI);float e=max(abs(l.z)-w,max(abs(l.x+.35*abs(l.z))-.006,max(-l.y,l.y-s*1.15)));U(d,m,e*.6,6);}}else U(d,m,length(v-vec3(0,.4,0))-.75,4);
 vec3 b=p-vec3(-1.45,-1.05,ZM-.22);U(d,m,smin(cyl(b-vec3(0,.17,0),.095,.17,.03),cyl(b-vec3(0,.36,0),.035,.07,.01),.05),7);U(d,m,cyl(b-vec3(0,.44,0),.045,.035,.01),8);
 float e=1e9;int k=0;e=orang((p-vec3(.60,-.02,-.55))/.42,k,e)*.42;if(e<d){d=e;m=k;}return d;}
Mat mat(int m,vec3 p,inout vec3 n){if(m>=20)return orangM(m,(p-vec3(.60,-.02,-.55))/.42,n);
 if(m==0){float f=fbm(p*vec3(22,22,1));n=normalize(n+vec3(f-.5,vn(p*60.)-.5,0)*.14);float st=smoothstep(.0,.02,abs(fract(p.x*1.6)-.5)-.0);return M(vec3(.36,.46,.45)*(.92+.16*fbm(p*1.7)),.9);}
 if(m==1){vec3 q=p-vec3(.5,.1,ZM);bool h=abs(q.y)/.98>abs(q.x)/.86;vec3 w=h?p.xyz:p.yxz;Mat a=M(kayu(w*vec3(1,1,1),vec3(.42,.215,.095),vec3(.20,.09,.035),n,2.2),.28);a.f0=.05;return a;}
 if(m==2)return Mat(vec3(.93,.95,.95),.0,1.,.04,vec3(0));if(m==3){Mat a=M(kayu(p.xzy,vec3(.40,.22,.105),vec3(.21,.105,.045),n,1.4),.32);return a;}
 if(m==4){n=normalize(n+vec3(0,sin(p.y*150.)*.05,0));return M(vec3(.70,.27,.15),.55);}if(m==5)return M(vec3(.05,.03,.02),.9);if(m==6){Mat a=M(mix(vec3(.035,.17,.05),vec3(.13,.36,.10),fbm(p*9.)),.32);a.em=vec3(.004,.012,.003);return a;}if(m==9)return M(vec3(.40,.24,.13),.4);if(m==10){vec2 h=h22(vec2(floor((p.x-3.5)/.17),floor((p.y+2.95)/.82))+3.);return M(.10+.30*(.6+.4*cos(6.28*(h.x*.75+vec3(0,.16,.32))))*(.4+.8*h.y),.5);}if(m==7)return M(vec3(.13,.30,.50),.14);return M(vec3(.80,.78,.72),.3);}`};
const SENDOK=(c,off,el)=>({warna:[.74,1.2,.03,.4],def:{Ld:'normalize(vec3(-.8,.75,-.45))',Lc:'vec3(1.5,1.32,1.08)',Lpw:'220.',BNC:'7',STEP:'.70',MARCH:'170',MAXT:'26.',Co:'vec3(.0,.02,1.16)',Ct:'vec3(.0,.03,2.8)',Cf:'.78',Ca:'.022',Cd:'1.75'},
kode:RUANG+TOKOH+`
#define CK ${c}
float sdk(vec3 p){vec3 q=p-vec3(0,.10,2.78);q.z*=CK;q.x*=1.+.13*clamp(q.y,-1.,1.)*-1.;vec3 e=q-vec3(0,0,${off});float k=ell(e,${el});float s=abs(k)-.016;s=smax(s,-(q.z+.004*0.),.022);s=min(s,length(vec2(k,q.z))-.036);
 vec3 h=q-vec3(0,-.80,.03);float w=.085+.03*smoothstep(-.3,.05,h.y)*1.+.06*smoothstep(-.6,-2.,h.y);h.z-=.10*sin(clamp(-h.y,0.,2.)*1.6);float t=box(h-vec3(0,-1.1,0),vec3(w,1.12,.030),.026);return smin(s,t,.10);}
float solid(vec3 p,out int m){m=0;float d=7.2-p.z;U(d,m,p.y+6.8,1);if(p.z<-2.){vec3 r=p-vec3(1.2,-2.4,-4.7);U(d,m,max(box(r,vec3(9.9,4.5,.4),.03),-box(vec3(mod(r.x+3.3,2.2)-1.1,mod(r.y+4.1,1.37)-.685,r.z-.3),vec3(1.03,.62,.45),.0)),8);vec3 b=vec3(r.x,mod(r.y+4.1,1.37)-.685,r.z);float i=floor(b.x/.27),k=floor((r.y+4.1)/1.37);vec2 h=h22(vec2(i,k));b.x-=(i+.5)*.27;if(abs(r.x)<9.7&&abs(r.y)<4.3&&h.y>.12)U(d,m,box(b-vec3(0,-.62+.36+.10*h.x,.05),vec3(.115,.36+.10*h.x,.25),.015)*.7,9);}U(d,m,sdk(p),2);
 vec3 v=p-vec3(-2.7,-.6,6.1);U(d,m,cyl(v,.55,.62,.05),3);for(int i=0;i<4;i++){float a=float(i)*1.7;U(d,m,length(v-vec3(cos(a)*.55,1.15+.35*sin(a*2.),sin(a)*.3))-.55-.12*vn(p*5.),4);}
 U(d,m,box(p-vec3(2.9,-.7,6.3),vec3(.75,.42,.4),.05),5);U(d,m,cyl(p-vec3(2.6,.12,6.2),.32,.40,.05),6);U(d,m,box(p-vec3(0,-1.32,6.5),vec3(6.,.09,.8),.02),7);
 float e=1e9;int k=0;e=orang(p-vec3(0,-.05,0),k,e);if(e<d){d=e;m=k;}return d;}
Mat mat(int m,vec3 p,inout vec3 n){if(m>=20)return orangM(m,p-vec3(0,-.05,0),n);if(m==2){float s=vn(vec3(p.x*9.+p.y*4.,p.y*160.-p.x*50.,1.));n=normalize(n+vec3(s-.5,s-.5,0)*.007);return Mat(vec3(.80,.805,.82),.03+.03*smoothstep(.6,.8,fbm(p*4.)),1.,.04,vec3(0));}
 if(m==0){vec2 w=p.xy*vec2(1.1,2.2);w.x+=.5*mod(floor(w.y),2.);vec2 g=abs(fract(w)-.5);float k=smoothstep(.47,.49,max(g.x,g.y));Mat a=M(mix(vec3(.30,.44,.46)*(.85+.3*h31(vec3(floor(w),1.))),vec3(.55,.55,.52),k),.25);return a;}
 if(m==1)return M(vec3(.13,.095,.07),.6);if(m==8)return M(vec3(.42,.27,.15),.5);if(m==9){vec2 h=h22(vec2(floor((p.x-1.2)/.27),floor((p.y+6.5)/1.37))+3.);return M(.05+.42*(.5+.5*cos(6.28*(h.x*.8+vec3(0,.18,.38))))*(.4+.8*h.y),.5);};if(m==3)return M(vec3(.72,.68,.60),.3);if(m==4)return M(daunx(p),.6);if(m==5)return M(vec3(.62,.30,.08),.5);if(m==6)return M(vec3(.60,.12,.07),.3);return M(kayu(p,vec3(.44,.25,.12),vec3(.25,.13,.06),n,.8),.35);}`.replace('float sdk','vec3 daunx(vec3 p){return mix(vec3(.03,.15,.03),vec3(.14,.34,.07),vn(p*7.));}\nfloat sdk')});
ADEGAN.sendokDalam=SENDOK('1.','-.25','vec3(.76,.88,.62)');ADEGAN.sendokLuar=SENDOK('-1.','-.49','vec3(1.0,1.16,.75)');ADEGAN.sendokLuar.def={...ADEGAN.sendokLuar.def,Cd:'1.5'};
ADEGAN.spion={warna:[.62,1.22,.02,.36],def:{Ld:'normalize(vec3(-.55,.80,.62))',Lc:'vec3(2.7,2.45,2.05)',Lpw:'3000.',BNC:'6',MAXT:'70.',STEP:'.78',MARCH:'190',Co:'vec3(0,1.55,0)',Ct:'vec3(.42,1.44,1.3)',Cf:'1.75',Ca:'.004',Cd:'1.6'},
kode:LUAR+`
#define MP vec3(.42,1.46,1.25)
vec3 lok(vec3 p){p-=MP;vec3 w=normalize(normalize(vec3(-.42,.09,-1.25))+normalize(vec3(-.12,-.035,-1.))),r=normalize(cross(w,vec3(0,1,0))),v=cross(r,w);return vec3(dot(p,r),dot(p,v),dot(p,w));}
float mobil(vec3 p,inout int m,float d){float b=length(p-vec3(0,.7,0));if(b>2.6)return min(d,b-2.4);vec3 s=vec3(abs(p.x),p.yz);float c=box(p-vec3(0,.62,0),vec3(.88,.32,2.0),.16);c=smax(c,-(length(vec2(p.y-.33,abs(p.z)-1.25))-.40),.03);float k=box(p-vec3(0,1.12,-.25)+vec3(0,0,0),vec3(.74-.22*(p.y-1.0),.36,1.0-.75*(p.y-1.05)),.12);float g=k;c=smin(c,k,.07);U(d,m,c,10);
 U(d,m,max(k-.006,max(s.x-.60+.22*(p.y-1.),abs(p.y-1.18)-.17)),11);U(d,m,max(cyl((vec3(s.x-.78,p.y-.33,abs(p.z)-1.25)).yxz,.33,.11,.04),-1.),12);U(d,m,cyl((vec3(s.x-.86,p.y-.33,abs(p.z)-1.25)).yxz,.19,.05,.02),13);
 U(d,m,ell(s-vec3(.62,.72,1.93),vec3(.17,.085,.09)),14);U(d,m,box(p-vec3(0,.56,1.99),vec3(.42,.085,.03),.02),12);U(d,m,box(p-vec3(0,.40,2.03),vec3(.24,.06,.012),.005),15);return d;}
float motor(vec3 p,inout int m,float d){float b=length(p-vec3(0,.8,0));if(b>1.6)return min(d,b-1.4);vec3 s=vec3(abs(p.x),p.yz);U(d,m,cyl((p-vec3(0,.28,.62)).yxz,.28,.055,.04),12);U(d,m,cyl((p-vec3(0,.28,-.55)).yxz,.28,.06,.04),12);U(d,m,smin(box(p-vec3(0,.62,.42),vec3(.17,.30,.07),.06),box(p-vec3(0,.55,-.25),vec3(.14,.16,.50),.09),.12),16);U(d,m,cap(p,vec3(-.32,.98,.38),vec3(.32,.98,.38),.022),12);U(d,m,ell(p-vec3(0,.92,.48),vec3(.13,.10,.08)),14);
 U(d,m,smin(ell(p-vec3(0,1.12,-.12),vec3(.23,.33,.17)),cap(s,vec3(.20,1.28,-.10),vec3(.30,1.02,.30),.06),.08),17);U(d,m,cap(s,vec3(.11,.78,-.12),vec3(.19,.72,.26),.085),18);U(d,m,cap(s,vec3(.19,.72,.26),vec3(.17,.34,.22),.065),18);U(d,m,length(p-vec3(0,1.60,-.08))-.165,19);U(d,m,max(length(p-vec3(0,1.60,-.08))-.172,max(abs(p.y-1.60)-.055,-p.z-.0)),11);return d;}
float pohon(vec3 p,inout int m,float d,float h){float b=length(p-vec3(0,2.6,0));if(b>3.)return min(d,b-2.5);U(d,m,max(length(p.xz)-.13,p.y-2.2),3);float f=length(p-vec3(0,3.1+h,0))-1.05;f=smin(f,length(p-vec3(.7,2.5+h,.2))-.75,.3);f=smin(f,length(p-vec3(-.7,2.6,-.2))-.8,.3);f+=.5*(vn(p*2.6)-.5)+.25*(vn(p*7.)-.5);U(d,m,f*.65,4);return d;}
float rumah(vec3 p,inout int m,float d){U(d,m,box(p-vec3(0,1.4,0),vec3(1.7,1.4,1.5),.02),5);vec2 q=vec2(abs(p.x),p.y-2.7);U(d,m,max(dot(q,normalize(vec2(.62,1.)))-1.05,max(abs(p.z)-1.8,-q.y))*.9,6);U(d,m,min(box(p-vec3(-.75,1.5,1.5),vec3(.38,.45,.03),.01),box(p-vec3(.75,1.05,1.5),vec3(.36,.95,.03),.01)),7);return d;}
float solid(vec3 p,out int m){m=0;float d=p.y;
 if(p.z<2.){d=mobil(p-vec3(.62,0,-6.9),m,d);d=motor(p-vec3(-1.0,0,-4.3),m,d);d=rumah(p-vec3(-9.,0,-19.),m,d);d=rumah((p-vec3(9.5,0,-24.)),m,d);}
 float z=mod(p.z,8.)-4.,id=floor(p.z/8.);if(p.z<-6.||p.z>5.){d=pohon(vec3(p.x+5.6+.8*h31(vec3(id,1,1)),p.y,z),m,d,.6*h31(vec3(id,2,2)));d=pohon(vec3(p.x-7.6-.9*h31(vec3(id,3,1)),p.y,z+.8),m,d,.7*h31(vec3(id,4,2)));}else d=min(d,2.5+0.*z);
 vec3 q=lok(p);if(length(q)<1.6){vec3 e=q;e.x*=1.+.16*e.y;float s=pow(pow(abs(e.x)/.44,3.4)+pow(abs(e.y)/.285,3.4),1./3.4);float o=(s-1.)*.27;float bd=smax(o-.035,abs(q.z+.05)-.055,.035);bd=smin(bd,ell(q-vec3(0,0,-.16),vec3(.40,.25,.12)),.05);bd=smax(bd,-max(o,-(q.z+.16)),.012);U(d,m,bd*.8,1);
  U(d,m,max(length(q-vec3(0,0,-1.75))-1.752,max(o-.03,-q.z-.12))*.9,2);vec3 g=p-MP;U(d,m,cap(g,vec3(-.02,-.26,.07),vec3(-.10,-.62,.12),.026),8);U(d,m,cap(g,vec3(-.10,-.62,.12),vec3(-.9,-.72,.05),.040),9);U(d,m,cap(g,vec3(.10,-.60,.12),vec3(-.12,-.625,.12),.055),9);}
 else U(d,m,length(q)-1.2,1);return d;}
Mat mat(int m,vec3 p,inout vec3 n){if(m==0){float x=p.x;if(x>-2.3&&x<5.2){float f=vn(p*vec3(38,1,38)),g=fbm(p*vec3(.6,1,.25));n=normalize(n+vec3(f-.5,0,vn(p*vec3(38,1,38)+4.)-.5)*.35);vec3 c=vec3(.105,.108,.115)*(.65+.35*f+.5*g);float l=smoothstep(.075,.055,abs(x-1.75))*step(.45,fract(p.z/5.));l=max(l,smoothstep(.065,.045,min(abs(x+2.0),abs(x-4.9))));return M(mix(c,vec3(.70,.70,.66),l*.9),.75);}return M(rumput(p*.55,n),.85);}
 if(m==1||m==9){n=normalize(n+vec3(vn(p*260.)-.5,vn(p*260.+3.)-.5,0)*.22);Mat a=M(vec3(.020,.021,.024),.36);a.f0=.05;return a;}if(m==2)return Mat(vec3(.93,.95,.96),.0,1.,.04,vec3(0));if(m==8)return Mat(vec3(.82,.83,.85),.12,1.,.04,vec3(0));
 if(m==3)return M(vec3(.16,.10,.06),.9);if(m==4)return M(daun(p*.32,vec3(.03,.11,.018),vec3(.13,.29,.04),n),.6);if(m==5)return M(vec3(.72,.62,.48)*(.9+.15*fbm(p*3.)),.85);if(m==6)return M(vec3(.46,.14,.08)*(.7+.3*step(.3,fract(p.y*5.))),.7);if(m==7)return M(vec3(.05,.08,.11),.08);
 if(m==10){Mat a=M(vec3(.62,.022,.018),.10);a.f0=.07;return a;}if(m==11){Mat a=M(vec3(.015,.022,.03),.03);a.f0=.09;return a;}if(m==12)return M(vec3(.018),.45);if(m==13)return Mat(vec3(.75),.2,1.,.04,vec3(0));if(m==14){Mat a=M(vec3(.9),.05);a.em=vec3(2.6,2.5,2.1);return a;}if(m==15)return M(vec3(.75),.4);
 if(m==16){Mat a=M(vec3(.03,.12,.42),.12);a.f0=.06;return a;}if(m==17)return M(vec3(.07,.30,.22),.8);if(m==18)return M(vec3(.05,.07,.13),.85);Mat a=M(vec3(.88,.62,.06),.08);a.f0=.06;return a;}`};
