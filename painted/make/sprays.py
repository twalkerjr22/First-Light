# The painted branches, plants and fallen leaves of the woods. python3 sprays.py OUT   ->  leaves.webp (4 x 4 cells) and litter_p.jpg
# Made to Troy's picture of a forest path (30 Dec): boughs that lie in feathery layers, and real plants on the ground.
# Row 0: loblolly bough, shortleaf bough, hemlock bough x2. Row 1: oak branch x2, poplar and gum branch, dogwood and hickory branch. Row 2: fern frond, low bush, laurel, bramble. Row 3: tall grass, goldenrod, a seedling from above, broad weeds.
import numpy as np,cv2,sys
O=sys.argv[1]; S=1024; SH=8; r=np.random.default_rng(11); G=lambda *a:np.array(a,float); P=lambda a:np.round(np.asarray(a)*SH).astype(np.int32)
L=M=None
def poly(p,c): cv2.fillPoly(L,[P(p)],tuple(float(v) for v in np.clip(c,0,255)),cv2.LINE_AA,3); cv2.fillPoly(M,[P(p)],255,cv2.LINE_AA,3)
def line(p0,a,ln,bend=0,n=12): t=np.linspace(0,1,n); an=a+bend*t; return np.c_[np.r_[0,np.cumsum(np.cos(an[:-1]))],np.r_[0,np.cumsum(np.sin(an[:-1]))]]*ln/(n-1)+p0,an
def brush(p0,a,ln,w,bend,c,tip=.6,k=7): q,an=line(p0,a,ln,bend,k); t=np.linspace(0,1,k); n=np.c_[-np.sin(an),np.cos(an)]; wd=(w*(1-t)**.7+tip)[:,None]; poly(np.r_[q+n*wd,(q-n*wd)[::-1]],c); return q
def needle(p0,a,ln,w,c,bend=0): q,an=line(p0,a,ln,bend,4); n=np.array([-np.sin(a),np.cos(a)]); poly([q[0]-n*w*.5,q[0]+n*w*.5,q[1]+n*w*.62,q[2]+n*w*.45,q[3],q[2]-n*w*.45,q[1]-n*w*.62],c)
def leaf(c,a,ln,w,col,kind='oval'):
    t=np.linspace(0,1,13); f=dict(oval=np.sin(np.pi*t**.85),oak=np.sin(np.pi*t**.80)**.7*(1+.34*np.cos(t*np.pi*6.4))*.86,lobe=np.sin(np.pi*t**.60)**.55*(1+.34*np.cos(t*np.pi*4.2+.4))*.9,long=np.sin(np.pi*t**.9)**.8)[kind]
    d=G(np.cos(a),np.sin(a)); n=G(-d[1],d[0]); ax=c+d*(t[:,None]*ln)+n*(r.normal()*.12*ln*t**2)[:,None]; A=ax+n*(f*w)[:,None]; B=ax-n*(f*w)[:,None]; lit=1.10 if n[1]<0 else .90; poly(np.r_[A,ax[::-1]],col*lit); poly(np.r_[B,ax[::-1]],col*(2-lit))
WOOD=G(96,74,54)
def pine(ln,c0,n,dens):   # a limb's end: shoots standing off it left and right, each a loose brush of needles pointing forward
    q,an=line(G(S*.5,S*.99),-np.pi/2,S*.72,r.normal()*.12); brush(q[0],-np.pi/2,S*.72,8,0,WOOD); sh=[]
    for k in range(n):
        t=.12+.86*(k+.4*r.random())/n; i=int(t*11); sd=1 if k%2 else -1; a=an[i]+sd*(.95-.35*t+r.normal()*.10); l=S*(.40-.26*t)*(.85+.3*r.random()); sh.append((q[i],a,l,-sd*.35))
    sh.append((q[-1],an[-1],S*.10,0))
    for lay,v in enumerate((.50,.80,1.10)):
        for (p,a,l,b) in sh:
            s,sa=line(p,a,l,b); 
            if lay==0: brush(p,a,l,4,b,WOOD*.9)
            for _ in range(int(dens*l/S*10*(1.25,1.,.55)[lay])):
                t=.18+.82*r.random()**.8; i=min(11,int(t*11.99)); sd=1 if r.random()<.5 else -1; aa=sa[i]+sd*(.25+.55*r.random())*(1.25-.5*t); x=ln*(.65+.5*r.random())*(1-.12*lay); needle(s[i]+r.normal(size=2)*3,aa,x,4.4*(.8+.5*r.random()),c0*v*(.82+.36*r.random())+G(16,12,0)*max(0,r.normal())*(lay==2),-sd*.18)
