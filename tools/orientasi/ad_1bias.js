const RUANG=`vec3 env(vec3 d,bool sp){vec3 c=mix(vec3(.34,.30,.27),vec3(.62,.66,.72),smoothstep(-.3,.9,d.y));vec2 w=vec2(atan(d.x,-d.z),d.y);
 vec2 q=abs(w-vec2(-1.75,.42))-vec2(.62,.40);float k=smoothstep(.03,-.03,max(q.x,q.y));vec2 g=abs(w-vec2(-1.75,.42));k*=smoothstep(.012,.03,g.x)*smoothstep(.012,.03,abs(g.y-.06));c+=vec3(1.,.95,.86)*k*7.;
 vec2 r=abs(w-vec2(1.9,.35))-vec2(.35,.5);c+=vec3(.6,.75,1.)*smoothstep(.08,-.08,max(r.x,r.y))*1.6;return c;}`;
ADEGAN.sedotan={warna:[.72,1.28,.035,.4],def:{Ld:'normalize(vec3(-.75,.85,-.35))',Lc:'vec3(1.5,1.32,1.08)',Lpw:'500.',BNC:'16',GSH:'.55,.6,.62',Co:'vec3(.12,1.12,-3.6)',Ct:'vec3(0.05,.72,0)',Cf:'2.0',Ca:'.035',Cd:'3.62'},
kode:RUANG+`
float Rr(float y){return .37+.075*y;}
float solid(vec3 p,out int m){m=0;float d=p.y;vec3 a=vec3(-.135,.088,-.02),b=vec3(.60,1.52,.29);float s=max(cap(p,a,b,.043),-(cap(p,a-(b-a),b+(b-a),.037)));vec3 e=normalize(b-a);s=max(s,max(dot(p-b,e),dot(a-p,e)));U(d,m,s,1);U(d,m,2.6-p.z,2);
 vec3 q=p-vec3(.98,.2,.75);q.xz*=rot(.4);float l=length(q*vec3(1,1.08,1));float jr=ell(q,vec3(.225,.2,.225));jr=smax(jr,-(length(vec2(length(q.xz),q.y-.22))-.055),.06);U(d,m,jr,3);U(d,m,cap(q,vec3(0,.15,0),vec3(.03,.27,.01),.011),4);
 vec3 r=p-vec3(-1.12,.0,1.0);U(d,m,max(cyl(r-vec3(0,.2,0),.27,.2,.02),-cyl(r-vec3(0,.3,0),.245,.24,.02)),5);return d;}
float di0(vec3 p){float r=length(p.xz),R=Rr(p.y);float o=max((r-R)*.997,abs(p.y-.56)-.56),i=max((r-R+.032)*.997,.085-p.y);o=smax((r-R)*.997,abs(p.y-.56)-.56,.03);return smax(o,-i,.018);}
float di1(vec3 p){float r=length(p.xz),R=Rr(p.y)-.029;float mn=.012*exp(-(R-r)*28.);return max((r-R)*.997,max(.08-p.y,(p.y-.74-mn)*.9));}
vec3 serap(int k){return k==0?vec3(.35,.12,.18):vec3(.22,.05,.02);}
Mat mat(int m,vec3 p,inout vec3 n){if(m==0){Mat a=M(kayu(p.xyz*vec3(1,1,1),vec3(.50,.29,.14),vec3(.27,.14,.065),n,1.5),.38);a.f0=.045;return a;}
 if(m==1){vec3 a=vec3(-.135,.088,-.02),b=vec3(.60,1.52,.29),e=normalize(b-a);float t=dot(p-a,e),g=atan(p.z-a.z-e.z*t,p.x-a.x-e.x*t);float s=smoothstep(-.04,.04,sin(t*30.+g));Mat c=M(mix(vec3(.80,.035,.03),vec3(.9,.88,.84),s),.22);c.f0=.05;return c;}
 if(m==2){n=normalize(n+vec3(fbm(p*40.)-.5,fbm(p*40.+9.)-.5,0)*.1);return M(mix(vec3(.13,.24,.28),vec3(.30,.44,.47),smoothstep(-1.6,1.9,-p.x+p.y*.6))*(.85+.3*fbm(p*2.)),.9);}
 if(m==3){vec3 q=p-vec3(.98,.2,.75);float k=fbm(q*vec3(7,3,7));vec3 c=mix(vec3(.62,.03,.02),vec3(.85,.42,.08),smoothstep(.45,.8,k+q.y*.7));c*=.85+.3*step(.8,vn(q*70.));Mat a=M(c,.25);return a;}
 if(m==4)return M(vec3(.12,.07,.03),.8);Mat a=M(vec3(.10,.22,.30),.2);a.f0=.06;return a;}`};
