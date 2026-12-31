from common import *; import pickle,json,rig,struct
D=pickle.load(open('man.pkl','rb')); OUT,H=D['OUT'],D['H']; FOOT=-.827
# albedo (linear), roughness, metal, weave
MT=dict(hair=((.050,.030,.016),.62,0,0),cloth=((.150,.158,.092),.92,0,1),cloth2=((.146,.154,.090),.92,0,1),tee=((.60,.57,.50),.9,0,.5),web=((.215,.180,.095),.95,0,.9),leather=((.060,.026,.013),.5,0,0),rubber=((.014,.012,.011),.85,0,0),helmet=((.060,.057,.028),.74,.03,.0),liner=(( .035,.036,.02),.8,0,0),button=((.035,.028,.02),.5,0,0),brass=((.045,.04,.022),.55,.6,0),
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
for q_ in('tee','boots','placket','fly')+tuple(k for k in OUT if k[:2] in('pk','fl','bk')): OUT[q_]['keep']=True
reset(); sh=np.array([0,-FOOT,0])
# a body behind the clothes so the baked shade is right
bh=pickle.load(open('headA.pkl','rb')); hd=mesh('hd',bh['P'],bh['F'],bh['uv'])
o,mt,W,nn=build(list(OUT.values())); hd.hide_render=False; ao=bake(o); emit('gear',pack(o,ao,None,normals=nn),mt,W,sh)
gear=o
hdr['gear.hat']=int(sum(len(f)-2 for k,v in OUT.items() if k not in('helmet','liner','lstrap','chin') for f in v['F'])*3)
o,mt,W,nn=build([D['SL']]); emit('sling',pack(o,np.ones(len(o.data.loops)),None),mt,W,sh); bpy.data.objects.remove(o)
def hairmesh(h,k):   # a short cut that stands off the scalp, for a man with nothing on his head
    if k!='C': return
    P,N=h['P'],h['N']; ey=h['eyes'][0][0][1]; S_=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); y,z,x=P[:,1],P[:,2],np.abs(P[:,0])
    line=ey+.052+.012*S_(.0,.05,x)-.0*z; front=S_(line-.004,line+.016,y); side=S_(.052,.030,z)*S_(ey-.012,ey+.004,y); back=S_(-.004,-.02,z)*S_(ey-.050,ey-.028,y); m=np.maximum.reduce([front,side*S_(.075,.055,z),back]); m*=(np.abs(P[:,0])<.2)
    ear=(x>.071)&(y<ey+.02)&(y>ey-.06)&(z>-.012)&(z<.045); m[ear]=0
    from mathutils import noise as nz; top=S_(ey+.045,ey+.095,y); t=np.array([nz.noise(Vector((a*210,b*60,c*150)))*.5+nz.noise(Vector((a*420,b*160,c*300)))*.4 for a,b,c in P]); th=(.0035+.0135*top+.004*t*(.4+top))*m-.0012*(1-m); Q=P+N*th[:,None]; Q[:,1]+=.004*top*m*S_(-.02,.08,z)
    F=[f for f in h['F'] if max(m[list(f)])>.05]; ids=np.unique([i for f in F for i in f]); mp={i:j for j,i in enumerate(ids)}
    o_=mesh('hair',Q[ids],[[mp[i] for i in f] for f in F],[[(Q[i][0]*9+Q[i][2]*4,Q[i][1]*9) for i in f] for f in F]); g_=pack(o_,np.ones(len(o_.data.loops)),None); g_['ao']=np.clip(.55+.5*t[ids][g_['vi']]+.35*top[ids][g_['vi']],.25,1); emit('hairC',g_,np.array(['hair']*len(ids)),h['W'][ids],sh); bpy.data.objects.remove(o_)
