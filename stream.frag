#version 430
uniform float ex;
in float side,along,visibility,kind;
flat in vec3 tint;
out vec4 frag;
void main(){
 float dist=abs(side);
 float bloom=exp(-dist*dist*4.5);
 float core=exp(-dist*dist*95.);
 float head=exp(-along*along*345.);
 float taper=(1.-along)*(1.-along);
 float tail=smoothstep(.0,.009,along)*taper;
 vec3 c=(mix(tint,vec3(1.),head*.51)*core*(1.72+1.78*head)+tint*bloom*(.32+.32*head));
 c*=tail*visibility*sqrt(kind);
 frag=vec4(c*c*ex,0.);
}
