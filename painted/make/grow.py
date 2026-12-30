# The trees of the woods round Toccoa, grown here: python3 grow.py OUT  ->  trees.bin (each kind: `limb` its trunk and branches, `leaf` its sprays).
# What grew there: shortleaf, loblolly and Virginia pine over white and red oak and hickory, with tulip poplar and sweetgum in the damper ground and dogwood underneath (Forest Service and NRCS site descriptions for the upper Piedmont).
import numpy as np,json,struct,sys
O=sys.argv[1]; un=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# H height, base where the crown begins, R reach of the crown, prof its outline from bottom (0) to top (1), n main limbs, up how they leave the trunk, curl how they bend up (+) or hang (-), card size of a spray, cells which sprays, rad trunk, bark (bright, warm->grey)
# In the open and along the edge of a wood a tree keeps its limbs nearly to the ground, and that is how these are grown: full, so a forest edge is a wall of leaves. `tall` is the same tree from inside a stand, its lower limbs shed.
KIND={
'loblolly':dict(H=24,base=.17,R=4.5,prof=lambda t:(1-t)**.50*.98+.12*np.sin(np.pi*t),n=44,up=.12,curl=.50,card=1.75,k=5,cells=(0,1),rad=.30,bark=(1.18,.0),sub=4,pine=1),
'shortleaf':dict(H=20.5,base=.13,R=3.7,prof=lambda t:(1-t)**.66*.98+.12*np.sin(np.pi*t),n=44,up=.08,curl=.42,card=1.50,k=5,cells=(2,3),rad=.25,bark=(1.10,.05),sub=4,pine=1),
'virginia':dict(H=12.5,base=.05,R=3.5,prof=lambda t:np.sin(np.pi*(.34+.60*t))**.7*(1+.12*np.sin(t*17)),n=36,up=.02,curl=.32,card=1.40,k=5,cells=(2,3,1),rad=.17,bark=(.98,.1),sub=4,pine=1),
'whiteoak':dict(H=17,base=.09,R=6.4,prof=lambda t:np.sin(np.pi*(.24+.73*t))**.60,n=28,up=.34,curl=.14,card=1.75,k=5,cells=(4,5),rad=.42,bark=(1.06,.65),sub=7,pine=0),
'redoak':dict(H=20.5,base=.11,R=5.2,prof=lambda t:np.sin(np.pi*(.24+.73*t))**.64,n=32,up=.42,curl=.10,card=1.70,k=5,cells=(6,7),rad=.36,bark=(.86,.7),sub=6,pine=0),
'poplar':dict(H=25.5,base=.14,R=4.3,prof=lambda t:np.sin(np.pi*(.24+.70*t))**.70,n=36,up=.50,curl=.18,card=1.75,k=5,cells=(8,9),rad=.34,bark=(1.05,.6),sub=5,pine=0),
'sweetgum':dict(H=18.5,base=.07,R=4.1,prof=lambda t:(1-t)**.62+.10*np.sin(np.pi*t),n=36,up=.26,curl=.12,card=1.55,k=5,cells=(10,11),rad=.26,bark=(1.0,.6),sub=5,pine=0),
'thicket':dict(H=4.6,base=.02,R=2.9,prof=lambda t:np.sin(np.pi*(.36+.60*t))**.55,n=18,up=.55,curl=.05,card=1.25,k=4,cells=(4,6,10,13,14),rad=.05,bark=(.9,.6),sub=5,pine=0),
'hickory':dict(H=19.5,base=.13,R=4.1,prof=lambda t:np.sin(np.pi*(.24+.71*t))**.66,n=32,up=.44,curl=-.10,card=1.65,k=5,cells=(12,13),rad=.29,bark=(1.02,.6),sub=5,pine=0),
'dogwood':dict(H=5.6,base=.20,R=2.8,prof=lambda t:np.sin(np.pi*(.27+.68*t))**.55,n=17,up=.18,curl=.10,card=.98,k=4,cells=(14,15),rad=.085,bark=(1.0,.6),sub=5,pine=0,flat=.45),
'youngpine':dict(H=5.2,base=.03,R=1.6,prof=lambda t:(1-t)**.80+.05,n=34,up=.40,curl=.45,card=.90,k=3,cells=(0,2,3),rad=.05,bark=(1.0,.1),sub=2,pine=1),
'tall':dict(H=24.5,base=.44,R=4.0,prof=lambda t:np.sin(np.pi*(.18+.78*t))**.72,n=32,up=.16,curl=.55,card=1.70,k=5,cells=(0,1),rad=.30,bark=(1.18,.0),sub=4,pine=1)}
def tube(pts,rad,n,o,bark,vr=1):   # a limb: rings along a line, narrowing
    pts=np.array(pts); P=[];N=[];U=[];T=[]; l=0; a=np.array([0,0,1.]) if abs(un(pts[-1]-pts[0])[2])<.9 else np.array([1.,0,0])
    for i,p in enumerate(pts):
        d=un(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]); e=un(np.cross(d,a)); f=np.cross(d,e); l+=np.linalg.norm(p-pts[i-1]) if i else 0
        for j in range(n+1): q=j/n*2*np.pi; v=e*np.cos(q)+f*np.sin(q); P.append(p+v*rad[i]); N.append(v); U.append((j/n*vr,l*.34))
        if i:
            for j in range(n): b=o+(i-1)*(n+1)+j; T+=[(b,b+1,b+n+2),(b,b+n+2,b+n+1)]
    return P,N,U,T
