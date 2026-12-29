#!/usr/bin/env python3
"""How ChatGPT's return of 28 Dec 2026 (first-light-smooth-pt.zip: the working suit, and both PT outfits drawn again) was fitted into the soldier.

    python3 tools/gpt-fit-05.py <the returned first-light-soldier.html>

Kept as the record of that fitting, and as the pattern for the next one (docs/chatgpt/README.md). It only works on that file: every change is found by its exact
text, and the run stops if one is not found exactly once. It takes the soldier's drawing out of the returned page and writes src/js/08-gpt-soldier.js, with:
  M1  the PT pieces cut half as finely round and two steps between rows, not three (67,000 triangles a man came down to about 26,000)
  M2  our hand kept as the one hand of every outfit (the draft drew a second hand for the PT outfits)
  M3  each new piece marked for the bones it bends with, as 08-soldier-figure.js reads the marks
  M4  our shoulder patch on the working suit's left sleeve
  M6  closer rows wherever a bending piece's rows were more than 28 mm apart, and pockets given the rows of the cloth under them
  M10 officers' rank: the cap's bars and patch marked for who wears them, a lieutenant's gold bar, and rank on the working suit's right collar point
The rule for the seat and legs ('leg': legFx) was added to src/js/08-soldier-figure.js by hand."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page = open(sys.argv[1]).read()
patch = open(os.path.join(ROOT, 'src', 'js', '08-gpt-patch.js')).read()
a = page.index('// THE SOLDIER.'); a = page.index('\n', page.index('// ----', a)) + 1
b = page.index('// ---------------------------------------------------------------------------------------------------------------------\n// The page:')
code = page[a:b]
assert code.startswith(patch), 'the patch file in the returned page is not ours'
s = code[len(patch) + 1:].rstrip('\n') + '\n'
MELD = r"""// ---- One skin where a sleeve leaves the body ----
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
"""
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(a[:70],c)
    s=s.replace(a,b)
# ---- M1: how finely the PT pieces are cut
rep("  const ptOval=(row,n=48,p=.86,fn=null)=>{\n    const [h,w,d,x=0,z=0]=row;",
    "  const PT_FINE=.5, PT_RING=2;   // (28 Dec, Claude: ChatGPT cut the PT kit at 40 to 56 sides and three steps between rows: 67,000 triangles a man against 11,000 before and 21,000 for a man in full field kit. Half the sides and two steps keep the same curves; the smoothness is in the continuous surfaces and their facing, not in the count.)\n  const ptOval=(row,n=48,p=.86,fn=null)=>{\n    n=Math.max(8,2*Math.round(n*PT_FINE/2));\n    const [h,w,d,x=0,z=0]=row;")
rep("function ptSplit(col,rings,parts,steps=3){","function ptSplit(col,rings,parts,steps=2){")
rep("ptSplit(fabric,allRows,pieces,3);","ptSplit(fabric,allRows,pieces,2);")
rep("[1449,35,40,196],[1455,23,27,184],[1458,2,3,175]].map(sleeve),3);","[1449,35,40,196],[1455,23,27,184],[1458,2,3,175]].map(sleeve),2);")
rep("([x,y,z],u,f)=>[x,y-22*Math.max(f,0)**2,z-2])),3);","([x,y,z],u,f)=>[x,y-22*Math.max(f,0)**2,z-2])),2);")
rep("([h,w,b,f])=>circle(36).map(([u,v])=>boot(w*u,h,b+(f-b)*(1+v)/2))),3);","([h,w,b,f])=>circle(18).map(([u,v])=>boot(w*u,h,b+(f-b)*(1+v)/2))),2);")
rep("const outline=gpt_spline(profile,3,true);","const outline=gpt_spline(profile,PT_RING,true);")
rep("u+(ptWaist[i][0]-u)*waistMix,f+(ptWaist[i][1]-f)*waistMix]),3,true);","u+(ptWaist[i][0]-u)*waistMix,f+(ptWaist[i][1]-f)*waistMix]),PT_RING,true);")
rep("const a=(i-6)*Math.PI/24, l=Math.sin(a), m=Math.cos(a);","const a=(i/PT_RING-2)*Math.PI/8, l=Math.sin(a), m=Math.cos(a);")
rep("const cargo=(z,w,h,y=0)=>circle(40).map(","const cargo=(z,w,h,y=0)=>circle(20).map(")
rep("([z,r])=>circle(16).map(([u,f])=>pocketFrame(x+r*u,46+r*f,z))));","([z,r])=>circle(8).map(([u,f])=>pocketFrame(x+r*u,46+r*f,z))));")
rep("const knitRing=r=>ptOval(r,56,.84,","const knitRing=r=>ptOval(r,72,.84,")   # the shirt keeps 36 sides: its hem ripples thirteen times round
rep("      ptLoft(bone,c,rows.map(([y,w,b,f])=>outline.map(([u,v])=>boot(w*u,y,b+(f-b)*(1+v)/2))));","      ptLoft(bone,c,rows.map(([y,w,b,f])=>outline.map(([u,v])=>boot(w*u,y,b+(f-b)*(1+v)/2))),1);")   # narrow bands and the shoes are drawn row by row already
rep("[759,97.5,113],[762,97,112],[763,94,109]].map(([y,w,d])=>cut([y,w,d,99,2,.08])),2);","[759,97.5,113],[762,97,112],[763,94,109]].map(([y,w,d])=>cut([y,w,d,99,2,.08])),1);")
rep("[1265,65,73,252,-4],[1278,65,73,249,-4],[1281,63,71,249,-4]].map(sleeve));","[1265,65,73,252,-4],[1278,65,73,249,-4],[1281,63,71,249,-4]].map(sleeve),1);")
rep("[205,46,56,75,-10],[220,45,55,75,-11],[224,43,53,75,-11],[221,37,45,75,-11]].map(r=>sideRing(r)));","[205,46,56,75,-10],[220,45,55,75,-11],[224,43,53,75,-11],[221,37,45,75,-11]].map(r=>sideRing(r)),1);")
rep("[1052,169,107],[1057,168,106],[1059,165,104],[1058,157,98]].map(r=>ptOval(r,56,.82)));","[1052,169,107],[1057,168,106],[1059,165,104],[1058,157,98]].map(r=>ptOval(r,56,.82)),1);")
# ---- M2: our hand stays the one hand of every outfit
a=s.index("    // The wrist and palm share one tangent across the hand pivot.")
b=s.index("    kit=K_TOP;\n    limb(hand,skin,[[761,15,41,283,30]")
old=s[a:b]
assert 'for(let digit=0;digit<4;digit++)' in old and 'ptSplit(skin,[...palm,...bareArm]' in old and old.count('ptLoft(hand,skin')==2
new='''    // (28 Dec, Claude: ChatGPT's draft drew a second hand here for the two PT outfits, palm and fingers in one skin with the forearm. The hand below is the one the game's
    // grip, the rifle, the litter and the wounded men's poses were all fitted to over 25 to 28 Dec (Troy, of this draft: "I notice chat gpt may be using the older hands? ...
    // make sure all the work we did stays in tact"). So every outfit keeps that one hand, and the bare forearm ends at its wrist ring, closed just inside it.)
    ptSplit(skin,bareArm,[
      [lower,'elbow',0,7,[[876,19,25,288,26]].map(armShape),
        [[1144,41,47,272,-16],[1160,32,36,271,-16],[1171,18,21,270,-16],[1176,2,2,270,-16]].map(armShape)],
      [arm,'elbow',7,12,[[1082,2,2,275,-16],[1089,24,28,275,-16],[1104,38,42,275,-16],[1117,43,49,274,-16]].map(armShape)]
    ]);
    kit=null;
'''
s=s[:a]+new+s[b+len("    kit=K_TOP;\n"):]
# ---- M2b: the bare forearm takes the hand's own outline at the wrist
rep("""    const armShape=r=>sideRing(r,32,.93,([x,y,z],u,f)=>{
      const muscle=Math.exp(-(((y-1210)/46)**2));
      return [x+u*1.5*muscle,y,z+4*muscle*Math.max(f,0)**2];
    });""","""    // (28 Dec, Claude: our hand's top ring is an eight-sided outline (`bevel`), and the old forearm was drawn on the same outline so that wrist and hand met point for point.
    // ChatGPT's forearm is round, so the hand's four corners stood out past it as a step all round the wrist. Over its last 5 cm the forearm now turns from its own round
    // into the hand's outline, and meets it exactly.)
    const outlineAt=(su,cf)=>{let best=1;for(let i=0;i<bevel.length;i++){const [ax,ay]=bevel[i],[bx,by]=bevel[(i+1)%bevel.length],ex=bx-ax,ey=by-ay,den=su*ey-cf*ex;if(Math.abs(den)<1e-9)continue;const k=(ax*ey-ay*ex)/den,t=(ax*cf-ay*su)/den;if(k>0&&t>=-1e-6&&t<=1+1e-6)best=k;}return best;};
    const armShape=r=>sideRing(r,32,.93,([x,y,z],u,f,a)=>{
      const muscle=Math.exp(-(((y-1210)/46)**2));
      const t=Math.min(1,Math.max(0,(940-y)/50)), w=t*t*(3-2*t), k=outlineAt(Math.sin(a),Math.cos(a));
      x+=(r[3]+r[1]*Math.sin(a)*k-x)*w; z+=((r[4]||0)+r[2]*Math.cos(a)*k-z)*w;
      return [x+u*1.5*muscle,y,z+4*muscle*Math.max(f,0)**2];
    });""")
# ---- M3: which bones each new piece bends with (08-soldier-figure.js: flexAt)
rep("  flex='back';\n  const lowerShirt=shirtBody(","  flex=null;   // (the shirt bends with his back as every coat does, by height: the rule for a piece with no mark on the bones of the back. Marked 'back', its lower half went by a different rule from its upper half and the two would part at their join when he hunched)\n  const lowerShirt=shirtBody(")
rep("  kit='work';\n  flex='back';\n  facing(mid,","  kit='work';\n  flex=null;\n  facing(mid,")
rep("    kit='work'; flex='back';\n    const breast=","    kit='work'; flex=null;\n    const breast=")
rep("    const trouserTop=loft(thigh,cotton,thighRows,1,1);","    flex='leg';   // (this piece runs from below the knee to the belt: it bends at the knee, goes with the thigh, and from the fork up passes to the hips exactly as the seat beside it does)\n    const trouserTop=loft(thigh,cotton,thighRows,1,1);\n    flex='knee';")
rep("pieces.push([thigh,short?'thigh':'knee',short?0:9,split,","pieces.push([thigh,'leg',short?0:9,split,")
rep("  kit='work'; flex='seat';\n  facing(hips,","  kit='work'; flex='leg';\n  facing(hips,")
rep("    kit='work'; flex='seat';\n    const hipLine=","    kit='work'; flex='leg';   // (the seat is the tops of the two legs, and bends by the legs' rule: 08-soldier-figure.js, legFx)\n    const hipLine=")
rep("pieces.push([hips,'seat',split,allRows.length-1,rolled]);","pieces.push([hips,'leg',split,allRows.length-1,rolled]);")
# ---- M4: our patch on the working suit's left sleeve
rep("    joinCloth(sleeveTop,4,sleeveEnd,4,12);\n","    joinCloth(sleeveTop,4,sleeveEnd,4,12);\n    // (28 Dec: a photograph of Lt. Winters at Toccoa in these working clothes shows a patch on his left shoulder, so the working suit carries ours as the coat does: docs/uniforms-1942.md)\n    if(s>0) gpt_shoulderPatch((c,pos,nor)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));add(arm,c,geo);},[1,2,3,4,5].map(i=>[[1128,274,-16,51,55],[1180,266,-12,54,57],[1270,251,-4,57,60],[1360,232,0,60,62],[1400,225,0,61,65],[1420,219,0,60,62],[1440,211,0,55,51]].map(([y,x,z,w,d])=>[x+oval[i][0]*w,y,z+oval[i][1]*d])));\n")
rep("    // (the patch and the flag are the jump coat's: the working suit carries neither)\n","    // (the flag is the jump coat's alone; the working suit has the patch on its own sleeve, further down)\n")
# ---- M6: closer rows where the cloth bends, so that a bend is a curve and a pocket stays on its cloth
i=s.index("  const shirtBody=(g,rows)=>loft(g,cotton,rows.map(shirtRing),1,1);")
s=s[:i]+"""  // (28 Dec, Claude: ChatGPT's rows are up to 8 cm apart, which is right for a man standing. Our men bend: between two rows the cloth is a straight strip, so a bent back, hip or
  // elbow came out in a few flat facets, and a pocket, which has rows of its own, sank into the seat in a deep squat and showed as torn strips. A piece that bends is cut again
  // wherever its rows are more than 28 mm apart. The new rows lie exactly on the old surface, so the man standing is ChatGPT's drawing to the millimetre. Each piece keeps its
  // rows, so that two pieces are joined at a height and not at a row number.)
  const fine=(rings,gap=28)=>{const out=[rings[0]];for(let i=1;i<rings.length;i++){const a=rings[i-1],b=rings[i],n=Math.ceil(Math.abs(b[0][1]-a[0][1])/gap);for(let k=1;k<n;k++)out.push(a.map((p,j)=>p.map((q,c)=>q+(b[j][c]-q)*k/n)));out.push(b);}return out;};
  const twice=r=>r.flatMap((p,i)=>[p,p.map((q,c)=>(q+r[(i+1)%r.length][c])/2)]);   // (a ring with a point added half way along each side: the same outline, cut twice as finely, for the pieces that meet at the shoulder)
  const cloth=(g,rings,x2=false)=>{const R=fine(x2?rings.map(twice):rings),m=loft(g,cotton,R,1,1);m.rings=R;return m;};
  const rowAt=(m,y)=>{const i=m.rings.findIndex(r=>Math.abs(r[0][1]-y)<.01);if(i<0)throw new Error('no row at '+y);return i;};
  const joinY=(a,b,y)=>{if(a.rings[0].length!==b.rings[0].length)throw new Error('rings differ');joinCloth(a,rowAt(a,y),b,rowAt(b,y),a.rings[0].length);};
