# The game's soldier files, from the fitted man: python3 soldier.py OUT. body.bin (the uniform and its variants), heads.bin (every face), and their pictures.
import re,numpy as np,json,struct,pickle,subprocess,sys,os
from refit import *; import refit
O_=sys.argv[1]; F=np.load('fit.npz'); D0=pickle.load(open('man.pkl','rb')); buf=bytearray(); hdr={}
def put(n,a):
    a=np.ascontiguousarray(a)
    while len(buf)%4: buf.append(0)
    hdr[n]=[str(a.dtype),list(a.shape),len(buf)]; buf.extend(a.tobytes())
CLS=dict(cloth=0,cloth2=1,tee=2,web=3,leather=4,rubber=5,helmet=6,liner=7,button=8,brass=9)
def simplify(P,N,U,I,target,lock=None,w=(.35,.35,.35,.02,.02),err=.03):
    np.concatenate([P,N,U],1).astype('<f4').tofile('/tmp/s_v.bin'); I.astype('<u4').tofile('/tmp/s_i.bin'); (lock if lock is not None else np.zeros(len(P),np.uint8)).astype('u1').tofile('/tmp/s_l.bin')
    subprocess.run(['node','/home/claude/mo/s.mjs',str(int(min(target,len(I)//3))*3),str(err),json.dumps(list(w))],check=True); return np.fromfile('/tmp/s_o.bin','<u4')
g=F['gi'].reshape(-1,3); parts={}; t0=0
for k,v in D0['OUT'].items(): t=sum(len(f)-2 for f in v['F']); parts[k]=(t0,t0+t,v['mat']); t0+=t
P,N,U=F['gp'],F['gn'],F['gu']; vis=dict(suit=7000,boots=1500,helmet=1100,liner=420,canteen=200,collar=1000,belt=420)
t_=np.unique(g[parts['tee'][0]:parts['tee'][1]]); P=P.copy(); P[t_]-=N[t_]*.75   # the undershirt well inside the suit, or it shows through where the suit bends
t_=np.unique(g[parts['collar'][0]:parts['collar'][1]]); ax_=P[t_].mean(0); v_=(P[t_]-ax_)*[1,1,0]; P[t_]+=v_/np.maximum(np.linalg.norm(v_,axis=1,keepdims=True),1)*.35+[0,0,.25]
idx={}; cls=np.zeros(len(P),np.uint8); al=[]
for k,(a,b,m) in parts.items():
    T=g[a:b].ravel(); cls[T]=CLS[m]
    if k in vis: T=simplify(P,N,U,T,vis[k],err=.05 if k!='suit' else .02)
    idx[k]=T
# trouser pockets for the jump suit: a pouch raised off the cloth on the outside of each thigh, with a flap, cut from the suit's own surface
Q=F['gq']; W=np.zeros((len(P),len(GB))); np.add.at(W,(np.arange(len(P))[:,None],F['gj']),F['gw'])
def pouch(tri,inside,lift,edge):   # tri: the suit's own faces; inside(q): 1 well inside the outline, 0 at its edge
    s=inside(Q); keep=tri.reshape(-1,3)[(s[tri.reshape(-1,3)]>0).any(1)]; ids=np.unique(keep); return ids,keep,np.clip(s[ids]/edge,0,1)*lift
pos=[P];nor=[N];uv=[U];jj=[F['gj']];ww=[F['gw']];bd=[F['gbuild']];ao=[F['gc'][:,3]];cl=[cls]; n0=len(P); full=g[parts['suit'][0]:parts['suit'][1]].ravel()
for name,sel,lift in [(f'{t}{s}',(s,t),l) for s in(1,-1) for t,l in(('cargo',1.7),('cargof',2.3),('slant',.7),('slantf',1.2))]:
    s_,t_=sel; ax=lambda q:(q[:,0]*-s_)
    def ins(q,t_=t_,s_=s_):
        if t_.startswith('cargo'):
            leg=W[:,gi['LeftUpLeg' if s_>0 else 'RightUpLeg']]>.5; o,d=refit.O['LeftUpLeg' if s_>0 else 'RightUpLeg']; v=q-o; a=v@d; r=v-d*a[:,None]; th=np.arctan2(r[:,1],r[:,0]*-s_); h0,h1=(.17,.36) if t_=='cargo' else (.155,.215); return np.where(leg,np.minimum(np.minimum(a-h0,h1-a),(.62-np.abs(th-.15))*.09),-1)
        u=q[:,0]*-s_-.085; v=q[:,2]-1.345; c,sn=np.cos(.30),np.sin(.30); uu=u*c+v*sn; vv=-u*sn+v*c; hh=(.075,.055) if t_=='slant' else (.079,-.018); front=(N[:,1]>.25)&(W[:,[gi['LeftArm'],gi['RightArm']]].sum(1)<.3); lo=-hh[0] if t_=='slant' else .012; return np.where(front,np.minimum(.062-np.abs(uu),np.minimum(vv-lo,(.060 if t_=='slant' else .066)-vv)),-1)
    ids,keep,l=pouch(full,ins,lift,.010); m=np.full(len(P),-1); m[ids]=np.arange(len(ids))+n0; Pn=P[ids]+N[ids]*(l-.25)[:,None]; tr=m[keep]; pos.append(Pn); 
    fn=np.cross(Pn[tr[:,1]-n0]-Pn[tr[:,0]-n0],Pn[tr[:,2]-n0]-Pn[tr[:,0]-n0]); nn=np.zeros_like(Pn); [np.add.at(nn,tr[:,q]-n0,fn) for q in range(3)]; nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9); nor.append(nn); uv.append(U[ids]); jj.append(F['gj'][ids]); ww.append(F['gw'][ids]); bd.append(F['gbuild'][:,ids]); ao.append((np.clip(F['gc'][ids,3]*(.72+.28*np.clip(l/lift,0,1)),0,255)).astype(np.uint8)); cl.append(np.full(len(ids),1,np.uint8)); idx[name]=tr.ravel(); n0+=len(ids)
# the training kit: his own body where it is bare, and over it an undershirt, trunks and socks, each cut from the body's surface and stood off it; the shoes are the boots cut at the ankle
import skin,rig
W0=skin.W0; bf=[f for f,t in skin.bodyF]; MWb=skin.MW; HJ=np.array(HD_J) if (HD_J:=[x[2] for x in refit.HD['bones']]) else None; jb=lambda n:HJ[refit.ix[n]]-[0,.827,0]
nb=np.zeros_like(W0); 
for f in bf: nb[f]+=np.cross(W0[f[2]]-W0[f[0]],W0[f[3]]-W0[f[1]])
nb/=np.maximum(np.linalg.norm(nb,axis=1,keepdims=True),1e-9); FQ=np.array(bf); TRB=np.concatenate([FQ[:,[0,1,2]],FQ[:,[0,2,3]]]); Wsum=lambda *n:MWb[:,[rig.BI[a] for a in n]].sum(1)
armW=[Wsum(s+'Arm',s+'ForeArm',s+'Twist',s+'Hand',*[b for b in rig.BONES if b.startswith(s+'Hand')]) for s in('Left','Right')]; along=lambda a,b_:((W0-jb(a))@((jb(b_)-jb(a))/np.linalg.norm(jb(b_)-jb(a)))); LA=np.linalg.norm(jb('LeftForeArm')-jb('LeftArm')); y0=W0[:,1]; ax=np.abs(W0[:,0]); isarm=(ax>.17)&(np.maximum(*armW)>.5)
crot=W0[np.unique(FQ)][(np.abs(W0[np.unique(FQ)][:,0])<.004)&(W0[np.unique(FQ)][:,1]<.15)][:,1].min(); hipY=jb('LeftUpLeg')[1]; kneeY=jb('LeftLeg')[1]; ankY=jb('LeftFoot')[1]; print('crotch',crot,'hip',hipY,'knee',kneeY,'ankle',ankY)
aa=np.where(W0[:,0]>0,along('LeftArm','LeftForeArm'),along('RightArm','RightForeArm')) if jb('LeftArm')[0]>0 else np.where(W0[:,0]<0,along('LeftArm','LeftForeArm'),along('RightArm','RightForeArm')); fa=np.where((W0[:,0]>0)==(jb('LeftArm')[0]>0),along('LeftForeArm','LeftHand'),along('RightForeArm','RightHand')); LF=np.linalg.norm(jb('LeftHand')-jb('LeftForeArm'))
nk=jb('Neck'); neckR=np.hypot(W0[:,0]*.92,(W0[:,2]-nk[2]-.012)*.95); headish=(y0>nk[1]-.045)&(~isarm)
def cut(s,off,cls_,name,rough_uv=1.,both=0,shade=1.):   # s>0: inside the garment, in metres from its edge
    T=TRB[(s[TRB]>0).any(1)]; ids=np.unique(T); Pb=W0.copy(); best=np.full(len(W0),-1.); src=np.arange(len(W0)); E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]],T[:,[1,0]],T[:,[2,1]],T[:,[0,2]]])
    for a,b_ in E:
        if s[a]<=0<s[b_] and s[b_]>best[a]: best[a]=s[b_]; src[a]=b_
    o=(s<=0)&(best>0); k=(-s[o]/(best[o]-s[o]))[:,None]; Pb[o]=W0[o]*(1-k)+W0[src[o]]*k; nn_=nb.copy(); nn_[o]=nb[o]*(1-k)+nb[src[o]]*k; Pb=Pb+nn_*off[:,None]; T=T[(best[T]>0).any(1)|(s[T]>0).all(1)]; T=T[((s[T]>0)|(best[T]>0)).all(1)]; add(name,Pb,T,cls_,both,s,shade); return T
