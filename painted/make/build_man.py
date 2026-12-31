from common import *; from mh import *; import rig,pickle
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
import scipy.sparse as sp
V,T,F,FT,G=load(); W=np.load('bodyA.npy'); MW=rig.weights(len(W)); H,TL=rig.joints(W)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
OUT={}   # name -> dict(P,F,uv(loop),mat,W)
tid=np.unique([i for f,q in zip(F,G) if q=='helper-tights' for i in f])
def skin(P,ids=tid,k=6,side=True):
    M=np.zeros((len(P),MW.shape[1])); 
    for sgn in(1,-1):
        m=(P[:,0]>=0) if sgn>0 else (P[:,0]<0)
        c=ids[W[ids][:,0]*sgn>-.02]; t=cKDTree(W[c]); d,i=t.query(P[m],k=k); w=1/(d+.004)**2; w/=w.sum(1,keepdims=True); M[m]=np.einsum('ij,ijk->ik',w,MW[c][i])
    return M
def adj(F,n):
    E=np.array([(f[i],f[(i+1)%len(f)]) for f in F for i in range(len(f))]); A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr(); A.data[:]=1; return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def normals(P,F):
    N=np.zeros_like(P)
    for f in F:
        a,b,c=P[f[0]],P[f[1]],P[f[2]]; n=np.cross(b-a,c-a)
        if len(f)>3: n=n+np.cross(c-a,P[f[3]]-a)
        for i in f: N[i]+=n
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def add(name,P,F,uv,mat,M): OUT[name]=dict(P=np.asarray(P,float),F=[tuple(f) for f in F],uv=uv,mat=mat,W=M)
def fbm(p,f,seed=0):
    from mathutils import noise
    return np.array([noise.noise(Vector(q*f)+Vector((seed*7.3,seed*3.1,seed))) for q in p])
# ---- suit with sculpted creases
S=pickle.load(open('suit.pkl','rb')); P=S['P'].copy(); SF=S['F']; N=normals(P,SF); A=adj(SF,len(P))
MS=skin(P)
for _ in range(6): MS=.5*MS+.5*(A@MS)
def limb(a,b,pts):
    d=b-a; L=np.linalg.norm(d); d/=L; t=(pts-a)@d; r=pts-a-np.outer(t,d); return t/L,d,r
h=np.zeros(len(P))
def creases(mask,axis,freq,amp,seed,tilt=.35):
    # rings of folds round a limb, broken up and slanted
    ref=np.cross(axis,[0.3,0.2,1.0]); ref/=np.linalg.norm(ref)
    s=P@axis+tilt*(P@ref)*np.sin(P@ref*18+seed)
    n=fbm(P,9,seed); n2=fbm(P,22,seed+4); ph=s*freq+n*2.6+n2*.35
    v=1-np.abs(np.sin(ph)); v=v**2.2; return mask*amp*(v-.32)*(.55+.45*np.tanh(3*fbm(P,6,seed+9)+.4))
for sd,sn in(('Left',1),('Right',-1)):
    side=(P[:,0]*sn>0)
    a,e,w=H[rig.BI[sd+'Arm']],H[rig.BI[sd+'ForeArm']],H[rig.BI[sd+'Hand']]
    arm=np.clip(MS[:,[rig.BI[sd+x] for x in('Arm','ForeArm','Twist','Hand')]].sum(1),0,1)
    t,d,_=limb(a,w,P); te=np.linalg.norm(e-a)/np.linalg.norm(w-a)
    h+=creases(arm*np.exp(-((t-te)/.16)**2),d,62,.0075,1+sn)+creases(arm*sm(.75,.95,t),d,95,.006,3+sn)+creases(arm*sm(.02,.12,t)*sm(.42,.2,t),d,48,.0055,5+sn,.8)
    k,f0,u=H[rig.BI[sd+'Leg']],H[rig.BI[sd+'Foot']],H[rig.BI[sd+'UpLeg']]
    leg=np.clip(MS[:,[rig.BI[sd+x] for x in('UpLeg','Leg','Foot')]].sum(1),0,1)*side
    t,d,_=limb(u,f0,P); tk=np.linalg.norm(k-u)/np.linalg.norm(f0-u)
    h+=creases(leg*np.exp(-((t-tk)/.10)**2),d,58,.009,7+sn)+creases(leg*sm(.74,.97,t),d,75,.012,9+sn,.2)+creases(leg*sm(.0,.08,t)*sm(.36,.14,t),d,40,.011,11+sn,.9)
