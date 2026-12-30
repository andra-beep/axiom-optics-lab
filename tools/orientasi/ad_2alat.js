ADEGAN.lup={warna:[.54,1.25,.04,.45],def:{Ld:'normalize(vec3(-.7,.95,.25))',Lc:'vec3(1.7,1.5,1.2)',Lpw:'500.',BNC:'12',STEP:'.75',MARCH:'170',GSH:'.8,.82,.84',Co:'vec3(.12,3.35,-2.35)',Ct:'vec3(.12,.08,.02)',Cf:'2.35',Ca:'.010',Cd:'3.55'},
kode:RUANG+`
#define TI .612
vec3 kaca(vec3 p){p-=vec3(.30,.60,-.28);p.yz*=rot(-TI);return p;}
float gir(vec3 p,vec3 c,float r,float n,float ph,float h){p-=c;float l=length(p.xz);if(l>r+.12)return max(l-r-.07,abs(p.y)-h);float a=atan(p.z,p.x);float d=l-r-.022*clamp(sin(a*n+ph)*2.,-1.,1.);
 float s=2.*PI/5.,b=mod(a+ph,s)-s*.5;float k=abs(l*sin(b))-.022;if(cos(b)<0.)k=1.;d=max(d,-max(max(l-r*.78,r*.30-l),-k)*1.);return max(d*.8,abs(p.y)-h);}
float solid(vec3 p,out int m){m=0;float d=p.y;vec3 w=p-vec3(-.22,0,.06);float l=length(w.xz);
 float cs=max(cyl(w-vec3(0,.12,0),1.17,.12,.05),-cyl(w-vec3(0,.23,0),1.03,.13,.01));U(d,m,cs,1);U(d,m,cyl(w-vec3(0,.05,0),1.04,.06,.0),2);
 vec3 kr=w;kr.xz*=rot(.8);kr-=vec3(-1.27,.12,0);U(d,m,max(cyl(kr.yxz,.10,.08,.02),-(.004-abs(sin(atan(kr.z,kr.y)*14.))*.004)),1);
 if(l<1.08&&p.y<.5){
 U(d,m,gir(w,vec3(.18,.165,-.10),.36,46.,.0,.018),3);U(d,m,gir(w,vec3(.18,.215,-.10),.115,16.,.2,.018),4);
 U(d,m,gir(w,vec3(-.33,.205,-.02),.30,40.,.3,.016),3);U(d,m,gir(w,vec3(-.33,.155,-.02),.10,14.,.1,.018),4);
 U(d,m,gir(w,vec3(-.10,.18,.48),.25,34.,.1,.016),4);U(d,m,gir(w,vec3(.55,.20,.36),.22,30.,.4,.016),3);U(d,m,gir(w,vec3(.62,.165,-.38),.19,26.,.0,.018),4);
 vec3 b=w-vec3(-.32,.19,-.58);float r=length(b.xz);float bl=max(abs(r-.27)-.022,abs(b.y)-.022);bl=min(bl,box(b,vec3(.27,.014,.018),.004));float sp=abs(mod(r-.012*atan(b.z,b.x)/PI*1.9,.024)-.012)-.0035;bl=min(bl,max(max(sp*.7,r-.15),abs(b.y-.03)-.007));U(d,m,bl,5);
 // jembatan dan batu rubi
 vec3 j=w-vec3(.42,.265,.0);j.xz*=rot(-1.0);
 for(int i=0;i<6;i++){vec3 c=i==0?vec3(.18,.255,-.10):i==1?vec3(-.33,.235,-.02):i==2?vec3(-.10,.205,.48):i==3?vec3(.55,.225,.36):i==4?vec3(.62,.195,-.38):vec3(-.32,.225,-.58);U(d,m,ell(w-c,vec3(.045,.028,.045)),6);}
 for(int i=0;i<5;i++){float a=float(i)*1.2566+.35;vec3 c=w-vec3(cos(a)*.88,.13,sin(a)*.88);c.xz*=rot(a*2.);U(d,m,max(cyl(c,.055,.03,.01),-box(c-vec3(0,.03,0),vec3(.07,.014,.009),.001)),7);}}
 vec3 q=kaca(p);float rq=length(q.xz);vec2 e=vec2(rq-.60,q.y);U(d,m,length(max(abs(e)-vec2(.022,.05),0.))-.018,8);
 vec3 dr=normalize(vec3(.90,0,-.43));U(d,m,cap(q,dr*.62,dr*.84,.040),8);U(d,m,smax(cap(q,dr*.90,dr*1.9,.082),-(dot(q,dr)-.84),.03),9);return d;}
float di0(vec3 p){vec3 q=kaca(p);return max(length(q-vec3(0,1.0,0))-1.16,length(q+vec3(0,1.0,0))-1.16);}
Mat mat(int m,vec3 p,inout vec3 n){vec3 w=p-vec3(-.22,0,.06);if(m==0){Mat a=M(kayu(p.zyx+vec3(3,0,1),vec3(.23,.105,.045),vec3(.095,.04,.018),n,1.3),.33);return a;}
 if(m==1){n=normalize(n+vec3(0,vn(vec3(length(p.xz)*260.,p.y*260.,1.))-.5,0)*.03);return Mat(vec3(.95,.66,.30),.16,1.,.04,vec3(0));}
 if(m==2){vec2 g=w.xz*11.;vec2 c=fract(g)-.5;float r=length(c);n=normalize(n+vec3(c.x,0,c.y)*.09*(.5+.5*sin(r*46.)));return Mat(vec3(.66,.67,.70)*(.8+.2*smoothstep(.55,.4,r)),.20,1.,.04,vec3(0));}
 float s=vn(vec3(length(w.xz)*150.,atan(w.z,w.x)*3.,0.));if(m==3){n=normalize(n+vec3(s-.5,0,s-.5)*.05);return Mat(vec3(.93,.60,.22),.20,1.,.04,vec3(0));}
 if(m==4){n=normalize(n+vec3(s-.5,0,.5-s)*.05);return Mat(vec3(.78,.80,.84),.17,1.,.04,vec3(0));}if(m==5)return Mat(vec3(.94,.70,.40),.10,1.,.04,vec3(0));
 if(m==6){Mat a=M(vec3(.62,.012,.055),.04);a.f0=.09;return a;}if(m==7)return Mat(vec3(.14,.24,.72),.14,1.,.04,vec3(0));if(m==8)return Mat(vec3(.86,.87,.89),.08,1.,.04,vec3(0));
 Mat a=M(kayu(kaca(p).zyx*2.+7.,vec3(.11,.035,.02),vec3(.035,.012,.008),n,1.),.16);a.f0=.06;return a;}`};
