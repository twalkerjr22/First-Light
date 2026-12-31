from mh import *; import rig,cv2,pickle,sys
V,T,F,FT,G=load(); MW=rig.weights(len(V))
N=2048; HX,HY=(.638,1.0),(.175,.862); hh=1600
def uvmap(t,hand):   # model UV -> our atlas in pixels
    x,y=t[...,0],1-t[...,1]
    if hand==2: return np.stack([1410+(x-.215)/.335*630,hh+8+(y-.02)/.145*(N-hh-16)],-1)
    if hand: return np.stack([(x-.355)/.42*1400,hh+8+(y-.795)/.2*(N-hh-16)],-1)
    return np.stack([(x-HX[0])/(HX[1]-HX[0])*N,(y-HY[0])/(HY[1]-HY[0])*hh],-1)
VAR={
'A':dict(face={'head/head-rectangular':.35,'chin/chin-width-incr':.35,'chin/chin-prominent-incr':.3,'chin/chin-bones-incr':.4,'cheek/l-cheek-bones-incr':.4,'cheek/l-cheek-volume-decr':.3,'nose/nose-hump-incr':.25,'nose/nose-scale-depth-incr':.1,'eyebrows/eyebrows-trans-down':.35,'mouth/mouth-upperlip-volume-decr':.3,'mouth/mouth-lowerlip-volume-decr':.2,'mouth/mouth-scale-horiz-incr':.15,'head/head-fat-decr':.25,'neck/neck-scale-horiz-incr':.2},tone=(196,146,116),hair=(74,52,34),st=.55,red=1.0,iris=(98,108,110)),
'B':dict(face={'head/head-oval':.6,'nose/nose-hump-incr':.75,'nose/nose-scale-vert-incr':.35,'nose/nose-width2-incr':.3,'eyebrows/eyebrows-trans-down':.2,'eyebrows/eyebrows-angle-down':.2,'cheek/l-cheek-volume-decr':.6,'head/head-fat-decr':.5,'chin/chin-height-incr':.25,'mouth/mouth-lowerlip-volume-incr':.25,'ears/l-ear-scale-incr':.35,'neck/neck-scale-horiz-incr':.2},tone=(176,124,92),hair=(26,20,17),st=1.0,red=.7,iris=(70,46,28)),
'C':dict(face={'head/head-round':.55,'head/head-fat-incr':.25,'nose/nose-scale-horiz-incr':.35,'nose/nose-point-up':.4,'nose/nose-scale-depth-decr':.25,'chin/chin-width-incr':.2,'chin/chin-height-decr':.3,'mouth/mouth-scale-horiz-incr':.35,'eyes/l-eye-scale-incr':.2,'ears/l-ear-wing-incr':.5,'neck/neck-scale-horiz-incr':.2},tone=(208,158,130),hair=(88,62,38),st=.42,red=1.15,iris=(92,92,78)),
'D':dict(face={'head/head-square':.7,'chin/chin-width-incr':.7,'chin/chin-cleft-incr':.6,'nose/nose-width1-incr':.5,'nose/nose-volume-incr':.4,'eyebrows/eyebrows-trans-down':.5,'cheek/l-cheek-bones-incr':.5,'mouth/mouth-upperlip-volume-decr':.6,'head/head-age-incr':.4,'neck/neck-scale-horiz-incr':.5,'neck/neck-scale-depth-incr':.3},tone=(188,136,104),hair=(48,36,28),st=.8,red=1.1,iris=(96,92,70)),
}
def smst(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lat(p,f,seed,sc=(1,1,1)):      # fast 3D value noise on arrays
    q=p*np.array(sc)*f+seed*17.31; i=np.floor(q).astype(np.int64); r=q-i; r=r*r*(3-2*r)
    def h(a,b,c): 
        n=(a*374761393+b*668265263+c*2147483647+seed*1274126177)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
    o=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1): o=o+h(i[...,0]+dx,i[...,1]+dy,i[...,2]+dz)*np.abs(1-dx-r[...,0])*np.abs(1-dy-r[...,1])*np.abs(1-dz-r[...,2])
    return o*2-1
