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
