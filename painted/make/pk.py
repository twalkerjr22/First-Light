from common import *; import pickle,json,rig,struct

# albedo (linear), roughness, metal, weave
MT=dict(cloth=((.150,.158,.092),.92,0,1),cloth2=((.146,.154,.090),.92,0,1),tee=((.60,.57,.50),.9,0,.5),web=((.215,.180,.095),.95,0,.9),leather=((.060,.026,.013),.5,0,0),rubber=((.014,.012,.011),.85,0,0),helmet=((.047,.052,.028),.72,.05,.0),liner=(( .035,.036,.02),.8,0,0),button=((.035,.028,.02),.5,0,0),brass=((.045,.04,.022),.55,.6,0),
 wood=((.115,.046,.019),.48,0,0),steel=((.036,.038,.038),.42,.75,0),bright=((.16,.16,.155),.3,.9,0),bore=((.003,.003,.003),.9,0,0))
def srgbpack(a): return np.clip(np.round(np.power(np.clip(a,0,1),1/2.2)*255),0,255).astype(np.uint8)
def bake(o,dist=.12,smp=48):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=smp; s.cycles.device='CPU'
    if not s.world: s.world=bpy.data.worlds.new('w')
    s.world.light_settings.distance=dist; me=o.data; 
    if 'AO' not in me.color_attributes: me.color_attributes.new('AO','BYTE_COLOR','CORNER')
    me.color_attributes.active_color=me.color_attributes['AO']; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    if not me.materials: me.materials.append(mat('x',(1,1,1)))
    s.render.bake.target='VERTEX_COLORS'; bpy.ops.object.bake(type='AO')
    a=np.empty(len(me.loops)*4,np.float32); me.color_attributes['AO'].data.foreach_get('color',a); return a.reshape(-1,4)[:,0]
def pack(o,ao,extra,uv=True,normals=None):   # triangles, welded where everything agrees. extra: per loop arrays (n,k)
    me=o.data; me.calc_loop_triangles(); nl=len(me.loops); vi=np.empty(nl,int); me.loops.foreach_get('vertex_index',vi)
    co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); co=tov(co.reshape(-1,3))
    cn=np.empty(nl*3,np.float32); me.corner_normals.foreach_get('vector',cn); cn=tov(cn.reshape(-1,3)); 
    if normals is not None: m=~np.isnan(normals[vi][:,0]); cn[m]=normals[vi][m]
    u=np.empty(nl*2,np.float32); me.uv_layers[0].data.foreach_get('uv',u); u=u.reshape(-1,2)
    t=np.empty(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('loops',t)
    # average the baked light over each vertex so it is smooth
    s=np.bincount(vi,ao,len(co))/np.maximum(np.bincount(vi,minlength=len(co)),1); ao=s[vi]
    key=np.c_[vi,np.round(cn*60).astype(int),np.round(u*3000).astype(int)]; _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    return dict(p=co[vi][first],n=cn[first],u=u[first],ao=ao[first],vi=vi[first],i=inv[t].astype(np.uint32),first=first)
def build(parts,N=None):   # parts: list of (P,F,uv,mat,W)
    P=[];F=[];U=[];mt=[];W=[];nn=[]; o_=0
    for p in parts:
        P.append(p['P']); F+=[[i+o_ for i in f] for f in p['F']]; U+=[list(map(tuple,u)) for u in (p['uv'].tolist() if hasattr(p['uv'],'tolist') else p['uv'])]; mt+=[p['mat']]*len(p['P']); W.append(p.get('W')); nn.append(p['N'] if p.get('N') is not None else np.full((len(p['P']),3),np.nan)); o_+=len(p['P'])
    P=np.concatenate(P); o=mesh('m',P,F,U); bm=bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); k_=0
    for p in parts:
        fs=bm.faces[k_:k_+len(p['F'])] if False else [bm.faces[i] for i in range(k_,k_+len(p['F']))]; k_+=len(p['F'])
        if p.get('N') is None and not p.get('keep'): bmesh.ops.recalc_face_normals(bm,faces=fs)
    bm.to_mesh(o.data); o.data.set_sharp_from_angle(angle=.85); return o,np.array(mt),(np.concatenate(W) if W[0] is not None else None),np.concatenate(nn)
buf=bytearray(); hdr={}
def put(name,a):
    a=np.ascontiguousarray(a); 
    while len(buf)%4: buf.append(0)
    hdr[name]=[str(a.dtype),list(a.shape),len(buf)]; buf.extend(a.tobytes())
def emit(name,g,mt,W,shift):
    col=np.array([MT[m][0] for m in mt])[g['vi']]; ao=np.clip(g['ao'],0,1)
    put(name+'.p',(g['p']+shift).astype(np.float32)); put(name+'.n',np.round(np.c_[g['n'],np.zeros(len(g['n']))]*127).astype(np.int8)); put(name+'.u',g['u'].astype(np.float32)); put(name+'.i',g['i'])
    put(name+'.c',np.c_[srgbpack(col),np.round(ao*255).astype(np.uint8)]); put(name+'.m',np.array([[int(v*255) for v in MT[m][1:]]+[255 if m=='wood' else 0] for m in mt],np.uint8)[g['vi']])
    if W is not None: i,w=rig.top4(W[g['vi']]); w=np.round(w*255).astype(int); w[:,0]+=255-w.sum(1); put(name+'.j',i.astype(np.uint8)); put(name+'.w',w.astype(np.uint8))
    print(name,len(g['p']),'verts',len(g['i'])//3,'tris')