bodyF=[(f,t) for f,t,q in zip(F,FT,G) if q=='body']
W0=np.load('bodyA.npy')
def sel(W):
    out=[]
    for f,t in bodyF:
        c=W0[f].mean(0); u=T[t].mean(0)
        if c[1]>.575 and abs(c[0])<.16:
            hd=u[0]>HX[0] and .14<u[1]<.83; nk=u[0]<.56 and u[1]>.83
            if hd or c[1]>.60 or (nk and T[t][:,0].min()>.215 and T[t][:,0].max()<.55 and (1-T[t][:,1]).max()<.165): out.append((f,t,hd or nk,0 if hd else 2))
        elif abs(c[0])>.425 and c[1]<.45: hd=1-u[1]>.79; out.append((f,t,bool(hd),1))
    return out
masks={n:cv2.imread(f'm_{n}.jpg',0).astype(np.float32)/255 for n in('lips','eyelids','ears','fingernails')}
def raster(W,S):
    P=np.zeros((N,N,3)); M=np.zeros((N,N),np.uint8); U0=np.zeros((N,N,2)); Nn=np.zeros((N,N,3)); vn=np.zeros_like(W)
    for f,t in bodyF:
        a,b,c,d=W[f]; n=np.cross(c-a,d-b); vn[f]+=n
    vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9)
    for f,t,ok,hand in S:
        if not ok: continue
        q=uvmap(T[t],hand)
        for tr in((0,1,2),(0,2,3)):
            a,b,c=q[list(tr)]; x0,y0=np.maximum(np.floor(np.minimum(np.minimum(a,b),c))-2,0).astype(int); x1,y1=np.minimum(np.ceil(np.maximum(np.maximum(a,b),c))+3,N).astype(int)
            if x1<=x0 or y1<=y0: continue
            X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
            if abs(den)<1e-9: continue
            l0=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/den; l1=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/den; l2=1-l0-l1; mn=np.minimum(np.minimum(l0,l1),l2); m=(mn>-.02)&(M[y0:y1,x0:x1]==0)|(mn>=0)
            L=np.stack([l0,l1,l2],-1)[m]; I=[f[k] for k in tr]; J=[t[k] for k in tr]
            P[y0:y1,x0:x1][m]=L@W[I]; Nn[y0:y1,x0:x1][m]=L@vn[I]; U0[y0:y1,x0:x1][m]=L@T[J]; M[y0:y1,x0:x1][m]=2 if hand==1 else 1
    return P,M,U0,Nn,vn
