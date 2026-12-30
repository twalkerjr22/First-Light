# The painted leaves and needles, one stroke at a time, and the painted lawn. python3 leaves.py OUT
# leaves.webp: 4 x 4 sprays. Row 0: loblolly pine (long needles) x2, shortleaf and Virginia pine (short needles) x2. Row 1: oak. Row 2: tulip poplar and sweetgum. Row 3: hickory x2, dogwood x2.
import numpy as np,cv2,sys
O=sys.argv[1]; S=1024; SH=8; r=np.random.default_rng(7)
def cell(kind):
    L=np.zeros((S,S,3),np.uint8); M=np.zeros((S,S),np.uint8); P=lambda a:np.round(np.asarray(a)*SH).astype(np.int32)
    def poly(p,c): cv2.fillPoly(L,[P(p)],tuple(float(v) for v in np.clip(c,0,255)),cv2.LINE_AA,3); cv2.fillPoly(M,[P(p)],255,cv2.LINE_AA,3)
    def stroke(p0,a,ln,w,bend,c):   # one tapered stroke of the brush
        t=np.linspace(0,1,7); ang=a+bend*t; x=np.r_[0,np.cumsum(np.cos(ang[:-1]))]*ln/6; y=np.r_[0,np.cumsum(np.sin(ang[:-1]))]*ln/6; q=np.c_[x,y]+p0; n=np.c_[-np.sin(ang),np.cos(ang)]; wd=w*np.sin(np.pi*(.16+.84*t)**.75)[:,None]+.6; poly(np.r_[q+n*wd,(q-n*wd)[::-1]],c); return q[-1]
    base=np.array([S*.5,S*.97]); G=lambda rr,g,b:np.array([rr,g,b],float)
    if kind in('lob','short'):
        n=5 if kind=='lob' else 7; ln=S*(.33 if kind=='lob' else .215); hub=[]; stem=G(118,88,58)
        for k in range(n):
            t=(k+.5)/n; h=np.array([S*(.5+(.20 if kind=='lob' else .27)*np.sin(k*2.4)*(1-.4*t)),S*(.80-.46*t)]) if k<n-1 else np.array([S*.5,S*.36]); hub.append(h); a=np.arctan2(h[1]-(base[1]-(1-t)*0),h[0]-base[0]); d=np.linalg.norm(h-base); stroke(base,a+.0,d,7,0,stem*(.75+.3*r.random()))
        for layer in range(3):
            for h in hub:
                m=(46,40,24)[layer] if kind=='lob' else (40,34,20)[layer]
                for _ in range(m):
                    up=-np.pi/2; a=up+r.normal()*1.05 if r.random()<.86 else r.random()*6.28; l=ln*(.62+.45*r.random())*(1-.16*layer); v=(.50,.80,1.14)[layer]*(.84+.32*r.random()); c=(G(96,126,46) if kind=='lob' else G(70,112,54)); c=c*v+G(26,16,-2)*max(0,r.normal())*.7*(layer>0)
                    stroke(h+r.normal(size=2)*6,a,l,(4.6 if kind=='lob' else 4.4)*(.8+.5*r.random()),r.normal()*.22+.12*np.sign(np.cos(a)),c)
    else:
        shape=dict(oak=(118,46),poplar=(112,64),gum=(104,62),hick=(138,34),dog=(116,44))[kind]; col=dict(oak=G(84,122,44),poplar=G(122,156,58),gum=G(94,140,52),hick=G(112,142,46),dog=G(98,146,72))[kind]; N=dict(oak=112,poplar=88,gum=100,hick=120,dog=104)[kind]; tw=G(104,84,62)
        for k in range(7): stroke(base,-np.pi/2+(k-3)*.27,S*(.58+.20*np.cos(k-3)),6,r.normal()*.15,tw*(.7+.3*r.random()))
        def leaf(c,a,ln,w,v):
            t=np.linspace(0,1,15); 
            if kind=='oak': f=np.sin(np.pi*t**.80)**.7*(1+.34*np.cos(t*np.pi*6.4))*.86
            elif kind=='poplar': f=np.where(t<.86,np.sin(np.pi*np.clip(t*1.0,0,1)**.55)**.5*(1+.22*np.cos(t*np.pi*3.1)),.42*(1-(t-.86)/.14*.55))
            elif kind=='gum': f=np.sin(np.pi*t**.62)**.6*(1+.42*np.cos(t*np.pi*5.2+.6))*.86
            else: f=np.sin(np.pi*t**.85)**1.0
            d=np.array([np.cos(a),np.sin(a)]); n=np.array([-d[1],d[0]]); bend=r.normal()*.10*ln; ax=c+d*(t[:,None]*ln)+n*(bend*t**2)[:,None]; A=ax+n*(f*w)[:,None]; B=ax-n*(f*w)[:,None]; hue=G(r.normal()*9,r.normal()*7,r.normal()*6); 
            if min(A.min(),B.min())<S*.02 or max(A.max(),B.max())>S*.985: return
            cc=col*v+hue; lit=1.13 if n[1]<0 else .87
            poly(np.r_[A,ax[::-1]],cc*lit); poly(np.r_[B,ax[::-1]],cc*(2-lit)); q=P(ax); cv2.polylines(L,[q],False,tuple(float(x) for x in np.clip(cc*1.32,0,255)),2,cv2.LINE_AA,3)
        for k in range(N):
            f=k/N; ang=-np.pi/2+r.normal()*.75; d=S*(.10+.66*r.random()**.7)*(1-.18*abs(ang+np.pi/2)); c=base+np.array([np.cos(ang),np.sin(ang)])*d; c[0]=np.clip(c[0],S*.13,S*.87); c[1]=np.clip(c[1],S*.16,S*.93); a=ang+r.normal()*.7; ln,w=shape; s=(.80+.45*r.random()); leaf(c,a,ln*s,w*s,(.52+.66*f)*(.90+.2*r.random()))
    a=M.astype(np.float32)/255; c=L[...,:].astype(np.float32); m=np.maximum(a,1e-3)[...,None]; c=np.where(a[...,None]>.02,np.clip(c/m,0,255),0); return c,a
