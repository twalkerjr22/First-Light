import numpy as np, json, os
D='/home/claude/src3/makehuman/makehuman/data/'
def load():
    V=[];T=[];F=[];FT=[];G=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        s=l.split()
        if not s: continue
        if s[0]=='v': V.append([float(x) for x in s[1:4]])
        elif s[0]=='vt': T.append([float(x) for x in s[1:3]])
        elif s[0]=='g': g=s[1]
        elif s[0]=='f':
            a=[q.split('/') for q in s[1:]]; F.append([int(q[0])-1 for q in a]); FT.append([int(q[1])-1 for q in a]); G.append(g)
    return np.array(V),np.array(T),F,FT,G
def target(V,name,w=1.0):
    p=D+'targets/'+name+'.target'
    a=np.array([[float(x) for x in l.split()] for l in open(p) if l.strip() and l[0]!='#'])
    if len(a): V[a[:,0].astype(int)]+=a[:,1:4]*w
def man(V0,face={},height=0.0,muscle=0.35,ideal=0.5,weight=0.0):
    V=V0.copy()
    target(V,'macrodetails/caucasian-male-young')
    m='maxmuscle' if muscle>0 else 'minmuscle'; k=abs(muscle)
    target(V,'macrodetails/universal-male-young-averagemuscle-averageweight',1-k); target(V,f'macrodetails/universal-male-young-{m}-averageweight',k)
    if weight<0: target(V,'macrodetails/universal-male-young-averagemuscle-minweight',-weight);target(V,'macrodetails/universal-male-young-averagemuscle-averageweight',weight)
    if height: target(V,'macrodetails/height/male-young-averagemuscle-averageweight-'+('maxheight' if height>0 else 'minheight'),abs(height))
    target(V,'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions',ideal)
    for n,w in face.items():
        ns=[n] if not n.split('/')[1].startswith('l-') else [n,n.replace('/l-','/r-')]
        for q in ns: target(V,q,w)
    return V*0.1