def build(k,v):
    fc={**v['face'],'mouth/mouth-upperlip-middle-down':.32,'mouth/mouth-lowerlip-middle-up':.34}
    # the eyes measured against real ones: pupils 63 mm apart, the upper lid 3.5 mm above the middle of the pupil (it used to cut through it)
    for q_,w_ in(('eyes/l-eye-trans-out',.42),('eyes/l-eye-height1-incr',.25),('eyebrows/eyebrows-trans-down',.22)): fc[q_]=fc.get(q_,0)+w_
    W=man(V,fc); [target(W,f'expression/units/caucasian/eye-{q_}-opened-up',.1*v.get('open',.66)) for q_ in('left','right')]
    
    # keep the neck and shoulders of the shared body so the clothes fit; blend into this head above the collar
    w=smst(.60,.67,W0[:,1])[:,None]; hipsafe=(np.abs(W0[:,0])<.2)[:,None]; W=np.where(hipsafe,W0*(1-w)+W*w,W0)
    a=-.022; J=W[np.array(rig.sk['joints']['jaw____head'])].mean(0); wj=MW[:,rig.BI['Jaw']][:,None]; d=W-J; W=W+wj*np.stack([0*d[:,0],np.cos(a)*d[:,1]-np.sin(a)*d[:,2]-d[:,1],np.sin(a)*d[:,1]+np.cos(a)*d[:,2]-d[:,2]],-1)
    S=sel(W); P,M,U0,Nn,vn=raster(W,S); val=M>0; hand=M==2; p=P
    smp=lambda n:cv2.remap(masks[n],(U0[...,0]*2048).astype(np.float32),((1-U0[...,1])*2048).astype(np.float32),cv2.INTER_LINEAR)*val
    lips,lids,ears,nails=[smp(n) for n in('lips','eyelids','ears','fingernails')]
    eyes=[]; 
    for s in 'lr':
        i=np.unique([a for f,q in zip(F,G) if q==f'helper-{s}-eye' for a in f]); c=(W[i].max(0)+W[i].min(0))/2; r=(W[i].max(0)-W[i].min(0)).max()/2; eyes.append((c,r))
    li=(lips>.5)&~hand; mc=P[li].mean(0); front=(np.abs(P[...,0])<.012)&(M==1)&(P[...,1]>mc[1]+.012)&(P[...,1]<eyes[0][0][1]); idx=np.argmax(np.where(front,P[...,2],-9)); nt=P.reshape(-1,3)[idx]
    ey=eyes[0][0][1]; print(k,'eyes',eyes[0],'mouth',mc,'nose',nt)
    G3=lambda c,s:np.exp(-(((p-np.array(c))/np.array(s))**2).sum(-1))
    tone=np.array(v['tone'],float)/255; col=np.ones((N,N,3))*tone
    lo=lat(p,38,1)*.6+lat(p,90,2)*.4; mid=lat(p,300,3)*.5+lat(p,700,4)*.5
    col*=(1+.045*lo+.03*mid)[...,None]; col*=np.stack([1+.02*lat(p,60,6),1-.035*lat(p,60,6),1-.05*lat(p,55,7)],-1)
    red=G3(nt,(.014,.014,.02))*.9+sum(G3((s*.036,nt[1]+.004,nt[2]-.035),(.022,.02,.03)) for s in(1,-1))*.75+ears*.9+G3((0,mc[1]-.03,mc[2]),(.018,.012,.03))*.35
    red=red+hand*(.35+.5*smst(.0,.5,lat(p,110,9))); red*=v['red']*(1+.35*lat(p,160,8)); red=np.clip(red,0,1.4)[...,None]
    col=col*(1-red*np.array([.02,.13,.13]))
    fore=smst(ey+.03,ey+.055,p[...,1])*(M==1); col*=1+.05*fore[...,None]
    sock=sum(G3((c[0],c[1]-.007,c[2]+.008),(.017,.010,.02)) for c,_ in eyes); col*=1-sock[...,None]*np.array([.05,.05,.03])
    # beard shadow
    bx=np.abs(p[...,0]); jaw=smst(nt[1]-.004,nt[1]-.016,p[...,1])*smst(mc[1]-.105,mc[1]-.075,p[...,1])*smst(-.03,.0,p[...,2]); side=smst(.045,.06,bx)*smst(ey-.005,ey-.045,p[...,1])*smst(.0,.02,p[...,2])*smst(.10,.075,p[...,2])
    chk=smst(.022,.036,bx)*smst(mc[1]+.004,mc[1]+.022,p[...,1])*(1-side); be=np.clip(np.maximum(jaw*(1-chk*.92),side*.9),0,1)*(1-smst(.05,.4,lips))*(M==1)
    dots=smst(.25,.75,lat(p,1500,11)*.6+lat(p,2300,12)*.6); hair=np.array(v['hair'],float)/255
    bb=(be*v['st'])[...,None]; col=col*(1-bb*np.array([.21,.17,.12])); col=col*(1-bb*.27*dots[...,None])+hair*bb*.27*dots[...,None]
    # eyebrows, drawn hair by hair from the front
    Sx=9000; cw=int(.17*Sx); cx0=-.085; cy1=ey+.045; br=np.zeros((int(.06*Sx),cw),np.uint8); rng=np.random.default_rng(ord(k))
    for s in(1,-1):
        ex=abs(eyes[0][0][0]); 
        for _ in range(900):
            t=rng.random()**.9; x=ex-.0165+t*.040; y=ey+.0160+.0045*np.sin(min(t*1.25,1)*np.pi*.62)-.0065*max(0,t-.62)*2; th=(.0050*(1-.72*t))*min(1,t*7+.35); y+=rng.normal()*th*.55; L=.0062*(1-.3*t)*rng.uniform(.7,1.2); a=np.radians(72-66*min(1,t*1.7)+rng.normal()*9); 
            q0=np.array([x*s,y]); q1=q0+np.array([np.cos(a)*s,np.sin(a)])*L*np.array([1,.8 if t<.5 else .3])
            pt=lambda q:(int((q[0]-cx0)*Sx),int((cy1-q[1])*Sx)); cv2.line(br,pt(q0),pt(q1),int(rng.uniform(80,190)),2,cv2.LINE_AA)
    br=cv2.GaussianBlur(br,(0,0),1.1).astype(np.float32)/255; bmask=cv2.remap(br,((p[...,0]-cx0)*Sx).astype(np.float32),((cy1-p[...,1])*Sx).astype(np.float32),cv2.INTER_LINEAR)*smst(.1,.45,Nn[...,2])*(M==1)*(p[...,2]>.03)
    bm=np.clip(bmask*1.02,0,.88)[...,None]; col=col*(1-bm)+hair*.58*bm
    # hair under the helmet: sideburns, temples, nape
    hs=lat(p,2200,21,(1,.09,1))*.5+lat(p,1200,22,(1,.12,1))*.5; ear_z=p[ears>.5][:,2].mean(); hl=np.maximum(smst(ear_z+.028,ear_z+.012,p[...,2])*smst(ey-.03,ey-.016,p[...,1]),smst(ear_z-.012,ear_z-.028,p[...,2])*smst(ey-.062,ey-.035,p[...,1])); hl=np.maximum(hl,smst(ey+.05,ey+.068,p[...,1]))*(1-smst(.1,.5,ears))*(M==1)
    ha=(hl*np.clip(.72+.5*hs,0,1))[...,None]; col=col*(1-ha)+(hair*(1+.5*hs[...,None]))*ha
    # a moustache, a scar, a mole, spectacles are the man's own (faces.py)
    if v.get('stache'):
        kd=v['stache']; ms=np.zeros((int(.06*Sx),cw),np.uint8); rg=np.random.default_rng(5); y0=mc[1]+(.0062 if kd=='pencil' else .0075); wd,hh_=dict(pencil=(.027,.0026),thin=(.027,.0050),heavy=(.029,.0085),full=(.031,.0085))[kd]; cyM=mc[1]+.03
        for _ in range(dict(pencil=700,thin=1100,heavy=2000,full=2400)[kd]):
            x=(rg.random()*2-1); ax=abs(x); yb=y0-.004*ax**2-(.005*max(0,ax-.6)*2.2 if kd=='full' else 0); y=yb+rg.random()*hh_*(1-.62*ax**1.6); a=np.radians(-90+np.sign(x)*(20+52*ax)+rg.normal()*7); q0=np.array([x*wd,y+.002]); q1=q0+np.array([np.cos(a),np.sin(a)])*.0055*rg.uniform(.7,1.1); pm=lambda q:(int((q[0]-cx0)*Sx),int((cyM-q[1])*Sx)); cv2.line(ms,pm(q0),pm(q1),int(rg.uniform(130,235)),3,cv2.LINE_AA)
        ms=cv2.GaussianBlur(ms,(0,0),1.3).astype(np.float32)/255; smask=cv2.remap(ms,((p[...,0]-cx0)*Sx).astype(np.float32),((cyM-p[...,1])*Sx).astype(np.float32),cv2.INTER_LINEAR)*(M==1)*(p[...,2]>mc[2]-.05)*(1-smst(.2,.6,lips)); sm_=np.clip(smask*1.1,0,.88)[...,None]; col=col*(1-sm_)+hair*(.95+.35*hs[...,None])*sm_
    if v.get('scar'): sx=v['scar']; t_=(p[...,1]-(ey-.028))/.030; sc_=np.exp(-((p[...,0]*sx-(.040+.010*t_))/.0011)**2)*smst(-1.1,-.9,t_)*smst(1.0,.8,t_)*(p[...,2]>.03); col=col*(1-sc_[...,None]*.5)+np.array([.86,.66,.60])*sc_[...,None]*.5
    if v.get('mole'): mx,my=v['mole']; mo_=smst(.0022,.0014,np.hypot(p[...,0]-mx,p[...,1]-(mc[1]+my)))*(p[...,2]>.03); col=col*(1-mo_[...,None]*.7)+np.array([.25,.14,.09])*mo_[...,None]*.7
    # lips, lids, lashes
    lp=(smst(.12,.7,lips)*(1-hand))[...,None]; lc=tone*np.array([.86,.62,.62]); col=col*(1-lp*.62)+lc*(1+.12*lat(p,900,31,(1,.12,.6))[...,None])*lp*.62
    seam=np.exp(-((p[...,1]-mc[1])/.0011)**2)*lp[...,0]; 
    for c,r in eyes:
        d=np.linalg.norm(p-c,axis=-1)-r; up=smst(-.002,.004,p[...,1]-c[1]); near=(np.abs(p[...,0]-c[0])<.022)&(np.abs(p[...,1]-c[1])<.014)&(p[...,2]>c[2]-.002)
        la=near*(np.exp(-np.maximum(d-.0004,0)/.0011)*(.45+.5*up)); col=col*(1-la[...,None]*np.array([.52,.56,.55])); 
        cr=near*np.exp(-((d-.0052)/.0011)**2)*up*.28; col*=1-cr[...,None]
    inside=(p[...,2]>.05)&(p[...,2]<mc[2]-.012)&(np.abs(p[...,1]-mc[1])<.02)&(np.abs(p[...,0])<.028)&(M==1)&(Nn[...,2]<.2); col[inside]*=np.array([.35,.18,.16])
    nl=nails*hand; col=col*(1-nl[...,None]*.5)+np.array([.80,.62,.54])*nl[...,None]*.5
    dirt=hand*smst(.1,.8,lat(p,240,41))*.16; col*=1-dirt[...,None]
    # relief: pores, skin grain, lip creases, knuckles, a few lines
    por=-np.clip(lat(p,1300,51)*.6+lat(p,2100,52)*.5,-.2,1)*(.000055+.00005*np.clip(red[...,0],0,1)); gr=lat(p,650,53)*.00003+lat(p,280,54)*.00006
    h=por+gr+be*dots*.00007*v['st']+bmask*.00035+ha[...,0]*hs*.0003
    h+=lp[...,0]*lat(p,1500,55,(1,.1,.4))*.00013
    for c,r in eyes:   # lines at the outer corner and under the eye
        s=np.sign(c[0]); dx=(p[...,0]-c[0])*s; dy=p[...,1]-c[1]; cf=smst(.017,.024,dx)*smst(.040,.028,dx)*smst(.016,.006,np.abs(dy)); ang=np.arctan2(dy,dx-.010); h-=cf*np.clip(np.cos(ang*17),0,1)**4*.00016
        h-=np.exp(-((np.hypot(dx*.75,dy+.0)-.0145)/.0011)**2)*(dy<-.004)*(p[...,2]>.05)*.00016
    h+=hand*(lat(p,420,57)*.00012)
    h=cv2.GaussianBlur(h.astype(np.float32),(0,0),.8)
    g=lambda a,ax:(np.roll(a,-1,ax)-np.roll(a,1,ax))/2
    Pu,Pv=g(P,1),-g(P,0); lu,lv=np.linalg.norm(Pu,axis=-1),np.linalg.norm(Pv,axis=-1); hu,hv=g(h,1),-g(h,0); vv=val&np.roll(val,1,0)&np.roll(val,-1,0)&np.roll(val,1,1)&np.roll(val,-1,1)&(lu<.003)&(lv<.003)
    m=1/np.maximum(np.minimum(lu,lv),2e-5); n=np.stack([-hu*m,-hv*m,np.ones_like(h)],-1); n[~vv]=(0,0,1); n[...,:2]=np.clip(n[...,:2],-1.2,1.2); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    rough=.56-.10*np.clip(G3(nt,(.012,.014,.02))+fore*.5+sock*.2,0,1)-.10*lp[...,0]+.12*ha[...,0]+.04*mid+.08*be
    # bleed colour past the island edges
    c8=np.clip(col*255,0,255).astype(np.uint8); fill=cv2.inpaint(cv2.resize(c8,(512,512),interpolation=cv2.INTER_AREA),cv2.resize((~val).astype(np.uint8),(512,512),interpolation=cv2.INTER_NEAREST),3,cv2.INPAINT_TELEA); c8[~val]=cv2.resize(fill,(N,N))[~val]
    nr_=np.zeros((N,N))
    for c,_ in eyes: nr_=np.maximum(nr_,G3((c[0],c[1]+.004,c[2]+.012),(.030,.024,.03)))
    nr_=np.maximum(nr_,G3((0,mc[1],mc[2]),(.034,.016,.04))); cv2.imwrite(f'skin{k}_m.png',(np.clip(nr_*1.6,0,1)*255).astype(np.uint8)); c8[2:26,100:150]=(48,33,25); cv2.imwrite(f'skin{k}.png',c8[...,::-1]); rgh=np.clip(rough,.2,1); 
    cv2.imwrite(f'skin{k}_n.png',((np.dstack([n[...,2],n[...,1],n[...,0]])*.5+.5)*255).astype(np.uint8)); cv2.imwrite(f'skin{k}_r.png',(rgh*255).astype(np.uint8))
    # mesh
    rn=np.hypot(W[:,0],W[:,2]-.02); W=W-vn*(.02*smst(.066,.09,rn)*smst(.68,.655,W[:,1])*(np.abs(W[:,0])<.2))[:,None]
    ids=np.unique([i for f,_,_,_ in S for i in f]); mp={i:j for j,i in enumerate(ids)}; uv=[]; hv=[(abs(W0[f].mean(0)[0]),t) for f,t,ok,hd in S if ok and hd==1]; wu=(uvmap(T[min(hv,key=lambda q:q[0])[1]],1)/N).mean(0)
    for f,t,ok,hd in S: q=uvmap(T[t],hd)/N; uv.append([(a,1-b) for a,b in q] if ok else ([(wu[0],1-wu[1])]*4 if hd==1 or W0[f].mean(0)[2]<.03 or W0[f].mean(0)[1]<.72 else [(.02,.995)]*4))
    bl=np.zeros_like(W); 
    for s in('left','right'): target(bl,f'expression/units/caucasian/eye-{s}-closure',.1)
    def unit(*l):
        o=np.zeros_like(W); [target(o,'expression/units/caucasian/'+n,.1*w_) for n,w_ in l]; return o[ids]
    a=.17; talk=wj*np.stack([0*W[:,0],np.cos(a)*(W-J)[:,1]-np.sin(a)*(W-J)[:,2]-(W-J)[:,1],np.sin(a)*(W-J)[:,1]+np.cos(a)*(W-J)[:,2]-(W-J)[:,2]],-1)
    MO=[talk[ids]+unit(('mouth-part-later',.35)),unit(('eyebrows-left-down',1.1),('eyebrows-right-down',1.1),('nose-compression',.5)),unit(('eyebrows-left-inner-up',1.0),('eyebrows-right-inner-up',1.0)),unit(('eye-left-slit',.9),('eye-right-slit',.9)),unit(('mouth-retraction',.7),('mouth-upward-retraction',.5),('nose-left-elevation',.6),('nose-right-elevation',.6),('mouth-part-later',.5))]
    # what a face can do in the game (EX): how far each point moves. Measured against photographs of men laughing: the corners of the mouth go out and up, the upper teeth show, the cheeks rise and push the lower lids up, the eyes narrow
    ck=np.zeros_like(W)
    for s_ in(1,-1):
        c_=np.array([s_*.037,mc[1]+.030,eyes[0][0][2]-.004]); g_=np.exp(-(((W-c_)/np.array([.017,.016,.026]))**2).sum(-1))*(W[:,2]>c_[2]-.05); ck+=g_[:,None]*np.array([s_*.0010,.0034,.0046])
        c_=np.array([s_*abs(eyes[0][0][0]),eyes[0][0][1]-.0135,eyes[0][0][2]+.010]); ck+=np.exp(-(((W-c_)/np.array([.015,.0052,.016]))**2).sum(-1))[:,None]*np.array([0,.0022,.0010])
    def un(l):
        o=np.zeros_like(W); [target(o,'expression/units/caucasian/'+n,.1*w_) for n,w_ in l]; return o
    two=lambda n,w_:[(n.replace('*','left'),w_),(n.replace('*','right'),w_)]
    EXU=dict(smile=un([('mouth-corner-puller',1.0),('mouth-upward-retraction',.25)]+two('eye-*-slit',.25))+ck*.75,
        laugh=un([('mouth-corner-puller',.95),('mouth-retraction',.35),('mouth-upward-retraction',.55),('mouth-elevation',.45),('mouth-part-later',.5)]+two('nose-*-elevation',.35)+two('eye-*-slit',.35))+ck,
        part=un([('mouth-part-later',.6),('mouth-elevation',.25)]), ooh=un([('mouth-pursing',.8),('mouth-protusion',.5)]), press=un([('mouth-compression',.9)]),
        up=un(two('eyebrows-*-up',1.0)), down=un(two('eyebrows-*-down',1.0)+[('nose-compression',.35)]), pain=un([('mouth-retraction',.6),('mouth-depression-retraction',.35),('mouth-elevation',.4),('mouth-part-later',.4)]+two('eyebrows-*-inner-up',.8)+two('nose-*-elevation',.6)+two('eye-*-slit',.7))+ck*.4)
    def nrm(Q):
        n_=np.zeros_like(Q)
        for f,t in bodyF: a_,b_,c_,d_=Q[f]; n_[f]+=np.cross(c_-a_,d_-b_)
        return n_/np.maximum(np.linalg.norm(n_,axis=1,keepdims=True),1e-9)
    n0_=nrm(W); EX={n_:(u_[ids],(nrm(W+u_)-n0_)[ids]) for n_,u_ in EXU.items()}; ins=np.array([W0[i,1]>.7 for i in ids])
    tee={}
    for j_ in('upper','lower'): i=np.unique([a_ for f,q in zip(F,G) if q==f'helper-{j_}-teeth' for a_ in f]); tee[j_]=W[i]
    i=np.unique([a_ for f,q in zip(F,G) if q=='helper-tongue' for a_ in f]); tee['tongue']=W[i]; tee['tf']=[tuple(int(np.where(i==a_)[0][0]) for a_ in f) for f,q in zip(F,G) if q=='helper-tongue']; tee['mc']=mc; tee['J']=J
    if v.get('stache'):   # hair stands off the lip
        q_=np.abs(W[:,0])/(.036 if v['stache'] in('full','heavy') else .028); y0=mc[1]+.007; k_=smst(1.05,.8,q_)*smst(y0-.007,y0-.001,W[:,1])*smst(y0+.013,y0+.006,W[:,1])*(W[:,2]>mc[2]-.035); W=W+vn*(k_*dict(pencil=.0008,thin=.0016,heavy=.0038,full=.0042)[v['stache']])[:,None]
    LS=[]; LID=[]
    for s,(c,_) in zip('lr',eyes):
        for n_,ln in(('2',.0030),('1',.0011)):
            fs=[f for f,q in zip(F,G) if q==f'helper-{s}-eyelashes-{n_}']; id_=np.unique([i for f in fs for i in f]); Q=W[id_]; mm={i:j for j,i in enumerate(id_)}; e_=set()
            for f in fs:
                for a_ in range(4): x_,y_=mm[f[a_]],mm[f[(a_+1)%4]]; e_|={(x_,y_),(y_,x_)}
            nb=[[y_ for x_,y_ in e_ if x_==i] for i in range(len(Q))]; ds=np.linalg.norm(Q-c,axis=1); cnt={}
            for a_,b_ in e_: cnt[a_]=cnt.get(a_,0)+1
            rims=[i for i in range(len(Q)) if ds[i]<=min(ds[j] for j in nb[i])+2e-4 or False]; root=np.array([rims[np.argmin(np.linalg.norm(Q[rims]-q_,axis=1))] for q_ in Q]); d_=Q-Q[root]; L_=np.linalg.norm(d_,axis=1)
            LS.append((n_,s,Q,[tuple(mm[i] for i in f) for f in fs],bl[id_],c,{q_:u_[id_] for q_,u_ in EXU.items()})); 
    pickle.dump(dict(EX=EX,tee=tee,okf=[bool(ok) for _,_,ok,_ in S],LS=LS,MO=MO,P=W[ids],F=[tuple(mp[i] for i in f) for f,_,_,_ in S],uv=uv,N=vn[ids],W=MW[ids],blink=bl[ids],eyes=eyes,var=v),open(f'head{k}.pkl','wb')); np.save(f'W{k}.npy',W)
