#version 300 es
precision highp float;uniform sampler2D prev;uniform vec2 res;uniform vec4 gr;uniform float hl;out vec4 O; // gr: pajanan, saturasi, hangat, vinyet
vec3 g(vec2 q){vec4 a=texelFetch(prev,ivec2(clamp(q,vec2(0),res-1.)),0);return a.rgb/max(a.a,1.);}
vec3 tm(vec3 c){return pow(c/(1.+c),vec3(.45));}
vec3 halus(vec2 q){if(hl<=0.)return g(q);vec3 s=vec3(0);float w=0.;vec3 P[9];for(int k=0;k<9;k++)P[k]=tm(g(q+vec2(k%3-1,k/3-1)));for(int y=-5;y<=5;y++)for(int x=-5;x<=5;x++){vec2 o=vec2(x,y);float d=0.;for(int k=0;k<9;k++){vec3 e=P[k]-tm(g(q+o+vec2(k%3-1,k/3-1)));d+=dot(e,e);}float a=exp(-max(d/27.-2.*hl*hl*.5,0.)/(hl*hl*.45));vec3 c=g(q+o);s+=c/(1.+c)*a;w+=a;}s/=w;return s/(1.-min(s,.995));}
void main(){vec2 q=gl_FragCoord.xy;vec3 c=halus(q),b=vec3(0);float w=0.;for(int i=0;i<120;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*res.y*.0042;float k=exp(-float(i)*.03);b+=max(g(q+vec2(cos(a),sin(a))*r)-1.,0.)*k;w+=k;}c+=b/w*.35;
 c*=gr.x;c*=vec3(1.+gr.z,1.,1.-gr.z);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,gr.y);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 vec2 u=q/res-.5;c*=1.-gr.w*smoothstep(.25,.85,length(u*vec2(1.1,1.)))*1.;O=vec4(c,1);}
