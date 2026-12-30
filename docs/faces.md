# First Light: how we make faces

> **Retired on 30 December 2026.** This is the old look's face style. The game is now painted: see [painted-style.md](painted-style.md), "Soldiers". Do not make a new face from this page. Still true from it: complexions run from fair to olive tan, no freckles, no comedy, a mouth shut and level, no unnamed man wears a named man's face, and which man has which features.

This is the guide to the approved face style. The pictures it shows are in the game's repository (github.com/twalkerjr22/First-Light) under `docs/faces/`; this text is `docs/faces.md` there. Read it before you make or change any soldier's face.
It is written so that you can make a new face that fits, first time, without asking Troy to judge the style again.

Everything here was checked against the code at commit `5bcac5c` (24 Dec 2026). Line numbers are for that commit.
Three of the faults this guide found (section 11) were mended in the commit that added it: head 4's hair height is 43, a man's head is chosen one way only, and two comments were corrected. The text below is brought up to date with that.
If the code has moved on, search for the quoted text instead of trusting the line number.

![The eight approved heads in the game at noon, helmets off and helmets on](faces/approved-eight.jpg)

## Contents

1. [The approved standard](#1-the-approved-standard)
2. [The style in ten rules](#2-the-style-in-ten-rules)
3. [How a head is built, feature by feature](#3-how-a-head-is-built-feature-by-feature)
4. [Every number a face is made of](#4-every-number-a-face-is-made-of)
5. [Worked example: adding a ninth face](#5-worked-example-adding-a-ninth-face)
6. [Checklist before you show Troy](#6-checklist-before-you-show-troy)
7. [Do not](#7-do-not)
8. [How a head is joined to a man and to the helmet](#8-how-a-head-is-joined-to-a-man-and-to-the-helmet)
9. [How to see a head: the look test, the tests, the tools](#9-how-to-see-a-head)
10. [What is not built yet](#10-what-is-not-built-yet)
11. [Faults found while writing this guide](#11-faults-found-while-writing-this-guide)
12. [How the pictures were made](#12-how-the-pictures-were-made)

## 1. The approved standard

**The standard is the eight heads in `src/js/08-trial-heads.js`, with the lips that are in that file now.** Nothing else is a face in this game.

Troy set it on 24 Dec 2026, in these words:

- 14:48, with two pictures of low-poly heads: "THIS IS the STYLE of faces for our characters... Obviously we will need a variety of faces, we want characters to look different, but THIS is the style." He also said that not every man needs a moustache.
- 15:53: he brought in eight head studies built by code. They are the eight heads in the file.
- 17:30, with a screenshot of those eight on the soldiers: "YESSS this is the 'theme' of how we do our faces... Here is the style I approve, the 'yours' one."
- 17:38, shown the eight (option A) beside one newer head (option B): "I actually like option A better! The only thing is the lips look a bit off? Especially on the first guy. Maybe the lips are too pink or wide?... use the lips style from option B to A. And then I think we should be good."
- 17:46, after the lips were changed: "YESSSS the faces look great now!!"

Later the same day he asked for every other kind of face to be taken out. They are gone from the code. Two are worth knowing about, in words only:

- **Option B** had eyes with a white, an iris and a dark lid line, and cropped hair without locks. It was rejected. Only its mouth was kept, and that mouth is now on the eight.
- **Painted block faces** (eyes, brows and mouth painted on to the low-poly head) were rejected before that.

The pictures Troy sent as a reference are not in the repository and must not be copied in. They are other people's artwork. What they showed is described in section 2.

## 2. The style in ten rules

1. **A head is a low-poly solid.** It is lit one flat face at a time (`flatShading: true`). You can count the planes.
2. **Nothing is painted on.** Every feature is its own closed shape: each brow, each eye, the nose, each lip, the moustache, each ear, the hair, each lock.
3. **One skin colour to a head.** Light does all the shading. There is no painted shadow, blush or highlight. (The neck and ears are the same colour taken 7% and 4% darker, no more.)
4. **Brows are tapered ridges**, in the hair's colour made much darker. They sit low over the eyes and stand out in front of them.
5. **Each eye is one dark block.** No white, no iris, no lid, no lashes. It sits back under the brow, in a shallow socket.
6. **The nose is a wedge with a flat front.** It is the same length on every man. Only its width changes.
7. **The mouth is calm and thin**: a thin upper lip a shade darker than the skin, a dark line, a lower lip close to the skin's colour. No pink. No smile, no frown.
8. **A moustache is one block** above the lip, wider than the mouth, in the hair's colour pulled toward dark brown. Only some men have one (2 of the 8).
9. **Hair is a faceted cap with a clear hairline.** Bare-headed, three swept locks lie across the brow, and most men have one more lock at the temple. Under a helmet the locks are left off.
10. **One family of heads, and a face shape for each man.** A broad skull, a flat chin, a nose and mouth of a good size. Below the cheekbones each man has a jaw and face shape of his own (lean, square, round, long, full: section 4). Men differ inside the family, never by leaving it. Stay inside the ranges in section 4.

Three rules come from the period, not from the look:

- The unit is a US Army parachute company of 1942, which was segregated. Complexions run from fair to an olive tan. No man may read as Black. Italian or Latino colouring is fine.
- No freckles.
- No comedy in faces. These are ordinary young men.

Judge complexion in the picture, in full noon sun in the game, never by the colour's number.

## 3. How a head is built, feature by feature

![Head 3 from the front, three-quarter, the side and behind, every feature named](faces/features-labelled.jpg)

![The hair without locks as it is under a helmet, and the mouth close up](faces/features-helmet-and-mouth.jpg)

All eight heads from four sides are in [faces/approved-eight-bench.jpg](faces/approved-eight-bench.jpg).

### The measure

Every head is drawn in its own units. **x** runs across the face (plus is the man's left, which is on your right when you face him). **z** runs forward (plus is out of the face). **y runs downward** from 392.

| Place | y |
|---|---|
| top of the hair | 35 to 43 (the `height` number) |
| crown of the skull | 61 |
| hairline at the brow | 81 to 111 (the `fringe` numbers) |
| brows | about 122 to 139 |
| eyes | 142 to 154, centre **148** |
| tip of the nose | 201 to 212 |
| mouth | 227 to 240 |
| chin | **294** |
| bottom of the neck | 326 |

One unit is 0.00115 m (`TRIAL.s`), and the head bone is then scaled by 1.16 (`FIG_HEAD`), so one unit is about 1.3 mm on a man. Heads are big on purpose: the figure is stylised.

### One mesh, one colour to a point

`trialHeadGeo(i, hat)` (line 23) builds head `i`. `hat` true means "as under a helmet": the locks are left off.
Every feature is added by one helper, `trialSurface` (line 14). It takes a list of rings of points, joins each ring to the next, caps the two ends, and turns the faces outward:

```js
function trialSurface(out, color, rows, M) {   // one closed surface from rings of points
```

All surfaces go into one mesh. Each point carries its colour. One material serves every head (`trialHead`, line 60):

```js
new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.86, metalness: 0, envMapIntensity: 0.62 })
```

A head is 2,448 to 2,544 triangles bare-headed and 2,040 to 2,060 under a helmet.

Every colour is multiplied by `TRIAL.tone` (0.85) before use. The noon sun in the game is strong and the fair heads washed out without it. So `tone(c, k)` in the code means "colour c, times k, times 0.85".

### Skull and face (line 30)

Fourteen rings from the chin to the crown. Each ring is 24 points: `ring(y, half-width, depth in front, depth behind, socket)`.

```js
S(skin, [[294 + len, chin, 66 + chinOut, -4], [282 + len, chin + chinUp, 91 + chinOut * 0.6, -29], [262 + len * 0.5, jawLow, 91, -49], [233, jawHigh, 94, -71], [204, W * cheek, 95, -89], ...
  [158, W, 94, -104, 2], [144, W, 94, -106, 8], [136, W, 99, -106, 3], [126, W, 99, -105], ... [61, 22, 23, -26]].map(row => ring(...row)));
```

- `W` is the head's half-width at the cheekbones. The five rings below the cheekbones take their numbers from the head's row in the list `shape`: the flat chin, the ring above it, the jaw's corner low and high, and the cheek. That row is the man's face shape (section 4).
- The fifth number presses the face in round x = ±36 for the **eye sockets**: 2 units at y 158, 8 at y 144, 3 at y 136.
- The front of the face is nearly flat. That is the `** 1.6` in `ring` (line 27). Do not round it.

### Neck (line 28) and ears (line 33)

The neck is three rings in the skin colour times 0.93. The bust of the original studies is left off, because our men have shoulders. The neck goes down into the collar.
Each ear is a small five-ring shape in the skin colour times 0.96, at x = ±(W − 2). Ears are the same on every head.

### Eyes (line 34)

```js
S('28292c', [section(154, 8, 90, 79), section(142, 8, 90, 79)], ...makeTranslation(s * 36, 244, 84)...makeRotationY(s * 0.12)...);   // an eye: one dark block, turned a little outward
```

One block each: 16 units wide, 12 high, 11 deep, colour `28292c` (near black). Centres at x = ±36, y = 148. Each is turned outward by 0.12 radians (about 7 degrees).
The eyes are the same on every head. They are small, square and level. That is deliberate: see "Do not", item 2.

### Brows (lines 35 and 36)

```js
const thick = [10, 13, 11, 9, 11, 11, 10, 12][i];
S(dark, [[16, 135 - thick, 136, 102], [39, 134 - thick, 135, 101], [56, 134 - thick, 134, 97], [68, 131, 139, 89]].map(([x, top, bottom, z]) => {
  const tilt = (i % 3 - 1) * (x - 34) * 0.042; ...   // a brow: a tapered ridge that follows the temple
```

- Four stations from x = 16 (by the nose) to x = 68 (the temple). The ridge is `thick` + 1 units high at the nose end and 8 at the temple end, so it tapers.
- It is 17 units deep and its front stands at z = 102 to 89. The eye's front is at z = 90. So the brow overhangs the eye by about 11 units.
- Its bottom is at y 134 to 136. The eye's top is at 142. The gap is 6 to 8 units: **low over the eyes**.
- Colour: `dark = tone(hair, 0.63)` (line 31): the hair's colour at 63% brightness.
- Tilt comes from the head's place in the list: `i % 3` = 0 lifts the outer ends a little (stern), 1 is level, 2 drops the outer ends a little (mild). It is at most 1.4 units.

### Nose (line 38)

```js
S(skin, [[212, 12, 105], [207, 16, 119], [201, 17, 124], [148, 10, 103], [135, 8, 99]].map(([y, w, z]) => { w *= nose;
  return [[-w * 0.72, y, z], [w * 0.72, y, z], [w, y, z - 5], [w * 1.19, y, 85], [-w * 1.19, y, 85], [-w, y, z - 5]]; }));   // the nose
```

Five six-sided rings from under the tip (y 212) to between the brows (y 135). The first two points of each ring are the **flat front**. The tip is at z = 124, about 29 units out from the face.
The `nose` number multiplies the **width only**. Length and depth are the same on every head.

### Mouth (lines 39 to 44)

```js
{ const sk = tone(skin, 1), lipUp = sk.clone().lerp(new THREE.Color(0.36, 0.15, 0.13), 0.46), lipLow = sk.clone().lerp(new THREE.Color(0.6, 0.29, 0.26), 0.3), mw = mouth * 0.78, ...
  S(lipUp, [lp(226.7, mw * 0.54, 95.2), lp(229.1, mw * 0.86, 96.2), lp(231.1, mw, 95.4)]);        // upper lip
  S(tone(skin, 0.3), [lp(230.9, mw * 1.02, 96), lp(232.4, mw * 1.02, 96)]);                        // the dark line
  S(lipLow, [lp(232.2, mw * 0.96, 95.8), lp(236.1, mw * 0.8, 96.6), lp(239.5, mw * 0.54, 95)]); }  // lower lip
```

- **Upper lip**: 4.4 units high. Colour: the skin mixed 46% toward a dark brown-red. It reads as a shade darker than the skin, not as pink.
- **Mouth line**: 1.5 units high, the skin colour at 30% brightness, a hair wider than the lips.
- **Lower lip**: 7.3 units high. Colour: the skin mixed 30% toward a soft red-brown. It is close to the skin's colour.
- The real half-width is `mouth * 0.78`: 25 to 30 units. The lips stand only 1 to 2 units proud of the face.

This is the mouth Troy asked for at 17:38. Before it, the lips were two wide wedges of pink. Do not widen it and do not make it pinker.

### Moustache (line 45)

```js
if (stache) S(tone(hair, 0.63).lerp(new THREE.Color(0x1c120b), 0.4), [lip(228.6, 37, 98.6), lip(223, 27, 99.4), lip(219, 9, 97)]);
```

One block, three rings. Half-width 37 at the bottom, which is wider than any mouth (30 at most). It sits above the upper lip and covers the lip's top edge.
Its colour is the brow colour mixed 40% toward dark brown. On a red-haired man a moustache in the plain hair colour read as a second pair of lips.
It is the same size on every man who has one.

### Hair cap (lines 46 to 48)

```js
const base = ring(0, W + 5, 103, -111), rim = base.map(([x, , z], k) => { const f = fringe.map(v => Math.round(391 - 110 * v)),
  h = [f[2], f[3], f[4], f[4] + 14, 136, 158, 140, 147, 187, 208, 218, 222, 224, 222, 218, 208, 187, 147, 140, 158, 133, f[0] + 17, f[0], f[1]]; return [x, h[k], z]; });
const height = [37, 35, 36, 40, 43, 35, 37, 37][i], dome = [0.11, 0.22, ... 1].map(t => rim.map(...));
S(hair, [rim.map(([x, y, z]) => [x * 0.84, y + 4, z * 0.8]), rim, ...dome]);   // the cropped hair
```

- `rim` is the **hairline**: 24 points round the head, 5 units outside the skull. The list `h` gives how low the hair comes at each point, starting straight ahead and going round by the man's left: the brow (the five `fringe` numbers), back at the temple (136), down in a sideburn point in front of the ear (158), up over the ear (140), and low at the nape (224).
- The dome rises from the rim to `height` in ten steps.
- The cap keeps its **full depth behind** (−111). The original studies drew it in at the back, which left the skull showing: a bald patch from behind.
- Colour: `tone(hair, 1)`.

### Locks (lines 49 to 55), bare-headed only

```js
const styles = [[[-81, 133, 47], [-72, 94, 78], [-49, 78, 95], [-18, 79, 100], [14, 78, 99], [42, 65, 87], [57, 52, 55]], ...];   // one path of seven points for each head
for (let j = 0; j < 3; j++) lock(styles[i].map(([x, y, z], k) => [x * (1 - j * 0.075), y - j * 10 + Math.sin(k + j + i) * 4 + (k === 6 ? j * 9 : 0), z - j * 15,
  [0.04, 0.83, 1, 1, 1, 0.85, 0.05][k]]), [20, 17, 18, 16, 13, 17, 17, 20][i] - j * 1.6, tone(hair, 1 - j * 0.07));
if (![1, 2, 4].includes(i)) lock([[52, 57, 65, 0.25], [66, 72, 73, 1], [76, 91, 59, 1], [81, 135, 42, 0.1]], 15, tone(hair, 0.83));
```

- A lock is a ten-sided tube along a path. It comes to a point at each end.
- Each head has **one path of seven points**. It starts low at the temple on your left, crosses the forehead, and ends high on your right. All eight sweep this way.
- Three locks are drawn from that one path: each next one is a little narrower, 10 units higher, 15 units further back, 1.6 thinner and a step darker. Together they read as a swept fringe.
- Heads 0, 3, 5, 6 and 7 have one more short lock at the temple on your right. Heads 1, 2 and 4 do not.
- With `hat` true none of this is built. Under a helmet only the cap is there.

## 4. Every number a face is made of

A head is one row in `TRIAL_HEADS` plus one entry in each of **seven lists inside `trialHeadGeo`**. If you add a row and forget a list, the head has no shape and the game gives no error. `node docs/faces/tools/head_check.mjs` catches it.

![One number changed at a time on head 7](faces/ranges.jpg)

Look at that picture before you choose numbers (it was made before each head had a face shape of its own, and shows the other numbers). **Width, nose, brow and mouth change a face only a little; the face shape changes it a good deal.** What makes two men look different at a glance is, in this order: skin and hair colour, the moustache, the brows, the locks, then width and jaw. Under a helmet the hair is nearly hidden, so only colouring, moustache, brows and face shape are left.

### The row in `TRIAL_HEADS` (lines 10 to 12)

`[skin, hair, width, jaw, nose, [five fringe heights], moustache]`

| Number | What it does | The eight use | At one end | At the other end |
|---|---|---|---|---|
| skin | Complexion, as a colour. Also paints his hands (`trialSkin`). | `b48970` (darkest) to `e0bca6` (fairest) | `b48970`, `b88970`: an olive tan in the noon sun | `e0bca6`, `dbc0a9`, `d9baa7`: fair. The sunlit planes are close to white at noon. Do not go fairer. |
| hair | Colour of the cap and locks. The brows and moustache are made from it. | `261d1b` (black) to `b18e5e` (blond); also `ad704a` ginger, `794439` auburn | black: the brows are very strong | blond: the brows are the weakest of the eight, and still read |
| width (3rd) | **Nothing. The code does not read it** (line 25 skips it). The width is `W` below. | 0.94 to 1.05 | | Keep it near W / 83 so the row tells no lies. |
| jaw (4th) | **Nothing since 24 Dec. The code does not read it.** The face's shape is the list `shape` below. | 0.68 to 0.86 | | |
| nose | Width of the nose. Not its length. | 0.91 to 1.09 | 0.91: a narrower nose | 1.09: a wider nose |
| fringe (5) | Height of the hairline at five points across the brow, left to right as you face him. Bigger is higher. | 2.55 to 2.82 | 2.55: the hairline at y 111, low on the forehead | 2.82: at y 81, a high forehead |
| moustache | `true`, or left out. | 2 of 8 have one | none | one block above the lip |

About the fringe: bare-headed the locks hide most of the hairline, and under a helmet the helmet hides it. It shows mostly at the temples. Keep the five numbers within about 0.25 of each other, as the eight do.

### The lists inside `trialHeadGeo`

Each list has one entry per head, in the same order as `TRIAL_HEADS`.

| List (search for) | What it does | The eight use | At one end | At the other end |
|---|---|---|---|---|
| `const W =` (line 26) | Half-width of the head at the cheekbones. Ears and hair follow it. | 78 to 88 | 78: a narrower face | 88: a broad face |
| `const shape =` (line 33) | The man's face below the cheekbones: seven numbers, set out under "The face shape" below. | eight different shapes | | |
| `const thick =` (line 35) | Height of the brow ridge at the nose end. | 9 to 13 | 9: a light brow | 13: a heavy brow, a sterner man |
| `const mouth =` (line 39) | Width of the mouth (real half-width is this times 0.78). | 32 to 39 | 32: a small mouth | 39: a wide mouth, still narrower than a moustache |
| `const height =` (line 47) | y of the top of the hair. **Smaller is taller.** | 35 to 43. **Never above 43.** | 35: full hair, 26 units above the skull | 43: flatter hair. From 44 up the skull pokes through at the back (section 11). |
| the list before `[i] - j * 1.6` (line 53) | Thickness of the first lock. | 13 to 20 | 13: thin, lighter fringe | 20: thick, heavy fringe |
| `const styles =` (line 51) | The path of the fringe: seven points `[x, y, z]`. | see below | | |
| `[1, 2, 4]` in `if (![1, 2, 4].includes(i))` (line 54) | Heads listed here have **no** side lock. | 5 of 8 have the side lock | | |

### The face shape

Troy, 24 Dec, looking at the eight as first approved: "All of the characters have the same jaw / face shape." He was right: one jaw number and one chin number moved every face a little along the same line. Shown eight separate shapes beside the old ones, he said "Yes". So each head has a row of seven numbers in `shape`:

`[chin, chinUp, jawLow, jawHigh, cheek, len, chinOut]`

| Number | What it does | The eight use |
|---|---|---|
| chin | Half-width of the flat chin (y 294). | 20 to 37 |
| chinUp | How much wider the next ring up is (y 282). Small: the jaw turns sharply into the chin. Big: a rounded chin. | 5 to 16 |
| jawLow | Half-width at the jaw's corner low down (y 262). | 50 to 75. Not below 50: the lips stand off a narrower jaw. |
| jawHigh | Half-width at mouth height (y 233). | 63 to 85. Never wider than W. |
| cheek | Half-width at the cheek (y 204), as a part of W. | 0.91 (hollow) to 1 (full) |
| len | The chin set lower (+) or higher (-), in units. | -8 to 9 |
| chinOut | The chin set forward, in units. | -2 to 6 |

| Head | shape | In words |
|---|---|---|
| 0 | 22, 5, 50, 63, 0.91, 5, 0 | long and lean, running in to a narrow chin |
| 1 | 37, 10, 75, 85, 0.975, 0, 2 | heavy and square: the sides drop straight to a broad jaw |
| 2 | 28, 16, 66, 80, 1, -8, -2 | round and soft, short in the chin |
| 3 | 22, 6, 54, 66, 0.93, 9, 0 | long and narrow |
| 4 | 35, 8, 71, 81, 0.965, -5, 0 | square and short, a wide blunt chin |
| 5 | 30, 14, 68, 82, 1, -2, 0 | a full face, broad all the way down |
| 6 | 20, 8, 53, 69, 0.94, -5, -1 | short, running in quickly to a small chin |
| 7 | 31, 6, 67, 78, 0.95, 6, 6 | a long block with a strong chin |

A new head takes a shape that none of his neighbours has, or a new one inside these ranges. The chin is flat on every man: never a point. Before and after, with the helmet too: [faces/face-shapes.jpg](faces/face-shapes.jpg).

### The fringe path, point by point

Point 0 is at the temple on your left. Point 6 is the end on your right. y smaller is higher on the head. z bigger is further forward.

| Point | x | y | z |
|---|---|---|---|
| 0 | −85 to −77 | 88 to 134 | 40 to 51 |
| 1 | −72 to −61 | 75 to 99 | 72 to 82 |
| 2 | −49 to −33 | 67 to 92 | 89 to 99 |
| 3 | −19 to −3 | 68 to 83 | 97 to 104 |
| 4 | 11 to 26 | 61 to 78 | 96 to 99 |
| 5 | 40 to 59 | 57 to 75 | 83 to 89 |
| 6 | 56 to 78 | 49 to 89 | 49 to 67 |

Keep each point inside its own row. The z values keep the lock lying on the forehead: lower z sinks it into the skull, higher z floats it off the head.
The top of the brow is at about y 122. A lock is up to 20 thick. So a middle point with y above about 95 puts hair over the brows.

### What comes from the head's place in the list

Three small things are worked out from `i`, the head's index. You cannot set them:

- the brow tilt (`i % 3`: 0 stern, 1 level, 2 mild);
- which way the top of the hair leans, and small waves in the hairline and locks (`Math.sin(i)`).

So: **never reorder `TRIAL_HEADS`, and never insert in the middle. Only add at the end.** Moving a head changes its brows and hair.

### What is the same on every head

Eyes (size, place, colour), ears, neck, the nose's length and depth, the lips' height and colour recipe, the moustache's size, the brow's length and depth, the skull's profile, the hairline behind the temples, and these four constants (line 13):

```js
const TRIAL = { s: 0.00115, eye: 0.14, hat: 0.008, tone: 0.85, geo: {}, mat: null };
```

`s`: metres to a unit. `eye`: how high the eyes stand above the head bone, in metres. `hat`: how much higher the helmet rides on these heads. `tone`: every colour times this.

**Do not change any of these to make one man different.** They are the style. If Troy asks for a change to all faces, this is where it is made.

### The eight, number by number

| Head | skin | hair | jaw (not read) | nose | fringe | moustache | W | chin (before 24 Dec; see the face shape) | thick | mouth | height | lock | side lock | tilt | In words |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | `d4b4a2` | `794439` | 0.68 | 1 | 2.55, 2.73, 2.68, 2.64, 2.78 | yes | 80 | 24 | 10 | 36 | 37 | 20 | yes | stern | fair, auburn hair, lean jaw, moustache |
| 1 | `b48970` | `322522` | 0.84 | 1.08 | 2.68, 2.75, 2.72, 2.75, 2.68 | | 88 | 32 | 13 | 39 | 35 | 17 | no | level | olive tan, black hair, the broadest face, the heaviest brow |
| 2 | `e0bca6` | `ad704a` | 0.78 | 0.95 | 2.65, 2.72, 2.66, 2.74, 2.68 | | 83 | 27 | 11 | 34 | 36 | 18 | no | mild | the fairest, ginger hair |
| 3 | `dbc0a9` | `b18e5e` | 0.75 | 0.94 | 2.58, 2.76, 2.8, 2.81, 2.68 | | 78 | 22 | 9 | 32 | 40 | 16 | yes | stern | fair, blond, the narrowest face, the lightest brow |
| 4 | `c49d83` | `73503a` | 0.86 | 1.09 | 2.65, 2.68, 2.68, 2.68, 2.65 | | 85 | 30 | 11 | 35 | 43 | 13 | no | level | medium, brown hair, square jaw, flat hair with thin locks |
| 5 | `b88970` | `261d1b` | 0.74 | 1 | 2.58, 2.62, 2.7, 2.82, 2.6 | yes | 83 | 26 | 11 | 37 | 35 | 17 | yes | mild | olive tan, black hair, moustache |
| 6 | `d9baa7` | `56382b` | 0.72 | 0.91 | 2.64, 2.75, 2.78, 2.8, 2.65 | | 79 | 25 | 10 | 33 | 37 | 17 | yes | stern | fair, dark brown hair, narrow face, the narrowest nose |
| 7 | `c79f85` | `422c23` | 0.77 | 1 | 2.68, 2.55, 2.65, 2.79, 2.62 | | 82 | 27 | 12 | 36 | 37 | 20 | yes | level | medium, dark brown hair, heavy brow, thick fringe |

## 5. Worked example: adding a ninth face

**This ninth face is an example only. It is not in the game and it has not been shown to Troy.** The patch is in [faces/ninth-head-example.patch](faces/ninth-head-example.patch). Do not merge it unless Troy asks for this man.

### The aim

A man who looks clearly different from each of the eight. Looking at the table above, one combination is missing: **fair skin with near-black hair**. The black-haired men (1 and 5) are both tan. The fair men are auburn, ginger, blond and dark brown. So: a fair, black-haired, broad-faced, heavy-browed man with no moustache.

### The numbers

| Number | Value | Range of the eight | Why |
|---|---|---|---|
| skin | `d6b7a3` | `b48970` to `e0bca6` | fair, not the fairest |
| hair | `2a211e` | `261d1b` to `b18e5e` | near black |
| width (not read) | 1.05 | | W / 83 |
| jaw (not read) | 0.85 | | |
| nose | 1.07 | 0.91 to 1.09 | wide |
| fringe | 2.74, 2.8, 2.8, 2.78, 2.7 | 2.55 to 2.82 | a high, even hairline |
| moustache | none | | most men have none |
| W | 87 | 78 to 88 | broad |
| shape | 34, 9, 70, 83, 0.97, 2, 1 | see "The face shape" | square, a little long |
| thick | 12 | 9 to 13 | heavy brow |
| mouth | 38 | 32 to 39 | wide |
| height | 36 | 35 to 43 | full hair |
| lock | 15 | 13 to 20 | on the thin side |
| fringe path | `[-80,100,46] [-62,80,80] [-34,86,97] [-4,82,102] [24,76,98] [52,66,85] [72,72,52]` | table above | a low, flat fringe |
| side lock | yes | | nothing to change |

His index is 8, so his brows get the mild tilt (8 % 3 = 2).

### The edits

Eight edits, all in `src/js/08-trial-heads.js`: one new row, and one new entry at the end of each of the seven lists. In short (`…` stands for what is already there):

```diff
 const TRIAL_HEADS = [
-  …, ['c79f85', '422c23', 1, 0.77, 1, [2.68, 2.55, 2.65, 2.79, 2.62]]];
+  …, ['c79f85', '422c23', 1, 0.77, 1, [2.68, 2.55, 2.65, 2.79, 2.62]],
+  ['d6b7a3', '2a211e', 1.05, 0.85, 1.07, [2.74, 2.8, 2.8, 2.78, 2.7]]];
-  const W = [80, 88, 83, 78, 85, 83, 79, 82][i];
+  const W = [80, 88, 83, 78, 85, 83, 79, 82, 87][i];
-  const shape = [… , [31, 6, 67, 78, 0.95, 6, 6]][i];
+  const shape = [… , [31, 6, 67, 78, 0.95, 6, 6], [34, 9, 70, 83, 0.97, 2, 1]][i];
-    const thick = [10, 13, 11, 9, 11, 11, 10, 12][i];
+    const thick = [10, 13, 11, 9, 11, 11, 10, 12, 12][i];
-  const mouth = [36, 39, 34, 32, 35, 37, 33, 36][i], …
+  const mouth = [36, 39, 34, 32, 35, 37, 33, 36, 38][i], …
-  const height = [37, 35, 36, 40, 43, 35, 37, 37][i], …
+  const height = [37, 35, 36, 40, 43, 35, 37, 37, 36][i], …
-    … [[-85, 88, 51], [-65, 75, 78], [-37, 92, 99], [-10, 83, 104], [16, 65, 97], [43, 63, 89], [56, 56, 58]]];
+    … [[-85, 88, 51], [-65, 75, 78], [-37, 92, 99], [-10, 83, 104], [16, 65, 97], [43, 63, 89], [56, 56, 58]],
+      [[-80, 100, 46], [-62, 80, 80], [-34, 86, 97], [-4, 82, 102], [24, 76, 98], [52, 66, 85], [72, 72, 52]]];
-    for (let j = 0; j < 3; j++) lock(…, [20, 17, 18, 16, 13, 17, 17, 20][i] - j * 1.6, …);
+    for (let j = 0; j < 3; j++) lock(…, [20, 17, 18, 16, 13, 17, 17, 20, 15][i] - j * 1.6, …);
```

The lines in that file are very long, so the block above is shortened to be readable. The exact patch is the file linked above; it was made against `5bcac5c` and brought up to date for the mended hair height. To leave the side lock off a new head, add its index to `[1, 2, 4]` on line 54.

### What went wrong on the way, and what it teaches

![The ninth head on the bench: two tries and the numbers kept](faces/ninth-head-tries.jpg)

1. **First try: tan skin (`bd9578`) with light brown hair (`8c6b45`).** Every number was inside its range, and the face was poor. Hair, brows and skin were too close in colour, so the whole head read as one brown mass. **Lesson: a range for each colour is not enough. The hair must be clearly darker than the skin, or a clearly different colour (the blond and the ginger work because they are yellow and orange against pink skin). Look at the picture.**
2. **Second try: fair skin, near-black hair.** It read well at once. But `head_check.mjs` reported that the fringe path was out of range at three points: it dipped to y 92 in the middle of the forehead, where the eight stay between 68 and 83. I had checked the path against the range of the whole path, not point by point. **Lesson: check each point of the path against its own row, or let the tool do it.**
3. **Kept:** the same colours, with the middle of the fringe pulled up to y 82 to 86.

### The result

![The ninth head in the game at noon, from all round](faces/ninth-head-game.jpg)

![The eight approved heads and the ninth, each called out to the same spot](faces/ninth-beside-eight.jpg)

In the first picture the two rows are two different men wearing the same head (Pvt. Rudd above, Pvt. Brennan below). That came from fault 4 in section 11, since mended, and is not part of the example. In the second picture, head 3's man under the helmet had not finished walking up when he was photographed, so he leans in and looks bigger. Ignore that.

What to notice:

- His hair number is near black, but in full sun it draws as a very dark brown. That is normal: the sun lifts every dark colour. Compare heads 1 and 5.
- Under the helmet he and head 6 are the closest pair: both fair with dark hair. They are told apart by width (87 against 79), brow (12 against 10) and nose. That is enough side by side, but it is the weakest difference in the set. If he were going into the game I would ask Troy whether he wants this man or a moustache on him.
- Adding him changed which head most of the other men wear. See section 8.

### The steps, in order

1. Decide in words who the man is and which of the eight he must not be mistaken for.
2. Choose numbers inside the ranges of section 4.
3. Try them in a scratch copy first, on the bench. It takes seconds and starts no game:
   ```
   cp src/js/08-trial-heads.js tests/.out/try.js        # edit tests/.out/try.js
   docs/faces/tools/bench.sh /tmp/try.png '?src=/tests/.out/try.js&heads=8,6,1&views=0,35,90,180'
   ```
4. When he looks right, make the edits in `src/js/08-trial-heads.js` and run `node docs/faces/tools/head_check.mjs`.
5. Photograph him in the game (section 9) and go through the checklist (section 6).
6. Show Troy the new man **beside the others**, bare-headed and under the helmet. Say in one line how he differs.

## 6. Checklist before you show Troy

First, with no browser:

- [ ] `node docs/faces/tools/head_check.mjs` says: lists complete, numbers in range, the skull under the hair.

On the bench (soft light), front, three-quarter, side and behind, with and without `hat`:

- [ ] **Front.** Two dark eye blocks, level, each under a brow. The brows read as two clear dark ridges. The mouth is thin and calm. If there is a moustache, it is wider than the mouth and does not look like lips.
- [ ] **Three-quarter.** The brow stands out over the eye. The nose shows a flat front and a sloped side. No lock sticks out from the head like a horn.
- [ ] **Side.** A clear profile: brow, nose wedge, lips, flat chin. The lock ends lie on the head. The ear is clear of the hair.
- [ ] **Behind.** Hair only. **No speck of skin through the hair**, at the back or on top. The hairline at the nape is straight and above the neck.
- [ ] **With `hat`.** The hairline is clean. No hair hangs below the brow line.

In the game at noon (section 9 has the commands):

- [ ] **Looking at you, helmets off.** The face holds together in hard sun. The sunlit planes of a fair man are not blank white: you can still see the brows, the nose and the mouth line. Hair and skin are clearly two colours.
- [ ] **Looking at you, helmets on.** The rim does not cut through the brows. Both eyes show. A little hair shows at the temples. No hair comes through the helmet.
- [ ] **From the side and behind, helmets on.** Hair shows below the rim at the back. Nothing pokes through the shell.
- [ ] **Complexion.** Judged in this picture, he is between fair and an olive tan. He does not read as Black.
- [ ] **Beside the others.** In a row with all the heads, you can tell him from each one at a glance, helmets off. Helmets on, you can still tell him from his nearest neighbour.
- [ ] **In the row of five** (2 metres away, as you usually see men): his brows and eyes still read as dark marks. His mouth has not vanished.
- [ ] **Nothing funny.** He looks like an ordinary young man of 1942. No freckles.

Two things that are normal and not faults:

- When a man is not looking at you, his face is tipped down a little (6 and 7 degrees on the two men measured for this guide). Under a helmet the rim then sits right on his brows, and from a little above it hides them. When you come within five and a half metres of a standing man, he turns his face to you and the brows show clearly again. Compare "looking at you" with "front, at ease" below.
- In the `fig ... faces` pictures made for this guide the first man (Sgt. Whitlock, face 0) leaned toward the camera, so his picture looked different from the rest. If that happens, judge the head on another man who wears it (face 8 wears the same head as face 0).

![Approved heads in the game at noon from all round](faces/game-all-round.jpg)

The row of five as the game shows it: [faces/row-of-five-bare.jpg](faces/row-of-five-bare.jpg), [faces/row-of-five-helmet.jpg](faces/row-of-five-helmet.jpg).

## 7. Do not

Each of these was tried on the way to the standard, and was wrong.

1. **Do not paint a face on a low-poly head.** No lashes, irises, lids, or soft shadow painted over a shape. Troy called painted faces "awful" and "weird and uncanny". Every feature is a shape.
2. **Do not make eyes wide or round, do not let them droop at the outer corner, and do not put a dark bar over the eye.** All three make a man look sleepy or strange. The eye is one small, level, dark block.
3. **Do not make men different by stretching the whole head.** Doubling every difference made two men long, narrow and pointed. The skull, the features and the flat chin stay in the family; what differs is the face below the cheekbones, by the list `shape` and inside its ranges (section 4).
4. **Do not give a man pale, filled-in glasses**: they read as bulging eyes. If glasses are ever wanted, they are thin frames. **Do not give him a small square moustache under the nose**: it was tried and taken out (commit `f4fcad4`; the reason was not written down). A moustache is as wide as the mouth or wider.
5. **Do not draw the hair in at the back.** The skull shows through: a bald patch from behind. The cap keeps its full depth. Always look from behind.
6. **Do not make lips wide, pink or wedge-shaped, and do not make a moustache red-brown.** The first reads as lipstick; the second reads as a second pair of lips. Thin lips near the skin's colour; a moustache pulled toward dark brown.
7. **Do not let a fair man wash out.** In noon sun a pale face with pale brows loses its features. Brows and eyes must be dark enough to read. That is why every colour is taken down by `TRIAL.tone` and the brows are the hair at 63%.
8. **Do not let the helmet differ from man to man.** The Army's M1 came in one size: 9.5 inches wide, 11 long, 7 deep. Every low-poly man's head bone has the same scale, and the helmet hangs on it. Make a face wider with `W`, never by scaling the head.

And from the period rules: no man who reads as Black in this unit, no freckles, no comedy.

Three more that this guide adds:

9. **Do not reorder `TRIAL_HEADS`.** A head's brow tilt and hair waves come from its place in the list (section 4).
10. **Do not copy a reference picture into the repository or trace it.** Describe it in words and build our own head.
11. **Do not judge a face from the front only, or on the bench only.** The faults in this list were found from behind, under the helmet, and in the noon sun.

## 8. How a head is joined to a man and to the helmet

- **The body.** A low-poly man has a body with no head of its own. There are two body shapes, built in `src/js/08-soldier-figure.js` (line 456): `helmet3`, which wears the helmet, and `bare3`, which is bare-headed.
- **The head.** `trialHead(i, hat)` (`08-trial-heads.js`, line 59) makes a mesh of head `i` and places it so that its eyes are 0.14 m above the head bone (`TRIAL.eye`), facing the way the man faces. The mesh is added to the man's head bone, so it turns and nods with him.
- **Putting it on.** `figSet(m, on, again, heads)` in `src/js/09-men.js` (line 136) does it: `heads` 1 is under the helmet (the default), 2 is bare-headed. It picks the body shape, hangs the head, and repaints his hands in the head's complexion (`trialSkin`).
- **One size of head bone.** `faceShape` (`09-men.js`, line 131) sets the head bone's scale to `FIG_HEAD` (1.16) on every low-poly man. The helmet is part of the body shape and hangs on that bone, so it is the same size on everyone.
- **The helmet.** It is the US M1, built by the function still named `helmet2` (`08-soldier-figure.js`, line 533), in the M1's proportions. On these heads it rides 8 mm higher (`TRIAL.hat`). Under it the head is built with `hat` true, so the locks are left off and only the cap is inside the helmet.
- **Which head a man gets.** `trialPick` (`08-trial-heads.js`):
  ```js
  const trialPick = m => m.i % TRIAL_HEADS.length
  ```
  His number among all the men (`m.i`), modulo the number of heads. Men made one after another differ, and a man keeps his head whatever is done to his helmet. For the platoon `m.i` is the man's place plus 4, so with eight heads Sgt. Whitlock (place 0) and Pvt. Rudd (place 8) both wear head 4.
- **So adding a head moves faces about.** With nine heads nearly every man's head changes, because the count the pick is taken modulo has changed. Today that does not matter, because no man's face is his own yet (section 10). Once named men have fixed faces, this line must be replaced by a table of who wears what.
- **Who has these heads.** Only men whose shape is `helmet`. In the look test at its starting hour that was 63 of the 83 men in camp. Officers in caps and men in other kit keep the first figure.
- **Where.** The low-poly soldier and these heads are built only in the look test and the test page (`FIG2`, `08-soldier-figure.js`, line 337). The game people play still shows the first figure.
- **No blink.** `eyeMan` in `src/js/09-eyes.js` (line 35) skips the blink for a man with one of these heads. His eyes are blocks; there is no lid to close.

## 9. How to see a head

### The look test

Build with `python3 tools/build.py` and open `dist/look`, or open any build of the game with `?look` on the address.
Every man in a helmet is the low-poly soldier with one of the heads. The bar has two buttons you need:

- **Faces**: five men of the platoon come and stand in a row. Press again for the next five.
- **Helmets: on / Helmets: off**: takes every helmet off, or puts them back.

### The test commands

Run from the top of the repository. Give each run its own port if another copy of the game is being tested. At most two test browsers run at once on this machine; the runner waits its turn. A run takes 2 to 3 minutes. Run one at a time.

```
FL_PORT=8771 tests/run.sh fig <name> heads faces    # helmets on:  ten men square on, tests/.out/fig_<name>_face0.png ... face9.png
FL_PORT=8771 tests/run.sh fig <name> bare faces     # helmets off: the same
FL_PORT=8771 tests/run.sh fig <name> heads          # the row of five: front, side, back, chest, pair, pairlow
FL_PORT=8771 tests/run.sh fig <name> bare
```

- Pictures are 900 x 760. The face is roughly rows 200 to 560 and columns 270 to 630.
- **Which head is on which face** (eight heads): face k wears head (k + 4) % 8, helmets on or off, so faces 0 to 3 wear heads 4 to 7 and faces 4 to 7 wear heads 0 to 3.
- The men look at the camera in these pictures, as they do when you talk to them.
- Use a new `<name>` for every run. A run with the same name overwrites the last one's pictures. (I lost a run that way.)
- Lines in the output about `accounts.google.com` and `agent-proxy` are noise.
- `FL_FACES=1` prints numbers for the old painted faces. Ignore it.

### The tools in `docs/faces/tools/`

| Tool | What it is for | How long |
|---|---|---|
| `head_check.mjs` | Lists complete? New heads inside the ranges? Skull under the hair? No browser. `node docs/faces/tools/head_check.mjs` | 1 second |
| `bench.sh`, `bench.mjs`, `bench.html` | Draws heads alone, from any side, from the real source file or a scratch copy. `docs/faces/tools/bench.sh out.png '?heads=0,8&views=0,35,90,180'`. Add `&hat` for no locks, `&noon` for a hard overhead light, `&px=2` for bigger, `&src=/tests/.out/try.js` for a scratch copy. | seconds |
| `turnaround.mjs` | In the game at noon: calls chosen men out one at a time to the same spot and photographs each looking at you, then from the front, three-quarter, side and behind, helmets on and then off. `FL_PORT=8771 FL_MEN=8 FL_FRONT=1,6 FL_TAG=x tests/run.sh ../docs/faces/tools/turnaround`. Men are named by their place in the platoon. | about 20 seconds a picture; 14 minutes for the run in section 12 |
| `ranges.py` | Writes the scratch file behind `ranges.jpg`: head 7 with one number changed at a time. | 1 second |
| `make_pictures.py` | Crops, labels and assembles the pictures in this folder (OpenCV). | seconds |

The bench's light is not the game's light. Use the bench to get the shape right and the game to judge colour.

## 10. What is not built yet

- **Eight heads for everyone.** The eight repeat across the 35 men of the platoon and the rest of the camp. Men at places 0, 8, 16, 24 and 32 have the same face. The game needs many more heads, made by the steps in section 5.
- **No man's face is his own.** Each named man should have a face matched to his character (age, where he is from, how he is written). Today a man's head is only his place in a list. When that is done, `trialPick` becomes a table.
- (27 Dec: blinking, talking and expressions are built. See section 13.)
- **Only men in helmets.** Officers' caps, cooks, and men in PT kit have no body shape for these heads.
- **Only in the look test.** The game itself still shows the first figure and its painted face.
- **No older men.** All eight read as about the same age. Nothing in the numbers makes a man older (no grey hair has been tried, no lines). Ask Troy before trying.
- **Every fringe sweeps the same way.** A parting on the other side would add variety. It has not been tried or shown to Troy.

## 11. Faults found while writing this guide

These were in the approved heads as they stood at `5bcac5c`. Faults 1, 2, 3 and 4 were mended in the commit that added this guide; they are kept here because each is a way a new head can go wrong.

1. **Head 4: the skull shows through the hair at the back.** Three small points of skin, visible from behind, bare-headed. Its hair height is 47, the flattest of the eight. I tried every height from 33 to 50 on all eight heads: up to 43 the skull is covered on every head; from 44 it starts to come through. Mended: the number is now 43, which makes head 4's hair a little fuller. The picture below shows it before the mend.

   ![Head 4 from behind: the skull through the hair](faces/skull-through-hair-head4.jpg)

2. **The third number of each row in `TRIAL_HEADS` (width) is not used.** The comment at the top of the file lists it as one of the head's numbers. The real width is the `W` list.
3. **A comment in `08-trial-heads.js` (line 41) still names the file of the rejected head**, which has been deleted.
4. **A man's face changes the first time the Helmets button is pressed.** In the look test at `5bcac5c` a man of the platoon starts with head (place + 4) % 8, because his head is first chosen while he is being made, before he is in the platoon list (section 8). Pressing "Helmets: on" once chooses again by his place, and from then on it stays. I read this off the running game: Sgt. Whitlock started with head 4, wore head 0 after one press, and still wore head 0 after a second press. So `fig <name> heads faces` and `fig <name> bare faces` show different heads on the same man. A mend would be to choose the head one way only, for example by `m.i` alone, or to give the platoon their heads after the list is made. Mended: the head is now chosen by `m.i` alone.

## 12. How the pictures were made

All pictures in `docs/faces/` were rendered from this game's own code for this guide. None is copied from anywhere else.

| Picture | From |
|---|---|
| `approved-eight.jpg` | `tests/run.sh fig std bare faces` and `fig hel heads faces` at commit `9d5746f`. Faces 8, 1, 2 ... 7 are heads 0 to 7. |
| `approved-eight-bench.jpg`, `features-labelled.jpg`, `features-helmet-and-mouth.jpg` | the bench, at `9d5746f` |
| `ranges.jpg` | `ranges.py`, then the bench |
| `skull-through-hair-head4.jpg` | the bench at `9d5746f`, and the same `turnaround.mjs` run as the ninth head's pictures |
| `row-of-five-bare.jpg`, `row-of-five-helmet.jpg` | the game at noon at `9d5746f`: the row as `tests/fig.mjs` frames it |
| `ninth-head-tries.jpg` | the bench, from scratch copies of the file |
| `ninth-head-game.jpg`, `ninth-beside-eight.jpg`, `game-all-round.jpg` | `turnaround.mjs` at `5bcac5c` with the example patch applied: `FL_MEN=8,4 FL_FRONT=9,1,2,3,5,6,7 FL_TAG=nine`. With nine heads a man at place k wore head (k + 4) % 9 with the helmet on and head k % 9 with it off; `make_pictures.py` puts each head under its own number. |

The code that builds the heads did not change between `9d5746f` and `5bcac5c`: only comments, and the removal of the rejected head. I checked that heads 0 to 7 built with the example patch applied are identical, point for point and colour for colour, to the approved heads. So pictures of the eight taken from the example build are true pictures of the approved heads.

To make the labelled pictures again: put the raw screenshots in `tests/.out/facedoc/` under the names `make_pictures.py` reads, then run `python3 docs/faces/tools/make_pictures.py`.

## Eyes shut (25 Dec 2026)

A man asleep wears the same head with his eyes shut: `trialHeadGeo(i, hat, true)`. In this style a feature is a shape, so a shut eye is one too: the lid, a block of the skin a shade
darker (0.9) and the size the eye was, and the lashes, one thin dark bar along its lower edge. Nothing else on the head changes. Men in their bunks use it (`sleepHead3` in
`src/js/07-mess-and-beds.js`); `tests/run.sh sleepers <name>` photographs them close by daylight. A blink is not built: it would swap to this form for a few frames.

## A head for a named man (25 Dec 2026)

Each of the sixteen named men has a head of his own: `MEN_HEADS` in `src/js/08-trial-heads.js`, one row a man, keyed by his name as the game writes it ("Sgt. Whitlock"). A row starts
from one of the eight (`base`: its fringe and the sweep of its locks) and sets every other number for him, inside the ranges on this page: `skin`, `hair`, `W`, `shape` (the list
under "The face shape"), `nose`, `thick` and `tilt` for the brow (-1 stern, 0 level, 1 mild), `mouth`, `height` of the hair, `style` (whose locks), `lockR`, `side` (a lock at the
temple), `stache`. Since Troy found some of the first sixteen alike, a row can also set: `eye` [half-width, top, bottom] (the eight are [8, 142, 154]; keep the
half-width between 6.8 and 9.2 and the height between 8.5 and 14.5), `gap` how far the eyes stand from the middle (33 to 39; the eight are 36), `ear` (1 to 1.3), `crop` (hair cut
close, no locks, with `height` 43), `fringe` the hairline, `glasses` (wire spectacles), `scar` (-1 or 1: which cheek). To add a man: add a row. To change one: change his numbers. `trialPick` gives a man his own head when a row carries his name, and otherwise one of the eight.

Three rules that came out of making them:
- Complexions are the eight's own or between them. Those were judged in the game's noon sun; a new, deeper one has to be judged there too before it goes in.
- A named man's brows are pulled toward dark brown by how fair his hair is (the code does this), or a fair man's face washes out at noon.
- Two men must differ at a glance in at least two of: shape, hair colour or cut, complexion, eyes, a moustache, spectacles, a scar. Hair colour alone is not enough for two fair men side by side.
- Pale complexions all wash out to the same white at noon. Keep the palest for two or three men and give the rest a tone with more colour in it.
- A mark has to be darker than the skin to be seen in the sun: a pale scar vanished.

`tests/run.sh named <name>` stands the sixteen in a row at noon and photographs them four at a time in helmets and bare-headed, then each man alone, square on.
The rows are drafts written from the men's page; Troy changes any he likes.

## Every other man (25 Dec 2026)

A man with no row of his own is dealt one: `dealtHead` in `src/js/08-trial-heads.js`. From his number among all the men it picks one of the eight to start from, moves its shape
a little, and deals him a complexion and a hair colour from two short lists (`DEAL_SKIN`, `DEAL_HAIR`), eyes, brow, nose, mouth and ears; one man in four is cropped, about one in
eight has a moustache. The same number always gives the same man, and nothing is thrown on the game's dice. Every value is held inside the ranges on
this page. To change who turns up, change the lists or the odds; to fix one man, give him a row in `MEN_HEADS`. `FL_OTHERS=1 tests/run.sh named <name>` photographs sixteen of them.

## The same heads, lit smooth (25 Dec 2026, late)

Troy, of one of the eight on ChatGPT's smooth soldier: "I like these eyes", and of the rest of that look, "I LOVE everything else". He did not want that draft's own new face
(real eyes with a white, an iris and lids). So the heads are these heads, every number on this page unchanged, drawn rounder: with `SMOOTH_MEN` on, `trialSurface` draws a
ring between each two of a surface's own, takes the corners off the four-sided pieces (brows, eyes, lips), and joins neighbouring faces at shared points so the light rounds
each surface; each surface's two ends keep points of their own, so a brow still ends square. The eye is still one dark block. See `docs/chatgpt/README.md`, "The smooth
soldier", for the body and the switch.

### The smooth men's mouth, and the default expression

Troy, 26 Dec, with a screenshot of one of these heads as ChatGPT's page shows it: "Why don't the lips match what came from ChatGPT?", and a minute later: **"This is the
default expression the soldiers should have. These are soldiers."** The mouth in that picture is shut and level: a thin darker upper lip, a straight dark line, a lower lip.

They were the same lips (ChatGPT's page runs this file's own code). The difference was light. Its page lights a face softly from the front. Our sun is high, and at noon it
only grazes an upright face, so any slope that faces up is about twice as bright as the face and any that faces down is dark. Lit smooth, each lip's ridge went bright above
and dark below: the upper lip and the line were lost, and what was left was a pale shape with a curved lower edge, which reads as a faint smile on every man.

For the smooth men (`if (SMOOTH_MEN)` at the lips in `trialHeadGeo`; the faceted men keep the lips they were approved with):

- each lip is a flat plate standing upright on the face, so it is lit as the face is lit and its colour shows; the upper lip leans a hair forward at the top;
- colours are the man's own skin deepened and reddened: the upper lip plainly (`up`), the lower a little (`low`); the line is nearly black and a little wider than the lips;
- the line is drawn bolder than life (2.8 units), because at the size a face is on screen a true one is half a dot high;
- small four-sided pieces are rounded along their length as on ChatGPT's page (`trialSurface`).

Rules: **a soldier's mouth is shut and level; nothing about a face may read as a smile by default.** No slope on a lip may face up or down. Judge a mouth in the game at
noon (`tests/run.sh fig <name> bare faces`), never on the bench alone: the bench's light is kind.


**Read this first: the real cause was two necks (26 Dec).** Troy had to say it three times before it was found: "It's when the character turn their heads. I want the head
and neck to be one connected part." ChatGPT's soldier has a neck of its own, fixed to the neck bone, and our head brought a second, fixed to the head bone. Standing straight
one sat inside the other, so every check of a man facing front passed; when a man turned his head to look at the player the two parted. Now:

- the body's own neck is left out (`buildTrooper`, the line that skips skin in the `Neck` group);
- a head on ChatGPT's soldier is bound to the skeleton (`gptHead` in `09-men.js`), not hung on the head bone: from the chin up it goes wholly with the head, below the chin
  partly with the head and partly with the neck bone, and from `NECK_STILL` down wholly with the neck, so the neck turns with the head and stays in the collar;
- the head's neck runs right down into the collar at the width the body's neck had there (`NECK` in `trialHeadGeo`); a man asleep keeps the short neck.

Lessons: check a man with his head TURNED, not only facing front (`tests/run.sh neck` holds the camera to one side long enough for him to turn); and when a fix does not
change what he sees, stop polishing it and look for a second copy of the thing. This applies to faceted men too.

**The fold of the jaw runs along the rings (26 Dec, later).** With one neck, Troy circled two jaws: "Better but there's this like jagged part". Where the face comes out
of the neck there is a fold, and it runs from under the ear down to the chin. The skin's rings were level, so the fold crossed them corner to corner and the light showed
each step. Now (`trialHeadGeo`, the smooth men's block):

- each of the twenty-four lines up the neck finds how high the face comes out of the neck along it (`crease`), and the rings pass through those heights: four of neck
  below the fold, one along it, three of face above, with the chin's bevel and the jaw's corner each on a ring too;
- the rule that widened the neck up into the jaw is gone (it made a second fold); under the chin the throat is carried out to meet the chin instead;
- each four-sided face of the skin is cut corner to corner the way that bends it least (`flattest` in `trialSurface`), so the two sides of a face are cut as mirrors;
- the neck's deeper shade starts at the fold.

Rule: on a smooth figure a fold must run along the rings of the mesh, never across them. Check a jaw from low in front with the light from above
(the bench: `&tilt=-0.3&sun=-0.6,1.5,0.25`). The skin is also lighter for it: about 2,460 triangles a head, from about 3,500.

What follows is the earlier work on the head's own neck. Its level rings and its slope rule have been replaced as above.

Troy, 25 Dec, circling necks in the look test: "something weird going on with the neck. Can we just make the neck connect to the head so it doesn't look like two pieces";
and after a first try that tucked the neck up inside the jaw, "Still there. Should we have ChatGPT fix it in the model?" (No: the heads are ours, and its page has the same
neck.) The neck had been a tube pushed up through the underside of the jaw. Wherever two surfaces cross there is a line, and lit smooth it was a jagged one from chin to ear.

With `SMOOTH_MEN` on, the skin is ONE surface from the collar to the crown (`SKULL` and the block under it in `trialHeadGeo`):

- Below the fourth of the head's own rings, each ring is the neck's outline and the head's outline at that height taken together (whichever stands further out, looking from
  the middle of the neck), drawn at the same points round as the head's ring above, so the rings join with no seam. From that ring up nothing is changed.
- No shelf under the jaw: going down from the jaw the outline may draw in only about as fast as it goes down (faster under the chin, so the chin stands clear of the throat).
  A shelf's underside is one thin dark line in the sun.
- The neck is a shade deeper than the face, coming in gradually under the chin. A sudden change of colour anywhere near the jaw reads as a join.
- For its shadow only, a smooth head is drawn a little smaller (`headShadow`), so the jaw does not throw a stepped line on the neck.
- Tried and dropped: a separate neck that follows the head from just inside it (the two wove through each other: a torn edge), and one kept well inside it (a clean line,
  but still a line).

`tests/run.sh neck <name>` photographs three men's jaws close from low down, at 10:11 by default (`FL_T` for another minute of the day). The faceted men keep the tube.

## Haircuts and more ways to tell men apart (25 Dec 2026)

Troy: "all the men kind of have the same haircuts... give some of them kind of like the fringe cut... the fade on the side", and of the faces, "I want the player to be able to
get to know the faces... let's just do one more round of just uniqueness." He asked for period photographs and the series to be used as examples. They are taken as a manner
only: what cuts men wore and how far faces differ. No real man's face, and no actor's, is copied; our men are our own.

**Clipped sides were turned down (Troy, 25 Dec, 22:16, on seeing them: "it looks kinda weird so I think just do without the haircuts? Maybe just different hairstyles instead").** No man has `sides` now; the hair is one colour all over, as on the approved eight, and men differ by the shape of the top. Do not bring the bands back unless he asks.

**What the period gives.** The Army's rule in the war was short hair. Most men wore a medium-short tapered cut: the sides and back clipped close, the top short, or longer and
combed neatly across or back. New men got a crew cut. So there is a real range, and it is a narrow one: no long hair, no beards.

**A row in `MEN_HEADS` can now also set** (all optional; a man without them is as he was):

| field | what it does | range |
|---|---|---|
| `sides` | clipped sides. Turned down: in the code, on no man | - |
| `top` | `'swept'` locks across the forehead; `'curly'` the same in thick waves; `'crew'` short all over, no locks; `'flat'` a flat top; `'back'` combed back with height in front; `'wavy'` thick hair up and back in waves | one of six |
| `flip` | the hair combed the other way | true |
| `part` | a parting, a line of scalp, on the side it is combed from (swept or curly only) | true |
| `drop` | the locks worn lower on the forehead: a fringe | 0 to 9 |
| `pomp`, `wave` | how much height in front; how much wave | 0 to 12; 2 to 5 |
| `bridge` | a bump (+) or a dip (-) half way down the nose | -1.5 to 2.5 |
| `tip` | a longer nose (+) or a short turned-up one (-) | -2.5 to 3 |
| `bend` | a nose once broken, set to one side | 0 to 3 |
| `browIn` | where the brows start: 12 nearly meeting, 19 wide apart (the eight: 16) | 12 to 19 |
| `neck` | a thicker or thinner neck (the eight: 1) | 0.92 to 1.08 |
| `lines` | an older man's lines from the nose past the mouth. In the code, on no man: tried on Hale and Tolliver, it read as whiskers | - |
| `cleft` | a cleft chin | true |
| `stache` | `true` the moustache the eight have; `'pencil'` a thin trimmed one; `'heavy'` a full one. All are wider than the mouth | - |
| `mole` | a mole: [how far from the middle, how far down] | on the cheek |

**Rules.**
- Clipped hair is the hair's colour taken part of the way to the skin's, in flat bands, never a painted gradient. The line between long and clipped follows the rings the hair
  is drawn from, so it sits above the ear and drops toward the nape.
- The sides show under a helmet and a cap. The top's shape, the locks and the parting do not: under either, the top is the plain cap of hair, which is what fits inside them.
- The hair still stands off the skull everywhere. Nothing here moves it nearer.
- A back-combed man needs his own `fringe` with the middle lower than the temples, or his hairline is a straight bowl edge.
- Unnamed men get the plain cuts only (swept either way, crew, combed back) and small noses' differences. Kept for the named: the flat top,
  waves and curls, a parting, a fringe, a broken nose, a cleft, a mole.
- A mark is drawn bold or not at all: the first cleft was two dots.

`/home/claude/bench2` in the workspace draws all sixteen (or sixteen unnamed men) from the front, side and back in a few seconds, in a plain light; the game's own light is
`tests/run.sh named <name>`.

### No unnamed man wears a named man's face

Troy, 25 Dec 2026, on seeing the first sixteen: "none of the unnamed NPCs should have the faces of our characters who are named... We don't want them to have the original face
from any of our named soldiers." Two rules follow, both in `dealtHead`:

- **What marks a named man out is kept for the named.** Spectacles, a scar, red hair, grey hair, big ears and eyes far from the ordinary are never dealt. `DEAL_HAIR` holds blacks,
  browns, sandy and dark fair, all a little dull: a warm mid brown reads as ginger in sunlight, and red is Brennan's.
- **Each dealt head is measured against all sixteen named heads** (`headApart`: hair colour, complexion, moustache, the shape of the face, and a little for the cut of the hair)
  and dealt again until it stands at least `DEAL_CLEAR` (0.75) from every one of them. For scale, the two named men nearest each other, in the set Troy approved, stand 0.63 apart.

`node tools/heads-check.mjs` deals the first 200 men and prints how near the nearest comes to a named man. Run it after adding or changing a row in `MEN_HEADS`: a new named man
pushes the unnamed men away from him by himself, and the men who were near him get a different head.

The other companies' sleeping men take two dozen dealt heads between them (`07-mess-and-beds.js`), not the eight standard heads.

## 13. Expressions (27 Dec 2026)

Troy: "can we use facial expressions?", for the wounded, the medic and the men helping, in combat. A man with nothing the matter still wears the face he was approved with: mouth shut and level.

- An expression is the same blocks moved. Nothing is drawn on, no new feature appears but the row of teeth, and the eyes are never made bigger.
- Five shapes can be mixed (`trialHeadGeo`, the parts marked `talk` and `looks`): the mouth open; the brows down and together; the brows' outer ends down and inner ends up; the eyes narrowed to slits; the lips drawn back off shut teeth. Eyes shut are the lids that blink.
- Pain follows the studies: brows lowered, eyes tightened, upper lip raised, mouth open (Kunz, Meixner and Lautenbacher 2019, a review of 37).
- When each is worn is in `src/js/09-face.js`. It is worked out from what the man is doing, so nothing has to be set. `m.look = 'fear' | 'alert' | 'effort' | 'pain' | 'cry'` sets one by hand, for a man under fire.
- Raising the brows alone does not read: they go up under the rim of the helmet. Bring the outer ends down instead.
- Look at them with the look test's Wounded button, 13 of 13.
