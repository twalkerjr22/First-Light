# More kinds of sky. python3 clouds2.py OUT  ->  clouds2.webp (2 x 4: two towers, two banks, two fields of scraps, two sets of long bars), mack.webp and mares.webp (the high sheets, seen from below, no seam)
# Same way of painting as clouds.py: strokes that say which way the cloud faces (red right, green up) and how deep in it they lie (blue).
import numpy as np,cv2,sys
O=sys.argv[1]; r=np.random.default_rng(31); W,H=1024,512; SH=8; P=lambda a:np.round(np.asarray(a)*SH).astype(np.int32)
def dab(img,x,y,s,c,ang,asp=1.5):
    k=7; t=np.linspace(0,6.283,k,endpoint=False)+r.random()*.5; q=np.c_[np.cos(t)*s*asp,np.sin(t)*s]*(1+r.normal(size=(k,1))*.16); ca,sa=np.cos(ang),np.sin(ang); q=q@np.array([[ca,sa],[-sa,ca]])+[x,y]; cv2.fillPoly(img,[P(q)],c,cv2.LINE_AA,3)
def both(C,A,x,y,s,c,a,asp=1.5): st=r.bit_generator.state; dab(C,x,y,s,c,a,asp); r.bit_generator.state=st; dab(A,x,y,s,255,a,asp)
def heads(B,n=7,lo=22): 
    for (x,y,R) in list(B):
        if R<lo: continue
        for _ in range(n): a=-np.pi*(.02+.96*r.random()); q=R*(.24+.24*r.random()); B.append((x+np.cos(a)*R*.86,y+np.sin(a)*R*.86,q))
def tower(v):   # built up storey on storey, leaning a little with the wind, with lower shoulders
    B=[]; base=H*.80; lean=(.10,-.07)[v]; top=(.47,.40)[v]
    for i in range(34): t=(i/33)**.9; w=W*(.115*(1-t)**.6+.040+.035*np.sin(t*9+v*2)); B.append((W*(.5+lean*t)+r.normal()*w*.62,max(base-t*H*top-H*.04,H*.11),H*(.075+.05*r.random())*(1.15-.35*t)))
    for _ in range(30): x=(r.random()*2-1); B.append((W*(.5+x*(.30,.35)[v]),base-H*(.02+.16*r.random()*(1-abs(x))),H*(.035+.06*r.random())*(1.2-.75*abs(x))))
    heads(B,8,18); return [(B,base)]
def bank(v):   # a broad low shelf, one behind another
    G=[]
    for base,wide,ht,n in(((H*.62,.36,.09,24),(H*.76,.43,.10,34)),((H*.58,.30,.07,18),(H*.70,.44,.13,40)))[v]:
        B=[]; c=.5+r.normal()*.05
        for _ in range(n): x=r.random()*2-1; e=(1-x*x)**.5; R=H*(.035+.055*r.random())*(.5+.7*e); B.append((W*(c+wide*x),base-R*.4-r.random()*H*ht*e,R))
        heads(B,5,16); G.append((B,base))
    return G
def scraps(v):   # little ones, strewn
    G=[]
    for _ in range((13,9)[v]):
        x0,y0=W*(.09+.82*r.random()),H*(.22+.60*r.random()); s=H*(.028+.05*r.random()**2)*(1,1.35)[v]; B=[(x0+r.normal()*s*1.6,y0-abs(r.normal())*s*.5,s*(.5+.6*r.random())) for _ in range(9)]; heads(B,4,9); G.append((B,y0+s*.45))
    return G
def bars(v):   # long thin bars, layer over layer
    G=[]
    for i in range((7,5)[v]):
        y0=H*(.18+.62*(i+.5)/(7,5)[v]); c=.5+r.normal()*.10; w=.16+.24*r.random(); B=[]
        for _ in range(40): x=r.random()*2-1; e=max(1-x*x,0)**.6; R=H*(.022+.050*r.random()**2)*(.35+e); B.append((W*(c+w*x),y0+H*.010*np.sin(x*5+i)-r.random()*H*.016*e,R))
        G.append((B,y0+H*.022))
    return G
