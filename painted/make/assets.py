import numpy as np,cv2,os,sys
from exr import load
T='site/t/'; H='/home/claude/src3/godot_hterrain_demo/addons/zylann.hterrain_demo/textures/ground/src/'; G3='/home/claude/src3/Terrain3D/project/demo/assets/textures/'
def kuw(img,r,passes=1,wrap=True):   # brushy flattening: each pixel takes the calmest of eight neighbouring patches
    x=img.astype(np.float32); 
    for _ in range(passes):
        b=r*3; y=cv2.copyMakeBorder(x,b,b,b,b,cv2.BORDER_WRAP if wrap else cv2.BORDER_REFLECT); g=cv2.cvtColor(y,cv2.COLOR_BGR2GRAY) if y.ndim==3 else y; s=2*r+1; k=cv2.getGaussianKernel(s,r*.6); m=cv2.sepFilter2D(y,-1,k,k); mg=cv2.sepFilter2D(g,-1,k,k); v=cv2.sepFilter2D(g*g,-1,k,k)-mg*mg
        best=np.full(g.shape,1e18,np.float32); out=np.zeros_like(y); R=int(r*1.15)
        for a in range(8): dx,dy=int(round(np.cos(a*np.pi/4)*R)),int(round(np.sin(a*np.pi/4)*R)); vv=np.roll(v,(dy,dx),(0,1)); mm=np.roll(m,(dy,dx),(0,1)); q=vv<best; best[q]=vv[q]; out[q]=mm[q]
        x=out[b:-b,b:-b]
    return x
def rich(x,sat=1.25,con=1.06):
    x=x/255.; l=x.mean(2,keepdims=True); x=l+(x-l)*sat; m=x.mean((0,1),keepdims=True); return np.clip((m+(x-m)*con)*255,0,255)
def wj(n,a,q=86): cv2.imwrite(T+n+'.jpg',np.clip(a,0,255).astype(np.uint8),[1,q])
def paint(n,a,r=5,sat=1.25,q=84,wrap=True,p=1,con=1.06): wj(n+'_p',rich(kuw(a,r,p,wrap),sat,con),q)
R=lambda p:cv2.imread(p)
if 'ground' in sys.argv or len(sys.argv)==1:
    for n in('siding','planks','roof','canvas','block'): paint(n,R(T+n+'.jpg'),4 if n!='block' else 5,1.22)
    def nr(n,nor,rough,gl=True,sz=1024):   # x, y, roughness
        a=cv2.resize(nor,(sz,sz)); r=cv2.resize(rough,(sz,sz)); r=r if r.ndim==2 else r[...,0]; wj(n+'_n',np.dstack([r,a[...,1] if gl else 255-a[...,1],a[...,2]]),86)
    g=cv2.resize(R(H+'grass/grass_albedo.png'),(1024,1024)).astype(np.float32); g37=R(G3+'ground037_alb_ht.png').astype(np.float32); g=g*np.array([.92,.88,.98]); wj('grass',g); nr('grass',R(H+'grass/grass_normal.png'),R(H+'grass/grass_roughness.png')); paint('grass',g,5,1.3)
    # Georgia clay: the photographed track, turned toward the red of the soil there
    d=R('pt/pine-forest-terrain-layer-1-color.png').astype(np.float32); m=d.mean((0,1)); d2=(d-m)*1.05+np.array([72,104,150]); wj('dirt',d2); n=R('pt/pine-forest-terrain-layer-1-normal-rough.png'); print('nr chan',n.mean((0,1))); nn=n; wj('dirt_n',np.dstack([np.clip(n[...,0].astype(float),0,255),n[...,1],n[...,2]])); paint('dirt',d2,5,1.2)
    f=R('pt/pine-forest-terrain-layer-0-color.png').astype(np.float32)*np.array([.95,.92,.88]); wj('needles',f); n=R('pt/pine-forest-terrain-layer-0-normal-rough.png'); wj('needles_n',n); paint('needles',f,5,1.1)
if 'veg' in sys.argv or len(sys.argv)==1:
    tu=cv2.imread('tuft.png',-1); cv2.imwrite(T+'tuft.webp',tu,[cv2.IMWRITE_WEBP_QUALITY,88]); tp=tu.copy(); tp[...,:3]=rich(kuw(tu[...,:3],4,1,False),1.02,1.08)*np.array([1.05,.95,.97]); al=cv2.GaussianBlur(tu[...,3].astype(np.float32),(0,0),2.2); tp[...,3]=np.clip((al-70)*3.2,0,255); cv2.imwrite(T+'tuft_p.webp',tp,[cv2.IMWRITE_WEBP_QUALITY,86])
    gr=np.dstack([R('pt/grass_medium_01-rgba.png'),cv2.imread('pt/grass_medium_01-rgba_a.png',0)]); a=gr[...,3:].astype(np.float32)/255; bl=cv2.GaussianBlur(gr[...,:3]*a,(0,0),6); bf=cv2.GaussianBlur(a[...,0],(0,0),6)[...,None]; gr[...,:3]=np.where(a>.4,gr[...,:3],bl/np.maximum(bf,.01)); gr=cv2.resize(gr,(1024,1024),interpolation=cv2.INTER_CUBIC); cv2.imwrite(T+'blade.webp',gr,[cv2.IMWRITE_WEBP_QUALITY,88])
    wj('bark',R('pt/pine_bark_diff-fa4c3ecc.png').astype(np.float32)*1.25); tk=cv2.resize(R('pt/pine_trunk_01_diff-6cc9cf26.png'),(1024,1024),interpolation=cv2.INTER_CUBIC); wj('trunk',tk*1.1); paint('trunk',tk*1.1,4,1.2)
    n=R('pt/pine_trunk_01_nor_gl-5f533d6a.png'); r=R('pt/pine_trunk_01_rough-64c48e5f.png'); wj('trunk_n',np.dstack([r[...,0],n[...,1],n[...,2]]))
