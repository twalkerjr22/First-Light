from common import *; import pickle
reset(); C=dict(wood=(.10,.042,.018),steel=(.045,.047,.047),bright=(.2,.2,.2),bore=(.003,.003,.003),web=(.2,.18,.1)); M={k:mat(k,v,.45,0 if k in('wood','web') else .7) for k,v in C.items()}
for p in pickle.load(open('rifle.pkl','rb')):
    o=mesh('p',p['P'],p['F']); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); o.data.materials.append(M[p['mat']]); o.data.set_sharp_from_angle(angle=.7)
render('f1.png',(-1.5,.25,.25),(0,-.04,.21),(1500,500),45,24); render('f2.png',(-.1,.12,-.42),(0,-.02,.2),(900,500),32,24)