def paint(G,thin,fy=1.):
    k=min(1,.455*W/max(abs(x-W/2)+R for B,_ in G for x,y,R in B)); G=[([(W/2+(x-W/2)*k,y,R*k**.5) for x,y,R in B],b) for B,b in G]   # nothing over the side of its picture
    Z=np.full((H,W),-1e3,np.float32); N=np.zeros((H,W,3),np.float32); LOW=np.zeros((H,W),np.float32); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); sil=np.zeros((H,W),bool)
    for B,base in G:
        Zg=np.full((H,W),-1e3,np.float32); Ng=np.zeros((H,W,3),np.float32); top=min(y-R*fy for x,y,R in B); span=max(min(base-top,H*.2),12)
        for (x,y,R) in B:
            y0,y1,x0,x1=int(max(y-R*fy-1,0)),int(min(y+R*fy+2,H)),int(max(x-R-1,0)),int(min(x+R+2,W))
            if y1<=y0 or x1<=x0: continue
            sx,sy=xx[y0:y1,x0:x1],yy[y0:y1,x0:x1]; d2=((sx-x)/R)**2+((sy-y)/(R*fy))**2; z=np.sqrt(np.maximum(1-d2,0))*R; m=(d2<1)&(z>Zg[y0:y1,x0:x1]); Zg[y0:y1,x0:x1][m]=z[m]; Ng[y0:y1,x0:x1][m]=np.dstack([(sx-x)/R,-(sy-y)/(R*fy),z/R])[m]
        s=(Zg>-500)&(yy<base+min(6,span*.12)*np.sin(xx*.021)+min(4,span*.08)*np.sin(xx*.057+1)); N[s]=Ng[s]; sil|=s; LOW[s]=np.clip((yy-(base-span))/span,0,1)[s]
    g=cv2.GaussianBlur(sil.astype(np.float32),(0,0),34 if not thin else 14); g=g/max(g.max(),.01) if thin else g; ms=9 if not thin else 4; mean=cv2.GaussianBlur(np.where(sil[...,None],N,0),(0,0),ms); C=np.zeros((H,W,3),np.uint8); A=np.zeros((H,W),np.uint8); ys,xs=np.nonzero(sil)
    for lay,(cnt,s0) in enumerate(((1300,19),(1900,13),(1500,8.5)) if not thin else ((3000,8.),(4200,5.5),(3600,3.6))):
        for i in r.integers(0,len(ys),int(cnt*len(ys)/150000+60)):
            x,y=xs[i],ys[i]; v=N[y,x]*.55+mean[y,x]*.65+r.normal(size=3)*.14; low=LOW[y,x]**1.6; v[1]-=low*.55; v/=max(np.linalg.norm(v),.2); c=(float(np.clip(v[0]*.5+.5,0,1)*255),float(np.clip(v[1]*.5+.5,0,1)*255),float(np.clip(g[y,x]*.7+low*.25+r.normal()*.04,0,1)*255)); both(C,A,x,y,s0*(.6+.7*r.random()),c,np.arctan2(v[0],v[1])*.8+r.normal()*.4 if not thin else r.normal()*.25,1.5 if not thin else 2.1)
    e=cv2.morphologyEx(sil.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((25,25) if not thin else (9,9))); ey,ex=np.nonzero(e)
    for i in r.integers(0,len(ey),200): x,y=ex[i]+r.normal()*9,ey[i]+r.normal()*(7 if not thin else 3); s=(3+6*r.random())*(1 if not thin else .55); xi,yi=int(np.clip(x,0,W-1)),int(np.clip(y,0,H-1)); v=mean[yi,xi]; v=v/max(np.linalg.norm(v),.3); both(C,A,x,y,s,(float((v[0]*.5+.5)*255),float((v[1]*.5+.5)*255),float(g[yi,xi]*200)),0,1.9)
    a=A.astype(np.float32)/255; a*=np.clip(np.minimum(np.minimum(xx,W-1-xx),np.minimum(yy,H-1-yy))/10,0,1); return fill(C,a),cv2.GaussianBlur(a,(0,0),.7)
def fill(C,a):   # colour carried out past the edge, so that no dark rim shows when the picture is made small
    f=C.astype(np.float32); w=(a>.5)[...,None]*1.; q=f*w
    for s in(3,12,40): bl=cv2.GaussianBlur(q,(0,0),s); bw=cv2.GaussianBlur(w[...,0],(0,0),s)[...,None]; f=np.where(w>0,f,np.where(bw>.004,bl/np.maximum(bw,1e-4),f)); w2=np.maximum(w,(bw>.004)*1.); q=f*w2; w=w2
    return f