const INSET=(x,r)=>`#define IX ${x}\n#define IR ${r}\n`,LINGKAR=`
bool sisip(vec2 u,inout vec3 c){vec2 q=u-vec2(IX,0.);float r=length(q);if(r>IR)return false;float e=IR-.028;if(r>e){float t=(r-e)/.028;vec3 n=normalize(vec3(q/r*cos(t*PI),sin(t*PI)+.15));vec3 l=normalize(vec3(-.6,.75,.5));c=vec3(.018,.02,.026)+vec3(.55,.6,.7)*pow(max(dot(n,l),0.),14.)*.55+.05*max(dot(n,l),0.);return true;}
 c=isi(q/e)*smoothstep(1.,.86,r/e)*(1.-.28*pow(r/e,3.));return true;}`;
ADEGAN.mikroskop={warna:[.60,1.22,.015,.4],kepala:INSET('.355','.405'),def:{Ld:'normalize(vec3(-.65,.95,-.75))',Lc:'vec3(1.25,1.2,1.12)',Lpw:'300.',BNC:'7',STEP:'.85',Co:'vec3(.95,1.75,-4.6)',Ct:'vec3(.90,1.08,0)',Cf:'1.90',Ca:'.05',Cd:'4.7'},
kode:RUANG+`
vec3 isi(vec2 q){q*=rot(.16);q+=vec2(.013,.0)*fbm(vec3(q*5.,2.));vec2 g=vec2(q.x*2.05,q.y*4.7);float f1=9.,f2=9.;vec2 id=vec2(0),lc=vec2(0);vec2 i0=floor(g);for(int y=-1;y<=2;y++)for(int x=-2;x<=2;x++){vec2 i=i0+vec2(x,y);vec2 h=h22(i+17.);vec2 o=i+vec2(mod(i.y,2.)*.5,0)+(h-.5)*vec2(.42,.22);vec2 v=g-o;v.x*=.82;float d=max(abs(v.x)*1.15+abs(v.y)*.28,abs(v.y)+abs(v.x)*.05);d=mix(d,length(v),.28);if(d<f1){f2=f1;f1=d;id=i;lc=v;}else f2=min(f2,d);}
 float w=f2-f1;vec2 h=h22(id+3.);float gr=fbm(vec3(q*34.,h.x*9.)),g2=fbm(vec3(q*9.,h.y*5.));vec3 c=mix(vec3(.93,.60,.74),vec3(.97,.76,.84),h.x)*(.78+.42*g2);c*=mix(1.,.80,smoothstep(.5,.75,gr));c*=.88+.12*smoothstep(.0,.35,w);
 vec2 nc=(h22(id+9.)-.5)*vec2(.42,.16);vec2 nv=(lc-nc)*vec2(1.,.52);nv*=rot(h.x*3.);nv.x*=.82;float nr=length(nv);vec3 nk=mix(vec3(.30,.03,.17),vec3(.52,.10,.32),fbm(vec3(lc*26.,h.y*7.)));nk=mix(nk,vec3(.14,.0,.08),smoothstep(.028,.018,length(nv-vec2(.025,.012))));c=mix(c,nk,smoothstep(.108,.092,nr)*.94);c*=1.-.25*smoothstep(.15,.10,nr);
 float wl=smoothstep(.085,.035,w),wm=smoothstep(.022,.006,w);c=mix(c,vec3(.46,.10,.27),wl*.92);c=mix(c,vec3(.86,.48,.64),wm*.7);c*=1.+.10*(1.-smoothstep(.10,.16,abs(w-.13)));c=mix(c,c*vec3(1.05,.97,.95),q.x);return pow(c,vec3(2.0))*1.9;}
`+LINGKAR+`
float solid(vec3 p,out int m){m=0;float d=p.y;U(d,m,3.4-p.z,1);if(length(p-vec3(-.05,1.,0))>1.75)return min(d,length(p-vec3(-.05,1.,0))-1.45);
 float b=box(p-vec3(-.02,.09,0),vec3(.56,.09,.36),.075);b=smin(b,box(p-vec3(-.40,.16,0),vec3(.17,.09,.22),.07),.10);
 vec3 a=p-vec3(-.43,.78,0);a.x+=.10*cos(a.y*1.9);float ar=box(a,vec3(.105,.68,.115),.07);ar=smin(ar,box(p-vec3(-.24,1.41,0),vec3(.33,.095,.125),.08),.16);b=smin(b,ar,.12);U(d,m,b,2);
 U(d,m,smin(cyl(p-vec3(.04,1.50,0),.165,.10,.04),ell(p-vec3(.02,1.62,0),vec3(.17,.12,.17)),.05),2);
 vec3 e=p-vec3(-.02,1.62,0);e.xy*=rot(-.72);U(d,m,cyl(e-vec3(0,.22,0),.082,.21,.01),4);U(d,m,cyl(e-vec3(0,.47,0),.098,.085,.02),3);U(d,m,cyl(e-vec3(0,.57,0),.080,.03,.015),3);
 vec3 t=p-vec3(.04,1.33,0);U(d,m,cyl(t,.135,.055,.02),4);t.xy*=rot(-.12);U(d,m,min(cyl(t-vec3(0,-.13,0),.056,.09,.01),cyl(t-vec3(0,-.27,0),.038,.075,.012)),4);U(d,m,cyl(t-vec3(0,-.19,0),.0575,.012,.002),6);
 for(int i=0;i<2;i++){vec3 k=p-vec3(.04,1.33,0);k.xz*=rot(i==0?.5:-.5);k.xy*=rot(-.95);U(d,m,min(cyl(k-vec3(.0,-.13,0),.05,.075,.01),cyl(k-vec3(0,-.22,0),.034,.05,.01)),4);}
 U(d,m,box(p-vec3(.07,.83,0),vec3(.37,.026,.30),.014),3);U(d,m,box(p-vec3(-.22,.74,0),vec3(.20,.085,.09),.03),3);U(d,m,cyl(p-vec3(.04,.70,0),.095,.10,.015),3);
 U(d,m,box(p-vec3(.09,.866,-.02),vec3(.25,.008,.095),.003),5);U(d,m,box(p-vec3(.26,.882,.04),vec3(.10,.006,.018),.003),4);
 U(d,m,cyl(p-vec3(.04,.215,0),.115,.05,.02),3);U(d,m,cyl(p-vec3(.04,.262,0),.082,.006,.002),7);
 float kn=.0045*abs(sin(atan(p.y-.52,p.x+.52)*18.));U(d,m,cyl((p-vec3(-.52,.52,-.17)).xzy,.125-kn,.055,.012),3);U(d,m,cyl((p-vec3(-.52,.52,-.25)).xzy,.070-kn*.6,.05,.01),4);return d;}
Mat mat(int m,vec3 p,inout vec3 n){if(m==0){float f=fbm(p*vec3(5,1,5));Mat a=M(vec3(.40,.47,.52)*(.9+.2*f),.28);a.f0=.05;return a;}
 if(m==1){vec2 w=p.xy;vec3 c=mix(vec3(.16,.27,.33),vec3(.40,.54,.58),smoothstep(3.2,-1.6,w.x+w.y*.4));float s=smoothstep(.05,.0,abs(w.y-1.15)-.035)+smoothstep(.05,.0,abs(w.y-2.25)-.035);vec2 i=floor(w*vec2(3.4,1.));float bo=step(.35,h22(i).x)*smoothstep(.36,.30,abs(fract(w.x*3.4)-.5))*smoothstep(.0,.03,mod(w.y-1.18,1.1))*step(mod(w.y-1.18,1.1),.30+.35*h22(i+5.).y);c=mix(c,mix(vec3(.55,.30,.12),vec3(.12,.36,.42),h22(i+2.).x),bo*.75*step(1.18,w.y));c=mix(c,vec3(.52,.42,.30),min(s,1.));return M(c,.9);}
 if(m==2){n=normalize(n+vec3(vn(p*150.)-.5,vn(p*150.+3.)-.5,vn(p*150.+7.)-.5)*.035);Mat a=M(vec3(.80,.81,.80),.22);a.f0=.05;return a;}if(m==3){n=normalize(n+vec3(vn(p*230.)-.5,vn(p*230.+3.)-.5,vn(p*230.+7.)-.5)*.16);Mat a=M(vec3(.022,.024,.028),.34);a.f0=.05;return a;}
 if(m==4)return Mat(vec3(.84,.85,.87),.13,1.,.04,vec3(0));if(m==5){vec2 q=p.xz-vec2(.06,-.02);Mat a=M(mix(vec3(.72,.82,.86),vec3(.80,.18,.42),smoothstep(.075,.055,length(q))),.05);a.em=vec3(.8,.75,.6)*smoothstep(.09,.02,length(q))*.7;return a;}
 if(m==6)return M(vec3(.75,.45,.05),.3);Mat a=M(vec3(1),.3);a.em=vec3(7.,6.2,4.6);return a;}`};
