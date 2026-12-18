#version 430
uniform sampler2D pic;
uniform float f;
in vec2 uv;out vec4 outColor;
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
void main(){
 vec2 q=uv-.5;
 vec2 v=q*dot(q,q)*((f>117.&&f<490.)?.010:.002);
 vec3 c=textureLod(pic,uv,0.).rgb;
 c.r=textureLod(pic,uv-v,0.).r;
 c.b=textureLod(pic,uv+v,0.).b;
 vec3 glow=textureLod(pic,uv,2.).rgb*.22+textureLod(pic,uv,4.).rgb*.39+textureLod(pic,uv,5.8).rgb*.39;
 c+=glow*((f>=117.&&f<490.)?.145:.018);
 c=sqrt(max(vec3(.0),c));
 c*=1.-.19*dot(q,q);
 float noise=hash(vec3(gl_FragCoord.xy,mod(f,24.)))-.5;
 c+=noise*(.032+.025*c.g);
 float fade=1.-smoothstep(552.,598.,f);
 outColor=vec4(c*fade,1.);
}
