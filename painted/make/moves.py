# The recorded movement (Adobe Mixamo, as refitted for the old soldier in assets/clips.json) turned on to the painted soldier's bones. python3 moves.py GAMEDIR ASSETS OUT.bin
# Each bone is turned as far from its own rest as the recorded one is from its T-pose, once the two rests have been brought into line (as export.py does for idle and walk).
# Then the man is set on the ground: he and the man recorded are not built alike, so his lowest part is put as far off the ground as the recorded man's lowest part was.
import json,struct,base64,sys,numpy as np
G,A,OUT=sys.argv[1:4]
b=open(G+'/men.bin','rb').read(); n=struct.unpack('<I',b[:4])[0]; MB=json.loads(b[4:4+n])['bones']; BN=[x[0] for x in MB]; BI={x:i for i,x in enumerate(BN)}; PAR=[x[1] for x in MB]; H=np.array([x[2] for x in MB])
J=json.load(open(A+'/soldier.json')); C=json.load(open(A+'/clips.json')); B=base64.b64decode(J['buffers'][0]['uri'].split(',')[1])
def acc(i):
    a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; k={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; dt={5126:np.float32,5123:np.uint16,5121:np.uint8,5125:np.uint32}[a['componentType']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(B,dt,a['count']*k,o).reshape(-1,k)
def qm(q): x,y,z,w=np.moveaxis(np.asarray(q,float),-1,0); return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def mq(m):
    t=np.trace(m); 
    if t>0: s=2*np.sqrt(t+1); q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(m))); j,k=(i+1)%3,(i+2)%3; s=2*np.sqrt(max(1+m[i,i]-m[j,j]-m[k,k],1e-12)); q=[0,0,0,(m[k,j]-m[j,k])/s]; q[i]=s/4; q[j]=(m[j,i]+m[i,j])/s; q[k]=(m[k,i]+m[i,k])/s
    q=np.array(q); return q/np.linalg.norm(q)
ND=J['nodes']; par={c:i for i,x in enumerate(ND) for c in x.get('children',[])}; nm={x.get('name','').replace('mixamorig:','').replace('mixamorig',''):i for i,x in enumerate(ND)}
TP=[a for a in J['animations'] if a['name']=='TPose'][0]; base=[[np.array(x.get('translation',[0,0,0]),float),np.array(x.get('rotation',[0,0,0,1]),float),np.array(x.get('scale',[1,1,1]),float)] for x in ND]
for c in TP['channels']: base[c['target']['node']][{'translation':0,'rotation':1,'scale':2}[c['target']['path']]]=acc(TP['samplers'][c['sampler']]['output'])[0].astype(float)
def fk(over={},hips=None):
    M={}
    def m(i):
        if i in M: return M[i]
        t,q,s=base[i]; q=over.get(i,q); l=np.eye(4); l[:3,:3]=qm(q)*s; l[:3,3]=t; M[i]=(m(par[i])@l) if i in par else l; return M[i]
    for i in range(len(ND)): m(i)
    return M
rot=lambda m:m[:3,:3]/np.linalg.norm(m[:3,:3],axis=0)
T0=fk(); print('source hips',T0[nm['Hips']][:3,3],'toe from foot',(T0[nm['LeftToeBase']]-T0[nm['LeftFoot']])[:3,3],'stand',C['stand'])
d=(T0[nm['LeftToeBase']]-T0[nm['LeftFoot']])[:3,3]; Yf=np.eye(3) if d[2]>0 else np.diag([-1.,1,-1])
CH={'Hips':'Spine','Spine':'Spine1','Spine1':'Spine2','Spine2':'Neck','Neck':'Head'}
FN=('Thumb','Index','Middle','Ring','Pinky')
for s in('Left','Right'):
    CH.update({s+'Shoulder':s+'Arm',s+'Arm':s+'ForeArm',s+'ForeArm':s+'Hand',s+'Hand':s+'HandMiddle1',s+'UpLeg':s+'Leg',s+'Leg':s+'Foot',s+'Foot':s+'Toe'})
    for f in FN: CH[f'{s}Hand{f}1']=f'{s}Hand{f}2'; CH[f'{s}Hand{f}2']=f'{s}Hand{f}3'
sn=lambda x:nm.get({'LeftToe':'LeftToeBase','RightToe':'RightToeBase'}.get(x,x))
def align(a,b): a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
A0={}
for i,x in enumerate(BN):
    if x in CH and not x.endswith(('Foot','Hips','Spine','Spine1','Spine2','Neck')) and sn(x) is not None: A0[x]=align(H[BI[CH[x]]]-H[i],Yf@(T0[sn(CH[x])][:3,3]-T0[sn(x)][:3,3]))