def add(name,Pb,T,cls_,both,s,shade):
    global n0
    ids=np.unique(T); m=np.full(len(W0),-1); m[ids]=np.arange(len(ids)); t=m[T]; Q3=Pb[ids]; f_=np.cross(Q3[t[:,1]]-Q3[t[:,0]],Q3[t[:,2]]-Q3[t[:,0]]); nn_=np.zeros_like(Q3); [np.add.at(nn_,t[:,q],f_) for q in range(3)]; nn_/=np.maximum(np.linalg.norm(nn_,axis=1,keepdims=True),1e-9); Wb=MWb[ids]
    j,w=rig.top4(Wb); sets=[(Q3,nn_,t,shade)]
    if both: e=(s[ids][t]<.03).all(1); sets.append((Q3-nn_*.0025,-nn_,t[e][:,::-1],shade*.45))
    I_=[]
    for q3,n3,t3,sd in sets:
        B,NB,jj_,ww_,_,G_=fit(q3+[0,.827,0],n3,j,w); pos.append(B);nor.append(NB);uv.append(np.c_[q3[:,0]*.5+.5,q3[:,1]*.5+.5]);jj.append(jj_);ww.append(ww_);bd.append(G_);ao.append(np.full(len(q3),int(255*min(sd,1)),np.uint8));cl.append(np.full(len(q3),cls_,np.uint8)); I_.append(t3.ravel()+n0); n0+=len(q3)
    idx[name]=np.concatenate(I_)
