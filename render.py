"""VIBE MOTION   /   10 s at 60 Hz. Python, moderngl, pillow, numpy, FFmpeg."""
from pathlib import Path
import argparse, subprocess as sp, time, json, sys, os
root=Path(__file__).resolve().parent
gpu=root.parent/"gpu"
if gpu.exists():sys.path.insert(0,str(gpu))
import moderngl as gl
import numpy as np
from PIL import Image,ImageDraw,ImageFont
ap=argparse.ArgumentParser()
ap.add_argument('--width',type=int,default=1080)
ap.add_argument('--samples',type=int,default=12)
ap.add_argument('--stills',type=str,default='')
ap.add_argument('--output',type=Path,default=root/'Vibe-Motion-v2.mp4')
ap.add_argument('--audio',type=Path,default=root/'audio.mp3')
a=ap.parse_args()
w=a.width;h=w*4//3
start=time.monotonic()
ctx=gl.create_standalone_context(require=430)
print(ctx.info['GL_RENDERER'],w,h,flush=True)
def typeimage(string,font,space=0,sz=300):
    ft=ImageFont.truetype('C:/Windows/Fonts/'+font+'.ttf',sz)
    im=Image.new('L',(int(ft.getlength(string)+sz*2+len(string)*max(0,space)),sz*2))
    d=ImageDraw.Draw(im)
    x=sz//3
    for c in string:
        d.text((x,sz//4),c,255,font=ft)
        x+=ft.getlength(c)+space
    return im.crop(im.getbbox())
atlas=Image.new('L',(2048,2048))
for i,(s,font,spacing) in enumerate([('VIBE','ariblk',-16),('MOTION','ariblk',-13),('VIBE MOTION','ariblk',-10),('STEREO','consolab',28),('116 BPM','consolab',28)]):
    im=typeimage(s,font,spacing,400)
    atlas.paste(im.resize((2032,368),Image.Resampling.LANCZOS),(8,i*400+8))
ink=ctx.texture(atlas.size,1,atlas.tobytes())
ink.build_mipmaps()
ink.repeat_x=ink.repeat_y=False
ink.use(0)
surface=ctx.texture((w,h),4,dtype='f2')
surface.repeat_x=surface.repeat_y=False
fbo=ctx.framebuffer([surface])
result=ctx.simple_framebuffer((w,h),components=4,dtype='f1')
vs="""#version 430
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}"""
def code(n):return (root/n).read_text(encoding='utf8')
scene=ctx.program(vertex_shader=vs,fragment_shader=code("stage.frag"))
points=ctx.program(vertex_shader=code("dust.vert"),fragment_shader=code("dust.frag"))
post=ctx.program(vertex_shader=vs,fragment_shader=code("finish.frag"))
streaks=ctx.program(vertex_shader=code("stream.vert"),fragment_shader=code("stream.frag"))
traces=ctx.vertex_array(streaks,[])
main=ctx.vertex_array(scene,[]); dust=ctx.vertex_array(points,[]); fx=ctx.vertex_array(post,[])
post['pic']=1;scene['atlas']=0
ctx.enable(gl.PROGRAM_POINT_SIZE)
ctx.blend_func=gl.ONE,gl.ONE
events=json.loads(code("cues.json"))["events"]
edits=[0,39,70,117,241,363,490,513,536,552,600]
def render(i):
    fbo.use(); fbo.clear()
    ctx.enable(gl.BLEND)
    count=a.samples if 117<=i<363 else max(2,a.samples//2)
    if 241<=i<363:count*=2
    if 363<=i<490:count=max(2,min(4,count))
    if a.samples==1:count=1
    cut=next(j for j in range(len(edits)-1) if edits[j]<=i<edits[j+1])
    exposure=(.54 if 241<=i<363 else .43 if i>=117 else .3)
    for j in range(count):
        t=max(edits[cut],min(edits[cut+1]-.001,i+((j+.5)/count-.5)*exposure))
        pulse=max([0]+[(.48+.52*ev['strength'])*np.exp(-(t-ev['frame'])/6) for ev in events if 0<=t-ev["frame"]<35])
        for prog in ([scene,points] if 363<=i<490 else [scene]):
            for k,v in dict(f=t,beat=pulse,width=float(w),ex=1/count).items():
                if k in prog:prog[k]=float(v)
        main.render(vertices=3)
        if 241<=i<363:
            for k,v in dict(f=t,beat=pulse,width=float(w),ex=1/count).items():
                streaks[k]=float(v)
            traces.render(mode=gl.TRIANGLE_STRIP,vertices=98,instances=208)
        if 363<=i<490:dust.render(mode=gl.POINTS,vertices=88000)
    ctx.disable(gl.BLEND)
    surface.use(1);surface.build_mipmaps(0,6)
    result.use();post['f']=float(i);fx.render(vertices=3)
    return result.read(components=3,alignment=1)
if a.stills:
    out=a.output;out.mkdir(exist_ok=True,parents=True)
    frames=[int(x) for x in a.stills.split(',')]
    cols=min(5,len(frames)); tw=min(300,w);th=tw*4//3
    board=Image.new('RGB',(cols*tw,((len(frames)+cols-1)//cols)*(th+22)),(33,33,33))
    d=ImageDraw.Draw(board)
    for j,i in enumerate(frames):
        img=Image.frombytes("RGB",(w,h),render(i));img.save(out/f"{i:03}.png")
        x,y=(j%cols)*tw,(j//cols)*(th+22)
        board.paste(img.resize((tw,th),Image.Resampling.LANCZOS),(x,y))
        d.text((x+4,y+th+2),str(i),fill='white')
    board.save(out/'board.jpg',quality=95)
else:
    if not a.audio.exists():sys.exit(f'找不到音频文件: {a.audio}\n请把音频放到工程目录的 audio.mp3，或用 --audio 指定路径。')
    cmd=['ffmpeg','-loglevel','error','-n','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r','60','-i','pipe:0','-t','10','-i',str(a.audio),'-map','0:v','-map','1:a:0','-af','atrim=0:10,asetpts=PTS-STARTPTS,volume=-4dB,afade=t=out:st=8.95:d=1.02:curve=hsin','-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-crf','16','-preset','veryfast','-threads','8','-c:a','aac','-b:a','256k','-ar','48000','-ac','2','-movflags','+faststart','-t','10',str(a.output)]
    p=sp.Popen(cmd,stdin=sp.PIPE)
    try:
        for i in range(600):
            p.stdin.write(render(i))
            if i%60==0:print(i,'/',600,round(time.monotonic()-start,1),flush=True)
    finally:
        p.stdin.close()
        if p.wait():raise RuntimeError("FFmpeg failed")
print("seconds",round(time.monotonic()-start,2))
