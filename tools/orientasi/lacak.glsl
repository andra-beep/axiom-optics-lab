#ifndef MAXT
#define MAXT 24.
#endif
#ifndef MARCH
#define MARCH 200
#endif
#ifndef BNC
#define BNC 12
#endif
int med(vec3 p){if(di0(p)<0.)return 0;if(di1(p)<0.)return 1;return -1;}
float nrm(int k,vec3 p){int m;return k==0?solid(p,m):k==1?di0(p):di1(p);}
vec3 grad(int k,vec3 p,float e){vec3 n=vec3(0);for(int i=min(frame,0);i<4;i++){vec3 h=vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))*2.-1.;n+=h*nrm(k,p+h*e);}return normalize(n);}
vec3 arah(vec3 n,float pw){float u=rnd(),v=rnd()*2.*PI;float c=pow(u,1./(pw+1.)),s=sqrt(max(0.,1.-c*c));vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t);return normalize(t*cos(v)*s+b*sin(v)*s+n*c);}
vec3 teduh(vec3 p,vec3 l){float t=.01;vec3 c=vec3(1);bool g=false;for(int i=0;i<90;i++){int m;vec3 q=p+l*t;float d=solid(q,m);if(d<.0008)return vec3(0);float e=min(di0(q),di1(q));if(e<0.)g=true;t+=min(max(d,.002),max(abs(e),.03));if(t>MAXT*.7)break;}return g?vec3(GSH):c;}
vec3 trace(vec3 ro,vec3 rd){vec3 thr=vec3(1),L=vec3(0);float wl=-1.;bool sp=true,ds=false;
 for(int b=0;b<BNC;b++){float t=0.,d=1.;int m=0;int k=-1;vec3 p=ro;
  for(int i=0;i<MARCH;i++){p=ro+rd*t;d=solid(p,m);float a=abs(di0(p)),c=abs(di1(p));k=0;if(a<d){d=a;k=1;}if(c<d){d=c;k=2;}if(d<.0003+t*.00004)break;t+=d*STEP;if(t>MAXT){k=-1;break;}}
  int md=med(ro);if(md>=0)thr*=exp(-serap(md)*min(t,MAXT));
  if(k<0){vec3 ev=thr*env(rd,sp);L+=ds?min(ev,vec3(1.4)):ev;break;}
  if(k>0){vec3 n=grad(k,p,.0006);if(dot(n,rd)>0.)n=-n;float e=.0022;int A=med(p+n*e),B=med(p-n*e);
   if(A==B){ro=p-n*e;if(k==1&&A<0)ro=p+rd*.004;continue;}
   if(wl<0.&&DISP){wl=rnd();thr*=spek(wl);}
   float n1=ior(A,wl),n2=ior(B,wl),r=n1/n2,c=-dot(n,rd),s2=r*r*(1.-c*c),F=1.;
   if(s2<1.){float ct=sqrt(1.-s2),rs=(n1*c-n2*ct)/(n1*c+n2*ct),rp=(n1*ct-n2*c)/(n1*ct+n2*c);F=.5*(rs*rs+rp*rp);}
   if(rnd()<F){rd=reflect(rd,n);ro=p+n*e;}else{rd=normalize(refract(rd,n,r));ro=p-n*e;}sp=true;continue;}
  vec3 n=grad(0,p,.0006);if(dot(n,rd)>0.)n=-n;vec3 gn=n;Mat a=mat(m,p,n);
  if(a.me<-.5){portal(p,ro,rd);thr*=a.alb;sp=true;continue;}
  L+=thr*a.em;float c=max(0.,-dot(n,rd)),F=a.f0+(1.-a.f0)*pow(1.-c,5.)*(1.-a.ro*.8);float pw=2./max(a.ro*a.ro*a.ro*a.ro,1e-5);
  float Q=a.ro>.1?clamp(F,.22,1.):F;if(a.me>.5||rnd()<Q){if(a.me<=.5)thr*=F/Q;vec3 h=a.ro<.02?n:arah(n,pw);rd=reflect(rd,h);if(dot(rd,gn)<0.)rd=reflect(rd,gn);if(a.me>.5)thr*=mix(a.alb,vec3(1),pow(1.-c,5.));sp=a.ro<.35;if(a.ro>.12)ds=true;ro=p+gn*.0025;}
  else{thr*=a.alb*(1.-F)/(1.-Q);vec3 l=arah(Ld,Lpw);float nl=dot(n,l);if(nl>0.&&dot(gn,l)>0.)L+=thr*Lc*nl*teduh(p+gn*.003,l);rd=arah(n,1.);if(dot(rd,gn)<0.)rd=reflect(rd,gn);sp=false;ds=true;ro=p+gn*.0025;}
  if(b>3){float q=min(.97,max(thr.x,max(thr.y,thr.z)));if(rnd()>q)break;thr/=q;}
 }return min(L,vec3(BATAS));}
void main(){ivec2 ip=ivec2(gl_FragCoord.xy);sd=uint(ip.x)*1973u+uint(ip.y)*9277u+uint(frame)*26699u+1u;rnd();rnd();
 vec2 u=(gl_FragCoord.xy+vec2(rnd()+rnd()-1.,rnd()+rnd()-1.)*.75-res*.5)/res.y;vec3 c;
 if(!sisip(u,c)){vec3 w=normalize(Ct-Co),r=normalize(cross(vec3(0,1,0),w)),v=cross(w,r);vec3 rd=normalize(w*Cf+r*u.x+v*u.y);
  float a=rnd()*2.*PI,q=sqrt(rnd())*Ca;vec3 of=r*cos(a)*q+v*sin(a)*q,fp=Co+rd*(Cd/dot(rd,w));c=trace(Co+of,normalize(fp-Co-of));}
 if(any(isnan(c))||any(isinf(c)))c=vec3(0);O=texelFetch(prev,ip,0)+vec4(c,1);}