"""+s[i:]
rep("  const shirtBody=(g,rows)=>loft(g,cotton,rows.map(shirtRing),1,1);","  const shirtBody=(g,rows)=>cloth(g,rows.map(shirtRing),true);")
rep("  joinCloth(lowerShirt,6,upperShirt,2,16);","  joinY(lowerShirt,upperShirt,1320,16);")
rep("  const facing=(g,rows)=>loft(g,cotton,rows.map(([y,z])=>[[-11,y,z-4],[11,y,z-4],[11,y,z+3],[-11,y,z+3]]),-1,1);","  const facing=(g,rows)=>loft(g,cotton,fine(rows.map(([y,z])=>[[-11,y,z-4],[11,y,z-4],[11,y,z+3],[-11,y,z+3]])),-1,1);")
rep("    patch(mid,cotton,breast,[[1202,42,3],[1212,53,4],[1323,53,5]]);","    patch(mid,cotton,breast,[[1202,42,3],[1212,53,4],[1240,53,4.3],[1268,53,4.5],[1296,53,4.8],[1323,53,5]]);")
rep("    const tube=(g,rows)=>loft(g,cotton,rows.map(([y,x,z,w,d])=>\n      oval.map(([u,f])=>[s*x+u*w,y,z+f*d])),1,1);","    const tube=(g,rows)=>cloth(g,rows.map(([y,x,z,w,d])=>\n      oval.map(([u,f])=>[s*x+u*w,y,z+f*d])),true);")
rep("    joinCloth(sleeveTop,4,sleeveEnd,4,12);","    joinY(sleeveTop,sleeveEnd,1128,12);")
rep("    const waist=loft(hips,cotton,seatRows,1,1);","    const waist=cloth(hips,seatRows);")
rep("    const trouserTop=loft(thigh,cotton,thighRows,1,1);","    const trouserTop=cloth(thigh,thighRows);")
rep("    joinCloth(waist,4,trouserTop,12,16);","    joinY(waist,trouserTop,918,16);")
rep("    const trouserEnd=loft(leg,cotton,shin.map(r=>roundLeg(...r)),1,1);","    const trouserEnd=cloth(leg,shin.map(r=>roundLeg(...r)));")
rep("    joinCloth(trouserTop,4,trouserEnd,7,16);","    joinY(trouserTop,trouserEnd,503,16);")
rep("    patch(hips,cotton,rear,[[897,40,4],[909,54,5],[1005,54,5]]);","    patch(hips,cotton,rear,[[897,40,4],[909,54,5],[918,54,5],[931,54,5],[944,54,5],[963.5,54,5],[983,54,5],[1005,54,5]]);   // (rows at the seat's own rows, so the pocket bends as the seat under it does)")
# ---- M7: the sleeve, the cap of the shoulder and the body shaded as one surface where they meet
rep("  let kit=null, flex=null;","  let kit=null, flex=null, meld=null;")
rep("    if(flex) m.userData.flex=flex;","    if(flex) m.userData.flex=flex;\n    if(meld) m.userData.meld=meld;   // (a part of the body's one skin of cloth: see gpt_meld)")
rep("  const lowerShirt=shirtBody(","  meld='T';\n  const lowerShirt=shirtBody(")
rep("  joinY(lowerShirt,upperShirt,1320,16);","  joinY(lowerShirt,upperShirt,1320,16);\n  meld=null;")
rep("    tube(shoulder,[[1347,171,0,2,2],","    meld='C'+s; tube(shoulder,[[1347,171,0,2,2],")
rep("    kit='work'; flex='elbow';\n    const sleeveTop=tube(arm,","    kit='work'; flex='elbow'; meld='S'+s;\n    const sleeveTop=tube(arm,")
rep("    const sleeveEnd=tube(lower,","    meld=null;\n    const sleeveEnd=tube(lower,")
rep("  ptSplit(white,yoke(jersey),[","  meld='T';\n  ptSplit(white,yoke(jersey),[")
rep("  ]);\n  ptLoft(neck,knit,","  ]);\n  meld=null;\n  ptLoft(neck,knit,")
rep("    ptLoft(shoulder,white,[[1353,5,5,167],","    meld='C'+s; ptLoft(shoulder,white,[[1353,5,5,167],")
rep("    flex='elbow';\n    ptLoft(arm,white,[[1266,62,70,251,-4],","    flex='elbow'; meld='S'+s;\n    ptLoft(arm,white,[[1266,62,70,251,-4],")
rep("[1449,35,40,196],[1455,23,27,184],[1458,2,3,175]].map(sleeve),2);","[1449,35,40,196],[1455,23,27,184],[1458,2,3,175]].map(sleeve),2);\n    meld=null;")
rep("  root.userData.work=true;","  { const sets={}; root.traverse(m=>{ if(m.isMesh&&m.userData.meld){ const k=JSON.stringify(m.userData.kits||m.userData.kit), S=sets[k]=sets[k]||{}; (S[m.userData.meld]=S[m.userData.meld]||[]).push(m); } }); for(const k in sets) gpt_meld(Object.values(sets[k])); }\n  root.userData.work=true;")
rep("function gptSoldier(){",MELD+"function gptSoldier(){")
# ---- M8 (29 Dec): the jump trousers as one pair of trousers
rep("  kit=coat; form(hips,cotton,[[854,141,84],[904,185,110],[990,174,104]],torso);","  kit=coat;   // (29 Dec: the jump trousers had a block here for the hips, two leg tubes pushed up into it, and a wedge between the legs. They are a pair of trousers now, drawn with the working suit's: see 'the jump trousers as a pair' below)")
i=s.index("  flex='seat'; loft(hips,cotton,fork([[857,170,80,90],[874,176,86,100]]));"); j=s.index("\n",i); s=s[:i]+"  flex=null;"+s[j:]
rep("    thighTop([[482,74,80,88,8],[520,79,86,88,10],[565,75,81,90,8],\n      [740,93,106,98,0],[855,97,111,99,0],[945,90,98,95,0]]);\n","")
rep("    const waist=cloth(hips,seatRows);","    kit=K_TOP;   // (the seat is the jump trousers' as well as the working suit's)\n    const waist=cloth(hips,seatRows);\n    kit='work';")
i=s.index("    joinY(trouserTop,trouserEnd,503"); j=s.index("\n",i)+1
s=s[:j]+"""    // The jump trousers as a pair (29 Dec; Troy, with two wounded men lying with a knee up and a wedge of cloth standing between their legs, and a photograph of a plain pair of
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
    joinY(waist,cloth(thigh,jumpRows),918);