def hemlock(c0):   # flat and lacy: twigs that shorten to a point, their tips hanging
    q,an=line(G(S*.5,S*.99),-np.pi/2,S*.90,r.normal()*.10,24); brush(q[0],-np.pi/2,S*.90,6,0,WOOD*.9)
    tw=[]
    for k in range(26):
        t=.05+.93*k/26; i=int(t*23); sd=1 if k%2 else -1; l=S*.46*(1-t)**.75*(.72+.45*r.random())+S*.03; a=an[i]+sd*(1.12-.35*t+r.normal()*.07); tw.append((q[i],a,l,-sd*.25))
    for v,cnt in((.52,1.1),(.86,1.),(1.14,.5)):
        for (p,a,l,b) in tw:
            s,sa=line(p,a,l,b,16)
            for m in range(max(2,int(l/34))):
                t=(m+r.random())/max(2,int(l/34)); i=min(15,int(t*15.9)); sd=1 if (m%2) else -1; l2=(20+52*(1-t))*(.8+.5*r.random())*(l/S*1.6+.5); a2=sa[i]+sd*(.75+r.normal()*.1); s2,_=line(s[i],a2,l2,0,6)
                for _ in range(int(l2/6.2*cnt)): j=r.integers(6); e=1 if r.random()<.5 else -1; needle(s2[j]+r.normal(size=2)*2,a2+e*(.55+.35*r.random()),13+9*r.random(),4.0,c0*v*(.84+.32*r.random()))
            for _ in range(int(l/4.6*cnt)): i=r.integers(16); e=1 if r.random()<.5 else -1; needle(s[i]+r.normal(size=2)*2,sa[i]+e*(.6+.3*r.random()),16+8*r.random(),4.0,c0*v*(.84+.32*r.random()))
def branch(c0,kinds,ln,w,n,per,wide=.44):   # a leafy branch, twigs left and right, leaves along each: air between them
    q,an=line(G(S*.5,S*.99),-np.pi/2,S*.70,r.normal()*.2); brush(q[0],-np.pi/2,S*.70,7,0,WOOD); tw=[]
    for k in range(n): t=.08+.9*(k+.3*r.random())/n; i=int(t*11); sd=1 if k%2 else -1; a=an[i]+sd*(1.0-.4*t+r.normal()*.14); l=S*wide*(1-.62*t)*(.75+.45*r.random()); tw.append((q[i],a,l,-sd*.3))
    tw.append((q[-1],an[-1],S*.14,0)); LV=[]
    for (p,a,l,b) in tw:
        s,sa=line(p,a,l,b); brush(p,a,l,3.2,b,WOOD*.9); m=max(3,int(per*l/S*10))
        for j in range(m): t=.16+.84*(j+r.random()*.6)/m; i=min(11,int(t*11.99)); sd=1 if j%2 else -1; LV.append((s[i],sa[i]+sd*(.85*(1.15-t))+r.normal()*.22,r.random()))
    r.shuffle(LV)
    for k,(c,a,h) in enumerate(LV): f=k/len(LV); x=.75+.5*r.random(); c1=np.clip(c,S*.03,S*.97); e=c1+G(np.cos(a),np.sin(a))*ln*x; 
    for k,(c,a,h) in enumerate(LV):
        f=k/len(LV); x=.75+.5*r.random(); e=G(*c)+G(np.cos(a),np.sin(a))*ln*x
        if min(e)<8 or max(e)>S-8: continue
        leaf(G(*c),a,ln*x,w*x,c0*(.55+.60*f)*(.88+.24*r.random())+G(12,8,0)*r.normal(),kinds[r.integers(len(kinds))])