n0=sum(len(p) for p in pos); arm=np.maximum(*armW)>.35; leg=Wsum('LeftUpLeg','LeftLeg','LeftFoot','LeftToe','RightUpLeg','RightLeg','RightFoot','RightToe'); BIG=.5
waist=hipY+.105; sleeve=LA*.60
torso=np.where(arm&(ax>.16),np.minimum(sleeve-aa,BIG),np.minimum(y0-(waist-.05),neckR-.064-.03*sm(nk[1]+.0,nk[1]-.05,y0)*0)); torso=np.where((y0>nk[1]+.015)&~arm,-.05,torso); hang=sm(waist+.16,waist,y0)
torso=np.where(arm&(ax>.16),torso,np.minimum(torso,y0-(waist-.045))); cut(torso,.0060+.0050*sm(waist+.01,waist+.06,y0)*sm(waist+.2,waist+.08,y0)*(~arm)+.0075*sm(.1,.0,np.where(arm&(ax>.16),torso,1)),2,'pttee',both=1)
hem=crot-.085; tr=np.where(arm&(ax>.17),-.05,np.minimum(waist-y0,y0-hem)); cut(tr,.0120+.0165*sm(waist-.06,hem,y0)+.003*sm(.03,0,tr),10,'pttrunk',both=1)
ank=ankY+.070; sock=np.where(arm&(ax>.17),-.05,np.minimum(ank+.055-y0,y0-(ankY-.02))); cut(sock,.0040+.0025*sm(.02,.0,sock)+0*y0,11,'ptsock')
sleg=np.where(arm&(ax>.17),-.05,np.minimum(hem+.10-y0,y0-(ankY+.09))); sarm=np.where(arm&(ax>.16),np.minimum(aa-(sleeve-.05),LF+.010-fa),-.05); cut(sleg,0*y0,12,'ptlegs'); cut(sarm,0*y0,12,'ptarms')
b0,b1,_=parts['boots']; Tz=g[b0:b1]; Qz=F['gq'][:,2]; zc=float(np.quantile(Qz[np.unique(Tz)],0.0))+.165; k_=(Qz[Tz]<zc+.012).all(1); Tz=Tz[k_]; idx['ptshoe']=simplify(P,N,U,Tz.ravel(),900,err=.05)
for k_,n_ in(('pttee',1500),('pttrunk',1100),('ptlegs',1100),('ptarms',1000),('ptsock',420)): PP=np.concatenate(pos);NN=np.concatenate(nor);UU=np.concatenate(uv); idx[k_]=simplify(PP,NN,UU,idx[k_],n_,err=.02)
# his hands, and the ways they close (hands.py)
HZ=np.load('hands.npz'); HMO={}
for sd in('Left','Right'):
    p=HZ[f'{sd}.p']; m0=n0; pos.append(p);nor.append(HZ[f'{sd}.n']);uv.append(np.zeros((len(p),2)));jj.append(HZ[f'{sd}.j']);ww.append(HZ[f'{sd}.w']);bd.append(HZ[f'{sd}.g']);ao.append(np.full(len(p),255,np.uint8));cl.append(np.full(len(p),13,np.uint8)); n0+=len(p)
    dg=HZ[f'{sd}.'+('gripL' if sd=='Left' else 'trigR')]; idx[f'hand{sd[0]}']=simplify(np.concatenate(pos),np.concatenate(nor),np.concatenate(uv),(HZ[f'{sd}.i']+m0).ravel(),1250,err=.02)
    for g_ in('gripL','gripR','trigR'):
        if f'{sd}.{g_}' in HZ: HMO[g_]=(m0,HZ[f'{sd}.{g_}'])
    HMO[sd]=(m0,HZ[f'{sd}.c'])
