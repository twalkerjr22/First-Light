# Fit the painted man to the game's own skeleton, so that every recorded and hand-made movement in the game moves him. Reads men.bin (the kit) and bind.json (the game's
# bones as they were bound, from tests/bind.mjs), writes fit.npz. The man is first brought to the game's proportions in the pose he was modelled in (arms a little out); then every point is put
# where, when the game's bones stand in that pose, they bring it back to exactly there. So what was modelled is what shows with his arms down, and the shoulders and hips bend from there.
import numpy as np,json,struct,rig,pickle
b=open('men.bin','rb').read(); l=struct.unpack('<I',b[:4])[0]; HD=json.loads(b[4:4+l]); A=lambda k:np.frombuffer(b,dtype=HD[k][0],count=int(np.prod(HD[k][1])),offset=4+l+HD[k][2]).reshape(HD[k][1])
BN=[x[0] for x in HD['bones']]; H=np.array([x[2] for x in HD['bones']]); ix={n:i for i,n in enumerate(BN)}
D=json.load(open('bind.json')); GB=[x['n'] for x in D['bones']]; gi={n:i for i,n in enumerate(GB)}; BW=np.array([np.linalg.inv(np.array(x['inv']).reshape(4,4).T) for x in D['bones']]); JG=BW[:,:3,3]/100
to_g=lambda p:np.stack([-p[...,0],p[...,2],p[...,1]],-1); J={n:JG[gi[n]] for n in GB}              # game space: x to his right, y ahead, z up, in metres
R=lambda a,b:(lambda a,b,v,c:np.eye(3)+K(v)+K(v)@K(v)/(1+c))(a,b,np.cross(a,b),a@b); K=lambda v:np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); un=lambda v:v/np.linalg.norm(v)
hg=to_g(H); h=lambda n:hg[ix[n]]
S=1.02; Y=np.array([0,.86,.949,1.12,1.28,1.44,1.513,2.2]); Z=np.array([0,.905,.998,1.158,1.307,1.462,1.536,1.536+.687*S]); DY=np.array([-.010,-.018,-.026,-.045,-.068,-.070,-.068,-.068])   # how high each height of his trunk goes, and how far back it leans
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def trunk(p): q=p.copy(); k=sm(1.50,1.60,p[...,2]); q[...,0]=p[...,0]*S; q[...,1]=p[...,1]*S+np.interp(p[...,2],Y,DY)-.055*k; q[...,2]=np.interp(p[...,2],Y,Z)+.022*k; h=sm(1.505,1.585,p[...,2]); E=np.array([0,.010,1.6968]); return q+h[...,None]*(q-E)*(HB-1)   # (his head is carried back and up a little, to where the game's own head was, so a rifle's sights still meet his eye)
HB=1.075   # his head a little larger about the eyes: this skeleton is broader in the shoulder than he was modelled
MAP={}; O={}
for n in('Hips','Spine','Spine1','Spine2','Neck','Head'): MAP[n]=trunk
def limb(chain,joints,sq):   # each length of a limb laid along the way it was modelled, but as long as the game's bone
    o=joints[0]; 
    for k,(a,c) in enumerate(zip(chain[:-1],chain[1:])):
        d=un(h(c)-h(a)); L0=np.linalg.norm(h(c)-h(a)); L1=np.linalg.norm(joints[k+1]-joints[k]); oo=o.copy()
        MAP[a]=lambda p,ha=h(a),d=d,r=L1/L0,oo=oo,sq=sq:oo+(lambda v:v*sq+d*((v@d)*(r-sq))[...,None])(p-ha); O[a]=(oo,d); o=oo+d*L1
    e=chain[-1]; MAP[e]=lambda p,ha=h(e),oo=o:oo+(p-ha)*sq; O[e]=(o,None)
SOLE=.0282+.827-.8268
for s in('Left','Right'):
    limb([s+'Arm',s+'ForeArm',s+'Hand'],[J[s+'Arm'],J[s+'ForeArm'],J[s+'Hand']],.97); O[s+'Shoulder']=(J[s+'Shoulder'],None); MAP[s+'Shoulder']=trunk
    f=h(s+'Foot'); gz=-.0279; FH=(f[2]-.017)*1.22; low=J[s+'Foot']*[1,1,0]+[0,0,gz+FH]   # the boot keeps a boot's height; what is left under the game's higher ankle goes into the shin
    limb([s+'UpLeg',s+'Leg',s+'Foot'],[J[s+'UpLeg'],J[s+'Leg'],low],1.02); o,d=O[s+'Leg']; of=o+d*np.linalg.norm(J[s+'Foot']-J[s+'Leg']); O[s+'Foot']=(of,None); lo=o+d*np.linalg.norm(low-J[s+'Leg'])
    MAP[s+'Foot']=lambda p,f=f,lo=lo:np.stack([lo[0]+(p[...,0]-f[0])*1.03,lo[1]+(p[...,1]-f[1])*1.03,lo[2]-FH+np.maximum(p[...,2]-.017,0)*1.22],-1)
def gname(n):
    n=n.replace('Twist','ForeArm'); 
    if n in('Jaw','LeftEye','RightEye'): return 'Head'
    if n.endswith('Toe'): return n+'Base'
    if 'Hand' in n and n not in('LeftHand','RightHand'): return n[:n.index('Hand')+4]
    return n