y=P[:,1]; tor=1-np.clip(MS[:,[i for i,b in enumerate(rig.BONES) if any(q in b for q in('Arm','Hand','Twist','Leg','Foot'))]].sum(1),0,1)
h+=creases(tor*np.exp(-((y-.245)/.05)**2),np.array([0,1.,0]),62,.0085,13,.3)+creases(tor*sm(.3,.4,y)*sm(.58,.48,y),np.array([.5,.86,0]),30,.0065,15,.6)
P=P+N*h[:,None]
P=P+.35*(A@P-P)
NH=normals(P,SF); hiP,hiN=P.copy(),NH.copy()
# open collar: cut a V at the throat; drop the ragged ends (cuffs, turn-ups and collar cover them)
c=np.array([P[list(f)].mean(0) for f in SF]); keep=~((c[:,2]>.02)&(np.abs(c[:,0])<.062*np.clip((c[:,1]-.545)/.09,0,1.2)))
SF2=[f for f,k in zip(SF,keep) if k]; uvl=S['uv'].reshape(-1,4,2)[keep]
ec={}
for f in SF2:
    for i in range(4): e=tuple(sorted((f[i],f[(i+1)%4]))); ec[e]=ec.get(e,0)+1
bd_={v for e,c_ in ec.items() if c_==1 for v in e}
for v in bd_:
    p=P[v]
    if p[2]>.02 and .53<p[1]<.66 and abs(p[0])<.10: P[v,0]=np.sign(p[0])*max(.004,.058*np.clip((p[1]-.545)/.09,0,1.2)); 
tF=[f for f,q in zip(F,G) if q=='helper-tights']; bt=BVHTree.FromPolygons([tuple(p) for p in W],[tuple(f) for f in tF])
nn=56; nz=H[rig.BI['Neck']][2]+.018; rings=[]; base=[]
for i in range(nn):
    q=i/(nn-1); th=math.radians(20)+q*math.radians(320); fr=(1+math.cos(th))/2; d=np.array([math.sin(th),0,math.cos(th)])
    yy=.660-.075*fr**2.2; r=bt.ray_cast(Vector((0,yy,nz)),Vector(d)); rr=np.linalg.norm(np.array(r[0])-np.array([0,yy,nz])) if r[0] else .07
    base.append([rr,yy,fr])
base=np.array(base); base[:,0]=np.minimum(base[:,0],.088)
for _ in range(6): base[1:-1,0]=.5*base[1:-1,0]+.25*(base[:-2,0]+base[2:,0])

for v in bd_:      # sleeve ends tuck inside the cuffs
    p=P[v]
    if abs(p[0])>.42 and p[1]<.45:
        sd='Left' if p[0]>0 else 'Right'; e_,w_=H[rig.BI[sd+'ForeArm']],H[rig.BI[sd+'Hand']]; d_=(w_-e_)/np.linalg.norm(w_-e_); c_=w_-d_*.030; r_=p-c_; r_-=d_*(r_@d_); P[v]=c_+r_/np.linalg.norm(r_)*.034
An=adj(SF2,len(P)); near=(np.abs(P[:,0])>.40)&(P[:,1]<.45)&~np.isin(np.arange(len(P)),list(bd_)); pw=P[:,0].copy(); near&=np.array([min(np.linalg.norm(q_-H[rig.BI['LeftHand']]),np.linalg.norm(q_-H[rig.BI['RightHand']]))<.085 for q_ in P])
for _ in range(8): P[near]=(.4*P+.6*(An@P))[near]
thq=np.linspace(math.radians(20),math.radians(340),nn)
for v in bd_:
    p=P[v]; th=math.atan2(p[0],p[2]-nz)%(2*math.pi)
    if p[1]>.6 and math.radians(20)<th<math.radians(340): r_=np.interp(th,thq,base[:,0])+.004; P[v]=[math.sin(th)*r_,np.interp(th,thq,base[:,1])-.004,nz+math.cos(th)*r_]
