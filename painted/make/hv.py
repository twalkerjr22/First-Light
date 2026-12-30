from common import *; import pickle,sys,os
k=sys.argv[1]; hel=len(sys.argv)>2; reset(); h=pickle.load(open(f'head{k}.pkl','rb')); o=mesh('h',h['P'],h['F'],h['uv'])
m=mat('s',(1,1,1),.5,tex=os.path.abspath(f'skin{k}.png')); nt=m.node_tree; b=nt.nodes['Principled BSDF']
t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(f'skin{k}_n.png')); t.image.colorspace_settings.name='Non-Color'; n=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs[0],n.inputs[1]); nt.links.new(n.outputs[0],b.inputs['Normal'])
b.inputs['Subsurface Weight'].default_value=.35; b.inputs['Subsurface Radius'].default_value=(.008,.003,.0015); b.inputs['Subsurface Scale'].default_value=.6
o.data.materials.append(m); o.modifiers.new('s','SUBSURF').render_levels=1
em=mat('e',(1,1,1),.08,tex=os.path.abspath(f'eye{k}.png'))
for c,r in h['eyes']:
    P=[];F=[];uv=[]; nr,ns=14,28
    for i in range(nr+1):
        a=i/nr*1.45
        for j in range(ns): q=2*math.pi*j/ns; P.append(c+np.array([math.sin(a)*math.cos(q),math.sin(a)*math.sin(q),math.cos(a)])*r)
    f=lambda i,j:(math.sin(i/nr*1.45)*math.cos(2*math.pi*j/ns)*.5+.5,math.sin(i/nr*1.45)*math.sin(2*math.pi*j/ns)*.5+.5)
    for i in range(nr):
        for j in range(ns): F.append((i*ns+j,(i+1)*ns+j,(i+1)*ns+(j+1)%ns,i*ns+(j+1)%ns)); uv.append([f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)])
    e=mesh('e',np.array(P),F,uv); e.data.materials.append(em)
if hel:
    d=pickle.load(open('man.pkl','rb'))['OUT']; C=dict(cloth=(.235,.25,.155),cloth2=(.235,.25,.155),tee=(.75,.73,.66),web=(.33,.29,.17),leather=(.075,.032,.016),helmet=(.065,.07,.04),liner=(.05,.05,.03),button=(.05,.045,.035),brass=(.12,.11,.07),rubber=(.02,.02,.02)); MM={q:mat(q,v,.8) for q,v in C.items()}
    for n_,v in d.items(): ob=mesh(n_,v['P'],v['F']); ob.data.materials.append(MM[v['mat']])
ey=h['eyes'][0][0][1]
render(f'h1.png',(.05,ey-.02,.95),(0,ey-.035,0),(800,900),85,32); render(f'h2.png',(.5,ey+.02,.72),(0,ey-.035,.0),(800,900),85,32)
