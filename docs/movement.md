# How the men move

Troy, 21 Dec 2026: "The walking. The blinking. The hands. All the same." And on 26 Dec, of Defilade, a game sold on how its soldiers act: "it feels like really
there. That's exactly what we are aiming for." Order agreed that day: the men first, then Lt. Mercer.

## What a man is made of when he moves

- Four animations that came with the skeleton (idle, walk, run, a pose) and one made by code, `Stand`.
- Recordings of real people (Adobe Mixamo), refitted to our soldier on the workbench (`tools/workbench`: `specs.json` lists them, `export.mjs` writes
  `assets/clips.json`). That file and the downloaded `.fbx` files are NOT in the public repository; without the file the game still builds and men move the old way.
- His own manner on top (`MANNERS`, `atEase` in `src/js/09-men.js`): how he holds his arms, his lean, where he looks, a habit.

## Recordings in the game

| name | what | where it is used |
| --- | --- | --- |
| sitDown, sitUp, seated, sitRest, sitDrink, sitTalk, sitLaugh | sitting down, sitting, getting up | mess tables, card tables (`recStep`, `recSit`) |
| smoke, salute | upper body only | `09-smoke-salute.js` |
| shift | ten seconds of a man standing: weight to one leg, a wait, over to the other | every man standing easy (`standRec` in `08-recorded.js`) |
| talk | a man talking with his hands, upper body | two men standing near each other (`talkStep`) |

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

Not done: more than one walk (one recording for every man, varied only by his arm swing and carriage); turning on the spot with steps; marching is as it was.

## A blink

The approved heads blink (`trialLids` in `08-trial-heads.js`, `lidShow` in `09-eyes.js`): for an eighth of a second every few seconds a lid of his skin, a shade
darker, with one dark bar for the lashes, stands in front of each eye. It is the shape of an eye shut in sleep.

## Still to do

Walking and running (starting, stopping, turning, more than one walk); kneeling and lying with a rifle, which need new recordings; then Lt. Mercer.
