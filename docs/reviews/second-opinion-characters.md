# Second opinion: the characters (written by someone who had never seen the game)

Sources: `style-target-from-troy.jpg`, `faces_before_named.jpg`, `faces_before_others.jpg`, one full-figure picture I took
at noon (`/home/claude/fl-play/tests/.out/s_fig_front.jpg`), and the numbers in `08-soldier-figure.js`, `09-men.js`,
`09-eyes.js`. Pixel measurements are rough (give or take 10 %). We take principles from the target only.

## The short answer

Our men read as "silly, goofy" for three reasons, in this order:

1. **The face is a sticker on an egg.** The head is a smooth lathe-turned tube (`tube(... A.head, { n: 16 })`) with a
   cone nose stuck on. Eyes, brows and mouth are flat paint on that curve. Nothing is carved: no brow shelf, no eye
   sockets, no cheekbone or jaw plane, no lips. The target is the opposite: the face is modelled in a few hard planes
   and the paint only finishes it.
2. **The painted features are cartoon signs.** Wide white ovals with a whole round iris and a white sparkle, brows
   floating high above them, a very wide single-line mouth that curves up at the corners by default (a faint smile on
   every man), red cheek spots. Each of these is a classic "friendly cartoon" cue. The target has narrow lidded eyes
   under a low, heavy brow, a small firm mouth, and no blush.
3. **The figure is a toy soldier.** About 5.7 heads tall with the helmet, shoulders about 0.35 of his height, hands at
   1.3 times life, a helmet 30 cm wide. The target is about 7.5 heads tall, lean, long-limbed, with a small head on a
   visible neck. A big head on a stocky body reads as comic whatever the face does.

On top of that the whole man sits in one pale yellow value range (measured in the golden-hour picture: jacket
`#c49551` to `#f8e2b1`, lit face `#fcd997`, nose `#ed9c5a`, helmet `#af914b`), so there are no strong light-and-shadow
shapes and the bright orange nose becomes the centre of the face.

## Measurements: target against ours