# how far off the ground each part is when it is the part lying on it: [bone, the recorded man, ours]
src=lambda M,x:Yf@M[sn(x)][:3,3]
fy=T0[nm['LeftFoot']][1,3]; ty=T0[nm['LeftToeBase']][1,3]
REST=[]
for s in('Left','Right'): REST+=[(s+'Foot',fy,H[BI[s+'Foot']][1]),(s+'Toe',ty,H[BI[s+'Toe']][1]),(s+'Leg',.055,.060),(s+'ForeArm',.045,.045),(s+'Hand',.030,.032),(s+'Arm',.075,.080),(s+'UpLeg',.105,.110)]
REST+=[('Hips',.115,.120),('Spine1',.115,.120),('Spine2',.125,.130),('Head',.085,.085)]
CB=C['bones']; SC=H[0][1]/C['stand']; out={}; buf=bytearray(); hdr={'bones':[]}
KEEP=[x for x in BN if x in('Hips','Spine','Spine1','Spine2','Neck','Head') or (x.startswith(('Left','Right')) and not any(f in x for f in FN) and not x.endswith('Eye'))]; hdr['bones']=KEEP
def put(name,a):
    while len(buf)%4: buf.append(0)
    a=np.ascontiguousarray(a); hdr[name]=[str(a.dtype),list(a.shape),len(buf)]; buf.extend(a.tobytes())
