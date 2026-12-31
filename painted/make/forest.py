# Which of the four trees stands where: python3 forest.py game/ (after clearcamp.py). Three in ten are tall pines, in loose groves, the rest shared among the wide oak, the slim young tree and the smaller oak. The road's shoulders, the poles, the gate and the signs are kept clear, so that trees frame them
import json,struct,math,sys,collections
import numpy as np
G=sys.argv[1]; L=json.load(open(G+'/layout.json')); b=open(G+'/trees.bin','rb').read(); n=struct.unpack('<I',b[:4])[0]; KD=[k['n'] for k in json.loads(b[4:4+n])['kinds']]; K=KD.index; r=np.random.default_rng(77)
nz=lambda x,z,f,p:.5+.5*(np.sin(x*f+p)*np.cos(z*f*1.13+p*2)+.55*np.sin(x*f*2.3-z*f*1.7+p*3))/1.3
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def road(z): u=max(0.,-z-20); return 1.5-.04*u+24*math.sin(u/44)*sm(20,90,u)
SM=('dogwood','sapling','younghem'); BIG=KD[:10]; poles=[(p[1],p[2]) for p in L['props'] if p[0]=='pole']; keep=[]; out=0
def clear(x,z,small):
    m=2.2 if small else 5.0
    if any(math.hypot(x-a,z-c)<m for a,c in poles): return False
    if math.hypot(x-104,z-20.1)<(9 if small else 15): return False          # the arch
    if -4<x-125.6<14 and abs(z-29.4)<(7 if small else 9) or math.hypot(x-125.6,z-29.4)<(3.5 if small else 7): return False   # the board on the highway, and the way you see it from
    w=2.2+2.4 if z<14 else 0; 
    if z<14 and abs(x-road(z))<(4.4 if small else 5.6): return False        # Currahee road
    if abs(z-20.1)<(6.2 if small else 7.4) or abs(x-133)<(6.2 if small else 7.2) and z>-60: return False
    return True
big=[]
for t in L['trees']:
    k=KD[t[0]]
    if k in BIG or k in SM:
        if not clear(t[1],t[2],k in SM): out+=1; continue
        if k in BIG: big.append(t)
        elif k!='younghem' or min(abs(t[1]-road(t[2])) if t[2]<0 else 99,abs(t[2]-20),abs(t[1]-133))<16: t[0]=K(str(r.choice(['dogwood','sapling'])))
        elif r.random()<.45: t[0]=K('younghem')
    keep.append(t)
def share(P,g,f):   # three in ten are pines, where the grove noise is highest
    v=np.array([nz(x,z,.035,.6)+r.normal()*.60 for x,z in P]); cut=np.quantile(v,1-f); return v>cut
pi=share([(t[1],t[2]) for t in big],0,.31)
for t,p in zip(big,pi): t[0]=K(str(r.choice(['loblolly','loblolly2','shortleaf','shortleaf2','hemlock'],p=[.28,.22,.24,.18,.08]) if p else r.choice(['whiteoak','hickory','poplar','sweetgum','redoak'],p=[.20,.14,.20,.14,.32]))); t[4]=round(float(.86+.24*r.random()),3)
L['trees']=keep; M=[m for m in L['mid'] if m[0]!=7]; pi=share([(m[1],m[2]) for m in M],0,.32)
for m,p in zip(M,pi): m[0]=int(r.choice([0,1,2],p=[.50,.36,.14]) if p else r.choice([3,4,5,6],p=[.33,.33,.19,.15]))
c=collections.Counter(KD[t[0]] for t in keep if KD[t[0]] in BIG or KD[t[0]] in SM); print(c,'taken out',out); print('far',collections.Counter(m[0] for m in L['mid'])); json.dump(L,open(G+'/layout.json','w'),separators=(',',':'))
