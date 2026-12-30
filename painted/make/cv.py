import camp; from common import *; import os
def show(names,cam,look,path,res=(1100,700),lens=35,pos=None):
    reset(); x=0; ms={}
    for t in camp.TX:
        m=bpy.data.materials.new(t); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.85; f='site/t/%s.jpg'%t; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='C'; nt.links.new(a.outputs[0],mx.inputs[7]); mx.inputs[6].default_value=(.8,.8,.8,1) if t!='glass' else (.02,.03,.04,1)
        if os.path.exists(f): im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(os.path.abspath(f)); nt.links.new(im.outputs[0],mx.inputs[6])
        nt.links.new(mx.outputs[2],b.inputs['Base Color']); ms[t]=m
    for i,n in enumerate(names):
        p=camp.ALL[n][0](); P=np.array(p.p)+np.array((pos[i][0],0,pos[i][1]) if pos else (0,0,0)); o=mesh(n,P,p.F,p.u); L=list(ms); [o.data.materials.append(ms[q]) for q in L]; o.data.polygons.foreach_set('material_index',[L.index(t) for t in p.t]); c=o.data.color_attributes.new('C','FLOAT_COLOR','CORNER'); a=[]; [a.extend([*q,1]*len(f)) for q,f in zip(p.c,p.F)]; c.data.foreach_set('color',a); o.data.set_sharp_from_angle(angle=.7)
    g=mesh('g',np.array([(-60,0,-60),(60,0,-60),(60,0,60),(-60,0,60)],float),[(3,2,1,0)]); g.data.materials.append(mat('g',(.25,.17,.1))); render(path,cam,look,res,lens,16)
show(['hut','tent'],(-17,2.2,-9),(-6,1.9,0),'k1.png',pos=[(0,0),(-13,9)])
show(['jeep','crate','barrel','bags','lyster','fire','board','line','table','flag'],(-4.5,1.9,5.5),(0,.8,0),'k2.png',pos=[(0,0),(2.4,-1),(3.2,.2),(-3,1.6),(-2.6,-2),(4.5,-2.5),(-5.2,-3),(1,-6),(2.7,2),(8,-8)])
show(['hut'],(-7.9,1.95,.3),(0,1.5,0),'k3.png',lens=22)
