import sys,math,random,os; sys.path.insert(0,'.'); from lib import *
import bpy
SH=sys.argv[1]; res=(420,620) if SH=='a' else (420,620); PASS=['moon','scr','ord','dep']
s=reset(40,res); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
st=mat('stone',.42,.6,0,.45,.25,.3,4); dk=mat('dk',.05,.7); soil=mat('soil',.10,.95,0,.6,.3,1,2); bl=mat('bl',.12,.8); gl=mat('gl',.012,.8); wire=mat('wire',.02,.8)
R=random.Random(4); ORD=[]
# the machine: 34 wide, 52 tall, front plane at y=0, distance along +y is away
def lamp(o,k): o.color=(k,k,k,1); ORD.append(o)
em=mat('em',.02,.8)
HX,HZ,HW,HH=0,36,31,27   # head
SCR=(0,37,24,18.5,3.2)
plate('head',[rr(HX,HZ,HW,HH,3.4,12),rr(*SCR,12)],-3,2,.7,st)
plate('headb',[rr(HX,HZ,HW,HH,3.4,12)],2.2,20,.7,st)
def grow(t,d): return rr(t[0],t[1],t[2]+d,t[3]+d,max(.2,t[4]+d/2),12)
loft('bez',[(grow(SCR,.1),-2.6),(grow(SCR,-1.6),-.9),(grow(SCR,-1.8),-.4)],dk)
tubeo=dome('tube',SCR[0],SCR[1],SCR[2]-1.6,SCR[3]-1.6,2.6,-.5,1.3,gl)
# neck and body with vents
box((0,8,20.6),(25,14,4),dk); body=box((0,9,9),(36,22,20),st,.8)
for i in range(13): box((-8.4+i*1.4,-.2,20.7),(.5,2,2.6),st)
# windows: rows on the body, order runs bottom to top
rows=[]
for r in range(5):
    for c in range(16):
        x=-15.4+c*2.05; z=4.2+r*2.9
        if 5<c<10 and r<3: continue
        if R.random()<.12: continue
        o=box((x,-2.06,z),(1.15,.25,1.35),em); lamp(o,.42+.4*((r*16+c+R.random()*14)/96))
# door, stairs
box((0,-2.4,4.8),(6.4,1.2,9.6),st,.3); d=box((0,-3.05,4.2),(3.4,.2,7.6),em); lamp(d,.40)
for i in range(6): box((0,-4-i*.9,1.7-i*.32),(6.8+i*.9,1,.36),st)
# side tanks, pipes, cables
for sx in(-1,1):
    cyl((sx*21.2,7,0),(sx*21.2,7,15),2.6,st,32); cyl((sx*21.2,7,15),(sx*21.2,7,16.4),2.6,st,32,1.2)
    tube([(sx*21.2,7,16),(sx*21.2,7,21),(sx*17.5,5,23),(sx*15,5,26)],.5,st)
    for k in range(4): tube([(sx*(15.6-k*.2),-1+k*2,24+k*3),(sx*(19+k*2),-3+k*2,15+k),(sx*(22+k*3),-8-k*2,1.5),(sx*(30+k*7),-16-k*5,.2)],.26,wire)
# antennas
for x,h in((-11,13),(-8,8),(8.5,19),(12,9)):
    cyl((x,9,49),(x,9,49+h),.24,wire,8); 
    for q in(.55,.75,.92): cyl((x-1.6*(1.3-q),9,49+h*q),(x+1.6*(1.3-q),9,49+h*q),.11,wire,6)
o=box((8.5,9,68.6),(.9,.9,.9),em); lamp(o,.97)
bpy.ops.mesh.primitive_uv_sphere_add(radius=4.4,location=(-2,10,50.5)); o=bpy.context.object; o.scale=(1,1,.32); o.data.materials.append(st)
# ground
def gr(x,y): return 1.1*math.sin(x*.045+1)*math.sin(y*.03+.4)*min(1,max(0,(abs(x)-22)/30))+.25*math.sin(x*.21)*math.sin(y*.17)
nx,ny=130,130; V=[(-260+520*i/nx,-110+420*j/ny,gr(-260+520*i/nx,-110+420*j/ny)-.2) for j in range(ny+1) for i in range(nx+1)]; mesh('soil',V,[(a,a+1,a+nx+2,a+nx+1) for j in range(ny) for i in range(nx) for a in[j*(nx+1)+i]],soil)
if SH=='a':
    grass(bl,9000,(-9,9),(-84,-66),.8,3,ground=gr,w=.022); grass(bl,14000,(-30,30),(-66,-30),1.2,5,ground=gr,w=.05); grass(bl,9000,(-60,60),(-30,40),1.5,7,avoid=lambda x,y:abs(x)<20 and -12<y,ground=gr,w=.1)
# power poles marching to the machine; wires sag; each lamp has its place in the order
P=[(-6.4,-66),(-9.6,-50),(-13.4,-33),(-17.6,-16),(-21.5,-3)]
tops=[]
for i,(x,y) in enumerate(P):
    g=gr(x,y); h=11.5; tl=(.05,-.03,.02,-.06,.03)[i]; T=(x+tl*h,y,g+h); cyl((x,y,g-1),T,.17,wire,10,.12); cyl((T[0]-2.1,y,T[2]-1.1),(T[0]+2.1,y,T[2]-1.1+tl*3),.1,wire,8); cyl((T[0]-1.5,y,T[2]-2.4),(T[0]+1.5,y,T[2]-2.4),.08,wire,8)
    ends=[(T[0]+dx,y,T[2]-dz) for dx,dz in((-2,1.1),(2,1.05),(-1.4,2.4),(1.4,2.4))]; tops.append(ends)
    b=box((T[0]+.9,y-.1,T[2]-3.4),(.42,.42,.5),em,.05); lamp(b,.05+.07*i)
