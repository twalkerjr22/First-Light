// ---- ChatGPT's soldier: body, uniform, web gear, boots and helmet ----
// Drafted by ChatGPT from our prompts (docs/chatgpt). Since 27 Dec it is changed by hand as well, so a new draft is never brought in whole: its new pieces are fitted in here (docs/chatgpt/README.md).
// (28 Dec, late: the working suit and both PT outfits are ChatGPT's second drawing of them, from first-light-smooth-pt.zip. The jump suit, the officer, the web gear, the helmet, the hands and the patch are as they were.)
// (Troy, 24 Dec 2026: "doing the characters via ChatGPT is a winner"; "I like our heads"; "Everything [else] I like ChatGPT's, including the helmet".)
// It is drawn in millimetres, standing with the arms at the sides, as rigid pieces in groups named for our skeleton's bones. The head is ours and is hung on afterwards.
// (his helpers for rounding a shape, brought in with him and renamed so that they cannot meet a name of ours)
function gpt_spline(points,steps,loop=false){
  const out=[], n=points.length;
  if(n<3 || steps===1) return points;
  for(let i=0;i<(loop?n:n-1);i++){
    const a=points[i?i-1:loop?n-1:0], b=points[i], c=points[(i+1)%n],
      d=points[i+2]||points[loop?(i+2)%n:n-1];
    for(let k=0;k<steps;k++){
      const t=k/steps, h=t*t*(3-2*t);
      out.push(b.map((x,j)=>x+(c[j]-x)*h+.5*t*(1-t)*((1-t)*(c[j]-a[j])-t*(d[j]-x))));
    }
  }
  if(!loop) out.push(points[n-1]);
  return out;
}
// Limit the width of a gpt_fillet so that flat cloth flaps and seams keep their cut.
function gpt_fillet(p,r,loop=true){
  const result=[], n=p.length;
  if(n<3) return p;
  for(let i=0;i<n;i++){
    const a=p[(i+n-1)%n], b=p[i], c=p[(i+1)%n];
    if(!loop&&(i===0||i===n-1)){result.push(b);continue}
    const toward=v=>Math.min(.43,r/Math.max(.001,Math.hypot(...v.map((x,k)=>x-b[k]))));
    const l=toward(a), h=toward(c);
    for(let k=0;k<=1;k++){
      const t=k;
      result.push(b.map((x,j)=>x+(1-t)**2*l*(a[j]-x)+t*t*h*(c[j]-x)));
    }
  }
  return result;
}
const gpt_transpose=rows=>rows[0].map((_,i)=>rows.map(row=>row[i]));
function gpt_refine(rows,around,along){
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of rows[0])for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}
  const gpt_BIG=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])>200?2:1;
  const curve=(pts,n,closed)=>n<0?gpt_fillet(pts,-n,closed):gpt_spline(pts,n>1?gpt_BIG:n,closed);
  const sections=rows.map(row=>curve(row,around,true));
  return gpt_transpose(gpt_transpose(sections).map(track=>curve(track,along,false)));
}
// Each shell has a welded grid with separate vertices at its end caps.
// This keeps the surface normal continuous without rounding across a hem.
function gpt_skinGrid(rows){
  const n=rows[0].length, end=(rows.length-1)*n, pts=rows.flat(), indices=[];
  for(let i=0;i<end;i++){
    const j=i%n===n-1?i+1-n:i+1;
    indices.push(i,j,j+n,i,j+n,i+n);
  }
  for(const start of [0,end]){
    const offset=pts.length, ring=pts.slice(start,start+n), next=pts.slice(start?start-n:n,(start?start-n:n)+n), mid=r=>r[0].map((_,k)=>r.reduce((s,p)=>s+p[k],0)/n),
      c=mid(ring), o=mid(next), len=Math.hypot(...c.map((v,k)=>o[k]-v))||1, deep=Math.min(2,len*.3);
    pts.push(...ring.map(p=>p.map((v,k)=>v+(c[k]-v)*.03+(o[k]-c[k])/len*deep)));
    for(let i=1;i<n-1;i++) indices.push(offset,offset+i+(start?0:1),offset+i+(start?1:0));
  }
  return {pts,indices};
}