def lids(h):   # the upper lashes as a dark strip along the lid, and where both lids lie (for the shade on the ball): in the ball's own measure, y = a + b x + c x x
    P_,F_,U_,W_,B_,N_=[],[],[],[],[],[]; lid=[]; hd_=np.zeros(len(rig.BONES)); hd_[rig.BI['Head']]=1
    for n_,s_,Q,F,b,c in h['LS']:
        r=h['eyes'][0][1]; sg=1 if s_=='l' else -1; q=(Q-c)*[sg,1,1]; ec={}
        for f in F:
            for a in range(4): e=tuple(sorted((f[a],f[(a+1)%4]))); ec[e]=ec.get(e,0)+1
        rim=np.unique([i for e,c_ in ec.items() if c_==1 for i in e]); d=np.linalg.norm(q,axis=1); rt=np.array([i for i in rim if d[i]<.0174 and all(d[i]<=d[j]+.0006 for j in rim if abs(q[j,0]-q[i,0])<.0014)]); rt=rt[np.argsort(q[rt,0])]
        x,y=q[rt,0],q[rt,1]; k=np.abs(x)<.0125; cf=np.polyfit(x[k]/r,y[k]/r,2)[::-1]; lid.append((n_+s_,cf.round(4).tolist()))
        if n_=='1': continue
        t=np.linspace(max(x.min(),-.0098),min(x.max(),.0140),15); yy=np.interp(t,x,y); 
        for _ in range(3): yy[1:-1]=.5*yy[1:-1]+.25*(yy[:-2]+yy[2:])
        bb=np.stack([np.interp(t,x,b[rt][:,j]) for j in range(3)],1); o0=len(P_); g=np.linspace(0,1,15); wd=np.sin(np.pi*np.clip(g*.86+.10,0,1))**.6
        for i in range(15):
            R_=r+.0004; z=np.sqrt(max(R_**2-t[i]**2-yy[i]**2,1e-6)); p0=np.array([t[i],yy[i]-.0003,z]); out=p0/np.linalg.norm(p0)
            for p_ in(p0,p0+wd[i]*np.array([.0010*max(0,g[i]-.45),.00045+.00035*g[i],0])+out*.0011*wd[i]): P_.append(c+p_*[sg,1,1]); B_.append(bb[i]); N_.append([0,.25,.97]); W_.append(hd_)
        for i in range(14): a=o0+2*i; f=[a,a+2,a+3,a+1]; F_+=[f,f[::-1]]
    U_=[[(125/2048,1-14/2048)]*4 for _ in F_]
    return np.array(P_),F_,U_,np.array(W_),np.array(B_),np.array(N_),lid
