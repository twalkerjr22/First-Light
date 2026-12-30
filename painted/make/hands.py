# The painted man's hands for the game: his own modelled hands on the game's hand bones, with the ways of closing Troy approved (round a stock, under a fore-end, on the trigger) found again for
# real fingers: every joint is turned until each finger lies where the first drawing's finger lay in that grip. python3 hands.py: reads hands0.json (tests/hands-export.mjs), writes hands.npz for soldier.py.
import numpy as np,json,cv2,rig,skin,refit
from refit import *; from scipy.optimize import least_squares
D0=json.load(open('hands0.json')); OP=np.array(D0['p']).reshape(-1,3); OM={k:np.array(v).reshape(-1,3) for k,v in D0['m'].items()}
W0=np.load('WE.npy'); MW=skin.MW; HJ=np.array([x[2] for x in refit.HD['bones']]); SH=np.array([0,.827,0]); FQ=[(f,t) for f,t,q in zip(skin.F,skin.FT,skin.G) if q=='body']; FN=['Index','Middle','Ring','Pinky']
nb=np.zeros_like(W0)
for f,t in FQ: nb[f]+=np.cross(W0[f[2]]-W0[f[0]],W0[f[3]]-W0[f[1]])
nb/=np.maximum(np.linalg.norm(nb,axis=1,keepdims=True),1e-9); img=cv2.imread('skinA.png')[:,:,:3][:,:,::-1]/255.
def rod(ax,a): ax=ax/np.linalg.norm(ax); K_=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K_+(1-np.cos(a))*K_@K_
out={}
for s in('Left','Right'):
    sg=np.sign(HJ[refit.ix[s+'Hand']][0]); 
    fs=[(f,t) for f,t in FQ if W0[f][:,0].min()*sg>.40 and W0[f][:,1].max()<.52] if sg>0 else [(f,t) for f,t in FQ if W0[f][:,0].max()*sg>.40 and W0[f][:,0].max()<-.40 and W0[f][:,1].max()<.52]
    wr=HJ[refit.ix[s+'Hand']]-SH; el=HJ[refit.ix[s+'ForeArm']]-SH; ax=(wr-el)/np.linalg.norm(wr-el); al=(W0-wr)@ax; fs=[(f,t) for f,t in fs if al[f].min()>-.055]   # the hand and a little of the wrist, which runs up inside the cuff
    loops=np.array([(a,j,tt) for f,t in fs for j,(a,tt) in enumerate(zip(f,t))]); 
    # colour from the painted skin, at each point
    T=[];key={};V=[];C=[]
    for f,t in fs:
        q=skin.uvmap(skin.T[t],1); idx=[]
        for k,a in enumerate(f):
            if a not in key: key[a]=len(V); V.append(a); C.append([])
            C[key[a]].append(q[k]); idx.append(key[a])
        T+=[[idx[0],idx[1],idx[2]],[idx[0],idx[2],idx[3]]]
    V=np.array(V);T=np.array(T); col=np.array([img[np.clip(int(c[0][1]),0,2047),np.clip(int(c[0][0]),0,2047)] for c in C])**2.2; blur=lambda c:c
    col=col/np.median(col,0); 
    bones=[s+'Hand',s+'ForeArm']; Wh=np.zeros((len(V),len(rig.BONES))); k=np.clip((al[V]+.03)/.03,0,1); Wh[:,rig.BI[s+'Hand']]=k; Wh[:,rig.BI[s+'ForeArm']]=1-k; j,w=rig.top4(Wh); B,NB,jj,ww,Q,G=fit(W0[V]+SH,nb[V],j,w)
    ho=np.zeros((1,len(rig.BONES))); ho[0,rig.BI[s+'Hand']]=1; hj,hw=rig.top4(ho); bnd=lambda p:fit(np.atleast_2d(p),np.tile([0,0,1.],(len(np.atleast_2d(p)),1)),np.repeat(hj,len(np.atleast_2d(p)),0),np.repeat(hw,len(np.atleast_2d(p)),0))[0]
    J={}; TIP={}
    for F_ in FN+['Thumb']:
        J[F_]=bnd(np.array([HJ[refit.ix[f'{s}Hand{F_}{q}']] for q in(1,2,3)])); m=MW[V][:,rig.BI[f'{s}Hand{F_}3']]>.6; d=J[F_][2]-J[F_][1]; d/=np.linalg.norm(d); pr=(B[m]-J[F_][2])@d; TIP[F_]=J[F_][2]+d*(pr.max()-.45)
    side=(OP[:,0]*(-sg)>0); O=OP[side]; Om={k:v[side] for k,v in OM.items()}
    # the first drawing's fingers: which points are whose
    y=O[:,1]; fx=np.abs(O[:,0]); rest_line={}; 
    thumb=(y>-6.2)&(fx<82.3)&(fx>72.5)&(O[:,2]<149.4)&(np.abs(Om['gripL' if s=='Left' else 'gripR']).max(1)>.02)&(y>-3.6-.25*(82-fx)); 
    roots=dict(Pinky=(77.1,-9.5,83.7,-10.9),Ring=(77.5,-7.5,85.3,-9.1),Middle=(77.8,-5.5,86.1,-7.2),Index=(78.2,-3.5,85.8,-5.1)); d_={k:np.abs(y-(a[1]+(a[3]-a[1])*(fx-a[0])/(a[2]-a[0]))) for k,a in roots.items()}; best=np.array([min(d_,key=lambda k:d_[k][i]) for i in range(len(O))]); fin=(fx>76.6)&~thumb
    grips=['gripL'] if s=='Left' else ['gripR','trigR']; n3=np.cross(J['Middle'][0]-bnd(HJ[refit.ix[s+'Hand']])[0],J['Index'][0]-J['Pinky'][0]); n3/=np.linalg.norm(n3)
    if n3[2]>0: n3=-n3   # the way the palm faces, in the pose the bones were bound in: down
    print(s,'my middle finger',J['Middle'].round(1).tolist(),TIP['Middle'].round(1),'first one',O[fin&(best=='Middle')].min(0).round(1),O[fin&(best=='Middle')].max(0).round(1),'thumb',J['Thumb'].round(1).tolist(),TIP['Thumb'].round(1),O[thumb].min(0).round(1),O[thumb].max(0).round(1))
    for g in grips:
        Dg=np.zeros_like(B); err=[]
        for F_ in FN+['Thumb']:
            m=thumb if F_=='Thumb' else fin&(best==F_); Po=O[m]; Pg=Po+Om[g][m]; r0=Po.mean(0); u=np.linalg.svd(Po-r0,full_matrices=False)[2][0]; u=u*np.sign(u[0]*(-sg)) ; t=(Po-r0)@u; bins=np.linspace(t.min(),t.max(),9); cen=[(( (t>=a-.01)&(t<=b_+.01))) for a,b_ in zip(bins[:-1],bins[1:])]; ct=np.array([t[c].mean() for c in cen if c.any()]); cp=np.array([Pg[c].mean(0) for c in cen if c.any()]); c0=np.array([Po[c].mean(0) for c in cen if c.any()])
            f0=J[F_]; tip=TIP[F_]; dv=[f0[1]-f0[0],f0[2]-f0[1],tip-f0[2]]; L=np.array([np.linalg.norm(x) for x in dv]); lat=np.cross(dv[0]/L[0],n3); lat/=np.linalg.norm(lat)
            # along the old finger's closed line, the same share of the way from its root
            path=cp; seg=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]; at=lambda x:np.array([np.interp(x,seg,path[:,c]) for c in range(3)]); tot=seg[-1]; 
            def fk(a):
                R1=rod(n3,a[1])@rod(lat,a[0]) if F_!='Thumb' else rod(n3,a[1])@rod(lat,a[0])@rod(dv[0],a[4]); R2=R1@rod(lat,a[2]); R3=R2@rod(lat,a[3]); p1=f0[0]; p2=p1+R1@dv[0]; p3=p2+R2@dv[1]; p4=p3+R3@dv[2]; return (R1,R2,R3),(p1,p2,p3,p4)
            pts=lambda a:(lambda p:np.array([.5*(p[0]+p[1]),p[1],.5*(p[1]+p[2]),p[2],.5*(p[2]+p[3]),p[3]]))(fk(a)[1]); me=np.r_[L[0]/2,L[0],L[0]+L[1]/2,L[0]+L[1],L[0]+L[1]+L[2]/2,L.sum()]; off=tot-L.sum() if F_!='Thumb' else 0
            def res(a):
                p=pts(a); d2=np.sqrt(((p[:,None]-np.concatenate([np.linspace(path[i],path[i+1],8) for i in range(len(path)-1)])[None])**2).sum(-1)).min(1); return np.r_[d2,(p[-1]-path[-1])*.8,(p[-1]-path[-1])[:0],.25*(a[2]-a[3]*1.3),.05*a[:4],.35*a[1],.6*a[4]]
            lo=[-.6,-.6,-.12,-.12,-.8] if F_!='Thumb' else [-1.3,-1.3,-.5,-.5,-.9]; hi=[1.75,.6,1.95,1.4,.8] if F_!='Thumb' else [1.3,1.3,1.1,1.3,.9]; bestr=None
            if g=='trigR' and F_=='Index': hi=[1.75,1.05,1.0,.8,.8]
            for st in [[.3,0,.3,.2,0],[1.2,0,1.,.7,0],[.8,.2,1.5,.9,0],[-.2,-.3,.2,.2,0]]+(np.random.default_rng(3).uniform(lo,hi,(24,5))*.9).tolist():
                sgn=1; r=least_squares(res,np.clip(np.array(st),np.array(lo)+.01,np.array(hi)-.01),bounds=(lo,hi)); bestr=r if bestr is None or r.cost<bestr.cost else bestr
            a=bestr.x; (R1,R2,R3),(p1,p2,p3,p4)=fk(a); w1,w2,w3=[MW[V][:,rig.BI[f'{s}Hand{F_}{q}']] for q in(1,2,3)]
            Dg+=w1[:,None]*((B-f0[0])@R1.T+p1-B)+w2[:,None]*((B-f0[1])@R2.T+p2-B)+w3[:,None]*((B-f0[2])@R3.T+p3-B); err.append((F_,'from',path[0].round(1).tolist(),'to',path[-1].round(1).tolist(),'knuckle',f0[0].round(1).tolist(),a.round(2).tolist(),round(float(np.abs(bestr.fun[:6]).mean()),2),(p4-path[-1]).round(1).tolist()))
        for e in err: print(' ',g,*e)
        out[f'{s}.{g}']=Dg
    out.update({f'{s}.p':B,f'{s}.n':NB,f'{s}.j':jj,f'{s}.w':ww,f'{s}.i':T,f'{s}.c':col,f'{s}.g':G})
np.savez('hands.npz',**out)