OFFY={}; SUP=dict(Arm=.085,UpLeg=.045,Leg=.030,Foot=.030,Hips=.03,Spine1=.03,Spine2=.03,Head=.02)   # how much farther his back is from the joint than his front
def gg(k): return np.frombuffer(b,MB_[k][0],int(np.prod(MB_[k][1])),4+n+MB_[k][2]).reshape(MB_[k][1])
MB_=json.loads(b[4:4+n]); VP=[];VJ=[];VW=[]
for k_ in('gear','headC'): VP.append(gg(k_+'.p').reshape(-1,3)[::7]); VJ.append(gg(k_+'.j').reshape(-1,4)[::7]); VW.append(gg(k_+'.w').reshape(-1,4)[::7]/255.)
VP=np.concatenate(VP);VJ=np.concatenate(VJ);VW=np.concatenate(VW); own=VJ[np.arange(len(VJ)),VW.argmax(1)]; isin=lambda f:np.array([f(BN[o]) for o in own])
VHAND={s:np.nonzero(isin(lambda x:x.startswith(s+'Hand')))[0] for s in('Left','Right')}; VARM={s:np.nonzero(isin(lambda x:x in(s+'ForeArm',s+'Twist')))[0] for s in('Left','Right')}; VHEAD=np.nonzero(isin(lambda x:x in('Head','Jaw')))[0]; VCORE=np.nonzero(isin(lambda x:not('Hand' in x or 'Arm' in x or 'Twist' in x or x in('Head','Jaw','Neck'))))[0]
VTOR=np.nonzero(isin(lambda x:x in('Hips','Spine','Spine1','Spine2')))[0]
VL=[VP-H[VJ[:,j]] for j in range(4)]
def skin_y(R_,W): GR=np.array([R_[x][1] for x in BN]); WY=np.array([W[x][1] for x in BN]); return sum(VW[:,j]*((GR[VJ[:,j]]*VL[j]).sum(1)+WY[VJ[:,j]]) for j in range(4))
REPORT=[]; RN={x:r for x,_,r in REST}; OFF={x:(1.02 if x in('hurtMoan','hurtStill') else 0) for x in C['clips']}
for name,c in C['clips'].items():
    q=np.frombuffer(base64.b64decode(c['q']),np.int16).reshape(c['n'],len(CB),4)/32767.; h=np.frombuffer(base64.b64decode(c['h']),np.int16).reshape(-1,3)/4000.; N=c['n']; Q=np.zeros((N,len(KEEP),4)); PP=np.zeros((N,3)); DY=np.zeros(N); foot=[]; low=[]; mesh_=[]
    for k in range(N):
        over={nm[x]:q[k,j]/np.linalg.norm(q[k,j]) for j,x in enumerate(CB)}; M=fk(over); G_={}; W={}
        L={}
        for i,x in enumerate(BN):
            p=PAR[i]; s=sn(x); G_[x]=Yf@rot(M[s])@rot(T0[s]).T@Yf.T@A0.get(x,np.eye(3)) if s is not None else G_[BN[p]]
            L[x]=G_[x] if p<0 else G_[BN[p]].T@G_[x]
        for s in('Left','Right'):   # the recorded men are built with sloping shoulders: standing easy, theirs hang where ours, copied, looked pulled down and forward. So theirs at ease are matched with ours at rest, and they move from there, a little less. The hands stay where they were
            Sp=G_['Spine2']; sg=1 if s=='Left' else -1; r0=H[BI[s+'Arm']]-H[BI[s+'Shoulder']]; ln_=np.linalg.norm(r0); r0=r0/ln_; ds=Sp.T@G_[s+'Shoulder']@r0; ea=np.array([.91*sg,-.40,.10]); ea/=np.linalg.norm(ea); dt=r0+(ds-ea)*np.array([1,.62,.62]); Ls=align(r0,dt)
            p0=Sp@(H[BI[s+'Shoulder']]-H[BI['Spine2']]); S0_=p0+G_[s+'Shoulder']@r0*ln_; E0_=S0_+G_[s+'Arm']@(H[BI[s+'ForeArm']]-H[BI[s+'Arm']]); W0_=E0_+G_[s+'ForeArm']@(H[BI[s+'Hand']]-H[BI[s+'ForeArm']]); G_[s+'Shoulder']=Sp@Ls; S1_=p0+Sp@Ls@r0*ln_
            l1=np.linalg.norm(E0_-S0_); l2=np.linalg.norm(W0_-E0_); d_=W0_-S1_; Ln=np.clip(np.linalg.norm(d_),.12,(l1+l2)*.995); d_/=np.linalg.norm(d_); pp=E0_-S0_-d_*((E0_-S0_)@d_); pp/=max(np.linalg.norm(pp),1e-6); c_=(l1*l1+Ln*Ln-l2*l2)/(2*l1*Ln); E1_=S1_+d_*l1*c_+pp*l1*np.sqrt(max(1-c_*c_,0)); W1_=S1_+d_*Ln
            G_[s+'Arm']=align(E0_-S0_,E1_-S1_)@G_[s+'Arm']; G_[s+'ForeArm']=align(W0_-E0_,W1_-E1_)@G_[s+'ForeArm']
            L[s+'Shoulder']=Ls; L[s+'Arm']=G_[s+'Shoulder'].T@G_[s+'Arm']; L[s+'ForeArm']=G_[s+'Arm'].T@G_[s+'ForeArm']; L[s+'Hand']=G_[s+'ForeArm'].T@G_[s+'Hand']
        for s in('Left','Right'):   # the forearm shares the turn of the wrist
            ax=H[BI[s+'Hand']]-H[BI[s+'ForeArm']]; ax/=np.linalg.norm(ax); lq=mq(L[s+'Hand']); lq*=1 if lq[3]>=0 else -1; t=lq[:3]@ax; tw=np.array([*(ax*t),lq[3]]); tw/=max(np.linalg.norm(tw),1e-9); an=2*np.arctan2(tw[:3]@ax,tw[3]); hf=np.array([*(ax*np.sin(an*.3)),np.cos(an*.3)]); L[s+'Twist']=qm(hf); L[s+'Hand']=qm(hf).T@L[s+'Hand']
        # ours, stood up from the hips
        R_={}
        for i,x in enumerate(BN): R_[x]=L[x] if PAR[i]<0 else R_[BN[PAR[i]]]@L[x]
        def stand_():
            for i,x in enumerate(BN): W[x]=np.zeros(3) if PAR[i]<0 else W[BN[PAR[i]]]+R_[BN[PAR[i]]]@(H[i]-H[PAR[i]])
        stand_(); hs=M[nm['Hips']][:3,3]; fl=lambda x,r,n: (.045+(r-.045)*max(0,min(1,n))) if x.endswith('Foot') else r
        cS={x:M[sn(x)][1,3]-hs[1]+h[k,1]-fl(x,r0,(rot(M[sn(x)])@rot(T0[sn(x)]).T)[1,1]) for x,r0,_ in REST}; rn=lambda x:fl(x,RN[x],R_[x][1,1])+max(0,R_[x][1,2] if not x.endswith('Arm') else R_['Spine2'][1,2])*SUP.get(x.replace('Left','').replace('Right',''),0); cN=lambda x:W[x][1]+dy-rn(x); arm=lambda x:x.endswith(('Arm','Hand')); dy=0.
        def settle(): 
            global dy; dy=0.; dy=min(cS[x] for x in cS if not arm(x))-min(cN(x) for x in cS if not arm(x))
        settle(); cs=min(cS.values()); down=np.clip((.62-h[k,1]+OFF[name])/.2,0,1)
        tr=(M[sn('LeftArm')][:3,3]+M[sn('RightArm')][:3,3])/2-hs; flat=down*np.clip((.75-tr[1]/np.linalg.norm(tr))/.25,0,1)   # his trunk is down too, not only his hips: a kneeling man is not lying
        if flat>0:   # lying: his back bends until his shoulders are as high as the recorded man's. His head goes on facing where the recorded man's does
            for _ in range(4):
                for a_,b_,want in(('Spine','ARMS',(cS['LeftArm']+cS['RightArm'])/2),):
                    P1=(W['LeftArm']+W['RightArm'])/2 if b_=='ARMS' else W['Head']; now=P1[1]+dy-rn('LeftArm' if b_=='ARMS' else 'Head'); v=P1-W[a_]; ln=np.linalg.norm(v); hz_=np.array([v[0],0,v[2]]); 
                    if np.linalg.norm(hz_)<.3*ln: continue
                    ax=np.cross(v,[0,1.,0]); ax/=np.linalg.norm(ax); an=np.clip((max(want,-.01)-now)/ln,-.35,.35)*flat
                    for q_,t_ in((a_,.5),({'Spine':'Spine1','Neck':'Head'}[a_],.5)):
                        D=qm(np.array([*(ax*np.sin(an*t_/2)),np.cos(an*t_/2)]))
                        for i,x in enumerate(BN):
                            z=i
                            while z>=0 and BN[z]!=q_: z=PAR[z]
                            if z>=0: R_[x]=D@R_[x]
                    stand_()
                for x in('Head','Jaw','LeftEye','RightEye'): R_[x]=G_['Head']
                a_=G_['Neck']@R_['Neck'].T; ax_=mq(a_); ax_=ax_*np.sign(ax_[3] or 1); hf_=np.array([*(ax_[:3]*.5),1-.5*(1-ax_[3])]); R_['Neck']=qm(hf_/np.linalg.norm(hf_))@R_['Neck']; stand_()
                settle()
        for it in range(3):   # now by the man himself, clothes and all: his lowest point to where the recorded man's was, his head up off the ground, his hands and elbows on it and not in it
            Y=skin_y(R_,W); core=min(cS[x] for x in cS if not arm(x)); dy=max(core,-.02*0+OFFY.get(name,-9))-Y[VCORE].min()
            wt=min(cS['Hips'],cS['Spine1'],cS['Spine2']); lay=down*np.clip((.22-wt)/.08,0,1)
            if lay>0 and it<2: dy=dy*(1-lay)+lay*(max(wt,0)-Y[VTOR].min())   # a man lying down lies on his trunk
            hd=(Y[VHEAD].min()+dy)-min(max(cS['Head'],0),0.)
            if down>0 and hd<-.004:
                v=W['Head']-W['Neck']; ax=np.cross(W['Head']-W['Spine2'],[0,1.,0]); ax/=max(np.linalg.norm(ax),1e-6); an=min(-hd/.2,.5); D=qm(np.array([*(ax*np.sin(an/2)),np.cos(an/2)]))
                for x in('Neck','Head','Jaw','LeftEye','RightEye'): R_[x]=D@R_[x]
            for s in('Left','Right'):
                lo=min(Y[VARM[s]].min(),Y[VHAND[s]].min())+dy; hc=cS[s+'Hand']-min(cs,0); up=0.
                if Y[VHAND[s]].min()+dy<0: up=-(Y[VHAND[s]].min()+dy)
                elif down>0 and hc<.07: up=-(Y[VHAND[s]].min()+dy)*np.clip((.07-hc)/.04,0,1)*down
                if lo>-.003 and abs(up)<.003: continue
                S,E,T0_=W[s+'Arm'].copy(),W[s+'ForeArm'].copy(),W[s+'Hand'].copy(); T=T0_+np.array([0,up,0]); l1,l2=np.linalg.norm(E-S),np.linalg.norm(T0_-E); d=T-S; Ln=np.clip(np.linalg.norm(d),.12,(l1+l2)*.995); d/=np.linalg.norm(d); p0=E-S-d*((E-S)@d); p0/=max(np.linalg.norm(p0),1e-6); w_=np.cross(d,p0); c_=(l1*l1+Ln*Ln-l2*l2)/(2*l1*Ln); s_=np.sqrt(max(1-c_*c_,0)); best=None
                for a_ in np.radians([0,8,-8,16,-16,25,-25,35,-35,46,-46,58,-58,72,-72,88,-88,110,-110,140,-140,180]):
                    E2=S+d*l1*c_+(p0*np.cos(a_)+w_*np.sin(a_))*l1*s_; el=E2[1]+dy-.055
                    if best is None or el>best[0]+.004: best=(el,E2)
                    if el>=0: best=(el,E2); break
                E2=best[1]; T2=S+d*Ln; a1=align(E-S,E2-S); a2=align(T0_-E,T2-E2); R_[s+'Arm']=a1@R_[s+'Arm']
                for x in(s+'ForeArm',s+'Twist'): R_[x]=a2@R_[x]
            if down>0 and it<2:   # and his legs down as flat as the other's
                for s in('Left','Right'):
                    for a_,b_ in((s+'UpLeg',s+'Leg'),(s+'Leg',s+'Foot')):
                        stand_(); v=W[b_]-W[a_]; ln=np.linalg.norm(v); hz_=np.hypot(v[0],v[2]); want=cS[b_]; now=cN(b_)
                        if hz_<.55*ln or want>.30: continue
                        ax=np.cross(v,[0,1.,0]); ax/=np.linalg.norm(ax); an=np.clip((max(want,0)-now)/hz_,-.5,.5)*down*np.clip((.30-want)/.12,0,1); D=qm(np.array([*(ax*np.sin(an/2)),np.cos(an/2)])); sub=[s+'UpLeg',s+'Leg',s+'Foot',s+'Toe'] if a_.endswith('UpLeg') else [s+'Leg',s+'Foot',s+'Toe']
                        for x in sub: R_[x]=D@R_[x]
            stand_()
        Y=skin_y(R_,W); dy=max(core,OFFY.get(name,-9))-Y[VCORE].min()
        for i,x in enumerate(BN): L[x]=R_[x] if PAR[i]<0 else R_[BN[PAR[i]]].T@R_[x]
        PP[k]=[-h[k,0]*SC,dy,-h[k,2]*SC]; low.append(core); mesh_.append(Y.min()+dy)
        foot.append([W[s+'Toe']+PP[k] for s in('Left','Right')]); 
        for j,x in enumerate(KEEP):
            Q[k,j]=mq(L[x]); 
            if k and Q[k,j]@Q[k-1,j]<0: Q[k,j]*=-1
    # the recording's own height above ground may be off by a constant (a chair, a ledge): a man on foot or lying touches the ground somewhere
    off=np.percentile(mesh_,8) if name!='dive' else np.percentile(low[:8],20); air=name in('jump','jumpHigh','dive'); 
    PP[:,1]-=off if not name.startswith(('sit','seated')) or name.startswith('situp') else 0
    if name=='dive':   # the man recorded went off something and fell past his own floor; ours lands on it
        lm=np.array(mesh_)-off; PP[:,1]+=np.maximum(0,.0-lm); print('dive: down at frame',int(np.argmax(lm<=0)) if (lm[10:]<=0).any() else None,np.round(lm,2))
    if not name.startswith(('jump','dive','jog','run','sprint','burp','jack','crouchRun','limp','walk','startWalk','stopWalk')): lm=np.array(mesh_)-off; PP[:,1]-=np.where(lm<.12,lm,0)   # on his feet, his knees or his belly he touches the ground all the while
    y=PP[:,1].copy(); ker=np.array([1,2,3,2,1.]); ker/=ker.sum(); PP[:,1]=np.convolve(np.pad(y,2,'edge'),ker,'valid') if N>8 else y
    put(name+'.q',np.round(Q*32767).astype(np.int16)); put(name+'.p',PP.astype(np.float32)); hdr[name]=[c['fps'],N]
    f=np.array(foot); v=[]   # how fast a planted foot goes back under him
    for s in(0,1): m=f[:-1,s,1]<np.percentile(f[:,s,1],35); v+=list(((f[1:,s,2]-f[:-1,s,2])*c['fps'])[m])
    REPORT.append(f"{name}: off {off:+.3f} hips {PP[0,1]:.2f}>{PP[-1,1]:.2f} go {(PP[-1,2]-PP[0,2])/((N-1)/c['fps']):.2f} m/s planted foot moves {np.median(v):+.2f}")
print('\n'.join(REPORT)); s=json.dumps(hdr,separators=(',',':')).encode(); s+=b' '*(-len(s)%4); open(OUT,'wb').write(struct.pack('<I',len(s))+s+bytes(buf)); print('MB',len(buf)/1e6)