if 'men' in sys.argv or len(sys.argv)==1:
    for k in 'ABCD':
        s=R(f'skin{k}.png'); s=cv2.resize(s,(1536,1536),interpolation=cv2.INTER_AREA); wj('skin'+k,s,88); n=R(f'skin{k}_n.png'); r=cv2.imread(f'skin{k}_r.png',0); n=np.dstack([r,n[...,1],n[...,2]]); wj(f'skin{k}_n',cv2.resize(n,(1536,1536),interpolation=cv2.INTER_AREA),86); sp=rich(kuw(s,5,2,False),1.18,1.05); wj(f'skin{k}_p',.85*sp+.15*s,86); cv2.imwrite(T+f'eye{k}.png',R(f'eye{k}.png'))
SCALE=1.75
if 'far' in sys.argv or len(sys.argv)==1:
    h=cv2.imread('sky.hdr',-1)[...,::-1]; W,Hh=1024,512; sh=int(round((19.9-38.7)/360*W)); h=np.roll(h,sh,1)
    # a finer sky: enlarge, then break the cloud edges up with small swirls so they are not soft
    OW,OH=4096,1024; r=np.random.default_rng(2)
    def noise(beta,seed): f=np.fft.fft2(np.random.default_rng(seed).normal(size=(OH,OW))); ky,kx=np.meshgrid(np.fft.fftfreq(OH)*OH,np.fft.fftfreq(OW)*OW/4,indexing='ij'); k=np.hypot(kx,ky); k[0,0]=1; q=k**(-beta/2)*(k>7)*np.exp(-(k/330)**2); q[0,0]=0; x=np.fft.ifft2(f*q).real; return (x/x.std()).astype(np.float32)
    X,Y=np.meshgrid(np.arange(OW,dtype=np.float32),np.arange(OH,dtype=np.float32)); el=1-Y/OH; amp=2.1*np.clip(el*6,0.15,1); mx=X/OW*W+noise(2.5,1)*amp-.5; my=Y/OH*Hh/2+noise(2.5,2)*amp*.8-.5
    pad=cv2.copyMakeBorder(h,8,8,16,16,cv2.BORDER_WRAP); sky=cv2.remap(pad,mx+16,np.clip(my,0,Hh/2+3)+8,cv2.INTER_CUBIC); lum=sky.mean(2); cl=np.clip((sky[...,0]/np.maximum(sky[...,2],1e-3)-.62)*2.4,0,1); sky*=(1+.07*noise(1.9,3)*cl)[...,None]
    sky=np.clip(sky,0,4); enc=lambda x:np.clip((x/4)**(1/2.2)*255,0,255); wj('sky',enc(sky)[...,::-1],88); sp=rich(kuw(enc(sky)[...,::-1],4,1),1.4,1.12); wj('sky_p',sp,86); print('sky mean',sky.mean((0,1)),'horizon',sky[-60:].mean((0,1)))
    env=cv2.resize(h,(256,128),interpolation=cv2.INTER_AREA); np.save('env.npy',env)
    # the distance, with the air laid over it
    o=load('pano.exr'); c=o['ViewLayer.Combined|ViewLayer.Combined'].astype(np.float32); z=o['ViewLayer.Depth|ViewLayer.Depth.Z']; a=np.clip(c[...,3],0,1); PH,PW=a.shape; u=(np.arange(PW)+.5)/PW; th=(u-.5)*2*np.pi; dx,dz=np.sin(th),-np.cos(th); su=(np.arctan2(dz,dx)/(2*np.pi)+.5)%1; hz=cv2.GaussianBlur(sky[-90:-20].mean(0,keepdims=True),(0,0),160)[0]; hz=hz[(su*OW).astype(int)%OW]
    d=np.where(z>1e5,3000,z); d=cv2.medianBlur(d.astype(np.float32),5); f=1-np.exp(-np.maximum(d-120,0)/2300); f=np.clip(f*1.0,0,.82); rgb=c[...,:3]/np.maximum(a,.02)[...,None]; rgb=rgb*SCALE*(1-f[...,None])+hz[None]*np.array([.92,.97,1.02])*f[...,None]
    # open edges of the crowns: keep colour under the alpha
    out=np.dstack([enc(rgb)[...,::-1],a*255]).astype(np.uint8); y0=0
    pt=out.copy(); pt[...,:3]=rich(kuw(out[...,:3],4,1),1.35,1.12)
    for nm,im in(('far',out),('far_p',pt)):
        for i in(0,1): cv2.imwrite(T+f'{nm}{i}.webp',im[:,i*4096:(i+1)*4096],[cv2.IMWRITE_WEBP_QUALITY,88])
    im=np.load('imp.npy').astype(np.float32); a=np.clip(im[...,3:],0,1); rgb=im[...,:3]/np.maximum(a,.03); m=cv2.GaussianBlur(im[...,:3],(0,0),5)/np.maximum(cv2.GaussianBlur(im[...,3],(0,0),5),.02)[...,None]; rgb=np.where(a>.25,rgb,m); out=np.dstack([enc(rgb*SCALE)[...,::-1],a*255]).astype(np.uint8); cv2.imwrite(T+'mid.webp',out,[cv2.IMWRITE_WEBP_QUALITY,88]); pt=out.copy(); pt[...,:3]=rich(kuw(out[...,:3],3,1,False),1.3,1.12); cv2.imwrite(T+'mid_p.webp',pt,[cv2.IMWRITE_WEBP_QUALITY,86]); print(open('imp.txt').read())
