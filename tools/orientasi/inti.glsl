#version 300 es
precision highp float;precision highp int;
uniform sampler2D prev,tex;uniform int frame;uniform vec2 res;out vec4 O;
#define PI 3.14159265
uint sd;float rnd(){sd=sd*747796405u+2891336453u;uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u;w=(w>>22u)^w;return float(w>>8u)/16777216.;}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float k){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+k;return min(max(d.x,d.y),0.)+length(max(d,0.))-k;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.))-r;}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-6);}
void U(inout float d,inout int m,float e,int k){if(e<d){d=e;m=k;}}
struct Mat{vec3 alb;float ro,me,f0;vec3 em;};
Mat M(vec3 a,float r){return Mat(a,r,0.,.04,vec3(0));}
vec3 kayu(vec3 p,vec3 a,vec3 b,inout vec3 n,float s){ // serat kayu memanjang ke sumbu x
 vec3 q=p*s;float w=fbm(vec3(q.x*.35,q.y*1.2,q.z*1.6))*3.,g=sin((q.z*2.2+w*2.4)*4.)*.5+.5,f=fbm(vec3(q.x*2.,q.y*30.,q.z*42.)),k=fbm(vec3(q.x*.8,q.y*6.,q.z*7.)+3.);
 n=normalize(n+vec3(0,0,(f-.5)*.16));return mix(a,b,clamp(g*.45+k*.55,0.,1.))*(.72+.5*f);}
vec3 spek(float x){return vec3(exp(-pow((x-.10)/.135,2.))*4.1+exp(-pow((x-1.)/.11,2.))*.55,exp(-pow((x-.42)/.135,2.))*4.1,exp(-pow((x-.76)/.15,2.))*3.8);}