tops.insert(0,[(x-(-1.5)*1,y-24,z+1) for x,y,z in tops[0]]); tops.append([(-15.5,1,24-k*1.2) for k in range(4)])
for A,B in zip(tops,tops[1:]):
    for a,b in zip(A,B): tube([tuple(a[k]+(b[k]-a[k])*t-(1.5*4*t*(1-t) if k==2 else 0) for k in range(3)) for t in[i/8 for i in range(9)]],.045,wire)
if SH=='a':
    # an empty office chair, facing it
    cx,cy=3.0,-65.5; g=gr(cx,cy)+.15; ch=mat('ch',.05,.6)
    a=box((cx,cy,g+1.02),(1.0,1.0,.17),ch,.07,(0,0,.35)); b=box((cx+.12,cy-.5,g+1.86),(.92,.15,1.15),ch,.07,(.16,.03,.35)); cyl((cx,cy,g+.3),(cx,cy,g+1),.06,wire,10)
    for k in range(5): A=k*1.257+.3; cyl((cx,cy,g+.34),(cx+.62*math.cos(A),cy+.62*math.sin(A),g+.13),.045,wire,8); cyl((cx+.62*math.cos(A)-.03,cy+.62*math.sin(A),g+.07),(cx+.62*math.cos(A)+.03,cy+.62*math.sin(A),g+.07),.09,wire,12)
    for sx in(-1,1): tube([(cx+sx*.55*math.cos(.35),cy+sx*.55*math.sin(.35)-.2,g+1.0),(cx+sx*.62*math.cos(.35),cy+sx*.62*math.sin(.35)-.1,g+1.5),(cx+sx*.55*math.cos(.35),cy+sx*.55*math.sin(.35)+.25,g+1.5)],.05,wire)
    # ruins
    for i in range(46):
        x=-210+i*9.4+R.uniform(-3,3); y=R.uniform(210,290); h=R.uniform(12,58)*(1 if abs(x)>45 else .6); w=R.uniform(6,12); box((x,y,h/2),(w,w,h),dk,rot=(0,R.uniform(-.05,.05),0))
        if R.random()<.5: box((x+w*.2,y,h+R.uniform(1,5)),(w*.4,w*.5,R.uniform(4,12)),dk,rot=(0,R.uniform(-.3,.3),0))
cam=bpy.data.cameras.new('c'); co=link(bpy.data.objects.new('c',cam)); cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; cam.clip_end=900; co.rotation_euler=(math.pi/2,0,0); s.camera=co
if SH=='a': D=84; W=60; co.location=(-1.0,-D-2,2.5); cam.lens=36*D/W; cam.shift_y=(27.5-2.5)/W; cam.shift_x=.0
else: D=90; W=30.5; co.location=(0,-D-3,30); cam.lens=36*D/W; cam.shift_y=(37-30-3.5)/W
moonl=bpy.data.lights.new('m','SUN'); moonl.energy=3.0; moonl.angle=.02; mo=link(bpy.data.objects.new('m',moonl)); mo.rotation_euler=(Vector((.75,.5,-.62))).to_track_quat('-Z','Y').to_euler()
rim=bpy.data.lights.new('r','SUN'); rim.energy=2.6; ro=link(bpy.data.objects.new('r',rim)); ro.rotation_euler=(Vector((-.8,-.75,-.4))).to_track_quat('-Z','Y').to_euler()
sp=area((0,-9,37),(0,-30,0),20,26000 if SH=='a' else 0,14); sq=area((0,-15,37),(0,0,36),22,9000,15); tl=area((0,-7,3),(0,-40,0),8,2600,5)
for o in(sp,sq,tl): o.visible_camera=False; o.visible_glossy=False
gb=gl.node_tree.nodes['Principled BSDF']; gb.inputs['Emission Color'].default_value=(1,1,1,1)
def override(kind):
    m=bpy.data.materials.new(kind); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); e=n.new('ShaderNodeEmission'); o=n.new('ShaderNodeOutputMaterial'); l.new(e.outputs[0],o.inputs[0])
    if kind=='ord': i=n.new('ShaderNodeObjectInfo'); l.new(i.outputs['Color'],e.inputs[0])
    else: c=n.new('ShaderNodeCameraData'); r=n.new('ShaderNodeMapRange'); r.inputs[1].default_value=0; r.inputs[2].default_value=320; l.new(c.outputs['View Z Depth'],r.inputs[0]); l.new(r.outputs[0],e.inputs[1]); 
    return m
for o in bpy.data.objects:
    if o not in ORD: o.color=(0,0,0,1)
MO=override('ord'); MD=override('dep'); vl=s.view_layers[0]
for p in PASS:
    d=p in('ord','dep'); vl.material_override={'ord':MO,'dep':MD}.get(p); s.cycles.samples=16 if d else 40; s.cycles.use_denoising=not d; s.view_settings.view_transform='Raw' if d else 'Standard'
    world(.05 if p=='moon' else 0); mo.hide_render=ro.hide_render=p!='moon'; sp.hide_render=sq.hide_render=tl.hide_render=p!='scr'; gb.inputs['Emission Strength'].default_value=1 if p=='scr' else 0
    shot(os.path.abspath(f'r/m2_{SH}_{p}.png'))
