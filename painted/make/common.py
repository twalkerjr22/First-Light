import bpy, bmesh, numpy as np, math, sys
from mathutils import Vector, Matrix
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def tob(P): P=np.asarray(P); return np.c_[P[:,0],-P[:,2],P[:,1]]
def tov(P): P=np.asarray(P); return np.c_[P[:,0],P[:,2],-P[:,1]]
def mesh(name,P,F,uv=None,smooth=True,col=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in tob(P)],[],[list(map(int,f)) for f in F]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if uv is not None:
        l=me.uv_layers.new(name='UV'); a=np.array([c for f in uv for c in f],float); l.data.foreach_set('uv',a.ravel())
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def verts(o,ev=False):
    if ev:
        d=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(d); m=e.to_mesh()
    else: m=o.data
    a=np.empty(len(m.vertices)*3); m.vertices.foreach_get('co',a); a=a.reshape(-1,3)
    f=[tuple(p.vertices) for p in m.polygons]
    if ev: e.to_mesh_clear()
    return tov(a),f
def mat(name,col,rough=.8,metal=0,tex=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if tex:
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex); m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
    return m
def render(path,cam,look,res=(700,900),lens=50,samples=24):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.device='CPU'
    s.render.resolution_x,s.render.resolution_y=res; s.view_settings.view_transform='AgX'
    if not s.world:
        w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.7,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
        l=bpy.data.lights.new('s','SUN'); l.energy=3.5; l.angle=.03; l.color=(1,.9,.75); lo=bpy.data.objects.new('s',l); lo.rotation_euler=(math.radians(52),0,math.radians(38)); s.collection.objects.link(lo)
    c=bpy.data.objects.get('cam')
    if not c: c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera=c
    c.data.lens=lens; p=Vector(tob([cam])[0]); q=Vector(tob([look])[0]); c.location=p; c.rotation_euler=(q-p).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=__import__('os').path.abspath(path); bpy.ops.render.render(write_still=True)
