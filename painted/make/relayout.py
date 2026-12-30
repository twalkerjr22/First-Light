# Which tree stands where. python3 relayout.py STREET_TEST_layout.json trees.bin OUT.json
# The trees in the camp keep the places Troy approved in the street test. Round the camp the forest is one thick wall (his photograph of Camp Toccoa, 30 Dec): models along its edge with brush at their feet, then row on row of pictures.
# To the north it stands back beyond the drill field, low enough in the eye that Currahee rises clear over it.
import json,sys,struct,numpy as np
L=json.load(open(sys.argv[1])); b=open(sys.argv[2],'rb').read(); n=struct.unpack('<I',b[:4])[0]; KD=[k['n'] for k in json.loads(b[4:4+n])['kinds']]; r=np.random.default_rng(21); K=KD.index; out=[]
near=lambda x,z:min([max(abs(x-h[0])-9,abs(z-h[1])-3.8) for h in L['huts']]+[max(abs(x-t[0]),abs(z-t[1]))-2.5 for t in L['tents']]+[abs(z-20.1)-4]+[np.hypot(x-p[1],z-p[2])-1.5 for p in L['props'] if p[0]!='fence']); put=lambda k,x,z,s=None:out.append([K(str(k)),round(float(x),2),round(float(z),2),round(float(r.random()*6.28),2),round(float(s or .88+.24*r.random()),3)])
full=['loblolly','loblolly2','shortleaf','shortleaf2','virginia','whiteoak','redoak','poplar','sweetgum','hickory']; pf=[.15,.13,.13,.1,.1,.1,.1,.07,.07,.05]
for t in L['trees']:
    k,x,z=t[:3]; d=near(x,z)
    if k<3: put('tall' if d<5.2 else r.choice(full,p=pf),x,z)
    else: put(r.choice(['dogwood','youngpine','thicket'],p=[.45,.35,.2]),x,z)
W0,W1,Z1=-52,75,85   # the inside edge of the forest: west, east, south
wob=lambda a:2.6*np.sin(a*.13)+1.6*np.sin(a*.31+2)
edge=[(W0+wob(z),z) for z in np.arange(-62,Z1,6.4)]+[(W1+wob(z+40),z) for z in np.arange(-62,Z1,6.4)]+[(x,Z1+wob(x)) for x in np.arange(W0+4,W1-2,6.4)]
for x,z in edge:
    if 13<z<27.5: continue
    put(r.choice(full,p=pf),x+r.normal()*.8,z+r.normal()*.8)
    ix=np.sign(11-x) if abs(x-11)>55 else 0; iz=-1 if ix==0 else 0
    for _ in range(2): put(r.choice(['thicket','thicket2','dogwood','youngpine'],p=[.40,.36,.12,.12]),x+ix*(2.6+1.2*r.random())+r.normal()*1.9*(ix==0),z+iz*(2.6+1.2*r.random())+r.normal()*1.9*(ix!=0),.7+.4*r.random())
MOUTH=[(-46,-131),(-37,-133),(-28,-130),(-20,-133),(-11,-131),(-4,-134),(16,-133),(23,-131),(31,-134),(40,-131),(49,-133),(58,-130)]   # where the road goes in: real trees again, since you can walk up to them
for x,z in MOUTH:
    put(r.choice(full,p=pf),x,z); put(r.choice(['thicket','thicket2']),x+3.4+r.normal()*.5,z+2.2,.75+.3*r.random()); put(r.choice(['thicket','thicket2','dogwood','youngpine']),x+r.normal(),z+3.4,.7+.3*r.random())
L['trees']=out; M=[]
def mid(x,z,dep,brush=False):
    if 12.5<z<28 and abs(x-11)<150: return
    q=np.sin(x*.045+1)*np.cos(z*.05)+.40*r.normal(); k=7 if brush else int(r.choice([0,1,2],p=[.46,.36,.18])) if q>-.10 else int(r.choice([3,4,5,6],p=[.30,.28,.21,.21])); M.append([k,round(float(x),1),round(float(z),1),round(float((.75+.5*r.random()) if brush else .82+.32*r.random()),2),round(float(np.clip(1-dep/26+.25*r.normal(),0,1)),2)])
L["props"]=[p for p in L['props'] if not (p[0]=='fence' and p[1] in(-3.0,3.0))]   # the fence opens for the road
def road(z): u=max(0.,-z-20); t=min(1,max(0,(u-20)/70)); return 1.5-.04*u+15*np.sin(u/44)*t*t*(3-2*t)   # the road up Currahee: the same line as roadX in main.js
NZ=-134   # where the forest begins again beyond the drill field
dist=lambda x,z:max(W0+wob(z)-x,x-W1-wob(z+40),z-Z1-wob(x),NZ+4*np.sin(x*.05)-z)   # how deep into the forest a place is
for x in np.arange(-150,176,4.3):
    for z in np.arange(-232,150,4.3):
        a,c=x+r.uniform(-1.7,1.7),z+r.uniform(-1.7,1.7); d=dist(a,c)
        rd=abs(a-road(c)) if c<-60 else 99; cut=7.5+3.5*np.clip((-c-134)/60,0,1)
        if d<3.5 or (d>46 and not(c<NZ and -120<a<140)): continue
        if rd<cut: 
            if rd>4.6 and r.random()<.6: mid(a,c,0,True)
            continue
        if d>22 and r.random()<(.45 if c>NZ or rd>30 else .15): continue
        mid(a,c,d)
        if d<20 and r.random()<.75: mid(a+r.uniform(-2,2),c+r.uniform(-2,2),d,True)
        if c<NZ+6 and d<9: mid(a+r.uniform(-2,2),c+3+r.random()*2,0,True)
L['mid']=M; json.dump(L,open(sys.argv[3],'w'),separators=(',',':')); print(len(out),'models',{k:sum(t[0]==i for t in out) for i,k in enumerate(KD)}); print(len(M),'pictures',np.bincount([m[0] for m in M]))
