# Which tree and which plant stands where. python3 relayout.py layout_base.json (from camp_layout.py) trees.bin OUT.json
# The trees in the camp keep the places Troy approved. Round it the woods are open underneath: tall trunks some way apart, a small tree here and there, and plants on the ground in patches, never everywhere (30 Dec).
# North of the parade ground the land climbs at once, the road goes up through a clearing that closes in, and Currahee itself is real ground under real trees.
import json,sys,struct,numpy as np
L=json.load(open(sys.argv[1])); b=open(sys.argv[2],'rb').read(); n=struct.unpack('<I',b[:4])[0]; KD=[k['n'] for k in json.loads(b[4:4+n])['kinds']]; r=np.random.default_rng(23); K=KD.index; out=[]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
near=lambda x,z:min([max(abs(x-h[0])-9,abs(z-h[1])-3.8) for h in L['huts']]+[max(abs(x-t[0]),abs(z-t[1]))-2.5 for t in L['tents']]+[max(abs(x-b[1])-(b[4] if abs(np.cos(b[3]))>.5 else b[5]),abs(z-b[2])-(b[5] if abs(np.cos(b[3]))>.5 else b[4])) for b in L['blds']]+[abs(z-20.1)-4]+[np.hypot(x-p[1],z-p[2])-1.5 for p in L['props'] if p[0]!='fence'])
put=lambda k,x,z,s=None:out.append([K(str(k)),round(float(x),2),round(float(z),2),round(float(r.random()*6.28),2),round(float(s or .86+.26*r.random()),3)])
PINE=['loblolly','loblolly2','shortleaf','shortleaf2']; HARD=['whiteoak','redoak','poplar','sweetgum','hickory']
# ---- the same lines as in main.js
W0,W1,Z1=-99,109,199; wob=lambda a:2.6*np.sin(a*.13)+1.6*np.sin(a*.31+2)
def road(z): u=np.maximum(0.,-z-20); return 1.5-.04*u+24*np.sin(u/44)*sm(20,90,u)
gap=lambda z:36-30.6*sm(44,150,-z)      # half the width of the clearing the road climbs through
def dist(x,z): return min(max(W0+wob(z)-x,x-W1-wob(z+40),z-Z1-wob(x),min(-44+3*np.sin(x*.09)+2*np.sin(x*.23)-z,abs(x-road(z))-gap(z))),   # how deep in the woods a place is
    max(abs(z-20.1)-7.4-.5*wob(x),-240-x,x-300),max(abs(x-133)-7.4-.5*wob(z),-60-z),np.hypot(x-112,z-20)-17-.6*wob(x+z))   # the main road and the highway run on through them, and the wood stands back from the gate
nz=lambda x,z,f,p:.5+.5*(np.sin(x*f+p)*np.cos(z*f*1.13+p*2)+.55*np.sin(x*f*2.3-z*f*1.7+p*3))/1.3    # patches
wire=lambda x,z:14.5<z<26.2   # kept clear for the power line
for t in L['trees']:
    k,x,z=t[:3]; d=near(x,z)
    if k<3: put(r.choice(['loblolly','shortleaf','poplar','redoak'] if d<5.2 else PINE+HARD),x,z)
    else: put(r.choice(['dogwood','sapling','laurel'],p=[.5,.3,.2]),x,z)
