from common import *; from mh import *
import time,pickle
FACE_A={'head/head-rectangular':.35,'chin/chin-width-incr':.35,'chin/chin-prominent-incr':.3,'chin/chin-bones-incr':.4,'cheek/l-cheek-bones-incr':.4,'cheek/l-cheek-volume-decr':.3,'nose/nose-hump-incr':.25,'nose/nose-scale-depth-incr':.1,'eyebrows/eyebrows-trans-down':.35,'mouth/mouth-upperlip-volume-decr':.3,'mouth/mouth-lowerlip-volume-decr':.2,'mouth/mouth-scale-horiz-incr':.15,'head/head-fat-decr':.25,'neck/neck-scale-horiz-incr':.2}
reset(); V,T,F,FT,G=load(); W=man(V,FACE_A)
np.save('bodyA.npy',W)
tf=[(f,t) for f,t,q in zip(F,FT,G) if q=='helper-tights']
def cen(f): return W[f].mean(0)
# suit = tights without feet, cut at the collar and wrists
suit=[(f,t) for f,t in tf if cen(f)[1]>-0.735 and cen(f)[1]<0.665]
ids=np.unique([i for f,_ in suit for i in f]); mp={i:k for k,i in enumerate(ids)}; P=W[ids].copy(); FF=[[mp[i] for i in f] for f,_ in suit]; UV=[[T[i] for i in t] for _,t in suit]
o=mesh('suit',P,FF,UV); me=o.data
N=np.empty(len(me.vertices)*3); me.vertices.foreach_get('normal',N); N=tov(N.reshape(-1,3))
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]
arm=sm(.17,.24,x)*sm(.2,.3,y+x*.5)
leg=sm(.12,-.02,y)*(1-arm)
off=.011+.009*leg-.002*arm+.007*sm(-.35,-.7,y)-.004*sm(-.0,.1,y)*sm(.3,.15,y)     # room between cloth and man
belt=np.exp(-((y-.175)/.03)**2)*(1-arm); off=off*(1-.75*belt)
collar=sm(.60,.655,y); off=off*(1-.55*collar)
cuff=sm(.50,.53,x); off=off*(1-.35*cuff)
P2=P+N*off[:,None]
# straighten the fork so the legs part cleanly, low hanging
cr=np.exp(-((y-.055)/.05)**2)*np.exp(-(x/.06)**2); P2[:,1]-=.03*cr
o.data.vertices.foreach_set('co',tob(P2).ravel()); me.update()
vg=o.vertex_groups.new(name='pin')
pin=np.clip(np.maximum.reduce([belt**4*.75,sm(.635,.655,y),sm(.522,.532,x)*.95,sm(-.70,-.73,y)*.8]),0,1)
for i,w in enumerate(pin):
    if w>.02: vg.add([i],float(w),'REPLACE')
bpy.context.view_layer.objects.active=o; o.select_set(True)
s=o.modifiers.new('sub','SUBSURF'); s.levels=2; s.render_levels=2; bpy.ops.object.modifier_apply(modifier='sub')
print('verts',len(o.data.vertices))
# collider
bf=[f for f,q in zip(F,G) if q=='helper-tights']; bi=np.unique([i for f in bf for i in f]); bm_={i:k for k,i in enumerate(bi)}
b=mesh('col',W[bi],[[bm_[i] for i in f] for f in bf]); c=b.modifiers.new('c','COLLISION'); b.collision.thickness_outer=.004; b.collision.cloth_friction=12
m=o.modifiers.new('cloth','CLOTH'); q=m.settings; q.quality=6; q.mass=.35; q.tension_stiffness=28; q.compression_stiffness=26; q.shear_stiffness=14; q.bending_stiffness=1.6; q.bending_model='ANGULAR'
q.vertex_group_mass='pin'; q.pin_stiffness=1; q.shrink_min=-.062; q.air_damping=2; q.tension_damping=8; q.compression_damping=8
cs=m.collision_settings; cs.distance_min=.003; cs.use_self_collision=False; cs.collision_quality=2
sc=bpy.context.scene; sc.frame_start=1; sc.frame_end=70; m.point_cache.frame_end=70
t0=time.time()
for f in range(1,int(sys.argv[1]) if len(sys.argv)>1 else 61):
    sc.frame_set(f)
    if f%15==0: print(f,time.time()-t0,flush=True)
Pv,Fv=verts(o,True)
import scipy.sparse as sp
E=np.array([(f[i],f[(i+1)%len(f)]) for f in Fv for i in range(len(f))]); n=len(Pv); A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr(); A.data[:]=1; A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
for i in range(3): Pv=Pv+.5*(A@Pv-Pv); Pv=Pv-.52*(A@Pv-Pv)
uv=np.empty(len(o.data.loops)*2); o.data.uv_layers[0].data.foreach_get('uv',uv)
pickle.dump(dict(P=Pv,F=Fv,uv=uv.reshape(-1,2),pin=pin,n0=len(P)),open('suit.pkl','wb'))
o.modifiers.remove(m); o.data.vertices.foreach_set('co',tob(Pv).ravel()); o.data.update()
b.hide_render=True
cl=mat('cl',(.30,.31,.20),.9); o.data.materials.append(cl); sk=mat('skin',(.5,.3,.21),.5)
bo=[f for f,g in zip(F,G) if g=='body']; bd=mesh('b',W,bo); bd.data.materials.append(sk)
render('/home/claude/w/c1.png',(.5,.15,3.6),(0,.02,0),(800,1100),62,20)
render('/home/claude/w/c2.png',(-1.2,.6,1.3),(0,.25,0),(800,1100),50,20)