ADEGAN.teropong={warna:[1.15,1.16,-.01,.38],kepala:INSET('.345','.42'),def:{Ld:'normalize(vec3(-.55,.8,-.5))',Lc:'vec3(.60,.68,.92)',Lpw:'500.',BNC:'5',MAXT:'40.',STEP:'.8',Co:'vec3(1.0,1.15,-5.2)',Ct:'vec3(.92,1.42,0)',Cf:'1.95',Ca:'.01',Cd:'5.2'},
kode:`
#define MO normalize(vec3(-.097,.512,1.925))
float kw(vec3 p,float s,float a){vec3 g=p*s,i0=floor(g);float h=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 i=i0+vec3(x,y,z);float q=h31(i+s);if(q<.42)continue;vec3 o=i+vec3(h31(i+1.3),h31(i+5.7),h31(i+9.1));o=normalize(o)*s;float r=.22+.42*h31(i+3.3)*h31(i+4.4),d=length(g-o)/r;if(d<1.7){h+=r*(d<1.?mix(-.62,.30,pow(d,2.6)):.30*pow(1.-(d-1.)/.7,2.5));if(r>.42)h+=r*.22*smoothstep(.2,.0,d);}}return h*a;}
float tb(vec3 p){return kw(p,2.6,.040)+kw(p+.0,6.1,.020)+kw(p,13.,.0095)+kw(p,27.,.0042)+.006*fbm(p*22.);}
vec3 bul(vec2 q,float hl){float r2=dot(q,q);if(r2>1.)return vec3(0);vec3 n=vec3(q,sqrt(1.-r2));n.xy*=rot(.3);vec3 l=normalize(vec3(-.80,.36,.62));l.xy*=rot(.3);float e=.0035;vec3 t=normalize(cross(n,vec3(.1,1,.2))),b=cross(n,t);float h=tb(n);vec3 nn=normalize(n-(t*(tb(normalize(n+t*e))-h)+b*(tb(normalize(n+b*e))-h))/e*hl);
 float mr=smoothstep(.50,.62,fbm(n*1.75+vec3(1.7,.3,4.)));float al=mix(.62,.27,mr)*(.80+.4*fbm(n*9.));al+=.14*smoothstep(.62,.8,fbm(n*30.))*.6;float nl=max(dot(nn,l),0.)*smoothstep(-.06,.12,dot(n,l));return vec3(1.,.955,.87)*al*(nl*1.55+.006);}
vec3 isi(vec2 q){vec3 c=vec3(.004,.006,.013);vec2 m=(q-vec2(.03,.0))/.86;float r=length(m);c+=vec3(.05,.06,.09)*exp(-max(r-1.,0.)*9.)*.5;return r<1.?bul(m,1.):c;}
`+LINGKAR+`
vec3 env(vec3 d,bool sp){vec3 c=mix(vec3(.075,.085,.15),vec3(.008,.014,.045),smoothstep(-.02,.55,d.y));c+=vec3(.22,.12,.08)*exp(-max(d.y,0.)*14.)*.55;if(!sp)return c*1.5;float a=dot(d,normalize(vec3(.75,.45,-.35)));float mw=exp(-a*a*26.);float f=fbm(d*5.5+2.);c+=vec3(.11,.10,.15)*mw*smoothstep(.32,.78,f)*1.6;
 for(int k=0;k<3;k++){vec3 g=d*(75.+float(k)*70.),i=floor(g);float h=h31(i+float(k)*7.);if(h>.965-.03*mw){vec3 o=i+.5+.25*vec3(h31(i+1.),h31(i+2.),h31(i+3.))-.12;float s=length(g-o);c+=mix(vec3(.75,.85,1.),vec3(1.,.86,.7),h31(i+4.))*exp(-s*s*75.)*(k==0?3.6:1.4)*smoothstep(-.02,.2,d.y);}}
 vec3 m=MO;float x=dot(d,m);vec3 r=normalize(cross(vec3(0,1,0),m)),v=cross(m,r);vec2 q=vec2(dot(d,r),dot(d,v))/.029;if(x>0.&&dot(q,q)<1.)c=bul(q,.4)*1.7;c+=vec3(.55,.6,.75)*(exp((x-1.)*900.)*.30+exp((x-1.)*70.)*.07);return c;}
vec3 tab(vec3 p){p-=vec3(-.35,1.55,0);p.xz*=rot(.30);p.xy*=rot(-.74);return p;}
float solid(vec3 p,out int m){m=0;float h=.22*sin(p.x*.5+1.)*sin(p.z*.35)+.03*vn(p*vec3(3,1,3));float d=(p.y-h-.05*vn(vec3(p.x*26.,0,p.z*26.))-.03*vn(vec3(p.x*70.,0,p.z*70.)))*.75;if(p.z<9.)U(d,m,length(p.xy-vec2(0,0))+99.,0);
 float zz=16.-p.z;float tr=1.2+1.3*fbm(vec3(p.x*.7,0,3.))+.5*vn(vec3(p.x*5.,0,1.));U(d,m,max(zz,(p.y-tr)*.6),1);if(length(p-vec3(-.35,1.1,0))>2.1)return min(d,length(p-vec3(-.35,1.1,0))-1.75);
 vec3 q=tab(p);U(d,m,max(cyl(q-vec3(0,.10,0),.150,.78,.012),-cyl(q-vec3(0,.95,0),.135,.12,.0)),2);U(d,m,max(cyl(q-vec3(0,.98,0),.180,.17,.012),-cyl(q-vec3(0,1.08,0),.160,.12,.0)),3);U(d,m,cyl(q-vec3(0,.80,0),.156,.02,.004),5);U(d,m,cyl(q-vec3(0,-.70,0),.156,.035,.006),3);
 U(d,m,cyl(q-vec3(0,-.84,0),.065,.12,.006),5);vec3 k=q-vec3(0,-1.0,0);U(d,m,box(k,vec3(.075,.075,.07),.03),3);U(d,m,cyl((k-vec3(.14,.02,0)).yxz,.052,.11,.01),3);U(d,m,cyl((k-vec3(.27,.02,0)).yxz,.062,.03,.01),3);
 vec3 f=q-vec3(.235,-.42,-.03);U(d,m,cyl(f,.036,.24,.006),3);U(d,m,cyl(f-vec3(0,.21,0),.046,.05,.006),5);U(d,m,min(box(f-vec3(-.05,.1,0),vec3(.06,.012,.015),.004),box(f-vec3(-.05,-.1,0),vec3(.06,.012,.015),.004)),5);
 U(d,m,min(max(abs(length(q.xz)-.158)-.014,abs(q.y-.18)-.035),max(abs(length(q.xz)-.158)-.014,abs(q.y+.18)-.035)),3);U(d,m,box(q-vec3(-.17,0,0),vec3(.022,.26,.035),.01),5);
 vec3 a=p-vec3(-.35,0,0);U(d,m,cap(a,vec3(-.06,1.44,0),vec3(.0,1.22,0),.062),3);U(d,m,cap(a,vec3(0,1.24,0),vec3(0,1.05,0),.045),5);U(d,m,cyl(a-vec3(0,1.12,0),.10,.045,.02),3);
 for(int i=0;i<3;i++){float g=float(i)*2.094+.45;vec3 e=vec3(cos(g),0,sin(g));U(d,m,cap(a,vec3(0,1.1,0)+e*.08,vec3(0,.52,0)+e*.42,.030),5);U(d,m,cap(a,vec3(0,.56,0)+e*.39,vec3(0,-.1,0)+e*.76,.021),3);}return d;}
Mat mat(int m,vec3 p,inout vec3 n){if(m==0){float f=vn(p*vec3(60,8,60));return M(mix(vec3(.030,.055,.028),vec3(.085,.125,.05),f)*(.6+.8*fbm(p*2.)),.8);}if(m==1)return M(vec3(.006,.009,.012),1.);
 if(m==2){Mat a=M(vec3(.80,.82,.86),.16);a.f0=.06;return a;}if(m==3){Mat a=M(vec3(.03,.033,.042),.3);a.f0=.06;return a;}return Mat(vec3(.72,.76,.84),.16,1.,.04,vec3(0));}`};
