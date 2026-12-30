# The sky in layers. python3 clouds.py OUT  ->  clouds.webp (8 painted clouds, 2 x 4) and skydab.jpg
# A cloud is not painted in colours but in directions: every stroke says which way that bit of the cloud faces (red: right, green: up) and how deep in it lies (blue). The game lights it from wherever the sun stands, so the same clouds serve dawn, noon and dusk.
# skydab.jpg, no seam: red and green, the strokes of the open sky (each a little lighter or darker, warmer or cooler than the next); blue, thin high streaks.
import numpy as np,cv2,sys
O=sys.argv[1]; r=np.random.default_rng(8); W,H=1024,512; SH=8; P=lambda a:np.round(np.asarray(a)*SH).astype(np.int32)
def dab(img,x,y,s,c,ang,asp=1.5):
    k=7; t=np.linspace(0,6.283,k,endpoint=False)+r.random()*.5; q=np.c_[np.cos(t)*s*asp,np.sin(t)*s]*(1+r.normal(size=(k,1))*.16); ca,sa=np.cos(ang),np.sin(ang); q=q@np.array([[ca,sa],[-sa,ca]])+[x,y]; cv2.fillPoly(img,[P(q)],c,cv2.LINE_AA,3)
def cloud(kind):
    # puffs on a flat foot, the biggest in the middle
    B=[]; base=H*.80
    n,wide,tall=dict(big=(34,.36,.44),mid=(30,.33,.34),long=(36,.40,.22),small=(16,.20,.22))[kind]
    for _ in range(n): x=np.clip(r.normal()*.5,-1,1); e=(1-x*x)**.7; R=H*(.07+.13*r.random())*(.45+.75*e)*dict(big=1.15,mid=.95,long=.75,small=.70)[kind]; y=base-R*.55-r.random()*H*tall*e*.86; B.append((W*(.5+wide*x),max(y,R+26),R))
    for (x,y,R) in list(B):   # smaller heads swelling out of the big ones
        if R<26: continue
        for _ in range(7): a=-np.pi*(.02+.96*r.random()); q=R*(.24+.24*r.random()); B.append((x+np.cos(a)*R*.86,max(y+np.sin(a)*R*.86,q+12),q))
    Z=np.full((H,W),-1e3,np.float32); N=np.zeros((H,W,3),np.float32); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    for (x,y,R) in B: d2=((xx-x)/R)**2+((yy-y)/R)**2; z=np.sqrt(np.maximum(1-d2,0))*R; m=(d2<1)&(z>Z); Z[m]=z[m]; N[m]=np.dstack([(xx-x)/R,-(yy-y)/R,z/R])[m]
    sil=(Z>-500)&(yy<base+6*np.sin(xx*.021)+4*np.sin(xx*.057+1)); g=cv2.GaussianBlur(sil.astype(np.float32),(0,0),34); mean=cv2.GaussianBlur(np.where(sil[...,None],N,0),(0,0),9)
    C=np.zeros((H,W,3),np.uint8); A=np.zeros((H,W),np.uint8); ys,xs=np.nonzero(sil); 
    for lay,(cnt,s0) in enumerate(((1300,19),(1900,13),(1500,8.5))):
        for i in r.integers(0,len(ys),int(cnt*len(ys)/150000+60)):
            x,y=xs[i],ys[i]; 
            if lay==2 and g[y,x]>.93 and r.random()<.5: continue
            v=N[y,x]*.55+mean[y,x]*.65+r.normal(size=3)*.14; low=np.clip((y-(base-H*.20))/(H*.20),0,1); v[1]-=low*.55; v/=max(np.linalg.norm(v),.2); c=(float(np.clip(v[0]*.5+.5,0,1)*255),float(np.clip(v[1]*.5+.5,0,1)*255),float(np.clip(g[y,x]*.8+low*.25+r.normal()*.04,0,1)*255)); s=s0*(.6+.7*r.random()); a=np.arctan2(v[0],v[1])*.8+r.normal()*.4; st=r.bit_generator.state; dab(C,x,y,s,c,a); r.bit_generator.state=st; dab(A,x,y,s,255,a)
    # torn bits round the rim
    e=cv2.morphologyEx(sil.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((25,25))); ey,ex=np.nonzero(e)
    for i in r.integers(0,len(ey),170): x,y=ex[i]+r.normal()*9,ey[i]+r.normal()*7; s=3+6*r.random(); xi,yi=int(np.clip(x,0,W-1)),int(np.clip(y,0,H-1)); v=mean[yi,xi]; v=v/max(np.linalg.norm(v),.3); c=(float((v[0]*.5+.5)*255),float((v[1]*.5+.5)*255),float(g[yi,xi]*200)); st=r.bit_generator.state; dab(C,x,y,s,c,0,1.9); r.bit_generator.state=st; dab(A,x,y,s,255,0,1.9)
    a=A.astype(np.float32)/255; a*=np.clip(np.minimum(np.minimum(xx,W-1-xx),np.minimum(yy,H-1-yy))/10,0,1); f=C.astype(np.float32); w=(a>.5)[...,None]*1.; q=f*w
    for s in(3,12,40): bl=cv2.GaussianBlur(q,(0,0),s); bw=cv2.GaussianBlur(w[...,0],(0,0),s)[...,None]; f=np.where(w>0,f,np.where(bw>.004,bl/np.maximum(bw,1e-4),f)); w2=np.maximum(w,(bw>.004)*1.); q=f*w2; w=w2
    return f,cv2.GaussianBlur(a,(0,0),.7)
