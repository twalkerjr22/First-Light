# Character models drafted with ChatGPT

Troy's decision, 24 Dec 2026: "I think doing the characters via ChatGPT is a winner." and "I like our heads... Everything [else] I like ChatGPT's, including the helmet."

So: the body, uniform, web gear, boots and helmet of a character are drafted by ChatGPT from a prompt. The heads stay ours: the eight approved heads, built as `docs/faces.md` says. Claude keeps the prompts, makes small corrections straight in the returned file, and fits the model to the game's skeleton.

- `face-style.md` is what is attached to a prompt so that ChatGPT builds heads our way: the ten rules, the measure, each feature, the eight heads, the do-nots, how to fit a head to its soldier, and the game's own head code. It is made from `docs/faces.md` and `src/js/08-trial-heads.js`; if either changes, change it too.
- A picture to attach with it: `docs/faces/approved-eight.jpg`.
- ChatGPT's soldier is in the game's source as `src/js/08-gpt-soldier.js` (three kits: field, officer in camp, PT). It is brought in by `python3 tools/gpt-import.py <the returned paratrooper.html>`, never edited by hand.
- The game fits him to its own skeleton in `buildTrooper` (`08-soldier-figure.js`, "ChatGPT's soldier"): each piece is given wholly to its bone; the trunk is hung from the neck and scaled to our height; each limb piece is laid along our bone; his colours are taken to half strength for our noon sun. Our heads are hung on with `gptHead` (`09-men.js`).
- From 25 Dec the game itself shows ChatGPT's body under our heads for every man (Troy, to the switch: "Ok"). `?ourbody` starts with our own low-poly body, `?nofig2` with the first figure, and the look test's Body button swaps the two low-poly bodies.
- His hands close by the game's own grip sliders (fingers bent at two joints in `buildTrooper`); every piece is faced outward and drawn single-sided.
- Checks run on 25 Dec: every kind of man standing (`FL_Q=gptbody tests/run.sh fig <name> heads kinds`), marching and sitting (`... heads walk`), and `pose nofig2` unchanged.

Lines every character prompt carries:

