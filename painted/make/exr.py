import OpenEXR,numpy as np
def load(p):
    f=OpenEXR.File(p); o={}
    for q in f.parts:
        for k,v in q.channels.items(): o[(q.name() if callable(getattr(q,'name',None)) else '')+'|'+k]=v.pixels
    return o
