# Where everything stands in the camp, after the 1942 aerial picture of Camp Toccoa: strips side by side, all running the same way.
# From the mountain: the drill field with the tents at one end and the long dark halls at the other; the main road; headquarters, its round drive and the parked jeeps; a street; a line of long white halls (the mess halls, one to each row of huts); a street of small sheds; and the huts, row on row, gable ends to their lanes.
# Drawn smaller than life: six rows of eight huts where there were about twelve of thirteen. python3 camp_layout.py OUT_layout_base.json OUT_mask.jpg
import numpy as np,json,cv2,sys
from PIL import Image
rng=np.random.default_rng(12); PI=np.pi; L=dict(huts=[],tents=[],props=[],blds=[],trees=[],mid=[]); HZ=[102+11*i for i in range(8)]
HALF=dict(hutb=(9.13,3.93),hutd=(9.13,3.93),mess=(12.35,4.4),hq=(12.45,4.4),ware=(13.55,3.7),shed=(4.75,2.8),mp=(3.6,2.6))
def B(k,x,z,r=0.): L['blds'].append([k,x,z,round(r,4),*HALF[k]])
# the hut rows: two rows face each lane. [x, z, turned, open, number]
for lane,n0 in((-56,15),(0,31),(56,47)):
    for i,z in enumerate(HZ):
        for sd in(0,1): x=lane+(14 if sd==0 else -14); L['huts'].append([x,z,sd,int(lane==0 and (i,sd) in((0,0),(0,1),(2,0))),n0+2*i+sd, int((i==4 and lane!=0) or (i==6 and lane==0 and sd==0))])   # last: the odd dark one, the row's washhouse
XS=(-70,-42,-14,14,42,70)
for x in XS: B('mess',x,70,PI/2)
for x in XS: B('shed',x+(2 if x<0 else -2),92.3,0 if x>0 else PI)
B('hq',26.2,38,0); B('hq',72,38,0); B('shed',50,33.5,0); B('shed',50,43,0); B('shed',93,41,PI/2); B('shed',-20,45.5,PI); B('mp',97.6,30.2,-PI/2)
B('ware',58,4.6,0); B('ware',90,4.6,0); B('ware',90,-7.5,0)
for i in range(6):
    for j in range(4): L['tents'].append([-91+i*8.2,-12.4+j*8.3,round(float(rng.normal()*.015),3)])
P=lambda n,x,z,r=0,s=1,y=0:L['props'].append([n,round(float(x),2),round(float(z),2),round(float(r),3),s,y]); D=68
# the street that was approved, moved with its huts
P('board',-4.6,29.6+D,1.5708+.2); P('lyster',4.5,39.6+D,.5); P('fire',4.75,50.5+D,-1.5708); P('table',-6.4,50.6+D,1.35); P('fire',-4.75,61.4+D,1.5708); P('barrel',4.4,60.9+D,.3); P('barrel',4.95,61.6+D,1.2)
P('crate',6.0,39.5+D,.12); P('crate',6.95,39.65+D,-.06); P('crateb',6.3,39.5+D,.3,1,.55); P('crateb',5.4,29.2+D,.5); P('jeep',-3.35,33.2+D,3.05); P('line',-15,50.5+D,0); P('line',15,61.5+D,.02); P('line',15,39.6+D,0)
P('bags',-5.7,90.2,.04); P('bags',5.7,90.2,-.05)
# the other lanes
for lx in(-56,56):
    for z,k in((106.6,'fire'),(128.8,'barrel'),(139.7,'fire'),(150.7,'lyster'),(161.7,'crate'),(172.8,'fire')): sd=rng.choice([-1,1]); P(k,lx+sd*4.8,z,-sd*1.5708 if k=='fire' else rng.random())
    P('table',lx-5.5,117.5,1.4); P('line',lx+15,118.5,0); P('line',lx-15,140.4,0); P('line',lx+15,151.5,.02); P('line',lx-15,173.4,0); P('board',lx-4.6,97.6,1.77)
