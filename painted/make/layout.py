import numpy as np,json,cv2
rng=np.random.default_rng(12); L=dict(huts=[],tents=[],props=[],trees=[],mid=[])
for z in(34,45,56,67): L['huts']+=[[14,z,0],[-14,z,1]]
for i in range(4):
    for j in range(4): L['tents'].append([33+i*8.4,33+j*9.6,round(float(rng.normal()*.015),3)])
P=lambda n,x,z,r=0,s=1,y=0:L['props'].append([n,round(x,2),round(z,2),round(r,3),s,y])
# street furniture
P('board',-4.6,29.6,1.5708+.2); P('lyster',4.5,39.6,.5); P('fire',4.75,50.5,-1.5708); P('table',-6.4,50.6,1.35); P('fire',-4.75,61.4,1.5708); P('barrel',4.4,60.9,.3); P('barrel',4.95,61.6,1.2)
P('crate',6.0,39.5,.12); P('crate',6.95,39.65,-.06); P('crateb',6.3,39.5,.3,1,.55); P('crateb',5.4,29.2,.5); P('jeep',-3.35,33.2,3.05); P('line',-15,50.5,0); P('line',15,61.5,.02); P('line',15,39.6,0) if False else None
P('flag',0,6,0); P('bags',-1.9,24.7,.0,1); P('bags',7.5,24.9,.05,1); P('table',26.4,28.2,.2); P('table',26.2,47,1.5); P('lyster',28,56,.2); P('barrel',27.6,35.5,0); P('crate',28.2,38.2,1.4); P('crateb',28.3,38.2,1.1,1,.55)
# motor park, west side
P('jeep',-31.5,30.5,1.45); P('jeep',-31.8,34.4,1.62); 
for k in range(9): P('barrel',-34+.62*(k%5)+(.31 if k>4 else 0),39.6+.55*(k//5),k)
for k in range(3): P('barrel',-33.7+.62*k,39.9,k*2,1,.876)
for k in range(5): P('crate',-34.5+.95*(k%3),43.6+(.6 if k>2 else 0)*0,.03*k,1,.55*(k//3)); 
P('crateb',-31.6,43.7,.4); P('crateb',-31.9,44.4,1.2); P('bags',-30.5,47.6,1.5); P('pullup',-9,14.2,0); P('pullup',9.5,14.2,0)
for x in np.arange(-56,86,28): P('pole',float(x)+3,25.3,0)
for x in np.arange(-54,87,3): 
    if not(-1<x<1): P('fence',float(x),13.4 if False else 26.6 if False else -26,0)
# trees that you can walk up to
near=[(-24.5,26.5),(-25,39.5),(-26.5,52),(-24.8,63.5),(-37,27),(-39,38),(-38,50),(-36,61),(-30,70),(-16,75),(-4,79.5),(7,78),(17,76.5),(26,74),(25.2,40.5),(25,63),(37,75.5),(48,74),(63.5,70),(65,56),(66,42),(65,29.5),(-46,33),(-47,45),(-46,58),(-24,8),(-30,-4),(26,7),(33,-6),(-40,14),(44,10),(56,16)]
for i,(x,z) in enumerate(near): L['trees'].append([i%3,x+float(rng.normal()*.5),z+float(rng.normal()*.5),round(float(rng.random()*6.28),2),round(float(.86+.3*rng.random()),3)])
for x,z in((-28,59),(-33,55),(-41,31),(-42,54),(-21,78),(12,82),(31,79),(68,48),(69,63),(-34,2),(38,3),(-27.5,45.5),(23.6,76)): L['trees'].append([3+int(rng.integers(2)),x,z,round(float(rng.random()*6.28),2),round(float(.75+.5*rng.random()),3)])
# the woods behind, drawn as pictures: thick to the south and sides, open to the north so the mountain shows
while len(L['mid'])<1150:
    a=rng.random()*2*np.pi; r=48+rng.random()**.8*165; x,z=12+np.cos(a)*r*1.12,36+np.sin(a)*r; b=np.degrees(np.arctan2(x-3,-(z-45)))   # bearing from the street, 0 = north
    if -44<b<36 and z<20 and r<205: continue
    if -58<x<82 and -30<z<83: continue
    if 14<z<27 and (abs(x)<140): continue
    L['mid'].append([int(rng.choice([0,1,2,3],p=[.3,.24,.26,.2])),round(x,1),round(z,1),round(float(.72+.5*rng.random()),2),round(float(rng.random()),2)])
json.dump(L,open('site/layout.json','w'),separators=(',',':'))
# ground: red = bare clay, green = shade and ruts, blue = pine needles
S=2048; X0,Z0,W=-92,-65,200; px=S/W; q=lambda x,z:(int((x-X0)*px),int((z-Z0)*px)); d=np.zeros((S,S),np.float32); sh=np.zeros((S,S),np.float32); nd=np.zeros((S,S),np.float32)
def rect(a,x0,x1,z0,z1,v): cv2.rectangle(a,q(x0,z0),q(x1,z1),v,-1)
def nz(b,s): f=np.fft.fft2(np.random.default_rng(s).normal(size=(S,S))); k=np.hypot(*np.meshgrid(np.fft.fftfreq(S)*S,np.fft.fftfreq(S)*S)); k[0,0]=1; g=k**(-b/2); g[0,0]=0; r=np.fft.ifft2(f*g).real; return (r/r.std()).astype(np.float32)
rect(d,-92,108,16.2,24.0,1); rect(d,-3.4,3.4,24,75,1); rect(d,-13,13,-22,16,.62); rect(d,24.5,28.5,24,72,.9); rect(d,-36,-26.5,24,46,.95); rect(d,-6,6,74,79,.6)
for x,z,r in L['huts']: s=1 if r==0 else -1; rect(d,min(x-9*s,x-11.5*s),max(x-9*s,x-11.5*s),z-1.1,z+1.1,1); rect(d,x-9.6,x+9.6,z-4.5,z+4.5,.55)
for x,z,_ in L['tents']: rect(d,x-2.9,x+2.9,z-2.9,z+2.9,.7); rect(d,x-.8,x+.8,z-5,z-2.4,.95)
for j in range(4): rect(d,28,62,33+j*9.6-5.4,33+j*9.6-4.2,.95)
d=cv2.GaussianBlur(d,(0,0),7); n1,n2=nz(2.2,1),nz(1.4,2); d=np.clip((d-.5+.13*n1+.05*n2)*3.2+.5,0,1)
for x in(-1.25,1.05,.15,-2.1): cv2.polylines(sh,[np.array([q(x+.18*np.sin(z*.21+x)+.1*np.sin(z*.5),z) for z in np.arange(17,75,.5)])],False,.34 if x<0 else .28,4)
for z in(18.2,19.9,20.9,22.6): cv2.polylines(sh,[np.array([q(x,z+.2*np.sin(x*.13+z)) for x in np.arange(-92,109,.5)])],False,.34,4)
cv2.polylines(sh,[np.array([q(-31+3*np.cos(t)*1.2,24+7*t) for t in np.arange(0,1.6,.05)])],False,.3,4); sh=cv2.GaussianBlur(sh,(0,0),1.8)*(1+.4*n2).clip(0,2)
ao=np.zeros((S,S),np.float32)
for x,z,_ in L['huts']: rect(ao,x-9.05,x+9.05,z-3.85,z+3.85,1)
for x,z,_ in L['tents']: rect(ao,x-2.5,x+2.5,z-2.5,z+2.5,.8)
ao=np.maximum(cv2.GaussianBlur(ao,(0,0),6)*.85,cv2.GaussianBlur(ao,(0,0),16)*.6)
for t,x,z,_,s in L['trees']: cv2.circle(ao,q(x,z),int((.55 if t<3 else .2)*s*px),.5,-1)
sh=np.clip(sh+cv2.GaussianBlur(ao,(0,0),2),0,1)
yy,xx=np.mgrid[0:S,0:S]; xm=xx/px+X0; zm=yy/px+Z0; out=np.maximum.reduce([-(xm+38)/7,(xm-63)/7,(zm-73)/6]); nd=np.clip(out+.35*n1,0,1)
for t,x,z,_,s in L['trees']: nd=np.maximum(nd,np.clip(1.15-np.hypot(xm-x,zm-z)/(3.6 if t<3 else 1.8)+.22*n1+.08*n2,0,1)*.9)
nd*=1-.75*cv2.GaussianBlur((d>.5).astype(np.float32),(0,0),5)
cv2.imwrite('site/t/mask.png',np.clip(np.dstack([nd,sh,d])*255,0,255).astype(np.uint8)); print({k:len(v) for k,v in L.items()})
