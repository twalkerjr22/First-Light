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
    P_,F_,U_,W_,B_,N_=[],[],[],[],[],[]; X_={q_:[] for q_ in h['EX']}; lid=[]; hd_=np.zeros(len(rig.BONES)); hd_[rig.BI['Head']]=1
    for n_,s_,Q,F,b,c,ex in h['LS']:
        r=h['eyes'][0][1]; sg=1 if s_=='l' else -1; q=(Q-c)*[sg,1,1]; ec={}
        for f in F:
            for a in range(4): e=tuple(sorted((f[a],f[(a+1)%4]))); ec[e]=ec.get(e,0)+1
        rim=np.unique([i for e,c_ in ec.items() if c_==1 for i in e]); d=np.linalg.norm(q,axis=1); rt=np.array([i for i in rim if d[i]<.0174 and all(d[i]<=d[j]+.0006 for j in rim if abs(q[j,0]-q[i,0])<.0014)]); rt=rt[np.argsort(q[rt,0])]
        x,y=q[rt,0],q[rt,1]; k=np.abs(x)<.0125; cf=np.polyfit(x[k]/r,y[k]/r,2)[::-1]; lid.append((n_+s_,cf.round(4).tolist()))
        if n_=='1': continue
        t=np.linspace(max(x.min(),-.0098),min(x.max(),.0140),15); yy=np.interp(t,x,y); 
        for _ in range(3): yy[1:-1]=.5*yy[1:-1]+.25*(yy[:-2]+yy[2:])
        bb=np.stack([np.interp(t,x,b[rt][:,j]) for j in range(3)],1); xb={q_:np.stack([np.interp(t,x,e_[rt][:,j]) for j in range(3)],1) for q_,e_ in ex.items()}; o0=len(P_); g=np.linspace(0,1,15); wd=np.sin(np.pi*np.clip(g*.86+.10,0,1))**.6
        for i in range(15):
            R_=r+.0004; z=np.sqrt(max(R_**2-t[i]**2-yy[i]**2,1e-6)); p0=np.array([t[i],yy[i]-.0003,z]); out=p0/np.linalg.norm(p0)
            for p_ in(p0,p0+wd[i]*np.array([.0010*max(0,g[i]-.45),.00045+.00035*g[i],0])+out*.0011*wd[i]): P_.append(c+p_*[sg,1,1]); B_.append(bb[i]); N_.append([0,.25,.97]); W_.append(hd_); [X_[q_].append(xb[q_][i]) for q_ in X_]
        for i in range(14): a=o0+2*i; f=[a,a+2,a+3,a+1]; F_+=[f,f[::-1]]
    U_=[[(125/2048,1-14/2048)]*4 for _ in F_]
    return np.array(P_),F_,U_,np.array(W_),np.array(B_),np.array(N_),lid,{q_:np.array(e_) for q_,e_ in X_.items()}
EXN=['smile','laugh','part','ooh','press','up','down','pain']; EXS=.020   # what a face can do: only the points that move, 16 bits each, and how their normals turn
def faces(n,h,lx,o0,vi):
    D=[np.r_[h['EX'][q][0],lx[q]] for q in EXN]; M=[np.r_[h['EX'][q][1],np.zeros((len(lx[q]),3))] for q in EXN]; mv=np.max([np.abs(d).max(1) for d in D],axis=0)>4e-5; at=np.nonzero(mv[vi])[0]; v=vi[at]
    put(n+'.xi',at.astype(np.uint16)); put(n+'.xp',np.round(np.clip(np.stack([d[v] for d in D])/EXS,-1,1)*32767).astype(np.int16)); put(n+'.xn',np.round(np.clip(np.stack([m[v] for m in M])/2,-1,1)*127).astype(np.int8))
    mc=h['tee']['mc']; inn=np.zeros(len(h['P']),bool); bad=[f for f,ok in zip(h['F'],h['okf']) if not ok]; out=set(i for f,ok in zip(h['F'],h['okf']) if ok for i in f)
    for f in bad:
        for i in f:
            p=h['P'][i]
            if i not in out and abs(p[0])<.05 and mc[1]-.05<p[1]<mc[1]+.035 and p[2]>.0: inn[i]=1
    put(n+'.in',(inn[vi]*255).astype(np.uint8)); print(n,'moves',len(at),'inside',int(inn.sum()))