fx=np.zeros(len(P),bool); fx[list(bd_)]=True; near=(np.hypot(P[:,0],P[:,2]-nz)<.135)&(P[:,1]>.56)&~fx
for _ in range(14): P[near]=(.35*P+.65*(An@P))[near]
o=mesh('suit',P,SF2,uvl.tolist())
bpy.context.view_layer.objects.active=o; o.select_set(True); dm=o.modifiers.new('d','DECIMATE'); dm.ratio=.36; dm.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d')
P3,F3=verts(o); u=np.empty(len(o.data.loops)*2); o.data.uv_layers[0].data.foreach_get('uv',u); u=u.reshape(-1,3,2)
tr=cKDTree(hiP); _,ii=tr.query(P3,k=3); n3=hiN[ii].mean(1); n3/=np.linalg.norm(n3,axis=1,keepdims=True)
_,iw=tr.query(P3); add('suit',P3,F3,u*3.2,'cloth',MS[iw]); OUT['suit']['N']=n3
print('suit tris',len(F3))
bv=BVHTree.FromPolygons([tuple(p) for p in hiP],[tuple(f) for f in SF])
def ray(o_,d):
    r=bv.ray_cast(Vector(o_),Vector(d)); return (np.array(r[0]),np.array(r[1])) if r[0] else (None,None)
def tube(rings,closed=True,flip=False):
    n=len(rings[0]); P=np.concatenate(rings); F=[]; uv=[]; m=n if closed else n-1
    for r in range(len(rings)-1):
        for i in range(m):
            j=(i+1)%n; q=[r*n+i,r*n+j,(r+1)*n+j,(r+1)*n+i]; w=[(i/n,r/8),((i+1)/n,r/8),((i+1)/n,(r+1)/8),(i/n,(r+1)/8)]
            if flip: q=q[::-1]; w=w[::-1]
            F.append(tuple(q)); uv.append(w)
    return P,F,uv
# ---- cuffs and trouser ends: a soft band round each opening
def band(center,axis,r0,name,ref,h0,h1,bone,n=28,wav=.05,uvs=1.6):
    axis=axis/np.linalg.norm(axis); a=np.cross(axis,ref); a/=np.linalg.norm(a); b=np.cross(axis,a); rings=[]
    for (t,k) in((h0,.99),(h0+.15*(h1-h0),1.035),(.5*(h0+h1),1.045),(h1-.12*(h1-h0),1.05),(h1,1.02),(h1-.004,.93),(h1-.03,.88)):
        rings.append(np.array([center+axis*t+(a*math.cos(q)*r0[0]+b*math.sin(q)*r0[1])*(k+wav*.5*math.sin(3*q+t*90)+wav*.4*math.sin(5*q+1)) for q in np.linspace(0,2*math.pi,n,endpoint=False)]))
    P,F,uv=tube(rings); M=np.zeros((len(P),len(rig.BONES)))
    for b_,w_ in bone: M[:,rig.BI[b_]]=w_
    add(name,P,F,[[(x*uvs,y*uvs) for x,y in q] for q in uv],'cloth',M)
for sd,sn in(('Left',1),('Right',-1)):
    e,w=H[rig.BI[sd+'ForeArm']],H[rig.BI[sd+'Hand']]; d=(w-e)/np.linalg.norm(w-e)
    band(w-d*.012,d,(.043,.036),sd+'cuff',np.array([0,0,1.]),-.052,.006,[(sd+'Twist',.8),(sd+'Hand',.2)])
    f0=H[rig.BI[sd+'Foot']]; sel=(P[:,0]*sn>0)&(P[:,1]<-.695); cc=P[sel].mean(0); ex=P[sel]-cc
    band(np.array([cc[0],-.735,cc[2]]),np.array([0,-1.,0]),(np.abs(ex[:,0]).max()*.84,np.abs(ex[:,2]).max()*.84),sd+'hem',np.array([0,0,1.]),-.055,.036,[(sd+'Leg',.85),(sd+'Foot',.15)],n=36,wav=.09)