- Laces run up the leg of the boot only, from the ankle to the top. None across the foot.
- Faces follow `face-style.md` exactly. Do not redesign them.
- Where two body parts meet at a joint, let them overlap generously so no gap opens when the joint bends.
- Use as few colours as possible, and merge everything on one bone into one mesh.
- The collar is low, flat and closed: a band lying down round the base of the neck, two small points flat on the chest, a small V at the throat with the undershirt in it, no bare skin below the neck. (Troy, 24 Dec, of ChatGPT's first collar: "some weird shapes going on there. The collar area should be like our old ones we made.")

His colours in the game: the cloth takes one drab khaki of ours (`0x74684f`), the web gear is kept paler, the rest is at half strength for our noon sun (Troy, 25 Dec: "almost golden rather than green", then a photograph of the suit worn outdoors: "Are we close to this? Uniform wise"). The importer reads his colour names (`cotton`, `fold`, `seam`, `web`, `edge`, `canvas`), so a prompt must ask him to keep those names.

`prompt-04-uniform.txt` (25 Dec) asks for the coat's slanted chest pockets, two snaps on every flap, shoulder straps, bellows thigh pockets and the duller cloth in his own file. Knee patches, helmet net, leg ties and chin cup are left for a later kit: they were added in England before Normandy.

The cartridge belt (Troy, 25 Dec, of ChatGPT's uniform round: "the pouches go across the entire belt even where the buckle part is. Ours has a buckle"): four pockets across the front, meeting in the middle over a small dark hook with no buckle plate, and two more on each side carried round the waist (Troy: "The front should only have the 4 pouches and the pouches on the sides should start wrapping around the waist"). The small frame buckle belongs to the coat's own cloth belt and shows only on the officer. Claude made this change in the returned file.

Prompts sent so far: `prompt-02-collar-and-faces.txt` (24 Dec), `prompt-03-outfits.txt` (25 Dec; ChatGPT returned the three kits, and Troy approved the collar with its points raised: "I like what you did with the collar. That works"). With it went ChatGPT's soldier with our eight heads already fitted to it by Claude (1 head unit = 0.9 mm, chin at 1527 mm, helmet raised 12 mm), and a Next face button.

## The hands (25 Dec 2026)

Troy, with a 1942 photograph of a rifleman: "Our hands look like a big block". ChatGPT's palm was 60 mm thick with short fingers hung behind it. Claude changed three lines of the soldier's
file: the palm is 36 mm thick, the fingers are as thick as the palm and flush with its face, and each finger has rings at 733, 746 and 762 mm so that it can bend cleanly. Check every
return from ChatGPT for these, as for the collar and the belt: it builds on its own copy.

## The smooth soldier (25 Dec 2026, late)

**The game's men are the smooth ones since 26 Dec** (Troy, asked whether to switch the game: "Yes. I think it looks much better. Even the uniforms. All of it looks much better.
It also matches the overall aesthetic of the game better too"). `SMOOTH_MEN` in `src/js/01-quality.js` is on everywhere; `?faceted` gives the faceted men, and the look test's Men
button still flips between the two. The faceted soldier's frozen file stays until he says to drop it. What follows was written while the smooth men were in the look test only.

Troy brought back a draft from ChatGPT in which the same soldier is rounded off and lit smooth, with our own heads on it: "I really LIKE THIS"; of one of our eight heads on
it, "I like these eyes"; "And I LOVE everything else". He did not want that draft's one new face with real eyes.

What the draft is. The same `buildSoldier()` and the same numbers, plus a few helpers in the page before it (`spline`, `fillet`, `refine`, `skinGrid`): every `loft` now draws
extra points between his own and takes the corners off, boxes are rounded, and the pieces are lit smooth. Our heads are rounded the same way in the page's own copy of
`trialSurface`.

What was wrong with it, and what is done about each:

- **It was made from an older copy.** It had the big belt buckle and two pouches a side, and the thick hands. The approved cartridge belt (four slim pockets, no plate), the
  coat's small frame buckle and the slim hands were put back by hand. The merged page is the soldier's file now: `/home/claude/gptview/out/paratrooper.html` in the workspace
  (the faceted one is kept beside it as `paratrooper-faceted-25dec.html`). Rule as before: every return is compared with the file it should have been built on.
- **It is far too heavy.** One soldier on that page is about 263,000 triangles (his new face alone about 158,000), against about 9,600 for our faceted man with helmet.
  `tools/gpt-import.py` brings the helpers in with the soldier and turns the rounding down, each by a replacement that must match exactly once, so a draft that words them
  differently stops the import. As brought in: a rounded corner is 2 points; only a piece over 200 mm across (the trunk) gets a point drawn in between each two of his; rods
  have 8 sides; small boxes are not sliced. Field kit with helmet: **18,440 triangles** (`tests/run.sh counts`; `FL_Q=faceted` for the faceted man). A smooth head is about
  3,500 against about 2,200.
- **Caps.** Each piece is closed at both ends by a cap lying in the ring where the next piece starts. The importer sets each cap 2 mm inside its piece and 3% smaller.
- **Joins.** Where two pieces meet in one ring each knew only its own slope there. In `buildTrooper` points that stand in one place and face within 70 degrees of each other
  share one facing, so cloth runs on across a join and a flap's square edge stays crisp.

How it is switched. `SMOOTH_MEN` in `src/js/01-quality.js`: on in the look test (its Men button flips to the faceted men and loads the page again; `?faceted` does the same),
off in the game unless `?smoothmen`, until Troy says the game's men are the smooth ones. The faceted soldier is a frozen copy, `src/js/08-gpt-soldier-faceted.js`; it goes when
he has settled it. Tests open the look test, so they photograph smooth men unless `FL_Q=faceted`.

**His neck is left out.** `buildSoldier()` draws a neck in skin on the `Neck` joint. Our head brings the one neck a man has (docs/faces.md, "The smooth head's neck"), so the
game skips his. A prompt for a new kit need not mention it; a return that moves the collar or the T-shirt's neckband must still be checked against our neck at the collar.

Known and not mended: a thin lit line across the upper back where the chest piece is wider than the piece under it; hard-edged shadow bands across the white PT shirt at noon
(the chest overhangs the belly and the shadow picture is coarse); the hands still close by the faceted soldier's rules and were checked on the rifle only.


## New uniforms go to ChatGPT (28 Dec 2026)

Troy, after two rounds on a working suit Claude built by hand (too thick in the arms and chest, a pointed trouser front): "LETS LET CHATGPT DO THE NEW UNFORMS". So every new outfit is drafted by ChatGPT, as the soldier was; Claude writes the prompt, checks the return and fits it.

- The soldier's file has been changed by hand many times since the last draft (the PT trunks, the seat, the shoulders, the trouser front, the patch). So the page that goes to ChatGPT is made fresh from the source each time: `python3 tools/gpt-page.py` writes `dist/first-light-soldier.html`, one page with a button for each outfit. Never send an older page.
- A return is not brought in with `tools/gpt-import.py` any more: that would undo the hand changes. Claude takes the new outfit's pieces out of the returned file and puts them into `src/js/08-gpt-soldier.js` by hand, then checks every other outfit is unchanged.
- `prompt-05-working-suit.txt` (28 Dec): the one-piece working suit of the Toccoa day. It carries what Troy rejected in the stand-in, in his words, with sizes in millimetres.

## The working suit and the PT kit come back (28 Dec 2026, late)

Troy brought back `first-light-smooth-pt.zip` (one file, `first-light-soldier.html`): "Make sure all the work we did stays. I notice chat gpt may be using the older hands? ... All the joints stuff we just did for the wounded animations. Please make sure we don't have any regressions"; then "GET THIS PERFECT. so we can move on".

**What ChatGPT had changed**, found by comparing its page line by line with the page it was sent (19 places, all inside the soldier's drawing; the patch file and the page round it were untouched):
- The working suit, drawn again as asked: a shirt body in one curve, a buttoned front, a patch pocket on each breast (a flap on the wearer's right only), slim sleeves, a cloth belt with a slide, each leg in ONE piece from below the knee to the belt, slanted side openings, two rear pockets, a gusset pocket behind the right thigh, a buttoned tab at each ankle.
- Both PT outfits (trousers and trunks), which were not asked for in the prompt: the shirt, arms, trunks, trousers, legs, socks and shoes each as one smooth surface split at the joints. Troy saw these and likes them.
- A second hand for the PT outfits, drawn in one skin with the forearm. This is what he noticed.
- The jump suit, the officer, the web gear, the helmet and our hand were not changed.

**What was taken:** the working suit and both PT outfits, as drawn. **What was kept as ours:** the hand (one hand for every outfit: the grip, the rifle, the litter and the wounded poses were fitted to it), the shoulder patch (now on the working suit's sleeve too), and everything about how a man bends.

**How it was fitted** (`tools/gpt-fit-05.py` is the exact record; it rebuilds `src/js/08-gpt-soldier.js` from the returned page):
- *The hand.* ChatGPT's palm, fingers and thumb are left out; its bare forearm ends at our hand's wrist ring.
- *How finely it is cut.* ChatGPT cut the PT kit at 40 to 56 sides with three steps between rows: 67,000 triangles a man, against 11,000 before and 21,000 for a man in full field kit. Half the sides, two steps, and narrow bands and shoes drawn row by row: about 26,000. The look is the same; the smoothness is in the unbroken surfaces and the way they face, not in the count.
- *The bones.* ChatGPT's page shows a man standing, so it cannot see a bend. Its pieces overlap at each joint with hidden round ends, which suits our way of sharing a point between two bones by its height, as long as two pieces that overlap are given the SAME rule. Three things had to change: the shirt's lower half was marked 'back' and its upper half was not, so they would have parted when he hunched (now neither is marked, and both bend as every coat does); each trouser leg was marked 'knee' right up to the belt, which would have swung the top of the leg out behind a squatting man like a board; and the seat was on the old 'seat' rule.
- *The seat and legs: 'leg'* (`legFx` in `08-soldier-figure.js`). The new seat IS the tops of the two legs, which is the body Troy asked for on 28 Dec ("each leg should extend to form a butt and then the butt leads to the back. All one body"). It takes the same rule his jump suit's seat was given that day: hips, then the half-way bone, then the thigh; down the middle the two half-way bones together. Two tries before it are worth remembering: sharing the middle between hips and thigh alone left a flap hanging from the hips in a squat, and letting the legs part higher split the seat half way up.
- *Closer rows.* ChatGPT's rows are up to 8 cm apart. Between rows cloth is a flat strip, so a deep squat came out in facets and the rear pockets, which have rows of their own, sank into the seat and showed as torn strips. Every bending piece of the working suit is cut again where its rows are more than 28 mm apart (new rows lie on the old surface, so the man standing is unchanged), and each pocket has the rows of the cloth under it.

**How it was checked.**
- `node tests/fingerprint.mjs` (new) prints, for each baked outfit, a fingerprint of every point, of every point's bones and shares, and of the hands and their two grip shapes. Before and after: the jump suit (with helmet) and the officer are identical to the last point, and the hands and both grips are identical in every outfit.
- A second copy of the game as it was (a git worktree, served on another port) gave true before pictures: each outfit standing, in the crouch-run, dragging and dragged, lifting and carried, kneeling, and the five exercises, from several sides.
- Close pictures of the seat, the trouser front, knees, elbows and shoulders in the deepest bends.

**For the next return:** make the page fresh (`tools/gpt-page.py`); compare line by line before reading anything else; fingerprint before; fit by hand; fingerprint after; look at the new outfit in a squat, on a carried man, and from behind. A page of a standing man proves nothing about a joint.

### One surface from chest to shoulder to arm (28 Dec, 23:04 on)

Troy, on seeing build 23:01: "Instead of the arms looking like separate part of the body can it just be one part of the body so no line of separation just smooth from chest shoulder arm with no line". The body, the cap of each shoulder and each sleeve are separate closed shapes pushed into one another, and each was lit by its own facing, so the light jumped where they crossed. `gpt_meld` (top of `src/js/08-gpt-soldier.js`; pieces are marked `meld`) gives every point near another of those shapes a facing between the two, half and half at the crossing and its own again 10 cm away, and moves it outward a little there, which fills the groove. Done on the working suit and the PT kit; the jump suit is untouched. It changes no bones, so nothing about how a man bends moved. Two things learned from the jumping jacks: a point buried inside the other shape must keep its own facing (it showed as a dark armpit when the arm went up), and surfaces that face each other, the inside of the arm and the side of the chest, must be left alone (they left a lump). The working suit's shirt and sleeves are cut twice as finely round for this (20,800 triangles a man now).

### The jump trousers as one pair (29 Dec, 00:25 on)

Troy, with two wounded men lying with a knee up or the legs apart, a wedge of cloth ringed between their legs, and a photograph of a plain pair of trousers: "Why can't they be a full pair of pants like the attached image", "why is that so hard?" The answer given him: it was not hard, it had not been done. The working suit and the PT kit were drawn as a pair on 28 Dec; the jump suit was left exactly as approved, and its trousers were still a block for the hips, two leg tubes pushed up into it and a separate wedge between the legs, which stayed behind when a leg moved.

Now (`tools/gpt-fit-05.py`, M8 and M9): the block and the wedge are gone; each jump trouser leg runs from the knee to the belt in one piece, keeps its own cut and crease up to mid thigh, and shares the working suit's seat; it bends by the legs' rule (`legFx`). On every pair of trousers the inside front of each leg is round below the fork, so the cloth that joins the legs lies back between the thighs and a man standing shows two legs parting below the fly.

Tried and undone that night, so nobody tries them again: passing the skirt's and the trousers' cloth to the thigh over a wider band (it was not the cause); letting the front of each leg go to its thigh sooner than the back (a block of stretched cloth between the thighs).


## The rifle (29 Dec 2026)

Troy, with a picture of a rifle held in first person in a WWII shooter: "we need to make our guns look better. Can you generate a ChatGPT prompt for it?" `prompt-06-m1-rifle.txt` asks ChatGPT for `buildRifle()`: the M1 as it left the factory in 1942, in millimetres, on the game's own axes (barrel along -Z, the operating rod handle on +X), with the points the game depends on fixed: the sight line at Y = 88, the rear aperture at Z = +78, the front blade at Z = -668, the butt plate at Z = +446, and where each hand takes it. The rear sight Troy approved on 25 Dec is described in words and must come back unchanged; check every return for it from the shooter's eye, as the collar and the belt are checked on the soldier. Not sent yet, and nothing has come back. When it does: bring it in beside `garand()` in `src/js/13-rifle-canteen.js`, scaled from millimetres, and look at it at the hip, at the eye and in the men's hands before it replaces the rifle.

**It came back the same morning** (`return-06-m1-rifle.html`, about 7,600 triangles) and is in the game on the `combat-arena` branch as the rifle every man carries.
- `src/js/13-rifle-model.js` is ChatGPT's `buildRifle()` exactly as returned. `garand()` in `13-rifle-canteen.js` turns it into one mesh in metres, built once and shared, with the wood and leather dull and the steel a little shiny.
- *Colours.* ChatGPT's walnut was a bright red-brown beside our men; the wood is darker (`RIFLE_PAINT`).
- *The rear sight's ears.* ChatGPT drew them low, with the ring standing alone above them. Two taller ears with rounded tops were added, as on the M1 and in the sight approved on 25 Dec.
- *The ring you look through* (29 Dec, 14:39; Troy: "The iron sight circle is hard to see out of. May need to make the circle thinner"). The wall was 5 mm round a 9 mm hole, as it had been on the old rifle. Now 3.5 mm round a 12 mm hole (`RIFLE_RING`), round in section: the opening is 1.8 times what it was. A flat-faced 2.4 mm ring was tried first and was wrong (Troy: "It still should have that round curved look", "It looks too thin now"); the proportions are from the close picture of a rear sight he sent, the hole about 64% of the ring across. ChatGPT's ring is cut out of its steel by its own measurements and ours put in; the stem is untouched.
- Every fixed point came back where it was asked for (sight line, aperture, front blade, butt, muzzle, both holds), so the men's hands and the view through the sight needed no change.
- The rifle as it was is still in the file as `garandOld()`, unused, until Troy has seen the new one.