ADEGAN.berlian={warna:[.9,1.25,0.,.5],def:{Ld:'normalize(vec3(-.4,1.,-.6))',Lc:'vec3(1.1,1.05,1.2)',Lpw:'200.',DISP:'true',BNC:'26',BATAS:'7.',Co:'vec3(0,1.75,-3.1)',Ct:'vec3(0,.27,.05)',Cf:'2.25',Ca:'.02',Cd:'3.35',GSH:'.35,.36,.42'},
kode:`
vec3 env(vec3 d,bool sp){vec3 c=mix(vec3(.012,.012,.02),vec3(.05,.055,.085),smoothstep(-.2,1.,d.y));if(d.y>.05){vec2 u=vec2(atan(d.x,-d.z)*2.6,d.y*5.2);vec2 i=floor(u),f=fract(u)-.5;vec2 h=h22(i+3.);float r=.13+.15*h.x;c+=vec3(1.,.97,.92)*step(.6,h.y)*smoothstep(r,r*.75,length(f))*(sp?11.:0.);}
 c+=vec3(.75,.85,1.)*smoothstep(.72,.9,dot(d,normalize(vec3(-.65,.7,-.55))))*(sp?1.6:2.4);return c;}
float mtl(vec3 p){p.y*=1.;float a=atan(p.z,p.x),r=length(p.xz);float s=PI/8.;float a8=abs(mod(a,2.*s)-s);float a8b=abs(mod(a+s,2.*s)-s);float a16=abs(mod(a+0.,s)-s*.5);
 float x8=r*cos(a8),x8b=r*cos(a8b),x16=r*cos(a16);float d=p.y-.165;
 d=max(d,dot(vec2(x8,p.y),vec2(sin(.593),cos(.593)))-(.5*sin(.593)+.014*cos(.593)));
 d=max(d,dot(vec2(x16,p.y),vec2(sin(.70),cos(.70)))-(.497*sin(.70)+.014*cos(.70)));
 d=max(d,dot(vec2(x8b,p.y),vec2(sin(.40),cos(.40)))-(.305*sin(.40)+.150*cos(.40)));
 d=max(d,x16-.495);
 d=max(d,dot(vec2(x8,p.y),vec2(sin(.712),-cos(.712)))-(.5*sin(.712)+.010*cos(.712)));
 return max(d,dot(vec2(x16,p.y),vec2(sin(.738),-cos(.738)))-(.497*sin(.738)+.010*cos(.738)));}
vec3 put(vec3 p,float x,float g){p-=vec3(x,.334*.98+.012,0);p.xz*=rot(g);p.yz*=rot(-.712);p.xz*=rot(PI/8.+PI/4.);return p/.98;}
float solid(vec3 p,out int m){m=0;return p.y-.006*fbm(p*3.);}
float di0(vec3 p){return mtl(put(p,-.62,.22))*.98;}
float di1(vec3 p){return mtl(put(p,.62,-.22))*.98;}
float ior(int k,float w){float x=w<0.?.5:w;return k<0?1.:k==0?2.405+.062*x*x+.0*x:1.51+.014*x;}
vec3 serap(int k){return k==0?vec3(.02):vec3(.10,.05,.07);}
Mat mat(int m,vec3 p,inout vec3 n){float f=vn(p*170.),g=fbm(p*vec3(9,1,9));n=normalize(n+vec3(vn(p*190.)-.5,0,vn(p*190.+5.)-.5)*.7);vec3 c=mix(vec3(.012,.010,.030),vec3(.032,.024,.075),f*.6+g*.4);return M(c,.95);}`,
tulis(x){x.font='600 30px Segoe UI,Arial';x.textAlign='center';x.fillStyle='rgba(255,255,255,.92)';x.shadowColor='#000';x.shadowBlur=8;x.fillText('Berlian',262,552);x.fillText('Kaca',698,552)}};
ADEGAN.tetesAir={warna:[.40,1.25,.045,.5],def:{Ld:'normalize(vec3(-.8,.75,.45))',Lc:'vec3(1.75,1.55,1.28)',Lpw:'900.',BNC:'10',Co:'vec3(0.05,3.55,-2.35)',Ct:'vec3(0,.12,.0)',Cf:'2.45',Ca:'.07',Cd:'4.05',GSH:'.62,.68,.72'},
kanvas(){const c=document.createElement('canvas');c.width=2048;c.height=2048;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,2048,2048);x.fillStyle='#000';x.font='92px Georgia,serif';const T=['Setelah hujan reda, daun di halaman','rumah masih basah. Pada ujungnya','menggantung setetes air yang bening','dan bulat. Rani mendekat perlahan,','lalu melihat sesuatu di baliknya.','Tulang daun yang semula samar kini','tampak begitu jelas. Ia mengusap','matanya, lalu melihatnya sekali lagi.','Ternyata bukan daunnya yang berubah.','Ada sesuatu yang terjadi pada cahaya','ketika melewati tetes air itu. Rani','berlari mengambil buku catatannya.','Ia ingin tahu apa penyebabnya, dan','apakah tetes yang lebih besar akan','memberi hasil yang berbeda.'];T.forEach((s,i)=>{const w=x.measureText(s).width;x.save();x.translate(150,150+i*132);x.scale(1748/w,1);x.fillText(s,0,0);x.restore()});return c},
kode:RUANG+`
float solid(vec3 p,out int m){m=0;return p.y;}
float di0(vec3 p){return 1e9;}
float di1(vec3 p){vec3 q=p-vec3(-.02,.30,.02);float a=atan(q.z,q.x);float d=ell(q,vec3(.60+.018*sin(a*2.+.6),.475,.56));vec3 r=p-vec3(1.02,.045,-.42);d=min(d,ell(r,vec3(.105,.085,.10)));r=p-vec3(.86,.03,.62);d=min(d,ell(r,vec3(.075,.06,.07)));r=p-vec3(-1.12,.03,.52);d=min(d,ell(r,vec3(.085,.065,.08)));return max(d,.0012-p.y);}
vec3 serap(int k){return vec3(.10,.03,.02);}
Mat mat(int m,vec3 p,inout vec3 n){float f=fbm(p*vec3(60,1,60)),g=fbm(p*vec3(3,1,3)),s=fbm(vec3(p.x*14.+p.z*30.,0,p.z*120.));n=normalize(n+vec3(f-.5,0,vn(p*140.)-.5)*.22);vec3 c=vec3(.86,.79,.65)*(.90+.12*g+.10*(f-.5)+.05*(s-.5));vec2 uv=vec2(p.x,p.z)/4.1+.5;float t=texture(tex,uv).r;t=smoothstep(.15,.8,t+(f-.5)*.35);c*=mix(vec3(.006,.006,.009),vec3(1),t);
 float b=length((p.xz-vec2(-.02,.02))/vec2(.60,.56));c*=1.-.16*smoothstep(1.12,.95,b);Mat a=M(c,.95);a.f0=.012;return a;}`};
