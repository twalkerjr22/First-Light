# Troy's four painted trees (src.png, his own picture) cut into the pieces the forest is grown from: boughs of the pine, clumps of leaves from the three broad trees. A clump is cut along the edges of its brush dabs, never straight through one.
import numpy as np,cv2,sys
from skimage.segmentation import felzenszwalb
S=cv2.imread('src.png',-1).astype(np.float32)/255; A=S[...,3]; C=S[...,2::-1]   # rgb
G=5; N=2048; CE=N/G
hsv=cv2.cvtColor(C,cv2.COLOR_RGB2HSV); brown=((hsv[...,0]<48)&(hsv[...,1]>.25)&(C[...,0]>C[...,1]*1.04))|((C.max(-1)<.20)&(C[...,0]>=C[...,1]*.98)); brown&=A>.3
blue=(hsv[...,0]>195)&(hsv[...,0]<260)&(C[...,2]>C[...,1]*1.02)
PINE=[(58,770,298,902,0),(88,632,302,736,0),(140,505,304,626,0),(332,705,553,822,1),(329,590,509,682,1),(88,968,296,1078,0),(342,945,525,1042,1)]; TUFT=[(256,598,400,656),(196,700,390,757),(272,828,424,908)]; TOP=(228,302,404,474)
PUFF=[(655,772,98,68),(645,1012,100,85),(945,905,118,72),(855,560,112,80),(1120,965,92,85),(1312,692,88,78),(1430,592,95,80),(1268,832,102,78),(1322,1012,102,78),(1872,662,102,82),(1782,802,100,80),(1962,945,108,84),(1782,1022,100,84),(2055,1118,108,76)]
def fill(c,m):   # colour carried out past the edge
    w=m[...,None].astype(np.float32); f=c*w; out=c.copy(); have=w.copy()
    for s in(1.5,4,10,30): bl=cv2.GaussianBlur(f,(0,0),s); bw=cv2.GaussianBlur(w,(0,0),s)[...,None]; out=np.where(have>.5,out,np.where(bw>.002,bl/np.maximum(bw,1e-5),out)); have=np.maximum(have,bw>.002)
    return np.where(w>.5,c,out)
def put(at,c,m,flip,cell,fit):
    h,w=m.shape; k=min((CE-14)/w,(CE-14)/h); W,H=int(w*k),int(h*k); c=fill(c,m>.5); c=cv2.resize(c,(W,H),interpolation=cv2.INTER_CUBIC); bl=cv2.GaussianBlur(c,(0,0),1.6); c=np.clip(c+(c-bl)*.55,0,1); a=cv2.resize(cv2.GaussianBlur(m.astype(np.float32),(0,0),.7),(W,H),interpolation=cv2.INTER_CUBIC); a=np.clip((a-.5)*2.2+.5,0,1)
    if flip: c,a=c[:,::-1],a[:,::-1]
    x0=int(cell%G*CE)+7; y0=int(cell//G*CE)+7; ox={'c':(int(CE)-14-W)//2,'r':int(CE)-14-W}[fit]; oy=(int(CE)-14-H)//2; at[y0+oy:y0+oy+H,x0+ox:x0+ox+W]=np.dstack([c,a]); return (W/(CE),H/(CE))
AT=np.zeros((N,N,4),np.float32); n=0; dim=[]
def bough(b,fl):
    x0,y0,x1,y1=b; m=(A[y0:y1,x0:x1]>.45).astype(np.uint8); return C[y0:y1,x0:x1],m.astype(np.float32)
seg=felzenszwalb((C*A[...,None]+(1-A[...,None])*.5),scale=30,sigma=.45,min_size=14); print('dabs',seg.max())
def clump(x,y,rx,ry,pine=False):
    p=26; x0,y0,x1,y1=int(x-rx-p),int(y-ry-p),int(x+rx+p),int(y+ry+p); s=seg[y0:y1,x0:x1]; Y,X=np.mgrid[y0:y1,x0:x1]; rng=np.random.default_rng(int(x+y)); an=np.arctan2(Y-y,X-x); wob=1+.09*np.sin(an*5+x)+.06*np.sin(an*9+y); ins=((X-x)/rx)**2+((Y-y)/ry)**2<wob**2
    ids,inv=np.unique(s,return_inverse=True); inv=inv.reshape(s.shape); tot=np.bincount(inv.ravel()); f=np.bincount(inv.ravel(),ins.ravel())/tot; br=np.bincount(inv.ravel(),(brown|blue)[y0:y1,x0:x1].ravel())/tot; keep=(f>.62)&(br<.45)&(tot<2600); m=keep[inv]&(A[y0:y1,x0:x1]>.45)
    big=(tot>=2600)[inv]&ins&(br<.45)[inv]&(A[y0:y1,x0:x1]>.45); m=(m|big).astype(np.uint8)
    # fill the gaps left by twigs, keep one whole piece and the loose leaves near it
    hole=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))&(A[y0:y1,x0:x1]>.45); inner=cv2.erode(hole,np.ones((3,3),np.uint8),iterations=3); m2=m|inner; k,l,st,_=cv2.connectedComponentsWithStats(m2); m2=np.isin(l,[i for i in range(1,k) if st[i,4]>28]).astype(np.uint8); c=C[y0:y1,x0:x1].copy(); c=np.where((m==1)[...,None],c,fill(c,(m==1))); ys,xs=np.nonzero(m2); a,b,c0,d=ys.min(),ys.max()+1,xs.min(),xs.max()+1; return c[a:b,c0:d],m2[a:b,c0:d].astype(np.float32)
