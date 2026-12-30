from common import *; import json,struct
from mathutils import noise,Euler
R=np.random.default_rng(4)
TX=dict(siding=2.4,planks=2.0,roof=2.0,canvas=2.0,block=1.6,paint=1.5,web=.5,glass=1)
class Pre:
    coarse=False
    def __init__(s): s.p=[]; s.F=[]; s.u=[]; s.t=[]; s.c=[]; s.X=None
    def add(s,P,F,U,tex,col=(1,1,1)):
        P=np.asarray(P,float); 
        if s.X is not None: P=P@s.X[0].T+s.X[1]
        o=len(s.p); s.p+=P.tolist(); s.F+=[[i+o for i in f] for f in F]; s.u+=[[tuple(q) for q in u] for u in U]; s.t+=[tex]*len(F); s.c+=[col]*len(F)
    def quad(s,a,b,c,d,tex,col=(1,1,1),n=(1,1),uv0=None,rot=False):   # a b c d counter clockwise seen from the lit side; cut into n cells so baked shade has somewhere to live
        a,b,c,d=map(lambda q:np.array(q,float),(a,b,c,d)); T=TX[tex]; L=np.linalg.norm(b-a); H=np.linalg.norm(d-a); o=uv0 if uv0 is not None else (R.random()*3,round(R.random()*10)/10 if tex in('planks',) else 0); P=[];F=[];U=[]; nx,ny=n
        for j in range(ny+1):
            for i in range(nx+1): x,y=i/nx,j/ny; P.append((a*(1-x)+b*x)*(1-y)+(d*(1-x)+c*x)*y)
        f=lambda i,j:((o[0]+i/nx*L/T,o[1]+j/ny*H/T) if not rot else (o[1]+j/ny*H/T,o[0]+i/nx*L/T))
        for j in range(ny):
            for i in range(nx): k=j*(nx+1)+i; F.append((k,k+1,k+nx+2,k+nx+1)); U.append([f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)])
        s.add(P,F,U,tex,col)
    def box(s,c,sz,tex='planks',col=(1,1,1),rot=(0,0,0),cut=.8,b=0):
        cut=max(cut,3.) if s.coarse else cut
        w,h,d=[v/2 for v in sz]; M=np.array(Euler(rot,'YXZ').to_matrix()); c=np.array(c,float); q=lambda x,y,z:M@np.array([x*w,y*h,z*d])+c; ax=int(np.argmax(sz))
        for f in range(6):
            A=[((-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1),0,1),((1,-1,-1),(-1,-1,-1),(-1,1,-1),(1,1,-1),0,1),((1,-1,1),(1,-1,-1),(1,1,-1),(1,1,1),2,1),((-1,-1,-1),(-1,-1,1),(-1,1,1),(-1,1,-1),2,1),((-1,1,1),(1,1,1),(1,1,-1),(-1,1,-1),0,2),((-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1),0,2)][f]
            u,v=A[4],A[5]; n=(max(1,int(sz[u]/cut)),max(1,int(sz[v]/cut))); s.quad(*[q(*p) for p in A[:4]],tex,col,n,rot=(tex=='planks' and sz[v]>sz[u]))
    def cyl(s,a,b,r0,r1=None,tex='paint',col=(1,1,1),n=12,cap=True,seg=1):
        a,b=np.array(a,float),np.array(b,float); r1=r0 if r1 is None else r1; d=b-a; L=np.linalg.norm(d); d/=L; e=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0]); e/=np.linalg.norm(e); g=np.cross(d,e); T=TX[tex]; P=[];F=[];U=[]; o=R.random()*2
        for k in range(seg+1):
            t=k/seg; r=r0+(r1-r0)*t
            for i in range(n): q=2*math.pi*i/n; P.append(a+d*L*t+(e*math.cos(q)+g*math.sin(q))*r)
        for k in range(seg):
            for i in range(n):
                j=(i+1)%n; F.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i)); cu=2*math.pi*max(r0,r1)/T; w=lambda i_,k_:((o+L*k_/seg/T,i_/n*cu) if tex in('planks',) else (i_/n*cu+o,L*k_/seg/T)); U.append([w(i,k),w(i+1,k),w(i+1,k+1),w(i,k+1)])
        if cap:
            for k,sg in((0,-1),(seg,1)):
                c_=len(P); P.append(a+d*L*(k/seg)); 
                for i in range(n): j=(i+1)%n; F.append((k*n+i,k*n+j,c_) if sg>0 else (k*n+j,k*n+i,c_)); U.append([(o,.1),(o+.05,.1),(o,.12)])
        s.add(P,F,U,tex,col)
    def lathe(s,c,prof,tex='paint',col=(1,1,1),n=18,axis=1):
        P=[];F=[];U=[]; T=TX[tex]; l=0
        for k,(r,y) in enumerate(prof):
            if k: l+=math.hypot(r-prof[k-1][0],y-prof[k-1][1])
            for i in range(n+1):
                q=2*math.pi*i/n; v=[math.cos(q)*r,y,-math.sin(q)*r]; v=v if axis==1 else [v[1],v[0],v[2]] if axis==0 else [v[0],v[2],v[1]]; P.append(np.array(c)+v); 
            if k:
                for i in range(n): a=(k-1)*(n+1)+i; F.append((a,a+1,a+n+2,a+n+1)); R_=max(prof[k][0],prof[k-1][0]); U.append([(i/n*6.28*.3/T,l/T-.1),((i+1)/n*6.28*.3/T,l/T-.1),((i+1)/n*6.28*.3/T,l/T),(i/n*6.28*.3/T,l/T)])
        s.add(P,F,U,tex,col)
W=(1,1,1); TRIM=(1.12,1.10,1.0); OD=(.115,.125,.062); BLK=(.05,.05,.05); BED=(.30,.31,.17); SHEET=(.95,.92,.84); NEW=(1.35,1.32,1.2)
def wallpanel(p,o,ux,L,y0,y1,ops,tex,col,flip,step=.7,uv=(0,0)):   # a wall from o along ux, with holes; quads face the right way by flip
    xs=sorted({0,L,*[q for a in ops for q in a[:2]]}); ys=sorted({y0,y1,*[q for a in ops for q in a[2:4]]}); o=np.array(o,float); ux=np.array(ux,float)
    for x0,x1 in zip(xs[:-1],xs[1:]):
        for a,b in zip(ys[:-1],ys[1:]):
            m=((x0+x1)/2,(a+b)/2)
            if any(q[0]<m[0]<q[1] and q[2]<m[1]<q[3] for q in ops): continue
            P=lambda x,y:o+ux*x+np.array([0,y,0]); n=(max(1,round((x1-x0)/step)),max(1,round((b-a)/step))); T=TX[tex]
            if not flip: p.quad(P(x0,a),P(x1,a),P(x1,b),P(x0,b),tex,col,n,(uv[0]+x0/T,a/T))
            else: p.quad(P(x1,a),P(x0,a),P(x0,b),P(x1,b),tex,col,n,(uv[0]-x1/T,a/T))
