# The painted kit: where everything came from

Everything here is either made by our own scripts (`painted/make/`) or free to use without conditions (CC0), with one exception noted at the end.

| What | From | Licence |
|---|---|---|
| Bodies and heads of the men | MakeHuman base mesh and targets, shaped by `mh.py`, `rig.py`, `skin.py`, `men_tex.py` | CC0 |
| Uniform, collar, belt, boots, helmet, sling | Our own: `cloth.py` (cloth simulation in Blender), `build_man.py` | ours |
| M1 rifle | Our own: `rifle.py` | ours |
| Barracks, tents, jeep, crates and the rest of the camp's props | Our own: `camp.py` | ours |
| All trees (since 31 Dec 2026) | Troy's painted picture of four trees, cut into pieces by `troy/puffs.py` (bark repainted from its colours by `troy/bark.py`), built by `wood.py`, placed by `relayout2.py`, `clearcamp.py`, `forest.py` | Troy's |
| Pines before that | Poly Haven "Pine Forest" (via BabylonJS/Assets), reworked by `trees.py`, needles by `tuft.py` | CC0 |
| Grass, earth and needle-floor pictures | ambientCG (via godot_hterrain_demo and Terrain3D), painted over by `assets.py` | CC0 |
| Siding, planks, roof felt, canvas, block, paint, twill, walnut | Our own, drawn by `tex.py` | ours |
| Sky | Poly Haven "evening_road_01_puresky", painted over by `assets.py` | CC0 |
| Far trees and the woods all round | Rendered by `far.py` from the models above | ours |
| Footsteps in the street test | First Light's own `assets/sfx-src` | see `assets/steps.SOURCES.md` |
| Idle and walk of the men in the street (`men.bin`) | three.js example `Soldier.glb` (Mixamo recordings), refitted by `export.py` | Adobe's Mixamo terms |
| Every other movement (`game/moves.bin`, 75 recordings) | First Light's own Mixamo downloads (`assets/clips.json`), refitted by `moves.py` | Adobe's Mixamo terms. Like `clips.json`, the file is kept out of this public repository; it is on the game's private page |
| M1 shot and clip (`game/s/m1-*.mp3`) | First Light's own `assets/sfx-src`, made with ElevenLabs | ours |

`street-test/` is the page Troy judged the look on (29 Dec 2026). `make/work/` holds the half-way results, so that a part can be changed without running the whole chain again.