POLY=[([(55,805),(145,770),(240,775),(300,803),(303,838),(285,850),(255,870),(190,905),(90,905)],0),([(88,650),(140,635),(250,625),(285,660),(304,693),(302,712),(250,715),(200,735),(118,732)],0),([(140,508),(200,510),(285,560),(304,600),(304,622),(270,615),(230,630),(180,605),(150,575)],0),([(555,725),(440,705),(372,725),(332,765),(334,790),(365,775),(400,812),(470,815),(530,805),(555,755)],1),([(510,592),(470,600),(390,640),(332,678),(330,700),(360,690),(480,685),(505,640)],1),([(88,1020),(110,995),(160,970),(240,965),(298,955),(300,985),(262,1030),(240,1060),(170,1080),(88,1050)],0),([(525,1000),(480,960),(430,945),(342,930),(340,960),(370,1000),(390,1035),(470,1040),(525,1015)],1)]
CROWN=[(313,300),(345,330),(375,360),(402,390),(400,425),(340,440),(318,462),(300,440),(240,425),(230,380),(265,345)]
def limb(pl):   # a whole bough, cut along its dabs
    P=np.array(pl); x0,y0=P.min(0)-14; x1,y1=P.max(0)+14; z=np.zeros((y1-y0,x1-x0),np.uint8); cv2.fillPoly(z,[P-[x0,y0]],1); s=seg[y0:y1,x0:x1]; ids,inv=np.unique(s,return_inverse=True); inv=inv.reshape(s.shape); tot=np.bincount(inv.ravel()); f=np.bincount(inv.ravel(),z.ravel())/tot; m=((f>.60)&(tot<2500))[inv]|((tot>=2500)[inv]&(z>0)); m=(m&(A[y0:y1,x0:x1]>.45)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); k,l,st,_=cv2.connectedComponentsWithStats(m); m=np.isin(l,[i for i in range(1,k) if st[i,4]>40]).astype(np.uint8); ys,xs=np.nonzero(m); a,b,c0,d=ys.min(),ys.max()+1,xs.min(),xs.max()+1; return C[y0:y1,x0:x1][a:b,c0:d],m[a:b,c0:d].astype(np.float32)
foot=[]
for pl,fl in POLY:      # the foot of the bough is at the right edge of its cell
    c,m=limb(pl); dim.append(put(AT,c,m,fl,n,'r')); mm=m[:,::-1] if fl else m; ys=np.nonzero(mm[:,-8:].any(1))[0]; foot.append((ys.mean()/m.shape[0]) if len(ys) else .5); n+=1
for b in TUFT: c,m=clump((b[0]+b[2])/2,(b[1]+b[3])/2,(b[2]-b[0])/2,(b[3]-b[1])/2); dim.append(put(AT,c,m,0,n,'c')); n+=1
c,m=limb(CROWN); dim.append(put(AT,c,m,0,n,'c')); n+=1
for q in PUFF: c,m=clump(*q); dim.append(put(AT,c,m,0,n,'c')); n+=1
print(n,[tuple(round(v,2) for v in d) for d in dim])
rgb=fill(AT[...,:3],AT[...,3]>.5); out=np.dstack([rgb[...,::-1],AT[...,3]]); np.save('puff_dim.npy',np.array(dim)); np.save('puff_foot.npy',np.array(foot)); print('foot',np.round(foot,2)); cv2.imwrite('puffs.png',np.clip(out*255+.5,0,255).astype(np.uint8)); cv2.imwrite('puffs.webp',np.clip(out*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
pv=np.where(AT[...,3:]>.36,rgb,[.47,.6,.68]); cv2.imwrite('/tmp/puffs.jpg',cv2.resize((pv[...,::-1]*255).astype(np.uint8),(1500,1500),interpolation=cv2.INTER_AREA))
