# Builds: tall, short, slight, heavy

Troy, 27 Dec 2026: "We need to add various for the soldiers bodies. Some should be taller. Some have more narrow shoulders. Some skinnier. Some a bit thicker / muscular."

## What the Army took

- Parachute volunteers, by the Army's letter of 9 January 1942: from 66 to 72 inches tall, 150 to 185 pounds (Hans van Lunteren, *Birth of a Regiment*).
- The average man called up: 5 ft 8 in, 144 pounds, a chest of 33¼ inches (*Saturday Evening Post*).
- So a parachute company is a narrower mix than the Army: nobody tiny, nobody fat. A few got in past the limit (a company commander in the 506th stood 6 ft 3 in: *Fierce Valor*), so one of ours may: Lindqvist, 6 ft 2 in.

## How it works

One body, four sliders on it, and a height. `buildAt` in `08-soldier-figure.js` pushes every point of the body out or in; the difference is kept as four shapes beside the body's own (waist, chest, limbs, shoulders), so every man still shares one body and costs nothing extra to draw. Clothes and the body under them move together, so nothing shows through. `09-build.js` holds the men:

- `BUILDS`: the sixteen men with names, written from who they are.
- `dealtBuild(i)`: everyone else, from his number, always the same.
- `setBuild(m)`: his size, the four sliders, his shoulder joints out or in. His head grows and shrinks with his height; the sliders leave it alone.

The numbers are drafts for Troy. To look: `node tests/builds.mjs` (a row from the front and the side), `node tests/builds-hands.mjs` (rifles, hands on knees and sitting on the most extreme men).

## Too thick (28 Dec)

Troy, seeing the men in the plain working suit: "Why do some of the soldiers look way to thick?"; "We want body size and height differences but you went too far they look too clunky and bulky for soldiers"; "their chest stick out way too far. Arms and legs way too thick."

The heavy end of each slider had been drawn for a weightlifter: at full, arms 27% thicker on a sleeve that is already loose, a chest 23% deeper. Web gear and suspenders had hidden it; one plain cloth showed it. The Army's limit was 185 pounds, so a big man is solid, not huge.

`BUILD_FULL` in `09-build.js` shows only part of a man's extra girth. First set at about a half; Troy, the same evening, of Marchetti: "the arms are still way too big!", "Why is his arms and chest so large?!! FIX IT NOW AND FIX ANY OTHER MEN WITH THE SAME ISSUE". Now: three tenths of the waist, a quarter of the shoulders, 15% of the chest, a tenth of the limbs. A heavy man's arms are about 2% thicker than an ordinary man's, where they had been 20%. The lean end is untouched, and so are the heights. The men's own numbers in `BUILDS` are unchanged, so who is the biggest and who the slightest stays the same.

Rule: differences of build must read as different men, never as padding. Judge them in the plain working suit, which hides nothing.