S=np.zeros((2048,2048,4),np.float32)
for i,(k,v) in enumerate(((tower,0),(tower,1),(bank,0),(bank,1),(scraps,0),(scraps,1),(bars,0),(bars,1))): f,a=paint(k(v),k in(scraps,bars),.42 if k is bars else 1.); y,x=i//2*H,i%2*W; S[y:y+H,x:x+W,:3]=f[...,::-1]; S[y:y+H,x:x+W,3]=a*255; print(k.__name__,round(float(a.mean()),2))
cv2.imwrite(f'{O}/clouds2.webp',np.clip(S,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
# ---- the high sheets, on a tile that repeats
M=1024
def noise(b,s,ax=1.): f=np.fft.fft2(np.random.default_rng(s).normal(size=(M,M))); fx,fy=np.meshgrid(np.fft.fftfreq(M)*M*ax,np.fft.fftfreq(M)*M); k=np.hypot(fx,fy); k[0,0]=1; g=k**(-b/2)*(k>1.2); g[0,0]=0; q=np.fft.ifft2(f*g).real; return q/q.std()
patch,bend=noise(3.4,11),noise(3.6,12)
C=np.zeros((M,M,3),np.uint8); A=np.zeros((M,M),np.uint8); nr=30; PF=[]
for j in range(nr):   # rows of small rolls, each broken into puffs; the rows bend and the field has holes
    y0=(j+.5)*M/nr; x=r.random()*30
    while x<M:
        i=int(x)%M; y=y0+bend[int(y0)%M,i]*13; v=patch[int(y)%M,i]; y+=r.normal()*6; s=(4.5+9*r.random())*np.clip(.70+.42*v,.0,1.3); x+=max(s,6)*(2.0+1.1*r.random()**2)+(24 if r.random()<.10 else 2)
        if v>-.6 and s>3.2: PF.append((x%M,y%M,s))
for x,y,R in PF:
    for lay in range(26):
        a,q=r.random()*6.283,r.random()**.6; dx,dy=np.cos(a)*q,np.sin(a)*q; z=np.sqrt(max(1-q*q,0)); v=np.array([dx,-dy,z])+r.normal(size=3)*.12; v/=np.linalg.norm(v); c=(float((v[0]*.5+.5)*255),float((v[1]*.5+.5)*255),float(np.clip(z*.9,0,1)*255)); st=r.bit_generator.state
        for ox in(-M,0,M):
            for oy in(-M,0,M):
                X,Y=x+dx*R*1.25+ox,y+dy*R*.85+oy
                if -40<X<M+40 and -40<Y<M+40: r.bit_generator.state=st; both(C,A,X,Y,R*.30+1.2,c,0,1.7)
wr=lambda im,s: cv2.GaussianBlur(np.tile(im,(3,3)+(1,)*(im.ndim-2)),(0,0),s)[M:2*M,M:2*M]
a=A.astype(np.float32)/255; f=C.astype(np.float32); w=(a>.5)*1.; bl=wr(f*w[...,None],5); bw=wr(w,5); f=np.where(w[...,None]>0,f,bl/np.maximum(bw,.02)[...,None]*np.clip(bw/.02,0,1)[...,None]+128*(1-np.clip(bw/.02,0,1))[...,None]); cv2.imwrite(f'{O}/mack.webp',np.clip(np.dstack([f[...,::-1],wr(a,.8)*255]),0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
Q=np.zeros((M,M),np.float32)   # mares' tails: a bright head, and long hairs combed out behind it and curling down
for _ in range(27):
    hx,hy=r.random(2)*M; L=150+330*r.random(); cu=(.25+.5*r.random())*r.choice([-1,1],p=[.25,.75]); wd=8+24*r.random()**1.5; B=np.zeros((M,M),np.uint8)
    for k in range(int(26+wd)):
        o=r.normal()*wd; l=L*(.45+.6*r.random()); t=np.linspace(0,1,18); X=hx+l*t+r.normal()*30; Y=hy+o*(1-.35*t)+cu*l*t*t*.55+3*np.sin(t*6+o); v=int(40+90*r.random()); th=int(1+2.6*r.random())
        for ox in(-M,0,M):
            for oy in(-M,0,M):
                p=np.c_[X+ox,Y+oy]
                if p[:,0].max()<0 or p[:,0].min()>M or p[:,1].max()<0 or p[:,1].min()>M: continue
                for a0 in range(0,17,2): cv2.polylines(B,[P(p[a0:a0+3])],False,int(v*(1-.055*a0)*(1 if a0 else .7)),th,cv2.LINE_AA,3)
    Q=1-(1-Q)*(1-B.astype(np.float32)/255*.9)
Q=wr(Q,1.3)*.75+wr(Q,7)*.5; Q=np.clip(Q*(1+.25*noise(2.,14)),0,1); cv2.imwrite(f'{O}/mares.webp',np.dstack([Q*255]*3).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