# ---- undershirt
fs=[(f,t) for f,t,q in zip(F,FT,G) if q=='helper-tights' and .5<W[f].mean(0)[1]<.668 and abs(W[f].mean(0)[0])<.13]
ids=np.unique([i for f,_ in fs for i in f]); mp={i:k for k,i in enumerate(ids)}; tn=normals(W,[f for f,q in zip(F,G) if q=='helper-tights'])[ids]
Pu=W[ids]+tn*.0035; lim=.622+.03*sm(.03,-.06,Pu[:,2]); ov=Pu[:,1]>lim; Pu[ov]+=tn[ov]*.002; Pu[:,1]=np.minimum(Pu[:,1],lim+.0*Pu[:,1]); add('tee',Pu,[[mp[i] for i in f] for f,_ in fs],[[(T[i][0]*4,T[i][1]*4) for i in t] for _,t in fs],'tee',MW[ids])
# ---- collar: a fall collar following the neckline, points in front
rings=[]
for (up,out,fall) in((-.02,.004,0),(.004,.006,0),(.020,.009,0),(.026,.0125,0),(.024,.017,0),(.010,.024,1),(-.010,.032,1),(-.030,.040,1),(-.0315,.0385,1),(-.02,.033,1)):
    ring=[]
    for i in range(nn):
        rr,yy,fr=base[i]; q=i/(nn-1); th=math.radians(20)+q*math.radians(320); d=np.array([math.sin(th),0,math.cos(th)]); s_=min(i,nn-1-i)/(nn-1); pt=max(0,1-s_/.13)**1.3 if out>.03 else 0
        p=np.array([0,yy+up-pt*.028,nz])+d*(rr+out)+np.array([np.sign(d[0])*.004*pt,0,.012*pt])
        if fall:
            h_=bv.ray_cast(Vector((p[0],p[1]+.12,p[2])),Vector((0,-1,0)))
            if h_[0] and h_[0][1]+.005>p[1] and h_[0][1]<p[1]+.05: p[1]=h_[0][1]+.005
            if p[2]>.05:
                h_=bv.ray_cast(Vector((p[0],p[1],.4)),Vector((0,0,-1)))
                if h_[0] and h_[0][2]+.006>p[2]: p[2]=h_[0][2]+.006
        ring.append(p)
    rings.append(np.array(ring))
for r_ in rings[5:]:
    for _ in range(2): r_[1:-1]=.6*r_[1:-1]+.2*(r_[:-2]+r_[2:])
Pc,Fc,uc=tube(rings,closed=False)
Pc=Pc+normals(Pc,Fc)*(fbm(Pc,24,3)*.0014)[:,None]
M=skin(Pc,k=8); M2=np.zeros_like(M); M2[:,rig.BI['Spine2']]=.85; M2[:,rig.BI['Neck']]=.15; add('collar',Pc,Fc,[[(x*2.2,y*1.6) for x,y in q] for q in uc],'cloth2',M2*.85+M*.15)
# ---- things sewn on the front: placket, pockets with flaps, buttons
def patch(cx,cy,w,hh,thick,name,nx=8,ny=8,mt='cloth',shape=None,back=False,tilt=0,bulge=.004,uvs=2.2):
    g=[]; sg=-1 if back else 1
    for j in range(ny+1):
        for i in range(nx+1):
            u_,v_=i/nx-.5,j/ny-.5; x_=u_*w; y_=v_*hh
            if shape: y_+=shape(u_)*(1 if v_<0 else 0)*(-2*v_)
            xx=cx+x_*math.cos(tilt)-y_*math.sin(tilt); yy=cy+x_*math.sin(tilt)+y_*math.cos(tilt)
            p,n=ray((xx,yy,.5*sg),(0,0,-sg)); 
            if p is None: p=np.array([xx,yy,.1*sg]); n=np.array([0,0,sg])
            ed=min(i,nx-i,j,ny-j); g.append(p+np.array([0,0,sg])*( -.004 if ed==0 else thick+bulge*(1-(2*u_)**4)*(1-(2*v_)**4)))
    g=np.array(g).reshape(ny+1,nx+1,3)
    for _ in range(3): g[1:-1,1:-1]=.5*g[1:-1,1:-1]+.125*(g[:-2,1:-1]+g[2:,1:-1]+g[1:-1,:-2]+g[1:-1,2:])
    P=g.reshape(-1,3); F=[];uv=[]
    for j in range(ny):
        for i in range(nx):
            q=[j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i]; w_=[(a/nx*w*uvs*3,b/ny*hh*uvs*3) for a,b in((i,j),(i+1,j),(i+1,j+1),(i,j+1))]
            if back: q=q[::-1]; w_=w_[::-1]
            F.append(tuple(q)); uv.append(w_)
    add(name,P,F,uv,mt,skin(P)); return g
patch(.012,.38,.042,.36,.004,'placket',4,34,bulge=.0015)
patch(.0,.085,.036,.13,.004,'fly',4,12,bulge=.001)
for sn in(1,-1):
    patch(.088*sn,.425,.112,.125,.006,f'pk{sn}',10,10,bulge=.007)
    patch(.088*sn,.478,.118,.046,.013,f'fl{sn}',10,5,shape=lambda u:-.016*(1-abs(2*u)),bulge=.004)
    patch(.088*sn,.062,.126,.021,.0085,f'bk{sn}',20,4,back=True,bulge=.0005)   # the first work trousers were cut like the khakis: two slit pockets high on the seat, each with a welt and a button, no patches
