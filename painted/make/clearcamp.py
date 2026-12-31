# The camp stands in the open: every tree inside it is taken out, with the roots, needles, logs and seedlings that belonged to it. python3 clearcamp.py game/   (after relayout2.py and camp_layout.py)
import json,struct,math,sys,collections
import numpy as np
from PIL import Image
G=sys.argv[1]; L=json.load(open(G+'/layout.json')); b=open(G+'/trees.bin','rb').read(); n=struct.unpack('<I',b[:4])[0]; K=json.loads(b[4:4+n])['kinds']
s=math.sin; wob=lambda a:2.6*s(a*.13)+1.6*s(a*.31+2)
def camp(x,z): return z>-40 and max(-99+wob(z)-x,x-109-wob(z+40),z-199-wob(x))<-2 and math.hypot(x-112,z-20)>17
out=[]; gone=collections.Counter(); at=[]
for t in L['trees']:
    k=K[t[0]]; nm=k['n']
    if camp(t[1],t[2]) and (not k.get('low') or nm in('roots','log','stump','sticks','seedling','cover','laurel','bush','bramble','fern')):
        gone[nm]+=1
        if not k.get('low'): at.append(t[1:3])
        continue
    out.append(t)
L['trees']=out; m0=len(L['mid']); L['mid']=[m for m in L['mid'] if not camp(m[1],m[2])]; print(gone,'far pictures',m0-len(L['mid']))
print('left in camp',collections.Counter(K[t[0]]['n'] for t in out if camp(t[1],t[2])))
json.dump(L,open(G+'/layout.json','w'),separators=(',',':')); json.dump(at,open('/tmp/camptrees.json','w'))
a=np.array(Image.open(G+'/t/mask.jpg')); a[...,2]=0; Image.fromarray(a).save(G+'/t/mask.jpg',quality=93,subsampling=0)   # and the needles that lay under them
