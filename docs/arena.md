# The combat arena

Troy, 29 Dec 2026: "We can actually just set up a test combat field a button takes you to a sort of battle 'arena' where we do all our testing of the combat."

A place to find out what a fight should feel like before any fight is in the game. Nothing here touches the camp or the story.

- Code: `src/js/19-arena.js`, all of it. One line each in `13-rifle-canteen.js` (`fire()` hands your shot to `arenaShot`), `19-update-render.js` (`arenaStep` beside `lookStep`) and `tools/build.py` (the page `dist/arena`).
- How to get there: the look test's **Combat** button, or the arena's own page (`dist/arena`), which opens in it. `Fight: 6 v 6` changes the numbers (4, 6, 8) and starts again. `Enemy: fires at you` can be turned off to watch.
- Check: `tests/run.sh arena <name> [seconds] [phone]` runs a fight, prints each side's state and takes pictures from several places (`tests/.out/arena_<name>_*.jpg`).
- It needs the recorded movement (`assets/clips.json`, not in the repository). Without it the button says so.

## What the first version is (29 Dec)

- The field is a place of its own (Troy, 29 Dec: "its own full environments not even in the camp. Just a totally like world space just for combat"). Going in puts the camp away: every object in the scene is hidden except the lights, the sky, the woods, the far hills and the men in the fight (`arenaHide`, run just before each picture is drawn), and everything is shown again as it was on leaving. In its place: a ground of its own laid over the camp's heights and painted from the camp's turf, and a hedge on an earth bank right round a field 68 m by 39 m, with trees in it, made with the camp's own leaf cards and tree builder (`arenaField`). The hedge cannot be walked through. The clock is held at dinner time. Men of the camp are put out of sight while you are there. Two lines of cover 34 m apart: two stone walls and a log pile to a side, 1.05 m high. A farmhouse corner 2.7 m high by you. All of it stops shots and cannot be walked through.
- Your side is the named men of the platoon. The enemy is our own soldier tinted grey: a stand-in until a German uniform has been drawn. Their rifle is the M1 model, fired at a bolt-action's pace.
- Each man keeps down behind cover (the `crouch` recording), comes up (`crouchUp`), aims, fires one to three shots, and gets down (`crouchDown`).
- A shot is aimed at a man who is up before a man who is down. A miss lands on the cover or behind it, and pins the man it was meant for and the men within 3 m of him: a pinned man stays down longer and shoots worse.
- A hit is the game's own (`hitMan`): a bullet in the head kills; otherwise light (he ducks for a few seconds and fights on), bad (he stays down behind cover, out of it) or grave (he goes down where he stood). Behind cover only the head, chest and arms can be hit.
- Your rifle works on them: the shot meets a wall or a man, and where on him decides the wound. A shot passing close pins a man.
- They shoot at you when they can see you. A hit on you is a red edge and a count; nothing happens to you yet.
- The line at the bottom counts each side: fighting, hurt, killed, and the time. The fight ends when one side has nobody fighting.

Every number is in `AR` at the top of the file.

## The wounded (29 Dec; looked up first, and built only from what the game already had)

How it was really done is written up in the project's `claude/first-light-combat-arena.md` with its sources. In the arena, on both sides:

- **Light wound:** he ducks, and after a few seconds behind cover has a dressing on it by his own hand (`bandOn`), and fights on.
- **A bad wound in the arm:** out of the fight. He gets down, dresses it himself, then walks back on his own feet holding the arm (`limpArm`, then the standing hold with `armCradle`) to where the wounded are gathered at the rear.
- **Down** (a grave wound, or a bad one in the leg, stomach or chest): he goes down behind his cover and lies along it (`hurtWrithe`, `hurtMoan`, hands on the place), and the line at the bottom says he is calling.
- **The man beside him** may leave his rifle, go to him and press on the wound with both hands (`tendDo`), if the medic is not there yet, he is not badly pinned himself and he is within 6 m. He goes back when the medic arrives. That is a rifle out of the line.
- **The medic** (T/5 Pruitt on our side) keeps low behind the line, goes to the man who has waited longest and does his whole job where the man lies (`careNew`, `careStep`: look, powder, bandage, morphine, tag).
- **Two bearers** then bring a litter along behind the line, lift him on and carry him to the rear (`litterNew`, `litterStep`), and walk back to their place.
- Riflemen never aim at a medic, a bearer or a man who is out of it.

