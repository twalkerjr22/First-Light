# The painted kit: where everything came from

Everything here is either made by our own scripts (`painted/make/`) or free to use without conditions (CC0), with one exception noted at the end.

| What | From | Licence |
|---|---|---|
| Bodies and heads of the men | MakeHuman base mesh and targets, shaped by `mh.py`, `rig.py`, `skin.py` | CC0 |
| Uniform, collar, belt, boots, helmet, sling | Our own: `cloth.py` (cloth simulation in Blender), `build_man.py` | ours |
| M1 rifle | Our own: `rifle.py` | ours |
| Barracks, tents, jeep, crates and the rest of the camp's props | Our own: `camp.py` | ours |
| Pines | Poly Haven "Pine Forest" (via BabylonJS/Assets), reworked by `trees.py`, needles by `tuft.py` | CC0 |
| Grass, earth and needle-floor pictures | ambientCG (via godot_hterrain_demo and Terrain3D), painted over by `assets.py` | CC0 |
| Siding, planks, roof felt, canvas, block, paint, twill, walnut | Our own, drawn by `tex.py` | ours |
| Sky | Poly Haven "evening_road_01_puresky", painted over by `assets.py` | CC0 |
| Far trees and the woods all round | Rendered by `far.py` from the models above | ours |
| Footsteps in the street test | First Light's own `assets/sfx-src` | see `assets/steps.SOURCES.md` |
| Idle and walk in the street test only (`men.bin`) | three.js example `Soldier.glb` (Mixamo recordings), refitted by `export.py` | Adobe's Mixamo terms; not used in the game, which has its own movement |

`street-test/` is the page Troy judged the look on (29 Dec 2026). `make/work/` holds the half-way results, so that a part can be changed without running the whole chain again.
