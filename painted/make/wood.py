# The woods round Toccoa, grown: python3 wood.py OUT  ->  trees.bin (each kind: `limb` its wood, `leaf` its boughs or plants)
# Big trees stand tall and bare with the canopy high up; what grows beneath is a small tree here and there, bushes, laurel, ferns, brambles, tall grass and weeds; and what lies there is logs, stumps, sticks and stones.
import numpy as np,json,struct,sys
from grow import tube,un,sm
O=sys.argv[1]
KIND={  # H height, base where the crown begins, R reach, n limbs, card the length of a bough against its limb, cells, rad trunk, bark (bright, warm->grey), rag how uneven the limbs are
'loblolly':dict(H=27,base=.56,R=4.3,prof=lambda t:np.sin(np.pi*(.22+.74*t))**.75,n=30,up=.10,droop=.16,cells=(0,),rad=.36,bark=(1.02,.0),rag=.55,snag=9,w=.92,pine=1),
'loblolly2':dict(H=24,base=.47,R=3.9,prof=lambda t:np.sin(np.pi*(.24+.72*t))**.75,n=30,up=.06,droop=.20,cells=(0,1),rad=.31,bark=(1.05,.05),rag=.60,snag=10,w=.92,pine=1),
'shortleaf':dict(H=24.5,base=.50,R=3.5,prof=lambda t:(1-t)**.6*.9+.22*np.sin(np.pi*t),n=32,up=.05,droop=.18,cells=(1,),rad=.29,bark=(1.0,.05),rag=.50,snag=9,w=.92,pine=1),
'shortleaf2':dict(H=22,base=.32,R=3.6,prof=lambda t:(1-t)**.7*.9+.20*np.sin(np.pi*t),n=36,up=.03,droop=.22,cells=(1,0),rad=.27,bark=(1.0,.05),rag=.50,snag=6,w=.92,pine=1),
'hemlock':dict(H=19,base=.09,R=4.4,prof=lambda t:(1-t)**.80+.06,n=54,up=-.06,droop=.34,cells=(2,3),rad=.26,bark=(.92,.35),rag=.40,snag=3,w=.86,pine=1),
'whiteoak':dict(H=21,base=.36,R=6.2,prof=lambda t:np.sin(np.pi*(.24+.70*t))**.6,n=30,up=.42,droop=.06,cells=(4,5),rad=.44,bark=(1.10,.75),rag=.35,snag=3,w=.95,pine=0),
'redoak':dict(H=24,base=.44,R=5.2,prof=lambda t:np.sin(np.pi*(.24+.70*t))**.65,n=30,up=.48,droop=.04,cells=(4,5),rad=.37,bark=(.86,.75),rag=.38,snag=4,w=.95,pine=0),
'poplar':dict(H=28,base=.52,R=4.3,prof=lambda t:np.sin(np.pi*(.22+.72*t))**.7,n=30,up=.55,droop=.04,cells=(6,),rad=.36,bark=(1.05,.65),rag=.35,snag=3,w=.95,pine=0),
'sweetgum':dict(H=21,base=.36,R=4.0,prof=lambda t:(1-t)**.6*.9+.2*np.sin(np.pi*t),n=32,up=.32,droop=.08,cells=(6,7),rad=.27,bark=(.98,.65),rag=.38,snag=4,w=.95,pine=0),
'hickory':dict(H=23.5,base=.42,R=4.3,prof=lambda t:np.sin(np.pi*(.24+.70*t))**.66,n=30,up=.42,droop=.12,cells=(7,5),rad=.31,bark=(1.04,.7),rag=.35,snag=4,w=.95,pine=0),
'dogwood':dict(H=6.2,base=.26,R=2.7,prof=lambda t:np.sin(np.pi*(.30+.62*t))**.6,n=13,up=.16,droop=.08,cells=(7,),rad=.075,bark=(.95,.6),rag=.4,snag=0,w=.95,pine=0),
'sapling':dict(H=5.2,base=.22,R=1.6,prof=lambda t:np.sin(np.pi*(.34+.60*t))**.6,n=11,up=.45,droop=.05,cells=(4,6,7),rad=.038,bark=(.9,.6),rag=.45,snag=0,w=.95,pine=0),
'younghem':dict(H=3.8,base=.06,R=1.5,prof=lambda t:(1-t)**.85+.06,n=20,up=.0,droop=.25,cells=(2,3),rad=.04,bark=(.9,.3),rag=.35,snag=0,w=.95,pine=1)}
class Mesh:
    def __init__(s): s.P,s.N,s.U,s.T,s.C=[],[],[],[],[]
    def tube(s,pts,rad,n,c,vr=1): p,nn,u,t=tube(pts,rad,n,len(s.P),0,vr); s.P+=p; s.N+=nn; s.U+=u; s.T+=t; s.C+=[c]*len(p)
    def strip(s,pts,side,wid,cell,nrm,cols):   # one painted bough: a ribbon along pts, the picture's foot at its beginning
        o=len(s.P); m=len(pts)-1; u0,v0=(cell%4)*.25,(cell//4)*.25; fl=s.flip.random()<.5
        for i,p in enumerate(pts):
            for e in(-1,1): s.P.append(p+side[i]*wid*.5*e); s.N.append(nrm[i] if np.ndim(nrm)==2 else nrm); s.U.append((u0+(.003 if (e<0)!=fl else .247),v0+.247-(.244*i/m))); s.C.append(cols[i])
            if i: a=o+2*i-2; s.T+=[(a,a+1,a+3),(a,a+3,a+2)]
    def out(s): return [np.array(q,float).reshape(-1,k) for q,k in((s.P,3),(s.N,3),(s.U,2))]+[np.array(s.T,int).reshape(-1,3)]+[np.array(s.C,float).reshape(-1,4)]
def tree(s,seed):
    r=np.random.default_rng(seed); W,F=Mesh(),Mesh(); F.flip=r; H,R=s['H'],s['R']; yb=H*s['base']; big=s['rad']>.1; bk=lambda ao:(s['bark'][0],0,s['bark'][1],ao)
    ph=r.random(2)*6; tk=lambda t:np.array([np.sin(t*3+ph[0])*.007*H*t,H*t,np.cos(t*2.6+ph[1])*.007*H*t]); tt=np.r_[0,.012,.035,np.linspace(.09,.985,9)] if big else np.linspace(0,.985,7); tr=s['rad']*(np.r_[1.7,1.26,1.07,np.linspace(1,.10,9)**(.9 if s['pine'] else .8)] if big else np.linspace(1,.12,7))
    W.tube([tk(t)-np.array([0,.15*(i==0),0]) for i,t in enumerate(tt)],tr,9 if big else 5,bk(1.),max(1,round(s['rad']*6)))
    for k in range(s['n']):
        t=(k+.2+.6*r.random())/s['n']; y=yb+(H*.97-yb)*t; a=k*2.39996+r.normal()*.4; reach=R*s['prof'](t)*(1-s['rag']+(s['rag']*1.45)*r.random()); up=s['up']*(1+1.3*t*t)+r.normal()*.09; d=un(np.array([np.cos(a),up,np.sin(a)])); L=max(reach,.5*(H/20)**.5); o=tk(y/H); down=np.array([0,-1.,0])*s['droop']*L
        pt=lambda x:o+d*L*x+down*x**2.1; hh=np.clip((y-yb)/(H-yb),0,1); r0=s['rad']*(.32-.18*t)*(.6+.5*reach/R)
        if big or k%2==0: W.tube([pt(x) for x in(0,.35,.7)],[r0,r0*.7,r0*.35],4,bk(.8))
        side=un(np.cross(d,[0,1,0])); top=un(np.cross(side,d)); ce=lambda:s['cells'][r.integers(len(s['cells']))]; tint=r.random()
        def bough(x0,x1,ang,roll,wid):   # a bough from x0 to x1 of the limb's length, swung sideways by ang and rolled about its own line
            m=3; dd=un(d*np.cos(ang)+side*np.sin(ang)); b=pt(x0); l=L*(x1-x0); ps=[b+dd*l*j/m-np.array([0,1,0])*s['droop']*l*(j/m)**2.2*1.1 for j in range(m+1)]; sd=un(np.cross(dd,top)); sd=un(sd*np.cos(roll)+top*np.sin(roll)); u_=un(np.cross(sd,dd)); u_=u_ if u_[1]>=0 else -u_
            nn=[]; cc=[]
            for j,p in enumerate(ps): rad_=(p-tk(np.clip(p[1]/H,0,1)))*[1,0,1]; nn.append(un(u_*.55+un(rad_+1e-6)*.45*min(1,j/m+.3)+np.array([0,.45,0]))); cc.append((tint,j/m,0,np.clip(.36+.26*j/m+.18*np.linalg.norm(rad_)/R+.18*hh,.25,1)))
            F.strip(ps,[sd]*(m+1),wid,ce(),np.array(nn),cc)
        wl=s['w']*(.85 if L>2 else 1.0); full=max(L*1.0,1.0*(H/20)**.5); 
        bough(.12,1.10,0,r.normal()*.28,full*wl); bough(.22,1.06,r.normal()*.12,(1 if r.random()<.5 else -1)*(.95+.35*r.random()),full*wl*.86)
        if L>1.7*(H/20)**.5:
            for e in(1,-1): bough(.18+.14*r.random(),.86+.12*r.random(),e*(.55+.25*r.random()),r.normal()*.55,full*.62)
            if not s['pine']: bough(.40,1.08,r.normal()*.5,r.normal()*1.2,full*.6)
    for q in range(4):   # the leader
        a=q*1.571+r.random(); d=un(np.array([np.cos(a)*.55,1,np.sin(a)*.55])); L=1.6*(H/22)**.7*(1. if s['pine'] else 1.25); b=tk(.93); sd=un(np.cross(d,[np.cos(a),0,np.sin(a)])); F.strip([b,b+d*L*.5,b+d*L],[sd]*3,L*.8,s['cells'][0],un(np.array([np.cos(a)*.6,.8,np.sin(a)*.6])),[(r.random(),.5,0,.85)]*3)
    for q in range(s['snag']): t=s['base']*(.35+.6*r.random()); a=r.random()*6.28; d=np.array([np.cos(a),.02-.12*r.random(),np.sin(a)]); l=.4+1.3*r.random(); W.tube([tk(t),tk(t)+d*l],[s['rad']*.11,s['rad']*.03],3,bk(.9))
    return W.out(),F.out()
def plant(nm,seed):
    r=np.random.default_rng(seed); W,F=Mesh(),Mesh(); F.flip=r; U=np.array([0,1.,0])
    def fr(b,a,l,w,cell,rise,arch,m=3,tint=None,face=None):   # a stem out from b at bearing a, rising then bending over
        d=np.array([np.cos(a),0,np.sin(a)]); ps=[b+d*l*(np.cos(rise)*x+arch*.35*x*x)+U*l*(np.sin(rise)*x-arch*x**2.2) for x in np.linspace(0,1,m+1)]; sd=np.array([-d[2],0,d[0]]) if face is None else np.array([np.cos(face),0,np.sin(face)]); ti=r.random() if tint is None else tint
        F.strip(ps,[sd]*(m+1),w,cell,un(d*.35+U),[(ti,j/m,0,.42+.5*j/m) for j in range(m+1)])
    Z=np.zeros(3)
    if nm=='fern':
        for k in range(11): fr(Z,k*2.4+r.normal()*.2,.72+.34*r.random(),.36,8,1.05-.05*k+r.normal()*.08,.42+.15*r.random(),4)
    elif nm=='bush':   # low and twiggy
        for k in range(22): a=k*2.4; b=np.array([np.cos(a),0,np.sin(a)])*(.20+.55*r.random())+np.array([0,.35*r.random()*(k%3==0),0]); fr(b,a+r.normal()*.3,.80+.70*r.random(),.80,9,.75+.65*r.random(),.10,2,face=r.random()*3.14 if k%2 else None)
        for k in range(6): a=r.random()*6.28; W.tube([Z,np.array([np.cos(a)*.4,.7,np.sin(a)*.4])],[.012,.005],3,(.9,0,.5,.7))
    elif nm=='laurel':   # head high, dense, dark
        for k in range(26): a=k*2.4; h=.15+1.25*(k/26); q=.55*np.sin(np.pi*(.25+.6*k/26)); fr(np.array([np.cos(a)*q*.7,h,np.sin(a)*q*.7]),a+r.normal()*.3,.95+.3*r.random(),.82,10,.35+.8*k/26+r.normal()*.15,.12,2,face=r.random()*3.14 if k%3==0 else None)
        for k in range(7): a=k*.9; W.tube([Z,np.array([np.cos(a)*.35,.7,np.sin(a)*.35]),np.array([np.cos(a)*.6,1.5,np.sin(a)*.6])],[.03,.02,.008],3,(.9,0,.4,.7))
    elif nm=='bramble':
        for k in range(12): fr(np.array([r.normal()*.45,0,r.normal()*.45]),k*2.4,1.15+.4*r.random(),1.35,11,.70+.4*r.random(),.34,3,face=r.random()*3.14 if k%2 else None)
    elif nm=='grass':
        for k in range(6): fr(np.array([r.normal()*.10,-.02,r.normal()*.10]),r.random()*6.28,.62+.32*r.random(),.72,12,1.32+.15*r.random(),.05,2,face=k*.524)
    elif nm=='weed':
        for k in range(5): fr(np.array([r.normal()*.10,-.02,r.normal()*.10]),r.random()*6.28,.80+.35*r.random(),.78,13,1.36+.12*r.random(),.04,2,face=k*.628)
    elif nm=='forb':   # broad weeds
        for k in range(9): fr(np.array([r.normal()*.30,-.02,r.normal()*.30]),r.random()*6.28,.42+.30*r.random(),.56,15,1.25+.2*r.random(),.10,2,face=k*.524)
    elif nm=='cover':   # low creeping leaves, ankle high, that run together into a mat
        for k in range(17):
            a=k*2.4; q=1.15*np.sqrt((k+.5)/17)*(.8+.4*r.random()); c=np.array([np.cos(a)*q,.03+.13*r.random(),np.sin(a)*q]); s=.24+.20*r.random(); b=r.random()*6.28; d=np.array([np.cos(b),r.normal()*.22,np.sin(b)]); sd=un(np.cross(d,U)); F.strip([c-d*s*.5,c+U*.02,c+d*s*.5],[sd]*3,s,14 if k%3 else 15,U,[(r.random(),.5,0,.62+.3*r.random())]*3)
    elif nm=='seedling':   # little trees of one or two years, scattered over the leaf litter
        for k in range(4):
            c=np.array([r.normal()*.55,0,r.normal()*.55]); h=.10+.28*r.random(); s=.26+.24*r.random(); a=r.random()*6.28; d=np.array([np.cos(a),r.normal()*.18,np.sin(a)]); sd=un(np.cross(d,U)); W.tube([c,c+U*h],[.005,.003],3,(.9,0,.4,.8)); t=r.random(); F.strip([c+U*h-d*s*.5,c+U*(h+.02),c+U*h+d*s*.5],[sd]*3,s,14,U,[(t,.6,0,.85)]*3)
            F.strip([c+U*h*.6-sd*s*.35,c+U*h*.6+sd*s*.35],[d]*2,s*.7,14,U,[(t,.3,0,.65)]*2)
    elif nm=='log':
        a=[np.array([x,.17+.04*np.sin(x*1.7),.10*np.sin(x*.9)]) for x in np.linspace(-2.6,2.6,7)]; W.tube(a,[.20,.215,.21,.20,.185,.17,.15],9,(.72,0,.7,.85),2)
        for e,q,rd in((-1,a[0],.20),(1,a[-1],.15)):   # its sawn or broken ends
            o=len(W.P); W.P.append(q); W.N.append(np.array([e,0,0.])); W.U.append((.5,.5)); W.C.append((1.5,0,.2,.8))
            for j in range(10): b=j/9*6.283; W.P.append(q+np.array([0,np.cos(b),np.sin(b)])*rd); W.N.append(np.array([e,0,0.])); W.U.append((.5+.02*np.cos(b),.5+.02*np.sin(b))); W.C.append((1.5,0,.2,.8))
            for j in range(9): W.T+=[(o,o+1+j,o+2+j)]
        for x,sg in((-1.2,1),(.6,-1),(1.5,1)): W.tube([np.array([x,.2,0]),np.array([x+.3,.55,sg*.5])],[.05,.02],4,(.75,0,.7,.9))
        for k in range(5): fr(np.array([-2.2+k*1.05,.05,.24*(1 if k%2 else -1)]),1.57*(1 if k%2 else -1),.55,.30,8,.9,.35,3)
    elif nm=='stump':
        W.tube([np.array([0,-.1,0]),np.array([0,.08,0]),np.array([0,.25,0]),np.array([.01,.52,0])],[.46,.34,.28,.26],10,(.80,0,.7,.9),2); o=len(W.P); W.P.append(np.array([.01,.52,0])); W.N.append(U); W.U.append((.5,.5)); W.C.append((1.7,0,.1,.95))
        for j in range(11): b=j/10*6.283; W.P.append(np.array([.01+np.cos(b)*.26,.52,np.sin(b)*.26])); W.N.append(U); W.U.append((.5+.02*np.cos(b),.5+.02*np.sin(b))); W.C.append((1.7,0,.1,.95))
        for j in range(10): W.T+=[(o,o+1+j,o+2+j)]
        for k in range(4): fr(np.array([np.cos(k*1.7)*.36,0,np.sin(k*1.7)*.36]),k*1.7,.5,.28,8,1.0,.4,3)
    elif nm=='sticks':
        for k in range(5): c=np.array([r.normal()*.8,.03,r.normal()*.8]); a=r.random()*6.28; l=.7+1.5*r.random(); d=np.array([np.cos(a),0,np.sin(a)]); n=np.array([-d[2],0,d[0]]); w=.022*(.6+r.random()); W.tube([c-d*l*.5,c+n*.06*l+U*.03,c+d*l*.5+U*.05],[w,w*.8,w*.4],4,(.85,0,.75,.9)); W.tube([c+n*.06*l+U*.03,c+n*.35*l+d*.25*l+U*.08],[w*.6,w*.25],3,(.85,0,.75,.9))
    elif nm=='stones':
        for k in range(5):
            c=np.array([r.normal()*.55,0,r.normal()*.55]); s=(.12+.26*r.random()**1.6)*np.array([1.2,.62,.95])*(.8+.4*r.random(3)); o=len(W.P); n1,n2=9,5; g=r.normal(size=(3,3))*.16
            for i in range(n2+1):
                for j in range(n1+1): th=i/n2*np.pi; f=j/n1*6.283; v=np.array([np.sin(th)*np.cos(f),np.cos(th),np.sin(th)*np.sin(f)]); q=v+np.sin(v@g*9)*.16; W.P.append(c+q*s+U*s[1]*.25); W.N.append(un(v/s)); W.U.append((.3+j*.012,.4+i*.012)); W.C.append((1.36,0,.9,.55+.45*(v[1]*.5+.5)))
            for i in range(n2):
                for j in range(n1): b=o+i*(n1+1)+j; W.T+=[(b,b+1,b+n1+2),(b,b+n1+2,b+n1+1)]
    elif nm=='roots':   # roots that cross the path, worn bare
        for k in range(6): z=k*.42-1.1+r.normal()*.1; ps=[np.array([x,.045+.022*np.sin(x*2.3+k)-(.09 if abs(x)>1.5 else 0),z+.16*np.sin(x*1.6+k*2)+x*.10*r.normal()]) for x in np.linspace(-1.9,1.9,8)]; w=.030+.032*r.random(); W.tube(ps,[w*.5,w,w,w*.95,w*.9,w*.8,w*.6,w*.3],5,(1.5,0,.3,.95))
    return W.out(),F.out()
PL=['cover','fern','bush','laurel','bramble','grass','weed','forb','seedling','log','stump','sticks','stones','roots']
if __name__=='__main__':
    buf=bytearray(); hdr={'kinds':[]}
    def put(n,a):
        a=np.ascontiguousarray(a)
        while len(buf)%4: buf.append(0)
        hdr[n]=[str(a.dtype),list(a.shape),len(buf)]; buf.extend(a.tobytes())
    for i,nm in enumerate(list(KIND)+PL):
        L,F=tree(KIND[nm],31+i*7) if nm in KIND else plant(nm,900+i); A=np.concatenate([q[0] for q in(L,F) if len(q[0])]); hdr['kinds'].append(dict(n=nm,H=KIND[nm]['H'] if nm in KIND else 0,w=float(np.abs(A[:,[0,2]]).max()),r=KIND[nm]['rad'] if nm in KIND else dict(log=.3,stump=.3,laurel=.35).get(nm,0),h=float(A[:,1].max()),low=int(nm in PL)))
        for part,(p,n,u,t,c) in(('limb',L),('leaf',F)):
            if not len(t): continue
            put(f'{nm}.{part}.p',p.astype('<f4')); put(f'{nm}.{part}.n',np.round(np.c_[n,0*n[:,:1]]*127).astype(np.int8)); put(f'{nm}.{part}.u',u.astype('<f4')); put(f'{nm}.{part}.i',t.astype('<u4')); q=c.copy(); q[:,0]=q[:,0]/2 if part=='limb' else q[:,0]; put(f'{nm}.{part}.c',np.round(np.clip(q,0,1)*255).astype(np.uint8))
        print(nm,'limb',len(L[3]),'leaf',len(F[3]),'top',round(A[:,1].max(),1),'reach',round(np.abs(A[:,[0,2]]).max(),1))
    h=json.dumps(hdr,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open(f'{O}/trees.bin','wb').write(struct.pack('<I',len(h))+h+bytes(buf)); print(len(buf)/1e6)
