# The figure workbench: the game's own soldier (skeleton, carved head, painted sheets, named faces) standing on bare ground, with nothing of the camp loaded.
import re
R='/home/claude/first-light/src/js/'
rd=lambda f: open(R+f).read()
head=rd('08-head.js'); fig=rd('08-soldier-figure.js'); eyes=''
men=rd('09-men.js').split('\n')
a=next(i for i,l in enumerate(men) if l.startswith('// the same figure painted')); b=next(i for i,l in enumerate(men) if l.startswith('const OD = '))
part1='\n'.join(men[a:b])
keep=[l for l in men if l.startswith('function setAnim') or l.startswith('function makeSkin')]
mm=next(i for i,l in enumerate(men) if l.startswith('function makeMan')); e=next(i for i in range(mm,len(men)) if men[i]=='}')
makeman='\n'.join(men[mm:e+1])
upd=rd('19-update-render.js'); i0=upd.index('async function loadModel'); i1=upd.index('\n}\n',i0)+3
loadmodel=upd[i0:i1]
lab=open('fig.js').read()
open('fig.html','w').write('''<!doctype html><meta charset=utf-8><style>body{margin:0;background:#222}canvas{display:block}</style>
<script type=importmap>{"imports":{"three":"./three.module.js","three/addons/":"./jsm/"}}</script><script type=module>
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
const LOW=false, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const stats={}, men=[], mates=[], SKINS={}; let lseed=9731; const lrnd=()=>{lseed=(lseed*1664525+1013904223)>>>0;return lseed/4294967296;};
const scene=new THREE.Scene(); const FACE_BOLD_SET = +(new URLSearchParams(location.search).get('bold') ?? 1), HEAD_STYLE_SET = new URLSearchParams(location.search).get('head') || '';
'''+head+'\n'+fig+'\n'+part1+'\n'+'\n'.join(keep)+'\n'+makeman+'\n'+loadmodel+'\n'+lab+'\n</script>')
