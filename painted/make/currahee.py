# Currahee, painted over: its woods given treetops, the bare rock under the summit, and the road winding up it. python3 currahee.py DIR   (works on far_p0/far_p1 after farwoods.py)
import cv2,numpy as np,sys
D=sys.argv[1]; A=[cv2.imread(f'{D}/far_p{i}.webp',-1) for i in(0,1)]; a=np.concatenate(A,1); H,W=a.shape[:2]; r=np.random.default_rng(5); px=W/360; X=lambda b:W/2+b*px; Y=lambda e:(18.5-e)*px   # bearing from north, height above the horizon, in degrees
al=a[...,3]/255.; l=(a[...,:3][...,::-1]/255.)**2.2*4; sil=np.argmax(al>.5,0).astype(float)
# treetops: small rounded dabs, bright on the sunny (east) shoulder and dark beneath, thinner the higher and farther they are
sh=np.zeros((H,W),np.float32); xs=np.arange(int(X(-26)),int(X(26))); top=sil[xs]
for k in range(15000):
    x=xs[r.integers(len(xs))]; y0=sil[x]; y1=Y(2.4); 
    if y1-y0<4: continue
    y=y0+1+(y1-y0)*r.random(); s=1.7+2.6*(y-Y(18))/(Y(2)-Y(18))+.8*r.random(); c=(int(x*8),int(y*8)); cv2.ellipse(sh,c,(int(s*8*1.1),int(s*8*.9)),0,0,360,-.55-.3*r.random(),-1,cv2.LINE_AA,3); cv2.ellipse(sh,(int((x+s*.3)*8),int((y-s*.35)*8)),(int(s*8*.75),int(s*8*.55)),0,0,360,.45+.55*r.random(),-1,cv2.LINE_AA,3)
sh*=(al>.6); near=np.clip((np.arange(H)[:,None]-Y(17))/(Y(3)-Y(17)),0,1); l*=1+(sh*(.10+.13*near))[...,None]
# the rock face
m=np.zeros((H,W),np.float32); pk=int(X(-26))+int(np.argmin(sil[int(X(-14)):int(X(8))]))+int(X(-14))-int(X(-26)); py=sil[pk]; print('summit at bearing',round((pk-W/2)/px,1),'height',round(18.5-py/px,1))
for k in range(34): x=pk+r.normal()*1.6*px+px*.9; y=py+px*(1.25+.55*r.random())+abs(x-pk)*.10; cv2.ellipse(m,(int(x*8),int(y*8)),(int((4+8*r.random())*8),int((1.5+2*r.random())*8)),float(r.normal()*8+6),0,360,.35+.4*r.random(),-1,cv2.LINE_AA,3)
m=cv2.GaussianBlur(m,(0,0),.7)[...,None]; base=l[int(py+px*1.5),pk]; l=l*(1-m)+np.array([.60,.58,.55])*(.35+.65*base.mean()/.5)*m if base.mean()<.5 else l*(1-m)+(base*1.18+np.array([.05,.03,.02]))*m
# the road: long bends back and forth across the south face, wider toward the foot, broken where trees stand in front of it
P=np.array([(.5,2.2),(2.2,3.4),(1.6,4.4),(-1.6,5.2),(-5.6,6.3),(-7.4,7.4),(-5.0,8.4),(-1.2,9.1),(1.2,10.1),(-.8,11.2),(-4.6,12.0),(-6.2,13.0),(-4.8,13.9),(-3.0,14.7)]); s=np.linspace(0,1,len(P)); S=np.linspace(0,1,900); from scipy.interpolate import CubicSpline as CS; Q=CS(s,P)(S); q0=((pk-W/2)/px)+4.6; el=18.5-py/px; Q[:,0]+=np.linspace(0,1,900)*q0; Q[:,1]=2.2+(Q[:,1]-2.2)*(el-3.0)/12.5
rd=np.zeros((H,W),np.float32); 
for i in range(len(S)-1): w=5.4*(1-S[i])**1.3+1.5; cv2.line(rd,(int(X(Q[i,0])*8),int(Y(Q[i,1])*8)),(int(X(Q[i+1,0])*8),int(Y(Q[i+1,1])*8)),1.,max(1,int(round(w*(.8+.2*np.sin(i*.09))))),cv2.LINE_AA,3)
br=cv2.GaussianBlur(np.random.default_rng(9).normal(size=(H,W)).astype(np.float32),(0,0),3.0); br/=br.std(); rd=cv2.GaussianBlur(rd,(0,0),.7)*np.clip((1.25-.95*np.clip((Y(6)-np.arange(H)[:,None])/(Y(6)-Y(16)),0,1))+.75*br,0,1)*(1-.75*np.clip(np.abs(sh),0,1)); # low down it lies open; higher up the woods close over it and only stretches of it show
ow=(rd*.82*(al>.6))[...,None]; hz=np.clip(1-near,0,1)[...,None]; tone=np.array([1.02,.66,.40])*(1-.45*hz)+np.array([.46,.58,.62])*.45*hz; l=l*(1-ow)+tone*ow
a[...,:3]=np.clip((np.clip(l,0,4)/4)**(1/2.2)*255,0,255)[...,::-1]
for i in(0,1): cv2.imwrite(f'{D}/far_p{i}.webp',a[:,i*W//2:(i+1)*W//2],[cv2.IMWRITE_WEBP_QUALITY,92])
cv2.imwrite('/tmp/far.jpg',cv2.resize((a[...,:3]*al[...,None]+225*(1-al[...,None])).astype(np.uint8)[:,int(X(-30)):int(X(30))],None,fx=1,fy=1))
