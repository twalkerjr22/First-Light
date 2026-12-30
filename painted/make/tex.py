import numpy as np,cv2,os
N=1024
def fn(beta,seed,sx=1,sy=1,n=N,lo=0,m=None):   # tiling cloud noise; sx, sy stretch it
    m=m or n; r=np.random.default_rng(seed); f=np.fft.fft2(r.normal(size=(m,n))); ky,kx=np.meshgrid(np.fft.fftfreq(m)*m,np.fft.fftfreq(n)*n,indexing='ij'); k=np.hypot(kx/sx,ky/sy); k[0,0]=1; a=k**(-beta/2)*(np.hypot(kx,ky)>=lo); a[0,0]=0; x=np.fft.ifft2(f*a).real; return x/x.std()
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def save(name,col,h,rough,tile,q=88,strength=1.0,n=N):   # h in metres, tile = metres across
    m=h.shape[0]; px=tile/n; gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2/px*strength; gy=(np.roll(h,1,0)-np.roll(h,-1,0))/2/px*strength; l=np.sqrt(gx*gx+gy*gy+1); nx,ny=-gx/l,-gy/l
    nr=np.dstack([rough if np.ndim(rough) else np.full(h.shape,rough),ny*.5+.5,nx*.5+.5]); cv2.imwrite(f'site/t/{name}.jpg',np.clip(col[...,::-1]*255,0,255).astype(np.uint8),[1,q]); cv2.imwrite(f'site/t/{name}_n.jpg',np.clip(nr*255,0,255).astype(np.uint8),[1,q]); print(name,os.path.getsize(f'site/t/{name}.jpg')//1000,os.path.getsize(f'site/t/{name}_n.jpg')//1000)
Y,X=np.mgrid[0:N,0:N]/N; C=lambda *c:np.array(c,float)
def grain(seed,rows,n=N,m=N):   # board grain running along x, each board its own
    g=fn(1.7,seed,.035,1,n,2,m)*.6+fn(1.1,seed+1,.02,1,n,20,m)*.5; out=np.zeros_like(g); r=np.random.default_rng(seed+5)
    b=(np.arange(m)*rows//m)
    for i in range(rows): out[b==i]=np.roll(np.roll(g,r.integers(n),1),r.integers(m),0)[b==i]
    return out,np.repeat(b[:,None],n,1)
# painted lap siding: twelve boards, 2.4 m
g,b=grain(1,12); v=(Y*12)%1; r=np.random.default_rng(2); tone=(1+.07*r.normal(size=12))[b]
peel=S(1.35,1.8,fn(1.9,7,.35,1,lo=3)+.35*g+.55*S(.8,1,v)); streak=fn(2.0,9,1,.06,lo=4); dirt=S(-.2,2.2,streak+.5*fn(2.2,10))
paint=C(.70,.665,.55)*(tone*(1-.05*g*.5))[...,None]*(1-.20*dirt[...,None]*C(.8,1,1.25)); wood=C(.46,.41,.345)*(1+.16*g)[...,None]*tone[...,None]
col=paint*(1-peel[...,None])+wood*peel[...,None]; gap=S(.94,.985,v); col*=(1-.72*gap)[...,None]; col*=(1-.16*S(.10,.0,v))[...,None]
h=(v)*.012-.014*gap+.0005*g-.0007*peel; nail=np.zeros((N,N),np.float32)
for i in range(12):
    for x in(.12,.45,.79): cv2.circle(nail,(int(x*N),int((i+.80)*N/12)),3,1,-1)
col*=(1-.45*cv2.GaussianBlur(nail,(0,0),1.2)-.18*cv2.GaussianBlur(nail,(0,0),9,sigmaY=22)*6)[...,None].clip(.4,1); save('siding',col,h,.82+.1*peel-.08*(1-peel)*S(0,1,-streak),2.4)
# raw planks, ten boards, 2 m, grain along u
g,b=grain(21,10); v=(Y*10)%1; r=np.random.default_rng(22); tone=(1+.13*r.normal(size=10))[b]; warm=(r.random(10))[b]; ed=np.minimum(v,1-v); gap=S(.035,.012,ed)
grey=S(-.5,1.6,fn(2,23,.2,1)); col=(C(.47,.355,.235)*(1-grey[...,None]*.55)+C(.46,.43,.385)*grey[...,None]*.55)*(1+.20*g)[...,None]*tone[...,None]*(1+.12*(warm-.5))[...,None]
kn=np.zeros((N,N),np.float32); 
for k in range(26): x,y=r.random()*N,(r.integers(10)+.2+.6*r.random())*N/10; cv2.ellipse(kn,(int(x),int(y)),(int(9+r.random()*8),int(5+r.random()*4)),0,0,360,1,-1)
kb=cv2.GaussianBlur(kn,(0,0),2); col*=(1-.55*kb)[...,None]*(1-.85*gap)[...,None]; nail=np.zeros((N,N),np.float32)
for i in range(10):
    for x in(.03,.53): 
        for q in(.25,.75): cv2.circle(nail,(int(x*N),int((i+q)*N/10)),3,1,-1)
col*=(1-.6*cv2.GaussianBlur(nail,(0,0),1.2))[...,None]; save('planks',col,.0012*g*.5-.006*gap-.001*nail,.86,2.0,strength=.9)
# roofing felt, two courses to 2 m
gr=fn(.3,31,lo=60); cl=fn(2.1,32); v=(Y*2)%1; seam=S(.03,.0,v); lap=S(.0,.06,v); col=C(.155,.165,.145)*(1+.20*gr*.5+.14*cl)[...,None]; col=col*(1+.35*S(.8,2,fn(2,33,1,.2)))[...,None]; col*=(1-.45*S(.018,.004,np.abs(v-.012)))[...,None]; tar=S(1.35,1.7,fn(2.4,35,1,.5)); col*=(1-.45*tar)[...,None]
save('roof',col,.0009*gr*.6+.004*lap+.003*fn(2.4,36)*.6,.93-.25*tar,2.0,84)
# canvas, 2 m, a seam each metre
wv=np.sin(X*2*np.pi*170)*np.sin(Y*2*np.pi*170); fold=fn(2.6,41,1,.45); st=S(.6,2.4,fn(2.2,42)); u=(X*2)%1; sm=S(.02,.012,np.abs(u-.5)); stitch=S(.0035,.0015,np.abs(np.abs(u-.5)-.013))*(np.sin(Y*2*np.pi*150)>0)
col=C(.405,.385,.255)*(1+.05*wv+.045*fn(1.2,43)+.07*fold)[...,None]*(1-.20*st[...,None]*C(.8,1,1.1)); col*=(1-.10*sm-.35*stitch)[...,None]; col+=S(1.2,2.6,fn(2,45))[...,None]*.05
save('canvas',col,.0025*fold+.0018*sm+.00022*wv,.94,2.0,86)
# cinder block, 1.6 m
v=(Y*8)%1; row=(Y*8).astype(int); u=(X*4+.5*(row%2))%1; e=np.minimum(np.minimum(u,1-u)*2,np.minimum(v,1-v)); mort=S(.055,.03,e); cid=((X*4+.5*(row%2)).astype(int)%4)*8+row; r=np.random.default_rng(51); tn=(1+.08*r.normal(size=64))[cid]; pit=S(1.1,2.0,fn(.6,52,lo=30)); col=C(.52,.505,.465)*tn[...,None]*(1+.06*fn(1,53)-.45*pit)[...,None]*(1-.16*S(0,2,fn(2,54)))[...,None]; col=col*(1-mort[...,None])+C(.44,.42,.38)*mort[...,None]; save('block',col,-.006*mort-.003*pit+.0004*fn(.8,55),.95,1.6)
# olive drab painted metal and a plain cloth ground for bedding are tinted from this pale, scuffed ground
sc=S(1.7,2.3,fn(1.4,61,.2,1))+S(1.8,2.4,fn(1.4,62,1,.2)); col=np.ones((N,N,3))*.80*(1+.05*fn(1.8,63)+.03*fn(.6,64))[...,None]*(1-.18*S(.5,2.2,fn(2.2,65)))[...,None]; col=col+sc[...,None]*.16; save('paint',col,.0004*fn(2,66)-.0003*sc,.62+.15*S(0,2,fn(2,67)),1.5,84)
# walnut for the rifle, 1024 x 512
g,_=grain(71,1,1024,512); g2=fn(2,73,.12,1,1024,1,512); po=S(1.2,2.0,fn(.5,74,.05,1,1024,40,512)); col=np.ones((512,1024,3))*C(.80,.77,.74)*(1+.13*g+.16*g2)[...,None]*(1-.34*po)[...,None]; h=-.00014*po+.00004*g; m=512; px=.45/1024; gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2/px; gy=(np.roll(h,1,0)-np.roll(h,-1,0))/2/px; cv2.imwrite('site/t/walnut.jpg',np.clip(col[...,::-1]*255,0,255).astype(np.uint8),[1,88]); cv2.imwrite('site/t/walnut_n.jpg',np.clip(np.dstack([np.full(h.shape,.5)+.2*po,-gy*.5+.5,-gx*.5+.5])*255,0,255).astype(np.uint8),[1,88])
# herringbone twill: columns of slanted ribs, turned about
M=512; y,x=np.mgrid[0:M,0:M]/M; c=8; cx=(x*c); d=np.where(cx.astype(int)%2==0,1,-1); ph=(y*26+d*(cx%1)*2.2); rib=.5+.5*np.sin(ph*2*np.pi); br=S(.06,.0,np.minimum(cx%1,1-cx%1)); th=fn(.4,81,n=M,lo=40); hh=(rib-.5*br); col=np.ones((M,M,3))*.86*(.80+.24*rib-.16*br+.05*th)[...,None]; px=1/M; gx=(np.roll(hh,-1,1)-np.roll(hh,1,1))/2; gy=(np.roll(hh,1,0)-np.roll(hh,-1,0))/2; l=1.1; cv2.imwrite('site/t/twill.jpg',np.clip(col*255,0,255).astype(np.uint8),[1,85]); cv2.imwrite('site/t/twill_n.jpg',np.clip(np.dstack([rib,-gy*l*.5+.5,-gx*l*.5+.5])*255,0,255).astype(np.uint8),[1,88])
# clouds for breaking up large surfaces: three scales in one picture
cl=[np.clip(fn(b_,s,n=512)*.17+.5,0,1) for b_,s in((2.0,91),(1.5,92),(2.6,93))]; cv2.imwrite('site/t/cloud.jpg',(np.dstack(cl)*255).astype(np.uint8),[1,86])
