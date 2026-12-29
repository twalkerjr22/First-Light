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
  const cloth=(g,rings)=>{const R=fine(rings),m=loft(g,cotton,R,1,1);m.rings=R;return m;};
  const rowAt=(m,y)=>{const i=m.rings.findIndex(r=>Math.abs(r[0][1]-y)<.01);if(i<0)throw new Error('no row at '+y);return i;};
  const joinY=(a,b,y,n)=>joinCloth(a,rowAt(a,y),b,rowAt(b,y),n);
"""+s[i:]
rep("  const shirtBody=(g,rows)=>loft(g,cotton,rows.map(shirtRing),1,1);","  const shirtBody=(g,rows)=>cloth(g,rows.map(shirtRing));")
rep("  joinCloth(lowerShirt,6,upperShirt,2,16);","  joinY(lowerShirt,upperShirt,1320,16);")
rep("  const facing=(g,rows)=>loft(g,cotton,rows.map(([y,z])=>[[-11,y,z-4],[11,y,z-4],[11,y,z+3],[-11,y,z+3]]),-1,1);","  const facing=(g,rows)=>loft(g,cotton,fine(rows.map(([y,z])=>[[-11,y,z-4],[11,y,z-4],[11,y,z+3],[-11,y,z+3]])),-1,1);")
rep("    patch(mid,cotton,breast,[[1202,42,3],[1212,53,4],[1323,53,5]]);","    patch(mid,cotton,breast,[[1202,42,3],[1212,53,4],[1240,53,4.3],[1268,53,4.5],[1296,53,4.8],[1323,53,5]]);")
rep("    const tube=(g,rows)=>loft(g,cotton,rows.map(([y,x,z,w,d])=>\n      oval.map(([u,f])=>[s*x+u*w,y,z+f*d])),1,1);","    const tube=(g,rows)=>cloth(g,rows.map(([y,x,z,w,d])=>\n      oval.map(([u,f])=>[s*x+u*w,y,z+f*d])));")
rep("    joinCloth(sleeveTop,4,sleeveEnd,4,12);","    joinY(sleeveTop,sleeveEnd,1128,12);")
rep("    const waist=loft(hips,cotton,seatRows,1,1);","    const waist=cloth(hips,seatRows);")
rep("    const trouserTop=loft(thigh,cotton,thighRows,1,1);","    const trouserTop=cloth(thigh,thighRows);")
rep("    joinCloth(waist,4,trouserTop,12,16);","    joinY(waist,trouserTop,918,16);")
rep("    const trouserEnd=loft(leg,cotton,shin.map(r=>roundLeg(...r)),1,1);","    const trouserEnd=cloth(leg,shin.map(r=>roundLeg(...r)));")
rep("    joinCloth(trouserTop,4,trouserEnd,7,16);","    joinY(trouserTop,trouserEnd,503,16);")
rep("    patch(hips,cotton,rear,[[897,40,4],[909,54,5],[1005,54,5]]);","    patch(hips,cotton,rear,[[897,40,4],[909,54,5],[918,54,5],[931,54,5],[944,54,5],[963.5,54,5],[983,54,5],[1005,54,5]]);   // (rows at the seat's own rows, so the pocket bends as the seat under it does)")
# ---- M5: the notes at the head
rep("// Drafted by ChatGPT from our prompts (docs/chatgpt) and brought in by tools/gpt-import.py: do not edit by hand, bring in a new draft instead, or the next import undoes it.",
    "// Drafted by ChatGPT from our prompts (docs/chatgpt). Since 27 Dec it is changed by hand as well, so a new draft is never brought in whole: its new pieces are fitted in here (docs/chatgpt/README.md).\n// (28 Dec, late: the working suit and both PT outfits are ChatGPT's second drawing of them, from first-light-smooth-pt.zip. The jump suit, the officer, the web gear, the helmet, the hands and the patch are as they were.)")
rep("flex: a piece that bends across a joint and is not carried stiffly by one bone ('seat', 'thigh', 'knee', 'elbow', 'back': see 08-soldier-figure.js)","flex: a piece that bends across a joint and is not carried stiffly by one bone ('seat', 'thigh', 'knee', 'elbow', 'back', 'leg': see 08-soldier-figure.js)")
open(os.path.join(ROOT, 'src', 'js', '08-gpt-soldier.js'), 'w').write(s)
print('written',len(s))