S=np.zeros((2048,2048,4),np.float32)
for i,k in enumerate(['big','big','mid','mid','long','long','small','mid']): f,a=cloud(k); y,x=i//2*H,i%2*W; S[y:y+H,x:x+W,:3]=f[...,::-1]; S[y:y+H,x:x+W,3]=a*255; print(k,round(float(a.mean()),2))
cv2.imwrite(f'{O}/clouds.webp',np.clip(S,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
# the open sky's strokes and the high streaks
M=1024; D=np.zeros((M,M,3),np.uint8); D[:]=(128,128,0); Wp=np.zeros((M,M),np.float32)
def noise(b,s,ax=1.): f=np.fft.fft2(np.random.default_rng(s).normal(size=(M,M))); fx,fy=np.meshgrid(np.fft.fftfreq(M)*M*ax,np.fft.fftfreq(M)*M); k=np.hypot(fx,fy); k[0,0]=1; g=k**(-b/2)*(k>1.2); g[0,0]=0; q=np.fft.ifft2(f*g).real; return q/q.std()
n1,n2=noise(2.6,1),noise(2.6,2); lay=np.zeros((M,M,3),np.uint8); lay[:]=(128,128,0)
for s0,c in((34,1500),(22,3000)):
    for _ in range(c):
        x,y=r.random(2)*M; i,j=int(y),int(x); col=(float(np.clip(128+38*n1[i,j]+r.normal()*20,0,255)),float(np.clip(128+38*n2[i,j]+r.normal()*20,0,255)),0.); s=s0*(.6+.7*r.random()); st=r.bit_generator.state
        for ox in(-M,0,M):
            for oy in(-M,0,M):
                if -80<x+ox<M+80 and -80<y+oy<M+80: r.bit_generator.state=st; dab(lay,x+ox,y+oy,s,col,0,1.9)
n3=noise(2.9,5,.34)+.55*noise(2.2,6,.25); wi=np.zeros((M,M),np.uint8)
for _ in range(5200):
    x,y=r.random(2)*M; v=n3[int(y),int(x)]
    if v<.55: continue
    s=5+7*r.random(); st=r.bit_generator.state; c=float(np.clip(70+110*(v-.55)+r.normal()*18,0,255))
    for ox in(-M,0,M):
        for oy in(-M,0,M):
            if -90<x+ox<M+90 and -40<y+oy<M+40: r.bit_generator.state=st; dab(wi,x+ox,y+oy,s,c,.05*np.sin(y*.02),4.2)
lay=cv2.GaussianBlur(lay,(0,0),.8); lay[...,2]=cv2.GaussianBlur(wi,(0,0),1.6); cv2.imwrite(f'{O}/skydab.jpg',lay[...,::-1],[1,88])
