#version 430
in vec3 tone;out vec4 frag;
void main(){vec2 d=gl_PointCoord-.5;frag=vec4(tone*exp(-dot(d,d)*12.),0.);}
