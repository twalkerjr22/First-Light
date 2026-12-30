from common import *; from trees import tree,thin,G; import os,time
SUN=np.array([.83,.50,.30]); SUN=SUN/np.linalg.norm(SUN)      # to the sun, in game axes (street runs north along -z)
def setup(samples):
    reset(); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.max_bounces=3; s.cycles.transparent_max_bounces=6; s.render.film_transparent=True; s.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(os.path.abspath('sky.hdr')); nt.links.new(e.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1.0
    l=bpy.data.lights.new('s','SUN'); l.energy=4.2; l.angle=.01; l.color=(1,.86,.68); o=bpy.data.objects.new('s',l); d=Vector(tob([SUN])[0]); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); s.collection.objects.link(o)
    s.render.image_settings.media_type='MULTI_LAYER_IMAGE'; s.render.image_settings.file_format='OPEN_EXR_MULTILAYER'; s.render.image_settings.color_depth='16'; s.view_layers[0].use_pass_z=True; return s
def vmat(name,col,tr=.35,var=.25,tex=None,alpha=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.75; b.inputs['Specular IOR Level'].default_value=.15
    oi=nt.nodes.new('ShaderNodeObjectInfo'); hs=nt.nodes.new('ShaderNodeHueSaturation'); 
    if tex: t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(tex)); nt.links.new(t.outputs[0],hs.inputs['Color'])
    else: hs.inputs['Color'].default_value=(*col,1)
    mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value=1-var; mr.inputs[4].default_value=1+var; nt.links.new(oi.outputs['Random'],mr.inputs[0]); nt.links.new(mr.outputs[0],hs.inputs['Value'])
    mr2=nt.nodes.new('ShaderNodeMapRange'); mr2.inputs[3].default_value=.485; mr2.inputs[4].default_value=.512; m2=nt.nodes.new('ShaderNodeMath'); m2.operation='FRACT'; m3=nt.nodes.new('ShaderNodeMath'); m3.operation='MULTIPLY'; m3.inputs[1].default_value=7.31; nt.links.new(oi.outputs['Random'],m3.inputs[0]); nt.links.new(m3.outputs[0],m2.inputs[0]); nt.links.new(m2.outputs[0],mr2.inputs[0]); nt.links.new(mr2.outputs[0],hs.inputs['Hue'])
    nt.links.new(hs.outputs[0],b.inputs['Base Color']); 
    if tr: 
        tl=nt.nodes.new('ShaderNodeBsdfTranslucent'); nt.links.new(hs.outputs[0],tl.inputs[0]); mx=nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=tr; nt.links.new(b.outputs[0],mx.inputs[1]); nt.links.new(tl.outputs[0],mx.inputs[2]); out=mx.outputs[0]
    else: out=b.outputs[0]
    if alpha:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(alpha)); t.image.colorspace_settings.name='Non-Color'; g=nt.nodes.new('ShaderNodeMath'); g.operation='GREATER_THAN'; g.inputs[1].default_value=.5; nt.links.new(t.outputs[0],g.inputs[0]); tp=nt.nodes.new('ShaderNodeBsdfTransparent'); mx=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(g.outputs[0],mx.inputs[0]); nt.links.new(tp.outputs[0],mx.inputs[1]); nt.links.new(out,mx.inputs[2]); out=mx.outputs[0]
    nt.links.new(out,nt.nodes['Material Output'].inputs[0]); return m
def flipuv(u,t): return [[(u[i][0],1-u[i][1]) for i in f] for f in t]
def leafy(seed,h=15,n=9000,size=.33):
    r=np.random.default_rng(seed); cl=[]; 
    for k in range(70):
        a=r.random()*6.283; y=h*(.30+.66*r.random()**.8); f=np.sin(np.pi*np.clip((y/h-.22)/.82,0,1))**.7; d=f*h*.24*np.sqrt(r.random()); cl.append((math.cos(a)*d,y,math.sin(a)*d,h*(.085+.055*r.random())))
    P=[];F=[]
    for i in range(n):
        c=cl[r.integers(len(cl))]; v=r.normal(size=3); v/=np.linalg.norm(v); v[1]=v[1]*.8+.25; p=np.array(c[:3])+v*c[3]*(.72+.28*r.random())*np.array([1,.8,1]); a=r.normal(size=3); a/=np.linalg.norm(a); b=np.cross(a,v+r.normal(size=3)*.6); b/=np.linalg.norm(b)+1e-9; s=size*(.6+.7*r.random()); q=len(P); P+=[p-a*s*.5,p+b*s*.33,p+a*s*.5,p-b*s*.33]; F.append((q,q+1,q+2,q+3))
    return np.array(P),F
