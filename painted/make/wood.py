# The woods round Toccoa, grown: python3 wood.py OUT  ->  trees.bin (each kind: `limb` its wood, `leaf` its boughs or plants)
# Big trees stand tall and bare with the canopy high up; what grows beneath is a small tree here and there, bushes, laurel, ferns, brambles, tall grass and weeds; and what lies there is logs, stumps, sticks and stones.
import numpy as np,json,struct,sys
from grow import tube,un,sm
O=sys.argv[1]
DIM=np.load('/home/claude/w/troy/puff_dim.npy'); FOOT=np.load('/home/claude/w/troy/puff_foot.npy'); G5=5; CE=1/G5
# The four trees of Troy's picture (troy/src.png; its pieces are cut by troy/puffs.py): the tall pine, the broad oak, the slim young tree and the smaller oak. Every tree in the wood is one of the four, at its own size. H height, base where the crown begins, R half its width, rad trunk
T4=dict(pine=dict(form='pine',cells=(0,1,2,3,4),low=(5,6),tuft=(7,8,9),core=13),
 oak=dict(form='broad',cells=(11,12,13,14,14),dark=(24,24,12),n=84,puff=.180,fork=.32,lobe=.37,main=10,rings=[(.18,.70,5),(.46,.86,5),(.74,.58,4),(.97,.12,1)]),
 young=dict(form='broad',cells=(16,17,18,19),dark=(19,24,19),n=62,puff=.120,fork=.30,lobe=.33,main=9,core=.10,steep=1.55,bend=.036,rings=[(.10,.58,4),(.30,.82,5),(.54,.64,4),(.78,.36,3),(.99,.04,1)]),
 oak2=dict(form='broad',cells=(20,21,22,23),dark=(24,23),n=72,puff=.185,fork=.33,lobe=.38,main=8,rings=[(.16,.74,4),(.48,.72,4),(.80,.44,3),(.98,.06,1)]))
