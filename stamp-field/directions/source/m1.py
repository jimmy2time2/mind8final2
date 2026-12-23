import sys,math,random; sys.path.insert(0,'.'); from lib import *
import bpy
q=sys.argv[1] if len(sys.argv)>1 else 'p'; PASS=sys.argv[2].split(',') if len(sys.argv)>2 else ['amb','top','bot','key','tray']
W,Z0,Z1=10,-3.6,20.4
s=reset(20 if q=='p' else 56,(400,960) if q=='p' else (1080,2592)); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
case=mat('case',.62,.42,0,.22,1.3,.25,90,coat=.15); dark=mat('dark',.035,.35,0,.3,4,.1,80); gun=mat('gun',.10,.45,0,.2,3,.2,120); steel=mat('steel',.55,.28,1,.25,6); soil=mat('soil',.05,.95,0,.6,2,1,8); blade=mat('blade',.16,.75,0,.5,.7)
glass=mat('glass',.012,.8); inner=mat('inner',.34,.6,0,.3,3)
# layout, z up, base 0
TUBE=(0,11.35,8.1,7.5,1.15); KEY=(0,4.95,8.1,2.0,.5); TRAY=(0,2.05,8.1,2.35,.45); STRIP=6.75
out=rr(0,8.15,9.5,16.3,.95,16)
holes=[rr(*TUBE,16),rr(*KEY),rr(*TRAY)]
for i in range(9):
    holes.append(rr(-3.75+i*.27,STRIP,.12,.62,.06,6))
for i in range(14): holes.append(rr(-2.6+i*.4,15.72,.2,.13,.065,6))
slot=(3.35,STRIP); holes.append(rr(slot[0],slot[1],1.25,.92,.2,8))
plate('shell',[out]+holes,0,.9,.13,case)
plate('body',[rr(0,8.15,9.5,16.3,.95,16)],1.0,8,.2,case)
plate('back',[rr(0,8.15,9.2,16,.9,16)],.86,1.1,.02,dark)
# tube: bezel funnel, dark ring, glass
def grow(t,d,r=0): return rr(t[0],t[1],t[2]+d,t[3]+d,t[4]+d/2+r,16)
loft('bez',[(grow(TUBE,.04),.1),(grow(TUBE,-.02),.2),(grow(TUBE,-.55),.62),(grow(TUBE,-.62),.7),(grow(TUBE,-.66),.8)],gun)
g=dome('tube',TUBE[0],TUBE[1],TUBE[2]-.6,TUBE[3]-.6,.95,.78,.42,glass)
# key well and key
loft('well',[(grow(KEY,.02),.1),(grow(KEY,.02),.9)],dark)
km=mat('key',.75,.35,0,.08,3,.1,100,coat=.3); plate('keycap',[rr(KEY[0],KEY[1],KEY[2]-.22,KEY[3]-.22,.42,12)],-.42,.7,.2,km,8)
# tray: cavity, chute, lip
t=TRAY; loft('cav',[(grow(t,.02),.1),(grow(t,.0),2.6)],inner,cap=True)
v=[(-4,2.6,2.4),(4,2.6,2.4),(4,.1,t[1]-t[3]/2+.12),(-4,.1,t[1]-t[3]/2+.12)]; mesh('chute',v,[(0,1,2,3)],steel,False)
plate('lip',[rr(0,t[1]-t[3]/2+.2,7.7,.62,.28,10)],-.5,.12,.12,steel)
# coin slot: steel escutcheon with a slit
plate('esc',[rr(slot[0],slot[1],1.16,.83,.18,8),rr(slot[0],slot[1],.86,.12,.06,6)],-.1,.5,.05,steel)
box((slot[0],.4,slot[1]),(1,.05,.6),dark)
# small honest parts
for x in(-4.35,4.35):
    for z in(.45,15.85):
        cyl((x,-.03,z),(x,.1,z),.13,steel); box((x,-.035,z),(.19,.02,.03),dark,rot=(0,random.Random(x*z).uniform(0,3),0))
