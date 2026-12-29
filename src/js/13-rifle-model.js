// U.S. Rifle, Caliber .30, M1, as ChatGPT drew it from docs/chatgpt/prompt-06-m1-rifle.txt (29 Dec; Troy: "we need to make our guns look better. Can you generate a ChatGPT prompt for it?",
// then "Here is the gun from ChatGPT"). buildRifle() below is its function exactly as returned (docs/chatgpt/return-06-m1-rifle.html holds the whole page): millimetres, barrel along -Z,
// the operating rod's handle on +X, the sight line at Y = 88, the rear aperture at Z = +78, the front blade at Z = -668, the butt plate at Z = +446. About 7,600 triangles.
// garand() (13-rifle-canteen.js) is what the game calls: it turns this into one painted mesh in metres, built once and shared by every rifle in the game.
function buildRifle(){
  const walnut=0x79432d, walnut2=0x965432, park=0x414b48, steel=0x687473,
        bolt=0x899392, sling=0x895132, brass=0xd7a854, mark=0xfffae4;
  const colors={walnut,walnut2,park,steel,bolt,sling,brass,mark};
  const TAU=Math.PI*2;
  const group=new THREE.Group();
  group.name='M1 Garand';
  const buffers=new Map(Object.values(colors).map(c=>[c,{pos:[],idx:[]}]));
  const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(TAU*i/n,i));
  const pow=(x,e)=>Math.sign(x)*Math.abs(x)**e;
  const oval=(n,e=1)=>ring(n,a=>[pow(Math.cos(a),e),pow(Math.sin(a),e)]);
  // Each profile winds counterclockwise as viewed from the positive axis.
  const frame=(axis,h,x,y)=>axis==='z'?[x,y,h]:axis==='x'?[h,x,y]:[y,h,x];
  function skin(c,rows,close=true,loop=false){
    const {pos,idx}=buffers.get(c), start=pos.length/3, n=rows[0].length;
    for(const row of rows) for(const point of row)pos.push(...point);
    for(let j=0;j<rows.length-(loop?0:1);j++){
      const a=start+j*n,b=start+((j+1)%rows.length)*n;
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        idx.push(a+i,a+k,b+k,a+i,b+k,b+i);
      }
    }
    if(close&&!loop) for(const end of [0,1]){
      const row=rows[end?rows.length-1:0],o=pos.length/3;
      for(const p of row)pos.push(...p);
      for(let i=1;i<n-1;i++)idx.push(o,o+i+1-end,o+i+end);
    }
  }
  // [station, width radius, height radius, vertical offset, horizontal offset]
  function loft(c,axis,rows,profile=oval(12,.64),loop=false){
    skin(c,rows.map(([h,w,d,y=0,x=0])=>profile.map(([u,v])=>frame(axis,h,x+w*u,y+d*v))),!loop,loop);
  }
  function rod(c,axis,x,y,a,b,r,n=12,bevel=0){
    const rows=bevel?[[a,r-bevel],[a+bevel,r],[b-bevel,r],[b,r-bevel]]:[[a,r],[b,r]];
    loft(c,axis,rows.map(([h,w])=>[h,w,w,y,x]),oval(n));
  }
  function tube(c,axis,x,y,rows,n=12){
    loft(c,axis,rows.map(([h,r])=>[h,r,r,y,x]),oval(n),true);
  }
  // Silhouette plates, including concave profiles. Separate flat end normals.
  function plate(c,axis,a,b,outline){
    let p=outline.map(q=>new THREE.Vector2(...q));
    if(THREE.ShapeUtils.isClockWise(p))p.reverse();
    skin(c,[a,b].map(h=>p.map(q=>frame(axis,h,q.x,q.y))),false);
    const {pos,idx}=buffers.get(c);
    const faces=THREE.ShapeUtils.triangulateShape(p,[]);
    for(const h of [a,b]){
      const o=pos.length/3;
      for(const q of p)pos.push(...frame(axis,h,q.x,q.y));
      for(const [i,j,k] of faces)idx.push(o+i,o+(h===a?k:j),o+(h===a?j:k));
    }
  }
  // A strip along a path in the YZ plane. Width runs across the rifle.
  function strip(c,path,w,t,x=0,profile=oval(8,.32)){
    skin(c,path.map(([z,y],i)=>{
      const p=path[Math.max(i-1,0)],q=path[Math.min(i+1,path.length-1)];
      const dz=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dz,dy);
      return profile.map(([u,v])=>[x+u*w,y+v*t*dz/l,z-v*t*dy/l]);
    }));
  }
  // Butt, comb, wrist, belly and fore-end are a single continuous stock.
  const stock=[[ -408,19,13,-22],[-399,22,15,-25],[-380,23,17,-33],
    [-365,23.5,17,-37],[-285,24,17,-37],[-200,25,17,-37],[-147,26,17,-41],
    [-101,27,17,-49],[-82,27.5,17,-49],[-65,27,17,-46],[-25,26.5,17,-44],
    [24,26,17,-41],[58,25,17,-38],[78,23,15,-37],[96,21.5,10,-40],
    [115,20.5,3,-49],[132,20.7,-5,-66],[144,21.5,-12,-84],
    [153,22,-15,-89],[171,22,-14,-86],[187,22,-10,-81],
    [206,22,-8,-80],[234,22.5,-9,-87],[330,24,-13,-120],
    [420,25,-17,-149],[437,25,-19,-150],[440,24,-21,-148]];
  const wood=oval(16,.70);
  skin(walnut,stock.map(([z,w,hi,lo])=>wood.map(([u,v])=>[
    u*w*(1-.08*v), (hi+lo+(hi-lo)*v)/2, z-Math.max(0,z-330)*.043*(1-v)])));
  const plateProfile=oval(16,.73);
  skin(park,[[437,25,65],[441,26,66],[446,25,64]].map(([z,w,d])=>
    plateProfile.map(([x,y])=>[x*w,-84+y*d,z-4.5*(1-y)])));
  // Trap lid and hinge on the tilted butt plate.
  skin(steel,[[441,16],[443,16.5],[444,15]].map(([z,r])=>oval(12).map(([x,y])=>[r*x,-86+r*y,z+y*1.14])));
  rod(park,'x',-69,443,-10,10,2.6,8);
  // The barrel is 610 mm long. A recessed dark well leaves the muzzle rim visible.
  rod(park,'z',0,36,-699,-100,10);
  tube(park,'z',0,36,[[-710,8.6],[-708.6,10],[-695,10],[-695,5],[-710,5]]);
  // The two independently rounded wooden handguards.
  const crown=[[1,0],[.97,.54],[.77,.83],[.4,.97],[0,1],[-.4,.97],[-.77,.83],
    [-.97,.54],[-1,0],[-.95,-.83],[-.78,-1],[.78,-1],[.95,-.83]];
  loft(walnut2,'z',[[-403,20,17,37],[-398,22,19,36],[-349,23,19.5,36.5],
    [-198,24,20,37],[-146,24,20,37],[-135,23,19,36],[-128,21,17,35]],crown);
  loft(walnut2,'z',[[-603,19.5,20,31],[-598,22,23,31],[-574,23,24,31],
    [-431,23.5,24.5,31],[-416,23,24,31],[-410,21,22,31]],oval(14,.84));
  loft(park,'z',[[-418,23,25,31],[-415,24.5,26,31],[-403,25,26,31],[-400,24,25,31]],oval(14,.81));
  loft(park,'z',[[-410,20,20,0],[-407,23,24,-1],[-397,23.5,25,-1],[-395,22,24,-1]]);
  loft(park,'z',[[-610,19,22,31],[-608,22.5,24,31],[-599,23,24,31],[-597,22,23,31]],oval(12,.82));
  loft(park,'z',[[-212,24.3,20.5,37],[-204,24.3,20.5,37]],crown);
  // Receiver bed, curved heel, rails and recessed clip opening.
  const rounded=oval(12,.48);
  loft(park,'z',[[-122,22,8,23],[-105,25,9,24],[-61,25,7,22],
    [25,25,7,22],[69,24,10,24],[82,23,11,21],[92,21,9,17],[99,17,6,12]],rounded);
  loft(park,'z',[[18,23,9,34],[27,25,12,35],[56,25,12,35],
    [74,24,10,34],[89,21,10,26],[96,19,8,20],[99,14,5,15]],oval(12,.65));
  for(const s of [-1,1]){
    loft(park,'z',[[-117,4.5,10,32,19*s],[-100,5,11,33,20*s],
      [-31,4,8,31,21*s],[14,4,9,32,21*s],[28,5,10,34,20*s]],oval(8,.49));
  }
  loft(park,'z',[[-136,24,20,37],[-132,25,21,37],[-110,25,20,36],[-101,24,15,34]],crown);
  loft(bolt,'z',[[-109,15,11,39],[-98,17,13,39],[-83,17,12,39],
    [-54,15,10,38],[-43,14,8,38],[-33,9,5,36]],crown);
  for(const s of [-1,1]){
    loft(bolt,'z',[[-103,5,5,40,18*s],[-100,6,7,40,18*s],[-87,6,7,40,18*s],[-82,4,4,40,18*s]],oval(8,.5));
  }
  loft(steel,'z',[[-42,8,3,33],[-21,9,3,33],[10,11,3,33],[22,14,5,35]],oval(8,.51));
  // Left clip latch and swept right-side operating handle.
  plate(park,'x',-29,-23,[[19,-67],[27,-72],[35,-69],[38,-58],[31,-31],[31,-6],[25,5],[20,2]]);
  rod(steel,'x',27,-57,-30,-28,5.3,10);
  loft(park,'z',[[-596,7,6,17,5],[-422,8,7,16,11],[-397,7,6,17,16],
    [-282,7,6,19,19],[-256,6,8,23,22],[-229,5,8,25,23],
    [-88,5,8,25,23],[-66,5,10,27,24],[-51,4,9,27,23]],oval(8,.51));
  loft(park,'x',[[20,11,20,-68,32],[27,13,22,-68,34],[32,10,18,-66,38],
    [36,7,13,-65,44],[41,6,13,-62,48],[47,7,14,-59,50],
    [52,8,14,-57,50],[55,6,11,-57,50]],oval(10,.78));
  // Trigger housing, loop, curved trigger and safety tab.
  loft(park,'z',[[-90,14,3,-48],[-83,18,5,-48],[-18,18,5,-44],
    [6,14,4,-42],[53,11,4,-38],[62,9,3,-36]],oval(8,.47));
  strip(park,[[58,-37],[54,-46],[50,-56],[46,-65],[40,-70],[33,-72],[13,-72],
    [5,-70],[-1,-65],[-5,-57],[-7,-45]],6.5,2.5);
  strip(park,[[30,-41],[32,-48],[32,-54],[29,-61],[24,-66],[20,-67]],3.2,2);
  plate(park,'x',-3,3,[[-46,-5],[-47,6],[-53,7],[-61,2],[-58,-2]]);
  // Lower metalwork and muzzle.
  rod(park,'z',0,15,-689,-597,11.8,12,1.8);
  rod(park,'z',0,15,-706,-688,12.4,12,1);
  rod(park,'z',0,36,-702,-687,12,12,1);
  loft(park,'z',[[-698,12,19,25],[-689,12,19,25]],oval(10,.65));
  rod(steel,'z',0,15,-708.85,-704,9,12,1);
  // Split the screw face around its recessed slot.
  for(const s of [-1,1])plate(park,'z',-710,-708.6,[[0,1.4],[7.8,1.4],[6.7,4.2],[4,7],[0,8],[-4,7],[-6.7,4.2],[-7.8,1.4]].map(([x,y])=>[x,15+s*y]));
  plate(park,'x',-8,8,[[6,-659],[-3,-659],[-4,-653],[-4,-641],[0,-640],[1,-633],[7,-632]]);
  // Front blade and flared guard wings.
  rod(park,'z',0,36,-681,-655,13,12,1);
  loft(park,'y',[[43,13,11,-0,-668],[51,13,13,0,-668],[56,12,13,0,-668],
    [58,10,11,0,-668]],oval(8,.38));
  plate(park,'z',-673,-663,[[-3.3,56],[3.3,56],[1.85,88],[-1.85,88]]);
  for(const s of [-1,1])loft(park,'y',[[53,12,2.6,10*s,-668],[68,10,2.4,11*s,-668],
    [80,9,2.3,13*s,-668],[90,7,2.2,17*s,-668],[93,4,1.8,18*s,-668]],oval(8,.55));
  // Rear sight. All the light steel elements use the same finish.
  loft(steel,'z',[[10,14,4,46],[16,21,7,48],[38,23,9,49],[65,23,8,48],
    [73,19,7,46],[79,16,5,44]],rounded);
  for(const s of [-1,1]){
    const a=s<0?-21:12;
    plate(steel,'x',a,a+9,[[47,16],[53,15],[57,22],[63,31],[68,35],[73,43],[75,50],
      [74,56],[70,62],[64,66],[54,69],[48,74],[44,69]]);
  }
  rod(park,'x',57,50,-25,25,8,12);
  // Tangent-oriented teeth on both dial rims, with dished end faces.
  for(const s of [-1,1]){
    const dial=[[20,14],[22,17],[29,17],[31,15],[31,10],[30,9],[30,1]];
    if(s<0)dial.reverse();
    skin(steel,dial.map(([h,r])=>ring(32,(a,i)=>{
      const d=r===17&&i%2?15.6:r;
      return [s*h,57+d*Math.cos(a),50+d*Math.sin(a)];
    })));
    rod(park,'x',57,50,s<0?-32:29,s<0?-29:32,6,10,.75);
    rod(steel,'x',57,50,s<0?-33:31,s<0?-31:33,3,8);
  }
  // The sloping range leaf is visible from behind.
  loft(park,'y',[[44,4,13,0,77],[50,4,14,0,75],[62,4,11,0,70],
    [70,4,9,0,67],[73,3,8,0,66]],oval(8,.48));
  for(let i=0;i<6;i++){
    const y=48+i*3.25, z=80.6-(y-49)*.417;
    const w=i%2?3.6:6.3;
    plate(mark,'z',z-.85,z,[[-w,y-.56],[w,y-.56],[w,y+.56],[-w,y+.56]]);
  }
  loft(steel,'y',[[56,4,6,0,65],[68,5,4,0,66],[76,5,5,0,75],[82,4,5,0,78]],oval(8,.5));
  // A genuine open peephole. Both the inner and outer walls are front-facing.
  tube(steel,'z',0,88,[[74,8.6],[75,9.6],[81,9.6],[82,8.6],[82,5.5],[81,4.55],[75,4.55],[74,5.5]],32);
  // Bent wire swivels. The bottom rails carry the folded leather.
  function swivel(z,y,w,h){
    rod(park,'x',y,z,-w,w,3.1,8);
    rod(park,'x',y-h,z,-w,w,2.2,8);
    for(const x of [-w,w])rod(park,'y',z,x,y-h,y,2.15,8);
  }
  swivel(-404,-24,16,13);
  swivel(354,-128,16,14);
  swivel(-620,6,12,14);
  const strap=[[-379,-38],[-397,-33],[-404,-33],[-408,-36],[-407,-40],
    [-401,-42],[-348,-51],[-166,-79],[16,-105],[193,-129],[317,-144],
    [353,-146],[358,-144],[358,-140],[354,-138],[330,-137],[241,-127],[151,-117]];
  const leather=[[1,.72],[.89,1],[-.89,1],[-1,.72],[-1,-.72],[-.89,-1],[.89,-1],[1,-.72]];
  strip(sling,strap,13.7,1.95,0,leather);
  strip(sling,[[-384,-37],[-341,-44],[-211,-63],[-95,-79],[58,-101],[155,-115],
    [162,-119],[160,-124],[149,-127],[77,-118],[-68,-98],[-150,-86]],13.5,1.9,0,leather);
  for(const [z,y] of [[-313,-49],[-216,-64],[120,-114],[298,-137]]){
    strip(sling,[[z-7,y-1],[z+7,y-3]],15.4,8.1,0,oval(8,.33));
  }
  for(const [z,y] of [[-150,-86],[151,-118]]){
    strip(brass,[[z-8,y+1],[z+6,y-1]],13.6,2.6);
    for(const x of [-8,8])strip(brass,[[z-3,y],[z-11,y+1],[z-14,y+4],[z-12,y+9],[z-7,y+10]],2,1.55,x,oval(4));
  }
  // Exactly one indexed mesh per colour. No material groups or hidden textures.
  for(const [name,c] of Object.entries(colors)){
    const {pos,idx}=buffers.get(c),geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const metal=[park,steel,bolt,brass].includes(c);
    const material=new THREE.MeshStandardMaterial({color:c,metalness:metal ? .27 : 0,
      roughness:metal ? .44 : .68,side:THREE.FrontSide});
    const m=new THREE.Mesh(geo,material);
    m.name=material.name=name;
    m.castShadow=true;
    m.receiveShadow=true;
    group.add(m);
  }
  return group;
}
buildRifle.HOLD={left:[0,-37,-280],right:[0,-23,115]};
