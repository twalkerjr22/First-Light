# Character models drafted with ChatGPT

Troy's decision, 24 Dec 2026: "I think doing the characters via ChatGPT is a winner." and "I like our heads... Everything [else] I like ChatGPT's, including the helmet."

So: the body, uniform, web gear, boots and helmet of a character are drafted by ChatGPT from a prompt. The heads stay ours: the eight approved heads, built as `docs/faces.md` says. Claude keeps the prompts, makes small corrections straight in the returned file, and fits the model to the game's skeleton.

- `face-style.md` is what is attached to a prompt so that ChatGPT builds heads our way: the ten rules, the measure, each feature, the eight heads, the do-nots, how to fit a head to its soldier, and the game's own head code. It is made from `docs/faces.md` and `src/js/08-trial-heads.js`; if either changes, change it too.
- A picture to attach with it: `docs/faces/approved-eight.jpg`.
- ChatGPT's soldier is in the game's source as `src/js/08-gpt-soldier.js` (three kits: field, officer in camp, PT). It is brought in by `python3 tools/gpt-import.py <the returned paratrooper.html>`, never edited by hand.
- The game fits him to its own skeleton in `buildTrooper` (`08-soldier-figure.js`, "ChatGPT's soldier"): each piece is given wholly to its bone; the trunk is hung from the neck and scaled to our height; each limb piece is laid along our bone; his colours are taken to half strength for our noon sun. Our heads are hung on with `gptHead` (`09-men.js`).
- From 25 Dec the game itself shows ChatGPT's body under our heads for every man (Troy, to the switch: "Ok"). `?ourbody` starts with our own low-poly body, `?nofig2` with the first figure, and the look test's Body button swaps the two low-poly bodies.
- His hands close by the game's own grip sliders (fingers bent at two joints in `buildTrooper`); every piece is faced outward and drawn single-sided.
- Checks run on 25 Dec: every kind of man standing (`FL_Q=gptbody tests/run.sh fig <name> heads kinds`), marching and sitting (`... heads walk`), and `pose nofig2` unchanged.

Lines every character prompt carries:

- Laces run up the leg of the boot only, from the ankle to the top. None across the foot.
- Faces follow `face-style.md` exactly. Do not redesign them.
- Where two body parts meet at a joint, let them overlap generously so no gap opens when the joint bends.
- Use as few colours as possible, and merge everything on one bone into one mesh.
- The collar is low, flat and closed: a band lying down round the base of the neck, two small points flat on the chest, a small V at the throat with the undershirt in it, no bare skin below the neck. (Troy, 24 Dec, of ChatGPT's first collar: "some weird shapes going on there. The collar area should be like our old ones we made.")

His colours in the game: the cloth takes one drab khaki of ours (`0x74684f`), the web gear is kept paler, the rest is at half strength for our noon sun (Troy, 25 Dec: "almost golden rather than green", then a photograph of the suit worn outdoors: "Are we close to this? Uniform wise"). The importer reads his colour names (`cotton`, `fold`, `seam`, `web`, `edge`, `canvas`), so a prompt must ask him to keep those names.

`prompt-04-uniform.txt` (25 Dec) asks for the coat's slanted chest pockets, two snaps on every flap, shoulder straps, bellows thigh pockets and the duller cloth in his own file. Knee patches, helmet net, leg ties and chin cup are left for a later kit: they were added in England before Normandy.

The cartridge belt (Troy, 25 Dec, of ChatGPT's uniform round: "the pouches go across the entire belt even where the buckle part is. Ours has a buckle"): four pockets across the front, meeting in the middle over a small dark hook with no buckle plate, and two more on each side carried round the waist (Troy: "The front should only have the 4 pouches and the pouches on the sides should start wrapping around the waist"). The small frame buckle belongs to the coat's own cloth belt and shows only on the officer. Claude made this change in the returned file.

Prompts sent so far: `prompt-02-collar-and-faces.txt` (24 Dec), `prompt-03-outfits.txt` (25 Dec; ChatGPT returned the three kits, and Troy approved the collar with its points raised: "I like what you did with the collar. That works"). With it went ChatGPT's soldier with our eight heads already fitted to it by Claude (1 head unit = 0.9 mm, chin at 1527 mm, helmet raised 12 mm), and a Next face button.

## The hands (25 Dec 2026)

Troy, with a 1942 photograph of a rifleman: "Our hands look like a big block". ChatGPT's palm was 60 mm thick with short fingers hung behind it. Claude changed three lines of the soldier's
file: the palm is 36 mm thick, the fingers are as thick as the palm and flush with its face, and each finger has rings at 733, 746 and 762 mm so that it can bend cleanly. Check every
return from ChatGPT for these, as for the collar and the belt: it builds on its own copy.
