import {MF,THREE,BN,BIX,REST} from './load.mjs'; import {wood,bow,trig} from './sd.mjs'; const V=THREE.Vector3,Q=THREE.Quaternion;
const p=MF('headA.p'),j=MF('headA.j'),w=MF('headA.w'); export const HANDS={};
for(const s of ['Left','Right']){const r=n=>REST[BIX[s+n]],f=r('HandMiddle1').clone().sub(r('Hand')).normalize(),ac=r('HandIndex1').clone().sub(r('HandPinky1')),n=new V().crossVectors(f,ac).normalize(); if(s==='Right')n.negate(); if(n.y>0)n.negate(); const curl=new V().crossVectors(f,n).normalize(), C=curl.clone().multiplyScalar(s==='Left'?-1:1); HANDS[s]={f,n,curl,C};}
export const FN=['Index','Middle','Ring','Pinky']; export const SP={Index:-.10,Middle:.10,Ring:.24,Pinky:.40};
export const PH={}; // points of each phalanx, relative to its joint
for(const s of ['Left','Right']){ PH[s]={}; const n=HANDS[s].n; for(const f of [...FN,'Thumb']) for(let k=1;k<4;k++){ const b=BIX[`${s}Hand${f}${k}`],o=REST[b],all=[]; for(let i=0;i<p.length/3;i++){let W=0;for(let c=0;c<4;c++)if(j[i*4+c]===b)W+=w[i*4+c]/255; if(W>.55) all.push(new V(p[i*3],p[i*3+1],p[i*3+2]).sub(o));} const dir=(k<3?REST[b+1].clone().sub(o):o.clone().sub(REST[b-1])).normalize(); const pads=[],T=all.map(v=>v.dot(dir)),t0=Math.min(...T),t1=Math.max(...T); for(let q=0;q<4;q++){let bi=null,bv=-9;all.forEach((v,i)=>{const u=(T[i]-t0)/(t1-t0+1e-9); if(u>=q/4&&u<=(q+1)/4+.001){const d=v.dot(n);if(d>bv){bv=d;bi=v;}}}); if(bi)pads.push(bi);} PH[s][f+k]={all,pads,o,dir,d:k<3?REST[b+1].clone().sub(o):dir.clone().multiplyScalar(t1)}; }
 const b=BIX[s+'Hand'],o=REST[b],P=[]; for(let i=0;i<p.length/3;i++){let W=0;for(let c=0;c<4;c++)if(j[i*4+c]===b)W+=w[i*4+c]/255; const v=new V(p[i*3],p[i*3+1],p[i*3+2]).sub(o); if(W>.55&&v.dot(HANDS[s].f)>0) P.push(v);} PH[s].palm=P; PH[s].hand=o; const tk=P.filter(v=>v.dot(HANDS[s].n)>.004); PH[s].palmPads=tk; }
export const turn=(F,N)=>{const f=F.clone().normalize(),n=N.clone().addScaledVector(f,-N.dot(f)).normalize();return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f,n,new V().crossVectors(f,n)));};
export const inv=s=>turn(HANDS[s].f,HANDS[s].n).invert();
const t=new V(),qa=new Q();
export function chain(s,f,P,q,qs){ // joint positions and turns in the rifle's frame
 const O=[],R=[]; let o=PH[s][f+'1'].o.clone().sub(PH[s].hand).applyQuaternion(q).add(P),r=q.clone(); for(let k=1;k<4;k++){ r=r.clone().multiply(qs[k-1]); O.push(o); R.push(r); o=PH[s][f+k].d.clone().applyQuaternion(r).add(o);} O.push(o); return {O,R}; }
export const spq=(s,sp)=>new Q().setFromAxisAngle(HANDS[s].n,-(s==='Left'?-1:1)*sp);
export function qsOf(s,sp,a){const c=HANDS[s].curl; return [spq(s,sp).multiply(new Q().setFromAxisAngle(c,a[0])),new Q().setFromAxisAngle(c,a[1]),new Q().setFromAxisAngle(c,a[2])];}
export function minSd(s,f,k,O,R,key='pads',sd=wood){let m=9;for(const v of PH[s][f+k][key]){t.copy(v).applyQuaternion(R[k-1]).add(O[k-1]);m=Math.min(m,sd(t.x,t.y,t.z));}return m;}
const all=(x,y,z)=>Math.min(wood(x,y,z),bow(x,y,z));
export function close(s,f,P,q,sp,sd=all,cap=[1.45,1.75,1.0],ratio=[1,1.1,.6]){ const a=[-.15,.10,.06]; let lock=0,touch=[0,0,0]; const step=.05; const test=()=>{const {O,R}=chain(s,f,P,q,qsOf(s,sp,a)); const m=[1,2,3].map(k=>minSd(s,f,k,O,R,'pads',sd)); return m;};
 let m=test(); for(let it=0;it<140&&lock<3;it++){ let hit=-1; for(let k=lock;k<3;k++) if(m[k]<.0) hit=k; if(hit>=0){ lock=hit+1; touch[hit]=1; if(lock>=3)break; continue; } let mv=0; for(let k=lock;k<3;k++) if(a[k]<cap[k]){a[k]=Math.min(cap[k],a[k]+step*ratio[k]);mv=1;} if(!mv)break; m=test(); }
 return {a,touch,m}; }
export {THREE,V,Q,wood,bow,trig,all,BIX,REST};
