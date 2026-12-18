#version 430
uniform float f,beat,width,ex;
out vec3 tone;
float h(float a){return fract(sin(a*.12661+2.61)*43527.114);}
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
void main(){
 float id=float(gl_VertexID),t=f-363.,a=h(id)*6.283185,b=h(id+31.)*6.283185;
 float m=h(id+889.),q=h(id+119.),u=h(id+1170.);
 float swirl=1.-smoothstep(17.,93.,t);
 float ph=a+t*.028+swirl*(q-.5)*2.9;
 float r=.677+.195*cos(5.*ph+t*.061)+.135*cos(b);
 float z=.27*sin(ph*3.+t*.06)+.15*sin(b);
 vec3 k=vec3(cos(ph)*r,sin(ph)*r,z);
 k.yz=rot(.62+.48*sin(.07*t))*k.yz;
 k.xy=rot(-.037*t)*k.xy;
 float g=swirl*(1.-smoothstep(0.,40.,t));
 k+=g*(.84*u-.49)*vec3(cos(ph),sin(ph),-q*1.2);
 k.xy=rot(1.8*g+g*q*.26)*k.xy;
 float s=clamp((t-42.-13.*u)/27.,0.,1.);
 float arm=floor(a*1.90986)*.523599;
 vec3 target=vec3(rot(arm+.5*(1.-s)+.013*t)*vec2(.89*m,(q-.5)*.147),.08*sin(b)+.06*cos(arm*2.+t*.1));
 k=mix(k,target,s*s*(3.-2.*s));
 k+=vec3(cos(a),sin(a),cos(b))*(.015+.13*pow(q,11.)+.5*pow(u,29.));
 k.xy*=1.+beat*.17;
 float burst=smoothstep(87.,108.,t-4.*q);
 k.xy=rot(burst*(m+.3))*k.xy;
 k+=vec3(cos(arm),sin(arm),sin(b))*burst*(.05+1.18*q);
 float gather=pow(smoothstep(102.,127.,t),1.5);
 k*=1.-.99*gather;
 float d=2.51/(2.75+k.z);
 vec2 p=k.xy*d;
 float size=(1.23+2.95*pow(u,4.)+2.65*pow(q,13.))*d*(width/720.);
 gl_PointSize=clamp(size,1.,12.);
 gl_Position=vec4(p.x,-p.y*.75,0.,1.);
 vec3 col=mix(vec3(1.24,.161,.016),vec3(.91,.94,1.),smoothstep(.36,.68,m+.22*sin(a*4.+t*.04)));
 float scale=(.28+1.12*pow(u,5.))*(1.-.72*gather);
 tone=col*col*ex*scale*(.82+.5*sin(2.*a+t*.09)+.45*beat);
}