def disc(p,n,r,t,mt,name,seg=10):
    n=n/np.linalg.norm(n); a=np.cross(n,[0,1,0]); a/=np.linalg.norm(a); b=np.cross(n,a); R=[]
    for k,z in((1,0),(1,t),(.8,t*1.25),(.72,t*.8),(.01,t*.8)): R.append(np.array([p+n*z+(a*math.cos(q)+b*math.sin(q))*r*k for q in np.linspace(0,2*math.pi,seg,endpoint=False)]))
    P,F,uv=tube(R,flip=True); add(name,P,F,uv,mt,np.repeat(skin(np.array([p])),len(P),0))
for i,yy in enumerate((.53,.455,.38,.305)): p,n=ray((.012,yy,.5),(0,0,-1)); disc(p+n*.004,n,.0088,.003,'button',f'bt{i}')
for sn in(1,-1): p,n=ray((.088*sn,.040,-.5),(0,0,1)); disc(p+n*.002,n,.0085,.003,'button',f'bq{sn}')
for sn in(1,-1): p,n=ray((.088*sn,.452,.5),(0,0,-1)); disc(p+n*.0125,n,.0085,.003,'button',f'bp{sn}')
# ---- cartridge belt: follows the waist, ten pockets, eyelets along the foot
BY=.175; nb=96; rad=[]
for i in range(nb):
    th=2*math.pi*i/nb; d=np.array([math.sin(th),0,math.cos(th)]); r=0
    for yy in(BY-.012,BY+.004):
        p,_=ray(np.array([0,yy,.03])+d*.5,-d)
        if p is not None: r=max(r,np.linalg.norm((p-np.array([0,yy,.03]))[[0,2]]))
    rad.append(r)
rad=np.array(rad)
for _ in range(5): rad=np.maximum(rad*.6+.2*(np.roll(rad,1)+np.roll(rad,-1)),0)
rad+=.0015
def bp(i,yy,o_): 
    i0=int(math.floor(i))%nb; f=i-math.floor(i); r=rad[i0]*(1-f)+rad[(i0+1)%nb]*f; th=2*math.pi*i/nb; return np.array([math.sin(th)*(r+o_),BY+yy-.012*math.cos(th)*.4,.03+math.cos(th)*(r+o_)])
rg=[np.array([bp(i,y_,o_) for i in range(nb)]) for y_,o_ in((-.0285,-.012),(-.0285,.003),(-.012,.0045),(.012,.0045),(.0285,.003),(.0295,-.03))]
Pb,Fb,ub=tube(rg); MB=np.zeros((len(Pb),len(rig.BONES))); MB[:,rig.BI['Hips']]=.45; MB[:,rig.BI['Spine']]=.55
add('belt',Pb,Fb,[[(x*8,y*1.0) for x,y in q] for q in ub],'web',MB)
def beltbox(i0,i1,y0,y1,dep,name,flap=True,mt='web'):
    n=7; prof=[(y0,.002),(y0+.004,dep*.8),(y0+.3*(y1-y0),dep),(y0+.62*(y1-y0),dep*.96),(y0+.64*(y1-y0),dep+.0032),(y1-.012,dep*.86),(y1,.004)] if flap else [(y0,.002),(y0+.006,dep*.9),(.5*(y0+y1),dep),(y1-.006,dep*.9),(y1,.002)]
    R=[]
    for (yy,o_) in prof: R.append(np.array([bp(i0+(i1-i0)*k/(n-1),yy,o_*(.82 if k in(0,n-1) else 1) if o_>.003 else o_) for k in range(n)]))
    # close the sides
    R=[np.vstack([bp(i0-.08,yy,.001)[None],r,bp(i1+.08,yy,.001)[None]]) for (yy,_),r in zip(prof,R)]
    P,F,uv=tube(R,closed=False); M=np.zeros((len(P),len(rig.BONES))); M[:,rig.BI['Hips']]=.45; M[:,rig.BI['Spine']]=.55
    add(name,P,F,[[(x*1.4,y*1.4) for x,y in q] for q in uv],mt,M)
    c_=bp((i0+i1)/2,y0+.36*(y1-y0),dep); nrm=c_-np.array([0,c_[1],.03]); 
    if flap: disc(c_+nrm*.012,nrm,.0055,.0022,'brass',name+'s',8); OUT[name+'s']['W']=np.repeat(M[:1],len(OUT[name+'s']['P']),0)
