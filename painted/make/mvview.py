# mvview.py out.png clip:frac ...  side view of the painted soldier in a recording, with the floor
import json,struct,sys,numpy as np,matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
def load(f): b=open(f,'rb').read(); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); return h,b[4+n:]
MH,MD=load('/home/claude/first-light/game/men.bin'); h,D=load('moves.bin'); g=lambda H,B,k:np.frombuffer(B,H[k][0],int(np.prod(H[k][1])),H[k][2]).reshape(H[k][1])
B=MH['bones']; BN=[x[0] for x in B]; PAR=[x[1] for x in B]; R=np.array([x[2] for x in B]); KP=h['bones']
Pp=[];Jj=[];Ww=[]
for k in('gear','headC'): p=g(MH,MD,k+'.p').reshape(-1,3)[::5]; Pp.append(p); Jj.append(g(MH,MD,k+'.j').reshape(-1,4)[::5]); Ww.append(g(MH,MD,k+'.w').reshape(-1,4)[::5]/255.)
P=np.concatenate(Pp); JJ=np.concatenate(Jj); WW=np.concatenate(Ww)
def qm(q): x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def pose(c,k):
    q=g(h,D,c+'.q')[k]/32767.; p=g(h,D,c+'.p')[k]; G=[];T=[]
    for i,x in enumerate(BN):
        l=qm(q[KP.index(x)]) if x in KP else np.eye(3)
        if PAR[i]<0: G.append(l); T.append(np.array(p,float))
        else: G.append(G[PAR[i]]@l); T.append(T[PAR[i]]+G[PAR[i]]@(R[i]-R[PAR[i]]))
    G=np.array(G);T=np.array(T); v=sum(WW[:,j,None]*(np.einsum('nij,nj->ni',G[JJ[:,j]],P-R[JJ[:,j]])+T[JJ[:,j]]) for j in range(4)); return v,T
if __name__=='__main__':
    A=sys.argv[2:]; n=len(A); c=6; r=(n+c-1)//c; f,ax=plt.subplots(r,c,figsize=(c*3,r*2.6)); ax=np.atleast_1d(ax).ravel()
    for a,x in zip(ax,A):
        nm,fr=x.split(':'); N=h[nm][1]; v,T=pose(nm,int(round(float(fr)*(N-1)))); a.scatter(v[:,2],v[:,1],s=.35,c=v[:,0],cmap='coolwarm'); a.axhline(0,c='k',lw=.6); cx=(v[:,2].min()+v[:,2].max())/2; a.set_xlim(cx-1.05,cx+1.05); a.set_ylim(-.15,1.9 if v[:,1].max()>1 else 1.2); a.set_aspect('equal'); a.set_title(f'{x} low {v[:,1].min():.2f}',fontsize=8); a.axis('off')
    for a in ax[n:]: a.axis('off')
    plt.tight_layout(); plt.savefig(sys.argv[1],dpi=80)
