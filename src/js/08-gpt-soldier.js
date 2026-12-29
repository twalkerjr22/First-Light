// ---- ChatGPT's soldier: body, uniform, web gear, boots and helmet ----
// Drafted by ChatGPT from our prompts (docs/chatgpt) and brought in by tools/gpt-import.py: do not edit by hand, bring in a new draft instead, or the next import undoes it.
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
  const coat=['field','officer'], tee=['pt','gym'], long=['field','officer','pt'], K_TOP=['field','officer','work'], K_LEGS=['field','officer','pt','work'],   // (28 Dec: 'work', the one-piece working suit the regiment trained in at Toccoa, shares the coat's upper body and sleeves, the trousers' seat and thighs, and the boots)
     white=0xe3e4e1, blue=0x3a63b4, blueDark=0x2c4d92;
  let kit=null, flex=null;   // flex: a piece that bends across a joint and is not carried stiffly by one bone ('seat', 'thigh', 'knee', 'elbow', 'back': see 08-soldier-figure.js)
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
  kit=long; form(hips,cotton,[[854,141,84],[904,185,110],[990,174,104]],torso);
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
  flex='seat'; loft(hips,cotton,fork([[857,170,80,90],[874,176,86,100]])); flex=null;
  kit=coat;
  form(spine,cotton,[[910,176,108],[885,197,128],[914,201,130],[1020,174,108],[1097,163,104]],torso);   // (the hem turns in and up to his hips: it had been the flat underside of a box)
  form(mid,cotton,[[1070,160,103],[1130,179,120],[1156,173,112],[1250,197,126],[1324,212,134]],torso);
  form(chest,cotton,[[1300,210,133],[1386,219,124],[1435,211,99],[1460,163,86],[1486,72,70]],torso);
  kit='work';   // the working suit's own upper body (28 Dec; Troy: "Why is his arms and chest so large?!!"): the coat is cut full to go over a man's kit; this is a shirt's width, about a tenth narrower and shallower, with no gather at the waist
  form(mid,cotton,[[1070,158,101],[1150,166,108],[1250,180,114],[1324,193,121]],torso);
  form(chest,cotton,[[1300,192,120],[1386,200,116],[1435,198,99],[1460,160,86],[1486,72,70]],torso);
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
  kit='work';
  loft(chest,fold,[[1347,127],[1386,120],[1435,102],[1460,89],[1470,82]].map(
    ([y,z])=>[[-11.5,y,z],[11.5,y,z],[11.5,y,z-7],[-11.5,y,z-7]]));
  rod(mid,fold,[0,1068,105],[0,1348,125],[23,6],true);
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
  // The waist of the same trousers is exposed with the shirt tucked in.
  kit='pt';
  // Continue both pressed creases into the exposed trouser rise.
  const rise=[[0,86],[34,94],[99,124.32],[164,90],[196,27],[190,-60],[151,-104],[47,-104],
    [0,-86],[-47,-104],[-151,-104],[-190,-60],[-196,27],[-164,90],[-99,124.32],[-34,94]];
  const waist=[[0,1],[.2,.985],[.54,.96],[.87,.76],[1,.22],[.96,-.53],[.75,-.89],[.25,-1],
    [0,-1],[-.25,-1],[-.75,-.89],[-.96,-.53],[-1,.22],[-.87,.76],[-.54,.96],[-.2,.985]];
  loft(hips,cotton,[rise.map(([x,z])=>[x,855,z]),
    ...[[920,193,119],[976,182,113],[1032,167,102]].map(
      ([y,w,d])=>waist.map(([u,f])=>[w*u,y,d*f]))]);
  form(spine,cotton,[[1026,171,109],[1060,169,108]],torso);
  // The trunks: the same seat and waist as the trousers, in blue, with an elastic waistband.
  kit='gym'; flex='seat';
  loft(hips,blue,[[800,120,62],[826,168,92],[855,192,111],[888,196,118],[920,193,119],[950,188,116],[976,182,113],[1032,168,104]].map(
      ([y,w,d])=>waist.map(([u,f])=>[w*u,y,d*f])));
  flex=null;
  form(spine,blueDark,[[1024,172,110],[1058,170,109]],torso);
  // The one-piece working suit (28 Dec; Troy: "let's be accurate in terms of soldiers wearing the right clothing at camp"). What the regiment wore through the working day at
  // Toccoa: the Army's one-piece herringbone twill suit of 1938, a light sage green, with its own cloth belt on a plain metal slide buckle and a pocket on each breast; the legs
  // hang loose over the boots (photographs of the suspended-harness trainer and the tower: docs/uniforms-1942.md). Above the belt it is the coat's own upper body; below, the trousers.
  kit='work'; flex='seat';   // its seat is the round seat of the trunks, in the suit's own cloth: nothing below the belt is a separate piece
  loft(hips,cotton,fork([[840,186,104,86],[866,192,113,96],[900,194,117,108],[935,190,117,112],[976,182,112],[1032,168,104]],.94,22));   // (the crotch hangs a little lower than the jump trousers': the maker of a faithful copy calls it low hanging)   // (28 Dec; Troy, with the fork of both suits ringed: "why is this poking out so much?" The seat had stopped in a flat underside between the legs, which showed in front as a pouch. It now draws back and narrows as it goes down until it is out of sight between the thighs: the fork of a pair of trousers)
  flex=null;
  form(spine,cotton,[[1026,171,109],[1060,169,108]],torso);
  form(spine,cotton,[[1054,170,109],[1080,177,114],[1102,168,107]],torso);
  form(spine,fold,[[1032,174,111.5],[1062,174,111.5]],torso);
  box(spine,hardware,0,1047,116,36,26,7);
  box(spine,fold,0,1047,119,20,15,4);
  kit=tee;
  form(spine,white,[[1049,164,103],[1082,175,111],[1135,166,104],[1175,172,107]],torso);
  flex='back'; form(mid,white,[[1175,172,107],[1220,182,112],[1265,192,117],[1310,202,122]],torso); flex=null;
  // Drop the front of the neckline to follow the curve of the ribbed trim.
  loft(chest,white,[[1310,202,122],[1380,210,115],[1441,202,90],[1477,84,76]].map(
    ([y,w,d])=>torso.map(([u,f])=>[w*u,y-(y===1477?23*Math.max(f,0):0),d*f])),5,-16);
  // Turned crew neck, with an inner wall. (27 Dec: it lay two and a half centimetres proud of the neck and its back read as a lump; it lies flat now.)
  const rim=circle(16).map(([u,f])=>[[86,1467,79],[81,1482,74],[73,1490,68],[66,1480,61]]
    .map(([w,y,d])=>[w*u,y-21*Math.max(f,0),d*f-4]));
  loft(neck,0xd6d8d5,[...rim,rim[0]]);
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
    kit='work';
    bellows(mid,s*88,1262,113,s*.145,98,104,13);   // the working suit's breast pocket: flat and square, not the coat's slanted bellows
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
    // (the patch and the flag are the jump coat's: the working suit carries neither)
    if(s>0) gpt_shoulderPatch((c,pos,nor)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));add(arm,c,geo);},[1,2,3,4,5].map(i=>gpt_refine(SLEEVE.map(([y,w,d,x,z])=>oval.map(([u,t])=>[x*s+w*u,y,z+d*t])),5,-16).map(r=>r[i])));   // our own patch on the left shoulder of the coat: 08-gpt-patch.js
    if(s<0&&typeof FLAG_MEN!=='undefined'&&FLAG_MEN) gpt_sleeveFlag((c,pos,nor)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));add(arm,c,geo);},[11,10,9,8,7].map(i=>gpt_refine(SLEEVE.map(([y,w,d,x,z])=>oval.map(([u,t])=>[x*s+w*u,y,z+d*t])),5,-16).map(r=>r[i])));   // the flag on the right sleeve, when the look test asks to see it
    limb(lower,cotton,[[883,44,51,288,26],[928,57,65,290,20],[947,51,57,289,16],
      [1040,64,75,285,-3],[1092,60,66,282,-10],[1117,68,75,277,-19],[1155,52,65,272,-16]]);
    kit='work';   // the working suit's own sleeve: a plain shirt sleeve, straight and close, with none of the coat's fullness or its gathers at the elbow
    limb(arm,cotton,[[1105,49,57,274,-15],[1164,52,60,267,-11],[1240,56,65,259,-5],[1340,63,73,238,-1],[1395,65,75,228,0],[1425,62,72,223,0],[1446,40,51,219,0],[1451,16,20,218,0]]);
    loft(arm,cotton,[[1405,66.5,76.5,226.5],[1425,62.3,72.3,223],...[.15,.3,.45,.6,.72,.83,.92,.98,.999].map(t=>{const a=t*Math.PI/2,k=Math.cos(a);return [1425+34*Math.sin(a),62.3*k,72.3*k,223-6*t];})].map(([y,w,d,x])=>oval.map(([u,t])=>[x*s+w*u,y,d*t])),5,1);
    limb(lower,cotton,[[883,41,48,288,26],[930,46,53,290,20],[1040,52,60,285,-3],[1117,54,62,277,-17],[1155,50,59,272,-16]]);
    kit=K_TOP;
    flex=null;
    limb(lower,fold,[[859,43,48,288,28],[909,46,54,289,23]],bevel);
    limb(lower,cotton,[[864,45,49,288,28],[905,48,55,289,23]],bevel);
    rod(lower,dark,[s*330,884,38],[s*339,884,38],7);
    kit=tee;
    limb(shoulder,white,[[1372,74,74,170,0],[1408,80,75,170,0],[1436,66,64,164,0],[1454,44,50,148,0],[1462,22,30,132,0],[1465,8,10,130,0]],oval);
    flex='elbow'; limb(arm,white,[[1268,65,75,251,-4],[1330,71,80,238,-2],[1378,73,80,226,0],[1412,66,72,217,0],[1436,48,54,209,0],[1448,24,30,203,0]]); flex=null;
    limb(arm,0xd6d8d5,[[1260,68,78,252,-4],[1279,68,78,250,-4]]);
    // Identical end contours meet at elbow and wrist, including the shared palm's top ring.
    const elbow=[1128,46,53,274,-16], wrist=[888,29,37,288,26];
    flex='elbow';
    limb(arm,skin,[elbow,[1163,49,57,269,-13],[1231,55,63,257,-6],[1290,53,63,247,-3]],bevel);
    limb(lower,skin,[wrist,[928,32,40,288,19],[1047,49,56,283,-6],[1090,49,56,280,-13],elbow],bevel);
    flex=null;
    kit=null;
    limb(hand,skin,[[761,15,41,283,30],[794,19,47,286,32],[838,19,39,288,30],wrist],bevel);
    for(let k=0;k<4;k++){
      const z=2+20*k, y=[718,705,700,707][k];
      limb(hand,skin,[[y,8,8,278,z-6],[y+11,11,10,280,z-4],[733,12,10,280.5,z-1],[746,12,10,281,z],[762,12,10.5,282,z],[786,12,11,283,z]]);
    }
    limb(hand,skin,[[749,10,10,261,74],[769,16,15,263,77],[807,19,19,275,68],[832,14,18,285,49]]);
    // A central ridge runs down the front of each trouser leg.
    kit=long;
    const crease=[[0,1.12],[.67,.81],[1,.24],[.94,-.54],[.54,-.94],[-.54,-.94],[-.94,-.54],[-1,.24],[-.67,.81]];
    flex='knee';   // (27 Dec: the knee and the elbow of the uniform bend as one cloth as well; as stiff pieces they gaped a little at a sharp bend)
    const flatP=[[0,1.02],[.67,.93],[1,.28],[.94,-.54],[.54,-.94],[-.54,-.94],[-.98,-.5],[-1,.55],[-.9,.98]];   // the top of a trouser leg: the outer half as it was; the inner half flat across the front and square down the inside (the profile is turned over for the right leg), so that the two legs close on each other and only a seam is left between them
    const thighTop=rows=>loft(thigh,cotton,rows.map(([y,w,d,x,z])=>{const t=Math.min(1,Math.max(0,(y-600)/140)),k=t*t*(3-2*t);return crease.map(([u,f],i)=>[x*s+s*w*(u+(flatP[i][0]-u)*k),y,z+d*(f+(flatP[i][1]-f)*k)]);}),5,-16);
    thighTop([[482,74,80,88,8],[520,79,86,88,10],[565,75,81,90,8],
      [740,93,106,98,0],[855,97,111,99,0],[945,90,98,95,0]]);
    limb(leg,cotton,[[262,59,65,74,-3],[283,80,85,75,-3],[319,87,86,75,-5],
      [344,75,77,77,-9],[363,80,84,78,-7],[451,71,74,84,5],[473,77,82,86,2],
      [490,71,75,88,8],[523,75,80,88,9]],crease);
    kit='work';   // the working suit's own legs: cut straight, a little slimmer than the jump trousers, with none of their gathers; not tucked in, but hanging to the ankle loose over the leg of the boot, the hem turned in
    thighTop([[482,68,74,88,8],[565,72,80,90,8],[740,88,98,95,1],[833,93,100,96,0],[945,90,96,95,0]]);
    limb(leg,cotton,[[182,52,62,73.5,3],[150,63,77,73.5,4],[190,64,79,74,3],[330,67,78,77,-1],[440,70,76,84,4],[523,73,79,88,9]],crease);
    kit=long;
    flex=null;
    bellows(thigh,s*177,711,5,s*1.39,150,173,40);
    kit='gym'; flex='thigh';
    // Trunks to the upper thigh, a bare leg with the calf at the back of it, a white sock turned down over the shoe.
    limb(thigh,blue,[[752,97,112,100,2],[800,98,113,100,1],[840,98,113,99,0],[880,97,112,99,0],[915,95,108,97,0],[950,88,98,95,0]],oval);
    limb(thigh,blueDark,[[746,98,113,100,2],[758,98.5,113.5,100,2]],oval);
    flex='knee';
    const knee=[503,50,56,88,9];
    limb(thigh,skin,[[470,46,52,87,8],knee,[545,56,62,89,8],[640,67,76,93,4],[740,80,92,98,2],[772,82,94,99,1]],oval);
    limb(leg,skin,[[150,34,41,73,-6],[215,38,47,75,-10],[290,50,61,79,-18],[365,57,68,82,-20],[430,52,62,85,-8],[472,48,55,87,4],knee,[530,50,56,88,9]],oval);
    flex=null;
    limb(leg,white,[[96,37,45,73,-4],[150,38,46,73,-6],[196,40,49,74,-9],[214,43,53,75,-10]],oval);
    limb(leg,0xd6d8d5,[[188,43,53,74.5,-9],[200,46,56,75,-9.5],[222,45,55,75,-11]],oval);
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
    shoe(sole,[[0,48,-66,17],[18,51,-68,20]],bevel);
    shoe(sole,[[0,60,59,187],[15,62,43,191]]);
    shoe(sole,[[12,60,-68,190],[28,62,-69,192]]);
    shoe(hide,[[27,61,-67,191],[35,61,-67,191]]);
    shoe(leather,[[34,58,-65,186],[60,56,-61,180],[75,54,-58,145],[107,46,-53,69],[127,45,-51,51]]);
    shoe(hide,[[34,59,118,190],[59,58,117,185],[72,51,119,168],[79,43,121,144]]);
    kit='gym';
    shoe(leather,[[81,46,-57,69],[124,45,-55,53],[148,47,-56,54],[156,46,-55,53]],oval,leg);   // the service shoe stops at the ankle
    kit=K_LEGS;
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
      for(const u of [-6,6]){
        box(head,0x767979,...at(u,0,1),8,24,3,a);
        box(head,0xdde3e7,...at(u,0,3),7,23,3,a);
      }
    }else{
      add(head,0x264e86,new THREE.CylinderGeometry(18,18,4,16),...at(0,0,1),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,a,0,'YXZ')));
      const silk=0xf8faf7;
      panel(head,silk,[[-12,1],[-10,7],[-5,10],[0,11],[5,10],[10,7],[12,1]].map(
        ([u,v])=>at(u,v,3)),[Math.sin(a)*1.5,0,Math.cos(a)*1.5]);
      for(const u of [-10,0,10]) rod(head,silk,at(u,1,4),at(0,-8,4),.95);
      box(head,silk,...at(0,-10,4),5,5,2,a);
    }
  }
  root.userData.work=true;
  return root;
}
gptSoldier.palette = { cotton: 0x8c7b5a, fold: 0x77684b, seam: 0x5f533b, web: 0x9b9a70, edge: 0x6e6d4b, canvas: 0xa7a67c, brass: 0x625536, hardware: 0x2b2a24, dark: 0x2b2a24, leather: 0x733d26, hide: 0x562e20, sole: 0x322620, skin: 0xce8b62, hair: 0x452e22, olive: 0x545936 };