def hut(L=18.,Wd=7.6,H=3.,rise=1.95,inside=True,SD=W,back=False,porch=False,vents=0):
    p=Pre(); p.coarse=not inside; yb,T=.32,.13; hx,hz=L/2,Wd/2; nw=int((L-.4)/2.2); X0=-(nw-1)*1.1
    p.box((0,.10,0),(L-.08,.46,Wd-.08),'block',W,cut=1.2)
    win=[i*2.2+1.1 for i in range(-4,4)] if L==18. else [X0+i*2.2 for i in range(nw)]; ops=[(w+hx-.5,w+hx+.5,1.42,2.62) for w in win]; door=[(hz-.55,hz+.55,yb,2.42)]
    for sg in(1,-1):   # long walls
        wallpanel(p,(-hx,0,sg*hz),(1,0,0),L,yb-.04,yb+H,ops,'siding',SD,sg<0); wallpanel(p,(-hx,0,sg*(hz-T)),(1,0,0),L,yb,yb+H,ops,'planks',(1.05,1.05,1),sg>0,uv=(.3,0))
    wallpanel(p,(-hx,0,-hz),(0,0,1),Wd,yb-.04,yb+H,door,'siding',SD,False,uv=(.2,0)); wallpanel(p,(-hx+T,0,-hz),(0,0,1),Wd,yb,yb+H,door,'planks',(1.05,1.05,1),True); eo=[(hz-.5,hz+.5,1.42,2.62)]
    wallpanel(p,(hx,0,-hz),(0,0,1),Wd,yb-.04,yb+H,door if back else eo,'siding',SD,True,uv=(.6,0)); wallpanel(p,(hx-T,0,-hz),(0,0,1),Wd,yb,yb+H,eo,'planks',(1.05,1.05,1),False)
    for sx in(1,-1):   # gables
        for (off,tex,fl) in((0,'siding',sx>0),(-T,'planks',sx<0)):
            x=sx*(hx+off); y0=yb+H; T_=TX[tex]; N_=5
            for sd in(1,-1):
                for k in range(N_):
                    a,b=k/N_*hz,(k+1)/N_*hz; ya,yb_=y0+rise*(1-a/hz),y0+rise*(1-b/hz); P=[(x,y0,sd*a),(x,y0,sd*b),(x,yb_,sd*b),(x,ya,sd*a)]; U=[(sd*q[2]/T_*1.0+.1,q[1]/T_) for q in P]; ok=(sd>0)==(not fl); 
                    p.add(P if ok else P[::-1],[(0,1,2,3)],[U if ok else U[::-1]],tex,SD if tex=='siding' else (1.05,1.05,1))
        p.box((sx*(hx+.02),yb+H+.95,0),(.05,.62,.66),'planks',TRIM); 
        for k in range(6): p.box((sx*(hx+.045),yb+H+.72+k*.09,0),(.03,.055,.5),'planks',(.35,.33,.28),(0,0,-sx*.6))
    # corner boards, belt course, sill
    for sx in(1,-1):
        for sz in(1,-1): p.box((sx*(hx+.012),yb+H/2-.02,sz*(hz-.06)),(.035,H+.04,.15),'planks',TRIM); p.box((sx*(hx-.06),yb+H/2-.02,sz*(hz+.012)),(.15,H+.04,.035),'planks',TRIM)
        p.box((0,yb-.06,sx*(hz+.012)),(L+.03,.12,.035),'planks',TRIM)
        p.box((sx*(hx+.014),yb+H,0),(.03,.13,Wd),'planks',TRIM)
    p.box((hx+.012,yb-.06,0),(.035,.12,Wd+.04),'planks',TRIM)
    for sd in(1,-1): p.box((-hx-.012,yb-.06,sd*(hz/2+.3)),(.035,.12,hz-.6),'planks',TRIM)
    def window(c,ax,sg):   # frame, sill, six panes
        M=lambda x,y,z:(c[0]+x,c[1]+y,c[2]+z*sg) if ax=='x' else (c[0]+z*sg,c[1]+y,c[2]+x); D=lambda w,h,d:(w,h,d) if ax=='x' else (d,h,w)
        for s_ in(1,-1): p.box(M(s_*.545,0,.015),D(.11,1.42,.06),'planks',TRIM)
        p.box(M(0,.66,.015),D(1.2,.12,.06),'planks',TRIM); p.box(M(0,.735,.04),D(1.28,.035,.13),'planks',TRIM); p.box(M(0,-.64,.04),D(1.28,.06,.16),'planks',TRIM,rot=(sg*.12 if ax=='x' else 0,0,0)); p.box(M(0,-.72,.015),D(1.1,.10,.04),'planks',TRIM)
        for s_ in(1,-1): p.box(M(s_*.475,0,-.05),D(.05,1.2,.12),'planks',TRIM); p.box(M(0,s_*.575,-.05),D(1.0,.05,.12),'planks',TRIM)
        p.box(M(0,0,-.05),D(.9,.05,.05),'planks',TRIM)
        for x in(-.155,.155): p.box(M(x,0,-.055),D(.022,1.1,.03),'planks',TRIM)
        for y in(.29,-.29): p.box(M(0,y,-.055),D(.9,.02,.03),'planks',TRIM)
        a=[M(-.45,-.55,-.06),M(.45,-.55,-.06),M(.45,.55,-.06),M(-.45,.55,-.06)]
        p.quad(*a,'glass',W); p.quad(*a[::-1],'glass',W)
        p.box(M(0,-.6,-.13),D(1.06,.04,.12),'planks',W)
    for w in win: window((w,2.02,hz),'x',1); window((w,2.02,-hz),'x',-1)
    if not back: window((hx,2.02,0),'z',1)
    # door frame and steps
    for s_ in(1,-1): p.box((-hx,yb+1.05,s_*.60),(.2,2.14,.12),'planks',TRIM)
    p.box((-hx,2.48,0),(.2,.13,1.32),'planks',TRIM); p.box((-hx-.06,2.56,0),(.24,.035,1.44),'planks',TRIM); p.box((-hx,yb+.01,0),(.22,.05,1.1),'planks',W)
    for k,(y,x,d) in enumerate(((.285,.42,.62),(.12,.88,.34))):
        for i in range(3 if k==0 else 2): p.box((-hx-x+ (i-(1 if k==0 else .5))*.2,y,0),(.185,.05,1.5),'planks',(.92,.92,.92))
        for s_ in(1,-1): p.box((-hx-x,y/2-.02,s_*.66),(d,y,.05),'planks',(.8,.8,.8))
    # roof: deck, felt, rafters, fascia
    oh=.42; e=.36; sl=math.hypot(hz,rise); ux=np.array([0,-rise,hz])/sl; up=np.array([0,hz,rise])/sl; Le=sl+oh; X=hx+e
    for sd in(1,-1):
        f=np.array([1,1,sd]); top=np.array([0,yb+H+rise+.09,0]); a=top+ux*f*Le; th=up*f*.055
        q=[(-X,)+tuple((a+th)[1:]),(X,)+tuple((a+th)[1:]),(X,)+tuple((top+th)[1:]),(-X,)+tuple((top+th)[1:])]; q=q if sd>0 else [q[1],q[0],q[3],q[2]]; p.quad(*q,'roof',W,(14,5),(0,.02))
        q=[(-X,)+tuple(a[1:]),(X,)+tuple(a[1:]),(X,)+tuple(top[1:]),(-X,)+tuple(top[1:])]; q=q[::-1] if sd>0 else [q[1],q[0],q[3],q[2]][::-1]; p.quad(*q,'planks',(.85,.85,.85),(14,5))
        ang=math.atan2(rise,hz); m=(a+a+th)/2
        p.box((0,m[1]-.035,m[2]+sd*.012),(2*X,.15,.03),'planks',TRIM)
        for sx in(1,-1): c=(top+a)/2+up*f*-.02; p.box((sx*(X+.012),c[1],c[2]),(.03,.17,Le+.02),'planks',TRIM,(sd*ang,0,0))
        for i in (range(-8,9) if L==18. else np.arange(-int(X/1.12),int(X/1.12)+1)): c=top+ux*f*(sl*.5+oh*.45)-up*f*.075; p.box((i*1.12,c[1],c[2]),(.05,.13,sl+oh*.85),'planks',(.85,.85,.85),(sd*ang,0,0),cut=1.2)
    p.box((0,yb+H+rise+.155,0),(2*X,.03,.36),'roof',(1.25,1.25,1.25),cut=1.5)
    if not inside:
        q=hx-.3; w_=hz-.3; dk=(.045,.045,.04)   # a closed building: dark behind its glass
        for a,b,c_,d in(((-q,0,w_),(q,0,w_),(q,3.2,w_),(-q,3.2,w_)),((q,0,-w_),(-q,0,-w_),(-q,3.2,-w_),(q,3.2,-w_))): p.quad(a,b,c_,d,'paint',dk,(4,1))
        for sx in((-1,1) if back else (-1,)):   # its own doors, shut: two leaves on the halls
            for sd in(1,-1): p.box((sx*(hx-.05),1.36,sd*.27),(.05,2.06,.53),'planks',(.62,.66,.46)); p.box((sx*(hx-.015),1.05,sd*.27),(.03,.12,.5),'planks',(.55,.59,.40)); p.box((sx*(hx-.015),1.95,sd*.27),(.03,.12,.5),'planks',(.55,.59,.40))
        if back:
            for s_ in(1,-1): p.box((hx,yb+1.05,s_*.60),(.2,2.14,.12),'planks',TRIM)
            p.box((hx,2.48,0),(.2,.13,1.32),'planks',TRIM)
            for k,(y,x,d) in enumerate(((.285,.42,.62),(.12,.88,.34))): p.box((hx+x,y,0),(.6 if k==0 else .38,.05,1.7),'planks',(.92,.92,.92)); p.box((hx+x,y/2-.02,0),(.5 if k==0 else .3,y,1.5),'planks',(.7,.7,.7))
        for k in range(vents): x=(k-(vents-1)/2)*(L/(vents)); y=yb+H+rise; p.box((x,y+.32,0),(1.5,.62,.85),'planks',TRIM); p.box((x,y+.68,0),(1.8,.08,1.15),'roof',W); [p.box((x,y+.16+j*.11,sd*.44),(1.3,.03,.05),'planks',(.35,.33,.28)) for j in range(4) for sd in(1,-1)]
        if porch:
            for sd in(1,-1): p.box((-hx-1.9,1.45,sd*1.55),(.13,2.75,.13),'planks',TRIM); p.box((-hx-1.0,2.86,sd*1.55),(2.0,.12,.10),'planks',TRIM); p.box((-hx-1.0,1.05,sd*1.55),(1.8,.08,.06),'planks',TRIM)
            p.box((-hx-1.0,.20,0),(2.1,.24,3.4),'planks',(.9,.9,.9)); p.box((-hx-1.05,3.02,0),(2.4,.07,3.7),'roof',W,(0,0,.13)); p.box((-hx-2.25,.08,0),(.5,.14,2.0),'planks',(.85,.85,.85))
        return p
    # stove pipe through the roof
    pz=1.35; ry=yb+H+rise*(1-pz/hz)+.1; p.cyl((4.8,.95,pz),(4.8,ry+1.35,pz),.075,tex='paint',col=(.16,.155,.15),seg=6); p.lathe((4.8,ry+1.4,pz),[(.005,.16),(.17,.04),(.175,.02),(.02,.03)],'paint',(.13,.125,.12),12); p.lathe((4.8,ry-.02,pz),[(.26,-.12),(.1,.09),(.078,.1)],'paint',(.2,.19,.18),12)
    # inside: floor, ties, stove, bunks
    p.quad((-hx+T,yb+.02,hz-T),(hx-T,yb+.02,hz-T),(hx-T,yb+.02,-hz+T),(-hx+T,yb+.02,-hz+T),'planks',(.86,.84,.80),(18,8))
    for i in range(-3,4): p.box((i*2.4,yb+H-.02,0),(.06,.16,Wd-.3),'planks',(.9,.9,.9)); p.box((i*2.4,yb+H+.75,0),(.06,1.5,.06),'planks',(.9,.9,.9))
    p.box((4.8,yb+.05,pz),(1.0,.06,1.0),'paint',(.25,.25,.25)); p.lathe((4.8,yb+.08,pz),[(.02,0),(.26,0),(.26,.1),(.20,.14),(.29,.36),(.27,.62),(.20,.72),(.22,.75),(.21,.79),(.02,.8)],'paint',(.075,.073,.07),16)
    y0=yb+.02
    for sd in(1,-1):
        for i in range(7):
            x=-hx+1.75+i*2.32
            if sd>0 and abs(x-4.8)<1.3: continue
            zc=sd*(hz-T-1.08)
            for px in(-.42,.42):
                for pz_ in(-.96,.96): p.box((x+px,y0+.86,zc+pz_),(.07,1.72,.07),'planks',(1.05,1.05,1.0))
            for y in(.42,1.28):
                for px in(-.42,.42): p.box((x+px,y0+y,zc),(.045,.13,1.92),'planks',(1.05,1.05,1))
                for pz_ in(-.96,.96): p.box((x,y0+y,zc+pz_),(.8,.13,.04),'planks',(1.05,1.05,1))
                # mattress and tight blanket, soft at the edges; sheet turned down; pillow
                P=[];F=[];U=[]; nx,nz=6,12
                for a in range(nz+1):
                    for b in range(nx+1): u_,v_=b/nx*2-1,a/nz*2-1; ed=max(abs(u_)**6,abs(v_)**10); P.append((x+u_*.41,y0+y+.19-.10*ed+.006*noise.noise(Vector((x*3+b,y*9,a+sd))),zc+v_*.93))
                for a in range(nz):
                    for b in range(nx): k=a*(nx+1)+b; F.append((k,k+nx+1,k+nx+2,k+1)); U.append([(q[0]/.5,q[2]/.5) for q in (P[k],P[k+nx+1],P[k+nx+2],P[k+1])])
                hd=[f for f in range(len(F)) if (F[f][0]//(nx+1)<3)==(sd<0) and (F[f][0]//(nx+1)<3 or F[f][0]//(nx+1)>=nz-3)]
                p.add(P,[F[f] for f in range(len(F)) if f not in hd],[U[f] for f in range(len(F)) if f not in hd],'web',BED); p.add(P,[F[f] for f in hd],[U[f] for f in hd],'web',SHEET)
                p.X=(np.eye(3),np.array([x,y0+y+.21,zc+sd*.70])); prof=[]; P=[];F=[];U=[]
                for a in range(9):
                    for b in range(9): u_,v_=b/8*2-1,a/8*2-1; P.append((u_*.30,.075*(1-u_**4)*(1-v_**4)-.03,v_*.17))
                for a in range(8):
                    for b in range(8): k=a*9+b; F.append((k,k+9,k+10,k+1)); U.append([(P[q][0]*2,P[q][2]*2) for q in F[-1]])
                p.add(P,F,U,'web',SHEET); p.X=None
            fz=sd*(hz-T-2.34); fc=(.62,.64,.40) if (i+sd)%2 else (.9,.88,.8); p.box((x,y0+.17,fz),(.78,.32,.42),'planks',fc); p.box((x,y0+.355,fz),(.81,.06,.45),'planks',fc)
            for s_ in(-.27,.27): p.box((x+s_,y0+.2,fz),(.045,.38,.46),'paint',(.12,.12,.11))
    return p
def door():
    p=Pre()
    for i in range(6): p.box((.09+i*.178,1.04,0),(.174,2.06,.04),'planks',(.80,.84,.62))
    for y in(.28,1.78): p.box((.535,y,.035),(1.0,.13,.03),'planks',(.80,.84,.62)); p.box((.535,y,-.035),(1.0,.13,.03),'planks',(.80,.84,.62))
    p.box((.535,1.03,.035),(1.72,.12,.028),'planks',(.80,.84,.62),(0,0,.96)); 
    for y in(.28,1.78): p.box((.2,y,.054),(.42,.045,.008),'paint',BLK)
    for z in(.05,-.05): p.lathe((.98,1.02,z),[(.03,0)]*1+[(.004,.0),(.03,.004),(.03,.03),(.004,.034)],'paint',(.2,.17,.1),10,axis=2)
    return p
def OUTW(x0,z0,x1,z1,nn):   # which side of a curtain its lit faces are on: the back is set a little behind them
    d=np.array([x1-x0,z1-z0]); return 1.0
def tent():
    p=Pre(); a,h,top,ex=2.45,1.55,3.75,.34
    def nz(x,y,z,f=1.3,s=0): return noise.noise(Vector((x*f+s,y*f,z*f)))
    # roof: four panels, each sagging between its hems, a little lip hanging past the wall
    for q in range(4):
        c_,s_=[(1,0),(0,1),(-1,0),(0,-1)][q]; rot=lambda x,z:(x*c_-z*s_,x*s_+z*c_); N_=16; P=[];F=[];U=[]
        for j in range(N_+1):
            t=j/N_; half=(a+ex*.55)*(1-t)+.10*t; y=(h+.05)*(1-t)+top*t; d=half
            for i in range(N_+1):
                u=i/N_*2-1; sag=(1-u*u)*math.sin(math.pi*min(1,t*1.05))*.10+.05*math.sin(math.pi*t)+.03*nz(u*2.2,t*3,q*5)*(1-t)*(1-u**4); wr=.016*nz(u*6,t*7,q*9,1.6)*(1-u**6); x_,z_=rot(u*half,d); P.append((x_,y-sag-wr-(.05*(1+.5*math.sin(u*9)) if j==0 else 0),z_))
        for j in range(N_):
            for i in range(N_): k=j*(N_+1)+i; F.append((k,k+1,k+N_+2,k+N_+1)); U.append([((ii/N_*2-1)*((a+ex)*(1-jj/N_)+.1)/2*1.0+.25,jj/N_*3.3/2) for ii,jj in((i,j),(i+1,j),(i+1,j+1),(i,j+1))])
        p.add(P,F,U,'canvas',W); p.add([(x,y-.012,z) for x,y,z in P],[f[::-1] for f in F],[u[::-1] for u in U],'canvas',(.62,.62,.6))
        # scalloped lip
        P=[];F=[];U=[]
        for i in range(33):
            u=i/32*2-1; hf=a+ex*.55; x_,z_=rot(u*hf,hf); y=h+.05-.05*(1+.5*math.sin(u*9)); P+=[(x_*.999,y+.022,z_*.999),(x_*1.004,y-.17-.02*abs(math.sin(i*.9)),z_*1.004)]
        for i in range(32): k=i*2; F.append((k+1,k+3,k+2,k)); U.append([(i/16,.08),((i+1)/16,.08),((i+1)/16,0),(i/16,0)])
        p.add(P,F,U,'canvas',(.95,.95,.95)); p.add([(x*.996,y,z*.996) for x,y,z in P],[f[::-1] for f in F],[u[::-1] for u in U],'canvas',(.6,.6,.6))
    # walls hang from the eave; the front one (toward -z) is drawn back either side of the door
    def curtain(x0,z0,x1,z1,n=22,y1=h,amp=.035,s=0,gather=0):
        P=[];F=[];U=[]; d=np.array([x1-x0,z1-z0]); L=np.hypot(*d); nn=np.array([-d[1],d[0]])/L; M_=8
        for j in range(M_+1):
            for i in range(n+1):
                t=i/n; v=j/M_; w=amp*math.sin(t*L*7+s)*(.4+.6*(1-v))+.03*nz(t*L*1.5,v*2,s)+(.10*gather*math.sin(t*22)*1.0 if gather else 0); w*=1 if gather else min(1,9*min(t,1-t)); P.append((x0+d[0]*t+nn[0]*w,v*y1+.01,z0+d[1]*t+nn[1]*w))
        for j in range(M_):
            for i in range(n): k=j*(n+1)+i; F.append((k,k+1,k+n+2,k+n+1)); U.append([(ii/n*L*(2.6 if gather else 1)/2,jj/M_*y1/2) for ii,jj in((i,j),(i+1,j),(i+1,j+1),(i,j+1))])
        sg_=-1; p.add(P,F,U,'canvas',(.95,.95,.93)); p.add([(q[0]-nn[0]*.012*OUTW(x0,z0,x1,z1,nn),q[1],q[2]-nn[1]*.012*OUTW(x0,z0,x1,z1,nn)) for q in P],[f[::-1] for f in F],[u[::-1] for u in U],'canvas',(.6,.6,.58))
    curtain(-a,a,a,a,30,s=1); curtain(a,a,a,-a,30,s=2); curtain(-a,-a,-a,a,30,s=3); curtain(a,-a,.72,-a,14,s=4); curtain(-.72,-a,-a,-a,14,s=5)
    for s_ in(1,-1): curtain(s_*.72,-a-.02,s_*.98,-a-.24,16,1.5,.0,s_*2,gather=.6) 
    p.cyl((0,0,0),(0,top+.08,0),.05,tex='planks',seg=3,n=8); p.lathe((0,top-.04,0),[(.0,.13),(.05,.12),(.16,.03),(.2,-.06)],'canvas',(.9,.9,.85),10)
    for s_ in(1,-1): p.cyl((s_*.74,0,-a-.02),(s_*.74,1.62,-a-.02),.032,tex='planks',n=7)
    # guy ropes and stakes
    for q in range(4):
        c_,s_=[(1,0),(0,1),(-1,0),(0,-1)][q]
        for u in(-1,-.5,0,.5,1):
            if q==3 and u==0: continue
            hf=a+ex*.55; x,z=u*hf,hf; X,Z=x+u*.35,z+1.15; f=lambda x,z:(x*c_-z*s_,x*s_+z*c_); A,B=f(x,z),f(X,Z); p.cyl((A[0],h+.0,A[1]),(B[0],.12,B[1]),.008,tex='web',col=(.55,.50,.38),n=4,cap=False); C_=f(X+u*.03,Z+.05); p.cyl((C_[0],-.1,C_[1]),(B[0],.2,B[1]),.022,tex='planks',col=(.9,.9,.9),n=6)
    p.quad((-a+.1,.06,a-.1),(a-.1,.06,a-.1),(a-.1,.06,-a+.05),(-a+.1,.06,-a+.05),'planks',(.8,.78,.74),(7,7))
    for sx in(1,-1):
        for z in(-1.05,1.15):   # folding cots
            x=sx*1.72; 
            for zz in(-.85,0,.85): 
                for s_ in(1,-1): p.box((x,.24,z+zz),(.68,.03,.035),'planks',W,(0,0,s_*.55))
            for s_ in(1,-1): p.box((x+s_*.33,.42,z),(.035,.045,1.9),'planks',W)
            P=[];F=[];U=[]
            for i in range(9):
                for j in range(7): u,v=j/6*2-1,i/8*2-1; P.append((x+u*.33,.44-.05*(1-u*u)+(.075 if v<.55 else .0)*(1-abs(u)**5),z+v*.93))
            for i in range(8):
                for j in range(6): k=i*7+j; F.append((k,k+7,k+8,k+1)); U.append([(P[q][0]*2,P[q][2]*2) for q in F[-1]])
            p.add(P,F,U,'web',BED); p.box((x,.21,z-sx*0-.0+1.0*(1 if z>0 else -1)*0),(.01,.01,.01),'web')
    return p
def crate(col=(.95,.92,.85),s=(.9,.5,.55)):
    p=Pre(); w,h,d=s
    for sg in(1,-1):
        for k in range(4): y=(k+.5)*h/4; p.box((0,y,sg*(d/2-.012)),(w,h/4-.008,.022),'planks',col); 
        for k in range(4): y=(k+.5)*h/4; p.box((sg*(w/2-.012),y,0),(.022,h/4-.008,d-.05),'planks',col)
        for sz in(1,-1): p.box((sg*(w/2-.05),h/2,sz*(d/2+.012)),(.085,h,.024),'planks',col)
    for k in range(4): p.box((0,h+.01,(k-1.5)*d/4),(w+.02,.022,d/4-.008),'planks',col)
    for sg in(1,-1): p.box((sg*(w/2-.05),h+.032,0),(.085,.022,d+.02),'planks',col); p.cyl((sg*(w/2+.03),h*.62,-.09),(sg*(w/2+.03),h*.62,.09),.011,tex='web',col=(.5,.45,.33),n=6)
    return p
def barrel(col=OD):
    p=Pre(); r=.29; prof=[(.01,.015),(.27,.015),(.285,0),(r,.01),(r,.28)]+[(r+.013*math.sin(math.pi*k/4),.28+.012*k) for k in range(5)]+[(r,.56)]+[(r+.013*math.sin(math.pi*k/4),.56+.012*k) for k in range(5)]+[(r,.86),(.285,.875),(.27,.86),(.01,.855)]; p.lathe((0,0,0),prof,'paint',col,22); p.cyl((.17,.855,0),(.17,.875,0),.03,tex='paint',col=(.2,.19,.16),n=10); return p
def sandbags(n=5,rows=3):
    p=Pre()
    for r in range(rows):
        m=n-(r%2)
        for i in range(m):
            cx=(i-(m-1)/2)*.62+R.normal()*.015; cz=R.normal()*.02; P=[];F=[];U=[]; nu,nv=14,10; ry=R.normal()*.06; tl=R.normal()*.05
            for a in range(nu+1):
                t=a/nu*2-1; sx=math.copysign(abs(t)**.8,t)*.315; e=(1-abs(t)**5)**.5
                for b in range(nv): q=2*math.pi*b/nv; cy=math.copysign(abs(math.sin(q))**.7,math.sin(q))*.088*e; cz_=math.copysign(abs(math.cos(q))**.75,math.cos(q))*.165*(.25+.75*e); w=.012*noise.noise(Vector((a*.6+i*7,b*.9,r*5))); x,z=sx,cz_+w; P.append((cx+x*math.cos(ry)-z*math.sin(ry),.085+r*.150+cy+w+tl*x,cz+x*math.sin(ry)+z*math.cos(ry)))
            for a in range(nu):
                for b in range(nv): j=(b+1)%nv; F.append((a*nv+b,(a+1)*nv+b,(a+1)*nv+j,a*nv+j)); U.append([(a/nu*1.3,b/nv*1.1),((a+1)/nu*1.3,b/nv*1.1),((a+1)/nu*1.3,(b+1)/nv*1.1),(a/nu*1.3,(b+1)/nv*1.1)])
            p.add(P,F,U,'web',(.62*R.uniform(.9,1.1),.54,.38))
    return p
def pole():
    p=Pre(); p.cyl((0,-.3,0),(0,7.8,0),.14,.095,'planks',(.62,.55,.48),10,seg=8); p.box((0,7.35,.12),(1.9,.1,.09),'planks',(.7,.64,.56)); 
    for s_ in(1,-1): p.box((s_*.33,7.08,.12),(.75,.03,.02),'paint',(.12,.12,.12),(0,0,-s_*.78))
    for x in(-.82,-.38,.38,.82): p.cyl((x,7.4,.12),(x,7.5,.12),.012,tex='paint',col=BLK,n=6); p.lathe((x,7.48,.12),[(.012,0),(.035,.01),(.03,.05),(.036,.07),(.02,.1),(.0,.105)],'paint',(.30,.42,.40),10)
    return p
def fence():
    p=Pre(); p.cyl((0,-.2,0),(0,1.22,0),.07,.062,'planks',(.75,.7,.62),8,seg=3)
    for y in(.48,.98): p.cyl((0,y,.055),(3,y+.02,.055),.045,.04,'planks',(.78,.73,.66),7,seg=3)
    return p
def table():
    p=Pre()
    for k in range(4): p.box((0,.75,(k-1.5)*.2),(2.2,.04,.19),'planks',W)
    for sx in(1,-1):
        for s_ in(1,-1): p.box((sx*.8,.37,0),(.05,.09,1.05),'planks',W,(s_*.78,0,0))
        p.box((sx*.8,.70,0),(.05,.08,.74),'planks',W); p.box((sx*.8,.40,0),(.05,.09,1.6),'planks',W)
        for k in(-.08,.08): p.box((0,.46,sx*.72+k),(2.2,.04,.15),'planks',W)
    return p
def lyster():   # the canvas water bag that hung in every camp, on three poles
    p=Pre(); T_=(0,1.95,0)
    for q in(.3,2.4,4.5): p.cyl((math.cos(q)*.85,-.1,math.sin(q)*.85),(-math.cos(q)*.09,2.12,-math.sin(q)*.09),.035,.028,'planks',(.8,.75,.66),7)
    prof=[(.03,.72),(.13,.74),(.215,.86),(.235,1.05),(.23,1.3),(.215,1.5),(.17,1.6),(.06,1.70),(.02,1.72)]; p.lathe((0,0,0),prof,'canvas',(1.15,1.12,1.0),20); p.cyl((0,1.7,0),(0,1.98,0),.012,tex='web',col=(.5,.45,.33),n=5)
    for k in range(6): q=k/6*6.283; p.cyl((math.cos(q)*.17,.80,math.sin(q)*.17),(math.cos(q)*.24,.77,math.sin(q)*.24),.012,tex='paint',col=(.5,.42,.2),n=6)
    return p
def fire():   # the fire point: a painted rack, two buckets, a barrel of water
    p=Pre(); 
    for x in(-.6,.6): p.box((x,.7,0),(.09,1.5,.09),'planks',TRIM)
    p.box((0,1.28,0),(1.3,.14,.05),'planks',TRIM); p.box((0,1.05,.0),(1.3,.09,.05),'planks',TRIM)
    for x in(-.3,.3): p.lathe((x,.66,.10),[(.01,.01),(.095,.0),(.10,.01),(.14,.27),(.147,.275),(.135,.27),(.09,.03),(.01,.03)],'paint',(.42,.045,.03),16); p.cyl((x-.14,.93,.10),(x-.05,1.09,.05),.005,tex='paint',col=(.2,.2,.2),n=4,cap=False); p.cyl((x+.14,.93,.10),(x+.05,1.09,.05),.005,tex='paint',col=(.2,.2,.2),n=4,cap=False)
    return p
def board():   # the company notice board
    p=Pre(); 
    for x in(-.85,.85): p.box((x,1.0,0),(.1,2.1,.1),'planks',(.9,.88,.8))
    p.box((0,1.45,0),(1.6,.95,.04),'planks',(.85,.85,.78)); p.box((0,1.96,.0),(1.95,.05,.34),'roof',W); p.box((0,.93,.03),(1.7,.07,.06),'planks',TRIM); p.box((0,1.93,.03),(1.7,.07,.06),'planks',TRIM)
    return p
def flag():
    p=Pre(); p.cyl((0,0,0),(0,10.2,0),.07,.038,'paint',(.92,.92,.88),12,seg=8); p.lathe((0,10.2,0),[(.0,.2),(.06,.17),(.085,.1),(.06,.03),(.03,0)],'paint',(.75,.55,.2),14); p.box((0,.06,0),(1.4,.24,1.4),'block',TRIM); p.box((0,.22,0),(.8,.12,.8),'block',TRIM)
    for k in range(12): q=k/12*6.283; p.lathe((math.cos(q)*1.5,.0,math.sin(q)*1.5),[(.13,-.05),(.14,.04),(.09,.12),(.0,.14)],'paint',(.95,.95,.9),7)
    return p
def pullup():
    p=Pre()
    for i,h_ in enumerate((2.25,2.4,2.25)): pass
    for x in(-2.7,-.9,.9,2.7): p.box((x,1.15,0),(.13,2.5,.13),'planks',(.82,.78,.7))
    for x,h_ in((-1.8,2.2),(0,2.32),(1.8,2.2)): p.cyl((x-.9,h_,0),(x+.9,h_,0),.02,tex='paint',col=(.42,.36,.30),n=8)
    return p
def line():   # a clothes line with washing
    p=Pre()
    for x in(-3,3): p.box((x,1.05,0),(.09,2.3,.09),'planks',(.8,.76,.68)); p.box((x,2.0,0),(.07,.07,1.1),'planks',(.8,.76,.68))
    for z in(-.4,.4):
        for k in range(12): a,b=k/12*6-3,(k+1)/12*6-3; f=lambda x:2.0-.13*(1-(x/3)**2); p.cyl((a,f(a),z),(b,f(b),z),.005,tex='web',col=(.7,.66,.55),n=4,cap=False)
    def cloth(x,z,w,h_,col,shape):
        P=[];F=[];U=[]; nx,ny=12,10; f=2.0-.13*(1-(x/3)**2)
        for j in range(ny+1):
            for i in range(nx+1): u,v=i/nx*2-1,j/ny; ww=w*shape(v); P.append((x+u*ww/2,f-v*h_-.015*(1-u*u)*(1-v),z+.05*math.sin(u*5+x)*v+.05*v*noise.noise(Vector((x+u,v*2,z)))+.03*v))
        for j in range(ny):
            for i in range(nx): k=j*(nx+1)+i; F.append((k+nx+1,k+nx+2,k+1,k)); U.append([(P[q][0]*2,P[q][1]*2) for q in F[-1]])
        p.add(P,F,U,'web',col); p.add([(a,b,c-.004) for a,b,c in P],[g[::-1] for g in F],[g[::-1] for g in U],'web',tuple(c*.8 for c in col))
    cloth(-2.1,-.4,.62,.75,SHEET,lambda v:1 if v>.3 else 1.35-.35*v/.3); cloth(-1.0,-.4,.62,.72,SHEET,lambda v:1 if v>.3 else 1.35-.35*v/.3); cloth(.4,-.4,.9,1.05,(.31,.33,.20),lambda v:1); cloth(1.8,-.4,.55,.7,SHEET,lambda v:1); cloth(-1.5,.4,.5,.42,(.10,.15,.36),lambda v:1+.15*v); cloth(-.4,.4,.5,.42,(.10,.15,.36),lambda v:1+.15*v); cloth(1.2,.4,1.3,1.1,(.33,.33,.2),lambda v:1); 
    return p
def jeep():
    p=Pre(); O=OD; tyre=(.035,.034,.032)
    # tub, hood, wings
    p.box((0,.62,-.55),(1.42,.42,1.62),'paint',O); p.box((0,.55,.62),(.86,.26,1.5),'paint',O)
    P=lambda x0,x1,y0,y1,z0,z1,sl=0:p.add([(x0,y0,z1),(x1,y0,z1),(x1,y1-sl,z1),(x0,y1-sl,z1),(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0)],[(0,1,2,3),(5,4,7,6),(1,5,6,2),(4,0,3,7),(3,2,6,7),(4,5,1,0)],[[(0,0),(1,0),(1,.4),(0,.4)]]*6,'paint',O)
    P(-.43,.43,.55,1.02,.27,1.30,.05); 
    for s_ in(1,-1):
        P(min(s_*.43,s_*.74),max(s_*.43,s_*.74),.80,.835,.42,1.36,0); p.box((s_*.585,.70,1.35),(.31,.24,.03),'paint',O); p.box((s_*.60,.74,.40),(.30,.18,.04),'paint',O,(.5,0,0)); p.box((s_*.71,.86,-.55),(.03,.28,1.62),'paint',O); p.box((s_*.71,.76,.24),(.03,.42,.10),'paint',O,(.35,0,0))
    p.box((0,.80,-1.35),(1.42,.40,.03),'paint',O); p.box((0,.84,.30),(1.40,.34,.04),'paint',O)
    # grille with its slots, lamps
    p.box((0,.76,1.315),(.98,.50,.03),'paint',O)
    for k in range(9): p.box(((k-4)*.056,.78,1.335),(.026,.36,.012),'paint',(.012,.012,.012))
    for s_ in(1,-1): p.lathe((s_*.355,.80,1.325),[(.095,0),(.10,.02),(.095,.035),(.082,.03)],'paint',O,18,axis=2); p.lathe((s_*.355,.80,1.325),[(.085,.026),(.05,.036),(.0,.04)],'glass',W,18,axis=2)
    p.box((0,.50,1.47),(1.42,.13,.09),'paint',O); 
    for s_ in(1,-1): p.box((s_*.3,.47,1.40),(.07,.1,.3),'paint',O)
    # windscreen
    for s_ in(1,-1): p.box((s_*.66,1.28,.26),(.045,.60,.035),'paint',O,(-.12,0,0))
    p.box((0,1.565,.223),(1.36,.045,.035),'paint',O,(-.12,0,0)); p.box((0,1.03,.292),(1.36,.09,.035),'paint',O,(-.12,0,0)); p.box((0,1.3,.26),(.03,.52,.03),'paint',O,(-.12,0,0)); a=[(-.64,1.07,.288),(.64,1.07,.288),(.64,1.55,.23),(-.64,1.55,.23)]; p.quad(*a,'glass',W); p.quad(*a[::-1],'glass',W)
    # seats, wheel, levers
    for s_ in(1,-1): p.box((s_*.36,.90,-.30),(.48,.10,.46),'canvas',(.95,.95,.9)); p.box((s_*.36,1.14,-.56),(.46,.42,.08),'canvas',(.95,.95,.9),(-.16,0,0))
    p.box((0,.90,-1.05),(1.0,.10,.40),'canvas',(.95,.95,.9)); p.box((0,1.13,-1.29),(1.0,.36,.07),'canvas',(.95,.95,.9),(-.1,0,0))
    c=np.array([.36,1.12,.0]); n=np.array([0,.75,-.66]); a=np.array([1,0,0]); b=np.cross(n,a); pts=[c+(a*math.cos(q)+b*math.sin(q))*.205 for q in np.linspace(0,2*math.pi,25)]
    for q0,q1 in zip(pts[:-1],pts[1:]): p.cyl(q0,q1,.013,tex='paint',col=BLK,n=6,cap=False)
    p.cyl(c,c-n*.42,.018,tex='paint',col=BLK,n=7); 
    for q in(0,2.09,4.19): p.cyl(c,c+(a*math.cos(q)+b*math.sin(q))*.2,.008,tex='paint',col=BLK,n=5)
    def wheel(x,y,z,s_):
        r=.375; w=.085; prof=[(.215,-w*.75),(.27,-w),(.335,-w*1.0),(r-.005,-w*.72),(r,-w*.3),(r,w*.3),(r-.005,w*.72),(.335,w*1.0),(.27,w),(.215,w*.75)]; p.lathe((x,y,z),prof,'paint',tyre,30,axis=0)
        for k in range(30):
            q=k/30*6.283
            for s2 in(1,-1): v=np.array([0,math.cos(q),math.sin(q)]); p.box(np.array([x+s2*w*.45,y,z])+v*(r+.004),(w*.85,.022,.042),'paint',tyre,(q,0,0) if False else (-q+0,0,0))
        p.lathe((x,y,z),[(.0,-.05*s_*-1),(.05,.05*s_),(.055,.02*s_),(.13,.0),(.20,.03*s_),(.215,w*.75*s_),(.225,w*.8*s_)],'paint',O,24,axis=0); p.lathe((x,y,z),[(.225,-w*.8*s_),(.20,-.04*s_),(.0,-.03*s_)],'paint',O,16,axis=0)
        for k in range(5): q=k/5*6.283; p.cyl((x+.0*s_,y+math.cos(q)*.09,z+math.sin(q)*.09),(x+.03*s_,y+math.cos(q)*.09,z+math.sin(q)*.09),.011,tex='paint',col=(.1,.1,.08),n=6)
    for s_ in(1,-1): wheel(s_*.62,.375,.98,s_); wheel(s_*.62,.375,-1.05,s_)
    wheel(.18,.90,-1.46,1) if False else None
    p.X=(np.array([[0,0,1.],[0,1,0],[-1,0,0]]),np.array([.20,.93,-1.475])); wheel(0,0,0,-1); p.X=None
    p.box((-.42,.85,-1.44),(.28,.42,.15),'paint',O); p.box((-.42,1.08,-1.44),(.1,.05,.04),'paint',(.1,.1,.08))      # jerrican
    p.cyl((-.755,.95,-.8),(-.755,.95,.1),.02,tex='planks',n=7); p.box((-.76,.95,.17),(.03,.24,.2),'paint',(.12,.12,.11))
    p.box((0,.42,-.05),(.7,.12,2.5),'paint',(.05,.05,.04)); 
    for z in(.98,-1.05): p.cyl((-.6,.375,z),(.6,.375,z),.045,tex='paint',col=(.05,.05,.04),n=8)
    return p
def gate():   # the arch over the main road: two boarded pillars and an iron bow between them, its letters are cut by the game
    p=Pre(); G=(.25,.30,.17); 
    for sd in(1,-1):
        z=sd*5.2; p.box((0,.18,z),(1.25,.44,1.25),'block',W); p.box((0,2.62,z),(1.0,4.40,1.0),'paint',(.17,.21,.10),cut=.55)
        p.box((0,4.92,z),(1.24,.14,1.24),'planks',TRIM); p.box((0,5.05,z),(1.0,.14,1.0),'paint',(.17,.21,.10))
    a=np.linspace(-1,1,25); f=lambda t,o:np.array([0,5.15+o+1.15*(1-t*t),t*5.25])
    for o in(0.,.92):
        for u,v in zip(a[:-1],a[1:]): p.cyl(f(u,o),f(v,o),.045,tex='paint',col=(.06,.065,.05),n=6,cap=False)
    for t in a[::3]: p.cyl(f(t,0),f(t,.92),.028,tex='paint',col=(.06,.065,.05),n=5,cap=False)
    return p
def esign():   # the signboard on the highway: white, black-framed, on two posts
    p=Pre()
    for x in(-1.15,1.15): p.box((x,1.05,-.05),(.13,2.5,.13),'planks',(.8,.76,.66))
    p.box((0,1.85,0),(2.7,1.7,.05),'planks',(1.25,1.25,1.2))
    for y in(1.0,2.7): p.box((0,y,.01),(2.84,.10,.09),'paint',(.045,.045,.045))
    for x in(-1.37,1.37): p.box((x,1.85,.01),(.10,1.8,.09),'paint',(.045,.045,.045))
    return p
def hsign():   # headquarters' own board, with a curved head
    p=Pre()
    for x in(-1.05,1.05): p.box((x,.75,-.05),(.12,1.6,.12),'planks',TRIM)
    p.box((0,1.45,0),(2.4,1.3,.05),'paint',(.90,.89,.83)); p.box((0,2.18,0),(1.7,.16,.05),'paint',(.90,.89,.83)); p.box((0,2.35,0),(1.1,.18,.05),'paint',(.90,.89,.83)); p.box((0,.78,.02),(2.5,.07,.08),'planks',TRIM)
    return p
def barrier():   # the striped pole at the gate, standing open, and its counterweight
    p=Pre(); p.box((0,.5,0),(.22,1.0,.22),'paint',(.5,.5,.46)); a=np.array([0,1.02,0]); d=np.array([.17,.985,0])
    for i in range(12): p.cyl(a+d*(i*.42-.5),a+d*(i*.42-.08),.05,tex='paint',col=(.85,.84,.78) if i%2 else (.42,.05,.035),n=8,cap=i in(0,11))
    p.box(tuple(a-d*.62),(.26,.34,.26),'paint',(.12,.12,.11),(0,0,-.17)); return p
def plinth():   # where one of the two old tanks stood until the colonel had them hauled off
    p=Pre(); p.box((0,.22,0),(5.0,.50,2.5),'block',(1.1,1.08,1.0)); p.box((0,.50,0),(4.7,.10,2.2),'block',(1.2,1.18,1.1)); return p
def whitepost():
    p=Pre(); p.box((0,.38,0),(.13,.80,.13),'paint',(.86,.86,.80)); return p
WH=(1.46,1.48,1.50); TAR=(.42,.41,.40)
def lampshade():
    p=Pre(); p.cyl((0,0,0),(0,0,.32),.012,tex='paint',col=BLK,n=6); p.cyl((0,0,.32),(0,-.1,.36),.012,tex='paint',col=BLK,n=6); p.lathe((0,-.1,.36),[(.03,.03),(.04,.0),(.17,-.07),(.175,-.085),(.15,-.075),(.0,-.02)],'paint',(.2,.26,.16),14); return p
ALL=dict(hut=(hut,1.1),door=(door,.12),tent=(tent,.9),crate=(crate,.3),crateb=(lambda:crate((.62,.68,.42),(.62,.36,.36)),.3),barrel=(barrel,.3),bags=(sandbags,.25),pole=(pole,.4),fence=(fence,.3),table=(table,.5),lyster=(lyster,.4),fire=(fire,.3),board=(board,.4),flag=(flag,.4),pullup=(pullup,.4),line=(line,.3),jeep=(jeep,.55),lamp=(lampshade,.15),hutb=(lambda:hut(inside=False),1.1),hutd=(lambda:hut(inside=False,SD=TAR),1.1),mess=(lambda:hut(24.4,8.6,3.2,2.2,False,WH,True,False,3),1.1),hq=(lambda:hut(24.6,8.6,3.2,2.2,False,WH,True,True,1),1.1),ware=(lambda:hut(26.8,7.2,3.0,1.8,False,TAR,True),1.1),shed=(lambda:hut(9.2,5.4,2.7,1.5,False,WH),.9),mp=(lambda:hut(6.9,5.0,2.7,1.5,False,WH,False,True),.9),gate=(gate,.5),esign=(esign,.4),hsign=(hsign,.4),barrier=(barrier,.3),post=(whitepost,.2),plinth=(plinth,.4))
if __name__=='__main__':
    from pk import bake,pack,srgbpack
    buf=bytearray(); hdr={}
    def put(n,a):
        a=np.ascontiguousarray(a)
        while len(buf)%4: buf.append(0)
        hdr[n]=[str(a.dtype),list(a.shape),len(buf)]; buf.extend(a.tobytes())
    only=sys.argv[1:] 
    for nm,(fn_,dist) in ALL.items():
        if only and nm not in only: continue
        reset(); p=fn_(); o=mesh(nm,np.array(p.p),p.F,p.u); o.data.set_sharp_from_angle(angle=.7)
        gr=mesh('g',np.array([(-30,0,-30),(30,0,-30),(30,0,30),(-30,0,30)],float),[(3,2,1,0)]) if nm not in('door','lamp') else None
        ao=bake(o,dist,40 if nm=='hut' else 64); g=pack(o,ao,None); 
        q=g['p']; ins=np.zeros(len(q),bool)
        if nm=='hut': ins=(np.abs(q[:,0])<8.9)&(np.abs(q[:,2])<3.69)&(q[:,1]>.31)&(q[:,1]<3.27+1.95*(1-np.abs(q[:,2])/3.8)); g['ao']=np.where(ins,g['ao']*.66,g['ao'])
        if nm in('hutb','hutd','mess','hq','ware','shed','mp'): g['ao']=.42+.58*g['ao']
        if nm=='tent': ins=(np.maximum(np.abs(q[:,0]),np.abs(q[:,2]))<2.42)&(q[:,1]<1.3); g['ao']=np.where(ins,g['ao']*.7,g['ao'])
        me=o.data; nl=len(me.loops); lp=np.empty(nl,int); 
        ls=np.empty(len(me.polygons),int); lt=np.empty(len(me.polygons),int); me.polygons.foreach_get('loop_start',ls); me.polygons.foreach_get('loop_total',lt); lpf=np.repeat(np.arange(len(lt)),lt); col=np.array(p.c)[lpf][g['first']]; tx=np.array(p.t)
        tp=np.empty(len(me.loop_triangles),int); me.loop_triangles.foreach_get('polygon_index',tp); tt=tx[tp]; I=g['i'].reshape(-1,3); od=np.argsort(tt,kind='stable'); I=I[od]; tt=tt[od]; grp=[]; 
        for t in np.unique(tt): w=np.where(tt==t)[0]; grp.append([str(t),int(w[0]*3),int(len(w)*3)])
        # vertices are shared between textures only by accident; colour is stored at half scale so tints can go above one
        put(nm+'.p',g['p'].astype(np.float32)); put(nm+'.n',np.round(np.c_[g['n'],0*g['n'][:,0]]*127).astype(np.int8)); put(nm+'.u',g['u'].astype(np.float32)); put(nm+'.i',I.astype(np.uint32)); put(nm+'.c',np.c_[srgbpack(col/2),np.round(np.clip(g['ao'],0,1)*255).astype(np.uint8)]); hdr[nm+'.g']=grp; print(nm,len(g['p']),len(I),[q[0] for q in grp],flush=True)
    h=json.dumps(hdr,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open('camp.bin','wb').write(struct.pack('<I',len(h))+h+bytes(buf)); print(len(buf)/1e6)