"""+s[j:]
# ---- M9 (29 Dec): the legs are round where they part, so the cloth between them lies back in the fork
rep("    kit=K_TOP;   // (the seat is the jump trousers' as well as the working suit's)\n","""    // (29 Dec: below the fork the inside front of each leg was a square corner, so the two legs made one flat front right down to mid thigh. With the legs apart the cloth that
    // joins them stood between the thighs as a flat tab at the very front. A thigh is round: from 0.87 m down the inside front of each leg now turns back, so the join lies
    // back in the fork between the thighs, and a man standing shows two legs parting below the fly as a pair of trousers does.)
    const groove=ring=>{const y=ring[0][1],g=(t=>t<=0?0:t>=1?1:t*t*(3-2*t))((870-y)/60)*(t=>t<=0?0:t>=1?1:t*t*(3-2*t))((y-640)/80);if(g>0){ring[0]=[ring[0][0]+s*7*g,y,ring[0][2]*(1-.42*g)];ring[1]=[ring[1][0],y,ring[1][2]*(1-.12*g)];ring[15]=[ring[15][0],y,ring[15][2]*(1-.5*g)];}return ring;};
    kit=K_TOP;   // (the seat is the jump trousers' as well as the working suit's)\n""")
rep("    const trouserTop=cloth(thigh,thighRows);","    const trouserTop=cloth(thigh,thighRows.map(groove));")
rep("    joinY(waist,cloth(thigh,jumpRows),918);","    joinY(waist,cloth(thigh,jumpRows.map(groove)),918);")
# ---- M10 (29 Dec): officers' rank. The cap's two silver bars are a captain's: marked so, a lieutenant's one gold bar added beside them, and the parachute patch marked as a
# qualified jumper's. On the working suit the rank is pinned to the wearer's right collar point. 08-soldier-figure.js picks the pieces for each officer by these marks.
rep("""    if(s===1){
      for(const u of [-6,6]){
        box(head,0x767979,...at(u,0,1),8,24,3,a);
        box(head,0xdde3e7,...at(u,0,3),7,23,3,a);
      }
    }else{
""","""    if(s===1){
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
""")
rep("""      box(head,silk,...at(0,-10,4),5,5,2,a);
    }
""","""      box(head,silk,...at(0,-10,4),5,5,2,a);
      head.children.slice(w0).forEach(m=>m.userData.wings=true);   // (29 Dec) the parachute patch is a qualified jumper's: Capt. Rourke has it, Lt. Mercer not until he has made his jumps
    }
""")
rep("""    panel(chest,cotton,leaf.map(([x,y,z])=>[x,y,z+4]),[0,0,3.5]);
""","""    panel(chest,cotton,leaf.map(([x,y,z])=>[x,y,z+4]),[0,0,3.5]);
    if(s===-1){   // (29 Dec) an officer's rank on the right collar point of the working suit, which has no shoulder loops to carry it (docs/uniforms-1942.md). Drawn a little bold, as small things are here.
      kit='work';
      const zc=(x,y)=>1089.4-.1093*x-.686*y+8.6, bar=(x0,x1,col,dz)=>panel(chest,col,[[x0,1450],[x1,1450],[x1,1476],[x0,1476]].map(([x,y])=>[-x,y,zc(x,y)+dz]),[0,0,1.6]);
      let r0=chest.children.length; bar(36.5,48.5,0x8a6a2a,0); bar(37.3,47.7,0xdcb44e,1.4); chest.children.slice(r0).forEach(m=>m.userData.rank='lt');
      r0=chest.children.length; for(const x0 of [32,44]){bar(x0,x0+9,0x767979,0);bar(x0+.7,x0+8.3,0xdde3e7,1.4);} chest.children.slice(r0).forEach(m=>m.userData.rank='capt');
      kit=K_TOP;
    }
""")
# ---- M5: the notes at the head
rep("// Drafted by ChatGPT from our prompts (docs/chatgpt) and brought in by tools/gpt-import.py: do not edit by hand, bring in a new draft instead, or the next import undoes it.",
    "// Drafted by ChatGPT from our prompts (docs/chatgpt). Since 27 Dec it is changed by hand as well, so a new draft is never brought in whole: its new pieces are fitted in here (docs/chatgpt/README.md).\n// (28 Dec, late: the working suit and both PT outfits are ChatGPT's second drawing of them, from first-light-smooth-pt.zip. The jump suit, the officer, the web gear, the helmet, the hands and the patch are as they were.)")
rep("flex: a piece that bends across a joint and is not carried stiffly by one bone ('seat', 'thigh', 'knee', 'elbow', 'back': see 08-soldier-figure.js)","flex: a piece that bends across a joint and is not carried stiffly by one bone ('seat', 'thigh', 'knee', 'elbow', 'back', 'leg': see 08-soldier-figure.js)")
open(os.path.join(ROOT, 'src', 'js', '08-gpt-soldier.js'), 'w').write(s)
print('written',len(s))