def fern(c0):
    q,an=line(G(S*.5,S*.995),-np.pi/2,S*.95,.12,40); brush(q[0],-np.pi/2,S*.95,5,.12,G(92,104,48))
    for k in range(5,40,2):
        t=k/40; l=S*.31*np.sin(np.pi*np.clip(t*.84+.14,0,1))**.8*(1-.30*t)
        for sd in(1,-1):
            a=an[k]+sd*(1.25-.45*t)+r.normal()*.04; s,sa=line(q[k],a,l*(.9+.2*r.random()),-sd*.25,12); v=(.80 if sd>0 else 1.02)*(.86+.28*r.random()); n=np.c_[-np.sin(sa),np.cos(sa)]; u=np.linspace(0,1,12); w=(S*.021*(1-u**1.6)*(1+.38*np.cos(np.arange(12)*np.pi)))[:,None]; poly(np.r_[s+n*w,s[::-1]],c0*v*1.08); poly(np.r_[s-n*w,s[::-1]],c0*v*.88)
def grass():
    for lay,v in enumerate((.55,.85,1.1)):
        for _ in range((60,60,42)[lay]):
            x=S*(.5+r.normal()*.085); a=-np.pi/2+r.normal()*.30+(x/S-.5)*1.6; ln=S*(.45+.50*r.random()); c=(G(96,112,50) if r.random()<.74 else G(150,134,80))*v*(.85+.3*r.random()); q,_=line(G(x,S*.995),a,ln,(1 if a>-np.pi/2 else -1)*(.25+.7*r.random()),9)
            if q[:,0].min()<6 or q[:,0].max()>S-6 or q[:,1].min()<6: continue
            n=np.c_[np.ones(9),np.zeros(9)]*(6.5*(1-np.linspace(0,1,9))**.8+.7)[:,None]; poly(np.r_[q+n,(q-n)[::-1]],c)
def goldenrod():
    for k in range(9):
        x=S*(.5+r.normal()*.07); a=-np.pi/2+(k-4)*.12+r.normal()*.05; ln=S*(.55+.36*r.random()); s,sa=line(G(x,S*.995),a,ln,(k-4)*.03,30); brush(s[0],a,ln,3.6,(k-4)*.03,G(94,100,50))
        for j in range(2,26):
            for sd in(1,-1): leaf(s[j],sa[j]+sd*(.75+.3*r.random()),(78-46*j/30)*(.8+.4*r.random()),8,G(92,120,54)*(.6+.55*r.random()),'long')
        if k%2==0:
            for _ in range(60): t=r.random(); i=int(24+5.9*t); d=(1-t)*52+6; p=s[min(i,29)]+G(r.normal()*d*.6,-r.random()*18); cv2.circle(L,tuple(P(p)),int(5.5*SH),tuple(float(v) for v in G(206,164,48)*(.7+.42*r.random())),-1,cv2.LINE_AA,3); cv2.circle(M,tuple(P(p)),int(5.5*SH),255,-1,cv2.LINE_AA,3)
def seedling():
    c=G(S*.5,S*.5)
    for ring,(n,ln,v) in enumerate(((7,S*.40,.72),(5,S*.31,.98),(3,S*.17,1.14))):
        for k in range(n): a=k*6.283/n+ring*.5+r.normal()*.14; leaf(c+G(np.cos(a),np.sin(a))*S*.03,a,ln*(.85+.2*r.random()),ln*.27,G(100,136,54)*v*(.88+.2*r.random()),'oak' if ring<2 else 'oval')
def weeds():
    for k in range(9):
        a=-np.pi/2+(k-4)*.20+r.normal()*.07; ln=S*(.44+.34*r.random())*(1-.055*abs(k-4)); s,sa=line(G(S*(.5+(k-4)*.010),S*.995),a,ln,(k-4)*.05,12); brush(s[0],a,ln,3.6,(k-4)*.05,G(100,104,52))
        for j in range(4,12,2):
            for sd in(1,-1): leaf(s[j],sa[j]+sd*(.95+.25*r.normal()),S*.088*(.7+.6*r.random()),S*.026,G(94,126,52)*(.55+.60*r.random()),'oval')
        leaf(s[-1],sa[-1],S*.09,S*.028,G(110,140,60),'oval')