if __name__=='__main__':
    for k in (sys.argv[1] if len(sys.argv)>1 else 'ABCD'): build(k,VAR[k])
    for k,v in VAR.items():      # eyes, seen from the front: 24.. a disc that fills the picture
        s=512; Y,X=np.mgrid[0:s,0:s]; x=(X+.5)/s*2-1; y=(Y+.5)/s*2-1; r=np.hypot(x,y); a=np.arctan2(y,x); ir=.364; q=np.stack([x*40,y*40,np.zeros_like(x)],-1)
        c=np.ones((s,s,3))*np.array([.74,.70,.655]); c-=.05*np.clip(r-.4,0,1)[...,None]*np.array([.2,1,1.1]); vein=smst(.72,.95,1-np.abs(lat(q,.35,3)))*smst(.5,.95,r); c-=vein[...,None]*np.array([.01,.05,.05])
        fi=lat(np.stack([np.cos(a)*9,np.sin(a)*9,r*2],-1),2.4,5)*.6+lat(np.stack([np.cos(a)*9,np.sin(a)*9,r*2],-1),5,6)*.4; ic=np.array(v['iris'])/255*(.95+.30*fi[...,None])*(1.15-.35*smst(.3,1,r/ir))[...,None]; ic=ic*(1+.35*np.exp(-((r/ir-.5)/.12)**2))[...,None]
        m=smst(ir+.022,ir-.026,r)[...,None]; ic=ic*(1-.72*smst(.74,1.0,r/ir))[...,None]; c=c*(1-m)+ic*m; pu=smst(.137,.118,r)[...,None]; c=c*(1-pu)+.012*pu
        cv2.imwrite(f'eye{k}.png',np.clip(c*255,0,255).astype(np.uint8)[...,::-1])
