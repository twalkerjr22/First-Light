# Where the made sounds come from

Made with ElevenLabs (`eleven_text_to_sound_v3`) on Troy's paid plan, 27 December 2026, from a written description. Its paid plans allow use in a game that is sold. Troy hears each one in the chat before it goes in.

| Sound | File in `sfx-src/` | Where it is heard |
| --- | --- | --- |
| Typewriter | `typewriter.mp3` | an order slip arriving; text that types itself out |
| A platoon marching | `march.mp3` | any six or more men marching within 55 m, one step for each step of theirs |
| M1 shot | `m1-shot.mp3` | your rifle; farther off and duller, the men firing on the range |
| The M1's empty clip | `m1-ping.mp3` | the eighth shot |
| Boots on dirt, grass, boards | `steps-dirt.mp3`, `steps-grass.mp3`, `steps-boards.mp3` | under Lt. Mercer and the men, by what each is walking on: seven steps for each, never the same one twice running. Cut again on 29 Dec so that each clip begins on the footfall (docs/footsteps.md) |
| Grenade, close and far | `grenade-near-1.mp3`, `grenade-near-2.mp3`, `grenade-far.mp3` | not in the game yet: the near ones when it lands by you, the far one across a field with its echo cut short. They go in with the first firefight |

`python3 tools/sfx.py` cuts them into `sfx.json`, `keys.json` and `steps.json`, which the build packs in. Levels are `SFXV` in `src/js/11-sound.js`. Check: `node tests/sfx.mjs`.
