# the four gate faces for the game: skinX(.jpg,_p.jpg,_n.jpg), eyeX.png. Dabs of paint on cheeks and neck; round the eyes and mouth the brush is small, or the look of the man is lost
import cv2,numpy as np,sys; from assets_kuw import kuw
T='/home/claude/first-light/game/t/'; R=cv2.imread; w=lambda n,a,q:cv2.imwrite(T+n+'.jpg',np.clip(a,0,255).astype(np.uint8),[1,q])
for k in (sys.argv[1] if len(sys.argv)>1 else 'ABCD'):
    s=cv2.resize(R(f'skin{k}.png'),(1536,1536),interpolation=cv2.INTER_AREA); m=cv2.resize(R(f'skin{k}_m.png',0),(1536,1536)).astype(np.float32)[...,None]/255; w('skin'+k,s,88)
    n=R(f'skin{k}_n.png'); r=R(f'skin{k}_r.png',0); w(f'skin{k}_n',cv2.resize(np.dstack([r,n[...,1],n[...,2]]),(1536,1536),interpolation=cv2.INTER_AREA),86)
    big=cv2.GaussianBlur(kuw(s,5,1,False),(0,0),1.6); fine=cv2.GaussianBlur(kuw(s,2,1,False),(0,0),.5); p=(.70*big+.30*s)*(1-m)+(.55*fine+.45*s)*m; l=p.mean(2,keepdims=True); p=l+(p-l)*1.04; w(f'skin{k}_p',p,88); cv2.imwrite(T+f'eye{k}.png',R(f'eye{k}.png'))