SRCB=[gname(n) for n in BN]
# from the pose the game's bones were bound in to the pose he was modelled in, bone by bone
M={}
I3=np.eye(3)
for n in('Hips','Spine','Spine1','Spine2','Neck','Head'): M[n]=(I3,np.zeros(3))
for s in('Left','Right'):
    M[s+'Shoulder']=(I3,np.zeros(3)); acc=I3; o=J[s+'Arm']
    for a,c in((s+'Arm',s+'ForeArm'),(s+'ForeArm',s+'Hand')):
        d0=un(J[c]-J[a]); d1=O[a][1]; acc=R(acc@d0,d1)@acc; M[a]=(acc,O[a][0]-acc@J[a])
    M[s+'Hand']=(acc,O[s+'Hand'][0]-acc@J[s+'Hand']); acc=I3
    for a,c in((s+'UpLeg',s+'Leg'),(s+'Leg',s+'Foot')):
        d0=un(J[c]-J[a]); d1=O[a][1]; acc=R(d0,d1); M[a]=(acc,O[a][0]-acc@J[a])
    M[s+'Foot']=(I3,O[s+'Foot'][0]-J[s+'Foot']); M[s+'ToeBase']=M[s+'Foot']; MAP[s+'ToeBase']=MAP[s+'Foot']
def fit(p,n,j,w):   # p,n in the kit's space; j,w bones and shares there -> bound points, facings, bones, shares, and the points in the pose he was modelled in
    P=to_g(np.asarray(p,float)); P[:,2]=np.maximum(P[:,2],0); N=to_g(n.astype(float)); w=w/w.sum(1,keepdims=True); W=np.zeros((len(P),len(GB)))
    for k in range(4): np.add.at(W,(np.arange(len(P)),np.array([gi[SRCB[i]] for i in j[:,k]])),w[:,k])
    Q=np.zeros_like(P); used=[g for g in range(len(GB)) if W[:,g].any()]
    for g in used: m=W[:,g]>0; Q[m]+=W[m,g][:,None]*MAP[GB[g]](P[m])
    A3=np.zeros((len(P),3,3)); T3=np.zeros_like(P)
    for g in used: r,t=M[GB[g]]; A3+=W[:,g][:,None,None]*r; T3+=W[:,g][:,None]*t
    B=np.linalg.solve(A3,(Q-T3)[...,None])[...,0]; NB=np.linalg.solve(A3,N[...,None])[...,0]; NB/=np.linalg.norm(NB,axis=1,keepdims=True)
    # the half-way bones of the game take the arm's and the thigh's part of a shoulder or a seat: a bone that turns half as far, so the cloth goes round in two steps
    i,ww=rig.top4(W); G=np.zeros((4,len(P),3)); y=Q[:,2]/1.05; e=lambda a,b:sm(a,a+b,y); T=W[:,[gi[n] for n in('Hips','Spine','Spine1','Spine2','LeftShoulder','RightShoulder')]].sum(1); cy=np.interp(P[:,2],Y,DY)+.028; x=Q[:,0]; z=Q[:,1]-cy; top=1-e(1.40,.07)
    # his build, by the game's own four sliders: waist, chest, limbs, shoulders (buildAt in 08-soldier-figure.js, worked out on this body)
    k=(1-.8*e(1.12,.2))*top*T; G[0,:,0]=x*.16*k; G[0,:,1]=z*np.where(z>0,.26,.18)*k; k=e(1.06,.2)*T; G[1,:,0]=x*.11*k*top; G[1,:,1]=z*.23*k*(1-.6*e(1.42,.05)); G[3,:,0]=np.sign(x)*.034*sm(.05,.19,np.abs(x))*e(1.08,.26)*T
    for s in('Left','Right'):
        for a,arm in((s+'Arm',1),(s+'ForeArm',1),(s+'UpLeg',0),(s+'Leg',0)):
            o,d=O[a]; v=Q-o; v=v-d*(v@d)[:,None]; k=(.27*e(.9,.13) if arm else .2*e(.17,.2)*(1-.75*e(.8,.13)))*W[:,gi[a]]; G[2]+=v*k[:,None]
    G=np.linalg.solve(A3[None],G[...,None])[...,0]*100
    return B*100,NB,i,ww,Q,G
if __name__=='__main__':
    out={}; p,n,u,i,c,m,j,w=[A('gear.'+k) for k in 'p n u i c m j w'.split()]; B,NB,jj,ww,Q,Gb=fit(p,n[:,:3]/127,j,w/255.); out.update(gbuild=Gb,gp=B,gn=NB,gu=u,gi=i,gc=c,gm=m,gj=jj,gw=ww,gq=Q,ghat=HD['gear.hat'])
    for k in 'ABCD': p,n,u,i,a,bl,j,w=[A(f'head{k}.'+q) for q in 'p n u i a b j w'.split()]; B,NB,jj,ww,Q,_=fit(p,n[:,:3]/127,j,w/255.); out.update({f'h{k}p':B,f'h{k}n':NB,f'h{k}u':u,f'h{k}i':i,f'h{k}a':a,f'h{k}j':jj,f'h{k}w':ww,f'h{k}q':Q,f'h{k}o':p})
    np.savez('fit.npz',**out); print('gear bound',out['gp'].min(0).round(1),out['gp'].max(0).round(1),'modelled',Q.min(0).round(2),Q.max(0).round(2)); print('eyes',MAP['Head'](to_g(np.array(HD['headA.eyes'][0][0]))))