T=[(t[1],t[2]) for t in out]; far=lambda x,z,q,P:all((x-a)**2+(z-c)**2>q*q for a,c in P)
# ---- big trees as models: the first rows of the wood all round, and both sides of the road until it is out of sight
DEEP=17; B=[]; EDGE=12   # round the back of the camp a thinner belt of real trees does
def reach(x,z,d): return d<((DEEP if x>88 and z<60 else EDGE) if z>-44 or abs(x-road(z))>gap(z)+20 else 20)
for _ in range(120000):
    x,z=r.uniform(-124,164),r.uniform(-200,224); d=dist(x,z)
    if d<.6 or not reach(x,z,d) or wire(x,z): continue
    if z<-60 and abs(x-road(z))>gap(z)+20: continue
    q=(5.0+2.6*nz(x,z,.11,1.7))*(1. if d>4 else .92)
    if far(x,z,q,B) and far(x,z,4,T): B.append((x,z)); p=nz(x,z,.035,.6)+r.normal()*.18; put(r.choice(PINE+['hemlock'],p=[.28,.24,.24,.12,.12]) if p>.44 else r.choice(HARD,p=[.24,.26,.18,.14,.18]),x,z,.82+.36*r.random())
nb=len(out)
# small trees, here and there
S=[]
for _ in range(20000):
    x,z=r.uniform(-124,164),r.uniform(-200,224); d=dist(x,z)
    if d<-1.5 or not reach(x,z,d) or wire(x,z) or (z<-60 and abs(x-road(z))>gap(z)+18) or abs(x-road(z))<4.2 and z<20: continue
    if far(x,z,10.5+9*(1-nz(x,z,.08,4.)),S) and far(x,z,2.0,B): S.append((x,z)); put(r.choice(['dogwood','sapling','younghem'],p=[.42,.38,.20]),x,z,.7+.55*r.random())
ns=len(out)
# ---- what grows and lies on the ground, each in its own patches
def scatter(kind,cnt,lo,hi,f,ph,cut,sz,gapm,box=(-124,164,-200,224)):
    c=0; Q=[]
    for _ in range(cnt*60):
        if c>=cnt: break
        x,z=r.uniform(box[0],box[1]),r.uniform(box[2],box[3]); d=dist(x,z)
        if not lo<d<hi or wire(x,z) and d<3 or near(x,z)<(.2 if kind in('grass','cover','weed') else 1) or (z<20 and abs(x-road(z))<(3.3 if kind!='log' else 5.5)) or (z<-62 and abs(x-road(z))>gap(z)+17): continue
        if abs(x-129)<7 and 24<z<42 and kind not in('grass','forb','weed'): continue   # nothing in front of the board on the highway
        if -28<z<-24 or nz(x,z,f,ph)+.10*r.normal()<cut or not far(x,z,.8 if kind not in('grass','seedling','fern') else .35,B) or not far(x,z,gapm,Q): continue
        Q.append((x,z)); put(kind,x,z,sz[0]+(sz[1]-sz[0])*r.random()); c+=1
    return c
G=dict(cover=scatter('cover',1500,-.5,19,.12,2.7,.44,(.7,1.5),1.0),fern=scatter('fern',1750,.6,19,.19,1.,.50,(.8,1.7),.55),bush=scatter('bush',850,-1.8,18,.13,2.,.52,(.6,1.75),1.1),laurel=scatter('laurel',240,.5,18,.09,3.,.60,(.65,1.3),2.0),bramble=scatter('bramble',380,-2.2,18,.12,5.,.54,(.7,1.4),1.5),grass=scatter('grass',2300,-3.2,18,.17,7.,.48,(.6,1.5),.4),weed=scatter('weed',640,-3.6,14,.15,8.,.54,(.6,1.3),.6),forb=scatter('forb',1500,-2.5,18,.16,9.,.48,(.8,1.8),.5),seedling=scatter('seedling',1500,.5,19,.10,11.,.30,(.7,1.6),.8),log=scatter('log',66,2.5,17,.05,1.,.3,(.75,1.3),8),stump=scatter('stump',48,-1,16,.05,6.,.3,(.7,1.2),9),sticks=scatter('sticks',400,1,18,.08,2.5,.33,(.7,1.4),2.6),stones=scatter('stones',130,-4,17,.1,4.4,.5,(.6,1.5),2.5))
# the clearing beside the road: tall grass, weeds, brambles and a few bushes, thicker the higher you go
def verge(kind,cnt,a,cut,ph,sz):
    c=0
    for _ in range(cnt*40):
        if c>=cnt: break
        z=r.uniform(-168,-34); w=gap(z); q=r.uniform(a,1.)*w; x=road(z)+q*(1 if r.random()<.5 else -1)
        if q<3.4 or dist(x,z)>1 or nz(x,z,.16,ph)+.1*r.normal()+.10*sm(40,110,-z)<cut: continue
        put(kind,x,z,sz[0]+(sz[1]-sz[0])*r.random()); c+=1