| | Target (rough) | Ours today | Where it is set |
|---|---|---|---|
| Height in heads | about 7.5 | about 6.3 bare, 5.7 with helmet | head rings span y -0.03..0.255 (28.5 cm tall); helmet to 0.362 |
| Head width | 0.085 of height (about 15 cm) | 20 cm (`w: 0.1` at y 0.135..0.17) | head `tube` rings |
| Jaw width at mouth level / widest width | about 0.70, then a sharp taper to a chin about 0.40 | 0.86 (`w: 0.086` at y 0.05), chin 0.58 | same rings: this is the egg |
| Shoulder width | 0.22 of height | about 0.35 to 0.40 (chest `w: 0.282` = 56 cm across, plus arms `w: 0.114`) | torso and arm `tube` rings |
| Waist | 0.12 of height | 0.22 to 0.24 (`w: 0.2`..`0.222`) | torso rings |
| Neck | half the head's width, a quarter of a head tall, in view | 13 cm wide, hidden in a funnel collar (`w: 0.142` to `0.075`) | neck and `A.collar` tubes |
| Hands | 0.75 of a face tall | `HS = 1.3` (30 % over life) | `HS` |
| Helmet width / head width | about 1.2 for a real steel pot | 1.5 (`w: 0.15` against 0.1), dome 19 cm tall above its rim | helmet `tube` |
| Eye shape (width : height) | 3 : 1, flat top edge | 1.8 : 1 oval (`ew 11`, `eh 6`) | `face()` in `paintTrooper` |
| Eye spacing (gap between eyes / one eye's width) | 1.0 | 1.45 (`eyeGap 27` = 38 degrees round the curve each side) | `eg` |
| Iris | fills the eye's height, top third cut off by the lid, no white above or below | whole circle floating in white, white sparkle dot | the three `g.arc` calls |
| Brow to eye | touching: the brow is the eye's top edge | about 20 px (2.5 cm) of bare skin between (brow at `Y(0.6..0.635)`, eye at `Y(0.525)`) | brow `line` |
| Mouth width | about 1.5 eye widths, 0.36 of the face | 42 px = about 9 cm, over half the face (`mw 21`, range 18..24.5) | mouth `line` |
| Mouth line | level or corners down, modelled lips with a shadow under the lower lip | one line with the corners 2 px ABOVE the centre by default: a smile (`Y(0.21)` corners, `Y(0.2)` centre) | mouth `line` |
| Chin to mouth | a quarter of the head: a long firm chin | about a quarter, fine | no change |

## What to change, most helpful first

### 1. Eyes (the biggest single cause of "goofy")
- Shape: a narrow almond with a flat upper edge, 3 : 1. `eh` default 6 -> 4; random range `rng(4.6, 7)` -> `rng(3.4, 4.6)`.
  Nobody above 4.8 (Avery is 7.2, Hollis 6.8, Brennan 6.2: these three are the most cartoon faces on the sheet; keep
  them "younger" with a lighter brow and softer jaw instead of bigger eyes).
- Iris: radius about 1.15 x `eh` so it is cut by both lids, drawn only inside the eye's outline (clip to the almond),
  and shifted up about 1 px under the lid. Never a full circle in white.
- Remove the white sparkle (`g.arc(... 1.3 ...)` in `#fff`). It is the most toy-like mark on the face.
- The white is not white: `#efe9dc` -> about `#b9b2a2`, darker toward the top (the lid and brow shade it). In the target
  the "whites" are a mid grey-beige, darker than the lit skin.
- Upper lid: one thick dark angular stroke (4 to 5 px), heaviest at the outer third, sitting ON the eye. Add a thin
  skin-dark line for the lower lid along the outer half only.
- Spacing: `eg` default 27 -> 22, range `rng(25, 29.6)` -> `rng(20.5, 23.5)`. At 27 each eye is 38 degrees round the
  head, so from the front they are foreshortened and wall-eyed, and from three-quarters the far eye slides off the
  side. `eyeFrames()` in `09-eyes.js` reads the same `eyeGap/eyeW/eyeH`, so the lids follow by themselves; its fixed
  height `0.1385` must follow if the eye line moves.

### 2. Brow: carve it, lower it, straighten it
- Geometry: a real overhang. Today `brow` is a morph of 9 mm at most (`put(4, ...)`), zero on an average man. Build it
  into the base head for everyone: a ridge standing 8 to 10 mm proud at y about 0.150, with the surface BELOW it
  (y 0.125..0.145, the eye sockets, either side of the nose) pushed IN 5 to 6 mm. Then the sun itself throws the brow's
  shadow over the eyes, which is the whole "serious" look of the target. Keep the morph for variation on top.
- Paint: brow stroke lowered so its underside meets the upper lid (centre from `Y(0.635)` to about `Y(0.572)`), drawn
  as a wedge: thick at the inner end (7 to 9 px), tapering to 3 px at the outer end, with a straight or slightly
  inward-falling line (inner end LOW). `arch` values above about 1 lift the middle and read as surprise or a comic
  leer (Dunne 3.2, Novak 2.6, Brennan 2.4, Avery 2.2): cap `arch` at 0.8, and keep `browTilt` at 0 or above.
- Paint a dark socket under the ridge: a horizontal band from brow to just under the eye, colour a cool brown
  (`rgba(45,35,45,.38)`), not the round `soft(..., 20, '#3a1408', 0.36)` blob used now.

### 3. Mouth
- Flip the default curve: corners level with or 1 px BELOW the centre. Today every man without a `smile` value wears a
  small smile, and negative `smile` (Brennan -2.2, Novak -1.6, Baines -1.4, random `rng(-1.4, 1.4)`) is a grin.
  Limit the range to level..slightly down; character comes from width, lip thickness and asymmetry, not curve.
- Narrower: `mw` default 21 -> 14; range `rng(18, 24)` -> `rng(12.5, 16)`.
- Model it in paint as three shapes rather than one line: a dark line between the lips (2.2 px), an upper lip a shade
  darker than skin above it (thin), and a soft dark shadow UNDER the lower lip (the target's strongest mouth cue).
  Drop the light stroke under the mouth (`css(S, 1.4)`), which reads as a shiny lip.
- If geometry is affordable: a mouth "barrel", 3 to 4 mm forward at y 0.03..0.06, with a crease at the lip line.

### 4. Head shape: an egg into a wedge with planes
- Suggested half-widths for the rings (same y values where possible): chin -0.03: 0.036 (a flat chin about 4 cm wide);
  0.0: 0.052; jaw corner 0.035: 0.076; hollow cheek 0.075: 0.080; cheekbone 0.105: 0.094; temple 0.14: 0.092;
  brow 0.155: 0.095; forehead 0.2: 0.090; crown 0.255: 0.06. That gives jaw/cheekbone about 0.8 and chin/cheekbone 0.4.
- Flatten the front: the rings are ellipses, so the face wraps round a cylinder. Make the front third of each ring
  flatter (a rounded box section: flat across the front, a corner at the cheekbone, flat down the side) so both eyes
  and the mouth sit on one front plane and the side of the head is a second plane. That corner IS the cheekbone and
  jaw line of the target.
- Hard edges where the target has them: along the jaw (ear to chin), the brow ridge, the cheekbone corner, the sides
  of the nose. `tube()` averages normals everywhere, which is why the men look inflated ("smooth blobs"). Either split
  the normals along those few loops or paint a dark line under and a light line over each (cheaper, and it is how the
  target's painted look works anyway). Do not go fully flat-shaded: many small facets is the other thing to avoid.
- Whole head smaller: scale the head about 0.86 (so the man stands 7.3 to 7.5 heads). `setFace`'s `head: [...]`
  per-man scale is the place if it scales the Head bone; otherwise the ring numbers.

### 5. Nose
- Today: an 8-sided cone (`A.skin`, y 0.074..0.142, `w` up to 0.024) with flat unshaded paint; it catches the sun and
  is the brightest, most orange thing on the face (`#ed9c5a`). It reads as a peg.
- Make it a wedge: a narrow flat front plane (bridge 6 to 7 mm wide, straight in profile), two side planes falling
  back to the cheeks, a flat triangular underside. Base half-width 0.024 -> 0.017; tip no more than 0.020 forward of
  the lip. Root it into the brow ridge (top ring at y 0.150, not 0.142) so brow and nose are one T-shaped form.
- Paint: side planes 15 to 20 % darker than the front plane, the underside darkest; no red (see 8).

### 6. Helmet: smaller, lower, with an edge
- Width 1.5 -> about 1.22 of the head (`w: 0.15` -> 0.115..0.12 after the head is narrowed, `d` likewise), dome height
  above the rim 19 cm -> about 12 cm.
- Seat it lower and level: rim at the brow ridge at the front (y about 0.160, from 0.172) and a little lower at the
  back. It should hide the forehead entirely and its shadow should reach the eyes at noon.
- Give the rim a real lip (one extra ring flaring out 8 mm and turning down) so there is a crisp dark line of shadow
  under it; a short visor at the front, slightly more flare at the sides and back. That silhouette says "steel pot";
  the present one says "mushroom cap".
- Paint: darker and greener olive drab, worn lighter at the rim and crown, dark under the rim. Fewer, larger scuffs.
- Chin strap and cup: today pale web colour (`css(UNI.web, 1.05)`, 7 px over a 10 px shadow) drawn down both cheeks,
  plus a pale pill on the chin. From any distance it outlines the face like a bonnet and puts a bandage on the chin.
  Make both dark olive-brown, the strap 4 to 5 px, the cup a small dark leather shape; or (truer to many photographs)
  show the strap buckled up over the rim on most men and worn only by a few.

### 7. Neck, collar, shoulders, the whole build
- Neck: radius 0.066 -> 0.052, and show 5 to 6 cm of it between collar and jaw, with a painted shadow under the jaw.
- Collar: lay it flat (`w: 0.142..0.075` -> about 0.105..0.065, top no higher than `sp2.L + 0.045`). The white
  undershirt triangle is the brightest shape on the man: make it olive drab or a much darker cream.
- Lean the figure. Multiply torso ring widths by about 0.72 and depths by about 0.80 (chest `w` 0.282 -> about 0.205,
  waist 0.2 -> 0.15, hips 0.222 -> 0.165), upper arm 0.114/0.102 -> 0.078/0.068, forearm 0.09 -> 0.062, cuff 0.083 ->
  0.058, `HS` 1.3 -> 1.05, legs by the same 0.75. Keep the shoulders square (a firm corner at the shoulder seam, not a
  ball) and let the jacket hang from them: wide at the shoulder, straight to the belt, a little skirt below.
  Pockets, pouches, pack and suspenders must follow the new widths (`lerpWD` tables, `block(...)` offsets).
- If only one body change can be afforded tonight: head 0.86 and helmet to 1.22 of the head. That alone moves him
  from 5.7 to about 6.8 heads.

### 8. Colour and painted shading
- Take all the red out of faces: delete the cheek blush (`soft(cx + s * 44, Y(0.36), 26, '#c0392b', blush)`), halve
  `sunburn`. Rosy cheeks are a doll's mark.
- Shadows on skin are painted `#3a1408` (red-brown); under a warm sun that turns the whole face orange. Use a cool
  neutral (`#3a3040` to `#2e2a38`) for sockets, under the nose, under the lip, under the jaw and the temples, and make
  those shapes hard-edged on one side (a painted plane change), not round airbrush blobs (`soft`).
- Paint the planes: forehead and cheekbone tops lighter (+8 %), the under-cheekbone triangle and the side of the jaw
  darker (-15 %), one broad lighter stroke down the bridge of the nose only.
- Uniform: on screen it is straw to cream. Go darker and richer so skin and cloth separate in value:
  `jacket 0x80754a` -> about `0x6b5f38`, `trousers 0x6d633d` -> about `0x5c5334`, `web 0xc0b27e` -> about `0x958a5c`,
  `helmet 0x414a2a` -> about `0x363d22`. Reduce the blanket highlight bands (`'rgba(255,240,200,.22)'` -> .10).
  Then paint big shapes: dark under the arms, under each pocket flap, under the belt and pack; light on shoulder tops,
  along seams and pocket edges (worn cloth); a few broad diagonal brush strokes of +/- 6 % inside the jacket colour.
  Folds: three or four thick ones at elbow and knee, each a dark side and a light side; no thin lines.
- Skin base `0xc8956f` is fine, but lit it reaches `#fcd997` (nearly white). Darken skin albedo by about 12 % and keep
  the complexions inside the fair-to-olive/bronze range the rules set.

### 9. Light on the men (`trooperMat`)
- `envMapIntensity: 1.0` plus the added `diffuseColor.rgb * 0.06` glow fills every shadow, so the shadow side is only
  a little darker than the lit side. Try 0.55 and 0.02: the modelled brow, nose and jaw then make real shadow shapes.
- The rim light (`vec3(1.0, 0.82, 0.58) * rimL * 0.1`) is warm on a warm figure; a cooler, slightly stronger rim
  (`vec3(0.75, 0.82, 0.95) * 0.14`) separates the man from the dirt and gives the painted-maquette edge.
- Roughness 0.88 is right for cloth; skin could take 0.7 so the brow and cheekbone catch a soft light.
- None of this costs anything per frame.

## What is already right (keep)
- One continuous hand, the modelled boots, the layered jacket with real pockets and suspenders.
- Every man having his own head shape through `MORPHS`: keep the system, change the base head and the limits.
- The marks that make a man himself without comedy: Hale's broken nose and brow scar, Lindqvist's lip scar,
  Castellano's spectacles, moustaches, stubble, age lines. Avoid oversized ears as a "character" cue (`ear` 1.26 on
  Brennan): cap at 1.1.
- The men turning their faces to you and blinking.

## A quick test of success
Put the new contact sheet beside the old one at thumbnail size. If you can still see two white dots per face and a
curved line under them, it is still a cartoon. In the target at thumbnail size you see: a dark bar (brow and eyes in
shadow), a light wedge (nose), a short dark dash (mouth), and a hard jaw edge against a darker neck.
