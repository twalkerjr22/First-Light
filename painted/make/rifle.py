import numpy as np, math, pickle
PARTS=[]
def loft(rings,uv0=1.0,cap=True,mat='wood',col=None):
    n=len(rings[0]); P=np.concatenate(rings); F=[];U=[]
    L=[0]
    for a,b in zip(rings[:-1],rings[1:]): L.append(L[-1]+np.linalg.norm(a.mean(0)-b.mean(0)))
    for r in range(len(rings)-1):
        for i in range(n):
            j=(i+1)%n; F.append((r*n+i,r*n+j,(r+1)*n+j,(r+1)*n+i)); U.append([(L[r]*uv0,i/n),(L[r]*uv0,(i+1)/n),(L[r+1]*uv0,(i+1)/n),(L[r+1]*uv0,i/n)])
    if cap:
        for r,s in((0,1),(len(rings)-1,-1)):
            c=len(P); P=np.vstack([P,rings[r].mean(0)]); 
            for i in range(n): f=(r*n+(i+1)%n,r*n+i,c) if s>0 else (r*n+i,r*n+(i+1)%n,c); F.append(f); U.append([(0,0),(0,.1),(.05,.05)])
    PARTS.append(dict(P=P,F=F,uv=U,mat=mat,col=col)); return PARTS[-1]
def ring(z,yt,yb,w,n=20,e=.8,x=0):    # superellipse across the barrel line
    a=np.linspace(0,2*math.pi,n,endpoint=False)+math.pi/n; c,s=np.cos(a),np.sin(a); f=lambda v:np.sign(v)*np.abs(v)**e
    return np.c_[x+f(c)*w,(yt+yb)/2+f(s)*(yt-yb)/2,np.full(n,z)]
def cyl(z0,z1,r0,r1=None,x=0,y=0,n=14,mat='steel',bev=.0008):
    r1=r1 or r0; return loft([ring(z0,y+r0-bev,y-r0+bev,r0-bev,n,1,x),ring(z0+bev,y+r0,y-r0,r0,n,1,x),ring(z1-bev,y+r1,y-r1,r1,n,1,x),ring(z1,y+r1-bev,y-r1+bev,r1-bev,n,1,x)],mat=mat)
def box(x0,x1,y0,y1,z0,z1,mat='steel',b=.0012,e=.22):
    w=(x1-x0)/2; cx=(x0+x1)/2
    return loft([ring(z0,y1-b,y0+b,w-b,12,e,cx),ring(z0+b,y1,y0,w,12,e,cx),ring(z1-b,y1,y0,w,12,e,cx),ring(z1,y1-b,y0+b,w-b,12,e,cx)],mat=mat)
def pipe(pts,r,mat='steel',n=8,flat=1.0):
    pts=np.array(pts,float); R=[]
    for i,p in enumerate(pts):
        d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]; d/=np.linalg.norm(d); a=np.cross(d,[1,0,0]); 
        if np.linalg.norm(a)<.1: a=np.cross(d,[0,1,0])
        a/=np.linalg.norm(a); b=np.cross(d,a); q=np.linspace(0,2*math.pi,n,endpoint=False); R.append(p+np.outer(np.cos(q),a)*r+np.outer(np.sin(q),b)*r*flat)
    return loft(R,mat=mat)
S=[(-.335,-.052,-.176,.0185),(-.331,-.050,-.178,.0205),(-.25,-.047,-.158,.0225),(-.17,-.043,-.128,.0218),(-.115,-.0385,-.099,.0195),(-.08,-.036,-.086,.0178),(-.05,-.0335,-.0835,.0185),(-.022,-.024,-.082,.0215),(.0,-.016,-.078,.0235),(.06,-.012,-.068,.0242),(.14,-.010,-.060,.0238),(.22,-.008,-.054,.0225),(.31,-.007,-.0475,.0205),(.40,-.006,-.041,.0185),(.444,-.005,-.0385,.0175)]
z=np.array([s[0] for s in S]); zz=np.unique(np.r_[z,np.linspace(-.33,.44,44)]); I=lambda k:np.interp(zz,z,[s[k] for s in S])
from scipy.interpolate import PchipInterpolator as PC
J=lambda k:PC(z,[s[k] for s in S])(zz)
loft([ring(a,b,c,d,24,.78) for a,b,c,d in zip(zz,J(1),J(2),J(3))],2.2)
loft([ring(-.3405,-.054,-.174,.017,20,.8),ring(-.339,-.0515,-.1775,.0195,20,.8),ring(-.334,-.0515,-.1775,.0205,20,.8)],mat='steel')
def hg(z0,z1,r0,r1,yb):
    R=[]
    for t,k in((0,.93),(.02,1),(.5,1),(.98,1),(1,.93)):
        r=(r0+(r1-r0)*t)*k; a=np.linspace(-.25,math.pi+.25,18); o=np.c_[np.cos(a)*r,np.sin(a)*r-.001,np.full(18,z0+(z1-z0)*t)]; inn=o[::-1]*np.array([.7,.7,1])+np.array([0,-.004,0]); R.append(np.vstack([o,inn]))
    loft(R,2.2)
