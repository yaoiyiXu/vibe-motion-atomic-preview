#version 430
in vec2 uv;out vec4 frag;
uniform float f,beat,width,ex;
uniform sampler2D atlas;
const float pi=3.14159265, tau=6.2831853;
const vec3 paper=vec3(.985,.96,.892),red=vec3(1.05,.245,.052),black=vec3(.048,.045,.055),snow=vec3(.94,.97,1.);
float sat(float x){return clamp(x,0.,1.);}
float ramp(float a,float b){return smoothstep(a,b,f);}
float ease(float t){return 1.-pow(1.-sat(t),3.);}
float bounce(float t){return 1.-exp(-max(0.,t)*.16)*cos(0.26*max(0.,t));}
mat2 rot(float t){float c=cos(t),s=sin(t);return mat2(c,s,-s,c);}
float fill(float d){float a=max(.7/width,fwidth(d)*.56);return 1.-smoothstep(-a,a,d);}
float ring(float r,float R,float w){return fill(abs(r-R)-w);}
float word(vec2 p,vec2 wh,int row){
 vec2 v=p/wh*vec2(1,-1)+.5;
 float ok=step(max(abs(v.x-.5),abs(v.y-.5)),.5);
 vec2 st=(clamp(v,vec2(-.002),vec2(1.002))*vec2(2032,368)+vec2(8,8+row*400))/2048.;
 return textureGrad(atlas,st,dFdx(v)*vec2(.992,.18),dFdy(v)*vec2(.992,.18)).r*ok;
}
float star(vec2 p,float radius,float ray,int n){
 float r=length(p), a=atan(p.y,p.x), u=tau/float(n);
 float b=mod(a+u*.5,u)-u*.5;
 return fill(max(abs(sin(b))*r-ray,r*cos(b)-radius));
}
float diamond(vec2 p, float sc){
 vec2 q=abs(p)/sc;
 return fill(sqrt(q.x)+sqrt(q.y)-1.);
}
float band(float x,float a,float b,float feather){return smoothstep(a-feather,a+feather,x)*(1.-smoothstep(b-feather,b+feather,x));}
float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec3 env(vec3 d){
 d.xz=rot(.012*f)*d.xz;
 float x=atan(d.x,d.z),y=d.y+.16*sin(2.*x+.8)+.08*cos(x*4.+f*.026);
 vec3 c=vec3(.055,.059,.08)+snow*pow(.5+.5*d.y,2.)*.37;
 c+=mix(vec3(.24,.34,.5),snow,smoothstep(.0,.46,y))*band(y,.02,.49,.015);
 c+=vec3(1.2)*band(y,.61,.655,.018);
 c+=snow*band(y,-.59,-.35,.02)*(.25+.83*pow((y+.59)*4.2,2.));
 c=mix(c,black*.7,band(y,.1,.26,.014)*band(d.x,-.4,.8,.03));
 c+=vec3(1.65)*pow(max(0.,dot(d,normalize(vec3(-.7,.32,-.7)))),42.);
 c+=red*(band(y,-.84,-.63,.04)+.95*band(y,-.22,-.08,.01)*smoothstep(-.6,.55,d.x));
 c+=snow*1.32*band(d.x,-.86,-.80,.014)*band(y,-.55,.8,.03);
 c+=snow*band(d.x,.42,.45,.01)*band(y,-.3,.46,.01);
 return c;
}
vec3 chrome(vec3 n,vec3 v,float ao){
 float edge=pow(1.-abs(dot(v,n)),3.);
 vec3 d=reflect(v,n);
 vec3 c=env(d)*(.82+edge*.24)*ao+vec3(.02);
 c=mix(c,vec3(1.,.93,.77),edge*.62);
 return c;
}
vec3 ball(vec3 bg,vec2 p,vec2 pos,float r){
 vec2 q=(p-pos)/r; float d=length(q);
 vec3 n=vec3(q,sqrt(max(0.,1.-d*d)));
 return mix(bg,chrome(n,vec3(0,0,-1),1.),fill(d-1.));
}
vec3 tag(vec3 c,vec2 p,vec3 col){
 float m=0.;
 for(int side=-1;side<=1;side+=2){
 vec2 q=p-vec2(0,1.179*side);
 if(side==1) {
 m+=word(q+vec2(.681,0),vec2(.408,.052),2);
 m+=word(q-vec2(.732,0),vec2(.29,.041),4);
 m+=fill(abs(q.y)-.0023)*fill(abs(q.x-.058)-.465);
 }else{
 for(int j=0;j<3;j++)m+=star(q+vec2(.843-float(j)*.087,0),.035,.007,8);
 m+=word(q-vec2(.758,0),vec2(.253,.04),3);
 m+=fill(abs(q.y)-.0023)*fill(abs(q.x+.002)-.561);
 }
 }
 return mix(c,col,sat(m));
}
vec3 studio(vec2 p);
vec3 cover(vec2 p,bool end){
 vec2 screen=p;
 float t=end?f-552.:f;
 float z=end?1.:1.+1.75*pow(ramp(96.,121.),3.);
 p=rot((end?.08*exp(-t*.15):-.23*ramp(97.,117.)))*p/z;
 bool on=(f>=70.&&f<117.);
 vec3 ink=black;
 vec3 c=on?red:paper;
 float split=end?1.:bounce(f-37.);
 float slam=end?.1*exp(-.18*t)*cos(.31*t):(.32*exp(-.15*t)*cos(.28*t)+.045*beat);
 vec2 a=p-vec2(0,.48*split);a.x-=.078*a.y;
 vec2 b=p+vec2(0,.525+.36*(1.-split));b.x-=.078*b.y;
 float ht=.84+.59*(1.-split)+slam;
 a.y+=.13*sin(a.x*5.+t*.14)*exp(-.085*t);
 if(!end)a.y+=.085*exp(-abs(f-16.)*.105)*sin(4.*a.x+.4*f);
 float v=word(a,vec2(1.80,ht),0);
 float m=word(b,vec2(1.825,max(.01,.707*split-.42*slam)),1)*step(.01,split);
 c=mix(c,ink,max(v,m));
 c=tag(c,p,ink);
 vec2 u=p; u.y+=.045;
 float radius=(end?.37:.31)+.055*beat;
 if(!end)radius*=.38+.62*split+1.68*pow(ramp(93.,117.),2.);
 vec2 g=rot(-f*.027-(end?.6*bounce(t):.52*bounce(t-16.)+.56*bounce(t-70.)))*u;
 float sh=star(g,radius,radius*.122,12);
 c=mix(c,on?paper:red,sh);
 float ang=(end?t*.05:f*.037);
 vec2 q=rot(.48+.155*sin(ang*1.34))*u;
 float rx=.49+.055*beat, ry=.142+.056*sin(ang);
 if(!end)rx*=.48+.52*split;
 float y=ry*sqrt(max(0.,1.-q.x*q.x/(rx*rx)));
 float dd=abs(q.y)-y;
 float l=length(q/vec2(rx,ry));
 float vd=(l-1.)/max(.05,length(q/vec2(rx*rx,ry*ry))/max(.01,l));
 float tube=.024+.007*beat;
 vec2 norm=normalize(q/vec2(rx*rx,ry*ry)+.00001);
 vec3 n=vec3(rot(-.48)*norm*clamp(vd/tube,-1.,1.),sqrt(max(0.,1.-vd*vd/(tube*tube))));
 c=mix(c,chrome(n,vec3(0,0,-1),1.),fill(abs(vd)-tube)*(q.y<0.?1.:1.-sh));
 c=ball(c,q,vec2(rx*cos(ang),ry*sin(ang)),.081+.023*beat);
 float core=end?mix(.53,radius*.27,ramp(552.,567.)):radius*.27;
 c=ball(c,u,vec2(0),core);
 c+=diamond(q-vec2(-rx,.0),.09+.16*beat)*1.4;
 c+=diamond(q-vec2(rx*.82,-.57*ry),.072)*1.5;
 if(!end && f>=106.){float cut=ramp(106.,117.);
 float d=length(u);
 float window=fill(d-cut*.77);
 if(d<cut*.77+.02)c=mix(c,studio(screen),window);
 c+=ring(d,cut*.77,.009)*red;
 }
 return c;
}
float k1,k2,k3,k4;
float shape(vec3 p){
 float l=length(p.xy),a=atan(p.y,p.x);
 float wav=sin(a*3.+k3);
 float rr=.80+k1*.142*cos(5.*a-k3)+k2*.1*cos(2.*a);
 float h=p.z-(k2*.37+k1*.095)*wav;
 return length(vec2(l-rr,h))-(.198+k4+.045*sin(3.*a-k3)+.03*k1*cos(a*5.-k3));
}
vec3 studio(vec2 p){
 float t=f-117.;
 float pull=ease(t/23.);
 float push=pow(ramp(208.,249.),2.45);
 float zoom=1.+.45*(1.-pull)+.082*beat;
 float roll=.012*t+.57*bounce(t-14.)+.81*bounce(t-45.)+.63*bounce(t-76.);
 float tilt=(.55*cos(t*.055)+.4*sin(t*.092))*(1.-push);
 float yaw=.58*sin(t*.053+.5)*(1.-push);
 k1=ramp(128.,161.)-.88*ramp(198.,227.);
 k2=(.35+.64*ramp(145.,190.))*(1.-push);
 k3=-t*.041;
 k4=beat*.069;
 mat3 mx=mat3(1,0,0, 0,cos(tilt),-sin(tilt),0,sin(tilt),cos(tilt));
 mat3 my=mat3(cos(yaw),0,sin(yaw),0,1,0,-sin(yaw),0,cos(yaw));
 mat3 mz=mat3(cos(roll),-sin(roll),0,sin(roll),cos(roll),0,0,0,1);
 mat3 M=mx*my*mz;
 vec3 ro=M*vec3(0.,0.,3.38-3.6*push);
 vec3 rd=M*normalize(vec3(p,-2.82*zoom));
 vec2 s=p-vec2(.15*cos(t*.058),.25*sin(t*.05));
 float r=length(s),R=.74-.115*cos(t*.069)+beat*.065+push*1.21;
 vec3 bg=vec3(.036,.035,.055)+vec3(.21,.048,.00)*exp(-3.*abs(r-R));
 bg+=mix(vec3(.13,.012,.005),red,sat(.6+s.y*.82))*fill(r-R);
 bg+=vec3(.86,.22,.049)*ring(r,R,.006);
 bg+=vec3(.4,.082,.018)*ring(r,R+.038,.0014);
 float starfield=hash(floor((p-.0009*t)*26.));
 bg+=smoothstep(.94,1.,starfield)*diamond(fract((p-.0009*t)*26.)-.5,.22)*.9;
 float d=max(0.,length(ro)-1.45),h=1.;vec3 v;
 for(int i=0;i<82;i++){v=ro+rd*d;h=shape(v);if(h<.00048||d>5.)break; d+=h*.53;}
 if(h<.00048){
 vec2 e=vec2(.001,0);
 vec3 n=normalize(vec3(shape(v+e.xyy)-shape(v-e.xyy),shape(v+e.yxy)-shape(v-e.yxy),shape(v+e.yyx)-shape(v-e.yyx)));
 float ao=.75+.25*sat(shape(v+.18*n)/.17);
 vec3 N=transpose(M)*n;
 bg=chrome(N,transpose(M)*rd,ao);
 float rim=pow(1.-abs(dot(n,rd)),2.);
 bg+=red*rim*sat(.6-N.y);
 bg+=vec3(1.6)*pow(sat(dot(N,normalize(vec3(-.53,.63,.7)))),110.);
 }
 for(int i=0;i<9;i++){
 float u=t*.033+float(i)*2.3999;
 float sz=(.034+.025*sin(41.*float(i))+.025*beat);
 vec2 center=rot(.57+t*.009)*vec2(1.02*cos(u),.86*sin(u))*(1.+push*1.8);
 if(h>.00048||sin(u)>.42)bg=ball(bg,p,center,sz);
 }
 return bg;
}
vec2 path(float z){return vec2(1.05*sin(z*.31),.71*cos(z*.39));}
vec3 tube(vec2 p){
 float t=f-241.;
 float z=t*.235+.42*sin(.119*t)+.32*bounce(t-23.)+.35*bounce(t-47.)+.49*bounce(t-78.)+.76*bounce(t-93.);
 float bank=.48*sin(.078*t)+.006*t+.42*ramp(304.,323.)+.76*ramp(324.,351.);
 vec2 origin=path(z);
 vec2 slope=(path(z+2.9)-origin)/2.9+rot(bank)*p*(.72+beat*.07);
 float l=.0;
 vec2 hit;
 for(int i=0;i<37;i++){
  hit=origin+slope*l-path(l+z);
  float stepD=1.32-length(hit);
  if(stepD<.001||l>22.)break;
  l+=stepD/(length(slope)+.52);
 }
 float a=atan(hit.y,hit.x)/tau+(l+z)*.029;
 float depth=z+l;
 float fog=exp(-.023*l*l);
 float u=fract(a*12.);
 float b=fract(depth*.46);
 float sector=floor(a*12.);
 float material=mod(sector+floor(depth*.46),2.);
 vec3 c=mix(vec3(.047,.038,.056),vec3(.97,.94,.88),material);
 c*=.48+.39*smoothstep(.04,.9,b);
 c*=.62+.38*cos(6.28*u);
 c+=vec3(.56,.57,.65)*band(u,.065,.097,.005);
 c+=red*band(u,.29,.73,.006)*step(.5,mod(sector,3.))*step(.5,mod(sector+1.,3.));
 c+=red*1.32*exp(-52.*abs(u-.15));
 c=mix(c,black,1.-band(b,.034,.95,.006));
 c+=mix(red,snow,material)*1.86*band(b,.962,.99,.003);
 c+=red*.74*exp(-24.*(1.-b));
 c+=snow*.26*band(u,.76,.86,.01)*band(fract(b*20.),.05,.44,.03)*band(b,.29,.73,.01);
 c+=vec3(.66,.25,.12)*pow(1.-b,7.);
 float fade=smoothstep(334.,363.,f);
 vec3 distant=mix(vec3(1.18,.18,.03),vec3(.02,.015,.04),fade);
 c=mix(distant,c,fog);
 c*=1.-.99*smoothstep(31.,33.,depth);
 c+=red*exp(-abs(depth-31.)*13.)*.92;
 c*=mix(1.,.66+.12*beat,ramp(241.,252.));
 return c;
}
vec3 drop(vec2 p){
 bool second=f>=513.;
 float t=second?f-513.:f-490.;
 vec2 q=rot(second?.14:-.14)*p;
 vec3 fg=second?red:paper,bg=second?black:red;
 float r=length(q);
 vec3 c=bg;
 float theta=atan(p.y,p.x)+t*.035;
 float ray=sin(theta*13.+r*(second?5.:-4.));
 c=mix(c,second?vec3(.22,.07,.06):vec3(.9,.15,.03),smoothstep(-.05,.05,ray));
 float mag=.73+.27*bounce(t*1.7)+.18*beat;
 float y=.63*mag;
 float warp=sin(q.x*3.5+f*.155)*.053*exp(-t*.065);
 q.y+=warp;
 float pitch=.721;
 for(int i=-2;i<=2;i++){
    vec2 a=q-vec2(0,pitch*float(i));
    a.x-=.08*a.y+sign(float(i))*(.23*exp(-t*.12)+t*.003);
    float v=word(a,vec2(i==0?1.68+.56*(mag-1.):1.85*mag,y*(i==0?1.:.855)),second?1:0);
    c=mix(c,i==0?(second?paper:black):fg,v);
 }
 return c;
}
vec3 spin(vec2 p){
 float t=f-536.;
 vec2 a=rot(-t*.081-.47*bounce(t-16.))*p/(.77+.29*bounce(t)+.11*beat);
 float r=length(a);
 float angle=atan(a.y,a.x);
 vec3 c=mix(paper,red,fill(sin(angle*9.+r*7.)*.21));
 c=mix(c,black,star(rot(t*.12)*p,.8+.20*beat,.1,12));
 c=ball(c,p,vec2(0),.53-.21*ramp(553.,567.)+.078*beat);
 c+=diamond(p-vec2(-.25,.32),.2+.25*beat);
 return c;
}
void main(){
 vec2 p=(uv-.5)*vec2(2.,-8./3.);
 vec3 col;
 if(f<117.) col=cover(p,false);
 else if(f<241.){
   col=studio(p);
   if(f>234.){
    float r=length(p), opening=pow(ramp(234.,242.),2.)*1.42;
    col=mix(col,tube(p),fill(r-opening));
    col+=ring(r,opening,.016)*red;
   }
 }
 else if(f<363.)col=tube(p);
 else if(f<490.){float r=length(p);col=vec3(.018,.018,.033)+vec3(.046,.045,.083)*exp(-1.9*r)+red*.23*exp(-5.*r)*ramp(432.,488.);
 col+=vec3(.22,.22,.26)*ring(r,.93+.24*ramp(437.,478.),.0015)*(1.-ramp(425.,478.));}
 else if(f<536.)col=drop(p);
 else if(f<552.)col=spin(p);
 else col=cover(p,true);
 frag=vec4(col*col*ex,ex);
}