for k in range(5):
    beltbox(4.0+k*7.2,4.0+k*7.2+6.3,-.03,.046,.024,f'poL{k}'); beltbox(nb-4.0-k*7.2-6.3,nb-4.0-k*7.2,-.03,.046,.024,f'poR{k}')
beltbox(-2.2,2.2,-.02,.02,.007,'buckle',False,'brass')
# canteen on the right hip, behind
def canteen(i):
    c=bp(i,-.075,.036); out=c-np.array([0,c[1],.03]); out/=np.linalg.norm(out); tn_=np.cross([0,1,0],out); R=[]
    for yy,k,dp in((-.086,.25,.3),(-.083,.8,.75),(-.07,.98,.95),(-.02,1.02,1),(.035,1.0,1),(.062,.8,.85),(.074,.4,.6),(.078,.28,.45),(.094,.25,.42),(.097,.05,.1)):
        ring=[]
        for q in np.linspace(0,2*math.pi,20,endpoint=False):
            a,b=math.cos(q),math.sin(q); ring.append(c+np.array([0,yy,0])+tn_*(.058*k*np.sign(a)*abs(a)**.75)+out*(.034*dp*np.sign(b)*abs(b)**.8-.004*(1-a*a)))
        R.append(np.array(ring))
    P,F,uv=tube(R); M=np.zeros((len(P),len(rig.BONES))); M[:,rig.BI['Hips']]=1; add('canteen',P,F,[[(x*3,y*1.3) for x,y in q] for q in uv],'web',M)
canteen(nb*.70)
beltbox(nb*.30,nb*.30+7,-.115,-.028,.034,'aid',True)
# ---- boots
ft=[f for f,q in zip(F,G) if q=='helper-tights' and W[f].mean(0)[1]<-.60]; ids=np.unique([i for f in ft for i in f]); mp={i:k for k,i in enumerate(ids)}
bo=mesh('boot',W[ids],[[mp[i] for i in f] for f in ft]); bpy.context.view_layer.objects.active=bo; m=bo.modifiers.new('s','SUBSURF'); m.levels=1; bpy.ops.object.modifier_apply(modifier='s'); Pt,Ftt=verts(bo)
At=adj(Ftt,len(Pt)); q=Pt.copy()
for _ in range(10): q=.4*q+.6*(At@q)
nt=normals(q,Ftt); yb=q[:,1].min(); foot=sm(-.72,-.78,q[:,1])
PB=q+nt*(.0085+.002*foot)[:,None]; tz=sm(.09,.17,q[:,2]); PB[:,1]+=.006*tz*sm(-.80,-.77,q[:,1])      # a fuller toe cap
fl=PB[:,1].min(); lowm=PB[:,1]<-.803; PB[lowm,1]=-.803
MBt=skin(Pt,k=4)
for _ in range(3): MBt=.5*MBt+.5*(At@MBt)
yy=PB[:,1]; crk=sm(.02,.05,PB[:,2])*sm(.11,.08,PB[:,2])*sm(-.80,-.77,yy); PB+=nt*(crk*(.0028*np.sin(PB[:,2]*330+3*np.sin(PB[:,0]*60))))[:,None]
add('boots',PB,Ftt,[[(PB[i][2]*6,PB[i][1]*6) for i in f] for f in Ftt],'leather',MBt)
for sd,sn in(('Left',1),('Right',-1)):       # sole and heel: the outline of the foot, dropped
    s=PB[(PB[:,0]*sn>0)&(PB[:,1]<-.775)][:,[0,2]]; from scipy.spatial import ConvexHull; hl=s[ConvexHull(s).vertices]; c=hl.mean(0)
    ang=np.arctan2(hl[:,1]-c[1],hl[:,0]-c[0]); oo=np.argsort(ang); rs=np.interp(np.linspace(-math.pi,math.pi,40,endpoint=False),ang[oo],np.linalg.norm(hl-c,axis=1)[oo],period=2*math.pi); th=np.linspace(-math.pi,math.pi,40,endpoint=False)
    R=[]
    for yy_,k in((-.797,.96),(-.7975,1.025),(-.806,1.03),(-.811,1.025),(-.8115,.2)): R.append(np.array([[c[0]+math.cos(t)*r*k,yy_+ (.006*sm(.13,.19,c[1]+math.sin(t)*r) ),c[1]+math.sin(t)*r*k] for t,r in zip(th,rs)]))
    P_,F_,uv=tube(R); M=skin(P_,k=4); add(sd+'sole',P_,F_,uv,'rubber',M)
    hs=PB[(PB[:,0]*sn>0)&(PB[:,1]<-.775)&(PB[:,2]<-.012)][:,[0,2]]; mn,mx=hs.min(0),hs.max(0); hc_=(mn+mx)/2; hr=(mx-mn)/2; R=[]
    for yy_,k in((-.808,1.02),(-.8265,1.0),(-.827,.1)): R.append(np.array([[hc_[0]+np.sign(math.cos(t))*abs(math.cos(t))**.8*hr[0]*k,yy_,hc_[1]+np.sign(math.sin(t))*abs(math.sin(t))**(.45 if math.sin(t)>0 else .9)*hr[1]*k] for t in th]))
    P_,F_,uv=tube(R); M=np.zeros((len(P_),len(rig.BONES))); M[:,rig.BI[sd+'Foot']]=1; add(sd+'heel',P_,F_,uv,'rubber',M)
    # laces
    fr=[]
    for k in range(7):
        y_=-.655-.0165*k; 
        for dx in(-1,1):
            pass
