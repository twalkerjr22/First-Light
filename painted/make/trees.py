import pickle,numpy as np,json,struct
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components as cc
V=pickle.load(open('veg.pkl','rb')); G={}
for k,v in V.items(): G.setdefault(v['src'],[]).append(v)
rng=np.random.default_rng(3)
def thin(v,keep,grow,s):
    p=v['p']*s; t=v['i'].reshape(-1,3); _,inv=np.unique(np.round(p,4),axis=0,return_inverse=True); inv=inv.ravel(); tt=inv[t]; n=len(p); A=sp.coo_matrix((np.ones(len(tt)*2),(np.r_[tt[:,0],tt[:,1]],np.r_[tt[:,1],tt[:,2]])),(n,n)); c,l=cc(A,False); lt=l[tt[:,0]]
    ids=np.unique(lt); kp=np.zeros(c,bool); kp[rng.choice(ids,int(len(ids)*keep),replace=False)]=True; m=kp[lt]; t=t[m]; lt=lt[m]
    cen=np.zeros((c,3)); cnt=np.zeros(c); 
    for q in range(3): np.add.at(cen,lt,p[t[:,q]]); np.add.at(cnt,lt,1)
    cen/=np.maximum(cnt,1)[:,None]; vl=np.zeros(n,int); vl[t.ravel()]=np.repeat(lt,3); p2=cen[vl]+(p-cen[vl])*grow; u,ix=np.unique(t.ravel(),return_inverse=True)
    return p2[u],v['n'][u],v['u'][u],ix.reshape(-1,3)
def tufts(v,s,n,size):
    p=v['p']*s; t=v['i'].reshape(-1,3); c=p[t].mean(1); r=np.random.default_rng(11)
    # one tuft per small neighbourhood of needles, so the branches keep their real shape
    cell=np.floor(c/(size*.42)).astype(int); _,ix,ct=np.unique(cell,axis=0,return_index=True,return_counts=True); ce=np.array([c[i] for i in ix]); 
    r.shuffle(ce)
    if len(ce)>n: ce=ce[r.choice(len(ce),n,replace=False)]
    mid=np.array([0,np.percentile(c[:,1],30),0]); P=[];N=[];U=[];T=[]
    for q in ce:
        out=(q-mid)*np.array([1,.35,1]); out/=np.linalg.norm(out)+1e-6; up=out*.75+np.array([0,.65,0])+r.normal(size=3)*.35; up/=np.linalg.norm(up); a=np.cross(up,r.normal(size=3)); a/=np.linalg.norm(a); b=np.cross(up,a); sz=size*(.75+.55*r.random()); cell_=r.integers(4); u0,v0=(cell_%2)*.5,(cell_//2)*.5
        for ax,o_ in((a,b),(b*.87+a*.5,a)):
            k=len(P); P+=[q-ax*sz*.5-up*sz*.45,q+ax*sz*.5-up*sz*.45,q+ax*sz*.5+up*sz*.55,q-ax*sz*.5+up*sz*.55]; nn=out*.8+np.array([0,.45,0])+up*.3; nn/=np.linalg.norm(nn); N+=[nn]*4; U+=[(u0+.004,v0+.496),(u0+.496,v0+.496),(u0+.496,v0+.004),(u0+.004,v0+.004)]; T+=[(k,k+1,k+2),(k,k+2,k+3)]
    return np.array(P),np.array(N),np.array(U),np.array(T)
def tree(src,keep,grow,bark=1.0,tuft=None):
    ps=G[src]; s=np.linalg.norm(ps[0]['M'][:3,1]); y0=min((v['p'][:,1]).min() for v in ps)*s; o={}
    for v in ps:
        m=v['mat']; 
        if 'twig' in m: a=tufts(v,s,*tuft) if tuft else thin(v,keep,grow,s); k='twig'
        elif 'bark' in m: a=thin(v,bark,1.0,s) if bark<1 else (v['p']*s,v['n'],v['u'],v['i'].reshape(-1,3)); k='bark'
        elif 'trunk' in m: a=(v['p']*s,v['n'],v['u'],v['i'].reshape(-1,3)); k='trunk'
        else: continue
        a=(a[0]-np.array([0,y0,0]),a[1],a[2],a[3]); 
        # soft normals for the needles: lean them out from the crown so the tree shades as one mass
        if k=='twig' and not tuft:
            c=np.median(a[0],0); d=(a[0]-c)*np.array([1,.55,1]); d/=np.linalg.norm(d,axis=1,keepdims=True); n=a[1]*.35+d*.9+np.array([0,.25,0]); a=(a[0],n/np.linalg.norm(n,axis=1,keepdims=True),a[2],a[3])
        o[k]=a
    tk=o.get('trunk'); 
    if tk: 
        low=tk[0][tk[0][:,1]<1.2]; c=low.mean(0)
        for k in o: a=o[k]; o[k]=(a[0]-np.array([c[0],0,c[2]]),)+a[1:]
    return o
if __name__=='__main__':
    buf=bytearray(); hdr={}
    def put(name,a):
        while len(buf)%4: buf.append(0)
        a=np.ascontiguousarray(a); hdr[name]=[str(a.dtype),list(a.shape),len(buf)]; buf.extend(a.tobytes())
    full={}
    for nm,src,tf_,bk in(('t0','pine_02',(3200,.72),.6),('t1','pine_05',(4600,.78),.45),('t2','pine_03',(4000,.76),.5),('s0','pine_sapling_medium_a',(1500,.46),.6),('s1','pine_sapling_medium_c',(900,.42),.8)):
        o=tree(src,1,1,bk,tf_)
        for k,(p,n,u,t) in o.items():
            put(f'{nm}.{k}.p',p.astype(np.float32)); put(f'{nm}.{k}.n',np.round(np.c_[n,0*n[:,0]]*127).astype(np.int8)); put(f'{nm}.{k}.u',u.astype(np.float32)); put(f'{nm}.{k}.i',t.astype(np.uint32)); print(nm,k,len(p),len(t),p.min(0).round(2),p.max(0).round(2))
    for i,src in enumerate(['grass_medium_01_mid_a_lod1','grass_medium_01_mid_c_lod1','grass_medium_01_large_a_lod1','grass_medium_01_small_b_lod1','fern_01_b_lod1']):
        v=G[src][0]; s=np.linalg.norm(v['M'][:3,1]); p=v['p']*s; p=p-np.array([0,p[:,1].min(),0]); put(f'g{i}.p',p.astype(np.float32)); put(f'g{i}.n',np.round(np.c_[v['n']*.2+np.array([0,.9,0]),0*p[:,0]]*127).astype(np.int8)); put(f'g{i}.u',v['u'].astype(np.float32)); put(f'g{i}.i',v['i'].astype(np.uint32)); print(src,p.max(0).round(2))
    h=json.dumps(hdr,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open('trees.bin','wb').write(struct.pack('<I',len(h))+h+bytes(buf)); print(len(buf)/1e6)
