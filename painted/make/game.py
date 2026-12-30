# The pictures and models the game itself loads, made from the kit. Run in the folder that holds site/ : python3 game.py OUT
# Every surface becomes a pair: NAME_d.jpg, its detail with the average colour divided out (so the game's own colour, laid over it, decides the hue), and NAME_n.jpg (roughness, lean across, lean up).
import numpy as np,cv2,sys,os,json,struct
from assets import kuw,rich
T='site/t/'; O=sys.argv[1]; os.makedirs(O,exist_ok=True); K=.24     # K: the linear value that stands for "leave the colour alone"
R=lambda p:cv2.imread(p,-1).astype(np.float32)/255
W=lambda n,a,q=86:cv2.imwrite(f'{O}/{n}.jpg',np.clip(a*255,0,255).astype(np.uint8),[1,q])
lin=lambda x:np.power(np.clip(x,0,1),2.2); enc=lambda x:np.power(np.clip(x,0,1),1/2.2)
mean={}
def surf(n,src,sat=1.0,keep=1.0,sz=1024,nor=None):
    a=R(T+src+'.jpg')[...,:3]; a=cv2.resize(a,(sz,sz),interpolation=cv2.INTER_AREA); l=lin(a); m=l.mean((0,1)); mean[n]=[round(float(v),4) for v in m[::-1]]
    d=l/m; g=d.mean(2,keepdims=True); d=g+(d-g)*sat; d=1+(d-1)*keep; W(n+'_d',enc(d*K),88); W(n+'_n',cv2.resize(R(T+(nor or n)+'_n.jpg')[...,:3],(sz,sz),interpolation=cv2.INTER_AREA),86)