# ---- helmet (M1 shell and liner)
hb=[i for f,q in zip(F,G) if q=='body' for i in f if W[i][1]>.80]; top=W[hb][:,1].max(); hc=np.array([0,0,(W[hb][:,2].max()+W[hb][:,2].min())/2-.012])
def helm(scale,name,mt,rim=True,inner=False):
    R=[]; n=48; y_r=top-.089
    prof=[(-.0,1.0)]+[(math.sin(a),math.cos(a)) for a in np.linspace(.12,math.pi/2,14)]
    for k,(s_,c_) in enumerate(prof):
        ring=[]
        for i in range(n):
            t=2*math.pi*i/n; sx,cz=math.sin(t),math.cos(t)
            ce=abs(c_)**.86 if c_>0 else 0; rx=.1125*ce; rz=(.136 if cz<0 else .134)*ce
            flare=.0065*max(0,1-k/2.2); visor=.0105*max(0,cz)**3*max(0,1-k/2); 
            yy=s_**1.02*.136
            low=0
            if k<3: low=(-.012*sm(.3,1,-cz)-.007*sm(.55,1,abs(sx)) +.004*sm(.5,1,cz))*(1-k/3)      # the edge dips at the sides and back, lifts over the brow
            ring.append(np.array([sx*(rx+flare)*scale,y_r+(yy*scale)+low,hc[2]+cz*(rz+flare+visor)*scale]))
        R.append(np.array(ring))
    if rim:
        r0=R[0]; cen=np.array([0,0,hc[2]]); ins=[]
        for off_,dy in((.0022,-.0024),(-.0015,-.0034)):
            ins.append(np.array([p+np.array([p[0],0,p[2]-hc[2]])/max(np.linalg.norm([p[0],p[2]-hc[2]]),1e-6)*off_+np.array([0,dy,0]) for p in r0]))
        R=[r0-(r0-cen)*np.array([.035,0,.035]),ins[1],ins[0]]+R
    P,F,uv=tube(R,flip=False); M=np.zeros((len(P),len(rig.BONES))); M[:,rig.BI['Head']]=1
    if inner: F=[f[::-1] for f in F]; uv=[u[::-1] for u in uv]
    add(name,P,F,[[(x*3,y*3.2) for x,y in q] for q in uv],mt,M); return R
RR=helm(1.0,'helmet','helmet'); helm(.965,'liner','liner',False,True)
# liner strap over the brim and the hanging chin strap
def ribbon(pts,w,name,mt,nrm,M=None,th=.0015):
    pts=np.array(pts); R=[]
    for i,p in enumerate(pts):
        d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]; d/=np.linalg.norm(d); n=np.array(nrm(p) if callable(nrm) else nrm,float); s=np.cross(d,n); s/=np.linalg.norm(s); n=np.cross(s,d); R.append(np.array([p-s*w/2-n*th,p-s*w/2+n*th,p+s*w/2+n*th,p+s*w/2-n*th]))
    P,F,uv=tube(R); 
    if M is None: M=np.zeros((len(P),len(rig.BONES))); M[:,rig.BI['Head']]=1
    add(name,P,F,uv,mt,M)