def trunk(h,r):
    a=np.linspace(0,6.283,7)[:-1]; P=np.r_[np.c_[np.cos(a)*r,0*a,np.sin(a)*r],np.c_[np.cos(a)*r*.35,0*a+h*.7,np.sin(a)*r*.35]]; return P,[(i,(i+1)%6,6+(i+1)%6,6+i) for i in range(6)]
def noise2(x,z,f,seed=0):
    from mathutils import noise; return np.array([noise.noise(Vector((a*f+seed,b*f,seed*1.7))) for a,b in zip(np.ravel(x),np.ravel(z))]).reshape(np.shape(x))
if __name__=='__main__' and sys.argv[1]=='pano':
    s=setup(int(sys.argv[2])); C=np.array([5.,2.2,40.]); t0=time.time()
    def hgt(x,z):
        dx,dz=x-(-150),z-(-1750); g=lambda cx,cz,wx,wz,h,p=2:h*np.exp(-np.hypot((dx-cx)/wx,(dz-cz)/wz)**p)
        m=g(0,0,470,430,300,1.7)+g(-330,60,520,400,125)+g(-820,150,620,420,75)+g(420,-60,520,420,95)+g(1000,100,700,500,60)
        n=noise2(x,z,1/420,3)*.6+noise2(x,z,1/190,5)*.3+noise2(x,z,1/80,7)*.12
        R=np.hypot(x-C[0],z-C[2]); base=sm(300,1500,R)*(38+46*n)+sm(1400,2600,R)*(40+35*noise2(x,z,1/900,11)); return base+m*(1+.22*n)-3
    def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
    # ground out to the horizon
    na,nr=360,70; rr=np.geomspace(120,3400,nr); A=np.linspace(0,2*math.pi,na,endpoint=False); RR,AA=np.meshgrid(rr,A,indexing='ij'); X=C[0]+np.cos(AA)*RR; Z=C[2]+np.sin(AA)*RR; Y=hgt(X,Z); P=np.c_[X.ravel(),Y.ravel(),Z.ravel()]; F=[(i*na+j,i*na+(j+1)%na,(i+1)*na+(j+1)%na,(i+1)*na+j) for i in range(nr-1) for j in range(na)]
    g=mesh('g',P,F); g.data.materials.append(vmat('gr',(.05,.055,.02),0,0))
    # forest
    rng=np.random.default_rng(8); protos=[]
    for src,k_,g_ in(('pine_02',.15,4.6),('pine_05',.10,5.4),('pine_03',.12,5.0)):
        o=tree(src,k_,g_,.1); p,_,_,t=o['twig']; tp,tf=trunk(p[:,1].max(),.2); n=len(p); protos.append((np.r_[p,tp],[tuple(f) for f in t]+[tuple(i+n for i in f) for f in tf],'pine'))
    for sd in(1,2,3): p,f=leafy(sd,15,1500,.95); protos.append((p,f,'leaf'))
    mp=vmat('p',(.052,.068,.022),.25,.35); ml=vmat('l',(.085,.098,.028),.35,.38)
    cells=[]; N=int(sys.argv[3]); rad=np.sqrt(rng.random(N)*(3000**2-230**2)+230**2); near=rng.random(N)<.35; rad[near]=230+rng.random(near.sum())*600; an=rng.random(N)*2*math.pi
    x=C[0]+np.cos(an)*rad; z=C[2]+np.sin(an)*rad; M_=N//2; x[:M_]=-150+rng.uniform(-1700,1700,M_); z[:M_]=-1750+rng.uniform(-150,950,M_); y=hgt(x,z); hard=noise2(x,z,1/160,21)+rng.normal(size=N)*.25>.12; kind=np.where(hard,3,0)+rng.integers(0,3,N); sc=(.72+.55*rng.random(N))*(1+.55*sm(700,2600,rad)); rot=rng.random(N)*6.283
    for k,(p,f,mt) in enumerate(protos):
        i=np.where(kind==k)[0]; o=mesh('t%d'%k,p,f,smooth=False); o.data.materials.append(mp if mt=='pine' else ml)
        q=np.array([[math.cos(a),0,math.sin(a)] for a in(0,1.5708,3.1416,4.7124)])/math.sqrt(2); P=np.zeros((len(i)*4,3)); c_,s_=np.cos(rot[i]),np.sin(rot[i])
        for j in range(4): P[j::4]=np.c_[x[i]+(q[j,0]*c_-q[j,2]*s_)*sc[i],y[i],z[i]+(q[j,0]*s_+q[j,2]*c_)*sc[i]]
        h_=mesh('i%d'%k,P,[(4*a+3,4*a+2,4*a+1,4*a) for a in range(len(i))]); h_.instance_type='FACES'; h_.use_instance_faces_scale=True; h_.instance_faces_scale=1.0; h_.show_instancer_for_render=False; o.parent=h_
    c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); s.collection.objects.link(co); s.camera=co; c.type='PANO'; c.panorama_type='EQUIRECTANGULAR'; c.latitude_min=math.radians(-4); c.latitude_max=math.radians(18.5); c.longitude_min=-math.pi; c.longitude_max=math.pi; c.clip_end=1e5; co.location=Vector(tob([C])[0]); co.rotation_euler=(math.radians(90),0,0)
    w_=int(sys.argv[4]); s.render.resolution_x=w_; s.render.resolution_y=int(w_*22.5/360); s.render.filepath=os.path.abspath('pano.exr'); print('built',time.time()-t0,flush=True); bpy.ops.render.render(write_still=True); print('done',time.time()-t0)