for k in 'ABCD':
    h=pickle.load(open(f'head{k}.pkl','rb')); lp_,lf_,lu_,lw_,lb_,ln_,lid_=lids(h); o0=len(h['P']); h['F']=h['F']+[tuple(i+o0 for i in f) for f in lf_]; h['uv']=list(h['uv'])+lu_; h['P']=np.r_[h['P'],lp_]; h['N']=np.r_[h['N'],ln_]; h['W']=np.r_[h['W'],lw_]; h['blink']=np.r_[h['blink'],lb_]; hdr['head'+k+'.lid']=dict(lid_); print(k,lid_)
    bpy.data.objects.remove(hd)
    o=mesh('head',h['P'],h['F'],h['uv']); hd=o; ao=bake(o,.09); g=pack(o,ao,None,normals=h['N']); n='head'+k
    put(n+'.p',(g['p']+sh).astype(np.float32)); put(n+'.n',np.round(np.c_[g['n'],np.zeros(len(g['n']))]*127).astype(np.int8)); put(n+'.u',g['u'].astype(np.float32)); put(n+'.i',g['i']); put(n+'.a',np.round(np.clip(g['ao'],0,1)*255).astype(np.uint8)); put(n+'.b',h['blink'][g['vi']].astype(np.float32)); i,w=rig.top4(h['W'][g['vi']]); w=np.round(w*255).astype(int); w[:,0]+=255-w.sum(1); put(n+'.j',i.astype(np.uint8)); put(n+'.w',w.astype(np.uint8)); hdr[n+'.eyes']=[[(c+sh).tolist(),float(r)] for c,r in h['eyes']]; hairmesh(h,k); print(n,len(g['p']),len(g['i'])//3)
reset(); R=pickle.load(open('rifle.pkl','rb')); hdr['rifle.sl']=int(sum(len(f)-2 for p in R if p['mat']!='web' for f in p['F'])*3); o,mt,_,nn=build([dict(p,uv=[list(map(tuple,(u if len(u)==len(f) else u)) ) for u,f in zip(p['uv'],p['F'])]) for p in R]); o.data.set_sharp_from_angle(angle=.6); ao=bake(o,.03); emit('rifle',pack(o,ao,None),mt,None,np.zeros(3))
hdr['bones']=[[b,rig.BONES.index(rig.PAR[b]) if rig.PAR[b] else -1,(H[i]+sh).tolist()] for i,b in enumerate(rig.BONES)]
# ---- borrowed movement: idle and walk, turned to fit this skeleton
b=open('Soldier.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); B=b[20+n+8:]
def acc(i):
    a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; k={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; dt={5126:np.float32,5123:np.uint16,5121:np.uint8,5125:np.uint32}[a['componentType']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(B,dt,a['count']*k,o).reshape(-1,k)
def qm(q): x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def mq(m):
    from mathutils import Matrix; q=Matrix(m.tolist()).to_quaternion(); return np.array([q.x,q.y,q.z,q.w])
ND=J['nodes']; par={c:i for i,x in enumerate(ND) for c in x.get('children',[])}; nm={x.get('name','').replace('mixamorig:',''):i for i,x in enumerate(ND)}
def world(anim,t):
    loc={}
    for i,x in enumerate(ND): loc[i]=[np.array(x.get('translation',[0,0,0]),float),np.array(x.get('rotation',[0,0,0,1]),float),np.array(x.get('scale',[1,1,1]),float)]
    A=[a for a in J['animations'] if a['name']==anim][0]
    for c in A['channels']:
        s=A['samplers'][c['sampler']]; T,V=acc(s['input'])[:,0],acc(s['output']); i=min(np.searchsorted(T,t+1e-6)-1,len(T)-2) if len(T)>1 else 0; i=max(i,0); f=np.clip((t-T[i])/(T[i+1]-T[i]),0,1) if len(T)>1 else 0; v0,v1=V[i].astype(float),V[min(i+1,len(V)-1)].astype(float)
        if c['target']['path']=='rotation' and v0@v1<0: v1=-v1
        v=v0+(v1-v0)*f; 
        if c['target']['path']=='rotation': v/=np.linalg.norm(v)
        loc[c['target']['node']][{'translation':0,'rotation':1,'scale':2}[c['target']['path']]]=v
    M={}
    def m(i):
        if i in M: return M[i]
        l=np.eye(4); l[:3,:3]=qm(loc[i][1])*loc[i][2]; l[:3,3]=loc[i][0]; M[i]=(m(par[i])@l) if i in par else l; return M[i]
    for i in range(len(ND)): m(i)
    return M
def rot(m): r=m[:3,:3]; return r/np.linalg.norm(r,axis=0)
T0=world('TPose',0); dur={a['name']:float(acc(a['samplers'][0]['input']).max()) for a in J['animations']}
CH={'Hips':'Spine','Spine':'Spine1','Spine1':'Spine2','Spine2':'Neck','Neck':'Head'}
for s in('Left','Right'):
    CH.update({s+'Shoulder':s+'Arm',s+'Arm':s+'ForeArm',s+'ForeArm':s+'Hand',s+'Hand':s+'HandMiddle1',s+'UpLeg':s+'Leg',s+'Leg':s+'Foot',s+'Foot':s+'Toe'})
    for f in rig.FN.values(): CH[f'{s}Hand{f}1']=f'{s}Hand{f}2'; CH[f'{s}Hand{f}2']=f'{s}Hand{f}3'
sn=lambda b:nm.get({'LeftToe':'LeftToeBase','RightToe':'RightToeBase'}.get(b,b))
def align(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
face=rot(T0[nm['Hips']]); 
# which way does the source look? toes tell
d=T0[nm['LeftToeBase']][:3,3]-T0[nm['LeftFoot']][:3,3]; yaw=math.atan2(d[0],d[2]); Yf=np.array([[math.cos(-yaw),0,math.sin(-yaw)],[0,1,0],[-math.sin(-yaw),0,math.cos(-yaw)]]); Yf=np.eye(3) if abs(yaw)<1 else np.diag([-1.,1,-1]); print('source yaw',yaw)
A0={}
for i,bn in enumerate(rig.BONES):
    if bn in CH and not bn.endswith(('Foot','Hand','Hips','Spine','Spine1','Spine2','Neck')):
        a=H[rig.BI[CH[bn]]]-H[i]; b_=Yf@(T0[sn(CH[bn])][:3,3]-T0[sn(bn)][:3,3]); A0[bn]=align(a,b_)
    elif bn.endswith('Hand'): 
        a=H[rig.BI[CH[bn]]]-H[i]; b_=Yf@(T0[sn(CH[bn])][:3,3]-T0[sn(bn)][:3,3]); A0[bn]=align(a,b_)
sc=(H[rig.BI['Hips']][1]-FOOT)/T0[nm['Hips']][1,3]; print('scale',sc)
an={}
for nme in('Idle','Walk'):
    nf=int(round(dur[nme]*30))+1; Q=np.zeros((nf,len(rig.BONES),4),np.float32); Pp=np.zeros((nf,3),np.float32)
    for k in range(nf):
        M=world(nme,min(k/30,dur[nme])); G_={}
        for i,bn in enumerate(rig.BONES):
            s_=sn(bn)
            if s_ is not None: 
                Dl=Yf@rot(M[s_])@rot(T0[s_]).T@Yf.T; G_[bn]=Dl@A0.get(bn,np.eye(3))
            else: G_[bn]=G_[rig.PAR[bn]]
            pr=rig.PAR[bn]; Q[k,i]=mq(G_[bn] if pr is None else G_[pr].T@G_[bn])
            if k and Q[k,i]@Q[k-1,i]<0: Q[k,i]*=-1
        Pp[k]=Yf@(M[nm['Hips']][:3,3]-T0[nm['Hips']][:3,3])*sc
    put('anim.'+nme+'.q',Q); put('anim.'+nme+'.p',Pp); print(nme,nf,Pp.min(0),Pp.max(0))
h=json.dumps(hdr,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open('men.bin','wb').write(struct.pack('<I',len(h))+h+bytes(buf)); print('size',len(buf)/1e6)
