# The bark, painted anew in the strokes and browns of Troy's picture: long upright dabs, warm lights, cool dark gaps. Repeats both ways
import numpy as np,cv2
S=cv2.imread('src.png',-1).astype(np.float32)/255; A=S[...,3]; C=S[...,2::-1]
P=np.concatenate([C[1130:1330,818:898].reshape(-1,3),C[960:1330,300:336].reshape(-1,3),C[1160:1330,1425:1455].reshape(-1,3)]); l=P@[.3,.59,.11]; o=np.argsort(l); P=P[o]; l=l[o]; print('dark',P[len(P)//20],'mid',P[len(P)//2],'light',P[-len(P)//20],P[-len(P)//100])
N=1024; r=np.random.default_rng(5); im=np.zeros((N,N,3),np.float32)+P[len(P)//4]; hgt=np.zeros((N,N),np.float32)
def stroke(x,y,w,h,col,z,a=1.):
    # a dab with a ragged end, laid with its own lean
    n=14; t=np.linspace(0,1,n); lean=r.normal()*.05*h; wd=w*np.sin(np.pi*np.clip(t*.86+.10,0,1))**.45*(1+r.normal(size=n)*.10); cx=x+lean*(t-.5)+np.sin(t*5+r.random()*6)*w*.12; ys=y+h*(t-.5); L=np.c_[cx-wd/2,ys]; R=np.c_[cx+wd/2,ys][::-1]; pts=np.r_[L,R]
    for dx in(-N,0,N):
        for dy in(-N,0,N):
            q=pts+[dx,dy]
            if q[:,0].max()<0 or q[:,0].min()>N or q[:,1].max()<0 or q[:,1].min()>N: continue
            m=np.zeros((N,N),np.uint8); cv2.fillPoly(m,[np.round(q*8).astype(np.int32)],255,cv2.LINE_AA,3); m=m.astype(np.float32)/255*a; im[:]=im*(1-m[...,None])+col*m[...,None]; hgt[:]=hgt*(1-m)+z*m
BR=np.array([1.32,.93,.66]); BR/=BR@[.3,.59,.11]
def pick(a,b): c=P[int(len(P)*r.uniform(a,b))]; q=c@[.3,.59,.11]; return c*.30+BR*q*.70
base=pick(.3,.3); im[:]=base
for k in range(150): stroke(r.random()*N,r.random()*N,r.uniform(50,95),r.uniform(160,420),pick(.10,.40),r.uniform(.2,.4))
for k in range(210): stroke(r.random()*N,r.random()*N,r.uniform(28,62),r.uniform(120,340),pick(.35,.70),r.uniform(.45,.75))
for k in range(120): stroke(r.random()*N,r.random()*N,r.uniform(9,22),r.uniform(110,360),pick(.01,.14),r.uniform(.0,.15),.9)
for k in range(80): stroke(r.random()*N,r.random()*N,r.uniform(12,30),r.uniform(110,300),pick(.72,.93),r.uniform(.75,1.),.92)
for k in range(9): stroke(r.random()*N,r.random()*N,r.uniform(20,44),r.uniform(50,130),np.array([.34,.31,.19])*r.uniform(.8,1.1),.8,.55)   # a little moss
y,x=np.mgrid[0:N,0:N]; br=np.sin(x*.9+np.sin(y*.02)*3)*.5+np.sin(x*2.3+1)*.5; im*=1+.030*br[...,None]; im=np.clip(im,0,1)
cv2.imwrite('trunk_p.jpg',(im[...,::-1]*255).astype(np.uint8),[1,90]); h=cv2.GaussianBlur(np.tile(hgt,(3,3)),(0,0),3)[N:2*N,N:2*N]; gx=(np.roll(h,-1,1)-np.roll(h,1,1)); gy=(np.roll(h,-1,0)-np.roll(h,1,0)); n=np.dstack([-gx*9,-gy*5,np.ones_like(h)]); n/=np.linalg.norm(n,axis=-1,keepdims=True); cv2.imwrite('trunk_n.jpg',np.dstack([np.full_like(h,.92*255),(n[...,1]*.5+.5)*255,(n[...,0]*.5+.5)*255]).astype(np.uint8),[1,90]); cv2.imwrite('/tmp/bark.jpg',cv2.resize(np.tile(im,(2,2,1))[...,::-1]*255,(1000,1000)))