if __name__=='__main__' and sys.argv[1]=='imp':
    s=setup(int(sys.argv[2])); TW,TH=256,512; hs=[]
    mt=vmat('tw',None,.3,0,'tuft_c.png','tuft_a.png'); mb=vmat('bk',None,0,0,'pt/pine_bark_diff-fa4c3ecc.png'); mk=vmat('tk',None,0,0,'pt/pine_trunk_01_diff-6cc9cf26.png'); ml=vmat('lf',(.09,.105,.03),.35,0); mlt=vmat('lt',(.10,.075,.05),0,0)
    c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); s.collection.objects.link(co); s.camera=co; c.type='ORTHO'; s.render.resolution_x,s.render.resolution_y=TW,TH; s.cycles.transparent_max_bounces=16
    from exr import load
    rows=[]
    gm=mesh('gnd',np.array([(-60,0,-60),(60,0,-60),(60,0,60),(-60,0,60)],float),[(0,1,2,3)]); gm.data.materials.append(vmat('g',(.10,.09,.04),0,0)); gm.visible_camera=False
    for r,src in enumerate(('pine_02','pine_05','pine_03','leaf')):
        obs=[]
        if src=='leaf': p,f=leafy(5,16,26000,.27); o=mesh('l',p,f,smooth=False); o.data.materials.append(ml); obs.append(o); tp,tf=trunk(16,.24); o=mesh('t',tp,tf); o.data.materials.append(mlt); obs.append(o); H_=16.8
        else:
            q=tree(src,.8,1.2,1.0,(5200,.8)); H_=q['twig'][0][:,1].max()*1.01
            for k,m in(('twig',mt),('bark',mb),('trunk',mk)): p,n,u,t=q[k]; o=mesh(k,p,t,flipuv(u,t)); o.data.materials.append(m); obs.append(o)
        hs.append(H_); row=[]
        for v in range(8):
            a=v/8*2*math.pi; d=np.array([math.sin(a),0,math.cos(a)]); c.ortho_scale=H_; cen=np.array([0,H_/2,0]); co.location=Vector(tob([cen+d*60])[0]); co.rotation_euler=(Vector(tob([cen])[0])-co.location).to_track_quat('-Z','Y').to_euler(); s.render.filepath=os.path.abspath('imp.exr'); bpy.ops.render.render(write_still=True); row.append(load('imp.exr')['ViewLayer.Combined|ViewLayer.Combined'].copy())
        rows.append(np.concatenate(row,1)); 
        for o in obs: bpy.data.objects.remove(o)
        print('row',src,H_,flush=True)
    np.save('imp.npy',np.concatenate(rows,0)); json_=hs; open('imp.txt','w').write(repr(hs))
