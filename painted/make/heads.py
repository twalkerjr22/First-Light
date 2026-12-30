# The men's heads for the game, from faces.py: python3 heads.py OUT. heads.bin (one set of triangles shared by every face; each face's own points, eyes and hair) and face_X.jpg (their painted skins).
import numpy as np,pickle,json,struct,subprocess,cv2,sys,os
from scipy.spatial import cKDTree
import rig,refit
from refit import *; from assets import kuw,rich
from faces import FACES
O_=sys.argv[1]; LET=[k for k in FACES if os.path.exists(f'head{k}.pkl')]; SH=np.array([0,.827,0]); buf=bytearray(); hdr={}
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def put(n,a):
    a=np.ascontiguousarray(a)
    while len(buf)%4: buf.append(0)
    hdr[n]=[str(a.dtype),list(a.shape),len(buf)]; buf.extend(a.tobytes())
def simplify(P,N,U,I,target,lock=None,w=(.5,.5,.5,.05,.05),err=.03):
    np.concatenate([P,N,U],1).astype('<f4').tofile('/tmp/s_v.bin'); I.astype('<u4').tofile('/tmp/s_i.bin'); (lock if lock is not None else np.zeros(len(P),np.uint8)).astype('u1').tofile('/tmp/s_l.bin')
    subprocess.run(['node','/home/claude/mo/s.mjs',str(int(min(target,len(I)//3))*3),str(err),json.dumps(list(w))],check=True); return np.fromfile('/tmp/s_o.bin','<u4')
def h3(x,y,z,s=0): n=(x*374761393+y*668265263+z*2147483647+s*1274126177)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
def nz(p,f,s=0):
    q=p*f; i=np.floor(q).astype(np.int64); r=q-i; r=r*r*(3-2*r); o=0
    for a in(0,1):
        for b_ in(0,1):
            for c in(0,1): o=o+h3(i[:,0]+a,i[:,1]+b_,i[:,2]+c,s)*np.abs(1-a-r[:,0])*np.abs(1-b_-r[:,1])*np.abs(1-c-r[:,2])
    return o*2-1
H={k:pickle.load(open(f'head{k}.pkl','rb')) for k in LET}; h0=H[LET[0]]; V0=h0['P']
fs=[i for i,f in enumerate(h0['F']) if V0[list(f)][:,1].min()>.585 and np.abs(V0[list(f)][:,0]).max()<.2]; loops=np.array([(a,)+tuple(np.round(np.array(h0['uv'][i][j])*20000).astype(int)) for i in fs for j,a in enumerate(h0['F'][i])]); K,inv=np.unique(loops,axis=0,return_inverse=True); inv=inv.ravel()
vi=K[:,0]; T=[]; o=0
for i in fs:
    n=len(h0['F'][i]); T+=[[inv[o],inv[o+a],inv[o+a+1]] for a in range(1,n-1)]; o+=n
T=np.array(T); uv=K[:,1:]/20000.; uv[:,1]=1-uv[:,1]; dead=(uv[:,1]<.02)&(uv[:,0]<.03)   # inside the mouth and other places never drawn on
lo=uv[~dead].min(0)-.004; hi=uv[~dead].max(0)+.004; lo=np.maximum(lo,0); hi=np.minimum(hi,1); print('part of the sheet',lo,hi,'triangles',len(T),'points',len(vi))
W=h0['W'][vi]; bi,bw=rig.top4(W)
def bound(k,P,N): return fit(P+SH,N,bi,bw)
def nrm(P,F):
    n=np.zeros_like(P); 
    for f in F: a,b_,c=P[f[0]],P[f[1]],P[f[2]]; d=P[f[3]] if len(f)>3 else c; n[list(f)]+=np.cross(c-a,d-b_)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
FW={}
for k in LET:
    h=H[k]; assert h['F']==h0['F']; B,NB,jj,ww,Q,_=bound(k,h['P'][vi],nrm(h['P'],h['F'])[vi]); FW[k]=(B,NB)
Bm=np.mean([FW[k][0] for k in LET],0); Nm=np.mean([FW[k][1] for k in LET],0)
face=(V0[vi][:,2]>.07)&(V0[vi][:,1]>.70)&(V0[vi][:,1]<.86)
Uw=uv*[180,180]*(1+0*uv); I=simplify(Bm*np.where(face[:,None],1,1),Nm,uv,T.ravel(),3300,err=.02); used=np.unique(I); mp=np.full(len(vi),-1); mp[used]=np.arange(len(used)); print('head',len(used),'points',len(I)//3,'triangles')
# the face itself gets most of the picture, the back of the head and the neck the rest
q_=np.linspace(0,1,4097); G_=[]
for a,b_,g in((.31,.80,2.6),(.22,.57,3.4)): d_=1+(g-1)*sm(a-.06,a+.02,q_)*sm(b_+.06,b_-.02,q_); c_=np.r_[0,np.cumsum((d_[1:]+d_[:-1])/2)]; G_.append(c_/c_[-1])
warp=lambda c:np.stack([np.interp(c[:,0],q_,G_[0]),np.interp(c[:,1],q_,G_[1])],1); un_=(np.arange(1024)+.5)/1024; MX,MY=np.meshgrid((np.interp(un_,G_[0],q_)*2048-.5).astype(np.float32),(np.interp(un_,G_[1],q_)*2048-.5).astype(np.float32)); lay=lambda im:cv2.remap(im,MX,MY,cv2.INTER_LINEAR)
I2=simplify(Bm,Nm,uv,I,760,err=.2); put('i2',mp[I2].astype(np.uint16)); ca=warp(uv); ca[dead]=(.004,.004); 
put('i',mp[I].astype(np.uint16)); put('u',np.round(np.clip(ca[used],0,1)*65535).astype(np.uint16)); put('j',jj[used].astype(np.uint8)); w=np.round(ww[used]*255).astype(int); w[:,0]+=255-w.sum(1); put('w',w.astype(np.uint8))
# shade in the hollows, taken from the first face, which was baked
z=np.load('fit.npz'); hA=pickle.load(open('headA.pkl','rb')); d,ii=cKDTree(z['hAo']).query(hA['P'][vi]+SH); put('a',z['hAa'][ii][used].astype(np.uint8)); print('shade matched to',d.max())
# what a face can do: talk, brows down, brows up in the middle, eyes narrowed, teeth, eyes shut
hm=H[LET[0]]; b0=bound(0,hm['P'][vi],hm['N'][vi])[0]
for q,m in enumerate(hm['MO']+[hm['blink']]): put(f'm{q}',np.round((bound(0,hm['P'][vi]+m[vi],hm['N'][vi])[0]-b0)[used]*2000).clip(-32000,32000).astype(np.int16))
O0=np.array([0,-3,168.]); hdr['at']=O0.tolist(); hdr['faces']={}
def hair(k):   # his own cut, standing off the scalp: for a man with nothing on his head
    h=H[k]; v=h['var']; cut=v['cut']; P,N=h['P'],nrm(h['P'],h['F']); fl=-1 if v.get('flip') else 1; ey=h['eyes'][0][0][1]; top_=P[:,1].max()
    F=[f for f in h['F'] if P[list(f)][:,1].min()>ey-.075 and np.abs(P[list(f)][:,0]).max()<.12]; tr=np.array([t for f in F for t in ([f[0],f[1],f[2]],[f[0],f[2],f[3]])[:len(f)-2]])
    ids=np.unique(tr); m=np.full(len(P),-1); m[ids]=np.arange(len(ids)); tr=m[tr]; P,N=P[ids],N[ids]; WH=h['W'][ids]
    for _ in range(1):   # finer, so that waves have something to live on
        e=np.sort(np.concatenate([tr[:,[0,1]],tr[:,[1,2]],tr[:,[2,0]]]),1); eu,ei=np.unique(e,axis=0,return_inverse=True); ei=ei.ravel().reshape(3,-1)+len(P); P=np.concatenate([P,P[eu].mean(1)]); N=np.concatenate([N,N[eu].mean(1)]); N/=np.linalg.norm(N,axis=1,keepdims=True); WH=np.concatenate([WH,WH[eu].mean(1)]); a,b_,c=tr.T; x,y,z_=ei; tr=np.concatenate([np.c_[a,x,z_],np.c_[x,b_,y],np.c_[z_,y,c],np.c_[x,y,z_]])
    X,y,z_=P[:,0]*fl,P[:,1],P[:,2]; x=np.abs(X); top=sm(ey+.045,ey+.092,y); fr=sm(.03,.10,z_)
    low=dict(fringe=.030,crew=.0,flat=.0,back=-.007,part=.004,side=.010,wavy=.006,curly=.010)[cut]*(1-sm(.01,.055,np.abs(X-.008))) if cut in('fringe',) else dict(back=-.007,part=.003,side=.006,wavy=.005,curly=.008).get(cut,0)
    line=ey+.052+.012*sm(.0,.05,x)-low+.003*nz(P,120,3); back=sm(-.004,-.02,z_)*sm(ey-.050,ey-.028,y); side=sm(.056,.034,z_)*sm(ey-.012,ey+.004,y); front=sm(line-.004,line+.022,y); M=np.maximum.reduce([front,side*sm(.078,.058,z_),back]); ear=(x>.071)&(y<ey+.02)&(y>ey-.06)&(z_>-.012)&(z_<.045); M[ear]=0
    crop=cut in('crew','flat'); sd=dict(crew=.0022,flat=.0024).get(cut,.0046); th=sd+0*x; n1=nz(P*[1,.35,1],130,5); n2=nz(P,260,6)
    if cut=='crew': th+=top*(.0050+.0035*fr)+.0010*n2
    elif cut=='flat': th+=top*.0085+.0008*n2
    elif cut=='part': pl=np.exp(-((X-.032)/.0045)**2)*sm(-.075,-.03,z_); th+=top*(.0085+.0035*sm(.035,-.02,X)*fr+.0022*n1)*(1-.80*pl)
    elif cut=='side': th+=top*(.0085+.0030*sm(.04,-.03,X)*fr+.0026*n1)
    elif cut=='back': th+=top*(.0080+.0060*fr+.0020*nz(P*[1,.3,.3],170,7))
    elif cut=='wavy': th+=top*(.0125+.0040*fr)+(.25+.75*top)*.0042*np.sin(z_*150+6*nz(P,28,8)+X*40)
    elif cut=='curly': th+=.0030+top*.0095+(.45+.55*top)*(.0052*nz(P,95,9)+.0030*nz(P,190,10))
    elif cut=='fringe': th+=top*(.0105+.0022*n1)+.0030*fr*(1-top)
    Q=P+N*(th*M-.0014*(1-M))[:,None]
    if cut=='flat': yt=top_+.0075; k_=top*sm(yt-.016,yt-.002,Q[:,1]); Q[:,1]=np.where(top>.5,Q[:,1]*(1-top)+top*np.maximum(Q[:,1],yt-.0025-.9*np.maximum(0,np.hypot(x*1.0,(z_-.02)*.72)-.052)),Q[:,1])
    if cut in('back','part','side','wavy'): Q[:,2]+=.0015*top*fr*M; Q[:,1]+=.0025*top*fr*M
    keep=M[tr].max(1)>.05; tr=tr[keep]; nn=np.zeros_like(Q); f_=np.cross(Q[tr[:,1]]-Q[tr[:,0]],Q[tr[:,2]]-Q[tr[:,0]]); [np.add.at(nn,tr[:,q],f_) for q in range(3)]; nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
    # which way it was combed: across from the parting, straight back, or down; the strands are drawn along it
    dcomb=dict(part=(-.9,-.15,.25),side=(-.8,-.1,.45),back=(0,.1,-1),wavy=(-.3,0,-.9),curly=(.2,0,-.6),fringe=(-.15,-.2,1),crew=(0,.2,.9),flat=(0,.4,.8))[cut]; D=np.array(dcomb)*[fl,1,1]*top[:,None]+np.array([0,-1,-.25])*(1-top)[:,None]; D-=nn*(D*nn).sum(1,keepdims=True); D/=np.maximum(np.linalg.norm(D,axis=1,keepdims=True),1e-6); S_=np.cross(nn,D); Uu=np.c_[(Q*S_).sum(1),(Q*D).sum(1)]
    sh=np.clip(.62+.30*M+30*(th-th[M>.5].mean())*(M>.5)-.35*(1-M),.25,1.15)*(1+.16*nz(P*[1,.5,1],150,11))
    j,w_=rig.top4(WH); B,NB,jj_,ww_,_,_=fit(Q+SH,nn,j,w_); I_=simplify(B,NB,Uu,tr.ravel(),1500 if cut in('curly','wavy') else 1150,err=.03); us=np.unique(I_); mm=np.full(len(Q),-1); mm[us]=np.arange(len(us)); return B[us],NB[us],Uu[us],sh[us],jj_[us],ww_[us],mm[I_],mm[simplify(B,NB,Uu,I_,260,err=.3)]
def specs(k):   # round wire spectacles in front of the man's own eyes
    h=H[k]; P=[];T_=[]
    def tube(pts,r,closed):
        n=len(pts); s=6; b0=sum(len(p) for p in P); R=[]
        for i,p in enumerate(pts): t=np.array(pts[(i+1)%n if closed else min(i+1,n-1)])-np.array(pts[i-1 if closed else max(i-1,0)]); t=t/np.linalg.norm(t); a=np.cross(t,[0.02,.03,1. if abs(t[2])<.9 else 0]); a=a if np.linalg.norm(a)>.1 else np.cross(t,[0,1,0]); a/=np.linalg.norm(a); c=np.cross(t,a); R+=[np.array(p)+r*(np.cos(q)*a+np.sin(q)*c) for q in np.arange(s)*2*np.pi/s]
        P.append(np.array(R)); 
        for i in range(n if closed else n-1):
            for q in range(s): a,b_,c,d=b0+i*s+q,b0+i*s+(q+1)%s,b0+((i+1)%n)*s+(q+1)%s,b0+((i+1)%n)*s+q; T_.extend([[a,b_,c],[a,c,d]])
    nose=h['P'][(np.abs(h['P'][:,0])<.004)&(h['P'][:,2]>.1)]; ex=abs(h['eyes'][0][0][0]); ey=h['eyes'][0][0][1]-.001; br=nose[np.argmin(np.abs(nose[:,1]-ey-.002))][2]+.0035; zf=max(br-.004,h['eyes'][0][0][2]+h['eyes'][0][1]+.0065)
    for s in(1,-1):
        tube([(s*ex+.0185*np.cos(a),ey+.0185*np.sin(a),zf-.10*abs(.0185*np.cos(a)*s+.004)*(1 if s*np.cos(a)>0 else 0)) for a in np.arange(26)*2*np.pi/26],.00075,True); tube([(s*(ex+.0185),ey+.004,zf-.002),(s*.0665,ey+.006,zf-.018),(s*.0755,ey+.005,.045),(s*.0775,ey+.001,.018),(s*.0775,ey-.012,.008)],.0007,False)
    tube([(x,ey+.004+.003*(1-(x/(ex-.018))**2),zf+.0005) for x in np.linspace(-(ex-.0182),ex-.0182,7)],.0008,False); P_=np.concatenate(P); T_=np.array(T_); n=np.zeros_like(P_); f_=np.cross(P_[T_[:,1]]-P_[T_[:,0]],P_[T_[:,2]]-P_[T_[:,0]]); [np.add.at(n,T_[:,q],f_) for q in range(3)]; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); w_=np.zeros((len(P_),len(rig.BONES))); w_[:,rig.BI['Head']]=1; j,w_=rig.top4(w_); B,NB,*_=fit(P_+SH,n,j,w_); return B,NB,T_
hh=np.zeros((1,len(rig.BONES))); hh[0,rig.BI['Head']]=1; hj,hw=rig.top4(hh)
for L,k in enumerate(LET):
    B,NB=FW[k]; v=H[k]['var']; put(f'{k}.p',np.round((B[used]-O0)*200).astype(np.int16)); put(f'{k}.n',np.round(np.c_[NB[used],0*NB[used,:1]]*127).astype(np.int8))
    ec=np.array([c for c,_ in H[k]['eyes']]); B1=fit(ec+SH,np.eye(3)[[2,2]],np.repeat(hj,2,0),np.repeat(hw,2,0))[0]; r=H[k]['eyes'][0][1]*S*refit.HB*100
    hdr['faces'][k]=dict(name=v['name'],layer=L,eyes=B1.round(3).tolist(),r=round(float(r),4),tone=v['tone'],hair=v['hair'],iris=v['iris'],stache=v.get('stache'))
    b_,n_,u_,s_,j_,w_,i_,l_=hair(k); put(f'{k}.hl',l_.astype(np.uint16)); put(f'{k}.hp',np.round((b_-O0)*200).astype(np.int16)); put(f'{k}.hn',np.round(np.c_[n_,0*n_[:,:1]]*127).astype(np.int8)); put(f'{k}.hu',(u_*[1,1]).astype(np.float32)); put(f'{k}.hs',np.round(np.clip(s_*200,0,255)).astype(np.uint8)); put(f'{k}.hj',j_.astype(np.uint8)); w=np.round(w_*255).astype(int); w[:,0]+=255-w.sum(1); put(f'{k}.hw',w.astype(np.uint8)); put(f'{k}.hi',i_.astype(np.uint16)); put(f'{k}.hq',cKDTree(B[used]).query(b_)[1].astype(np.uint16))
    if v.get('glasses'): b_,n_,t_=specs(k); put(f'{k}.gp',np.round((b_-O0)*200).astype(np.int16)); put(f'{k}.gn',np.round(np.c_[n_,0*n_[:,:1]]*127).astype(np.int8)); put(f'{k}.gi',t_.ravel().astype(np.uint16))
    print(k,v['name'],'hair',len(i_)//3)
    if '--skins' in sys.argv and (not os.path.exists(f'{O_}/face_{k}.jpg') or len(sys.argv)<4 or k in sys.argv[3]):
        s=cv2.imread(f'skin{k}.png')[:,:,:3]; q=rich(kuw(s,5,2,False),1.18,1.05); s=.80*q+.20*s; s=lay(cv2.GaussianBlur(s.astype(np.float32),(0,0),.7)); s[:14,:14]=(22,20,60); cv2.imwrite(f'{O_}/face_{k}.jpg',np.clip(s,0,255).astype(np.uint8),[1,86])
    s=cv2.imread(f'{O_}/face_{k}.jpg'); nk_=(V0[vi][:,1]>.66)&(V0[vi][:,1]<.74)&(V0[vi][:,2]>-.01)&~dead; ck_=(np.abs(np.abs(V0[vi][:,0])-.035)<.012)&(np.abs(V0[vi][:,1]-.785)<.012)&(V0[vi][:,2]>.08); pc=(ca[nk_|ck_]*1023).astype(int); hdr['faces'][k]['skin']=np.round((s[pc[:,1],pc[:,0]][:,::-1]/255.).__pow__(2.2).mean(0),4).tolist()
if '--skins' in sys.argv: n=cv2.imread(f'skin{LET[0]}_n.png'); cv2.imwrite(f'{O_}/face_n.jpg',lay(n),[1,86])
h=json.dumps(hdr,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open(f'{O_}/heads.bin','wb').write(struct.pack('<I',len(h))+h+bytes(buf)); print('heads.bin',os.path.getsize(f'{O_}/heads.bin'))
