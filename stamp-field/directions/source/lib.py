import bpy, math, random
from mathutils import Vector
def reset(samples=32,res=(500,1200),pct=100):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=samples; c.use_denoising=True; c.max_bounces=6; c.use_adaptive_sampling=True
    s.render.resolution_x,s.render.resolution_y=res; s.render.resolution_percentage=pct
    s.view_settings.view_transform='Standard'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='BW'; s.render.image_settings.color_depth='16'
    s.render.threads_mode='AUTO'; s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    return s
def world(v): bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=v; bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
def link(o,m=None):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o
def mat(name,v,rough=.5,metal=0,noise=0,nscale=3,bump=0,bscale=60,emit=None,coat=0,trans=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=(v,v,v,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    if trans: b.inputs['Transmission Weight'].default_value=trans
    tc=n.new('ShaderNodeTexCoord')
    if noise:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=nscale; t.inputs['Detail'].default_value=8; t.inputs['Roughness'].default_value=.65; l.new(tc.outputs['Object'],t.inputs['Vector'])
        r=n.new('ShaderNodeMapRange'); r.inputs[1].default_value=.35; r.inputs[2].default_value=.7; r.inputs[3].default_value=v*(1-noise); r.inputs[4].default_value=v; l.new(t.outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color'])
        q=n.new('ShaderNodeMapRange'); q.inputs[1].default_value=.3; q.inputs[2].default_value=.7; q.inputs[3].default_value=min(1,rough+.2); q.inputs[4].default_value=rough-.08; l.new(t.outputs[0],q.inputs[0]); l.new(q.outputs[0],b.inputs['Roughness'])
    if bump:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bscale; t.inputs['Detail'].default_value=3; l.new(tc.outputs['Object'],t.inputs['Vector']); u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.02; l.new(t.outputs[0],u.inputs['Height']); l.new(u.outputs[0],b.inputs['Normal'])
    if emit is not None: b.inputs['Emission Color'].default_value=(1,1,1,1); b.inputs['Emission Strength'].default_value=emit
    return m
def rr(cx,cz,w,h,r,n=12):
    r=min(r,w/2-1e-4,h/2-1e-4); P=[]
    for (sx,sz,a0) in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n+1):
            a=math.radians(a0+90*i/n); P.append((cx+sx*(w/2-r)+r*math.cos(a),cz+sz*(h/2-r)+r*math.sin(a)))
    return P
def plate(name,loops,y0,y1,bevel,m,seg=5):
    """2D outline with holes, extruded along y from y0 (front, smaller) to y1, bevelled"""
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'
    for L in loops:
        s=c.splines.new('POLY'); s.points.add(len(L)-1)
        for p,(x,z) in zip(s.points,L): p.co=(x,z,0,1)
        s.use_cyclic_u=True
    d=(y1-y0)/2; c.extrude=d-bevel; c.bevel_depth=bevel; c.bevel_resolution=seg; c.offset=-bevel
    o=link(bpy.data.objects.new(name,c),m); o.rotation_euler=(math.pi/2,0,0); o.location=(0,(y0+y1)/2,0); return o
def mesh(name,v,f,m,smooth=True):
    d=bpy.data.meshes.new(name); d.from_pydata(v,[],f); d.update()
    if smooth: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    return link(bpy.data.objects.new(name,d),m)
def loft(name,rings,m,smooth=True,cap=False):
    """rings: list of (loop,y)"""
    v=[];f=[];n=len(rings[0][0])
    for L,y in rings: v+=[(x,y,z) for x,z in L]
    for k in range(len(rings)-1):
        for i in range(n): j=(i+1)%n; f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    if cap: f.append(tuple(range((len(rings)-1)*n,len(rings)*n)))
    return mesh(name,v,f,m,smooth)
def dome(name,cx,cz,w,h,r,y,bulge,m,k=24):
    L=rr(cx,cz,w,h,r,24); n=len(L); v=[(cx,y-bulge,cz)]; f=[]
    for j in range(1,k+1):
        t=j/k
        for x,z in L: dx=(x-cx)*t; dz=(z-cz)*t; q=((dx/(w/2))**2+(dz/(h/2))**2)/2; v.append((cx+dx,y-bulge*(1-q),cz+dz))
    for i in range(n): f.append((0,1+i,1+(i+1)%n))
    for j in range(k-1):
        for i in range(n): a=1+j*n; q=(i+1)%n; f.append((a+i,a+n+i,a+n+q,a+q))
    return mesh(name,v,f,m)
def cyl(p0,p1,r,m,n=24,r2=None):
    p0,p1=Vector(p0),Vector(p1); d=p1-p0; bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(p0+p1)/2); o=bpy.context.object; o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); o.data.materials.append(m)
    o.data.polygons.foreach_set('use_smooth',[len(p.vertices)==4 for p in o.data.polygons]); return o
def tube(pts,r,m,name='wire'):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; s=c.splines.new('NURBS'); s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*q,1)
    s.use_endpoint_u=True; s.order_u=4; c.bevel_depth=r; c.bevel_resolution=4; return link(bpy.data.objects.new(name,c),m)
def box(c,s,m,bev=.0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=rot); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    o.data.materials.append(m); return o
def area(loc,to,size,power,sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def shot(path): s=bpy.context.scene; s.render.filepath=path; bpy.ops.render.render(write_still=True)
def grass(m,n,xr,yr,h,seed=1,avoid=None,lean=.5,w=.05,ground=lambda x,y:0):
    R=random.Random(seed); v=[];f=[]
    for _ in range(n):
        x=R.uniform(*xr); y=R.uniform(*yr)
        if avoid and avoid(x,y): continue
        H=h*R.uniform(.35,1.25)*(1.7 if R.random()<.06 else 1); a=R.uniform(0,6.28); b=R.uniform(0,6.28); L=lean*H*R.uniform(.2,1.3); W=w*R.uniform(.6,1.3); g=ground(x,y); i=len(v); K=4
        for k in range(K+1):
            t=k/K; c=1-t*.92; px=x+math.cos(b)*L*t*t; py=y+math.sin(b)*L*t*t; pz=g+H*(t-.28*t*t*R.uniform(.6,1.4))
            v+=[(px-math.cos(a)*W*c,py-math.sin(a)*W*c,pz),(px+math.cos(a)*W*c,py+math.sin(a)*W*c,pz)]
        for k in range(K): f.append((i+2*k,i+2*k+1,i+2*k+3,i+2*k+2))
    return mesh('grass',v,f,m)