hg(.185,.436,.0205,.0178,0); hg(.452,.605,.0170,.0158,0)
cyl(.436,.452,.0192,mat='steel',y=-.006); cyl(.605,.614,.0165,mat='steel'); cyl(.15,.775,.0105,.0082); cyl(.773,.777,.0052,mat='bore')
cyl(.61,.735,.0098,y=-.0205); cyl(.735,.757,.0085,y=-.0205,n=8); box(-.006,.006,-.018,.0,.62,.63); box(-.0085,.0085,-.022,.004,.70,.728)
box(-.0062,.0062,.006,.016,.715,.752); box(-.0012,.0012,.014,.030,.728,.738); 
for s in(1,-1): loft([ring(.726,.018,.012,.0011,8,.4,s*.0065),ring(.732,.034,.012,.0013,8,.4,s*.0085),ring(.74,.034,.012,.0013,8,.4,s*.0085),ring(.746,.018,.012,.0011,8,.4,s*.0065)],mat='steel')
# receiver, bolt, clip opening
box(-.0185,.0185,-.026,.004,-.052,.185,e=.4,b=.003); box(-.0165,-.010,-.002,.0145,-.045,.175); box(.010,.0165,-.002,.0145,-.045,.175); box(-.0165,.0165,-.002,.0165,.135,.186); box(-.0165,.0165,-.006,.018,-.055,-.018,e=.62,b=.004)
cyl(-.02,.095,.0098,y=.005,mat='bright'); box(-.009,.009,-.006,.002,.02,.135,mat='bore'); box(-.012,-.004,.006,.0125,.055,.09,mat='bright')
pipe([(-.0205,-.0205,.63),(-.0205,-.021,.5),(-.0205,-.014,.36),(-.0225,-.006,.24),(-.0235,-.002,.16),(-.0225,.002,.10)],.0042); box(-.0245,-.0185,-.004,.010,.075,.175); pipe([(-.022,.004,.085),(-.033,.006,.079),(-.043,.009,.071)],.0046)
pipe([(-.0,-.0205,.61),(-.0,-.021,.45)],.004)
# rear sight
box(-.0125,.0125,.010,.024,-.05,-.022,e=.5,b=.002); loft([ring(-.043,.040,.020,.0085,12,.5),ring(-.0395,.041,.020,.0088,12,.5),ring(-.036,.040,.020,.0085,12,.5)],mat='steel')
for s in(1,-1):
    k=len(PARTS); cyl(0,.009,.0085,n=16); p=PARTS[k]['P']; PARTS[k]['P']=np.c_[s*(p[:,2]+.0125),p[:,1]+.021,p[:,0]-.036]; 
    if s<0: PARTS[k]['F']=[f[::-1] for f in PARTS[k]['F']]; PARTS[k]['uv']=[u[::-1] for u in PARTS[k]['uv']]
cyl(-.0425,-.0355,.0016,y=.0345,mat='bore',n=8,bev=.0002)
# trigger group
box(-.0125,.0125,-.088,-.075,-.045,.085); pipe([(0,-.084,.052),(0,-.104,.046),(0,-.113,.03),(0,-.1135,.008),(0,-.106,-.014),(0,-.094,-.034),(0,-.086,-.046)],.0052,flat=.35); pipe([(0,-.084,.004),(0,-.094,.0065),(0,-.1035,.013)],.0034,flat=.8); box(-.003,.003,-.1,-.086,.05,.056)
# sling swivels and web sling lying along the underside
pipe([(-.012,-.041,.405),(-.012,-.053,.408),(0,-.056,.409),(.012,-.053,.408),(.012,-.041,.405)],.0018); pipe([(-.013,-.150,-.245),(-.013,-.165,-.247),(0,-.168,-.248),(.013,-.165,-.247),(.013,-.150,-.245)],.0018)
sl=[(0,-.055,.408),(0,-.0615,.33),(0,-.070,.22),(0,-.081,.12),(0,-.0915,.07),(0,-.119,.03),(0,-.121,-.02),(0,-.126,-.08),(0,-.147,-.17),(0,-.167,-.247)]
R=[]
for i,p in enumerate(sl): p=np.array(p); R.append(np.array([p+[-.0155,.0012,0],p+[.0155,.0012,0],p+[.0155,-.0012,0],p+[-.0155,-.0012,0]]))
loft(R,3,mat='web')
pickle.dump(PARTS,open('rifle.pkl','wb'))
