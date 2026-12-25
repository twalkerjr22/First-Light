# Character models drafted with ChatGPT

Troy's decision, 24 Dec 2026: "I think doing the characters via ChatGPT is a winner." and "I like our heads... Everything [else] I like ChatGPT's, including the helmet."

So: the body, uniform, web gear, boots and helmet of a character are drafted by ChatGPT from a prompt. The heads stay ours: the eight approved heads, built as `docs/faces.md` says. Claude keeps the prompts, makes small corrections straight in the returned file, and fits the model to the game's skeleton.

- `face-style.md` is what is attached to a prompt so that ChatGPT builds heads our way: the ten rules, the measure, each feature, the eight heads, the do-nots, how to fit a head to its soldier, and the game's own head code. It is made from `docs/faces.md` and `src/js/08-trial-heads.js`; if either changes, change it too.
- A picture to attach with it: `docs/faces/approved-eight.jpg`.
- ChatGPT's first soldier and its later versions are not in this repository yet. They go in when the soldier is in the game.

Lines every character prompt carries:

- Laces run up the leg of the boot only, from the ankle to the top. None across the foot.
- Faces follow `face-style.md` exactly. Do not redesign them.
- Where two body parts meet at a joint, let them overlap generously so no gap opens when the joint bends.
- Use as few colours as possible, and merge everything on one bone into one mesh.
- The collar is low, flat and closed: a band lying down round the base of the neck, two small points flat on the chest, a small V at the throat with the undershirt in it, no bare skin below the neck. (Troy, 24 Dec, of ChatGPT's first collar: "some weird shapes going on there. The collar area should be like our old ones we made.")

Prompts sent so far: `prompt-02-collar-and-faces.txt` (24 Dec). With it went ChatGPT's soldier with our eight heads already fitted to it by Claude (1 head unit = 0.9 mm, chin at 1527 mm, helmet raised 12 mm), and a Next face button.