K=['lob','lob','short','short','oak','oak','oak','oak','poplar','poplar','gum','gum','hick','hick','dog','dog']; C=np.zeros((2048,2048,3),np.float32); A=np.zeros((2048,2048),np.float32)
for i,k in enumerate(K):
    c,a=cell(k); f=a.copy(); w=c*f[...,None]; b=cv2.GaussianBlur(w,(0,0),22)/np.maximum(cv2.GaussianBlur(f,(0,0),22),1e-3)[...,None]; w=cv2.resize(w,(512,512),interpolation=cv2.INTER_AREA); a2=cv2.resize(a,(512,512),interpolation=cv2.INTER_AREA); b=cv2.resize(b,(512,512)); mean=(c*f[...,None]).sum((0,1))/f.sum(); b=np.where(b.sum(-1,keepdims=True)>30,b,mean); y,x=i//4*512,i%4*512; C[y:y+512,x:x+512]=np.where(a2[...,None]>.04,w/np.maximum(a2,.04)[...,None],b); A[y:y+512,x:x+512]=a2; print(k,'covers',round(float(a.mean()),2),'mean',mean.round())
cv2.imwrite(f'{O}/leaves.webp',np.dstack([np.clip(C[...,::-1],0,255),A*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
# ---- the lawn, seen from above: short blades laid over one another in patches of slightly different green, a little clover, the odd dry blade. It repeats without a seam.
N=1024; Q=2; W=N*Q; img=np.zeros((W,W,3),np.uint8)
def noise(b,s): f=np.fft.fft2(np.random.default_rng(s).normal(size=(N,N))); k=np.hypot(*np.meshgrid(np.fft.fftfreq(N)*N,np.fft.fftfreq(N)*N)); k[0,0]=1; g=k**(-b/2)*(k>1.5); g[0,0]=0; q=np.fft.ifft2(f*g).real; return q/q.std()
n1,n2,n3=noise(2.6,1),noise(2.0,2),noise(2.2,3); img[:]=(68,74,34)
def blade(x,y,a,l,w,c):
    d=np.array([np.cos(a),np.sin(a)]); n=np.array([-d[1],d[0]]); b=r.normal()*.18*l; q=np.array([[x,y]+n*w,[x,y]+d*l*.55+n*(w*.8+b*.3),[x,y]+d*l+n*b,[x,y]+d*l*.55+n*(-w*.8+b*.3),[x,y]-n*w]); 
    for ox in(0,-W,W):
        for oy in(0,-W,W):
            z=q+[ox,oy]
            if z[:,0].max()<0 or z[:,0].min()>W or z[:,1].max()<0 or z[:,1].min()>W: continue
            cv2.fillPoly(img,[np.round(z*SH).astype(np.int32)],tuple(float(v) for v in np.clip(c,0,255)),cv2.LINE_AA,3)
A1,B1,C1=np.array([78,90,42.]),np.array([112,116,56.]),np.array([150,134,82.])
for lay,(cnt,v) in enumerate(((9000,.72),(15000,.92),(12000,1.12))):
    for _ in range(cnt):
        x,y=r.random(2)*W; i,j=int(y/Q)%N,int(x/Q)%N; t=np.clip(.5+.32*n1[i,j]+.10*r.normal(),0,1); c=A1*(1-t)+B1*t; 
        if n2[i,j]>1.15 and r.random()<.5: c=c*.6+C1*.4
        a=n3[i,j]*1.5+r.normal()*.75; l=(38+34*r.random()); blade(x,y,a,l,4.2+2.6*r.random(),c*v*(.90+.2*r.random()))
g=cv2.resize(img,(N,N),interpolation=cv2.INTER_AREA); cv2.imwrite(f'{O}/lawn.jpg',g[...,::-1],[1,88]); print('lawn mean',g.reshape(-1,3).mean(0))