const LUAR=`vec3 env(vec3 d,bool sp){float y=max(d.y,0.);vec3 c=mix(vec3(.40,.64,.92),vec3(.10,.30,.78),pow(y,.55));if(d.y>0.){vec2 q=d.xz/(d.y+.16);float f=fbm(vec3(q*1.15+3.,1.)),g=fbm(vec3(q*1.15+vec2(3.08,3.06),1.));float a=smoothstep(.56,.76,f);c=mix(c,mix(vec3(.80,.86,.95),vec3(1.25,1.22,1.17),clamp(.6+(f-g)*5.,0.,1.)),a*smoothstep(.0,.16,d.y)*.92);}
 float h=.03+.05*fbm(vec3(atan(d.x,d.z)*3.,2.,0.));c=mix(c,mix(vec3(.05,.13,.06),vec3(.16,.30,.27),smoothstep(-.02,.1,d.y)),smoothstep(h+.004,h-.004,d.y));c*=sp?1.65:1.25;if(sp)c+=vec3(1.,.9,.7)*pow(max(dot(d,Ld),0.),900.)*14.;return c;}
vec3 daun(vec3 p,vec3 a,vec3 b,inout vec3 n){float f=vn(p*17.),g=vn(p*39.);n=normalize(n+(vec3(vn(p*31.),vn(p*31.+5.),vn(p*31.+9.))-.5)*1.5);return mix(a,b,f*.6+g*.4)*(.55+.9*g);}
vec3 rumput(vec3 p,inout vec3 n){float f=vn(p*vec3(46,1,46)),g=fbm(p*vec3(1.6,1,1.6));n=normalize(n+vec3(f-.5,0,vn(p*vec3(46,1,46)+7.)-.5)*1.1);return mix(vec3(.035,.085,.016),vec3(.115,.185,.040),f*.55+g*.45)*(.7+.6*f);}
`;
ADEGAN.kotak={warna:[.66,1.2,.03,.36],def:{Ld:'normalize(vec3(-.55,.95,-.62))',Lc:'vec3(2.7,2.4,1.95)',Lpw:'3000.',BNC:'7',MAXT:'40.',STEP:'.72',Co:'vec3(-2.3,1.45,-5.2)',Ct:'vec3(-.80,.88,0)',Cf:'1.50',Ca:'.025',Cd:'5.35'},
kode:LUAR+`
#define HL vec3(.18,.62,0)
float phn(vec3 p,inout int m,float d){p-=vec3(-2.75,0,.15);if(length(p-vec3(0,.9,0))>1.5)return min(d,length(p-vec3(0,.9,0))-1.2);vec3 t=p;t.x+=.05*sin(p.y*4.);float r=.085+.05*exp(-p.y*7.)-.02*p.y;float b=max(length(t.xz)-r-.012*fbm(vec3(atan(t.z,t.x)*5.,p.y*5.,0.)),max(p.y-1.05,-p.y-.1));U(d,m,b*.8,3);
 U(d,m,min(cap(p,vec3(-.03,.62,0),vec3(-.32,.98,.05),.032),cap(p,vec3(-.02,.68,0),vec3(.30,1.0,-.05),.03)),3);
 float f=length(p-vec3(0,1.36,0))-.36;f=smin(f,length(p-vec3(-.36,1.10,.06))-.29,.1);f=smin(f,length(p-vec3(.37,1.12,-.04))-.30,.1);f=smin(f,length(p-vec3(.08,1.04,-.24))-.26,.1);f=smin(f,length(p-vec3(-.20,1.42,-.05))-.24,.1);f=smin(f,length(p-vec3(.24,1.45,.03))-.22,.1);
 if(f<.15)f+=.10*(vn(p*9.)-.5)+.085*(vn(p*21.)-.5)+.05*(vn(p*47.)-.5);U(d,m,f*.75,4);
 for(int i=0;i<7;i++){vec2 h=h22(vec2(i,11.));float a=-2.75+2.3*h.x,e=-.15+1.0*float(i)/7.;vec3 c=vec3(cos(a)*.52,1.17+e*.36,sin(a)*.40);U(d,m,length(p-c)-.048,5);}return d;}
float solid(vec3 p,out int m){m=0;float d=p.y;if(d<.2)d-=.045*vn(vec3(p.x*24.,0,p.z*24.))+.03*vn(vec3(p.x*61.,0,p.z*61.));d*=.8;d=phn(p,m,d);
 vec3 b=p-vec3(1.0,.62,0);if(length(b)<1.9){float o=box(b,vec3(.82,.56,.52),.012),i=box(b-vec3(0,0,-.10),vec3(.785,.525,.585),.004);float s=max(o,-i);s=max(s,-(length(p.yz-HL.yz)-.026));U(d,m,s,1);U(d,m,box(b-vec3(.765,0,.0),vec3(.012,.515,.465),.004),2);
  U(d,m,max(box(b-vec3(0,.565,0),vec3(.824,.006,.085),.002),-1.),6);U(d,m,max(abs(length((p-HL).yz)-.045)-.018,abs(p.x-.176)-.006),7);}else U(d,m,length(b)-1.5,1);return d;}
void portal(vec3 p,inout vec3 ro,inout vec3 rd){float a=rnd()*6.283,r=sqrt(rnd())*.013;vec3 h=HL+vec3(0,cos(a)*r,sin(a)*r);rd=normalize(h-p);ro=h+rd*.10;}
Mat mat(int m,vec3 p,inout vec3 n){if(m==0)return M(rumput(p,n),.8);if(m==3){vec3 q=vec3(atan(p.z-.15,p.x+2.75)*4.,p.y*5.,1.);float f=fbm(q*2.);n=normalize(n+vec3(f-.5,0,f-.5)*.8);return M(mix(vec3(.10,.055,.03),vec3(.30,.19,.11),f),.9);}if(m==4)return M(daun(p,vec3(.03,.13,.018),vec3(.16,.36,.045),n),.55);if(m==5){Mat a=M(vec3(.74,.025,.02),.18);return a;}
 if(m==2){Mat a=M(vec3(.93,.90,.84),.9);if(n.x<-.5)a.me=-1.;return a;}if(m==6)return M(vec3(.62,.50,.30),.16);if(m==7)return Mat(vec3(.80,.82,.85),.2,1.,.04,vec3(0));
 vec3 b=p-vec3(1.0,.62,0);bool dl=abs(b.x)<.79&&abs(b.y)<.53&&b.z<.49&&b.z>-.515;if(dl)return M(vec3(.012,.011,.010),.95);float f=fbm(p*vec3(30,30,30)),g=fbm(vec3(p.x*4.,p.y*70.,p.z*4.));vec3 c=vec3(.54,.345,.185)*(.80+.18*f+.22*g);if(b.z<-.51){float k=max(abs(b.x)-.785,abs(b.y)-.525);c*=.62+.38*step(.0,sin((b.x+b.y)*330.));}
 n=normalize(n+vec3(f-.5)*.12);return M(c,.85);}`};