def grow(nm,s,seed):
    r=np.random.default_rng(seed); H,R=s['H'],s['R']; yb=H*s['base']; P=[];N=[];U=[];T=[];C=[]; AN=[]
    def limb(pts,rad,n,vr=1,ao=1.):
        p,nn,u,t=tube(pts,rad,n,len(P),0,vr); P.extend(p);N.extend(nn);U.extend(u);T.extend(t); C.extend([(s['bark'][0],0,s['bark'][1],ao)]*len(p))
    m=12; ph=r.random(2)*6; wob=lambda t:np.array([np.sin(t*4+ph[0])*.012*H*t,0,np.cos(t*3.3+ph[1])*.012*H*t]); tk=lambda t:np.array([0,H*t,0])+wob(t); tt=np.r_[0,.012,.035,np.linspace(.09,.985,m)]; tr=s['rad']*np.r_[1.75,1.30,1.08,np.linspace(1,.10,m)**(1. if s['pine'] else .85)]
    limb([tk(t)-np.array([0,.12*(i==0),0]) for i,t in enumerate(tt)],tr,9 if s['rad']>.1 else 6,max(1,round(s['rad']*6)))
    for k in range(s['n']):
        t=(k+.35+.5*r.random())/s['n']; y=yb+(H*.965-yb)*t; a=k*2.39996+r.normal()*.35; reach=R*s['prof'](t)*(.80+.34*r.random()); up=s['up']*(1+.9*t*t)+r.normal()*.12; d=un(np.array([np.cos(a),up,np.sin(a)])); L=reach/max(np.hypot(d[0],d[2]),.35); o=tk(y/H); drop=np.array([0,-.10*L*(not s["pine"]),0]); q=5
        pt=lambda x:o+d*L*x+np.array([0,s['curl']*L*.42*x**2.2,0])+drop*np.sin(np.pi*x)*.4+np.cross(d,[0,1,0])*np.sin(x*2.6+k)*.07*L
        x_=np.linspace(0,1,q); r0=s['rad']*(.40-.24*t)*(.75+.5*reach/R); limb([pt(x) for x in x_],np.linspace(r0,r0*.16,q),5,1,.8)
        AN.append((pt(1.0),un(pt(1.)-pt(.85)),reach/R,1.0))
        for j in range(s['sub']):
            x=(.34 if s['pine'] else .26)+(.62 if s['pine'] else .70)*(j+.3+.5*r.random())/s['sub']; b=pt(x); sd=un(np.cross(d,[0,1,0]))*(1 if j%2 else -1); w=un(d*(.55+.3*r.random())+sd*(.75+.3*r.random())+np.array([0,(.30 if not s.get('flat') else .08)+r.normal()*.25,0])); l=L*(.40-.16*x)*(.8+.5*r.random()); e=b+w*l; limb([b,b+w*l*.5+np.array([0,.03*l,0]),e],[r0*.32,r0*.22,r0*.09],3,1,.7); AN.append((e,w,x*reach/R,.85)); 
            if not s['pine'] and l>1.0: AN.append((b+w*l*.55+np.array([0,.25,0]),un(w+np.array([0,.6,0])),x*reach/R*.9,.8))
    for q in range(3 if s['pine'] else 4): AN.append((tk(.965)+r.normal(size=3)*[.35,.25,.35]*(H/20),un(np.array([r.normal()*.5,1,r.normal()*.5])),.5,1.))
    if s['pine'] and s['base']>.3:   # the snags of limbs the tree has shed, low on a tall pine
        for q in range(7): t=s['base']*(.45+.5*r.random()); a=r.random()*6.28; d=np.array([np.cos(a),.05,np.sin(a)]); l=.35+.9*r.random(); limb([tk(t),tk(t)+d*l],[s['rad']*.13,s['rad']*.04],3)
    limbs=[np.array(q,float) for q in(P,N,U)]+[np.array(T)]+[np.array(C,float)]
    # sprays: at the end of every twig a few crossed cards, standing out along it. Each clump is lit as one soft mass, and its underside is in its own shade
    P=[];N=[];U=[];T=[];C=[]; ax=lambda y:tk(np.clip(y/H,0,1)); 
    for (c,d,rr,sz) in AN:
        S=s['card']*sz*(.80+.42*r.random()); tint=r.random(); rad_=(c-ax(c[1]))*[1,0,1]; hh=np.clip((c[1]-yb)/(H-yb),0,1)
        for q in range(s['k']):
            dr=un(d*(1.0 if s['pine'] else .55)+r.normal(size=3)*(.55 if s['pine'] else .75)*[1,.7 if not s.get('flat') else .25,1]+np.array([0,.40 if s['pine'] else .25,0])); sd=un(np.cross(dr,r.normal(size=3))); z=S*(.85+.3*r.random()); b=c-dr*z*(.30 if s['pine'] else .42); ce=s['cells'][r.integers(len(s['cells']))]; u0,v0=(ce%4)*.25,(ce//4)*.25; fl=r.random()<.5; o=len(P); bow=np.cross(sd,dr)*z*.10
            for (i,j) in((-1,0),(1,0),(1,1),(-1,1)):
                p=b+sd*z*.5*i+dr*z*j+bow*(j-.5)*i; v=p-(c-np.array([0,.25*S,0])); nn=un(un(v)*.95+un(rad_+[0,.35*np.linalg.norm(rad_)+.2,0])*.55+np.array([0,.35,0])); P.append(p);N.append(nn); U.append((u0+(.004 if (i<0)!=fl else .246),v0+(.246 if j==0 else .004)))
                a=.30+.32*sm(-.5,.55,v[1]/S)+.24*np.clip(rr,0,1)+.18*hh; C.append((tint,j,0,np.clip(a,.25,1)))
            T+=[(o,o+1,o+2),(o,o+2,o+3)]
    return limbs,[np.array(q,float) for q in(P,N,U)]+[np.array(T)]+[np.array(C,float)]
if __name__=='__main__':
    buf=bytearray(); hdr={'kinds':[]}
    def put(n,a):
        a=np.ascontiguousarray(a)
        while len(buf)%4: buf.append(0)
        hdr[n]=[str(a.dtype),list(a.shape),len(buf)]; buf.extend(a.tobytes())
    for i,(nm,s) in enumerate(KIND.items()):
        for v in range(2 if nm in('loblolly','shortleaf','thicket') else 1):
            L,F=grow(nm,s,11+i*7+v*101); key=nm+('' if v==0 else '2'); hdr['kinds'].append(dict(n=key,H=s['H'],w=float(np.abs(F[0][:,[0,2]]).max()),r=s['rad'],h=float(F[0][:,1].max())))
            for part,(p,n,u,t,c) in(('limb',L),('leaf',F)):
                put(f'{key}.{part}.p',p.astype('<f4')); put(f'{key}.{part}.n',np.round(np.c_[n,0*n[:,:1]]*127).astype(np.int8)); put(f'{key}.{part}.u',u.astype('<f4')); put(f'{key}.{part}.i',t.astype('<u4')); q=c.copy(); q[:,0]=q[:,0]/2 if part=='limb' else q[:,0]; put(f'{key}.{part}.c',np.round(np.clip(q,0,1)*255).astype(np.uint8))
            print(key,'limb',len(L[3]),'leaf',len(F[3]),'top',round(F[0][:,1].max(),1),'reach',round(np.abs(F[0][:,[0,2]]).max(),1))
    h=json.dumps(hdr,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open(f'{O}/trees.bin','wb').write(struct.pack('<I',len(h))+h+bytes(buf)); print(len(buf)/1e6)
