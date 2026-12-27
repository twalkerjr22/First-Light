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
