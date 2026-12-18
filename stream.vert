#version 430
uniform float width,beat,f;
const float TAU=6.2831853;
out float side,along,visibility,kind;
flat out vec3 tint;
float hash(float x){return fract(sin(x*127.1+15.37)*43758.5453);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float bounce(float t){return 1.-exp(-max(0.,t)*.16)*cos(.26*max(t,0.));}
vec2 path(float z){return vec2(1.05*sin(z*.31),.71*cos(z*.39));}
float station,bank,angle,rail,twist;
vec2 project(float d){
 d=max(.07,d);
 float z=station+d;
 float a=angle-twist*z+.06*sin(z*.87+angle);
 vec2 offset=rail*vec2(cos(a),sin(a));
 vec2 origin=path(station);
 vec2 look=(path(station+2.9)-origin)/2.9;
 return rot(-bank)*((path(z)-origin+offset)/d-look)/(.72+beat*.07);
}
void main(){
 float t=f-241.;
 // The two passes use the same curved track, camera roll and optical centre.
 station=t*.235+.42*sin(.119*t)+.32*bounce(t-23.)+.35*bounce(t-47.)+.49*bounce(t-78.)+.76*bounce(t-93.);
 bank=.48*sin(.078*t)+.006*t+.42*smoothstep(304.,323.,f)+.76*smoothstep(324.,351.,f);
 float id=float(gl_InstanceID/2);
 bool echo=gl_InstanceID%2==1;
 float seed=hash(id+11.);
 float energy=hash(id+64.);
 float group=mod(id,3.);
 rail=.49+.29*group+.085*seed;
 angle=TAU*fract(id*.618034+hash(id)*.098);
 twist=.105+.035*group;
 float speed=.029+.075*seed;
 float tail=2.15+2.01*energy+.23*group;
 float tip=mod(hash(id+93.)*14.-station-speed*t,14.)-4.92;
 if(echo){
    angle+=.024+.019*seed;
    tip+=.14+.17*seed;
    tail*=.64;
 }
 along=float(gl_VertexID/2)/48.;
 side=float(gl_VertexID%2)*2.-1.;
 float d=tip+along*tail;
 vec2 p=project(d);
 vec2 direction=project(d+.008)-p;
 vec2 n=normalize(vec2(direction.y,-direction.x)+.000001);
 float taper=.27+.73*(1.-along);
 float span=(.014+.019*energy)*taper/(max(.12,d)*(.72+beat*.07));
 if(echo)span*=.39;
 float spread=max(4./width,span);
 kind=min(1.,span/spread);
 p+=side*n*spread;
 gl_Position=vec4(p.x,-p.y*.75,0.,1.);
 visibility=smoothstep(.16,.54,d)*(1.-smoothstep(2.65,6.2,d))*(1.-smoothstep(30.2,32.3,d+station));
 visibility*=smoothstep(241.,253.,f)*(1.-smoothstep(354.,363.,f));
 visibility*=echo?(seed>.47?.86:0.):1.;
 visibility*=.85+.44*beat;
 tint=seed<.42?vec3(1.,.24,.038):seed<.62?vec3(1.,.75,.30):vec3(.87,.94,1.);
}