cyl((-.15,-.02,STRIP),(-.15,.2,STRIP),.12,mat('led',.4,.2,coat=1)); 
plate('name',[rr(1.5,STRIP,1.9,.72,.1,6),rr(1.5,STRIP+.06,1.6,.1,.04,6)],-.03,.2,.02,gun); box((2.1,-.03,STRIP-.2),(.36,.06,.14),case,.02); box((1.5,.18,STRIP),(1.7,.05,.6),dark)
tube([(3.3,3,16.2),(3.35,3,17),(3.9,2.8,18.2),(3.55,2.6,19.1),(4.0,2.5,19.9)],.045,steel); bpy.ops.mesh.primitive_uv_sphere_add(radius=.13,location=(4.0,2.5,19.95)); bpy.context.object.data.materials.append(steel); cyl((3.3,3,16.2),(3.3,3,16.7),.22,gun,r2=.1)
tube([(3.0,3,16.2),(2.4,3.2,17.2),(2.7,3,17.9)],.035,steel)
for z in(8.9-1.3,): plate('seam',[rr(0,7.42,9.44,.035,.01,2)],-.004,.05,.001,dark)
# dents and scratches: thin dark lines
R=random.Random(5)
for i in range(16):
    x=R.choice([-1,1])*R.uniform(4.2,4.6); z=R.uniform(1,15.5); box((x,-.0005,z),(.012,.004,R.uniform(.1,.7)),dark,rot=(0,R.uniform(-.8,.8),0))
# ground and dead grass
gr=lambda x,y:.14*math.sin(x*.9+1)*math.sin(y*.5)-.05
import itertools
nx,ny=90,90; V=[(-20+40*i/nx,-16+60*j/ny,gr(-20+40*i/nx,-16+60*j/ny)) for j in range(ny+1) for i in range(nx+1)]; mesh('soil',V,[(a,a+1,a+nx+2,a+nx+1) for j in range(ny) for i in range(nx) for a in[j*(nx+1)+i]],soil)
grass(blade,17000,(-8,8),(-13,-.3),.62,3,ground=gr,w=.03); grass(blade,2500,(-9,9),(.2,14),2.4,4,avoid=lambda x,y:abs(x)<4.8 and y<8.2,ground=gr,w=.035)
tube([(4.6,3,2.2),(5.4,2.5,1.9),(5.6,1,.4),(4.9,-1.4,.12),(6.5,-3.5,.15),(9,-3,.1)],.13,dark)
cam=bpy.data.cameras.new('c'); co=link(bpy.data.objects.new('c',cam)); D=30; co.location=(0,-D,9.4); co.rotation_euler=(math.pi/2,0,0); s.camera=co; cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; cam.lens=36*D/W; cam.shift_y=((Z0+Z1)/2-9.4)/W; cam.clip_end=200
L=[area((-13,-9,23),(1,0,8),4,2100),area((12,3,13),(3,2,8),2,500,14),area((2,18,26),(0,3,14),10,2600)]
def only(p):
    world(.045 if p=='amb' else 0); sp.hide_render=p not in('top','bot'); kp.hide_render=p!='key'; sp.location.z=TUBE[1]+(1.9 if p=='top' else -1.9)
    for l in L: l.hide_render=p!='amb'
    em(g,p in('top','bot'),p); emk(p=='key'); 
    tr.hide_render=p!='tray'
def em(o,on,p):
    m=o.data.materials[0]; n=m.node_tree.nodes; b=n['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,1,1,1)
    b.inputs['Emission Strength'].default_value=2.2 if on else 0
    if 'half' not in n:
        tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); h=n.new('ShaderNodeMapRange'); h.name='half'; h.inputs[1].default_value=TUBE[1]-2; h.inputs[2].default_value=TUBE[1]+2; k=n.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.name='k'; l=m.node_tree.links
        l.new(tc.outputs['Object'],sp.inputs[0]); l.new(sp.outputs[2],h.inputs[0]); l.new(h.outputs[0],k.inputs[0]); l.new(k.outputs[0],b.inputs['Emission Strength'])
    n['half'].inputs[3].default_value=0 if p=='top' else 1; n['half'].inputs[4].default_value=1 if p=='top' else 0; n['k'].inputs[1].default_value=2.2 if on else 0
def emk(on): b=km.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,1,1,1); b.inputs['Emission Strength'].default_value=1.1 if on else 0
tr=area((0,.9,2.95),(0,1.6,.6),6.8,170,.4)
sp=area((0,-3.2,TUBE[1]),(0,0,TUBE[1]),6.5,150,3.4); kp=area((0,-2.4,KEY[1]),(0,0,KEY[1]),7,45,1.4)
for o in(sp,kp,tr): o.visible_camera=False; o.visible_glossy=False
for p in PASS: only(p); shot(f'//../r/m1_{q}_{p}.png' if False else __import__('os').path.abspath(f'r/m1_{q}_{p}.png'))