# full-grown pines stand a third again as tall as the broad trees round them, bare for a third or more of their height
KIND={
'loblolly':dict(T4['pine'],H=28.5,base=.40,R=5.0,rad=.58,n=42),
'loblolly2':dict(T4['pine'],H=26,base=.34,R=4.9,rad=.53,n=44),
'shortleaf':dict(T4['pine'],H=26.5,base=.43,R=4.4,rad=.49,n=38),
'shortleaf2':dict(T4['pine'],H=24.5,base=.32,R=4.7,rad=.48,n=44),
'hemlock':dict(T4['pine'],H=22.5,base=.30,R=4.5,rad=.43,n=44),
'whiteoak':dict(T4['oak'],H=18.5,base=.27,R=7.0,rad=.52),
'redoak':dict(T4['oak2'],H=17,base=.30,R=5.6,rad=.42),
'poplar':dict(T4['young'],H=20,base=.29,R=4.7,rad=.29),
'sweetgum':dict(T4['young'],H=17,base=.26,R=4.2,rad=.25),
'hickory':dict(T4['oak'],H=20,base=.32,R=6.3,rad=.46),
'dogwood':dict(T4['oak2'],H=6.4,base=.24,R=2.4,rad=.095,n=22,puff=.27),
'sapling':dict(T4['young'],H=5.4,base=.20,R=1.7,rad=.05,n=17,puff=.26),
'younghem':dict(T4['pine'],H=6.2,base=.10,R=1.7,rad=.075,n=20)}
class Mesh:
    def __init__(s): s.P,s.N,s.U,s.T,s.C,s.O=[],[],[],[],[],[]
    def tube(s,pts,rad,n,c,vr=1): p,nn,u,t=tube(pts,rad,n,len(s.P),0,vr); s.P+=p; s.N+=nn; s.U+=u; s.T+=t; s.C+=[c]*len(p)
    def strip(s,pts,side,wid,cell,nrm,cols):   # one painted bough: a ribbon along pts, the picture's foot at its beginning
        o=len(s.P); m=len(pts)-1; u0,v0=(cell%4)*.25,(cell//4)*.25; fl=s.flip.random()<.5
        for i,p in enumerate(pts):
            for e in(-1,1): s.P.append(p+side[i]*wid*.5*e); s.N.append(nrm[i] if np.ndim(nrm)==2 else nrm); s.U.append((u0+(.003 if (e<0)!=fl else .247),v0+.247-(.244*i/m))); s.C.append(cols[i])
            if i: a=o+2*i-2; s.T+=[(a,a+1,a+3),(a,a+3,a+2)]
    def rect(s,cell):   # where a piece lies in the picture of pieces
        w,h=DIM[cell]; u0,v0=(cell%G5)*CE,(cell//G5)*CE; m=7/2048; a=u0+CE-m-w*CE if cell<7 else u0+CE/2-w*CE/2; b=v0+CE/2-h*CE/2; return a,1-(b+h*CE),a+w*CE,1-b,h/w
    def quad(s,P4,n4,uv,c4,o4): o=len(s.P); s.P+=P4; s.N+=n4; s.U+=uv; s.C+=c4; s.O+=o4; s.T+=[(o,o+1,o+2),(o,o+2,o+3)]
    def puff(s,c,wid,cell,nrm,ao,r,tilt=.22,tall=1.):   # a clump that turns to face you
        a,b,c_,d,q=s.rect(cell); hw,hh=wid/2,wid*q*tall/2; t=r.normal()*tilt; ct,st=np.cos(t),np.sin(t); K=[(-hw,-hh),(hw,-hh),(hw,hh),(-hw,hh)]; uv=[(a,b),(c_,b),(c_,d),(a,d)]
        if r.random()<.5: uv=[uv[1],uv[0],uv[3],uv[2]]
        ti=r.random(); s.quad([c]*4,[nrm]*4,uv,[(ti,(y/hh+1)/2,0,np.clip(ao*(.80+.20*y/hh),.12,1)) for x,y in K],[(x*ct-y*st,x*st+y*ct,1.) for x,y in K])
    def bough(s,o_,d,L,roll,cell,ao,r,k=1.):   # a whole bough as he painted it, its foot on the trunk
        a,b,c_,e,q=s.rect(cell); h=L*q*k; f=FOOT[cell]; sd=un(np.cross(d,[0,1,0])); up=un(np.cross(sd,d)); up=up*np.cos(roll)+sd*np.sin(roll); lo,hi=-(1-f)*h,f*h; nn=un(d*.35+np.array([0,.85,0])+up*.25); ti=r.random(); K=[(0,lo),(L,lo),(L,hi),(0,hi)]
        s.quad([o_+d*x+up*y for x,y in K],[un(nn+d*(x/L-.3)*.5) for x,y in K],[(c_,b),(a,b),(a,e),(c_,e)],[(ti,x/L,0,np.clip(ao*(.62+.38*x/L)*(.86+.14*(y>0)),.12,1)) for x,y in K],[(0,0,0.)]*4)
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
def roots(W,rad,bk,r,n=5):
    for k in range(n): a=k/n*6.283+r.normal()*.25; d=np.array([np.cos(a),0,np.sin(a)]); l=rad*(1.9+1.1*r.random()); W.tube([d*rad*.55+[0,rad*1.5,0],d*rad*1.15+[0,rad*.55,0],d*(rad+l*.45)+[0,rad*.12,0],d*(rad+l)+[0,-rad*.25,0]],[rad*.42,rad*.36,rad*.22,rad*.10],5,bk(.9))
# ---- wood that has grown: every trunk and limb runs along a curve, is widest where it leaves its parent and starts deep inside it, and is darker where the crown shuts out the sky
def crom(K,m):   # a smooth curve through a few points
    K=np.array(K,float); K=np.r_[[2*K[0]-K[1]],K,[2*K[-1]-K[-2]]]; o=[]
    for t in np.asarray(m): u=t*(len(K)-3); i=min(int(u),len(K)-4); f=u-i; a,b,c,d=K[i:i+4]; o.append(.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3))
    return np.array(o)
def wood(W,pts,rad,n,ao,whole=False):   # bark goes round and along at one scale, whatever the thickness. ao(p,normal): 1 in the open, less inside the crown
    pts=np.array(pts); o=len(W.P); l=0; e=un(np.cross(un(pts[min(1,len(pts)-1)]-pts[0]),[0,0,1.] if abs(un(pts[-1]-pts[0])[2])<.85 else [1.,0,0])); ci=2*np.pi*float(np.mean(rad))/1.05; ci=max(1,round(ci)) if whole else max(ci,.16); u0=(abs(pts[0][0]*3.1+pts[-1][2]*1.7))%1
    for i,p in enumerate(pts):
        d=un(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]); e=un(e-d*(e@d)); f=np.cross(d,e); l+=np.linalg.norm(p-pts[i-1]) if i else 0
        for j in range(n+1): q=j/n*2*np.pi; v=e*np.cos(q)-f*np.sin(q); W.P.append(p+v*rad[i]); W.N.append(v); W.U.append((u0+j/n*ci,l*.34)); k=ao(p,v); W.C.append((k,0,0,.40+.60*k))
        if i:
            for j in range(n): b=o+(i-1)*(n+1)+j; W.T+=[(b,b+1,b+n+2),(b,b+n+2,b+n+1)]
