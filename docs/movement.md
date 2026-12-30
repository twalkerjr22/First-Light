# How the men move

> **30 December 2026:** the painted soldier has a skeleton of his own, so the old code below does not run him. All 75 recordings are fitted to him by `painted/make/moves.py`, and `game/actor.js` plays them. What Troy approved and the rules learned here still hold. How it works now: `game/README.md`, "the soldier at the gate".

Troy, 21 Dec 2026: "The walking. The blinking. The hands. All the same." And on 26 Dec, of Defilade, a game sold on how its soldiers act: "it feels like really
there. That's exactly what we are aiming for." Order agreed that day: the men first, then Lt. Mercer.

## What a man is made of when he moves

- Four animations that came with the skeleton (idle, walk, run, a pose) and one made by code, `Stand`.
- Recordings of real people (Adobe Mixamo), refitted to our soldier on the workbench (`tools/workbench`: `specs.json` lists them, `export.mjs` writes
  `assets/clips.json`). That file and the downloaded `.fbx` files are NOT in the public repository; without the file the game still builds and men move the old way.
- His own manner on top (`MANNERS`, `atEase` in `src/js/09-men.js`): how he holds his arms, his lean, where he looks, a habit.

## Where a movement comes from

Troy, 26 Dec: "Any animations we need period always look on Mixamo first period for the future. If they don't have it then we create it." And: "Don't use zombies stuff."
So for any movement the game needs: look on Mixamo first; build it by hand only if they have nothing that fits; nothing from the zombie sets.

Downloaded 26 Dec with his yes, from mixamo.com on his account, FBX without skin (kept out of the repository, like the first twelve): Low Crawl, Prone Forward, Run To Dive,
Fall Flat, Getting Up (from stomach), Start Walking, Stop Walking, Left Turn 90, Right Turn 90, Dying (shot to the chest), Death (from standing), and the Pro Rifle Pack and the
Rifle 8-Way Locomotion Pack. The two packs turned out to hold the same 49 recordings (rifle idle, walk, run and sprint in eight directions, crouched walk, turns, jumps, six
deaths) and NOT kneeling or lying with a rifle: those are single recordings on the site, fetched the same evening with his yes: Rifle Kneel Idle, Rifle Stand To Kneel,
Rifle Kneel To Stand, Rifle Kneel To Prone, Rifle Prone To Kneel, Prone Idle, Prone Firing Rifle, Prone Reloading, Rifle Prone Hit Reaction, Prone Death.
All of these are downloaded and none but the crawl is fitted to our soldier yet.

## The crawl

Troy, 26 Dec, of men under the wire: "they look like they are swimming. And they are also just gliding on the ground and not even touching the ground they are in the air."
Measured that day (`tests/run.sh crawl`): trunk 14 cm clear of the ground, legs 17, arms 30; arms waving out to the side on a clock of their own; 2.7 m a second, a jog.

Now (`src/js/09-crawl.js`) the crawl is Mixamo's "Prone Forward" refitted to our soldier (`crawl` in the recordings): flat on his stomach, elbows on the ground, a knee drawn up.
His place in the recording is how far he has come, never the clock, and he is moved on in the surges the recording has, so his arms and legs and his travel are one thing and a
man who stops is still. Which way the recording's surges run on our man was found by measuring (`FL_ONLY=signs tests/run.sh crawl`). The man recorded creeps at a quarter of a
metre a second; ours goes at 0.6 (`CRAWL.recPace`), which plays it 2.4 times as fast.

Without the recordings file the game falls back to a crawl built by hand in the same file: laid on the ground, one hand put down ahead and left where it was put while the body
comes up to it, the opposite foot the same, then the other hand takes over. Measured: the foot that is down does not move; the hand that is down 0.06 m a second on average.