`arenaAid` decides who goes to whom four times a second; `arenaDown` is the hurt man's own turn, which runs the medic's job and the litter. `tests/run.sh arena-aid <name>` puts a man of each side down and photographs what follows.

Not built: the drag and the shoulder carry (kept for when men cross open ground and one falls in it), the medic, bearers or a helping man being hit, a man dying of his wound, a second medic, the four-man litter team of the manual. The medic's things in his hands (tin, bandage, syrette) are one set shared by the game, so when both medics work at once only one shows them.

## Not in it yet

Moving up or back, flanking, grenades (the player's and the men's), the order wheel, the medic and the drags and carries, a hurt man who crawls or calls, kneeling or lying to shoot, your own wounds, the real rifle sounds, a German uniform and rifle, a lane, a ditch and a gate in the field; German squad tactics round a machine gun (to be researched first).

## The rifle in Lt. Mercer's hands (29 Dec, 10:40 on)

Troy, with a first-person picture from a WWII shooter: "Look how the gun is held. The hand position. Look how not much of the arm is showing. Look at the angle of the gun. All of it. MATCH THIS EXACTLY". The same hour ChatGPT's M1 came back and went in (`docs/chatgpt/README.md`, "The rifle").

- **Measured, not judged by eye.** The method: lay the same grid over his picture and ours and read off the rear ring, the front sight, the thumb tip, the cuff and the two edges of the sleeve at the foot of the picture.
- **The lens.** Shooters draw the rifle through a narrower view than the world (about 75 degrees across; ours is 100). Without that our rifle, put at the same places, was long and thin. `GUN_HIP.vm` (1.6) draws the rifle and hands that much larger across and up; it eases to 1 as the rifle comes to the eye, so the sight picture is as it was.
- **Where things are** (`GUN_HIP`, `GUN_HANDS` in `13-rifle-canteen.js`): rear ring 78% across and 58% down, front sight 57% and 54%; the rifle nearly straight ahead. The left hand comes under the wood from the left, thumb up the near side to the handguard; the forearm runs back at the eye, so only the cuff and a short wide piece of sleeve show. The right hand is out of the picture.
- `fpHand` (16-wash.js) takes a third argument for a thumb laid along something. `window.__arena.hold` lets a test change the hold and rebuild the hand without reloading.
- **Not matched, and why:** the hand is our own simple hand (smooth, one skin colour, no hair or knuckles) and the scene has our lighting, so it will never look like their painted one; the reference rifle carries a bayonet and ours does not.
- Checked in the workspace browser only: hip and eye pictures at 16:9, a 30-second fight with every rifle within 0.58 m of its man's right hand on every frame, and the usual arena run.

## Knowing you hit a man, and the lines brought closer (29 Dec, 15:00)

Troy, asked which way the game should tell you a shot landed: "I like what cod does. Also I think they use haptics? Can you research it?", then left the choice ("Idk what should it be?") and agreed to it; and "can you move us closer together too btw so it's easier to get a hit".

