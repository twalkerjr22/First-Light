import json,numpy as np
from mh import D
sk=json.load(open(D+'rigs/default.mhskel')); WG=json.load(open(D+'rigs/default_weights.mhw'))['weights']
FN={1:'Thumb',2:'Index',3:'Middle',4:'Ring',5:'Pinky'}
def cls(b):
    s={'L':'Left','R':'Right'}.get(b[-1]) if b[-2:-1]=='.' else ''
    n=b.split('.')[0]
    if n in('root','pelvis'): return 'Hips'
    if n in('spine05','spine04'): return 'Spine'
    if n in('spine03','spine02'): return 'Spine1'
    if n in('spine01','breast'): return 'Spine2'
    if n in('clavicle','shoulder01'): return s+'Shoulder'
    if n.startswith('upperarm'): return s+'Arm'
    if n=='lowerarm01': return s+'ForeArm'
    if n=='lowerarm02': return s+'Twist'
    if n.startswith('metacarpal') or n=='wrist': return s+'Hand'
    if n.startswith('finger'): return s+'Hand'+FN[int(n[6])]+n[-1]
    if n.startswith('upperleg'): return s+'UpLeg'
    if n.startswith('lowerleg'): return s+'Leg'
    if n=='foot': return s+'Foot'
    if n.startswith('toe'): return s+'Toe'
    if n.startswith('neck'): return 'Neck'
    if n=='eye': return s+'Eye'
    q=b
    while q:
        if q=='jaw': return 'Jaw'
        q=sk['bones'][q]['parent']
    return 'Head'
PAR={'Hips':None,'Spine':'Hips','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck','Jaw':'Head','LeftEye':'Head','RightEye':'Head'}
for s in('Left','Right'):
    PAR.update({s+'Shoulder':'Spine2',s+'Arm':s+'Shoulder',s+'ForeArm':s+'Arm',s+'Twist':s+'ForeArm',s+'Hand':s+'Twist',s+'UpLeg':'Hips',s+'Leg':s+'UpLeg',s+'Foot':s+'Leg',s+'Toe':s+'Foot'})
    for f in FN.values():
        for k in(1,2,3): PAR[f'{s}Hand{f}{k}']=f'{s}Hand{f}{k-1}' if k>1 else s+'Hand'
BONES=list(PAR); BI={b:i for i,b in enumerate(BONES)}
SRC={'Hips':'root','Spine':'spine05','Spine1':'spine03','Spine2':'spine01','Neck':'neck01','Head':'head','Jaw':'jaw','LeftEye':'eye.L','RightEye':'eye.R'}
for s,e in(('Left','L'),('Right','R')):
    SRC.update({s+'Shoulder':'clavicle.'+e,s+'Arm':'upperarm01.'+e,s+'ForeArm':'lowerarm01.'+e,s+'Twist':'lowerarm02.'+e,s+'Hand':'wrist.'+e,s+'UpLeg':'upperleg01.'+e,s+'Leg':'lowerleg01.'+e,s+'Foot':'foot.'+e,s+'Toe':'toe2-1.'+e})
    for i,f in FN.items():
        for k in(1,2,3): SRC[f'{s}Hand{f}{k}']=f'finger{i}-{k}.{e}'
def joints(W):
    J=lambda n:W[sk['joints'][n]].mean(0)
    H=np.array([J(SRC[b]+'____head') for b in BONES]); T=np.array([J(SRC[b]+'____tail') for b in BONES]); 
    return H,T
def weights(n):
    M=np.zeros((n,len(BONES)))
    for b,a in WG.items():
        a=np.array(a); 
        if len(a): M[a[:,0].astype(int),BI[cls(b)]]+=a[:,1]
    s=M.sum(1,keepdims=True); s[s==0]=1; return M/s
def top4(M):
    i=np.argsort(-M,1)[:,:4]; w=np.take_along_axis(M,i,1); return i,w/w.sum(1,keepdims=True)
