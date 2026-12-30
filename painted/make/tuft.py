import numpy as np,cv2
rng=np.random.default_rng(5); S=2048; H=S//2; col=np.zeros((S,S,3),np.float32); al=np.zeros((S,S),np.float32); base=np.array([.23,.29,.10])
col[:]=base*.8
for q in range(4):
    ox,oy=(q%2)*H,(q//2)*H; c=np.array([ox+H/2,oy+H*.60])
    # a short twig with needles standing off it all round, longest at the tip
    tw=[c+np.array([0,H*.36]),c+np.array([rng.normal()*20,H*.12]),c+np.array([rng.normal()*20,-H*.06])]
    L=np.zeros((S,S,3),np.uint8); M=np.zeros((S,S),np.uint8)
    for a,b in zip(tw[:-1],tw[1:]): cv2.line(M,tuple(int(v*8) for v in a),tuple(int(v*8) for v in b),255,13,cv2.LINE_AA,3); cv2.line(L,tuple(int(v*8) for v in a),tuple(int(v*8) for v in b),(70,58,42),13,cv2.LINE_AA,3)
    n=560
    for k in range(n):
        t=rng.random()**.6; p=tw[0]*(1-t)+tw[2]*t if t<.5 else tw[1]*(1-(t-.5)*2)+tw[2]*(t-.5)*2; sp=(1.75-.9*t)*(rng.random()*2-1) if k%5 else rng.normal()*2.0; ln=H*(.27+.21*rng.random())*(.75+.3*t); a=-np.pi/2+sp; bend=rng.normal()*.28+.22*np.sign(sp); pts=[]
        for s in np.linspace(0,1,7): pts.append(p+np.array([np.cos(a+bend*s),np.sin(a+bend*s)])*ln*s+np.array([0,14*s*s*abs(np.cos(a))]))
        sh=(.55+.6*k/n)*(.8+.4*rng.random()); hue=np.array([1+.25*rng.random(),1,.8+.3*rng.random()]); cc=np.clip(np.array([.235,.285,.095])*sh*hue*255*1.25,0,255); pts=(np.array(pts)*8).astype(np.int32)
        cv2.polylines(M,[pts],False,255,4 if k%3 else 5,cv2.LINE_AA,3); cv2.polylines(L,[pts],False,tuple(float(v) for v in cc),4 if k%3 else 5,cv2.LINE_AA,3)
    m=M[oy:oy+H,ox:ox+H].astype(np.float32)/255; al[oy:oy+H,ox:ox+H]=m; l=L[oy:oy+H,ox:ox+H].astype(np.float32)/255; mm=np.maximum(m,1e-3)[...,None]; col[oy:oy+H,ox:ox+H]=np.where(mm>.02,np.clip(l/mm,0,1),0)
# spread colour under the holes so edges stay green
f=al.copy(); c=col*f[...,None]; bc=cv2.GaussianBlur(c,(0,0),14); bf=cv2.GaussianBlur(f,(0,0),14)[...,None]; col=np.where(f[...,None]>.05,col,bc/np.maximum(bf,1e-3)*(bf>.002)+base*(bf<=.002))
col=cv2.resize(col,(1024,1024),interpolation=cv2.INTER_AREA); al=cv2.resize(al,(1024,1024),interpolation=cv2.INTER_AREA)
cv2.imwrite('tuft.png',np.clip(np.dstack([col[...,2],col[...,1],col[...,0],al])*255,0,255).astype(np.uint8)); cv2.imwrite('tuft_a.png',(al*255).astype(np.uint8)); cv2.imwrite('tuft_v.png',(np.clip(col[...,::-1]*al[...,None]+.8*(1-al[...,None]),0,1)*255).astype(np.uint8))
