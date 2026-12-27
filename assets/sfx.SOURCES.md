# Where the made sounds come from

Made with ElevenLabs (`eleven_text_to_sound_v3`) on Troy's paid plan, 27 December 2026, from a written description. Its paid plans allow use in a game that is sold. Troy hears each one in the chat before it goes in.

| Sound | File in `sfx-src/` | Where it is heard |
| --- | --- | --- |
| Typewriter | `typewriter.mp3` | an order slip arriving; text that types itself out |
| A platoon marching | `march.mp3` | any six or more men marching within 55 m, one step for each step of theirs |
| M1 shot | `m1-shot.mp3` | your rifle; farther off and duller, the men firing on the range |

`python3 tools/sfx.py` cuts them into `sfx.json` and `keys.json`, which the build packs in. Levels are `SFXV` in `src/js/11-sound.js`. Check: `node tests/sfx.mjs`.