verge('grass',620,.10,.60,2.,(.7,1.6)); verge('weed',240,.15,.62,4.,(.8,1.4)); verge('bramble',110,.35,.60,6.,(.8,1.5)); verge('bush',118,.30,.60,8.,(.8,1.9)); verge('forb',200,.12,.60,3.,(.9,1.7)); verge('stones',34,.10,.6,5.,(.6,1.5)); verge('sapling',14,.45,.5,1.,(.4,.8))
for z in np.arange(-118,-176,-7.5): z+=r.uniform(-2,2); out.append([K('roots'),round(float(road(z)),2),round(float(z),2),round(float(1.2*np.cos((-z-20)/44)*.4+r.normal()*.2),2),1.0])   # roots and stones worn out of the road itself, once it is under the trees
for z in np.arange(-70,-176,-4.5): put('stones',road(z)+r.choice([-1,1])*r.uniform(1.4,3.2),z+r.uniform(-1.5,1.5),.35+.5*r.random())
L['trees']=out; L['props']=[p for p in L['props'] if not (p[0]=='fence' and p[2]==-26 and p[1] in(-3.0,3.0))]   # the fence opens for the road
# ---- the woods behind: pictures of the same trees
M=[]; PK,HK=[0,1,2],[3,4,5,6]
def mid(x,z,dep,k=None,s=None):
    p=nz(x,z,.03,.6)+r.normal()*.20
    if k is None: k=int(r.choice(PK,p=[.44,.40,.16]) if p>.45 else r.choice(HK,p=[.30,.28,.22,.20]))
    M.append([k,round(float(x),1),round(float(z),1),round(float(s or .80+.36*r.random()),2),round(float(np.clip(.75-dep/40+.25*r.normal(),0,1)),2)])
for x in np.arange(-262,322,4.6):
    for z in np.arange(-238,268,4.6):
        a,c=x+r.uniform(-2,2),z+r.uniform(-2,2); d=dist(a,c); modelled=reach(a,c,d) and not(c<-60 and abs(a-road(c))>gap(c)+20) and -124<a<164 and -200<c<224
        if d<4 or modelled or (d>50 and c>-44) or (c>-44 and (a<-170 or a>205)): continue
        
        mid(a,c,d); 
        if d<60 and r.random()<(.25 if d<26 else .8): mid(a+2,c+1,d,int(r.choice([7,2],p=[.7,.3])),(.8+.7*r.random()) if d<26 else .55+.5*r.random())
# Currahee: every treetop on the face you see. The bare rock below the summit is left open
near_n=len(M)
for x in np.arange(-620,680,7.2):
    for z in np.arange(-520,-238,7.2):
        a,c=x+r.uniform(-3.2,3.2),z+r.uniform(-3.2,3.2)
        if abs(a-4)>1.5*(130-c): continue
        rk=((a-46)/40)**2+((c+452)/17)**2+.55*np.sin(a*.16+c*.21)+.4*np.sin(a*.37)
        if rk<1: continue
        mid(a,c,20,None,.72+.42*r.random())
M.sort(key=lambda m:(m[1]-4)**2+(m[2]-90)**2)   # nearest first, so that what stands behind is not painted twice
L['mid']=M; json.dump(L,open(sys.argv[3],'w'),separators=(',',':')); print(len(out),'models:',nb,'big,',ns-nb,'small,',len(out)-ns,'on the ground',G); print(len(M),'pictures, on the mountain',len(M)-near_n)