P=np.concatenate(pos);N=np.concatenate(nor);U=np.concatenate(uv);J_=np.concatenate(jj);W_=np.concatenate(ww);BD=np.concatenate(bd,1);AO=np.concatenate(ao);CL=np.concatenate(cl)
for k in idx:
    if k[:5] in('cargo','slant'): idx[k]=simplify(P,N,U,idx[k],260 if 'f' not in k[4:] else 130,err=.05)
used=np.unique(np.concatenate(list(idx.values()))); m=np.full(len(P),-1); m[used]=np.arange(len(used))
put('b.p',P[used].astype('<f4')); put('b.n',np.round(np.c_[N[used],0*N[used,:1]]*127).astype(np.int8)); put('b.a',AO[used].astype(np.uint8)); put('b.k',CL[used]); put('b.j',J_[used].astype(np.uint8)); w=np.round(W_[used]*255).astype(int); w[:,0]+=255-w.sum(1); put('b.w',w.astype(np.uint8)); put('b.b',np.round(BD[:,used]*100).clip(-32000,32000).astype(np.int16))
for g_ in('gripL','gripR','trigR'): z_=np.zeros((len(P),3)); a_,d_=HMO[g_]; z_[a_:a_+len(d_)]=d_; k_=np.flatnonzero(CL[used]==13); hdr['b.hand0']=int(k_[0]); assert (np.diff(k_)==1).all(); put('b.'+g_,np.round(z_[used][k_]*1000).clip(-32000,32000).astype(np.int16))
z_=np.ones((len(P),3)); 
for sd in('Left','Right'): a_,d_=HMO[sd]; z_[a_:a_+len(d_)]=d_
put('b.hc',np.round(np.clip(z_[used][k_],0,2)*127).astype(np.uint8)); st=[];hdr['b.parts']={}; q=0
for k,T in idx.items(): st.append(m[T]); hdr['b.parts'][k]=[q,len(T)]; q+=len(T)
# the same, with a third of the triangles, for a man too far off to tell
st2=[];hdr['b.parts2']={}; q2=0
for k,T in idx.items():
    if re.match(r'^(aids|bt|bp|po.*s$|cargof|slantf|fl)',k) and len(T)<900: continue
    T2=simplify(P,N,U,T,max(len(T)//3*.30,24),err=.25,w=(.15,.15,.15,.0,.0)); st2.append(m[T2]); hdr['b.parts2'][k]=[q2,len(T2)]; q2+=len(T2)
put('b.i2',np.concatenate(st2).astype(np.uint16)); print('far',q2//3)
put('b.i',np.concatenate(st).astype(np.uint16 if len(used)<65536 else np.uint32)); hdr['bones']=GB
print('body',len(used),'points',q//3,'triangles',{k:v[1]//3 for k,v in hdr['b.parts'].items() if v[1]>600})
def save(n):
    h=json.dumps(hdr,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open(f'{O_}/{n}','wb').write(struct.pack('<I',len(h))+h+bytes(buf)); print(n,os.path.getsize(f'{O_}/{n}'))
save('body.bin')
