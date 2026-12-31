# How the hands on the rifle were found

`game/grips.js` is made here. The rifle's shape (`sd.mjs`, the same numbers as `painted/make/rifle.py`) and the hand's own skin (from `game/men.bin`) are put together: each finger closes until its pad meets the wood, the first finger is led to the trigger, and the whole hand is moved until the palm lies on the stock and the wrist is easy in every stance.

1. `pose.py` reads the shoulders in the rifle's space for each stance out of the running game (`poses.json`).
2. `node runL.mjs`, `node runR.mjs` (about five minutes), then `node thumb.mjs`, then `node bake.mjs`.

It needs three's module beside it as `three.mjs`. The paths in the files are the ones of the workspace it was made in.