surf('siding','siding_p'); surf('wood','planks_p',nor='planks'); surf('roof','roof_p',keep=.8); surf('canvas','canvas_p'); surf('block','block_p')
# painted metal and boards: the pale scuffed ground, flattened with the brush
p=kuw(R(T+'paint.jpg')*255,5,1); cv2.imwrite(T+'paint_p.jpg',np.clip(p,0,255).astype(np.uint8),[1,88]); surf('paint','paint_p',keep=1.0)
# cloth: the weave kept faint, broad brushed folds of light over it
tw=np.tile(R(T+'twill.jpg'),(4,4,1)); tw=cv2.resize(tw,(1024,1024),interpolation=cv2.INTER_AREA); cl=cv2.resize(R(T+'cloud.jpg'),(1024,1024)); b=kuw((.5+(cl[...,1:2]-.5)*1.1)*np.ones(3)*255,6,2)/255
cv2.imwrite(T+'cloth_p.jpg',np.clip((.42*tw/tw.mean()+.58*b/b.mean())*.5*255,0,255).astype(np.uint8),[1,90]); n=np.tile(R(T+'twill_n.jpg'),(4,4,1)); cv2.imwrite(T+'cloth_n.jpg',cv2.resize(n,(1024,1024),interpolation=cv2.INTER_AREA)*255,[1,88]); surf('cloth','cloth_p')
# the ground keeps its own colours
for n in('grass','dirt','needles'): W(n,R(T+n+'_p.jpg'),84); W(n+'_n',R(T+n+'_n.jpg'),82)
W('cloud',R(T+'cloud.jpg'),84); W('trunk',R(T+'trunk_p.jpg'),86); W('trunk_n',R(T+'trunk_n.jpg'),84); W('bark',R(T+'bark.jpg'),84)
webp=lambda n,a,q:cv2.imwrite(f'{O}/{n}.webp',np.clip(a,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
webp('tuft',cv2.imread(T+'tuft_p.webp',-1),84)
bl=cv2.imread(T+'blade.webp',-1).astype(np.float32); bl[...,:3]=.55*rich(kuw(bl[...,:3],2,1,False),1.15,1.05)+.45*bl[...,:3]; webp('blade',bl,86)
# a spray of leaves for the broadleaved trees: twigs with ovate leaves on them, light ones over dark ones, then the brush
S=2048; H=S//2; r=np.random.default_rng(12); col=np.zeros((S,S,3),np.float32); al=np.zeros((S,S),np.float32)
for q in range(4):
    ox,oy=(q%2)*H,(q//2)*H; c=np.array([H/2,H/2]); L=np.zeros((H,H,3),np.uint8); M=np.zeros((H,H),np.uint8); L[:]=(28,58,36)
    items=[]
    for k in range(11):
        a=k/11*6.283+r.normal()*.25; ln=H*(.30+.13*r.random()); pts=[c+np.array([np.cos(a+.3*s*r.normal()),np.sin(a)])*ln*s for s in np.linspace(0,1,7)]; items.append((0,pts))
        for s in np.linspace(.12,1,11):
            for sd in(-1,1):
                p=c+(pts[-1]-c)*s+r.normal(size=2)*7; items.append((1,p,a+sd*(.95-.45*s)+r.normal()*.3,H*(.105+.045*r.random())*(1.05-.25*s),r.random()*.75+.25*s))
    for k in range(70): a=r.random()*6.283; d=H*.36*np.sqrt(r.random()); items.append((1,c+np.array([np.cos(a),np.sin(a)])*d,r.random()*6.283,H*(.10+.05*r.random()),.45+.55*r.random()))
    items[:121]=sorted(items[:121],key=lambda t:t[0]); 
    for it in items:
        if it[0]==0: pp=(np.array(it[1])*8).astype(np.int32); cv2.polylines(M,[pp],False,255,7,cv2.LINE_AA,3); cv2.polylines(L,[pp],False,(38,56,72),7,cv2.LINE_AA,3); continue
        _,p,a,ln,t=it; u=np.array([np.cos(a),np.sin(a)]); v=np.array([-u[1],u[0]]); w=ln*(.24+.05*r.random()); prof=[(0,.05),(.12,.55),(.3,.95),(.45,1),(.65,.82),(.85,.4),(1,0)]
        A=[p+u*ln*s+v*w*h for s,h in prof]; B=[p+u*ln*s-v*w*h for s,h in prof][::-1]; tone=.42+.62*t; hue=np.array([.30+.10*r.random(),.62+.10*r.random(),.40+.14*r.random()])
        for poly,k in((A+[p],1.08),([p+u*ln]+B[1:],.84)): 
            pl=(np.array(poly+([p] if k<1 else [p+u*ln*0]))*8).astype(np.int32); cv2.fillPoly(M,[pl],255,cv2.LINE_AA,3); cv2.fillPoly(L,[pl],tuple(float(x) for x in np.clip(hue*tone*k*235,0,255)),cv2.LINE_AA,3)
        cv2.line(L,tuple(int(x*8) for x in p),tuple(int(x*8) for x in p+u*ln*.9),tuple(float(x) for x in np.clip(hue*tone*150,0,255)),2,cv2.LINE_AA,3)
    al[oy:oy+H,ox:ox+H]=M/255.; col[oy:oy+H,ox:ox+H]=L
f=al[...,None]; bc=cv2.GaussianBlur(col*f,(0,0),12); bf=cv2.GaussianBlur(al,(0,0),12)[...,None]; col=np.where(f>.5,col,bc/np.maximum(bf,.004)*(bf>.004)+np.array([28,58,36])*(bf<=.004)); col=rich(kuw(col.astype(np.float32),5,1,False),1.05,1.06)
o=np.dstack([col,al*255]); webp('leaf',cv2.resize(o.astype(np.float32),(1024,1024),interpolation=cv2.INTER_AREA),84)
# the clouds, taken off the painted sky: how much cloud there is (red), and how bright it is (green), so that the hour can colour them. 2048 x 512, the horizon at the foot
s=R(T+'sky_p.jpg')[...,:3]; b,g,rr=s[...,0],s[...,1],s[...,2]; l=(b+g+rr)/3; ratio=rr/np.maximum(b,.02); el=1-(np.arange(s.shape[0])+.5)/s.shape[0]
hh=np.linspace(1,0,s.shape[0]); base=np.interp(hh,[0,.05,.15,.3,.5,.7,1],[.72,.62,.52,.40,.35,.32,.30])[:,None]; cov=np.clip((ratio-base-.07)/.42,0,1); cov=cov*cov*(3-2*cov)*np.clip((1.0-l)/.10,0,1)**.5
soft=cv2.GaussianBlur(l,(0,0),70); det=np.clip(.5+(l-soft)*1.9,0,1); W('clouds',cv2.resize(np.dstack([np.zeros_like(l),det,cov]).astype(np.float32),(2048,512),interpolation=cv2.INTER_AREA),88)
json.dump(mean,open(f'{O}/means.json','w')); print(mean)
# models: the trees and the tent (its canvas, stakes and ropes; the cots inside are the game's own)
def rd(n):
    b=open('site/'+n,'rb').read(); l=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+l]); return h,lambda k:np.frombuffer(b,dtype=h[k][0],count=int(np.prod(h[k][1])),offset=4+l+h[k][2]).reshape(h[k][1])
def wr(n,D,extra={}):
    buf=bytearray(); H=dict(extra)
    for k,a in D.items():
        a=np.ascontiguousarray(a)
        while len(buf)%4: buf.append(0)
        H[k]=[str(a.dtype),list(a.shape),len(buf)]; buf.extend(a.tobytes())
    j=json.dumps(H,separators=(',',':')).encode(); j+=b' '*((-len(j)-4)%4); open(f'{O}/{n}','wb').write(struct.pack('<I',len(j))+j+bytes(buf)); print(n,os.path.getsize(f'{O}/{n}'))
h,f=rd('trees.bin'); wr('trees.bin',{k:f(k) for k in h if '.' in k})
h,f=rd('camp.bin'); D={};
for part in('jeep','bags','lyster','tent'):
    for k in 'pnuci': D[f'{part}.{k}']=f(f'{part}.{k}')
wr('props.bin',D,{f'{k}.g':h[f'{k}.g'] for k in('jeep','bags','lyster','tent')})