def bramble():
    for k in range(8):
        a=-np.pi/2+(k-3.5)*.24; q,an=line(G(S*.5,S*.995),a,S*(.80-.06*abs(k-3.5))*(.8+.25*r.random()),(k-3.5)*.24,26); ok=(q[:,0]>46)&(q[:,0]<S-46); q,an=q[ok],an[ok]
        if len(q)<8: continue
        n=np.c_[-np.sin(an),np.cos(an)]*3.2; poly(np.r_[q+n,(q-n)[::-1]],G(118,72,58))
        for j in range(4,len(q),3):
            for e in(-.95,0,.95): sd=1 if (j//3)%2 else -1; leaf(q[j]+0.,an[j]+sd*1.0+e*.75,S*.064*(.75+.5*r.random()),S*.020,G(88,116,52)*(.58+.6*r.random()),'oval')
PI1,PI2,HE=G(78,102,46),G(62,96,54),G(54,88,52)
CELL=[lambda:pine(128,PI1,13,46),lambda:pine(84,PI2,15,58),lambda:hemlock(HE),lambda:hemlock(HE*1.06),
 lambda:branch(G(80,110,44),['oak'],92,32,12,3.4),lambda:branch(G(88,116,46),['oak','oval'],86,30,13,3.5),lambda:branch(G(100,130,50),['lobe'],80,42,12,3.4),lambda:branch(G(94,128,58),['oval'],84,27,13,3.4),
 lambda:fern(G(98,134,52)),lambda:branch(G(86,118,52),['oval'],52,17,16,5.6,.40),lambda:branch(G(66,98,48),['long'],128,21,12,3.6,.38),bramble,grass,goldenrod,seedling,weeds]
C=np.zeros((2048,2048,3),np.float32); A=np.zeros((2048,2048),np.float32)
for i,f in enumerate(CELL):
    L=np.zeros((S,S,3),np.uint8); M=np.zeros((S,S),np.uint8); f(); a=M.astype(np.float32)/255; c=np.where(a[...,None]>.02,np.clip(L/np.maximum(a,1e-3)[...,None],0,255),0).astype(np.float32); a[:5]=a[-2:]=0; a[:,:5]=a[:,-5:]=0
    w=c*a[...,None]; b=cv2.GaussianBlur(w,(0,0),22)/np.maximum(cv2.GaussianBlur(a,(0,0),22),1e-3)[...,None]; w=cv2.resize(w,(512,512),interpolation=cv2.INTER_AREA); a2=cv2.resize(a,(512,512),interpolation=cv2.INTER_AREA); b=cv2.resize(b,(512,512)); mean=(c*a[...,None]).sum((0,1))/a.sum(); b=np.where(b.sum(-1,keepdims=True)>30,b,mean); y,x=i//4*512,i%4*512; C[y:y+512,x:x+512]=np.where(a2[...,None]>.04,w/np.maximum(a2,.04)[...,None],b); A[y:y+512,x:x+512]=a2; print(i,'covers',round(float(a.mean()),2),'mean',mean.round())
cv2.imwrite(f'{O}/leaves.webp',np.dstack([np.clip(C[...,::-1],0,255),A*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
# ---- the forest floor: last year's leaves, one over another, with pine straw and twigs. No seam.
W=2048; L=np.zeros((W,W,3),np.uint8); M=np.zeros((W,W),np.uint8); L[:]=(50,38,28)
def tile(fn,x,y,m):
    st=r.bit_generator.state
    for ox in((0,) if m<x<W-m else (0,W,-W)):
        for oy in((0,) if m<y<W-m else (0,W,-W)): r.bit_generator.state=st; fn(G(x+ox,y+oy))
for lay,(n,v) in enumerate(((2600,.62),(2600,.84),(1700,1.04))):
    for _ in range(n):
        x,y=r.random(2)*W; a=r.random()*6.283; s=.7+.6*r.random(); c=[G(136,106,76),G(112,82,58),G(154,126,94),G(98,72,52),G(124,88,58)][r.integers(5)]*v*(.82+.3*r.random()); k=['oak','oval','oval','lobe'][r.integers(4)]; tile(lambda p:leaf(p,a,66*s,20*s,c,k),x,y,120)
    for _ in range(1500): x,y=r.random(2)*W; a=r.random()*6.283; c=G(132,96,66)*v*(.7+.4*r.random()); tile(lambda p:needle(p,a,64,3.2,c),x,y,90)
for _ in range(60): x,y=r.random(2)*W; a=r.random()*6.283; l=90+170*r.random(); b=r.normal()*.3; tile(lambda p:brush(p,a,l,6,b,G(92,74,60)),x,y,300)
g=cv2.resize(L,(1024,1024),interpolation=cv2.INTER_AREA); cv2.imwrite(f'{O}/litter_p.jpg',g[...,::-1],[1,86]); print('litter',g.reshape(-1,3).mean(0).round())

# ---- bark: long plates between dark furrows, painted plate by plate, no seam either way. trunk_p.jpg and the lean of its surface, trunk_n.jpg
W,Hh=1024,2048; r=np.random.default_rng(5); L=np.zeros((Hh,W,3),np.uint8); M=np.zeros((Hh,W),np.uint8); L[:]=(36,29,23); Z=np.zeros((Hh,W),np.uint8)
def plate(cx,cy,w,h,c,z):
    k=16; t=np.linspace(0,2*np.pi,k,endpoint=False); rx=np.sign(np.cos(t))*abs(np.cos(t))**.55*w*(1+r.normal(size=k)*.13); ry=np.sign(np.sin(t))*abs(np.sin(t))**.7*h*(1+r.normal(size=k)*.09); q=np.c_[cx+rx+np.sin(ry*.02+cx)*6,cy+ry]
    for ox in(-W,0,W):
        for oy in(-Hh,0,Hh):
            e=q+[ox,oy]
            if e[:,0].max()<0 or e[:,0].min()>W or e[:,1].max()<0 or e[:,1].min()>Hh: continue
            cv2.fillPoly(L,[P(e)],tuple(float(v) for v in np.clip(c*.80,0,255)),cv2.LINE_AA,3); cv2.fillPoly(L,[P(e*1.0+(np.array([cx+ox,cy+oy])-e)*.16-[2,3])],tuple(float(v) for v in np.clip(c,0,255)),cv2.LINE_AA,3); cv2.fillPoly(Z,[P(e)],float(z),cv2.LINE_AA,3)
            for _ in range(3): x=cx+ox+r.normal()*w*.4; y=cy+oy+r.normal()*h*.4; l=h*(.2+.4*r.random()); cv2.fillPoly(L,[P([[x-2.4,y-l/2],[x+2.4,y-l/2],[x+1,y+l/2],[x-1,y+l/2]])],tuple(float(v) for v in np.clip(c*(.86+.3*r.random()),0,255)),cv2.LINE_AA,3)
cols=17
for lay in range(2):
    for i in range(cols):
        y=-r.random()*200; 
        while y<Hh-40:
            h=(110+190*r.random())*(1 if lay==0 else .45); c=G(76,63,49)*(.86+.26*r.random())+G(4,1,-2)*r.normal(); 
            if lay==0 or r.random()<.35: plate((i+.5+r.normal()*.12)*W/cols,(y+h)%Hh,W/cols*(.50+.10*r.random())*(1 if lay==0 else .55),h*.95,c,(150 if lay==0 else 215)+30*r.random())
            y+=2*h
g=cv2.resize(L,(512,1024),interpolation=cv2.INTER_AREA); g=np.clip(g*(TM/g.reshape(-1,3).mean(0)[::-1].mean() if False else 1.),0,255); cv2.imwrite(f'{O}/trunk_p.jpg',g[...,::-1],[1,88]); print('bark',g.reshape(-1,3).mean(0).round())
z=cv2.GaussianBlur(np.tile(cv2.resize(Z,(512,1024),interpolation=cv2.INTER_AREA).astype(np.float32),(3,3)),(0,0),1.6)[1024:2048,512:1024]/255*9; gx=(np.roll(z,-1,1)-np.roll(z,1,1))*.5; gy=(np.roll(z,-1,0)-np.roll(z,1,0))*.5; n=np.dstack([-gx,-gy,np.ones_like(gx)]); n/=np.linalg.norm(n,axis=-1,keepdims=True); cv2.imwrite(f'{O}/trunk_n.jpg',np.dstack([np.full_like(gx,235),(n[...,1]*.5+.5)*255,(n[...,0]*.5+.5)*255]).astype(np.uint8),[1,88])
