# First Light, built from the painted street

Troy, 30 Dec 2026: build the game from the painted street he approved, not by converting the old one ("what if we just built from the version you showed me earlier"), and "let's go slower".

- `game/` began as an exact copy of `painted/street-test/`. The sky, sun, haze, dirt, buildings, color and soldier are approved and are not to change.
- Work goes one step at a time. Each step is shown to Troy and approved before the next begins.
- The live game (`gh-pages`, `main`) is left alone until he says otherwise. The set-aside conversion is on `painted-style`.

## 30 Dec 2026: the camp to its real plan
- Laid out from the 1942 aerial picture (Currahee Scrapbook, on airborne506.org): drill field with the tents and the long halls, main road, headquarters with its round drive and parking, mess halls, sheds, then the hut rows. Drawn smaller: six rows of eight huts.
- Made by `painted/make/camp.py` (models), `camp_layout.py` (places and the ground picture `t/mask.jpg`), `relayout.py` (trees and plants). Changes to the game itself are made straight in `main.js`.
- The white board on the highway copies the lettering of the 1942 entrance sign. The CAMP TOCCOA arch follows the present-day gate; the wartime photographs found so far do not show one.
- The game opens outside the gate. The approved street is the middle lane, moved 68 m south with its men and props.
- Trees are models within 95 to 130 m and pictures beyond. Only the nearest 10 to 16 door lamps throw light at a time. The large shadow picture goes along with the player.

## 30 Dec 2026: shadows that do not tick
Troy: standing still, the shadows jumped about once a second. One shadow picture was being swapped for the next as the sun moved. Now the ground blends from one picture to the next in step with the clock, and the picture after that is drawn a few objects a frame (`STILL` in `main.js`). Filmed standing still for 2.4 s: before, one frame in which 2.2% of the ground changed at once; after, none.

## 30 Dec 2026: a different sky each day, and the flicker on tents and far buildings
- Nine skies (`SKIES` in `main.js`): clear, nearly clear, painted (the first approved one), scattered, towers, mackerel, tails, banks, bars. Each game day is dealt one from a shuffled pack, about one in four clear; it changes over between 1 and 4:30 AM. A visit starts on a random one. The new clouds are painted by `painted/make/clouds2.py`. "Next sky" (or K) is for testing, like "+1 hour" and "Fast time".
- Flicker: the near side of the view was at 2.5 cm, for the sake of the rifle, which left too few steps of depth far off, so surfaces a finger apart fought. It is now 16 cm, the hands and rifle have a depth range of their own, and tent canvas draws each skin from its own side only. Pixels in dispute in five still views fell from 0.04-0.11% to 0.01-0.02%.

## 30 Dec 2026: the soldier at the gate
Troy: put a soldier at the front entrance with buttons, to see the animations we already have from Mixamo.
- The Soldier button (top of the screen) opens the panel and stands you in front of him. Six tabs: Stance, Rifle, Move, Camp, Exercise, Hurt. "Go to him" finds him again; "Slow motion" runs him at 30%. The line in the panel names the recording that is playing.
- `moves.bin` is made by `painted/make/moves.py game assets moves.bin`: 75 recordings from `assets/clips.json`, fitted to the painted skeleton, with his own mesh used to set hands, back, knees and feet on the ground. **It is not in this repository** (Adobe's terms, as with `clips.json`) and the page will not load without it. A copy is on the game's private page.
- `actor.js` is the soldier's own code: what stance he is in, how he gets from it to the next, where the rifle is and where each hand goes on it. `cmd('kneel')` is all another part of the game needs to call.
- The rifle off the shoulder and back is a swing on its strap (`sling.js`, and `swingAt`, `body`, `strapStep` in `actor.js`), to Troy's plan of 30 December. Mixamo has nothing on a strap. One number from 0 to 1 runs all of it; its three moments (pulled clear, caught, settled), its length and the outermost place of the rifle are in `UNSLING`.
  - The strap is a real strip that moves: through his fist, off the shoulder, along the arm, then loose under the rifle. It is worked out only within 25 m.
  - His arms, shoulder, turn and sway in it are Troy's own: he filmed himself doing it, and the directions his arms point were measured from the film (`FILM` and `filmed` in `sling.js`; two takes averaged). Only those numbers are here; the film is not, and is not to be added. The weight (the dip, the bend of the back) and the step into the stance are ours, since he had no rifle in his hands. The moments LIFT, GO, CATCH and SETTLE are his. The hand goes up the strap to the shoulder, takes it off and out to the right, lets the rifle come round on it, and crosses to the grip; the left comes up late and fast. A recording named `unsling` in `moves.bin` would still take over by itself.
  - It works standing, crouched, kneeling, and while he walks. `debugUnslingScrub(0.4)` in the browser console holds him at that moment; `debugUnslingScrub()` lets him go on. `UNSLING.onRifleCatch` is called when the wood meets his palm.
  - Your own rifle does the same from behind your eyes (`vPose` in `main.js`): .68 s out, .55 s away, times in `UNSLING.fp`, `UNSLING.onFPRifleCatch` at the catch.
- How he holds the rifle comes from the recordings (`fromHands`, `grab`, `RID`, `RCR`, `RAM`, `RPR` in `actor.js`). In a recording made with a rifle the rifle goes where the recorded hands are; in any other (walking, running) his arms are taken from the standing man with a rifle at the start of "Rifle Stand To Kneel". The hands are then only closed on the wood. Never put the rifle in a fixed place and make the arms reach for it: that is what looked stiff.
- Aiming on his feet is "Rifle Aiming Idle", on his knee "Idle Crouching Aiming"; crouched it is posed, the stance turned side on. In all three the butt goes in the hollow of the shoulder and the neck brings the eye to the sights. Between two stances his feet step (`feetWere`, `stepTo`); they do not slide.
- His head is the recorded one. When he looks at you, neck and head share the turn. `moves.py` used to bend the neck of anyone kneeling, lying or crawling by up to 60 degrees; since 30 December it bends only the back, and only when he lies down.
- Reloading on his feet or knee is "Reloading" seen in a mirror (`mir`): a modern rifle is loaded with the left hand, an M1 from the top with the right. The right hand is then led from the belt to the top of the rifle (`along`). Leaning the rifle on the crate and taking it up bends as "Putting Down" does.
- Downloaded and turned, but not used: "Grab Rifle From Back", "Put Back Rifle" (neither is a rifle on a strap), "Reload" (its body turns the wrong way for an M1), "Picking Up Object".
- A new download goes through `tools/workbench/convert.html` with `export.mjs` into `assets/clips.json`, then `painted/make/moves.py` makes `moves.bin`.
- When he is put down in a new place after a recording, the rifle and elbows are told too. Without that the hands jumped about a meter for one frame after the dive. An elbow swings to its place and never jumps.
- Checked in the workspace browser: every button in turn, frame by frame, for any hand, foot or elbow that jumps; pictures of the moves; the panel at 1280x720, 844x390 and 390x844. Not checked: a real phone, and how the shot and footsteps sound.