P('fire',4.75,140.6,-1.5708); P('fire',-4.75,161.7,1.5708); P('line',-15,151.4,0); P('line',15,162.4,0); P('line',-15,173.5,0); P('barrel',4.6,172.6,0); P('jeep',58.6,101.5,.05); P('jeep',-53.2,152,3.1)
# headquarters: the flag in the middle of its round drive, white posts, its board
P('flag',0,38); P('hsign',11.0,31.2,-PI/2-.0)
for k in range(18): a=k/18*2*PI; P('post',5.5*np.cos(a),38+5.5*np.sin(a),a)
for z in(29,33.4,42.6,47): 
    for x in(13,): 
        if z not in(33.4,42.6): P('post',x,z)
for k,(x,z) in enumerate((-58+3.4*i,z) for z in(33.4,45.6) for i in range(10)):
    if x>-24.5 or rng.random()<.18: continue
    P('jeep',x+rng.normal()*.12,z+rng.normal()*.2,(0 if z<40 else PI)+rng.normal()*.03)
# the motor park at its end
for k in range(9): P('barrel',-76+.62*(k%5)+(.31 if k>4 else 0),39.6+.55*(k//5),k)
for k in range(3): P('barrel',-75.7+.62*k,39.9,k*2,1,.876)
for k in range(5): P('crate',-76.5+.95*(k%3),43.6,.03*k,1,.55*(k//3))
P('crateb',-73.6,43.7,.4); P('crateb',-73.9,44.4,1.2); P('bags',-72.5,47.6,1.5); P('table',-70.2,33,1.5)
# tents, halls, field
P('table',-44.6,9.4,.2); P('table',-45.2,-4.5,1.5); P('lyster',-44.2,2.6,.2); P('barrel',-46.6,4.2); P('crate',-46.4,-9.2,1.4); P('crateb',-46.3,-9.2,1.1,1,.55); P('line',-66,16.9-1.9,0) if False else None
for k in range(6): P('crate',74+.0*(k%2),1.6+.7*(k%3),.05*k,1,.55*(k//3))
P('crateb',74.9,2.2,.3); P('barrel',74.2,7.6); P('barrel',74.8,7.4,1); P('barrel',74.4,8.2,2); P('jeep',73.8,-5.6,1.65); P('pullup',-20,13.4); P('pullup',-13.6,13.4); P('pullup',12.6,13.4); P('pullup',19,13.4)
for x,z,q in((-22,57.1,0),(20,82.6,0),(34.5,83.0,0),(-72.5,57.1,0),(62.5,83.0,0)): P('barrel',x+5,z); P('barrel',x+5.62,z+.1,1); P('crate',x+6.6,z,.1)
for x in XS: P('fire',x-4.75,60.2,-1.5708)
# the way in: the arch, the police house, the striped pole, the board out on the highway, the two bare plinths
P('crate',112.12,24.2,1.571,.84); P('gate',104,20.1); P('barrier',102.6,25.9,PI/2); P('esign',125.6,29.4,0); P('plinth',113.5,30.4,PI/2); P('plinth',113.5,9.8,PI/2); P('bags',100.6,26.6,0)
for z in range(6): P('fence',104,29.1+3*z,PI/2); P('fence',104,14.1-3*z,PI/2)
for x in np.arange(-101,152,28): P('pole',float(x),25.3)
for x in np.arange(-99,109,3):
    if not(-1<x<3): P('fence',float(x)-.0,-26)
# trees that stand in the camp itself
near=[(-24.5,94.5),(-25,107.5),(-26.8,120),(-24.8,131.5),(25.2,108.5),(25.6,131),(31.5,119.8),(30.5,96),(-31,141),(27,152.6),(-27,163.5),(29,174.5),(-29.5,184),(30,185.5),(-1,187.5) if False else (-8,193),(-84.5,107),(-85,129.5),(-84,152),(-85.5,174),(85.5,107),(86,128.6),(85,151),(86,173),
 (17.5,28.6),(41.5,29.6),(43,48),(-11.5,30.5),(-12.5,50),(-65,48),(-84,36),(-88,58),(-28,64),(-28,77),(28,63),(28,78),(0,-0) if False else (62.4,64),(62.6,77),(-62.4,62),(-62.6,78),(84,63),(86,78),(60.5,49),(84,31.5),(84,48.5),(-34,9),(-37,-8),(44,10),(45,-10),(66,-14),(100,13)]
for i,(x,z) in enumerate(near): L['trees'].append([i%3,x+float(rng.normal()*.3),z+float(rng.normal()*.3),round(float(rng.random()*6.28),2),round(float(.82+.3*rng.random()),3)])
for x,z in((-27,100.5),(26.5,141),(-29,152),(-83,118.5),(84,140),(20.5,47.6),(37,48.6),(12,49.5),(66,31),(79,47.5),(-30,58.5),(30,82),(-91,30),(98,48),(-32,14)): L['trees'].append([3+int(rng.integers(2)),x,z,round(float(rng.random()*6.28),2),round(float(.75+.4*rng.random()),3)])
def clear(t):
    x,z=t[1:3]; return all(max(abs(x-h[0])-9.1,abs(z-h[1])-3.9)>.9 for h in L['huts']) and all(max(abs(x-b[1])-(b[4] if abs(np.cos(b[3]))>.5 else b[5]),abs(z-b[2])-(b[5] if abs(np.cos(b[3]))>.5 else b[4]))>.9 for b in L['blds'])
bad=[t for t in L['trees'] if not clear(t)]; print('trees in a wall',[(round(t[1]),round(t[2])) for t in bad]); L['trees']=[t for t in L['trees'] if clear(t)]
json.dump(L,open(sys.argv[1],'w'),separators=(',',':'))
# ---- the ground: red = bare clay, green = shade and ruts, blue = pine needles
S=2560; X0,Z0,W=-115,-65,270; px=S/W; q=lambda x,z:(int((x-X0)*px),int((z-Z0)*px)); d=np.zeros((S,S),np.float32); sh=d.copy(); nd=d.copy(); ao=d.copy(); kk=px/10.24
def rect(a,x0,x1,z0,z1,v): m=a[max(0,q(0,z0)[1]):q(0,z1)[1]+1,max(0,q(x0,0)[0]):q(x1,0)[0]+1]; np.maximum(m,v,out=m)
def nz(b,s): f=np.fft.fft2(np.random.default_rng(s).normal(size=(S,S))); k=np.hypot(*np.meshgrid(np.fft.fftfreq(S)*S,np.fft.fftfreq(S)*S)); k[0,0]=1; g=k**(-b/2); g[0,0]=0; r=np.fft.ifft2(f*g).real; return (r/r.std()).astype(np.float32)
rect(d,-115,155,16.2,24,1); rect(d,129,137,-65,205,1); rect(d,-3.4,3.4,48,187,1); [rect(d,l-3.4,l+3.4,54,187,1) for l in(-56,56)]; [rect(d,l-1.6,l+1.6,57,184,.62) for l in(-28,28)]
rect(d,-90,94,51.4,56.6,1); rect(d,-90,94,83.4,88.4,1); rect(d,-90,94,184.5,189.5,1); rect(d,-90.5,-85.4,24,187,1) if False else rect(d,-90,-86.4,24,187,.95); rect(d,88.6,92.4,24,187,.95)
rect(d,-34,44,-19,14,.43); rect(d,-12,12,-22,16,.60); rect(d,-62,-23,28.5,50.5,.98); rect(d,-79,-66,28,50,.95); rect(d,72,76,-12,16,.9); rect(d,46,104,9,16,.8); rect(d,94,106,13,29,.7)
cv2.circle(d,q(0,38),int(10.8*px),1,-1); cv2.circle(d,q(0,38),int(6.0*px),0,-1); cv2.circle(d,q(0,38),int(2.0*px),.7,-1); rect(d,-3.6,3.6,24,28.5,1); rect(d,-3.6,3.6,47.5,54,1); rect(d,10,12.5,36.8,39.2,1); rect(d,24,29,24,33.6,.5)
for x,z,r,*_ in L['huts']: s=1 if r==0 else -1; rect(d,min(x-9*s,x-11.5*s),max(x-9*s,x-11.5*s),z-1.1,z+1.1,1); rect(d,x-9.6,x+9.6,z-4.5,z+4.5,.55); rect(ao,x-9.05,x+9.05,z-3.85,z+3.85,1)
for k,x,z,r,hx,hz in L['blds']:
    a,b=(hx,hz) if abs(np.cos(r))>.5 else (hz,hx); rect(d,x-a-.5,x+a+.5,z-b-.5,z+b+.5,.55); rect(ao,x-a+.1,x+a-.1,z-b+.1,z+b-.1,1)
    for sd in((-1,1) if k in('mess','ware','hq') else (-1,)):   # a worn way to each door
        ux,uz=-np.cos(r)*-sd,np.sin(r)*-sd; ux,uz=np.cos(r)*sd,-np.sin(r)*sd; e0,e1=hx,hx+3.4; xs=sorted((x+ux*e0,x+ux*e1)); zs=sorted((z+uz*e0,z+uz*e1)); w=1.2; rect(d,xs[0]-abs(uz)*w,xs[1]+abs(uz)*w,zs[0]-abs(ux)*w,zs[1]+abs(ux)*w,.95)
for x,z,_ in L['tents']: rect(d,x-2.9,x+2.9,z-2.9,z+2.9,.7); rect(d,x-.8,x+.8,z-5,z-2.4,.95); rect(ao,x-2.5,x+2.5,z-2.5,z+2.5,.8)
for j in range(4): rect(d,-95,-46,-12.4+j*8.3-4.7,-12.4+j*8.3-3.5,.95)
d=cv2.GaussianBlur(d,(0,0),7*kk); n1,n2=nz(2.2,1),nz(1.4,2); d=np.clip((d-.5+.13*n1+.05*n2)*3.2+.5,0,1)
def ruts(xs,z0,z1,v):
    for x in xs: cv2.polylines(sh,[np.array([q(x+.18*np.sin(z*.21+x)+.1*np.sin(z*.5),z) for z in np.arange(z0,z1,.5)])],False,v,3)
def rutx(zs,x0,x1,v):
    for z in zs: cv2.polylines(sh,[np.array([q(x,z+.2*np.sin(x*.13+z)) for x in np.arange(x0,x1,.5)])],False,v,3)
for l in(-56,0,56): ruts([l-1.25,l+1.05,l+.15,l-2.1],49,187,.32)
ruts([131,132.6,133.9,135.4],-65,205,.34); ruts([-89,-87.4,89.6,91.2],25,187,.28); rutx([18.2,19.9,20.9,22.6],-115,155,.34); rutx([52.9,54.6,55.4],-88,92,.28); rutx([84.8,86.6],-88,92,.28); rutx([186,187.8],-88,92,.28)
for r_ in(7.4,9.0): cv2.circle(sh,q(0,38),int(r_*px),.32,3)
sh=cv2.GaussianBlur(sh,(0,0),1.6)*(1+.4*n2).clip(0,2)
ao=np.maximum(cv2.GaussianBlur(ao,(0,0),6*kk)*.85,cv2.GaussianBlur(ao,(0,0),16*kk)*.6)
for t,x,z,_,s in L['trees']: cv2.circle(ao,q(x,z),int((.55 if t<3 else .2)*s*px),.5,-1)
sh=np.clip(sh+cv2.GaussianBlur(ao,(0,0),1.6),0,1); yy,xx=np.mgrid[0:S,0:S]; xm=xx/px+X0; zm=yy/px+Z0
for t,x,z,_,s in L['trees']: nd=np.maximum(nd,np.clip(1.15-np.hypot(xm-x,zm-z)/(3.6 if t<3 else 1.8)+.22*n1+.08*n2,0,1)*.9)
nd*=1-.75*cv2.GaussianBlur((d>.5).astype(np.float32),(0,0),4)
Image.fromarray(np.clip(np.dstack([d,sh,nd])*255,0,255).astype(np.uint8)).save(sys.argv[2],quality=90,subsampling=0); print({k:len(v) for k,v in L.items()})