ADEGAN.prisma={warna:[1.25,1.2,0.,.45],def:{Ld:'normalize(vec3(.3,1.,.5))',Lc:'vec3(.15,.17,.24)',Lpw:'60.',BNC:'14',BATAS:'9.',Co:'vec3(.25,3.1,-2.5)',Ct:'vec3(.2,.05,-.02)',Cf:'2.15',Ca:'.025',Cd:'3.95',GSH:'.6,.65,.7'},
kode:`
#define SI .92
vec2 nn(int i){float a=float(i)*2.0944+1.5708+PI;return vec2(cos(a),sin(a));}
float tri(vec2 p){return max(dot(p,nn(0)),max(dot(p,nn(1)),dot(p,nn(2))))-SI*.2887;}
vec3 env(vec3 d,bool sp){vec3 c=mix(vec3(.010,.012,.022),vec3(.03,.04,.075),smoothstep(-.1,1.,d.y));vec2 w=vec2(atan(d.x,d.z),d.y);vec2 q=abs(w-vec2(-.55,.5))-vec2(.32,.20);c+=vec3(.55,.72,1.)*smoothstep(.05,-.05,max(q.x,q.y))*4.;q=abs(w-vec2(2.4,.62))-vec2(.5,.10);c+=vec3(1.,.9,.75)*smoothstep(.05,-.05,max(q.x,q.y))*3.;return c;}
float solid(vec3 p,out int m){m=0;return p.y;}
float di0(vec3 p){vec2 w=vec2(tri(p.xz),abs(p.y-.312)-.308)+.012;return min(max(w.x,w.y),0.)+length(max(w,0.))-.012;}
float ior(int k,float w){return k<0?1.:1.52;}
vec3 serap(int k){return vec3(.25,.10,.14);}
float sg(vec2 p,vec2 a,vec2 b,float w){vec2 q=p-a,e=b-a;float l=length(e);e/=l;float t=dot(q,e);if(t<0.||t>l)return 0.;float d=(q.x*e.y-q.y*e.x)/w;return exp(-d*d);}
float kena(vec2 o,vec2 d,out vec2 n,bool dalam){float t=1e9;n=vec2(0);for(int i=0;i<3;i++){vec2 k=nn(i);float a=dot(d,k);if(dalam?a>1e-4:a<-1e-4){float s=(SI*.2887-dot(o,k))/a;if(s>1e-3){vec2 h=o+d*s;if(dalam?s<t:(tri(h)<1e-3&&s<t)){t=s;n=k;}}}}return t;}
vec3 cahaya(vec2 p){vec3 c=vec3(0);vec2 e=vec2(-.16,.06),d=normalize(vec2(1.,.42)),o=e-d*4.;vec2 n;float t=kena(o,d,n,false);vec2 a=o+d*t;c+=vec3(1.,.98,.94)*sg(p,o,a,.020)*6.;
 vec2 dt=e*0.;float J=rnd();for(int i=0;i<16;i++){float w=(float(i)+J)/16.;float N=1.465+.19*w;vec2 r=refract(d,n,1./N),m;float s=kena(a,r,m,true);vec2 b=a+r*s;vec3 k=spek(w)/16.;c+=k*sg(p,a,b,.020)*5.;vec2 q=refract(r,-m,N);if(dot(q,q)>.1){float l=length(p-b);c+=k*sg(p,b,b+q*5.,.020+.004*l)*5.2;}}return c;}
Mat mat(int m,vec3 p,inout vec3 n){float f=fbm(p*vec3(34,1,34)),g=fbm(p*vec3(2.5,1,2.5));n=normalize(n+vec3(f-.5,0,vn(p*90.)-.5)*.10);Mat a=M(vec3(.085,.09,.11)*(.7+.6*g)*(.8+.4*f),.42);a.em=cahaya(p.xz)*(.72+.56*f);return a;}`};