y_r=top-.089
br=[]
for t in np.linspace(-62,62,25):
    a=math.radians(t); br.append((math.sin(a)*.1205,y_r+.004+.0165*math.cos(a)**3,hc[2]+math.cos(a)*(.1405+.0045*math.cos(a)**3)))
ribbon(br,.013,'lstrap','leather',lambda p:(p[0],.25,p[2]-hc[2]))
jw=W[[i for f,q in zip(F,G) if q=='body' for i in f]]; jw=jw[(jw[:,1]<.79)&(jw[:,1]>.68)&(jw[:,2]>.0)]
cs=[]
for sn in(1,-1):          # webbing chin strap, hooked up loosely under the jaw
    cs+=[(sn*x_,y_,z_) for x_,y_,z_ in(((.106,y_r-.004,.03),(.098,y_r-.045,.038),(.084,y_r-.092,.052),(.062,y_r-.122,.072),(.03,y_r-.1365,.088)) if sn>0 else ((.03,y_r-.1365,.088),(.062,y_r-.122,.072),(.084,y_r-.092,.052),(.098,y_r-.045,.038),(.106,y_r-.004,.03)))]
MJ=None; ribbon(cs,.017,'chin','web',lambda p:(p[0],-.35-.6*max(0,(y_r-.06-p[1])*10),p[2]-.02))
# ---- the rifle sling over the right shoulder, for a man who carries his rifle slung
SX=-.128; pts=[(-.178,.660,-.150),(-.160,.668,-.128),(-.143,.660,-.100)]
for z_ in(-.075,-.05,-.025,0,.025,.05):
    h_=bv.ray_cast(Vector((SX,1.2,z_)),Vector((0,-1,0))); pts.append((SX-.004*(z_<-.05)*5,h_[0][1]+.008,z_) if h_[0] else (SX,.62,z_))
for yy_ in(.56,.52,.47,.42,.37,.32):
    h_=bv.ray_cast(Vector((SX-.03*(.56-yy_)/.24,yy_,.5)),Vector((0,0,-1))); pts.append((SX-.03*(.56-yy_)/.24,yy_,h_[0][2]+.010))
pts+=[(-.185,.27,.085),(-.212,.21,.045),(-.225,.14,-.005),(-.222,.09,-.045),(-.215,.06,-.07)]
pts=np.array(pts)
for _ in range(5): pts[1:-1]=.5*pts[1:-1]+.25*(pts[:-2]+pts[2:])
pts[2:9,1]+=.007; pts[8:16,2]+=.004
def sn_(p): c=np.array([-.02,.42,.0]); v=np.array(p)-c; v[1]*=.55; return v
Msl=np.zeros((len(pts)*4,len(rig.BONES))); Msl[:,rig.BI['Spine2']]=1
ribbon(pts,.030,'sling','web',sn_,Msl,.0014); SL=OUT.pop('sling')
order=[k for k in OUT if k not in('helmet','liner','lstrap','chin')]+['helmet','liner','lstrap','chin']; OUT={k:OUT[k] for k in order}
pickle.dump(dict(OUT=OUT,H=H,T=TL,W=W,SL=SL),open('man.pkl','wb'))
if __name__=='__main__':
    reset()
    C=dict(cloth=(.235,.25,.155),cloth2=(.235,.25,.155),tee=(.75,.73,.66),web=(.33,.29,.17),leather=(.075,.032,.016),rubber=(.02,.017,.014),helmet=(.065,.07,.04),liner=(.05,.05,.03),button=(.05,.045,.035),brass=(.12,.11,.07))
    MM={k:mat(k,v,.45 if k in('leather',) else .85) for k,v in C.items()}
    for k,v in OUT.items(): ob=mesh(k,v['P'],v['F']); ob.data.materials.append(MM[v['mat']])
    bo=[f for f,g in zip(F,G) if g=='body']; bd=mesh('b',W,bo); bd.data.materials.append(mat('skin',(.5,.3,.21),.5)); bd.modifiers.new('s','SUBSURF').render_levels=1
    render('m1.png',(.7,.2,3.8),(0,.03,0),(800,1100),62,24); render('m2.png',(.55,.72,1.25),(0,.55,0),(800,1100),52,24); render('m3.png',(-1.6,.3,-1.6),(0,.2,0),(800,1100),50,20)