def buttress(W,tk0,rad,r,ao,n=5):   # the flare of the roots
    a0=r.random()*6.28
    for k in range(n): a=a0+k/n*6.283+r.normal()*.25; d=np.array([np.cos(a),0,np.sin(a)]); l=rad*(1.7+1.2*r.random()); wood(W,[tk0+d*rad*.42+[0,rad*2.1,0],tk0+d*rad*.98+[0,rad*.75,0],tk0+d*(rad+l*.42)+[0,rad*.16,0],tk0+d*(rad+l)+[0,-rad*.45,0]],[rad*.40,rad*.40,rad*.24,rad*.09],5,ao)
def ttree(s,seed):
    r=np.random.default_rng(seed); W,F=Mesh(),Mesh(); F.flip=r; H,R=s['H'],s['R']; yb=H*s['base']; big=s['rad']>.12; rad=s['rad']; U=np.array([0,1.,0]); a0=r.random()*6.28; la=np.array([np.cos(a0),0,np.sin(a0)]); lb=np.array([-la[2],0,la[0]]); pine=s['form']=='pine'
    b_=s.get('bend',.028)*H; K=[np.zeros(3),la*b_*.25+lb*b_*.10+U*H*.22,la*b_*.95-lb*b_*.18+U*H*.50,la*b_*.55-lb*b_*.42+U*H*.77,la*b_*.85+U*H]; tk=lambda t:crom(K,[np.clip(t,0,1)])[0]   # an easy S, never plumb
    def wao(p,v):   # what light gets to the wood: a little less at the ground, full on the bare trunk, little inside and under the crown, least on the underside of a limb
        y=p[1]; g=.60+.40*sm(0,.10*H if big else .15*H,y); ins=sm(yb-.05*H,yb+.10*H,y+max(0,np.hypot(*(p-tk(min(1,y/H)))[[0,2]])-R*.55)*-.6); return float(np.clip(g*(1-(.50 if pine else .46)*ins)*(1-.16*ins*(v[1]<0)*abs(v[1])),.36,1))
    if pine:
        tt=np.r_[0,.010,.030,.065,.12,np.linspace(.20,.97,7)] if big else np.linspace(0,.96,6); tr=rad*(np.r_[1.62,1.34,1.17,1.07,1.0,np.linspace(.95,.09,7)] if big else np.linspace(1.2,.15,6)); wood(W,[tk(t)-U*.30*(i==0) for i,t in enumerate(tt)],tr,9 if big else 5,wao,True)
        if big: buttress(W,tk(0),rad,r,wao)
        n=s['n']; ys=np.sort((np.arange(n)+r.uniform(.0,1.25,n))/n)**.92   # up the trunk in a spiral, at no regular step
        for k in range(n):
            t=min(ys[k],.985); y=yb+(H*.95-yb)*t; o_=tk(y/H); prof=min(1.,(1-t)*1.50+.10)*(.80+.20*np.sin(np.pi*min(1,t*2.2+.22))); L=R*prof*(.76+.42*r.random()); a=k*2.39996+r.normal()*.33
            pit=np.radians((-20+8*r.random()) if t<.26 else (-11+8*r.random())*(1-sm(.26,.62,t))+sm(.26,.62,t)*4 if t<.62 else 6+30*sm(.62,.97,t)+r.normal()*4); curl=(.16 if t<.3 else .07)*L; h=np.array([np.cos(a),0,np.sin(a)]); ax=lambda x:o_+(h*np.cos(pit)+U*np.sin(pit))*L*x+U*curl*x*x*x
            deep=.62+.38*sm(.0,.55,t); ce=int(r.choice(s['low'] if t<.10 else s['cells'])); ti=r.random(); roll=r.normal()*.16; X=(0,.52,1.); side=np.array([-h[2],0,h[0]]); nn=lambda x:un(h*(.55+.35*x)+U*.62)
            def card(ce,up,wu,wd,k0,x1=1.):   # a painted bough laid along that line; up is the way its upper edge points, wd its lower edge
                a_,b__,c_,e,q=F.rect(ce); hh=L*x1*q; f=FOOT[ce]; o=len(F.P); vm=b__+(e-b__)*(1-f)
                for x in X:
                    p=ax(x*x1)
                    for w_,v_,ed in((-(1-f)*hh*wd[1],b__,wd[0]),(0,vm,U*0),(f*hh*wu[1],e,wu[0])): F.P.append(p+ed*abs(w_)); F.N.append(un(nn(x)+ed*.30)); F.U.append((c_+(a_-c_)*x,v_)); F.C.append((ti,x,0,float(np.clip(k0*deep*(.70+.36*x),.12,1)))); F.O.append((0,0,0.))
                for i in range(2):
                    for j in range(2): b=o+i*3+j; F.T+=[(b,b+3,b+4),(b,b+4,b+1)]
            tn=np.radians(25+r.normal()*4); s1=un(side*np.cos(tn+roll)-U*np.sin(tn+roll)); s2=un(-side*np.cos(tn-roll)-U*np.sin(tn-roll)); card(ce,0,(s1,1.15),(s2,1.15),1.0)   # a shallow roof of needles, its ridge along the branch
            u2=un(U*np.cos(roll*1.4)+side*np.sin(roll*1.4+.22)); card(int(r.choice(s['cells'])),0,(u2,.95),(-u2,.95),.94,.97)   # and one on edge through it, so that it has a thickness from where you stand
            F.puff(ax(.60)+U*L*.05,L*.70+.25*(H/22),int(r.choice(s['tuft'])),un(h+U*.9),.98*deep,r,.12,1.15)
            if big and k%2==0 and t<.8: wood(W,[o_-h*rad*(1-t)*.3,ax(.10),ax(.38),ax(.72)],np.array([.30,.215,.13,.045])*rad*(1.12-t),4,wao)
        for k in range(s['core'] if big else 5): t=.06+.80*(k+r.random()*.7)/(s['core'] if big else 5); y=yb+(H*.93-yb)*t; a=k*2.4+1.1; q=R*min(1,(1-t)*1.4+.08)*.20; F.puff(tk(y/H)+np.array([np.cos(a),0,np.sin(a)])*q,R*(.62-.34*t),int(r.choice((7,9,3,6))),un(np.array([np.cos(a),.5,np.sin(a)])),.36+.26*t,r,.4,1.35)   # the dark middle of the crown
        for q in range(3 if big else 2): a=q*2.1+r.random(); F.puff(tk(.955)+np.array([np.cos(a),0,np.sin(a)])*.03*R+U*H*(.012-.02*q),H*(.105-.012*q) if big else H*.24,10,un(np.array([np.cos(a)*.6,.9,np.sin(a)*.6])),1.,r,.07)
        for q in range(int(r.integers(2,5)) if big else 0): t=s['base']*(.52+.44*r.random()); a=a0+q*2.2+r.random(); d=np.array([np.cos(a),-.06-.14*r.random(),np.sin(a)]); l=.45+.85*r.random(); c=tk(t); wood(W,[c+d*rad*.5,c+d*(rad+l*.45),c+d*(rad+l)+U*.12*l+lb*.10],[rad*.17,rad*.10,rad*.035],4,wao)
        return W.out(),F.out(),np.array(F.O,'<f4')
    # ---- broad trees: the trunk forks into limbs, the limbs into twigs, and each limb carries its own head of leaves, light above and dark beneath, with sky and branches between
    fk=s['fork']; tt=np.r_[0,.012,.035,.075,.13,.20,fk-.03,fk+.07,fk+.18,.68,.86] if big else np.linspace(0,.85,6); tr=rad*(np.r_[1.72,1.38,1.18,1.06,1.0,.95,.92,.74,.54,.27,.09] if big else np.linspace(1.15,.15,6)); wood(W,[tk(t)-U*.30*(i==0) for i,t in enumerate(tt)],tr,10 if big else 5,wao,True)
    if big: buttress(W,tk(0),rad,r,wao)
    w0=s['puff']*H; LB=[]; a1=r.random()*6.28; cc=tk(.62)*[1,0,1]+U*(yb+(H-yb)*.42)
    for q,(yy,rr,m) in enumerate(s['rings'] if big else [(.30,.50,4),(.72,.34,3),(.98,.0,1)]):
        for k in range(m): a=a1+q*1.1+k/m*6.283+r.normal()*.18; e=rr*(1+r.normal()*.10); y=yb+(yy+r.normal()*.04)*(H-yb)*.93; LB.append(tk(min(1,y/H))*[1,0,1]+np.array([np.cos(a)*e*R,y,np.sin(a)*e*R]))
    np_=max(3,round(s['n']/len(LB))); lr=(s['lobe'] if big else .52)*R; dome=lambda p,v:un(un((p-cc)*[1,1.15,1]+1e-6)*.62+v*.42+U*.22)
    for q,c0 in enumerate(LB):
        ou=un((c0-cc)*[1,0,1]+1e-6); hi=np.clip((c0[1]-yb)/(H-yb),0,1); sz=lr*(.86+.30*r.random())*(1. if hi<.9 else .85)
        for k in range(np_):
            z=1-2*(k+.5)/np_; e=np.sqrt(1-z*z); a=k*2.39996+q; v=np.array([np.cos(a)*e,z*.74,np.sin(a)*e]); c=c0+(v*.62+ou*.08)*sz; dk=z<-.35; ce=int(r.choice(s['dark'] if dk and r.random()<.8 else s['cells'])); F.puff(c,w0*(.86+.36*r.random())*(1. if not dk else 1.05),ce,dome(c,un(v*[1,1.2,1]+ou*.3)),np.clip(.60+.30*z+.18*hi,.25,1),r)
    for k in range(int(s['n']*s.get('core',.16))): z=r.uniform(.12,.75); a=k*2.4+.7; e=.28*R*r.random()**.5; c=tk(.5)*[1,0,1]+np.array([np.cos(a)*e,yb+z*(H-yb),np.sin(a)*e]); F.puff(c,w0*1.10,int(r.choice(s['dark'])),dome(c,U*0),.30+.15*z,r)
    if big:
        st=s.get('steep',1.)
        for q,c0 in enumerate(LB):
            main=q<s['main']; hi=np.clip((c0[1]-yb)/(H-yb),0,1); t0=np.clip(fk*(.80+.24*r.random()) if q<s['rings'][0][2] else fk*(1.0+.16*r.random()) if main else (c0[1]/H)*.70,0,.78); c=tk(t0); ou=un((c0-c)*[1,0,1]+1e-6); trr=float(np.interp(t0,tt,tr)); D=np.linalg.norm(c0-c); o_=c+ou*trr*.32-U*trr*.25; end=c0-U*lr*.10
            wob=np.cross(ou,U)*r.normal()*.055*D; k1=o_+un(ou*.62+U*(.62*st))*D*.20; k2=o_*.52+end*.48+U*D*(.02*st-.055)+wob; k3=o_*.22+end*.78-U*D*.02-wob*.5
            x=np.array([0,.07,.15,.34,.56,.78,1.]) if main else np.array([0,.12,.40,.72,1.]); r0=trr*(.50 if q<s['rings'][0][2] else .44 if main else .34); P=crom([o_,k1,k2,k3,end],x); rr_=r0*(1-.86*x**.82); rr_=rr_*(1+.34*np.clip(1-x/.15,0,1)); wood(W,P,rr_,6 if main else 4,wao)   # the collar: widest where it leaves the trunk
            nt=3 if main and r.random()<.45 else 2 if main else 1
            for w_ in range(nt):   # the limb divides, and each twig ends inside its leaves
                xb=.50+.14*w_ if main else .55; b=crom([o_,k1,k2,k3,end],[xb])[0]; a=a1+q*1.7+w_*(6.283/nt)+r.normal()*.4; e2=c0+np.array([np.cos(a)*.62,.42*r.random()-.05,np.sin(a)*.62])*lr; rb=float(np.interp(xb,x,rr_)); m1=b*.5+e2*.5+un(end-b)*np.linalg.norm(e2-b)*.16+U*.02*D; wood(W,crom([b-un(e2-b)*rb*.4,m1,e2],[0,.18,.55,1.]),[rb*.86,rb*.60,rb*.40,rb*.10],4,wao)
                F.puff(e2+U*.02*H,w0*(.62+.12*r.random()),int(r.choice(s['cells'])),dome(e2,U*.4),.72+.2*hi,r)
                if w_==0: F.puff(b*.35+c0*.65-U*lr*.22,w0*(.62+.10*r.random()),int(r.choice(s['dark'])),dome(b,U*0),.50,r)
    return W.out(),F.out(),np.array(F.O,'<f4')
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
        L,F,O_=ttree(KIND[nm],31+i*7) if nm in KIND else (*plant(nm,900+i),None); A=np.concatenate([q[0] for q in(L,F) if len(q[0])]); hdr['kinds'].append(dict(n=nm,H=KIND[nm]['H'] if nm in KIND else 0,w=float((np.abs(A[:,[0,2]]).max(1)+(0 if O_ is None else np.r_[np.zeros(len(L[0])),np.abs(O_[:,0])])).max()),r=KIND[nm]['rad'] if nm in KIND else dict(log=.3,stump=.3,laurel=.35).get(nm,0),h=float((A[:,1]+(0 if O_ is None else np.r_[np.zeros(len(L[0])),O_[:,1]*O_[:,2]])).max()),low=int(nm in PL)))
        for part,(p,n,u,t,c) in(('limb',L),('leaf',F)):
            if not len(t): continue
            put(f'{nm}.{part}.p',p.astype('<f4')); put(f'{nm}.{part}.n',np.round(np.c_[n,0*n[:,:1]]*127).astype(np.int8)); put(f'{nm}.{part}.u',u.astype('<f4')); put(f'{nm}.{part}.i',t.astype('<u4')); q=c.copy(); q[:,0]=q[:,0]/2 if part=='limb' else q[:,0]; put(f'{nm}.{part}.c',np.round(np.clip(q,0,1)*255).astype(np.uint8))
        if O_ is not None: put(f'{nm}.leaf.o',O_)
        print(nm,'limb',len(L[3]),'leaf',len(F[3]),'top',round(A[:,1].max(),1),'reach',round(np.abs(A[:,[0,2]]).max(),1))
    h=json.dumps(hdr,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open(f'{O}/trees.bin','wb').write(struct.pack('<I',len(h))+h+bytes(buf)); print(len(buf)/1e6)
