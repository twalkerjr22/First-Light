# Currahee is real ground now (mount() in main.js), so the painted one is taken off the horizon: what is left there is the low line of far hills. python3 currahee.py DIR   (after farwoods.py)
import cv2,numpy as np,sys
D=sys.argv[1]; A=[cv2.imread(f'{D}/far_p{i}.webp',-1) for i in(0,1)]; a=np.concatenate(A,1); H,W=a.shape[:2]; px=W/360; b=(np.arange(W)-W/2)/px; e=18.5-np.arange(H)/px
top=2.6+.5*np.sin(b*.31)+.3*np.sin(b*.83+1); k=np.clip((np.abs(b)-30)/6,0,1); top=top+k*40; cut=np.clip((top[None]-e[:,None])*px,0,1); a[...,3]=(a[...,3]*cut).astype(np.uint8)
for i in(0,1): cv2.imwrite(f'{D}/far_p{i}.webp',a[:,i*W//2:(i+1)*W//2],[cv2.IMWRITE_WEBP_QUALITY,90])