- **Looked up first.** That game confirms a hit with a broken X at the sights and a short sound, made so you know at once your shots are landing (PC Gamer's interview with its sound team). Its controller shake is for the gun firing, the weight of the trigger and things happening to you, not for a bullet landing; many players turn it off. Most of its story campaigns do not use the X at all.
- **Decided:** blood and the man's reaction always; a sound always; the X on, with a switch; the controller shakes when the rifle fires and when you are hit, not when your shot lands.
- **Built:** `sfx.hitTick` (the tick at the sights, heavier on a kill), `sfx.smack` (the bullet going in, for any man hit by anyone, late and quieter with distance), `sfx.hurt` (you are hit) in `11-sound.js`, all shaped noise; `rumble('fire' | 'hurt')` in `18-controls-menu.js` (numbers in `RUMBLE`), with the kick in the trigger where the controller has trigger motors; a Hit mark: on / off button in the arena.
- **The lines are 20 m apart** (34 before; `AR.gap`). `AR.hit` came down from 0.5 to 0.3 with it so the men hit each other as often as before and the fight keeps its pace.
- **The three sounds were taken out the same hour** (15:09; Troy: "I don't think we need any of those sounds except the rifle shooting which we already have"). A hit is known by the X, the blood and what the man does; the only sound of shooting is the M1's own shot and its clip. Five ElevenLabs sounds made at 15:07 for the same job were never put in.
- **Not checked:** nobody has felt the shake. The workspace browser has no sound out and no controller. Checked there: a one-minute fight, the wounded run, and a shot from mid-field landing with no errors.

## The wounded, as it was really done (29 Dec, 16:28 on; this replaces "The wounded" above)

Troy, of the first way: "Did they bring stretchers right out in the middle of the battlefield? Did people just grab men right in the middle? Right now it just looks weird or something. Research how this all works." Then: "build it like real Combat... AS CLOSE TO REAL BATTLE AS POSSIBLE."

Looked up first (sources in the project doc `claude/first-light-combat-arena.md`): riflemen were told to stop for nothing; the aid man went to the man where he fell, did quick work and dragged or carried him off; the wounded were gathered in protected places; litter squads came forward to those places from the battalion aid station; crossing open ground under fire was the costly exception.

What the arena does now, both sides alike:

- **Nobody leaves his rifle.** The rifleman who knelt to press on a wound is gone.
- **A man shot at his wall goes over backward** and lies as he fell, boots to the enemy, head to the rear, 1.5 m behind the wall and under its cover. (He lay along the wall before, head to foot with the man beside him.)
- **The aid man is with his squad**, bent low under cover behind the building at one end of the line (ours at the south end, beside the player; theirs at the north). He runs to a man low (the recorded low run), round the end of the building's wall and along behind the line.
- **He works where the man fell, quickly:** a look, a tourniquet for a lost limb, sulfa, a bandage, morphine. No tag: that is for when there is time.
- **Then he drags him off the line** (the game's drag): straight back from the wall, round toward the nearer end of the line, and down behind the building there. Three places at each end (`AR_POST.slots`).
- **There the wounded wait.** No rifleman on the other line can see those places: the check counts it for every place.
- **The litter comes only when the other side has not fired for 5 seconds (`AR.lull`) or the fight is over**, and only to that place: in by the gateway in the hedge behind the building, turn round on the spot, out the same way. Rearmost man first.
- **A man who can walk** goes straight back from the line and out by the nearer gateway.
- A building corner 2.7 m high now stands at both ends of both lines, and the gateway behind each is 10 m wide.

Every state is still said in words: "Pruitt is going to Hollis", "Pruitt is dragging Hollis off the line", "Hollis is under cover behind the farmhouse, waiting for a litter", "Their fire has slackened. The litter is coming up for Hollis", "Hollis is off the field, on a litter".

Check: `tests/run.sh arena-aid <name>` (one of each side and an arm wound; the firing is stopped at 60 s), and `tests/run.sh arena-aid <name> 310 multi` (three of ours down at one end). Both count, every frame, a rifleman off his post and a litter starting while the other side is firing: both must stay 0.

**Not real yet, said to him:** two bearers, not the manual's four (the game has the two-man carry); the dragging man walks upright (as Troy asked of the drag on 27 Dec), where under fire he would keep lower; the aid man and the bearers are never shot at or hit; nobody dies of his wound while he waits.


## Kneeling and lying to shoot (29 Dec)

Troy: "The other chat is adding crouching and shooting animations and more. Look at main branch and pull in that stuff", then "Can you add in these to combat where it fits? We also
have laying down with rifle too etc. the ai needs to know how to use those".

`main` (0d54f07) is merged into this branch: the clothes clock, the officers, Mercer's own crouch and lying down, footsteps, the mud pit and `09-stance.js`. The recorded moves the
positions need are in the kept-out `assets/clips.json` (75 recordings; the copy here was taken from the published page).

Where each position is used is decided by what a man can fire over. Measured on our soldier: a standing rifle is at 1.5 m, a kneeling rifle at 0.97 m, a lying rifle at about 0.2 m.

| What he is behind | Hidden | To fire | In `19-arena.js` |
|---|---|---|---|
| Wall, chest-high (1.05 m) | crouched | stands | `kind: 'wall'` (as before) |
| Log pile, now 0.81 m (was 1.05) | lying, 2 m behind it | comes up on a knee, then flat again | `kind: 'low'` |
| Nothing (the gap between a wall and the logs) | never | lying, and stays lying | `kind: 'open'` |

Posts along a line, south to north: three wall, one open, three low, one open, three wall. At 6 v 6 that is three at walls, one lying in the open, two behind the logs.

`arenaStance(A, dt, live)` runs a man of kind low or open with the same four states as before (low, rise, aim, drop) and the camp chat's `stanceTo` / `stanceStep` / `stanceFire`.
Nothing of theirs is changed.

Numbers that change a hit, all in `AR`: a man lying is hit 0.35 times as often as a man standing at a wall (`proneK`), a man kneeling behind the logs 0.7 times (`kneelK`); a man
lying facing the enemy is hit in the head, arms or shoulders only (`zonesProne`). Mercer lying is 0.35 as well.

Hit while lying or kneeling: a light wound plays the lying flinch (`stanceHit`); a man put down rolls on to his back where he is. One who was lying facing the enemy has his head
toward them, so the aid man swings him round by the collar before pulling him back (`A.swing`). An arm wound: he dresses it lying down, gets up and walks back.

Checked in the test browser only: `tests/run.sh arena s1 90` (no errors; leave check clean); `FL_PICK=3,2,4 FL_UP=1 tests/run.sh arena-aid k1 130` (a kneeling man of each side put
down while up, a low man's arm wound, a lying man down: all through aid, drag, wait and litter; `leftRifle 0`, `litterUnderFire 0`); `tests/run.sh arena-aid p1 100` (four of ours
down, nobody still fighting on either line can see where the wounded lie, from the height each man's eye is really at).

Not done: nobody reloads in view (the lying reload recording exists, `stanceReload`); no man changes from one kind of cover to another; the wall men do not kneel at all.

## The town: the church square of Sainte-Marie-du-Mont (29 Dec, evening)

> **Out of date in part.** The straight-block plan described under "How the fight sits in it" and "What is true to the place" was replaced the same night by the real map: see
> "The town on the real map" and "Every soldier thinks for himself" at the end of this file. What was looked at, below, still stands.

Troy: "maybe use a European town for our combat area since that's what will be happening"; "We really need the town because it will give us the proper environment"; "Make sure you
understand the art style. Look at the camp first to see it"; "Make sure the town is accurate as possible. Use Birds Eye view photos too to get a look at the layout".

Code: `src/js/19-arena-town.js` (all of it), called from `arenaField` in `19-arena.js`. The field, its hedges and its stone walls are gone from the arena; the two lines of cover stand
exactly where they stood and are the same height, so the fight and the handling of the wounded are unchanged.

### What was looked at

- **The camp, for the style**: `05-camp-buildings.js` and pictures of the barracks and headquarters. Big plain shapes in a flat warm colour that lightens toward the top, each face a
  touch different (`put`), crisp pale trim, and surfaces the game draws for itself (wood grain, courses of cinder block), multiplied by the piece's own colour. The town is made the same
  way (`twPut`), with three surfaces of its own drawn in the same manner: limestone rubble in pale mortar (`townStoneTex`), slates (`townSlateTex`), and brick (the camp's block picture,
  smaller). The ground is painted by the camp's own earth picture (`paintDirt`), a little paler and greyer.
- **The layout**: the map of Place de l'Eglise (OpenStreetMap) and the air photograph (Google Maps), both of the square as it stands today. Measured off them: the green round the church
  is an oval about 87 m by 66 m; the church about 54 m long; the road round it 6 to 8 m wide; a small open place on the west side, about 23 m by 20 m, between Rue des Mannevilles and
  Rue du Joly; streets leaving at the corners. No map data is in the game: the plan was measured and redrawn in straight blocks.
- **1944**: the US National Archives photographs of 7 to 12 June 1944 (dday-overlord.com's page of them). They show: the church's west front (a gabled porch with a pointed door under a
  great pointed window, buttresses at the corners), the tower behind it with a clock, a pierced parapet, an eight-sided belfry and a dome with a lantern; a ring of clipped trees round
  the churchyard; a pale gravel square, not cobbles; houses of two floors in rubble stone with dressed stone round the openings, steep slate roofs, chimneys on the gables, small
  dormers, shutters, shop fronts with lettered boards, kerbed pavements, telegraph poles with many wires; the war memorial on a kerbed island with posts and chain; the fountain with its
  pump, a stone pier with a trough, against the gable of a house.
- **The markers in the village** (hmdb.org): the pump stands at the Rue du Joly corner; a public urinal stood on the square; the Germans watched from the tower; the church changed
  hands in the night. And the park's board at Sainte-Mere-Eglise on how the Plain builds: limestone rubble in mortar, cut stone from Valognes or Caen round windows and doors, houses
  mostly of the 18th and 19th centuries.

### How the fight sits in it

Everything is in (u, v) from the middle of the fight: u toward our side (the real west), v toward the real north. The whole plan is turned so that the church lies along u.

- **The enemy's line is the west wall of the churchyard**, the church's west front 15 m behind them. Their two wall lengths are the wall; the gap between is the churchyard's west
  entrance, closed with sandbags (their low cover).
- **Our line is in the small place**, 20 m off: stacked crates, cider barrels and sacks where the two walls were, and the log pile.
- **The ends of our line** are the two corner houses. At the north end the house's yard wall is where Pruitt keeps; the wounded are laid in the side street behind it (Rue des
  Mannevilles), and the litter comes down that street. At the south end the fountain stands against the corner house, and the wounded are laid in the side street past it.
- **The ends of their line**: a walled public convenience (south) and a small stone hut (north), with clipped hedges across the churchyard behind.
- **You start** at the north end of our line.

### What is true to the place, and what is not

True, as near as could be measured: the church in the middle of an oval green with trees round it; the road right round; houses on every side; streets at the corners; the small place
on the west with the war memorial in it and the fountain at its south corner; the church's parts and their order (west front, nave, transept, lower choir, tower on the south side with
clock, parapet, belfry, dome and lantern); the sizes of the green and the church; what the houses are made of and how they look; the gravel; the poles.

Moved or made up, to be said to Troy and put right as he chooses:

1. **The place is deeper and sits square to the church.** Really it is about 20 m deep and lies a little north of the church's door; here it is 27 m deep and centred on the door, so
   the two lines are 20 m apart and face each other. The two streets leaving its corners run straight north and south for their first stretch; really they bear north-west and west.
2. **The churchyard wall is a guess.** The 1944 photographs show the clipped trees and something low and dark under them; whether a low wall, a kerb or a hedge could not be made out.
3. **The convenience's place and shape are mine** (that there was one on the square is recorded); **the stone hut is mine**. Both stand where the fight needs a high corner.
4. **The goods our men fight from are mine**: nothing is known of what stood in the place that day.
5. **The houses are houses of the kind, not the real ones.** Their number, widths and heights are near; no single one is copied. Shop names are plain trade words (BOUCHERIE is in a
   1944 photograph; the rest are not). Backs and gable ends are blank. No house can be entered.
6. **The church's heights are judged from three photographs**: 21 m to the parapet, 37 m to the top. The church cannot be entered.
7. **The trees are the game's leafy trees**, kept small, not clipped limes.
8. **The east side, behind the church, was laid out from the map alone.**
9. **The map and the air photograph are of today.** Where 1944 differed, only what the 1944 photographs show has been followed.

### Where it stands, and what that needed

The town is 150 m across and the camp has no room, so the arena moved from the parade ground to (170, 215), past the camp's south-east corner. `arenaCamp(true)` on going in: the ground
is level (`heightAt` answers 0), footsteps are told gravel or churchyard grass (`groundKind` answers from `townGround`), and the camp's `boxes`, `solids` and `floors` are set aside;
every man's place and yours are remembered. `arenaCamp(false)` on leaving puts all of it back. The camp's pine woods, far hills and the stand-ins for their far shadows are hidden
while you are there (they were kept while it was a field). The sky is a ball round the camp's middle that the game moves with you when the clock runs; the arena holds the clock, so it
is moved with you here (`arenaWorld`): without that the far side of it fell out of sight range and left a hole in the sky.

The player is stopped by a list of straight boxes, so every house stands square to u and v. The churchyard wall curves; it stops you with a chain of small boxes.

`careSpot` reads a wound's place off the man's bones, which are only brought up to date when he is drawn. A test that steps time without drawing sent the aid man 250 m to where the
wounded man had stood in camp. `arenaAid` now brings the bones up to date first and goes to the man himself if they are still far off; `tests/arena_aid.mjs` draws one picture on
going in.

### Checked (in the test browser only)

- `tests/run.sh arena t1 45`: a fight with no errors; your shot lands; leaving is clean.
- `tests/run.sh arena-aid w2 110`: a man of each side through aid man, drag, wait and litter, and an arm wound walking back; no rifleman off his post, no litter under fire; nobody
  still fighting on either line can see where the wounded lie.
- In, a second fight, out: the camp's 715 obstacles, 9 solids, 60 floors, its heights and your own place are as they were.
- One frame draws about 1.0 to 1.3 million triangles in the town; the camp draws 6.9 million.

Not checked: frame rate on a real machine; walking every street by hand (a gap you can slip through, or a place you stick, is likely somewhere); how it looks at other times of day
(the clock is held at dinner time).

Not done: enemy in windows or in the tower; anything to climb; doors that open; a German vehicle or gun; rubble or damage (the village was little damaged on 6 June); the trees clipped;
a second place to fight in the same town.

## The town on the real map (29 Dec, late)

Troy, of the first town: "But is the layout correct?" It was not: the houses stood in four straight rows, there were seven ways out where the real square has six, the east side was
too built up, the church had been straightened and the small place was 7 m too deep. "Yes fix it. And I want it to match the real town."

- **`src/js/19-arena-town-map.js`**: the real outlines, in metres east and north of 49.3787 N, 1.2258 W, taken from OpenStreetMap: the green round the church, the small place, 13
  roads with their widths, about 140 buildings, the war memorial, the Mairie. Small garden sheds are left out.
- **`src/js/19-arena-town.js`** builds from it. Each building outline is cut into rectangles at its inside corners (`twSplit`), each rectangle becomes a house on its own ground and at
  its own angle (`twObb`, `twHouse`), and the sides that face a road get the doors and windows. The roads and the place are gravel; the green is grass with the wall round it.
- **The fight** is put where it would be: the enemy along the north-west edge of the churchyard, ours 20 m off in the small place by the war memorial. `TWN_O`, `TWN_D` turn the map so
  that this line runs along the game's z.
- **Checked**: a straight-down picture with north at the top, set beside the air photograph: the tilted church in its oval, the ring road, the six streets and the blocks of houses
  agree. (My reading of two pictures, not a measurement.)

**OpenStreetMap's licence.** The outlines are OpenStreetMap data, which is free to use under the Open Database Licence on one condition: wherever the game shows credits it must say
**"Map data (c) OpenStreetMap contributors"**. The game has no credits screen yet; when it has one, this line goes in it.

True to the place: where every building stands, its outline and its angle; the roads, their widths and where they leave; the green, the small place, the memorial's spot, the church's
position, length and tilt. Not from the place: the faces of the houses (of the kind the 1944 photographs show, but no house is copied); the heights (judged from photographs); the
churchyard wall (a guess; the enemy's 23 m of it is drawn straight where the real kerb bows by up to 2 m); the sandbags, our crates, barrels, sacks and logs (mine, as cover to fight
from); and the map is of the village today, not 1944. No building can be entered.

## Every soldier thinks for himself (29 Dec, late)

Troy, on hearing that the ways the aid man and the litter take were being written out by hand for the new streets: "You're doing pathing? Our characters should have their own ai...
This is war. It can't be staged pathing... Battles will be chaotic... Our soldiers. The enemy soldiers. Everything need its own ai... The ai should respond based on what's happening...
It needs to be reactive and make sense."

So nothing in the fight names a place any more. `src/js/19-arena-brain.js` is the same for every man of both sides and knows nothing of this town:

- **The ground** (`navBuild`, `ANAV`): a map in half-metre squares, 170 m across, made from whatever is built: where a man can walk (`walk`; `fat`, with room for a dragged man or a
  litter), how high everything stands (`top`), and what hides what (`sight`). The inside of a house and any yard shut in all round are not ground.
- **His eyes** (`navSee`): a straight line from an eye to a point, stopped by anything higher than the line where it crosses. A wall hides a man lying behind it and not a man standing.
- **His way** (`navPath`): the cheapest way round what is built, where ground the enemy can see costs three times as much, pulled straight only where there is room beside it.
- **Cover** (`navCover`): the places near him where he is hidden when down and can shoot when up. Behind something breast-high he crouches and stands to fire; behind something low he
  lies and kneels; behind the corner of something tall he keeps back and steps out to fire. Nearer is better, a place another man has is not his.
- **Shelter** (`navShelter`, `navRefuge`): the nearest ground nobody on the other side can see at all, on his own side; or, if that is too far, the nearest where a man lying at full
  length cannot be seen. The place he settles on is checked a last time along the true line from each enemy.
- **What he does** (`arenaBrain`, every second or two while he is down behind his cover): he moves when *his cover no longer hides him* (somebody has got to where they can see him,
  and he is under fire); when *he has nobody to shoot at* for a while; forward when *they are weakening* (his side well ahead and their fire slack), right in to their own cover if they
  are nearly finished; back when *his side is breaking*. Otherwise he stays. Men differ in nerve (`A.nerve`), so they do not all go at once, and no more than a third of a side is on
  its feet together unless it must be. Every move and its reason goes in `ARENA.log`; for our men it is shown in words.
- **Shooting**: he fires only at a man he can see from where he is, or at the cover of one he knows is there. A hit needs a clear line to the man as he is at that moment: down behind a
  wall he cannot be hit from in front and can from the side; on his feet in the open he is the first man anyone shoots at.
- **At the start** nobody is given a post. The two sides are strung along the two edges of the square and each man takes the nearest cover he can find.
- **The wounded**: the rules are the same as before (the riflemen fight on; the aid man goes to the man, works on him where he lies, gets him to cover; the litter comes only when the
  firing lets it; a man who can walk goes back by himself). But where each of them goes is found, not given: the aid man waits on the nearest hidden ground, finds his own way to the
  man, and drags him to the nearest shelter from where he fell; the bearers wait on hidden ground farther back, bring the litter up by their own way, and carry him to hidden ground
  well to the rear. If there is no cover to be had, the man stays where he is and the words say so.

### Checked (in the test browser only)

- `tests/run.sh arena b4 30`: no errors, your shot lands, leaving puts everything back.
- `tests/run.sh arena-aid r7 120`: one of ours and one of theirs down, one of ours hit in the arm. Both were treated, dragged to cover and carried off; the walking man went back by
  himself. No rifleman left his rifle; the litter did not start under fire; from the other side's eyes nobody could see either wounded man where he was left, or either aid man.
  One of our two bearers could be seen by one enemy where they waited. For a fifth of a second one bearer, stepping round the litter in the narrow Rue des Mannevilles, was in a wall.
- `/tmp/react.mjs` (not kept in the repo): two of theirs put round the end of our line: the man they could see moved, and the rest turned their fire on them. Four of theirs killed:
  ours went in across the square two at a time. Four of ours killed and the rest pinned: one of ours fell back, and theirs came across. One of ours put down in the middle of the square
  under fire: he ran for the nearest cover within four seconds.
- `/tmp/brain.mjs`: 8 against 8 for 150 s: nobody inside anything solid after the corner fix; the slowest single step of the game was 0.15 s, once, at the start.

### Known limits

- **On this square the lines mostly stay where they are.** There is nothing to hide behind between the churchyard and the small place, so nobody goes forward until the other side is
  nearly finished. That is the ground, not a rule. Nobody yet goes round by the side streets to take the enemy from the flank on his own: that is for the order wheel (Flank).
- A man at a corner slides a step out to fire and back; there is no recorded sidestep.
- The men judge sight on the half-metre map, so now and then a head shows that its owner thinks is hidden; the place a wounded man is left is the one thing checked exactly.
- Men pass through each other (nothing stops one man walking through another), as everywhere in the game.
- You are counted among their enemies when they choose cover; your own men do not yet take account of where you are.