def teeth(h):   # upper teeth on the skull, lower teeth and tongue on the jaw. Widths of real teeth, set on the curve of his own mouth
    P,Nn,C,I,J=[],[],[],[],[]; mc=h['tee']['mc']; iv=np.array([.64,.58,.46]); gum=np.array([.36,.105,.085]); hdB,jwB=rig.BI['Head'],rig.BI['Jaw']
    def patch(Pg,cg,b):   # a grid of points (r,c,3)
        r_,c_=Pg.shape[:2]; o=len(P); du=np.gradient(Pg,axis=1); dv=np.gradient(Pg,axis=0); n=np.cross(du,dv); n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-9); sg=1 if n[r_//2,c_//2,2]>0 or abs(n[r_//2,c_//2,2])<.2 and n[r_//2,c_//2,0]*Pg[r_//2,c_//2,0]>0 else -1; n*=sg
        for i in range(r_):
            for j in range(c_): P.append(Pg[i,j]); Nn.append(n[i,j]); C.append(cg[i,j]); J.append(b)
        for i in range(r_-1):
            for j in range(c_-1): a=o+i*c_+j; q=[a,a+1,a+1+c_,a,a+1+c_,a+c_]; I.extend(q if sg>0 else q[::-1])
    for up in(1,0):
        A,Bz,z0=(.0285,.0455,.1000) if up else (.0262,.0432,.0998); wd=[.0086,.0068,.0077,.0070,.0068,.0098] if up else [.0056,.0060,.0068,.0070,.0070,.0104]; ht=[.0100,.0088,.0098,.0082,.0076,.0070] if up else [.0086,.0088,.0098,.0084,.0078,.0072]
        t=np.linspace(0,1.45,600); xx,zz=A*np.sin(t),z0+Bz*np.cos(t); arc=np.r_[0,np.cumsum(np.hypot(np.diff(xx),np.diff(zz)))]; y0=mc[1]-.0036 if up else mc[1]-.0022; b=hdB if up else jwB; at_=lambda s:np.array([np.interp(s,arc,xx),np.interp(s,arc,zz)])
        for sd in(1,-1):
            s=0
            for i,(w,h_) in enumerate(zip(wd,ht)):
                gx=np.linspace(-1,1,6); gy=np.linspace(0,1,6); Pg=np.zeros((6,6,3)); cg=np.zeros((6,6,3)); drop=[0,.0007,-.0001,.0006,.0010,.0014][i]
                for a,v in enumerate(gy):
                    for c,u in enumerate(gx):
                        nar=1-.10*v; m=at_(s+w/2+u*w*(.499-.012*(1-v))); m2=at_(s+w/2+u*w*(.499-.012*(1-v))+.0004); tn=m2-m; nr=np.array([-tn[1],tn[0]]); nr/=max(np.linalg.norm(nr),1e-9); nr=-nr if nr[1]<0 and nr[0]<0 else nr; nr=nr if nr@(m-np.array([0,z0]))>0 else -nr
                        bul=-.0008*abs(u)**3-.0008*(1-v)**4-.0006*v**2+.0004; e=.0008*abs(u)**4 if v<.01 else 0; q=m+nr*bul; y=y0+drop+e+v*h_ if up else y0-drop-e-v*h_; Pg[a,c]=[sd*q[0],y,q[1]]; sh_=(1-.24*abs(u)**6)*(1-.18*smo(.62,1,v))*(1-.09*i); cg[a,c]=(iv*(1-.10*v)*(1+.06*(i<2))+(gum-iv)*smo(.80,.97,v)*.8)*sh_
                patch(Pg,cg,b); s+=w
        tt=np.linspace(-1.38,1.38,25); Pg=np.zeros((4,25,3)); cg=np.zeros((4,25,3))
        for a,v in enumerate((0,.35,.7,1)):
            for c,u in enumerate(tt): k_=1-.0010/A+.05*v; yy=(y0+.0068+v*.0095) if up else (y0-.0068-v*.0095); Pg[a,c]=[(A-.0002)*np.sin(u)*(1+.02*v),yy,z0+(Bz-.0002)*np.cos(u)*(1+.01*v)]; cg[a,c]=gum*(1-.45*v)*(1-.5*abs(u)/1.4)
        patch(Pg,cg,b)
    T_=h['tee']['tongue']; o=len(P); nn=np.zeros_like(T_); tf=h['tee']['tf']
    for f in tf: f=list(f); a,b_,c,d=T_[f]; nn[f]+=np.cross(c-a,d-b_)
    nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9); T2=T_.copy(); T2[:,1]-=.0045; T2[:,2]-=.006
    for p,n in zip(T2,nn): P.append(p); Nn.append(n); C.append(np.array([.36,.13,.075])*(.45+.55*smo(.085,.13,p[2]))); J.append(jwB)
    for f in tf: I.extend([o+f[0],o+f[1],o+f[2],o+f[0],o+f[2],o+f[3]])
    n_='teeth'; P=np.array(P); j=np.zeros((len(P),4),np.uint8); j[:,0]=J; w=np.zeros((len(P),4),np.uint8); w[:,0]=255
    put(n_+'.p',(P+sh).astype(np.float32)); put(n_+'.n',np.round(np.c_[np.array(Nn),np.zeros(len(P))]*127).astype(np.int8)); put(n_+'.i',np.array(I,np.uint32)); put(n_+'.c',np.c_[srgbpack(np.array(C)),np.full(len(P),255,np.uint8)]); put(n_+'.j',j); put(n_+'.w',w); print('teeth',len(P),len(I)//3)
smo=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
teeth(pickle.load(open('headC.pkl','rb')))
for k in 'ABCD':
    h=pickle.load(open(f'head{k}.pkl','rb')); lp_,lf_,lu_,lw_,lb_,ln_,lid_,lx_=lids(h); o0=len(h['P']); h['F']=h['F']+[tuple(i+o0 for i in f) for f in lf_]; h['uv']=list(h['uv'])+lu_; h['P']=np.r_[h['P'],lp_]; h['N']=np.r_[h['N'],ln_]; h['W']=np.r_[h['W'],lw_]; h['blink']=np.r_[h['blink'],lb_]; hdr['head'+k+'.lid']=dict(lid_); print(k,lid_)
    bpy.data.objects.remove(hd)
    o=mesh('head',h['P'],h['F'],h['uv']); hd=o; ao=bake(o,.09); g=pack(o,ao,None,normals=h['N']); n='head'+k
    put(n+'.p',(g['p']+sh).astype(np.float32)); put(n+'.n',np.round(np.c_[g['n'],np.zeros(len(g['n']))]*127).astype(np.int8)); put(n+'.u',g['u'].astype(np.float32)); put(n+'.i',g['i']); put(n+'.a',np.round(np.clip(g['ao'],0,1)*255).astype(np.uint8)); put(n+'.b',h['blink'][g['vi']].astype(np.float32)); faces(n,h,lx_,o0,g['vi']); i,w=rig.top4(h['W'][g['vi']]); w=np.round(w*255).astype(int); w[:,0]+=255-w.sum(1); put(n+'.j',i.astype(np.uint8)); put(n+'.w',w.astype(np.uint8)); hdr[n+'.eyes']=[[(c+sh).tolist(),float(r)] for c,r in h['eyes']]; hairmesh(h,k); print(n,len(g['p']),len(g['i'])//3)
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