`crawlLow` (Mixamo's "Low Crawl") is also in the file and not used: its body is held up off the ground on hands and toes, which is not a soldier under wire.

Getting down and up (Troy, 26 Dec: "the transition should be a dive into the crawling position since this is what soldiers do like a lunge forward and dive into the crawl").
A man who comes to the wire at a run dives: Mixamo's "Run To Dive" (`dive`), taken as far as the moment his hips reach the ground. The man recorded is diving off something and
goes on falling; ours lands, turning into the crawl's own pose as he comes down, and slides to a stop on his belly over a third of a second. The dive is four and a half metres
long, so he starts it that far short of the wire. At the far end he scrambles up: "Getting Up" from the stomach (`getUp`), the middle four seconds of it played 2.3 times as
fast, and only then runs on. Both are worked into where the camp has him (`crawlGate`, straight after his orders each frame): the dive carries him forward as the recording
goes, and getting up keeps him on the spot. Rule learned: a recording that leaves a man a step from where it found him can put him back inside the place that set it off
(he got up a step short of the wire's end, lay down again, got up again, for ever): he is not to go down again within a step of where he got up.

The dive is played half as fast again as recorded (`DIVE.rate`; at its recorded pace: "The dive animation is a bit too slow and needs to be faster"), so it takes nine tenths of a second.

The pace went from 0.6 to 0.85 m a second the same evening ("we can make them crawl a bit faster though. It's pretty slow right now"), and at that pace he said "The crawl space looks great now".

Not done: a man who comes to the wire at a walk still simply lies down (kneel, then down: "Rifle Stand To Kneel" and "Rifle Kneel To Prone" are downloaded); the dive starts
from a standing base, so its first frame can dip; the lieutenant's own crawl. Checks: `FL_ONLY=dive tests/run.sh crawl` (pictures and heights through the dive and the getting up).

## The moves are the man's

Troy, 26 Dec: "Well they need a running jump period no?" and "All of these animations should be in the characters not just for the obstacle training."
So nothing in `09-crawl.js` knows about the obstacle course except one line that asks for a jump when a hurdle is coming. Any man told to crawl, anywhere, dives into it if he
came at a run and gets up out of it when he stops crawling. Any running man can jump: whatever needs him to clear something calls `manJump(m, up)` when he is `jumpLead(m)`
metres short of it, which puts the top of his jump over it. The lieutenant's own body, when he has one on screen, is to use the same moves.

The jump is Mixamo's "Running Jump" (`jump`): he leaves the ground off one foot, goes over with one leg ahead and one behind, and lands on the other foot into the run.

The first version (commit 20b7bcf) was wrong in two ways and Troy saw both at once: "the legs keep moving but shouldn't jumping be leaping off one foot? Then land on the
opposite while continue to run? ... it's not obeying the laws of physics it almost looks like they are sorta floating when jumping".
1. THE RECORDING WAS NEVER ON HIM. `overlay()`, which lays a pose over the walk and run, is only called for certain ways of standing and moving, and running was not one of
   them. So he was the ordinary run, legs cycling, carried up and down. The check passed because it only measured how far clear of the log he went. Rule learned: a check of a
   move must look at the move itself (here: which ankle is down at take-off and at landing), and a new pose is not in the game until a picture or a number shows the pose.
2. It did not obey gravity: 1.9 times the recorded height in the recorded time, played a third too fast.
Now (`RJUMP`): a jump is so high, and from that alone comes how long he is in the air (0.70 s for 0.6 m) and the arc his hips follow, which is the arc of a thrown thing. The
recording's own time in the air is laid on to that. He is brought into the take-off over a tenth of a second before he leaves the ground. Measured on the course: he leaves
off his right foot, both ankles are about half a metre under his hips at the top, he lands on his left, and the lowest part of him passes 0.81 m up over a log 0.74 high.
`jumpHigh` (Mixamo's "Jump", twice the height) is in the file and not used. Checks: `FL_ONLY=jump tests/run.sh crawl` (three hurdles: each ankle's height all the way through,
how far clear he passes, pictures). The look test's Crawl button offers the hurdles on a second press.

Crawling feet (Troy the same night, of boots up in the air behind a crawling man: "What's going on with the legs?"): the man recorded lifts his shins as he draws a knee up.
Ours keeps an ankle within 24 cm of the ground (`crawlFeetDown`): past that the shin is laid down along the way it points, and the toe of the boot rests on the ground.

Ankles (Troy, 27 Dec, of a crawling man and of a man pushing off into a jump: "The issue is the boot is disconnected from the leg or something"). He was right. A boot is one
stiff piece fastened whole to the foot bone, leg of the boot and all, so an ankle bent far swings the leg of the boot off the shin. Recorded movement bends ankles much further
than our walk and run; and my first way of keeping crawling boots down (turning them to lie back along the ground) bent them a right angle. Now no ankle of any man, whatever
he is doing, is more than 0.4 of a radian (23 degrees) from how it sits when he stands (`ankleClamp`, run for every man after his pose). Measured: the angle between shin and
foot now stays between 37 and 83 degrees through the crawl and the jump. Rule: a stiff thing fastened to one bone sets a limit on the joint beside it.

That was not enough, and he said so twenty minutes later with a picture from behind a crawling man: "It's still happening." The leg of the boot is a quarter of a metre
long, so even 23 degrees at the ankle carried its top ten centimetres off the shin and out of the trouser cuff. The limit treated the sign and not the cause. The cause was
the boot itself: now it is two stiff pieces (`08-gpt-soldier.js`), the foot of it on the foot bone and the leg of it (laced part, cuff, laces) on the shin, overlapping at
the ankle where a boot creases. The leg of the boot can no longer leave the shin at any angle. The ankle limit stays, at 0.5 of a radian, so the foot of the boot does not
poke through the leg of it. The faceted soldier's frozen file still has the one-piece boot. Rule: when a limit is needed to hide a fault, look for what is fastened to the
wrong thing.

Also downloaded and not used: "Unarmed Jump Running" (slower, with a full landing) and "Standing Jump Running" (the take-off only: it ends in mid-air).

## Turning on the spot

A man standing easy who had to face another way was spun round like a figure on a turntable, feet sliding. Now, for a turn of more than 40 degrees, he steps round
(`turnStep`, `turnPose` in `09-crawl.js`): Mixamo's "Left Turn 90" / "Right Turn 90", a quarter turn in two steps, played a fifth faster than recorded (0.8 s). The recording
turns him in his own hips, so the way he is shown facing is held where it was while it plays and let go to the new heading only as the recording is taken off him at the end;
the two cancel. A turn that is not a quarter turn has the difference spread evenly through it; more than about 140 degrees is two turns. Measured (`tests/run.sh turn`): the way
his chest faces goes steadily from the old heading to the new, with no swing the wrong way, for a quarter turn each way and an about-face. Not for men in ranks (they face
about by the drill, which is not built) and not for far men, who still pivot. The look test's Crawl button reaches it on a third press ("Turns").
A man coming to rest from a walk keeps facing the way he came until he has stopped, and only then steps round; he used to be spun as he slowed.

## Starting to walk

A standing man told to walk was at full pace within a fifth of a second, legs already mid-stride. Now he steps off (`startStep`, `startPose`, `SW` in `09-crawl.js`): Mixamo's
"Start Walking", from the first foot leaving the ground until the second step is on its way (three quarters of a second as played). While it plays he is shown going forward
exactly as far as the recording's hips go. His orders get about half a metre ahead of him meanwhile, and he makes it up at a slightly brisker walk. It is handed to the walk in
step, with the same foot forward (measured: `tests/run.sh feet`). The man recorded stood leaning back six degrees; that is taken out. Not for the march, a run, or a man more
than 40 m off. Check: `tests/run.sh start` (how far a foot travels while it is down; `FL_PICS=1` for pictures). The look test's Crawl button reaches it on a fourth press ("Walks").
Fitted, not yet used: `stopWalk`.

## Recordings in the game

| name | what | where it is used |
| --- | --- | --- |
| sitDown, sitUp, seated, sitRest, sitDrink, sitTalk, sitLaugh | sitting down, sitting, getting up | mess tables, card tables (`recStep`, `recSit`) |
| smoke, salute | upper body only | `09-smoke-salute.js` |
| shift | ten seconds of a man standing: weight to one leg, a wait, over to the other | every man standing easy (`standRec` in `08-recorded.js`) |
| talk | a man talking with his hands, upper body | two men standing near each other (`talkStep`) |
| crawl | a man flat on his stomach pulling himself forward (Mixamo "Prone Forward") | men under the wire (`09-crawl.js`) |
| dive, getUp | a running dive to the ground; getting up off the stomach | any man starting or ending a crawl (`crawlGate`) |
| balance, wobble | a careful walk with the arms held out (Mixamo "Walking", Careful Walk); catching himself on a ledge (Mixamo "Wobbling") | any man on the log over the mud (`balGate`) |
| rifKneelDn, rifKneel, rifKneelUp, rifKneelProne, rifProneKneel, rifProne, rifProneFire and rifProneLoad, rifProneHit, rifProneDie | Mixamo's rifle set: Rifle Stand To Kneel, Rifle Kneel Idle, Rifle Kneel To Stand, Rifle Kneel To Prone, Rifle Prone To Kneel, Prone Idle, Prone Firing Rifle (Prone Reloading, Rifle Prone Hit Reaction, Prone Death) | any man told to kneel or lie down to shoot (`stanceTo`, `stanceStep`, `stanceFire` in `09-stance.js`) |
| jump | a running jump (Mixamo "Running Jump") | any running man (`manJump`); the course's hurdles |

Downloaded, not used: `drinking` (a standing drink; it needs a canteen in the hand first).

## Rules learned

- A recording that moves the hips needs the man moved with it, or his feet slide. Which way its sideways runs on our man is found by measuring, not by
  reasoning: `tests/run.sh stand` prints how far each standing foot travels through the recording with the sign each way (26 Dec: 1.5 cm one way, 11 the other).
- A recording played on every man at once makes a chorus line. Each man has his own place in it and his own pace, and it runs slowly where he is settled.
- A man out of the picture is not posed at all. A check that measures a man must take a picture of him first (`g.render()`), or it measures nothing.
- A small mesh hung on a man (a lid, a cigarette) must take shadow like the rest of him, or it shines on a shaded face.
- Whatever a man does stops when the lieutenant walks up and he turns to him.

## Walking and running

The camp moves its men like pieces on a board: full speed the instant a man is told to go, stock still the instant he arrives, a new heading between one picture
and the next, and a man catching up his place in a column put into it from half a metre off. Measured on 26 Dec (`tests/run.sh walk`): turned at up to 40 radians
a second, and speed changed at 100 to 400 metres a second squared.

`shownStep` in `src/js/09-men.js` shows each man a moment behind where the camp has put him: he gathers and loses speed over about a fifth of a second, comes
round to a new heading at a rate a man can turn (4.5 radians a second standing, 6.5 walking, 10 running), and a small put-in-place is a quick step. The camp's own
reckoning (`m.x`, `m.z`, `m.yaw`) is untouched. A man sitting, crawling or moved more than 1.6 m in one go is shown where he is. His height off the ground on the
obstacle course is shown the same moment behind, so he still rises where the wall is.

His legs keep the pace of the ground he is really covering (`m.vs`, the speed he is shown moving at): a foot on the ground goes back under him at 1.573 m a second
in the walk and 4.18 in the run for a man of standard height (measured with a man walking on the spot: `FL_ONLY=cal tests/run.sh walk`). A man told to stand
while he is still coming to rest walks the last of it.

After: turns at 4 radians a second or less, speed changes of 30 to 40, a foot on the ground sliding about 0.2 m a second (which is what the measure reads for a
foot that is merely landing or leaving, so it is near the floor of what this check can see).

### Recorded walks and runs (27 Dec, `src/js/09-loco.js`)

Troy: "Is our running animations from Mixamo?" The walk and the run had come with the skeleton. Then: "We will need a tired version too especially for combat stuff later on. We also
need this for the mountain run men will get tired", and of Capt. Rourke, whether his pacing had a walk from Mixamo. He approved eight downloads by name.

A man's legs are now a mix of recordings, all kept on the same foot at the same moment:

| In the game | Mixamo's name | Used for |
|---|---|---|
| `JogA`, `JogB`, `JogC` | Jog Forward, Slow Run, Running ("Male Weighted Run") | a jog; each man has one of the three |
| `Fast` | Fast Run | mixed in the faster he really goes |
| `RunT` | Run Forward ("In A Sad Disposition") | mixed in as he tires: bent, head down |
| `WalkB` | Standard Walk | half the men, and Capt. Rourke always |
| `WalkT` | Sad Walk | a walk that is worn out |

- The step rate comes from the ground he covers and the stride of the mix he is in, so a planted foot stays put. Never play a jog faster to make a run: mix toward the fast run.
- Being tired is kept for every man all the time (`m.tire`, 0 to 1, `tireStep`): running wears him down, sooner when faster or uphill, and one man lasts three times as long as another;
  standing puts him right in under a minute. A man who sprints in a fight will show it with nothing more built.
- On the mountain (`node tests/mountain.mjs`): 8 of 35 still fresh at the halfway marker, 21 worn out at the top. The column strings out as they tire.
- Worn out and stopped, a man bends with his hands on his knees or stands with his hands on his hips and his chin up, his chest heaving (`windPose`, made by hand: Mixamo has no such
  recording). Its "Running Tired" was downloaded and left out: the man holds his hands over his face, which read as weeping. Not in ranks.
- Capt. Rourke paces with his hands behind him (`pacePose`).
- Checks: `node tests/loco.mjs` (where each recording has the left foot ahead, ground height), `node tests/loco-look.mjs <name>` (pictures and foot slide), the look test's Runs button.

Not done: a rifle in the hands of a running man (the rifle runs are downloaded); marching is as it was.

## A blink

The approved heads blink (`trialLids` in `08-trial-heads.js`, `lidShow` in `09-eyes.js`): for an eighth of a second every few seconds a lid of his skin, a shade
darker, with one dark bar for the lashes, stands in front of each eye. It is the shape of an eye shut in sleep.

## Still to do

Coming to a stop; running with a rifle; kneeling and lying with a rifle, which need new recordings; then Lt. Mercer.

### Morning exercise (27 Dec, `src/js/09-exercise.js`)

Troy, of the jumping jacks by the fence: "Can we get proper Mixamo animations for this type of stuff? Right now the animation looks awful." They were arms and legs swung by a sum. Now thirteen recordings: jumping jacks, squats, push-ups, sit-ups and burpees, each with its own way down and up (the squat needs none).

- **Period.** Training Circular 87 (17 November 1942) lists burpees, push-ups, sit-ups and squats, done together to a count, the leader joining in some. It has no jumping jack; he asked for those and they open the morning.
- **Together.** Everyone goes by one clock, a tenth of a second or so apart. A man who walks up in the middle waits for the next set. A man called off finishes his count and gets up before he walks (measured: he does not slide). The sergeant in front does the jacks and squats with them.
- **They tire.** Exercise feeds the same tiredness as running, so by the burpees a few stand with their hands on their knees.
- Each recording ends exactly where the next begins, hips included, so a man comes back to his own spot. Arms ease from hands on hips into the recording over a third of a second.
- Any man told `ptDo(m, clock)` does it. Look test: the Runs button, pressed again, reads Exercise and goes through the five. Check: `node tests/exercise.mjs <name>`.

### Hurt men, keeping low, and getting a man out (27 Dec, `src/js/09-wounded.js`)

Troy: "we will need an animation of dragging a soldier who is injured. A soldier laying injured animation? Stuff like that. Might as well get all that now", "Crouching animation", "soldier grab another soldier by the coat and can drag him. Sometimes two shoulders on both sides dragging a guy out of the open who has been hit", and "the man should be facing forward when dragging". Seventeen recordings from Mixamo; no zombie ones.

- **Any man, any of them.** `actDo(m, name, t)` holds a man in a recording; `actGo(m, name, dt, v)` moves him along by one at the speed asked, feet keeping up. Names are in `ACT`.
- **The drag is made, not recorded.** Mixamo's own has the man walking backwards, which he did not want. Ours is the low walk with his near hand on the hurt man's collar and his back stooped to reach it. The hurt man hangs by the collar, half sat up, legs and arms trailing. `dragNew(hurt, [men], heading, how far)` then `dragStep`: they come, get down, take hold, go, and set him down. One man or two.
- **The medic** kneels and presses on the wound with both hands, and now and then looks up at the man's face (`tendDo`).
- **The low run was recorded with a rifle in the hands**, so the man has one (`carryRifle`). A rifle is drawn only when it is in somebody's hands.
- Look test: the Wounded button, five stages. Checks: `node tests/hurt.mjs <name> acts|drag|two [yards]`.
- **Next:** the carry over the shoulder with the whole lift, by the steps in the Army's FM 8-35 (21 February 1941), paragraph 7d.

### Where a man is hit, and the blood (27 Dec, `src/js/09-wounds.js`)

Troy, after trying the Wounded button: a medic's hands that did not touch the man; a head sunk in the ground; "we also need a wounded one where the man is holding his stomach area"; "maybe this is a good time for blood based on where the soldiers injury is"; "can soldiers get wounded anywhere ... or it default places that always get hit sorta randomly picked?"

- **Anywhere, and it matters where.** Seven parts: head, chest, belly, each arm, each leg (`WZONE`). A bullet marks the part it met (`woundZone(bone)`); a shell or grenade draws one by how often each was really hit (`woundRoll`). The odds are the Army's own count of 1,788 casualties on Bougainville, 1944: head 21.4%, arms 17.9, legs 22.7, chest 12.9, belly 6.6, the rest in more than one place (https://collections.nlm.nih.gov/ocr/nlm:nlmuid-46921110R-bk).
- **What it decides:** where the blood is, what his hands do (`o.hold`: which hands go on the place), and how he moves. Leg: a hand on the thigh, a limp. Belly: both arms across it, bent over, standing or walking. Arm: the other hand on it. Chest or head: down.
- **The blood** is a stain fixed to the cloth, spreading for half a minute, running down a man on his feet; on the hands of whoever presses on it; a dark patch in the dirt by a man lying down, drops behind one who walks or is dragged. No spray, no open wounds. `woundAdd(m, zone, {old, up})`, `woundClear(m)`.
- **Mixamo has no man standing and holding his stomach** (searched stomach, injured, hurt, pain, ache, clutching, wounded). Nearest: Injured Jog, one arm across the belly. Ours is the bent stand with both hands put on the place.
- **A man lying down rests on the ground** (`lieOn`): the lowest points of his trunk just press the dirt, his neck bends until the helmet clears it, a leg that would go under is lifted. Measured through the loop: helmet never under the ground, was 15 cm under.
- **The medic bends until his hands reach** (`tendPose`): palm on the wound through the whole loop.
- Not built: bandages, more than one wound from a shell, dying of it, how it slows Lt. Mercer. Checks: `node tests/wounds.mjs`.

### Killed, how bad, limbs, the medic, the carry, the litter (27 Dec)

Troy: "instant death sounds right. Also needs to have blood that splattered from the head and then when he's on the ground blood should be pooling. For wounded soldiers being dragged maybe a blood trail should be left"; "are some wounds more severe than others? Are they all the same size"; "Can a soldier lose an entire arm or leg? I think so"; "Doing all of this animations now will save time later". Before that: "does [he] actually move like he's patching up the wound ... And then what happens after he is done? Who carries the man away?"

- **Shot in the head** (`src/js/09-hit.js`, `hitMan`, `killMan`): dead on the spot. Blood is thrown the way the bullet was going and lands on the dirt, he falls by where it came from (Mixamo's rifle pack: front and back head shots, front, back, right), his rifle drops beside him, and a pool grows under his head for about a minute. Men shot dead in the body use the other three falls.
- **How bad** (`WSEV`): light (a small stain, he keeps going), bad (out of the fight), grave (a big stain, a big pool, minutes to live). The odds by weapon are `HSEV`: on Bougainville about three in four men hit by mortar or grenade went back to duty, and a machine gun was the deadliest.
- **The trail** behind a man being dragged is short overlapping smears laid the way he went, heavier the worse he is hurt.
- **A limb gone** (`limbOff`): below the knee or the elbow, only from a burst right beside him, and rare: seven legs and one hand among 1,788 casualties. What shows is torn, soaked cloth. No limb is left lying about.
- **The medic's job** (`src/js/09-care.js`, `careNew`, `careStep`): runs up, kneels, looks, (a limb gone: tourniquet above it), sulfa powder, bandage wound round and tied, morphine in the thigh, tag on the jacket, up. About 20 seconds. The bandage and the tag stay on the man, a little blood comes through the bandage, the bleeding stops.
- **Over the shoulder** (`src/js/09-lift.js`, `liftNew`, `liftStep`): the Army's steps, FM 8-35 (1941) para. 7d: rolled on his face, raised to his knees, raised to his feet, wrist held, across the shoulders, up; carried; the same steps backward to set him down.
- **The litter** (`litterNew`, `litterStep`): two men bring it, set it beside him, kneel on one side, lift him on to their knees, up, a step, down on the canvas; one to each end; feet first (FM 8-35 para. 14 and 22). The manual's squad is four; ours is two.
- **Made by hand:** the lift, the carry, the medic and the litter, from key moments (`poseBody`, `keyAt`), because Mixamo has no two men lifting. Rule learned: when a man is put to something new, clear what he was doing (`ac`, `bd`, `lf`, `care`, `lit`), or he goes on doing it from wherever he is.
- Nobody salutes with a wounded man in his hands.
- Look test: the Wounded button, twelve presses. Check: `node tests/wounded-all.mjs` runs all of them through.
- Not built: a fragment knocking a helmet off, dying slowly, calling for a medic, how any of it feeds the fight.

## Nobody snaps (27 Dec, late)

`src/js/09-ease.js`. Troy: "some characters glitching into weird positions then snap back to the animation".

- Order each frame, for every man in recorded or hand-set movement: how he should be, then the difference from how he was last shown is let go of smoothly (`easeBody`), then nothing of him under the ground (`clearGround`), then what is held is put where the shown bodies are (`o.after`, `J.touch`).
- `o.pose` bends the body and runs before the easing; `o.after` is for hands only and runs after it. Do not bend a body in `o.after`.
- Two or more men set together are one job: `jobDo(m, J, part)` for each, `J.lay()` sets all of them once, `J.touch()` lays the hands. Do not pose one man from another man's `after`.
- Whoever moves other men has `m.leads = true`, so his orders run before anyone is drawn.
- `node tests/snaps.mjs '[0,1,...]' 30` measures every joint in the twelve Wounded scenes. Before: up to 60 cm between two pictures (a man placed 16 m off at the start of the litter scene). After: the hand-overs are under about 10 cm. Under 7 is ordinary quick movement.
- A dragging man walks upright and leans to it (`DRAG`). A carried man lies behind the carrier's head, across both shoulders (`CB`).
- `rifleLow`: the rifle stays in both hands on the haunches and in the low walk.
- The lift on to the litter (`LT2`, `litHands` in 09-care.js): one man above the head, arms round the chest under the arms; one below the feet, hands under the bent knees; both rise, two steps sideways over the pole, down. Troy asked for it so, and the 1941 Soldier's Handbook (Transportation, "Two bearers") has the same holds. There the man at the legs stands between them facing away; ours stands below the feet facing him, as Troy asked.

### Hands on things (28 Dec)

Troy, with five circled pictures: "the characters aren't holding the rifles right in there hands and it's like on their wrists... when dragging the hand is not even touching the soldier".

- **A hand is laid by its palm, never by its wrist** (`palmAt`, `gripRifle`): the wrist is ten centimetres from where a hand holds. Right hand round the small of the stock, left round the fore-end.
- **Dragging** (`dragCoat`, `dragHand`, `dragBend`): the hand goes to the hurt man's near shoulder, on the coat and strap. The man drops that shoulder sideways until his arm reaches (`fold`); he does not bend forward, which takes the shoulder away from the man behind him.
- **An arm wound** (`armCradle`): the hurt arm hangs at his side, slack; only the good hand crosses over and grips it. Both arms across reads as folded arms.
- **Carrying** (`wristHold`): both arms hold him, after the Army's drawing (FM 8-35, February 1945, fig. 6): the right arm between his legs and round the near thigh, hand shut on it above the knee; the left hand on the wrist hanging over the left shoulder. One arm doing both jobs read as an arm bent across the carrier's own front (Troy, 28 Dec).
- **A rifle comes to the hands** (`gripRifle`): if the left arm cannot reach where the rifle lies, the rifle is brought in. A hand that stops short leaves its fingers inside the wood.
- **A shoulder is not a hinge** (`HalfBone`, `flexOf` in 08-soldier-figure.js). Troy circled the shoulder five times before it was right. What was wrong, in the order it was found:
  1. The body was stiff pieces, one to a bone, and a sleeve as thick as the shoulder it hangs from. Now each shoulder has a bone between shoulder and arm that turns HALF as far as the arm does from where it hangs at rest (swing and twist).
  2. The round of the shoulder belongs to the ARM, as on a man: the sleeve above 1.34 m and the outer half of the shoulder cap (beyond x 0.165 to 0.215) go with the half-way bone together; the top of the shoulder near the neck stays with the chest; the cloth gives between them just outside the strap. Tried and thrown out: keeping the top of the sleeve in the shoulder (it stayed behind as a knob with the arm coming out from under it).
  3. The cap of the shoulder ended in a flat lid with a square rim (the top of a tin from above). It is rounded over. The shoulder strap ends on the shoulder, thinner.
  4. The coat and everything on it bends with the three bones of the back by height (straps stood off a hunched back).
  With arms down and back straight every point is where it was drawn.
- **His arm stays in its socket** (`socketKeep` in 09-wounded.js, every 'act' recording). Found by MARKING THE JOINTS on the picture (`node tests/joints.mjs <scene> "<man>" <when> '[[x,y,z],...]' <bone> <fov>`): the recordings swing the shoulder bone itself, and with it the place the arm hangs from, up to 7 cm forward or up. On Mixamo's figure the chest is drawn out with it; ours is solid, so the round of the shoulder came out through the front of the chest (Troy: "Look how the arm is like popping out from the body"). The shoulder bone keeps 30 per cent of what a recording gives it and the arm is turned back to point where it was recorded pointing. When a limb looks wrong where it joins the body, mark the joints first.
- **The skirt of the coat goes with his thighs** (`flexOf`): each side with its own, more toward the hem; the middle hangs from his back. It was one stiff ring, and stood round a squatting man's hips like a box.
- **Elbows** (`holdWound`): which way an elbow goes is said in the man's CHEST's terms, not the world's: a bent man's "down" lies along his own arm and the elbow went anywhere. Hand on belly or leg: out and back. Hand on the other arm: down and forward, round the chest. With nothing said an elbow goes straight out sideways, level with the shoulder: never leave it unsaid for a hand on his own body.
- **A wounded arm** (`armCradle`): the hurt arm is brought in across his front so the wound is before his chest; the good arm comes forward and in. No swinging the shoulder bone or twisting the back to make a reach.
- **`calm: [when, how much]`** (`actPose`, `actPlace`): a recording kept to a share of its own movement about one moment of itself. Mixamo's "Injured Hurting Idle" throws the head back at the sky and doubles over, 90 degrees in a third of a second, over and over; on our men that read as the body glitching. The standing wounded use 35 to 45 per cent of it.
- **How to look at a pose before showing it.** In motion, close on the joint, from the front, behind, both sides and ABOVE: `node tests/strip.mjs <scene> "<man>" <from> <frames> <step> '[[x,y,z],...]' <bone> <fov>` (one row a view). `node tests/jerks.mjs '[2,6,8]'` lists any joint turning more than 7 degrees in one frame. Stills from the front at eye level missed every one of the faults above.
- **A leg gone**: he lies back and moans, holding nothing. The pool grows past the stump, and fast.
- `tests/snaps.mjs` counts an ordinary running stride (16 to 19 cm a frame at 30 a second) as a jump when the run gives way to the walk. It is not one.

## The rifle in the hands, and joints that bend as joints do (28 Dec, afternoon)

Troy, with four pictures: "the fingers are still inside the wood of the rifle", "make sure the rifle position is NATURAL AND LOOKS GOOD. look this stuff up", "the one dragging the soldier shouldn't be standing straight up", "the joint shouldn't bend that far", "There's still some like artifact thing on the shoulder".

- **Measure a hand against what it holds.** `tests/grip.mjs` takes every point of each hand and asks whether it is inside the rifle. Before: left hand 9 mm in (the fingers bent on a line 2 mm inside the wood's side and leaned in over it), right hand 21 mm in (the thumb closed like a fifth finger, straight through the small of the stock). After: 2 to 5 mm, which is the op rod and the sling under the fingers.
- **Where the hands take it** is written once (`FORE`, `SMALL` in 09-men.js) and used for aiming and for carrying. The right palm lies flat on the right face of the small of the stock, knuckles at its lower edge; the thumb lies forward along the wood, it does not wrap through it.
- **To look at a grip, hide the body**: /tmp/hands.sh in the session did it by making the cloth invisible. A hand on a rifle cannot be judged with the arm and the coat in the way.
- **How it is carried** is from FM 23-25, Bayonet (7 Sept 1943): going low and slow, the short guard (right hand back at the right hip, muzzle forward and a little up); at a run, high port (rifle diagonally across the body, left wrist in front of the left shoulder). Both are set on his trunk (`torsoOf`, `CARRY` in 09-wounded.js), so the rifle leans and turns with him.
- **A knee is a hinge.** `kneeTrue` (09-men.js) turns thigh and shin about their own length after any leg is set by where its foot is or which way it points, so the kneecap faces away from the bend. The carried man's knees had bent 42 and 45 degrees the WRONG way: he lies face down across the shoulders, so shins hanging from sloping thighs is a knee bent forwards. His legs now hang from the hips, knees a little bent the natural way, feet drooping.
- **`tests/limits.mjs`** measures every knee, ankle, hip and elbow in all thirteen Wounded scenes against a real joint's range. Run it after any change to a pose.
- **Dragging**: knees bent (hips 12 to 13 cm lower), trunk leaning 30 to 45 degrees into the pull, the hurt man's collar held lower (0.6 m). TCCC's drawing of the kit drag was the reference for the manner; the men still face forward (Troy, 27 Dec).
- **The disc on the shoulder** was the flat lid the sleeve ended in, 2 cm under the joint: with the arm brought forward it tipped out at the front. The sleeve's head is now its own piece, a dome with no steps in it. (More rings on the old piece only made it a bullseye: the loft chamfers every ring.)

## Six more from Troy's phone (28 Dec, evening)

"Why can't all our movements and positions look natural?" Because each fault so far was found by him looking, and fixed one at a time. What lasts is turning each one into a rule the body keeps and a check that runs on every scene:

- **Seat**: hips and coat skirt both ended in flat lids ("the bottom of a box"). Under them there is now one smooth seat, drawn in slices from hip to hip (nothing of it at the front, fullest at the back); the hem turns in under itself; down the middle the skirt goes with both thighs, so no point stands out behind a man bent double. Two separate cheeks were tried and thrown out: they read as two balls.
- **Hands are lit from their own faces** (`skinHands`, 09-men.js): the smooth soldier is lit by how each surface was drawn to face, and his fingers were drawn hanging open, so closed round a rifle they went dark ("the fingers are still brown").
- **A hand is never inside his own thigh** (`handsClear`, 09-men.js), and the rifle rides over his thighs (`overThighs`), with more room where the right hand is.
- **A leg wound is held with both hands.** One hand on it left the other where the recording had it: inside our thicker thigh.
- **Elbows with a rifle** are said on his trunk (`elbowsOf`, `CARRY.eR/eL`): at the short guard the right elbow goes back along the ribs, not out to the side.
- `tests/limits.mjs` now also flags a palm nearer than 5.5 cm to the middle of his own thigh, and an elbow out more than 50 degrees from his side with a rifle in hand.

## One body, not box parts (28 Dec, 17:45)

Troy, with a photograph of a man carried over the shoulders: "each leg should extend to form a butt and then the butt leads to the back. All one body. Right now it's like a box... Not be like Lego box parts."

- The figure was drawn as stiff pieces, one to a bone. Standing they overlap and read as one man; bent, each piece shows where it ends. Patching the ends (a dome on a lid) still reads as parts.
- **What works: the cloth over a joint belongs to both sides of it, through a half-way bone.** From the waist to the hem, his hips and coat skirt now pass from his back, through `UpLegHalf` (turns half as far as the thigh), to the thigh itself. Bent double, the coat goes round his seat in one curve from his back to the backs of his legs. The same thing fixed the shoulder (`ArmHalf`).
- Tried and thrown out the same evening: two separate cheeks (two balls), and a wide lobed seat as wide as the coat (scalloped, like saddlebags).
- Still stiff pieces, to be done the same way: waist, neck, wrists, ankles, and the elbow and knee where they bend sharply.

## The log over the mud (29 Dec, `src/js/09-loco.js`: `BAL`, `balGate`, `logWait`, `balPose`)

Troy: "In the training course when soldiers walk across the rope can we have an animation for that. How people normally walk across rope". The course has no rope; the
thing men cross is the 16 m log over the mud pit, and they had been crossing it at 3.4 m a second on the ordinary walk.

How it is really done: the Army's balancing logs are walked (or run by a practised man) with the arms out to the sides, the feet placed one ahead of the other and the eyes on
the far end. Mixamo has no beam or tightrope walk. Two of its recordings come close and are used:

- `balance` (Mixamo "Walking", Careful Walk, 4.63 s, two steps, 1.35 m): arms held out, feet placed. A quarter of the man's ordinary walk is mixed in (`BAL.plain`).
- `wobble` (Mixamo "Wobbling", Wobbling On A Ledge, in place): a man catching himself, knees bent, arms swinging.

What was wrong with the recording and what was done:

- The man recorded leans back 11 degrees on average (measured hips to neck over a cycle, down to 24 at the worst), which read as creeping. `balPose` tips his body forward at
  the hips by `BAL.up` (0.3 rad) and turns his thighs back by the same amount, so his feet stay where the recording put them. Measured afterwards: about upright on average.
  Bringing the back forward at the spine joints instead moved the neck only half as far and would have hunched him.
- His place in the recording is set by the ground he has covered, as with every walk, so the feet do not slide. `BAL.pace` 1.15 m a second: the log takes 13 to 15 seconds.

Rules:

- Every man goes over the log. In the camp routine two files in three used to run straight through the mud beside it (`15-routines.js`); their path now bends in to the log
  and out again. The player's own platoon already did.
- One at a time: a man does not step up, or go on, within `BAL.gap` (2.4 m) of the man ahead (`logWait`). A man held up on the log keeps his balance stance, arms out.
- About three fresh men in ten stop once to catch themselves (2.3 s of `wobble`), more as they tire (`BAL.some`, `BAL.tired`). Which men, and where on the log, is fixed for
  the day, so it does not flicker.
- It is the man's own move (`m.bal`), not something only the course does: any log given the same gate gets it.

Checked: side, front, above and the game's own view, in motion; 150 s of the routine (8 of 8 men in the lane crossed on the log, 3 caught themselves, at most 4 on it at once);
`tests/run.sh first-day` unchanged (course 24.3 s, no errors). The look test has a Log stop on the course button.

Not done: a man never falls off; nobody runs the log; the player's own view has no balance of its own.

## Kneeling and lying to shoot (29 Dec, `src/js/09-stance.js`)

Why: in the combat arena a man came up behind a waist-high wall and fired standing upright. Troy: "Ok go ahead" (kneeling and lying with a rifle, for every man); "the other
chat will need these for combat no?" So it is the man's own move, like the crawl: nothing in it knows about a place.

Looked up first:

- Kneeling (the Army's FM 23-5 positions; the Marine Corps' sheet NAVMC 2550 gives them point by point; a wartime list at lonesentry.com): half-faced to the line of fire, the right
  leg from knee to toe on the ground with most of the weight on it, sitting on the right heel, the left lower leg upright and the left foot flat and pointed at the target, the
  left elbow under the rifle and resting on the left knee.
- Prone (the wartime list): the body at 45 degrees to the line of aim, legs apart with the insides of the feet flat, elbows well under to raise the chest, cheek on the stock.
  (Taught differently now: straight behind the rifle. Mixamo's man lies the modern way.)

Mixamo first. Ten recordings, downloaded 26 Dec at his yes to each, fitted 29 Dec (table above). There is none of a shot fired kneeling.

How to use it (this is all another part of the game needs):

- `stanceTo(m, 'kneel' | 'prone' | 'stand')` tells him. He goes by way of the knee to the ground and back.
- `stanceStep(m, dt)` every frame while `m.sn` is set. It plays what he is doing and returns true once he is down with his rifle on the line (or standing again, and then
  `m.sn` is gone and he is the caller's to pose).
- `stanceFire(m)` is the kick of a shot. The sound, the flash and what the bullet does belong to whoever asked for the shot. The muzzle is the rifle's own (`m.gun`), so a flash
  put there is in the right place in any position.
- `stanceReload(m)` is a fresh clip: lying, the recording (the left hand keeps the rifle where it is, the right goes to the belt and the receiver); kneeling there is no
  recording, so he takes the rifle down out of his shoulder for 2.8 s and brings it back up. `stanceHit(m)` is a hit that does not put him out: lying, the recorded flinch;
  kneeling, a jolt.
- Killed while down, he dies where he is (`killMan` asks `stanceDead`): lying, Mixamo's Prone Death; kneeling, he pitches forward on to the ground and lies. His rifle is dropped as for any man.
- `m.yaw` is where he aims; `m.sn.pitch` raises or lowers the rifle.

What the recordings got wrong for us, and what was done:

- **They wait; they do not aim.** Kneeling and lying, the recorded man holds the rifle low across his chest with his head up. Once he is settled the rifle is brought up into
  his right shoulder and on to the true line (`rifleAimed`, as for the standing shot), his trunk turns to lead with the left shoulder and, kneeling, he leans down over his left
  knee (`stancePose`). Both hands are laid on it by `gripRifle`, as for every hold.
- **Between the knee and the ground his left hand leaves the rifle** to take his weight. Laid from palm to palm there, the rifle stood on end under him with its muzzle in the
  dirt. For that stretch the right hand alone has it, muzzle forward and a little up (`STANCE.one`; `gripRifle(m, elbows, true)`).
- **The recorded man lies straight behind his rifle.** Ours lies at 45 degrees to his line with his legs away to the left (`STANCE.pose.prone.skew`), and his head is turned
  back on to the line.
- **The left hand comes back along the wood** for these two positions (`fz`, a fourth argument to `gripRifle`; every other hold keeps the usual place). With the hand at
  the fore-end the arm was too long to bend: the full 45 degrees was out of reach and no elbow could get under the rifle. Measured afterwards: kneeling, the back of his left arm
  lies on his left knee with the elbow 14 cm past it; lying, both elbows rest on the ground (their middles 7 and 8 cm up; `STANCE.floor` keeps them out of the dirt).
- **The recordings carry his hips** a little as he goes down. That is kept beside him while he is down and given to his place when he stands, so nothing snaps.
- A shot kneeling is a short kick made here: the rifle back and the muzzle up for a sixth of a second, his shoulders with it. Lying, the shot is the recording.

Checked: every joint within its range through the whole scene (`node tests/limits.mjs "[13]" 24`); hands 2.0 to 2.5 mm on the rifle kneeling and lying (`node tests/grip.mjs 14`);
side, front, behind, above and his other side for each position and each way between; the lying man's legs measured to the left of his line and his rifle exactly on it.
Look test: Wounded, the fourteenth scene, "Kneeling and lying to shoot".

- **The kneeling man's right arm** (Troy, 29 Dec 16:24, circling it: "What's up with this elbow??"; 16:39, of a first answer with the elbow hung down: "The image you sent
  still has the same issue"; "Research what it suppose to look like"). Looked up: *The Ordnance Soldier's Guide* (Aberdeen Proving Ground; quoted at lonesentry.com) gives the kneeling
  position as "Right elbow above or at the height of the shoulder" and "Left arm well under the rifle, resting on left knee cap, point of elbow beyond the knee cap". The real fault
  was not which way the elbow pointed. The butt had been put AT the shoulder joint, which is some 9 cm inside the shoulder, so the right hand was 25 cm from the joint and the arm
  folded to 65 degrees: forearm lying on upper arm, one lump of sleeve whichever way it was turned. The butt now sits against the front of the shoulder (`fwd` 0.56). Measured: the
  arm opens to 90 degrees; the elbow is 17 cm out to his right and 8 cm above the shoulder joint; the left elbow is 15 cm beyond the knee with the arm lying on it.
  Lessons: look the position up before posing it, not after; take the close pictures of an arm from the side that arm is on (the first set was from his left, front and above);
  and when a second pose of a joint still looks wrong, the fault is what feeds the joint, here where the rifle sits.
  17:05, of the elbow 8 cm above the joint: "Almost there. I think the elbow should be down a bit more". It is 3 cm below the joint now, level with the underside of the shoulder
  (`STANCE.el.kneel.R`): the low end of what the guide allows, and his face shows from his right.
  Not changed: the standing aim, approved on 25 Dec, puts the butt at the same place inside the shoulder; lying, the same.

Not done: no sling; kneeling, the reload has no hand to the belt (there is no recording of it); the arena does not call any of this yet.

#

### The right hand and the forearm (29 Dec, 17:12)

Troy, of the kneeling man: "The hand needs to be in line with the elbow."

What was wrong, measured: the right hand took the small of the stock the way the standing aim does, palm on the right side with the palm itself pointing 49 degrees down. That puts the wrist joint 9 cm above the shoulder, over the comb, and the forearm can only reach it from below. The wrist was bent 81 degrees kneeling and 104 lying, and had been for three builds. Moving the elbow (the two rounds before this) could not have cured it: the elbow would have had to be 27 cm above the shoulder.

Why nothing caught it: `tests/limits.mjs` measured shoulders, elbows, hips and knees and never the wrist. It does now (`wrist bend`, 0 to 70). On all thirteen Wounded scenes it also finds the standing aim at 72, the crouched carry at 73 to 77 and one man at 157 in scene 10: the same hold, not yet changed.

What it is now: `STANCE.el.kneel.grip` and `STANCE.el.prone.grip` give the right hand its own hold (`at` across the stock, `f` the way the palm runs, `n` the way it faces), which `gripRifle` uses in place of the usual one. The palm runs on from the forearm and closes over the small of the stock. Wrist 12 degrees kneeling, 13 lying; hand 0 to 2 mm on the wood for all five men.

What is not true to life: on a real rifle the thumb goes over the small of the stock and the fingers under, to the trigger. Our hand is one closed shape whose fingers wrap square across the palm, so it can lie in line with the forearm or reach under the stock, not both. A hand shape of its own for the trigger hold would give both.

Lesson: a joint is not right until the one after it is measured too. Shoulder, elbow, wrist and hand are one chain: where the butt sits places the hand, the hand places the wrist, the wrist decides where the elbow can be.

Tool kept from this: `tests/arm.mjs` measures, for any trial hold, the wrist from the side and from above, the elbow's height and how deep the hand sat in the wood, about eighteen holds a minute. Searching by number first and looking second is what found it.

### Kneeling, set from a wartime photograph (29 Dec, 20:38)

Troy, of the 17:52 build: "It still looks bad", with a 1942 colour photograph of a soldier kneeling with an M1, seen from his right: "Why can't it be exactly like this?" The photograph is a manner only and is kept nowhere.

What the photograph shows that ours did not, and what was changed (`STANCE.pose.kneel`, `STANCE.el.kneel` in `09-stance.js`):

- **His head is down on the stock**, cheek to the wood, eye behind the rear sight. Ours stood upright behind the rifle. New: `nod` (forward) and `tilt` (over on to the stock).
- **His shoulders are level.** Ours had the right shoulder 21 cm above the left: the turn of the trunk is made about a spine that already leans, which drops the leading shoulder. New: `roll` brings them level (now 6 cm).
- **The turn was sometimes made the wrong way.** `stancePose` asked only whether the left shoulder was in front after the turn; a small turn the wrong way still passes that. It now asks whether the turn took the shoulder forward. Lying is left on the old test, because that pose was set up under it.
- **His right elbow is low and close**, the upper arm hanging, the forearm rising steeply to the small of the stock, the hand in line with it. Ours had the elbow out to the side. Now 13 cm below the shoulder joint, 10 cm out; wrist 16 degrees. (The Army's printed guide has the elbow at shoulder height; the photograph, and Troy's eye twice before he sent it, have it low. The photograph wins.)
- **His left hand is well up the wood** with the arm reaching forward. `fz` 0.10 to 0.17.
- He leans forward less (`lean` 0.2 to 0.12) and is turned about 45 degrees (`tw` 0.1).

**21:16, Troy: "Better but move the arm / hand a bit lower so it's on the gun. Right now his hand is above the gun."** The right palm now lies flat on the right face of the stock, 2 cm lower, with the wrist at the stock's lower edge (it was level with the top) and the fingers closing over the top edge (`grip` now also takes `close`, how far the hand shuts). The price is the wrist: 35 degrees, where the hand on top had 16. Lower than this the closed fingers go through the wood; a real hand goes lower because its fingers pass under the stock, which needs the trigger-hold hand shape.

**21:45, Troy, with an arrow drawn down on the wrist: "All you have to do is rotate the elbow down a bit so it's on the gun."** He was right and the two tries before were the wrong idea: both kept the hand shut tight, and a shut hand can only hook over the top of the stock, so it stood above it. The hand is now laid along the right side of the stock and the back of the receiver, pointing the way the forearm points, and only lightly closed (`close: 0.25`). Wrist 14 degrees; hand 0 to 2 mm on the wood. It is not wrapped round the stock; from his right it reads as the firing hand, which is the side it is seen from.

Checked: hands 2.4 to 5 mm on the wood (the 5 is the heavy men's left, as before), every joint in range with the wrist counted, from his right, left, front and behind.

Why ours can never be exactly the photograph: our men are drawn with a larger head and helmet, larger hands and shorter, thicker limbs than a real man (the approved look), so the same pose reads more gathered; the hand is one closed shape, so the right hand's fingers lie over the small of the stock where a real hand's thumb goes over and its fingers under to the trigger; and he has no sling round his left arm.

Lessons: when he sends a picture, take ours from the same side at the same height before changing anything, and list the differences from the whole figure inward (posture, head, shoulders, then arms, then hands). Three rounds went on one elbow while the head and shoulders were what made it look wrong. `tests/arm.mjs` now waits until the man is settled and aiming before it measures, because the scene runs on between measurements and gave wrong numbers twice.

### The firing hand (29 Dec, 22:36)

Troy, with the wartime photograph cut in close on the hand: "Much better. So also Look how the elbow and hand is aligned... His fingers should be under the gun. Then one finger touching the side and thumb wrapping around the top of the gun."

A closed hand cannot do that whichever way it is turned, so the right hand has a third shape, the slider `trigR` (beside `gripR` and `flatR`). It is drawn round our own rifle: `TRIG`, at the top of `08-soldier-figure.js`, holds the hold (where the palm lies, which way it points and faces) and the line of each finger, all in the rifle's own measure (metres right of its middle, up from it, forward along it). `trigP` works back from those to the hand's drawing. So a finger is moved by saying where on the rifle it should be, and if the hold is moved the fingers stay on the wood.

- Middle, ring and little fingers go under the stock and up its far side; the first finger lies along the right side with its tip at the trigger guard; the thumb goes over the top behind the receiver.
- The hand is 5 to 8 cm further forward than before, at the narrow part of the stock, as in the photograph.
- Any hold asks for it with `grip: TRIG` (in `STANCE.el`); `gripRifle` then sets `m.trigT`. Kneeling and lying have it.
- **Standing and going low too (29 Dec, 22:56, Troy: "yes").** Standing: the grip, the butt at the front of the shoulder and not inside it (`AIM_FWD` 0.55, was 0.47), and his head down on the stock as the kneeling man's is (`AIM_NOD`, `AIM_TILT`; it had been upright, looking over the sights). Going low: with this grip the forearm has to come up behind the rifle, and where the rifle was carried that bent his wrist 110 degrees, so it is carried further forward and across him, muzzle a little down (`CARRY.low`), with a second, higher carry for walking bent low (`CARRY.stalk`). He goes from one to the other as his hips pass knee height. Wrist about 57 down on his haunches, 72 at the worst of the low walk.
- Not yet: the rifle across the chest at a run (`CARRY.port`) still has the old closed hand.
- It fits the new M1 on the `combat-arena` branch as it stands (looked at in a merged copy); there the sling hangs clear of his fingers.
- Kneeling: wrist 15 degrees, elbow 7 cm below the shoulder, forearm rising gently to the hand. Lying: wrist 19. Right hands 4.6 to 6.7 mm at the deepest, a few points each; joints in range.
- **22:48, Troy, a ring drawn round the root of the thumb: "the thumb looks detached from the hand or something".** Two causes. A finger has more rings than the rows it was drawn from, and each was sent to the nearest row, which made steps: the thumb was a cup stood on the hand. Every ring now goes to its own place between the rows. And the thumb's root stayed where it hangs while the rest moved; it is now the first place on the thumb's own line, inside the palm. The fingers are also turned a little at a time along their lines, so one that goes under and up again is bent and not wrung.
- Not so in life: his sling runs close under the stock, so it passes through his closed fingers; fingertips are flat-ended.

## Lt. Mercer's own (29 Dec, `lowStep` in `10-player.js`)

One control (C, the Crouch button, B on a controller). A tap is one step: standing to a crouch, a crouch to standing, lying to a crouch. Held 0.35 s it takes him on down
to lie on his stomach; Z goes straight down and straight up; jump while lying brings him to a crouch. Lying: his eye 0.34 m off the ground, 0.85 m a second (the men's crawl),
no sprint, no jump, no footsteps. Down and up take about half a second. Every number is in `MOVE`. Not done: his rifle and hands look the same lying as standing; no elbows or
ground in view; nothing yet makes him harder to hit lying than crouched.

## Lt. Mercer's own movement

The Movement ticket's third part (Troy, 29 Dec 01:55: "Yes"): "weight when he starts and stops, his hands and rifle in view, getting over a low fence", and after those the men's own moves for him (down on his stomach, the crawl, the dive, the running jump). One piece at a time.

### Weight (29 Dec, `src/js/19-update-render.js`, numbers in `MOVE` in `10-player.js`)

What was wrong: he was at any speed a fifth of a second after the stick moved, a walk or a flat sprint alike, and stopped dead as fast. Backwards and sideways he went at a full jog. Nothing of his own body showed in the view but the bob.

Looked up first: what gives a first-person view weight, and what makes people ill. The accessibility guides (gameaccessibilityguidelines.com; Xbox Accessibility Guideline 117) name view movement the player did not ask for as the cause: a head bob and a weapon bob out of step, camera tilts and shakes. Respawn's designers on Titanfall found that a view that springs back after a landing made landing feel real with no change to the movement itself (gamedeveloper.com interview). So: every movement of the view is small, in step with the one bob the head, rifle and boots already share, and none of it happens while aiming.

What is built:

| | Before | Now |
| --- | --- | --- |
| From a stand to a jog (5.2 m/s) | 0.22 s | 0.40 s |
| From a stand to a sprint (7.6 m/s) | 0.22 s | 0.65 s |
| Stopping from a jog | 0.22 s, 0.43 m | 0.28 s, 0.72 m |
| Stopping from a sprint | 0.22 s, 0.63 m | 0.38 s, 1.46 m |
| Backwards | 5.2 m/s | 3.2 m/s |
| Sideways | 5.2 m/s | 4.3 m/s |

- Only how FAST he goes has weight. The WAY he is heading follows the stick at once, as before, so turning and aiming do not lag and he does not skate round corners.
- His head dips a little as he drives off (under a degree), rocks back as he checks, and tips into a sidestep (under a degree).
- Coming down from a jump or a drop his knees take it: the view sinks a few centimetres and comes back, more from higher, and both boots are heard.
- `MOVE.head` scales every movement of the view (1 as built, 0 holds it still). There is no setting for it on a menu yet.
- Checked: the times and distances above (a script that holds the stick and reads his speed each frame); the first morning played through by the test runner, with the mountain in 3:25, the course in 24 s and ten hits of ten, the same as before, and no errors.
- Not checked: how it feels in the hand. That is Troy's to say; every number is one line in `MOVE`.

Still to do for him: his hands and rifle in view when he is not aiming; getting over a low fence; down on his stomach, the crawl and the dive.

