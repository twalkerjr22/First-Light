# Footsteps

Troy, 29 Dec 2026, 08:36: "the foot steps sound SFX isn't working well. It doesn't really match the steps being taken and it sounds awful for other soldiers. How do game devs normally do walking sounds etc? Each foot or?"

## How games do it (looked up first)

- **Each foot.** For a character whose feet you can see, a mark is put in the walk or run at the exact frame each foot hits the ground, and the mark plays the sound (Unity's own tutorial, "Create dynamic sound effects"; Unreal's "Add footstep sounds to a character"). A timer is the beginner's mistake.
- **By distance, for yourself.** In first person, with no feet to see, a step every so much ground covered is enough (bugnet.io, "How to report footsteps that sound wrong").
- **A pool for each surface.** What is under the foot picks the set (grass, dirt, boards); one of several recordings is played, never the same twice running, with a small random change of pitch and loudness (the Unreal and Unity pages above).
- **Few voices at once.** Many characters cannot all be heard: the nearest few get every step and the rest get none, or one group sound.
- When footsteps sound wrong, three questions find it: what does the game think the ground is, what gave the command (the animation, the distance or a timer), and did it come with the foot on the ground or in between (bugnet.io).

## What ours did, measured

We already had each foot (a man's step sounds when his own ankle comes down), distance for Lt. Mercer (his step is tied to the bob of his head, which is tied to his speed), a pool of seven for each surface, and one tramp for a platoon marching in step. Two things were wrong:

1. **The recordings were cut in the wrong place.** A step began where the sound first rose out of the quiet. On grass that is the swish of the boot coming through it: the footfall itself came 70 to 270 ms into the clip, a different time in every clip, so each step was heard late by a different amount. Several clips on dirt and boards held a second sound (a toe, a scuff, a creak), sometimes louder than the step.
2. **A crowd was a patter.** With a dozen men walking about off duty their feet came down 30 times a second. The rule was one step at most every 0.07 s, whoever's foot landed next: 30% of footfalls were heard, picked by chance, about nine a second from no man in particular. Nothing you heard belonged to the man you were looking at.

## What is built (29 Dec)

- **The same recordings, cut again** (`tools/sfx.py`, `walk`): each clip begins a hundredth of a second before the footfall, holds that one hit and its tail, and is cut before any second hit. Same loudness as before (measured at the output: dirt 0.085, grass 0.068, boards 0.078).
- **The nearest three men are heard, every step of theirs** (`menSteps` in `src/js/11-sound.js`, `STEP.most`). Every man's feet are still followed, so one who comes nearest is picked up on his next step. Each man's boots have a pitch of their own, and a far step is duller.
- **One of your own steps is out of the way before the next lands** (`o.next` in `stepRec`): at a jog a walking step's tail no longer runs on under the next one.
- Marching is unchanged: six or more men in step are one tramp, a beat for each beat of theirs.

## Checks

- `node tests/steps.mjs` follows one walking man among others for 14 s: how many of his feet came down, how many were heard as his, and how many different men were heard. Now: 37 of 37, three men.
- `python3 tools/sfx.py` prints, for each step it cuts, how far the footfall was from the old start.
- `node tests/sfx.mjs`: the sounds are there and how loud they come out.

## Not done, and whose call

- The sounds themselves are the ones Troy passed on 27 Dec. If the men still sound wrong with the timing right, the next thing is new recordings, heard in the ElevenLabs card first: a softer, lower tread for other men, and a bed of many boots for a crowd walking out of step.
- No sound of kit moving (webbing, canteen) with a run.
- The men's own walk is not checked against a cadence: a man's step is heard when his ankle comes within 3 cm of flat after lifting 7 cm, so a shuffle that never lifts that far is silent.