// ---- One skin where a sleeve leaves the body ----
// (28 Dec, late; Troy, of the working suit and the PT kit: "Instead of the arms looking like separate part of the body can it just be one part of the body so no line of
// separation just smooth from chest shoulder arm with no line".) The body, the cap of each shoulder and each sleeve are separate closed shapes pushed into one another. Each
// was lit by its own facing, so where two crossed the light jumped, and that jump is the line. Here every point of one shape that lies near another shape is given a facing
// between its own and the other's: half and half exactly where the two cross, and its own again 10 cm away. A point buried more than 3 cm inside the other shape keeps its own
// facing and its own place (first it took the other's: the side of the chest under the arm then faced INTO the chest, and showed as a dark patch as soon as a man raised his arm).
// Two surfaces that FACE each other are left alone (`face`): the inside of the arm and the side of the chest under it do not cross, they lie against one another, and melting them
// left a lump in the armpit when the arm went up. The light then
// runs across the crossing without a step. Each point is also moved outward near the crossing (`lift`: a quarter of that reach at the crossing itself, none 10 cm away), which is what two shapes melted into one would do there: it fills the groove between them.
// Nothing here changes which bones a point goes with, so nothing about how a man bends is touched. bodies: [[mesh, ...], ...]; pieces of one body are never melded together.
function gpt_meld(bodies,R=.1,lift=.024,RIN=.03){
  const D=bodies.map(ms=>ms.map(m=>{
    const g=m.geometry,P=g.attributes.position,N=g.attributes.normal,o=m.parent.position,n=P.count,p=new Float64Array(n*3),nr=new Float64Array(n*3);
    for(let i=0;i<n;i++){p[i*3]=P.getX(i)+o.x;p[i*3+1]=P.getY(i)+o.y;p[i*3+2]=P.getZ(i)+o.z;nr[i*3]=N.getX(i);nr[i*3+1]=N.getY(i);nr[i*3+2]=N.getZ(i);}
    const ix=g.index?g.index.array:Uint32Array.from({length:n},(_,i)=>i),c=[0,0,0];for(let i=0;i<n*3;i++)c[i%3]+=p[i]/n;
    let vol=0;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],tb=new Float64Array(ix.length*2);
    for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,d=ix[t+2]*3,ax=p[a]-c[0],ay=p[a+1]-c[1],az=p[a+2]-c[2],bx=p[b]-c[0],by=p[b+1]-c[1],bz=p[b+2]-c[2],dx=p[d]-c[0],dy=p[d+1]-c[1],dz=p[d+2]-c[2];
      vol+=ax*(by*dz-bz*dy)+ay*(bz*dx-bx*dz)+az*(bx*dy-by*dx);
      for(let k=0;k<3;k++){const l=Math.min(p[a+k],p[b+k],p[d+k]),h=Math.max(p[a+k],p[b+k],p[d+k]);tb[t*2+k]=l;tb[t*2+3+k]=h;lo[k]=Math.min(lo[k],l);hi[k]=Math.max(hi[k],h);}}
    const sg=vol<0?-1:1;if(sg<0)for(let i=0;i<n*3;i++)nr[i]=-nr[i];   // (a piece may be drawn inside out; the body builder turns it later. Here every facing is taken as outward)
    return {m,P,N,p,nr,ix,tb,lo,hi,sg,n,out:Float64Array.from(nr),mv:new Float64Array(n*3)};
  }));
  const q=[0,0,0],w3=[0,0,0];
  // the nearest point of triangle (a,b,c) to p, and how much of each corner it is
  function near(p,x,y,z,a,b,c){
    const abx=p[b]-p[a],aby=p[b+1]-p[a+1],abz=p[b+2]-p[a+2],acx=p[c]-p[a],acy=p[c+1]-p[a+1],acz=p[c+2]-p[a+2],apx=x-p[a],apy=y-p[a+1],apz=z-p[a+2];
    const d1=abx*apx+aby*apy+abz*apz,d2=acx*apx+acy*apy+acz*apz;let u,v,w;
    if(d1<=0&&d2<=0){u=1;v=0;w=0;}else{
      const bpx=x-p[b],bpy=y-p[b+1],bpz=z-p[b+2],d3=abx*bpx+aby*bpy+abz*bpz,d4=acx*bpx+acy*bpy+acz*bpz;
      if(d3>=0&&d4<=d3){u=0;v=1;w=0;}else{
        const vc=d1*d4-d3*d2;
        if(vc<=0&&d1>=0&&d3<=0){v=d1/(d1-d3);u=1-v;w=0;}else{
          const cpx=x-p[c],cpy=y-p[c+1],cpz=z-p[c+2],d5=abx*cpx+aby*cpy+abz*cpz,d6=acx*cpx+acy*cpy+acz*cpz;
          if(d6>=0&&d5<=d6){u=0;v=0;w=1;}else{
            const vb=d5*d2-d1*d6;
            if(vb<=0&&d2>=0&&d6<=0){w=d2/(d2-d6);u=1-w;v=0;}else{
              const va=d3*d6-d5*d4;
              if(va<=0&&d4-d3>=0&&d5-d6>=0){w=(d4-d3)/((d4-d3)+(d5-d6));v=1-w;u=0;}else{const dn=1/(va+vb+vc);v=vb*dn;w=vc*dn;u=1-v-w;}}}}}}
    w3[0]=u;w3[1]=v;w3[2]=w;for(let k=0;k<3;k++)q[k]=u*p[a+k]+v*p[b+k]+w*p[c+k];
    return (x-q[0])**2+(y-q[1])**2+(z-q[2])**2;
  }
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  for(let A=0;A<D.length;A++)for(const a of D[A])for(let i=0;i<a.n;i++){
    const x=a.p[i*3],y=a.p[i*3+1],z=a.p[i*3+2];let best=R*R,bn=null,bs=1;
    for(let B=0;B<D.length;B++)if(B!==A)for(const b of D[B]){
      if(x<b.lo[0]-R||x>b.hi[0]+R||y<b.lo[1]-R||y>b.hi[1]+R||z<b.lo[2]-R||z>b.hi[2]+R)continue;
      const r=Math.sqrt(best);
      for(let t=0;t<b.ix.length;t+=3){
        if(x<b.tb[t*2]-r||x>b.tb[t*2+3]+r||y<b.tb[t*2+1]-r||y>b.tb[t*2+4]+r||z<b.tb[t*2+2]-r||z>b.tb[t*2+5]+r)continue;
        const ia=b.ix[t]*3,ib=b.ix[t+1]*3,ic=b.ix[t+2]*3,d=near(b.p,x,y,z,ia,ib,ic);
        if(d<best){best=d;const nx=w3[0]*b.nr[ia]+w3[1]*b.nr[ib]+w3[2]*b.nr[ic],ny=w3[0]*b.nr[ia+1]+w3[1]*b.nr[ib+1]+w3[2]*b.nr[ic+1],nz=w3[0]*b.nr[ia+2]+w3[1]*b.nr[ib+2]+w3[2]*b.nr[ic+2],l=Math.hypot(nx,ny,nz)||1;
          bn=[nx/l,ny/l,nz/l];bs=(x-q[0])*bn[0]+(y-q[1])*bn[1]+(z-q[2])*bn[2]<0?-1:1;}
      }
    }
    if(!bn)continue;
    const o=i*3,d=Math.sqrt(best)*bs,face=ease((a.nr[o]*bn[0]+a.nr[o+1]*bn[1]+a.nr[o+2]*bn[2]+.6)/.6),deep=(d<0?1-ease(-d/RIN):1)*face,w=d<0?.5*deep:.5*face*(1-ease(d/R));   // a half where the two cross, none far outside the other shape, and none again 3 cm inside it
    let nx=a.nr[o]*(1-w)+bn[0]*w,ny=a.nr[o+1]*(1-w)+bn[1]*w,nz=a.nr[o+2]*(1-w)+bn[2]*w;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    a.out[o]=nx;a.out[o+1]=ny;a.out[o+2]=nz;
    const h=lift*deep*(1-Math.min(1,Math.abs(d)/R))**2;a.mv[o]=nx*h;a.mv[o+1]=ny*h;a.mv[o+2]=nz*h;
  }
  for(const body of D)for(const a of body){for(let i=0;i<a.n;i++){const o=i*3;a.N.setXYZ(i,a.sg*a.out[o],a.sg*a.out[o+1],a.sg*a.out[o+2]);a.P.setXYZ(i,a.P.getX(i)+a.mv[o],a.P.getY(i)+a.mv[o+1],a.P.getZ(i)+a.mv[o+2]);}a.N.needsUpdate=a.P.needsUpdate=true;}
}
function gptSoldier(){
  const root=new THREE.Group(), materials=new Map();
  root.name='Paratrooper';
  const cotton=0x8c7b5a, fold=0x77684b, seam=0x5f533b, web=0x9b9a70, edge=0x6e6d4b,
    canvas=0xa7a67c, brass=0x625536, hardware=0x2b2a24, dark=0x2b2a24, leather=0x733d26,
    hide=0x562e20, sole=0x322620, skin=0xce8b62, hair=0x452e22, olive=0x545936;
  // Draft in millimetres about a common datum. Bake each vertex into joint-local metres.
  function joint(name,x,y,z=0){
    const g=new THREE.Group();
    g.name=name; g.position.set(x/1000,y/1000,z/1000); root.add(g);
    return g;
  }
  // Untagged pieces are shared by all three outfits. The coat is shared by two.
  // (27 Dec: a fourth outfit, 'gym', what the regiment ran the mountain in: white undershirt, the blue trunks Col. Sink gave them, white socks and ankle-high Army shoes, bare
  // legs and bare heads. From Guarnere's own account ("our little blue shorts and white socks and boots") and Mark Bando's page of surviving Toccoa trunks: docs/uniforms-1942.md.)
  const coat=['field','officer'], tee=['pt','gym'], K_TOP=['field','officer','work'], K_LEGS=['field','officer','pt','work'],   // (28 Dec: 'work', the one-piece working suit the regiment trained in at Toccoa, shares the collar, helmet and boots)
     white=0xe3e4e1, blue=0x3a63b4, blueDark=0x2c4d92;
  let kit=null, flex=null, meld=null;   // flex: a piece that bends across a joint and is not carried stiffly by one bone ('seat', 'thigh', 'knee', 'elbow', 'back', 'leg': see 08-soldier-figure.js)
  function add(g,c,geo,x=0,y=0,z=0,rot=null){
    if(!materials.has(c)) materials.set(c,new THREE.MeshStandardMaterial({
      color:c,roughness:.69,side:THREE.DoubleSide,shadowSide:THREE.FrontSide
    }));
    if(rot) geo.applyQuaternion(rot);
    geo.scale(.001,.001,.001);
    geo.translate(x/1000-g.position.x,y/1000-g.position.y,z/1000-g.position.z);
    if(c===skin) materials.get(c).userData.skin=true;
    const m=new THREE.Mesh(geo,materials.get(c));
    if(flex) m.userData.flex=flex;
    if(meld) m.userData.meld=meld;   // (a part of the body's one skin of cloth: see gpt_meld)
    if(Array.isArray(kit)) m.userData.kits=kit;
    else if(kit) {
      m.userData.kit=kit;
      m.visible=kit==='field';
    }
    m.castShadow=m.receiveShadow=true;
    g.add(m); return m;
  }
  const v=p=>new THREE.Vector3(...p);
  function rod(g,c,a,b,r,rect=false){
    const d=v(b).sub(v(a)), mid=v(a).lerp(v(b),.5);
    const shape=rect?new THREE.BoxGeometry(...[r[0],d.length(),r[1]]):new THREE.CylinderGeometry(r,r,d.length(),8);
    return add(g,c,shape,...mid.toArray(),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
  }
  function box(g,c,x,y,z,w,h,d,ay=0,ax=0,az=0){
    const radius=Math.min(w,h,d)*.19;
    const shape=new THREE.BoxGeometry(w,h,d,...(Math.max(w,h,d)>45?[2,2,2]:[1,1,1]));
    const position=shape.attributes.position, normal=shape.attributes.normal;
    const half=[w,h,d].map(b=>b/2-radius);
    for(let i=0;i<position.count;i++){
      const p=new THREE.Vector3().fromBufferAttribute(position,i);
      const q=new THREE.Vector3(...p.toArray().map((t,k)=>THREE.MathUtils.clamp(t,-half[k],half[k])));
      const n=p.sub(q).normalize();
      normal.setXYZ(i,n.x,n.y,n.z);
      q.addScaledVector(n,radius);
      position.setXYZ(i,q.x,q.y,q.z);
    }
    return add(g,c,shape,x,y,z,new THREE.Quaternion().setFromEuler(new THREE.Euler(ax,ay,az,'YXZ')));
  }
  function loft(g,c,rings,around=-3,along=-3){
    const {pts,indices}=gpt_skinGrid(gpt_refine(rings,around,along));
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return add(g,c,geo);
  }
  const circle=(n,shift=0)=>Array.from({length:n},(_,i)=>{
    const a=(i+shift)*2*Math.PI/n;return [Math.sin(a),Math.cos(a)];
  });
  const oval=circle(12), bevel=[[.62,1],[1,.53],[1,-.55],[.64,-1],[-.64,-1],[-1,-.55],[-1,.53],[-.62,1]];
  // rows: height, half width, half depth, centre X, centre Z
  const form=(g,c,rows,profile=oval)=>loft(g,c,rows.map(([y,w,d,x=0,z=0])=>profile.map(([u,t])=>[x+w*u,y,z+d*t])),5,-16);
  function panel(g,c,pts,offset=[0,0,4]){
    return loft(g,c,[pts,pts.map(p=>p.map((q,i)=>q+offset[i]))],g===head?1:-1.4,1);
  }
  const hips=joint('Hips',0,940), spine=joint('Spine',0,1050), mid=joint('Spine1',0,1170),
    chest=joint('Spine2',0,1320), neck=joint('Neck',0,1485), head=joint('Head',0,1560,-7);
  const torso=[[0,1],[.66,.94],[.91,.68],[1,.1],[.93,-.64],[.64,-.96],[0,-1],[-.64,-.96],[-.93,-.64],[-1,.1],[-.91,.68],[-.66,.94]];
  kit=coat;   // (29 Dec: the jump trousers had a block here for the hips, two leg tubes pushed up into it, and a wedge between the legs. They are a pair of trousers now, drawn with the working suit's: see 'the jump trousers as a pair' below)
  // His seat (28 Dec; Troy, of a man lying with his legs toward us and of a man carried bent double: "looks boxy... more naturally like a part of the body instead of the bottom of a box"). His hips ended in a flat
  // lid, and so did the skirt of his coat over them: hidden while he stands, the whole of what you saw of him from below or behind once his thighs came forward. Under the lid there is now a round seat,
  // which is what shows when he bends; and the coat's hem turns in under itself to his hips (below).
  loft(hips,cotton,[-138,-124,-106,-88,-70,-52,-34,-17,0,17,34,52,70,88,106,124,138].map(x=>{const e=Math.sqrt(Math.max(0,1-(x/143)**2)),D=(20+26*Math.exp(-(((Math.abs(x)-72)/38)**2)))*e,zf=84*e+2,zb=-88*e-8,low=[0,1,2,3,4,5,6,7,8].map(k=>{const q=k/8;return [x,872-16*Math.sin(Math.PI*q)**.6-D*Math.sin(Math.PI*q**1.6)**1.3,zf+(zb-zf)*q];});return [...low,[x,880,zb*.6],[x,884,0],[x,880,zf*.6]];}),1,1);   // (drawn in slices from one hip to the other, so that it is one smooth seat: nothing of it at the front, fullest at the back)
  // The fork of the trousers (28 Dec; Troy, with the place ringed on the jump suit and on the working suit: "why is this poking out so much?"). The hips had ended in a flat
  // lid between the legs, and what showed in front was that lid's edge: a lump set back between the thighs, with a hard outline. Above the place where the legs part, the
  // front of a pair of trousers is one cloth, level with the front of the thighs; below it there are two legs. So: one piece, level with the thighs at the top, drawing back
  // and narrowing as it goes down until it is out of sight between them.
  const forkP=[[0,1],[.2,.985],[.54,.96],[.87,.76],[1,.22],[.96,-.53],[.75,-.89],[.25,-1],[0,-1],[-.25,-1],[-.75,-.89],[-.96,-.53],[-1,.22],[-.87,.76],[-.54,.96],[-.2,.985]];
  // (Second pass the same evening; Troy: "Why is the private part area pointy? In both uniforms? RESEARCH how did the pants look? MAKE IT LOOK LIKE THAT". The first fork ran
  // down to a point between the legs. On the real garments (a maker's copy of the 1938 working suit on a figure; the trainees in the Toccoa photographs) the front is flat
  // from the belt down, and the legs simply part: no wedge, no point. So the fork is level with the thighs to where they part, stops there in a short round under-edge, and
  // the top of each thigh is drawn with a flat front and a flat inner side (thighTop below), so that the two legs close on each other and leave only a seam between them.)
  const FORK=[[772,30,18,8],[790,62,40,28],[800,100,56,56],[812,130,66,72],[830,165,92,80]];   // height, half width, depth behind, depth in front
  const fork=(top,k=1,drop=0)=>[...FORK.map(([y,w,d,f])=>[y-drop,w,d,f*k]),...top].map(([y,w,d,front=d])=>forkP.map(([u,f])=>[w*u,y,(f>0?front:d)*f]));
  flex=null;
  kit=coat;
  form(spine,cotton,[[910,176,108],[885,197,128],[914,201,130],[1020,174,108],[1097,163,104]],torso);   // (the hem turns in and up to his hips: it had been the flat underside of a box)
  form(mid,cotton,[[1070,160,103],[1130,179,120],[1156,173,112],[1250,197,126],[1324,212,134]],torso);
  form(chest,cotton,[[1300,210,133],[1386,219,124],[1435,211,99],[1460,163,86],[1486,72,70]],torso);
  // M1938 working suit. Cut the shirt and the waist to matching sections.
  kit='work';
  const shirtProfile=[[0,1],[.42,.976],[.73,.9],[.92,.65],[1,0],[.92,-.65],[.73,-.9],[.42,-.976],
    [0,-1],[-.42,-.976],[-.73,-.9],[-.92,-.65],[-1,0],[-.92,.65],[-.73,.9],[-.42,.976]];
  const shirtRing=([y,w,d])=>shirtProfile.map(([u,f])=>[w*u,y,d*f]);
  const shirt=[[1032,155,97],[1062,158,99],[1085,164,102],[1125,165,102],[1200,171,104],
    [1270,182,109],[1320,189,112],[1370,194,112],[1404,198,108],[1435,199,98],[1454,183,91],[1464,151,84],[1486,72,70]];
  // Match the lighting on coincident rings, keeping separate joint meshes.
  function joinCloth(a,i,b,j,n){
    const A=a.geometry.attributes.normal, B=b.geometry.attributes.normal;
    for(let k=0;k<n;k++){
      const p=new THREE.Vector3().fromBufferAttribute(A,i*n+k);
      const q=new THREE.Vector3().fromBufferAttribute(B,j*n+k);
      p.add(q).normalize();
      A.setXYZ(i*n+k,p.x,p.y,p.z); B.setXYZ(j*n+k,p.x,p.y,p.z);
    }
  }
  // (28 Dec, Claude: ChatGPT's rows are up to 8 cm apart, which is right for a man standing. Our men bend: between two rows the cloth is a straight strip, so a bent back, hip or
  // elbow came out in a few flat facets, and a pocket, which has rows of its own, sank into the seat in a deep squat and showed as torn strips. A piece that bends is cut again
  // wherever its rows are more than 28 mm apart. The new rows lie exactly on the old surface, so the man standing is ChatGPT's drawing to the millimetre. Each piece keeps its
  // rows, so that two pieces are joined at a height and not at a row number.)
  const fine=(rings,gap=28)=>{const out=[rings[0]];for(let i=1;i<rings.length;i++){const a=rings[i-1],b=rings[i],n=Math.ceil(Math.abs(b[0][1]-a[0][1])/gap);for(let k=1;k<n;k++)out.push(a.map((p,j)=>p.map((q,c)=>q+(b[j][c]-q)*k/n)));out.push(b);}return out;};
  const twice=r=>r.flatMap((p,i)=>[p,p.map((q,c)=>(q+r[(i+1)%r.length][c])/2)]);   // (a ring with a point added half way along each side: the same outline, cut twice as finely, for the pieces that meet at the shoulder)
  const cloth=(g,rings,x2=false)=>{const R=fine(x2?rings.map(twice):rings),m=loft(g,cotton,R,1,1);m.rings=R;return m;};
  const rowAt=(m,y)=>{const i=m.rings.findIndex(r=>Math.abs(r[0][1]-y)<.01);if(i<0)throw new Error('no row at '+y);return i;};
  const joinY=(a,b,y)=>{if(a.rings[0].length!==b.rings[0].length)throw new Error('rings differ');joinCloth(a,rowAt(a,y),b,rowAt(b,y),a.rings[0].length);};
  const shirtBody=(g,rows)=>cloth(g,rows.map(shirtRing),true);
  flex=null;   // (the shirt bends with his back as every coat does, by height: the rule for a piece with no mark on the bones of the back. Marked 'back', its lower half went by a different rule from its upper half and the two would part at their join when he hunched)
  meld='T';
  const lowerShirt=shirtBody(mid,[...shirt.slice(0,7),[1343,184,108],[1366,149,84]]);
  flex=null;
  const upperShirt=shirtBody(chest,[[1260,156,90],[1290,180,107],...shirt.slice(6)]);
  joinY(lowerShirt,upperShirt,1320,16);
  meld=null;
  // The front facing follows the cloth, including the slope to the throat.
  const facing=(g,rows)=>loft(g,cotton,fine(rows.map(([y,z])=>[[-11,y,z-4],[11,y,z-4],[11,y,z+3],[-11,y,z+3]])),-1,1);
  const tack=(g,y,z)=>rod(g,hardware,[0,y,z+2],[0,y,z+6],6.2);
  kit='work';
  flex=null;
  facing(mid,shirt.slice(0,7).map(([y,w,d])=>[y,d]));
  tack(mid,1121,102); tack(mid,1205,104); tack(mid,1289,110);
  flex=null;
  facing(chest,[[1320,112],[1370,112],[1404,108],[1435,98],[1460,86],[1470,80]]);
  tack(chest,1373,112); tack(chest,1454,89);
  kit=null;
  form(neck,skin,[[1438,75,65],[1500,57,57,0,-6],[1580,61,62,0,-12]]);
  kit=K_TOP;
  // Low, open cotton neckband. Each section crosses the fabric from inside to outside.
  const band=[];
  for(let k=0;k<=16;k++){
    const a=.28+(2*Math.PI-.56)*k/16, u=Math.sin(a), f=Math.cos(a);
    if(k===0 || k===16){
      const side=k===0?1:-1;
      band.push([[5,1482,64],[5,1482,73],[15,1505,71],[15,1505,65]].map(
        ([x,y,z])=>[x*side,y,z]));
      continue;
    }
    band.push([[63,1480,69],[68,1480,74],[73,1510,78],[68,1510,73]].map(
      ([w,y,d])=>[w*u,y-5*Math.max(0,f),d*f-4]));
  }
  loft(neck,cotton,band,-2,4);
  // The undershirt follows the neck down to the coat, then the slope of the chest.
  loft(chest,0x574f35,[[1470,.4,81],[1486,7.1,71],[1505,15.1,67]].map(
    ([y,w,z])=>[[-w,y,z],[w,y,z],[w,y,z-18],[-w,y,z-18]]));
  // Continue the existing placket over the break in the chest slope.
  kit=coat;
  loft(chest,fold,[[1347,140],[1386,127],[1435,102],[1460,89],[1470,82]].map(
    ([y,z])=>[[-11.5,y,z],[11.5,y,z],[11.5,y,z-7],[-11.5,y,z-7]]));
  for(const [y,z,Y,Z] of [[886,134,1040,107],[1110,119,1348,137]]){
    kit=coat; rod(y<1000?spine:mid,fold,[0,y,z],[0,Y,Z],[23,6],true);
  }
  kit='field';
  // Cartridge belt, closed in front by a small dark hook between the two middle pockets
  // (the belt lies close on the coat and its pockets are slim, so the waist does not read wide)
  form(spine,edge,[[1036,176,118],[1112,176,117]],torso);
  form(spine,web,[[1041,179,121],[1107,179,120]],torso);
  box(spine,hardware,0,1074,125,7,32,7);
  // Cloth waist belt worn without the field equipment.
  kit='officer';
  form(spine,fold,[[1045,182,129],[1103,182,129]],torso);
  form(spine,cotton,[[1048,185,132],[1100,185,132]],torso);
  for(const s of [-1,1]) box(spine,cotton,95*s,1074,125,19,68,10,s*.1);
  // The coat's own cloth belt has a small frame buckle. It shows on the officer; in the field kit the cartridge belt covers it.
  box(spine,hardware,0,1074,136,52,40,10);
  box(spine,cotton,0,1074,140,38,26,5);
  box(spine,hardware,0,1074,143,9,30,5);
  kit=coat;
  // The two PT outfits use their own denser, smoothly curved shells.
  // Subdivide longitudinal curves before lofting, independently of the field kit's LOD.
  const ptCurve=(rings,steps)=>gpt_transpose(gpt_transpose(rings).map(track=>gpt_spline(track,steps)));
  const ptLoft=(g,col,rings,steps=2)=>loft(g,col,ptCurve(rings,steps),1,1);
  const ptPow=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
  const PT_FINE=.5, PT_RING=2;   // (28 Dec, Claude: ChatGPT cut the PT kit at 40 to 56 sides and three steps between rows: 67,000 triangles a man against 11,000 before and 21,000 for a man in full field kit. Half the sides and two steps keep the same curves; the smoothness is in the continuous surfaces and their facing, not in the count.)
  const ptOval=(row,n=48,p=.86,fn=null)=>{
    n=Math.max(8,2*Math.round(n*PT_FINE/2));
    const [h,w,d,x=0,z=0]=row;
    return circle(n).map(([a,b],i)=>{
      const u=ptPow(a,p), f=ptPow(b,p), v=[x+w*u,h,z+d*f];
      return fn ? fn(v,u,f,i*2*Math.PI/n) : v;
    });
  };
  // Split a continuous surface at each bone and carry its tangents over the split.
  // The return rings roll back inside the next bone when the joint bends.
  function ptSplit(col,rings,parts,steps=2){
    const rows=ptCurve(rings,steps), n=rings[0].length;
    let last, end;
    for(const [bone,tag,i,j,below=[],above=[]] of parts){
      flex=tag;
      const shell=loft(bone,col,[...below,...rows.slice(i*steps,j*steps+1),...above],1,1);
      if(last){
        // Use the unbroken longitudinal tangent, ignoring the hidden return rings.
        const r=i*steps, A=last.geometry.attributes.normal, B=shell.geometry.attributes.normal;
        for(let k=0;k<n;k++){
          const across=v(rows[r][(k+1)%n]).sub(v(rows[r][(k+n-1)%n]));
          const along=v(rows[r+1][k]).sub(v(rows[r-1][k]));
          const norm=across.cross(along).normalize();
          A.setXYZ(end*n+k,norm.x,norm.y,norm.z);
          B.setXYZ(below.length*n+k,norm.x,norm.y,norm.z);
        }
      }
      last=shell; end=below.length+(j-i)*steps;
    }
    flex=null;
  }
  const knit=0xd6d8d5;
  for(const short of [true,false]){
    kit=short?'gym':'pt';
    const c=short?blueDark:cotton;
    ptLoft(spine,c,[[1027,158,98],[1025,165,104],[1027,169,107],[1031,170,108],
      [1052,169,107],[1057,168,106],[1059,165,104],[1058,157,98]].map(r=>ptOval(r,56,.82)),1);
  }
  // The belt is folded back through a stamped rectangular slide.
  kit='work';
  loft(spine,cotton,[[1026,154,96],[1026,168,106],[1029,169,106],[1067,169,106],[1070,168,106],[1070,154,96]].map(shirtRing),1,1);
  for(const y of [1027,1069]) rod(spine,hardware,[-24,y,110],[24,y,110],[4,5],true);
  for(const x of [-22,0,22]) box(spine,hardware,x,1048,110,4,44,5);
  panel(spine,cotton,[[4,1030,106],[63,1030,103],[73,1037,102],[73,1059,102],[63,1066,103],[4,1066,106]],[0,0,3]);
  for(const side of [-1,1]) box(spine,cotton,side*84,1048,103,13,52,8,side*.14);
  // One narrow placket above the join. Below the last button the seam is part of the two legs.
  kit='work'; flex='leg';
  facing(hips,[[860,97.6],[926,97.6],[990,97.6],[1032,96.5]]);
  tack(hips,884,97); tack(hips,968,98);
  flex=null;
  kit=tee;
  // Slight ease above the waistband and a close crew neck with a rolled edge.
  const knitRing=r=>ptOval(r,72,.84,([x,y,z],u,f,a)=>{
    const hem=Math.exp(-(((y-1077)/37)**2)), swell=hem*(2.2*Math.cos(8*a+.043*(y-1077))+1.2*Math.cos(13*a));
    const throat=Math.max(0,(y-1430)/54);
    return [x+u*swell,y-22*throat*throat*Math.max(f,0)**2+hem*2.6*Math.sin(5*a),z+f*swell];
  });
  const jersey=[[1032,147,91],[1055,159,99],[1066,165,104],[1081,168,107],
    [1102,166,107],[1135,164,104],[1175,170,106],[1220,181,111],[1268,193,117],
    [1320,201,121],[1355,203,118],[1396,203,109],[1422,201,101],[1442,191,93],
    [1455,163,86],[1470,118,78],[1483,77,69],[1485,64,61]];
  const yoke=rs=>rs.map(knitRing);
  meld='T';
  ptSplit(white,yoke(jersey),[
    [spine,null,0,6,[],yoke([[1193,164,99],[1206,147,84]])],
    [mid,'back',6,9,yoke([[1143,139,82],[1159,158,98]]),yoke([[1342,196,115],[1369,173,94]])],
    [chest,null,9,17,yoke([[1276,151,91],[1298,190,115]])]
  ]);
  meld=null;
  ptLoft(neck,knit,[[1468,90,78],[1476,93,80],[1481,88,78],[1488,74,69],
    [1489,68,65],[1486,63,61],[1473,59,58]].map(r=>ptOval(r,56,.92,
      ([x,y,z],u,f)=>[x,y-22*Math.max(f,0)**2,z-2])),2);
  for(const s of [-1,1]){
    const side=s>0?'Left':'Right', J=(name,x,y,z)=>joint(side+name,s*x,y,z);
    const shoulder=J('Shoulder',83,1436), arm=J('Arm',224,1410),
      lower=J('ForeArm',274,1128,-16), hand=J('Hand',288,875,27),
      thigh=J('UpLeg',96,940), leg=J('Leg',88,503,9), foot=J('Foot',72,85,-3);
    // Local coordinates on a vertical surface, rotated around Y
    function mount(x,y,z,a){
      return (u,h,d)=>[x+Math.cos(a)*u+Math.sin(a)*d,y+h,z-Math.sin(a)*u+Math.cos(a)*d];
    }
    function pouch(g,x,y,z,a,w,h,d){
      const p=mount(x,y,z,a), b=w/2, t=h/2;
      const ring=(level,width,depth)=>bevel.map(([u,f])=>p(width*u,level,(f+1)*depth/2-10));
      loft(g,web,[ring(-t,b-7,d-5),ring(-t+9,b,d),ring(t,b,d)]);
      const front=d-10;
      const drop=h*.36;
      panel(g,canvas,[p(-b,t,front-4),p(b,t,front-4),p(b,t-drop+7,front),
        p(0,t-drop-4,front),p(-b,t-drop+7,front)],[Math.sin(a)*10,0,Math.cos(a)*10]);
      box(g,edge,...p(0,t-1,front/2-2),w,7,front+17,a);
      rod(g,dark,p(0,t-drop+10,front+8),p(0,t-drop+10,front+15),6);
    }
    // Depth runs outward from the garment. Mirror the slant about the placket.
    function bellows(g,x,y,z,a,w,h,d,slant=0){
      const p=mount(x,y,z,a), b=w/2, t=h/2;
      const at=(u,v,q)=>p(u,v+s*u*slant*(.67+.33*v/t),q);
      const outline=(inset,q)=>{
        const r=b-inset, bottom=-t+inset, top=t-5-inset*.3;
        return [[-r,top],[r,top],[r,bottom+9],[r-9,bottom],
          [9-r,bottom],[-r,bottom+9]].map(([u,v])=>at(u,v,q));
      };
      // Fold the gusset inward between the garment and the pocket face.
      loft(g,fold,[outline(4,-28),outline(0,d*.28),outline(7,d*.5)]);
      loft(g,cotton,[outline(7,d*.5),outline(0,d-5),outline(3,d)]);
      const lip=t-h*.31;
      const flap=(v,q,r)=>[at(-r,v,q-5),at(r,v,q-5),at(r,v,q),at(-r,v,q)];
      loft(g,seam,[flap(lip-2,d+5,b-3),flap(lip+3,d+5,b)]);
      loft(g,cotton,[flap(lip,d+7,b-2),flap(lip+5,d+7,b),flap(t-4,d+4,b),flap(t,d,b)]);
      loft(g,cotton,[t-6,t].map(v=>[at(-b,v,-19),at(b,v,-19),at(b,v,d),at(-b,v,d)]));
      for(const u of [16-b,b-16])
        rod(g,dark,at(u,lip+12,d+5),at(u,lip+12,d+11),6.5);
    }
    kit=coat;
    bellows(mid,s*87,1268,113,s*.145,111,125,25,.31);
    bellows(spine,s*96,958,113,s*.15,144,125,38);
    // Breast patch, pressed close to the curved shirt. The wearer's right has the flap.
    kit='work'; flex=null;
    const breast=(u,y,lift=0)=>{
      const t=(y-1200)/120, w=171+18*t, d=104+8*t, x=91+u;
      const drop=x<.42*w ? .024*x/(.42*w) : .024+.076*(x/w-.42)/.31;
      return [s*x,y,d*(1-drop)+lift];
    };
    const patch=(g,colour,at,rows)=>loft(g,colour,rows.map(([y,r,d])=>{
      const us=[-r,-r*.5,0,r*.5,r];
      return [...us.map(u=>at(u,y,d)),...us.reverse().map(u=>at(u,y,-3))];
    }),1,1);
    patch(mid,cotton,breast,[[1202,42,3],[1212,53,4],[1240,53,4.3],[1268,53,4.5],[1296,53,4.8],[1323,53,5]]);
    if(s<0){
      patch(mid,fold,breast,[[1294,50,6],[1298,53,6]]);
      patch(mid,cotton,breast,[[1297,51,8],[1300,54,8],[1331,54,5]]);
    }else{
      patch(mid,seam,breast,[[1320,52,5.7],[1324,52,5.7]]);
      patch(mid,cotton,breast,[[1313,53,6],[1321,53,6]]);
    }
    flex=null;
    kit='field';
    // The cartridge belt: four pockets across the front, meeting in the middle with no buckle plate, and the rest carried round the sides of the waist.
    pouch(spine,s*33,1075,121,s*.04,60,92,36);
    pouch(spine,s*96,1075,117,s*.14,60,92,36);
    pouch(spine,s*171,1075,46,s*1.36,58,92,25);
    pouch(spine,s*175,1075,-18,s*1.68,52,92,23);
    kit=K_TOP;
    // Small mirrored collar points, cut to lie just above the sloped coat.
    const leaf=[[9,1486,69],[49,1484,66],[64,1451,87],[42,1433,98]]
      .map(([x,y,z])=>[s*x,y,z]);
    // (the points stand a few millimetres proud over a darker under-edge, so that they read as a collar and not as lines on the chest)
    panel(chest,fold,leaf.map(([x,y,z])=>[x*1.04,y-4,z+.8]),[0,0,3.5]);
    panel(chest,cotton,leaf.map(([x,y,z])=>[x,y,z+4]),[0,0,3.5]);
    if(s===-1){   // (29 Dec) an officer's rank on the right collar point of the working suit, which has no shoulder loops to carry it (docs/uniforms-1942.md). Drawn a little bold, as small things are here.
      kit='work';
      const zc=(x,y)=>1089.4-.1093*x-.686*y+8.6, bar=(x0,x1,col,dz)=>panel(chest,col,[[x0,1450],[x1,1450],[x1,1476],[x0,1476]].map(([x,y])=>[-x,y,zc(x,y)+dz]),[0,0,1.6]);
      let r0=chest.children.length; bar(36.5,48.5,0x8a6a2a,0); bar(37.3,47.7,0xdcb44e,1.4); chest.children.slice(r0).forEach(m=>m.userData.rank='lt');
      r0=chest.children.length; for(const x0 of [32,44]){bar(x0,x0+9,0x767979,0);bar(x0+.7,x0+8.3,0xdde3e7,1.4);} chest.children.slice(r0).forEach(m=>m.userData.rank='capt');
      kit=K_TOP;
    }
    kit=coat;
    form(shoulder,cotton,[[1386,80,76,s*159],[1425,91,80,s*160],[1450,80,67,s*159],[1460,62,53,s*156],[1466,42,36,s*153],[1469,16,14,s*151]],oval);   // (28 Dec: it stopped at 1460 in a flat lid twelve centimetres across with a square rim: from above, the top of a tin. Rounded over)
    kit=coat;
    // Cotton shoulder strap from the arm seam to the base of the collar.
    const strap=[[85,1484,13],[96,1481,21],[144,1467,21],[163,1462,21],[186,1460,20],[197,1457.5,15]];   // (28 Dec: it ran out to the arm seam as a thick tab; when the arm swung forward from under it, it stood in the air like the lid of a socket. It ends on the shoulder now, thinner, its end sunk into the cloth)
    loft(shoulder,cotton,strap.map(([x,y,w])=>
      [[-w,-3],[w,-3],[w,2.5],[-w,2.5]].map(([z,dy])=>[s*x,y+dy,z])));
    rod(shoulder,dark,[s*101,1482,0],[s*100,1489,0],6.5);
    kit='field';
    // Suspender follows the back, shoulder and chest
    const path=[[46,1099,-132],[65,1230,-130],[102,1320,-138],[129,1390,-127],[140,1418,-112],[141,1461,-73],[143,1478,-26],[144,1478,26],
      [148,1454,78],[159,1390,114],[164,1329,146],[161,1282,145],[158,1207,139],[139,1104,133]];
    loft(chest,web,path.map(([x,y,z],i)=>{
      const [_,y0,z0]=path[Math.max(0,i-1)], [__,y1,z1]=path[Math.min(path.length-1,i+1)];
      const l=Math.hypot(y1-y0,z1-z0);
      // Follow the shoulder slope across the width of the webbing, over the strap.
      const slope=y===1478?.25:0;
      return [[-22,-6],[22,-6],[22,6],[-22,6]].map(([u,d])=>[s*x+u,y-s*u*slope+d*(z1-z0)/l,z-d*(y1-y0)/l]);
    }));
    for(const y of [1347,1390]) box(chest,hardware,s*161,y,130-(y-1347)*.18,55,8,17);
    for(const u of [-24,24]) box(chest,hardware,s*161+u,1368,125,7,49,13,0,-.17);
    box(chest,hardware,s*161,1368,135,48,7,7);
    box(chest,canvas,s*160,1290,153,46,24,11);
    kit=coat;
    // Sleeves, cuff and continuous wrist
    const limb=(g,c,rows,pr)=>form(g,c,rows.map(([y,w,d,x,z])=>[y,w,d,x*s,z]),pr);
    flex='elbow';
    const SLEEVE=[[1105,57,65,274,-15],[1146,68,80,269,-16],[1164,61,69,267,-11],
      [1240,70,81,259,-5],[1370,80,91,230,0],[1425,65,75,223,0],[1446,40,51,219,0],[1451,16,20,218,0]];
    limb(arm,cotton,SLEEVE);   // (28 Dec; Troy, with a ring drawn round the front of a shoulder: "There's still some like artifact thing on the shoulder". The sleeve ended in a flat lid 8 cm across, a little below the joint. With the arm hanging the lid is under the shoulder; with the arm brought forward it tipped out at the front as a disc. The lid is covered now by the head of the sleeve: a dome, round all the way over, so whatever of it shows is the round of a shoulder.)
    loft(arm,cotton,[[1405,69.5,79.5,226.5],[1425,65.3,75.3,223],...[.15,.3,.45,.6,.72,.83,.92,.98,.999].map(t=>{const a=t*Math.PI/2,k=Math.cos(a);return [1425+34*Math.sin(a),65.3*k,75.3*k,223-6*t];})].map(([y,w,d,x])=>oval.map(([u,t])=>[x*s+w*u,y,d*t])),5,1);   // the head of the sleeve: its own piece, laid over the lid, with no steps worked into it
    // (the flag is the jump coat's alone; the working suit has the patch on its own sleeve, further down)
    if(s>0) gpt_shoulderPatch((c,pos,nor)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));add(arm,c,geo);arm.children[arm.children.length-1].userData.patch=true;},[1,2,3,4,5].map(i=>gpt_refine(SLEEVE.map(([y,w,d,x,z])=>oval.map(([u,t])=>[x*s+w*u,y,z+d*t])),5,-16).map(r=>r[i])));   // our own patch on the left shoulder of the coat: 08-gpt-patch.js
    if(s<0&&typeof FLAG_MEN!=='undefined'&&FLAG_MEN) gpt_sleeveFlag((c,pos,nor)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));add(arm,c,geo);},[11,10,9,8,7].map(i=>gpt_refine(SLEEVE.map(([y,w,d,x,z])=>oval.map(([u,t])=>[x*s+w*u,y,z+d*t])),5,-16).map(r=>r[i])));   // the flag on the right sleeve, when the look test asks to see it
    limb(lower,cotton,[[883,44,51,288,26],[928,57,65,290,20],[947,51,57,289,16],
      [1040,64,75,285,-3],[1092,60,66,282,-10],[1117,68,75,277,-19],[1155,52,65,272,-16]]);
    // Slim sleeve. Both sides of each articulation turn back into round ends.
    kit='work'; flex=null;
    const tube=(g,rows)=>cloth(g,rows.map(([y,x,z,w,d])=>
      oval.map(([u,f])=>[s*x+u*w,y,z+f*d])),true);
    meld='C'+s; tube(shoulder,[[1347,171,0,2,2],[1360,171,0,42,33],[1392,171,0,72,45],
      [1422,173,0,77,46],[1446,170,0,72,40],[1458,160,0,51,28],[1465,148,0,19,14],[1467,144,0,2,2]]);
    kit='work'; flex='elbow'; meld='S'+s;
    const sleeveTop=tube(arm,[[1075,274,-16,2,2],[1080,274,-16,22,24],[1094,274,-16,40,42],[1112,274,-16,49,52],
      [1128,274,-16,51,55],[1180,266,-12,54,57],[1270,251,-4,57,60],[1360,232,0,60,62],
      [1400,225,0,61,65],[1420,219,0,60,62],[1440,211,0,55,51],[1454,203,0,44,36],[1461,193,0,27,20],[1463,182,0,2,2]]);
    meld=null;
    const sleeveEnd=tube(lower,[[872,288,27,41,46],[903,289,24,45,48],[990,286,7,48,52],[1070,280,-9,50,54],
      [1128,274,-16,51,55],[1145,274,-16,48,51],[1163,274,-16,37,38],[1176,274,-16,21,22],[1181,274,-16,2,2]]);
    joinY(sleeveTop,sleeveEnd,1128,12);
    // (28 Dec: a photograph of Lt. Winters at Toccoa in these working clothes shows a patch on his left shoulder, so the working suit carries ours as the coat does: docs/uniforms-1942.md)
    if(s>0) gpt_shoulderPatch((c,pos,nor)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));add(arm,c,geo);arm.children[arm.children.length-1].userData.patch=true;},[1,2,3,4,5].map(i=>[[1128,274,-16,51,55],[1180,266,-12,54,57],[1270,251,-4,57,60],[1360,232,0,60,62],[1400,225,0,61,65],[1420,219,0,60,62],[1440,211,0,55,51]].map(([y,x,z,w,d])=>[x+oval[i][0]*w,y,z+oval[i][1]*d])));
    kit='work'; flex=null;
    tube(lower,[[878,288,26,34,38],[859,288,28,44,48],[861,288,28,46,50],[905,289,24,47,51],[908,289,24,44,47]]);
    rod(lower,hardware,[s*330,881,30],[s*338,881,30],6);
    kit=coat;
    flex=null;
    limb(lower,fold,[[859,43,48,288,28],[909,46,54,289,23]],bevel);
    limb(lower,cotton,[[864,45,49,288,28],[905,48,55,289,23]],bevel);
    rod(lower,dark,[s*330,884,38],[s*339,884,38],7);
    kit=tee;
    // Round sleeve heads, short turned hems, and the biceps below them.
    const sideRing=(r,n=36,p=.94,fn=null)=>ptOval(r,n,p,([x,y,z],u,f,a)=>{
      const q=fn?fn([x,y,z],u,f,a):[x,y,z];
      return [s*q[0],q[1],q[2]];
    });
    const sleeve=r=>sideRing(r,40,.92,([x,y,z],u)=>[x,y+u*6*Math.max(0,(1330-y)/70),z]);
    meld='C'+s; ptLoft(shoulder,white,[[1353,5,5,167],[1376,61,38,171],[1410,76,51,171],
      [1437,68,46,167],[1451,42,30,151],[1459,4,4,134]].map(sleeve));
    flex='elbow'; meld='S'+s;
    ptLoft(arm,white,[[1266,62,70,251,-4],[1296,64,72,245,-3],[1340,68,76,236,-1],
      [1374,70,77,227],[1401,68,73,220],[1422,61,66,215],[1438,50,54,207],
      [1449,35,40,196],[1455,23,27,184],[1458,2,3,175]].map(sleeve),2);
    meld=null;
    flex=null;
    ptLoft(arm,knit,[[1269,52,56,251,-4],[1261,60,69,252,-4],[1262,64,72,252,-4],
      [1265,65,73,252,-4],[1278,65,73,249,-4],[1281,63,71,249,-4]].map(sleeve),1);
    const wrist=[888,29,37,288,26];
    // (28 Dec, Claude: our hand's top ring is an eight-sided outline (`bevel`), and the old forearm was drawn on the same outline so that wrist and hand met point for point.
    // ChatGPT's forearm is round, so the hand's four corners stood out past it as a step all round the wrist. Over its last 5 cm the forearm now turns from its own round
    // into the hand's outline, and meets it exactly.)
    const outlineAt=(su,cf)=>{let best=1;for(let i=0;i<bevel.length;i++){const [ax,ay]=bevel[i],[bx,by]=bevel[(i+1)%bevel.length],ex=bx-ax,ey=by-ay,den=su*ey-cf*ex;if(Math.abs(den)<1e-9)continue;const k=(ax*ey-ay*ex)/den,t=(ax*cf-ay*su)/den;if(k>0&&t>=-1e-6&&t<=1+1e-6)best=k;}return best;};
    const armShape=r=>sideRing(r,32,.93,([x,y,z],u,f,a)=>{
      const muscle=Math.exp(-(((y-1210)/46)**2));
      const t=Math.min(1,Math.max(0,(940-y)/50)), w=t*t*(3-2*t), k=outlineAt(Math.sin(a),Math.cos(a));
      x+=(r[3]+r[1]*Math.sin(a)*k-x)*w; z+=((r[4]||0)+r[2]*Math.cos(a)*k-z)*w;
      return [x+u*1.5*muscle,y,z+4*muscle*Math.max(f,0)**2];
    });
    const bareArm=[[888,29,37,288,26],[913,30,36,288,22],[949,34,39,287,14],
      [1004,43,48,285,2],[1052,49,55,282,-7],[1080,49,55,279,-13],[1110,46,51,276,-16],
      [1128,45,51,274,-16],[1149,46,53,271,-14],[1182,51,57,266,-10],
      [1218,54,60,259,-7],[1255,54,61,253,-5],[1306,51,60,242,-3]].map(armShape);
    // (28 Dec, Claude: ChatGPT's draft drew a second hand here for the two PT outfits, palm and fingers in one skin with the forearm. The hand below is the one the game's
    // grip, the rifle, the litter and the wounded men's poses were all fitted to over 25 to 28 Dec (Troy, of this draft: "I notice chat gpt may be using the older hands? ...
    // make sure all the work we did stays in tact"). So every outfit keeps that one hand, and the bare forearm ends at its wrist ring, closed just inside it.)
    ptSplit(skin,bareArm,[
      [lower,'elbow',0,7,[[876,19,25,288,26]].map(armShape),
        [[1144,41,47,272,-16],[1160,32,36,271,-16],[1171,18,21,270,-16],[1176,2,2,270,-16]].map(armShape)],
      [arm,'elbow',7,12,[[1082,2,2,275,-16],[1089,24,28,275,-16],[1104,38,42,275,-16],[1117,43,49,274,-16]].map(armShape)]
    ]);
    kit=null;
    limb(hand,skin,[[761,15,41,283,30],[794,19,47,286,32],[838,19,39,288,30],wrist],bevel);
    for(let k=0;k<4;k++){
      const z=2+20*k, y=[718,705,700,707][k];
      limb(hand,skin,[[y,8,8,278,z-6],[y+11,11,10,280,z-4],[733,12,10,280.5,z-1],[746,12,10,281,z],[762,12,10.5,282,z],[786,12,11,283,z]]);
    }
    limb(hand,skin,[[749,10,10,261,74],[769,16,15,263,77],[807,19,19,275,68],[832,14,18,285,49]]);
    // A central ridge runs down the front of each trouser leg.
    kit=coat;
    const crease=[[0,1.12],[.67,.81],[1,.24],[.94,-.54],[.54,-.94],[-.54,-.94],[-.94,-.54],[-1,.24],[-.67,.81]];
    flex='knee';   // (27 Dec: the knee and the elbow of the uniform bend as one cloth as well; as stiff pieces they gaped a little at a sharp bend)
    const flatP=[[0,1.02],[.67,.93],[1,.28],[.94,-.54],[.54,-.94],[-.54,-.94],[-.98,-.5],[-1,.55],[-.9,.98]];   // the top of a trouser leg: the outer half as it was; the inner half flat across the front and square down the inside (the profile is turned over for the right leg), so that the two legs close on each other and only a seam is left between them
    const thighTop=rows=>loft(thigh,cotton,rows.map(([y,w,d,x,z])=>{const t=Math.min(1,Math.max(0,(y-600)/140)),k=t*t*(3-2*t);return crease.map(([u,f],i)=>[x*s+s*w*(u+(flatP[i][0]-u)*k),y,z+d*(f+(flatP[i][1]-f)*k)]);}),5,-16);
    limb(leg,cotton,[[262,59,65,74,-3],[283,80,85,75,-3],[319,87,86,75,-5],
      [344,75,77,77,-9],[363,80,84,78,-7],[451,71,74,84,5],[473,77,82,86,2],
      [490,71,75,88,8],[523,75,80,88,9]],crease);
    // Each half extends to the belt. At the hip, the seat and leg turn into
    // each other on round overlapping ends. No separate front or crotch insert.
    kit='work'; flex='leg';   // (the seat is the tops of the two legs, and bends by the legs' rule: 08-soldier-figure.js, legFx)
    const hipLine=[[0,.993],[.045,1],[.32,1],[.61,.99],[.79,.91],[.93,.69],[1,.29],[1,-.28],
      [.91,-.7],[.76,-.92],[.53,-1],[.3,-.98],[.085,-.93],[0,-.9],[0,-.42],[0,.54]];
    const section=(y,width,front,back,inset=0,k=1,z=0)=>hipLine.map(([u,f])=>
      [s*(inset+width*(.5+(u-.5)*k)),y,z+k*f*(f>0?front:back)]);
    const seatRows=[section(836,181,95,109,0,.025,-16),section(842,181,95,109,0,.36,-14),
      section(862,181,95,109,0,.71,-10),section(890,181,95,109,0,.93,-3),
      section(918,181,97,110),section(944,180,97,110),section(983,172,97,104),
      ...[1029,1051].map(y=>section(y,y===1029?161:155,96,97).map(([x,h,z],i)=>
        [x,h,[94,96,96,91,81,56,24,-24,-60,-83,-93,-96,-97,-97,-47,48][i]]))];
    // (29 Dec: below the fork the inside front of each leg was a square corner, so the two legs made one flat front right down to mid thigh. With the legs apart the cloth that
    // joins them stood between the thighs as a flat tab at the very front. A thigh is round: from 0.87 m down the inside front of each leg now turns back, so the join lies
    // back in the fork between the thighs, and a man standing shows two legs parting below the fly as a pair of trousers does.)
    const groove=ring=>{const y=ring[0][1],g=(t=>t<=0?0:t>=1?1:t*t*(3-2*t))((870-y)/60)*(t=>t<=0?0:t>=1?1:t*t*(3-2*t))((y-640)/80);if(g>0){ring[0]=[ring[0][0]+s*7*g,y,ring[0][2]*(1-.42*g)];ring[1]=[ring[1][0],y,ring[1][2]*(1-.12*g)];ring[15]=[ring[15][0],y,ring[15][2]*(1-.5*g)];}return ring;};
    kit=K_TOP;   // (the seat is the jump trousers' as well as the working suit's)
    const waist=cloth(hips,seatRows);
    kit='work';
    // Rear pockets and flush slant openings use the same surface as the seat.
    function sample(rows,y,j){
      let i=1;
      while(i<rows.length-1 && rows[i][0][1]<y) i++;
      const a=rows[i-1][j],b=rows[i][j],t=(y-a[1])/(b[1]-a[1]);
      return a.map((p,k)=>p+t*(b[k]-p));
    }
    function backAt(rows,x,y,lift){
      let j=7;
      while(j<12 && Math.abs(sample(rows,y,j+1)[0])>x)j++;
      const a=sample(rows,y,j),b=sample(rows,y,j+1);
      return [s*x,y,a[2]+(b[2]-a[2])*(s*x-a[0])/(b[0]-a[0])-lift];
    }
    const rear=(u,y,d)=>backAt(seatRows,86+u,y,d);
    patch(hips,cotton,rear,[[897,40,4],[909,54,5],[918,54,5],[931,54,5],[944,54,5],[963.5,54,5],[983,54,5],[1005,54,5]]);   // (rows at the seat's own rows, so the pocket bends as the seat under it does)
    patch(hips,fold,rear,[[996,54,6],[1001,54,6]]);
    patch(hips,cotton,rear,[[1000,54,7],[1007,54,6]]);
    const slit=[[1019,4,.08],[995,4,.7],[980,5,0],[945,5,.72],[930,6,0],[911,6,.18]];
    loft(hips,seam,slit.map(([y,j,t])=>{
      const a=sample(seatRows,y,j),b=sample(seatRows,y,j+1),x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;
      return [[-1,3],[2,3],[3,-3],[-2,-3]].map(([dx,dz])=>[x+s*dx,y,z+dz]);
    }),1,1);
    kit='work'; flex='knee';
    const roundLeg=(y,x,z,w,d)=>hipLine.map((_,i)=>{
      const a=(i-2)*Math.PI/8;
      return [s*(x+w*Math.sin(a)),y,z+d*Math.cos(a)];
    });
    const thighRows=[[430,2],[436,28],[451,49],[475,64],[503,70],[560,73],[640,78],[720,84],[767,88],[805,90]].map(([y,w])=>{
      const t=Math.max(0,Math.min(1,(y-595)/210)), x=88+5*t;
      const row=roundLeg(y,x,9*(1-t),w,w*1.06), top=section(y,2*w,97,101,x-w);
      return row.map((p,i)=>p.map((q,j)=>q+(top[i][j]-q)*t*t*(3-2*t)));
    });
    thighRows.push(section(834,181,97,105,.25),section(865,181,97,108),section(918,181,97,110),
      section(937,179,96,109),section(970,180,97,109,0,.93),section(999,180,97,109,0,.73),
      section(1020,180,97,109,0,.44),section(1031,180,97,109,0,.03));
    flex='leg';   // (this piece runs from below the knee to the belt: it bends at the knee, goes with the thigh, and from the fork up passes to the hips exactly as the seat beside it does)
    const trouserTop=cloth(thigh,thighRows.map(groove));
    flex='knee';
    joinY(waist,trouserTop,918,16);
    // Turn the hem up on the inside, around the boot shaft.
    const shin=[[176,73,0,50,56],[131,73,1,62,75],[129,73,1,65,78],[139,73,1,65,78],
      [266,74,6,67,84],[320,76,4,68,83],[430,84,6,69,76],[503,88,9,70,74.2],
      [531,88,9,64,68],[555,88,9,49,52],[570,88,9,28,29],[576,88,9,2,2]];
    const trouserEnd=cloth(leg,shin.map(r=>roundLeg(...r)));
    joinY(trouserTop,trouserEnd,503,16);
    // The jump trousers as a pair (29 Dec; Troy, with two wounded men lying with a knee up and a wedge of cloth standing between their legs, and a photograph of a plain pair of
    // trousers: "Why can't they be a full pair of pants like the attached image"). Each leg now runs from the knee to the belt in one piece and the two meet on a seam, as the
    // working suit's do; the seat above is the same piece of cloth the working suit has. Up to mid thigh the leg keeps the jump trousers' own cut, crease and fullness (its old
    // outline, read off at sixteen points round); from there it turns into the seat. It bends by the legs' rule ('leg'), so nothing is left behind between the legs.
    kit=coat; flex='leg';
    const cutAt=([y,w,d,x,z])=>{
      const t=Math.min(1,Math.max(0,(y-600)/140)),k=t*t*(3-2*t),poly=gpt_spline(crease.map(([u,f],i)=>[w*(u+(flatP[i][0]-u)*k),d*(f+(flatP[i][1]-f)*k)]),2,true);
      return hipLine.map((_,i)=>{const a=(i-2)*Math.PI/8,su=Math.sin(a),cf=Math.cos(a);let far=0;
        for(let q=0;q<poly.length;q++){const [ax,ay]=poly[q],[bx,by]=poly[(q+1)%poly.length],ex=bx-ax,ey=by-ay,den=su*ey-cf*ex;if(Math.abs(den)<1e-9)continue;const kk=(ax*ey-ay*ex)/den,tt=(ax*cf-ay*su)/den;if(kk>0&&tt>=-1e-6&&tt<=1+1e-6)far=Math.max(far,kk);}
        return [s*(x+su*far),y,z+cf*far];});
    };
    const jumpRows=[[482,74,80,88,8],[520,79,86,88,10],[565,75,81,90,8],[652,84,93.5,94,4],[740,93,106,98,0]].map(cutAt);
    for(const y of [764,788,812]){const t=(y-740)/94,e=t*t*(3-2*t),a=cutAt([y,93+4*t,106+5*t,98+t,0]),b=section(y,181,97,105,.25);jumpRows.push(a.map((p,i)=>p.map((q,c)=>q+(b[i][c]-q)*e)));}
    jumpRows.push(section(834,181,97,105,.25),section(865,181,97,108),section(918,181,97,110),
      section(937,179,96,109),section(970,180,97,109,0,.93),section(999,180,97,109,0,.73),
      section(1020,180,97,109,0,.44),section(1031,180,97,109,0,.03));
    joinY(waist,cloth(thigh,jumpRows.map(groove)),918);
    kit='work'; flex=null;
    // Buttoned adjustment tab around the outer ankle.
    loft(leg,cotton,[-.66,-.38,0,.38,.65].map(a=>[[141,0],[141,4],[165,4],[165,0]].map(
      ([y,d])=>[s*(73+(65+d)*Math.cos(a)),y,1+(78+d)*Math.sin(a)])),1,1);
    rod(leg,hardware,[s*130,153,38],[s*138,153,42],6);
    if(s<0){
      // The single gusseted tool pocket wraps the back of the right thigh.
      kit='work'; flex='thigh';
      const tool=(u,y,d)=>backAt(thighRows,115+u,y,d);
      patch(thigh,fold,tool,[[663,26,4],[670,35,12],[805,35,10]]);
      patch(thigh,cotton,tool,[[667,25,12],[676,32,18],[805,32,14]]);
      patch(thigh,cotton,tool,[[796,34,15],[807,34,16]]);
    }
    kit=coat;
    flex=null;
    bellows(thigh,s*177,711,5,s*1.39,150,173,40);
    // Both PT cuts continue from the legs up into the seat. The inner edge
    // closes on the centre seam without a separate panel between the thighs.
    const ptHip=[[.006,.99],[.075,1],[.31,.99],[.56,.93],[.79,.78],[.94,.51],
      [1,.04],[.96,-.46],[.79,-.81],[.56,-.98],[.31,-1],[.105,-.94],
      [.01,-.89],[0,-.64],[0,-.14],[0,.72]];
    const ptWaist=[[.006,1],[.075,1],[.31,.974],[.56,.91],[.79,.74],[.94,.48],
      [1,0],[.94,-.48],[.79,-.74],[.56,-.91],[.31,-.974],[.105,-1],
      [.01,-1],[0,-.68],[0,-.1],[0,.72]];
    const fit=t=>Math.min(1,Math.max(0,t));
    const smooth=t=>fit(t)**2*(3-2*fit(t));
    const pantRing=(short,[y,w,d,x,z=0,blend=0,scale=1])=>{
      const waistMix=smooth((y-913)/117);
      const out=gpt_spline(ptHip.map(([u,f],i)=>[
        u+(ptWaist[i][0]-u)*waistMix,f+(ptWaist[i][1]-f)*waistMix]),PT_RING,true);
      return out.map(([u,f],i)=>{
        const a=(i/PT_RING-2)*Math.PI/8, l=Math.sin(a), m=Math.cos(a);
        const a1=ptPow(l,.91), b1=ptPow(m,.93);
        const dx=a1+blend*(2*Math.max(0,u)-1-a1);
        const dz=b1+blend*(f-b1);
        const press=short?0:5*Math.exp(-((l/.145)**2))*Math.max(0,m)*(1-blend);
        const turn=short?smooth((795-y)/42)*3*l:0;
        const back=f<0?blend*5*(1-waistMix):0;
        return [s*(x+w*scale*dx),y+turn,z+scale*((d+back)*dz+press)];
      });
    };
    for(const short of [false,true]){
      kit=short?'gym':'pt';
      const fabric=short?blue:cotton;
      const cut=r=>pantRing(short,r);
      const waistRows=[[920,95,110,95],[947,93,109,93],[978,89.5,106,89.5],
        [1009,85,103,85],[1034,81,100,81],[1047,78,96,78]].map(([y,w,d,x])=>[y,w,d,x,0,1]);
      const topRows=[[843,96,108,96,0,.96],[870,96,110,96,0,1],[896,96,111,96,0,1],waistRows[0]];
      const shorts=[[763,87,101,99,2,.08],[750,94,109,99,2,.08],[752,96,111,99,2,.08],
        [772,96,111,99,2,.21],[797,95,110,98,1,.56],[823,95.5,109,96,0,.84]];
      const pants=[[270,54,62,74,-3],[277,65,70,74,-4],[292,77,81,75,-5],
        [311,80,84,76,-6],[332,76,81,77,-8],[346,72,78,77,-9],[376,74,80,79,-7],
        [422,71,75,83,0],[464,69,74,86,6],[503,72,77,88,9],
        [541,73,78,89,9],[597,76,82,91,7],[665,83,91,94,4,.1],
        [732,90,99,97,2,.33],[791,94,106,97,1,.68],[822,95,108,96,0,.87]];
      const lowerRows=short?shorts:pants;
      const split=lowerRows.length+topRows.length-1;
      const allRows=[...lowerRows,...topRows,...waistRows.slice(1)].map(cut);
      const rolled=[[835,.025],[842,.4],[860,.71],[882,.9],[901,.961]].map(([y,q])=>cut([y,95,108,95,-4,1,q]));
      const hipCap=[[942,.96],[971,.83],[998,.57],[1014,.28],[1019,.015]].map(([y,q])=>cut([y,95,108,95,0,1,q]));
      const pieces=[];
      if(!short) pieces.push([leg,'knee',0,9,[],[[520,69],[542,60],[562,42],[572,21],[575,2]].map(
        ([y,w])=>cut([y,w,w*1.06,88,9]))]);
      pieces.push([thigh,'leg',short?0:9,split,short?[]:
        [[431,2],[437,26],[456,52],[480,67]].map(([y,w])=>cut([y,w,w*1.06,88,9])),hipCap]);
      pieces.push([hips,'leg',split,allRows.length-1,rolled]);
      ptSplit(fabric,allRows,pieces,2);
      if(short){
        flex='thigh';
        ptLoft(thigh,blueDark,[[757,79,91],[750,87,100],[747,95,110],[748,97,112],[751,97.5,113],
          [759,97.5,113],[762,97,112],[763,94,109]].map(([y,w,d])=>cut([y,w,d,99,2,.08])),1);
        flex=null;
      }
    }
    // Pressed gussets, a rounded flap and two metal snaps.
    kit='pt';
    const pocketFrame=mount(s*173,711,5,s*1.39);
    const cargo=(z,w,h,y=0)=>circle(20).map(([u,f])=>{
      const x=w*ptPow(u,.23);
      return pocketFrame(x,y+h*ptPow(f,.2),z-8*(x/75)**2);
    });
    ptLoft(thigh,fold,[cargo(-38,67,77),cargo(-6,74,83),cargo(9,73,83),cargo(16,67,79)]);
    ptLoft(thigh,cotton,[cargo(15,67,79),cargo(24,74,85),cargo(32,74,85),
      cargo(37,71,82),cargo(39,65,76),cargo(40,48,62),cargo(40,31,42),cargo(40,16,23),cargo(40,2,2)]);
    ptLoft(thigh,seam,[cargo(37,73,25,56),cargo(42,73,25,56)]);
    ptLoft(thigh,cotton,[cargo(28,70,24,62),cargo(40,75,28,61),cargo(45,74,28,61),
      cargo(47,69,26,61),cargo(48,59,23,61),cargo(48,37,16,61),cargo(48,16,7,61),cargo(48,2,1,61)]);
    for(const x of [-57,57]) ptLoft(thigh,dark,[[35,5],[43,6.5],[46,6],[47,3]].map(
      ([z,r])=>circle(8).map(([u,f])=>pocketFrame(x+r*u,46+r*f,z))));
    kit='gym';
    // Continuous thigh, kneecap, shin and calf, split at the knee pivot.
    const anatomy=r=>sideRing(r,40,.97,([x,y,z],u,f)=>{
      const patella=Math.exp(-(((y-511)/29)**2))*Math.max(0,f)**5;
      const calf=Math.exp(-(((y-353)/66)**2))*Math.max(0,-f);
      const quad=Math.exp(-(((y-643)/87)**2));
      return [x+quad*2.8*u-3*calf,y,z+5*patella-4*calf+quad*3*Math.max(0,f)**2];
    });
    const bareLeg=[[162,33,41,73,-6],[227,38,46,75,-11],[288,48,58,78,-17],
      [346,56,64,81,-19],[381,56,64,83,-18],[421,51,60,85,-9],[462,47,53,87,3],
      [483,48,52,88,7],[503,50,53,88,9],[526,52,57,88,9],[552,56,62,89,8],
      [596,60,69,91,5],[645,66,75,93,4],[711,76,86,97,2],[748,80,92,99,1],[788,81,93,99,1]];
    ptSplit(skin,bareLeg.map(anatomy),[
      [leg,'knee',0,8,[],[[524,45,47,88,9],[541,33,35,88,9],[552,14,16,88,9],[554,2,2,88,9]].map(anatomy)],
      [thigh,'knee',8,15,[[454,2,2,88,9],[461,25,28,88,9],[478,41,44,88,9],[492,47,51,88,9]].map(anatomy)]
    ]);
    ptLoft(leg,white,[[109,37,44,73,-4],[152,38,46,73,-6],[186,40,49,74,-9],[205,42,51,75,-10]].map(r=>sideRing(r)));
    ptLoft(leg,knit,[[194,38,47,74,-9],[190,43,53,74,-9],[194,45,55,74,-9],
      [205,46,56,75,-10],[220,45,55,75,-11],[224,43,53,75,-11],[221,37,45,75,-11]].map(r=>sideRing(r)),1);
    kit=null;
    // Jump boot, with toe turned slightly away from the centreline
    const boot=mount(s*72,0,-3,s*.16);
    const tread=[[-.53,1],[.43,1],[.87,.88],[1,.55],[.84,-.44],[.88,-.8],[.57,-1],[-.57,-1],[-.88,-.8],[-.84,-.44],[-1,.55],[-.87,.88]];
    // The boot is two stiff pieces, as a boot is: the FOOT of it goes with the foot, and the LEG of it (the laced part round the shin, its cuff and its laces) goes with the
    // shin. They overlap at the ankle, which is where a boot creases. Until 27 Dec the whole boot went with the foot, so any bend of the ankle swung the leg of the boot off
    // the shin and out of the trouser cuff (Troy, of a crawling man: "the boot is disconnected from the leg or something", and "It's still happening").
    function shoe(c,rows,pr=tread,part=foot){
      loft(part,c,rows.map(([h,w,back,front])=>pr.map(([u,f])=>boot(w*u,h,back+(front-back)*(1+f)/2))),5,-9);
    }
    kit=K_TOP;
    shoe(sole,[[0,48,-66,17],[18,51,-68,20]],bevel);
    shoe(sole,[[0,60,59,187],[15,62,43,191]]);
    shoe(sole,[[12,60,-68,190],[28,62,-69,192]]);
    shoe(hide,[[27,61,-67,191],[35,61,-67,191]]);
    shoe(leather,[[34,58,-65,186],[60,56,-61,180],[75,54,-58,145],[107,46,-53,69],[127,45,-51,51]]);
    shoe(hide,[[34,59,118,190],[59,58,117,185],[72,51,119,168],[79,43,121,144]]);
    // Rounded leather uppers for PT, using the existing heel, toe and lace locations.
    kit=tee;
    const trainer=(c,rows,profile=tread,bone=foot)=>{
      const outline=gpt_spline(profile,PT_RING,true);
      ptLoft(bone,c,rows.map(([y,w,b,f])=>outline.map(([u,v])=>boot(w*u,y,b+(f-b)*(1+v)/2))),1);
    };
    trainer(sole,[[0,46,-64,15],[2,49,-67,18],[16,50,-68,20],[20,49,-67,19]],bevel);
    trainer(sole,[[0,57,54,184],[2,60,51,188],[12,62,42,191],[16,60,40,190]]);
    trainer(sole,[[13,59,-66,188],[15,62,-69,191],[26,62,-69,192],[29,60,-67,190]]);
    trainer(hide,[[27,60,-67,190],[30,61,-68,191],[35,60,-67,190],[37,57,-64,187]]);
    trainer(leather,[[32,57,-65,186],[50,57,-63,181],[65,55,-61,169],[76,53,-58,134],
      [86,51,-56,101],[108,46,-53,67],[128,45,-51,51]]);
    trainer(hide,[[34,58,111,188],[40,59,112,190],[54,58,116,187],[66,54,117,178],
      [75,46,116,161],[79,34,111,143],[80,21,108,127],[78,8,101,112]]);
    kit='pt';
    trainer(leather,[[81,46,-57,69],[124,44,-54,52],[162,47,-54,55],
      [270,60,-63,67],[300,59,-61,65]],oval,leg);
    trainer(hide,[[246,58,-63,66],[249,61,-65,68],[267,62,-66,69],[270,60,-64,67]],oval,leg);
    kit='gym';
    ptLoft(leg,leather,[[81,46,-57,69],[124,45,-55,53],[148,47,-56,54],[155,46,-55,53],[156,42,-50,48]].map(
      ([h,w,b,f])=>circle(18).map(([u,v])=>boot(w*u,h,b+(f-b)*(1+v)/2))),2);   // the service shoe stops at the ankle
    kit=K_TOP;
    shoe(leather,[[81,46,-57,69],[124,44,-54,52],[162,47,-54,55],[270,60,-63,67],[300,59,-61,65]],oval,leg);
    shoe(hide,[[246,59,-64,67],[270,62,-66,69]],oval,leg);
    const laces=[[128,55],[149,56],[170,58],[191,60],[212,62],[233,65],[254,68]];   // laces run up the leg of the boot only; none across the foot
    for(let i=1;i<laces.length;i++){
      kit=i===1?null:K_LEGS;   // (the lowest crossing is on the shoe as well)
      const [y,z]=laces[i-1],[Y,Z]=laces[i];
      panel(leg,hide,[boot(-23,y,z),boot(23,y,z),boot(23,Y,Z),boot(-23,Y,Z)],[0,1,2]);
      for(const u of [-1,1]){
        rod(leg,0xc19459,boot(19*u,y+3,z+5),boot(-19*u,Y+3,Z+5),2.5);
        rod(leg,brass,boot(19*u,y-4,z-10),boot(19*u,y+4,z+6),4.8);
      }
    }
    kit=null;
  }
  kit='field';
  // Covered canteen behind the right hip
  form(spine,brass,[[1044,24,23,-202,-82],[1081,22,22,-202,-82]]);
  form(spine,edge,[[1067,26,25,-202,-82],[1085,26,25,-202,-82]]);
  form(spine,web,[[898,39,51,-201,-82],[915,52,72,-201,-82],[1017,51,70,-201,-82],[1056,33,42,-202,-82]],bevel);
  for(const f of [-1,1]){
    rod(spine,canvas,[-253,990,-82+f*26],[-233,1048,-82+f*20],[10,32],true);
    rod(spine,dark,[-252,997,-82+f*26],[-262,997,-82+f*26],6);
  }
  // Both portrait variants and the eight original heads attach to the same Head pivot.

  kit=['field','work'];   // the same helmet in camp; the white spade on it is marked, so that a camp helmet can be made without it (it was painted on in England in 1944)
  // M1 dome and rolled brim. Sweep the rear down and extend the front peak.
  const start=head.children.length, shell=circle(32);
  function dome(w,d,h,drop,peak=0){
    return shell.map(([u,f])=>[u*w,h+drop*f,-10+f*d+peak*Math.max(f,0)**4]);
  }
  loft(head,olive,[dome(115,135,1657,24),dome(112,132,1712,10),dome(99,116,1753,4),
    dome(76,88,1781,2),dome(43,52,1796,0),dome(21,25,1800,0)],1,6);
  loft(head,0x44492e,[dome(114,134,1651,24),dome(124,144,1650,24,23),dome(125,145,1658,24,23),dome(114,134,1664,24)],1,-2);
  for(const s of [-1,1]){
    const mark=(points)=>(panel(head,0xfaf8e9,points.map(([u,y])=>[s*((112.5-(y-1712)*(y>1712?.22:.10))*Math.sqrt(1-(u/131)**2)),y,u-9]),[s*.6,0,0]).userData.spade=true);
    for(const k of [-1,1]){
      mark([[0,1734],[k*19,1712],[0,1712]]);
      mark([[0,1712],[k*19,1712],[k*24,1701],[k*20,1693],[k*12,1690],[0,1695]]);
    }
    mark([[-3,1697],[3,1697],[9,1682],[-9,1682]]);
    mark([[-14,1676],[14,1676],[14,1670],[-14,1670]]);
  }
  head.children.slice(start).forEach(m=>{m.userData.helmet=true;m.position.y+=.012});   // raised 12 mm as one piece: its front rim sits just above the brows of our heads
  // Garrison cap. Positive X is the wearer's left. The centre fold falls to his right.
  kit='officer';
  const capCloth=0xc4a572, capFold=0xac8959;
  const stations=[ // half width, depth, cuff height, ridge height
    [0,113,1761,1799],[62,87,1757,1796],[85,51,1749,1792],
    [93,0,1741,1787],[89,-50,1739,1782],[67,-87,1745,1779],
    [37,-107,1750,1776],[0,-119,1752,1774]
  ];
  const pattern=[...stations,...stations.slice(1,-1).reverse().map(([x,...rest])=>[-x,...rest])];
  const cut=(scale,depth,y,shift=-4)=>pattern.map(([x,z,h,t])=>
    [x*scale+shift,typeof y==='function'?y(h,t):y,z*depth]);
  // Folded sides and recessed crease running from front to back.
  loft(head,capCloth,[cut(.99,.99,1716),cut(.97,.98,1746),
    cut(.77,.96,(h,t)=>t-16,-7),cut(.34,.93,(h,t)=>t,-12),
    cut(.20,.90,(h,t)=>t-2,-12),cut(.09,.82,(h,t)=>t-12,-12)],-17,-10);
  loft(head,capCloth,[cut(1.015,1.015,1712),cut(1.025,1.025,h=>h),cut(.95,.96,h=>h)],-17,-2);
  // Shallow folded edge, swept down at the temples.
  loft(head,capFold,[cut(1.029,1.029,h=>h-3),cut(1.029,1.029,h=>h),cut(.96,.965,h=>h)],-17,-1);
  const slope=Math.atan2(26,62);
  for(const s of [-1,1]){
    const a=s*slope;
    const at=(u,v,d)=>[-4+s*32+u*Math.cos(a)+d*Math.sin(a),1735+v,102-u*Math.sin(a)+d*Math.cos(a)];
    if(s===1){
      const r0=head.children.length;
      for(const u of [-6,6]){
        box(head,0x767979,...at(u,0,1),8,24,3,a);
        box(head,0xdde3e7,...at(u,0,3),7,23,3,a);
      }
      head.children.slice(r0).forEach(m=>m.userData.rank='capt');   // (29 Dec) two silver bars: a captain
      const r1=head.children.length;
      box(head,0x8a6a2a,...at(0,0,1),10,25,3,a);
      box(head,0xdcb44e,...at(0,0,3),9,24,3,a);
      head.children.slice(r1).forEach(m=>m.userData.rank='lt');   // one gold bar: a second lieutenant
    }else{
      const w0=head.children.length;
      add(head,0x264e86,new THREE.CylinderGeometry(18,18,4,16),...at(0,0,1),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,a,0,'YXZ')));
      const silk=0xf8faf7;
      panel(head,silk,[[-12,1],[-10,7],[-5,10],[0,11],[5,10],[10,7],[12,1]].map(
        ([u,v])=>at(u,v,3)),[Math.sin(a)*1.5,0,Math.cos(a)*1.5]);
      for(const u of [-10,0,10]) rod(head,silk,at(u,1,4),at(0,-8,4),.95);
      box(head,silk,...at(0,-10,4),5,5,2,a);
      head.children.slice(w0).forEach(m=>m.userData.wings=true);   // (29 Dec) the parachute patch is a qualified jumper's: Capt. Rourke has it, Lt. Mercer not until he has made his jumps
    }
  }
  { const sets={}; root.traverse(m=>{ if(m.isMesh&&m.userData.meld){ const k=JSON.stringify(m.userData.kits||m.userData.kit), S=sets[k]=sets[k]||{}; (S[m.userData.meld]=S[m.userData.meld]||[]).push(m); } }); for(const k in sets) gpt_meld(Object.values(sets[k])); }
  root.userData.work=true;
  return root;
}
gptSoldier.palette = { cotton: 0x8c7b5a, fold: 0x77684b, seam: 0x5f533b, web: 0x9b9a70, edge: 0x6e6d4b, canvas: 0xa7a67c, brass: 0x625536, hardware: 0x2b2a24, dark: 0x2b2a24, leather: 0x733d26, hide: 0x562e20, sole: 0x322620, skin: 0xce8b62, hair: 0x452e22, olive: 0x545936 };
