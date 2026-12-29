# The combat arena

Troy, 29 Dec 2026: "We can actually just set up a test combat field a button takes you to a sort of battle 'arena' where we do all our testing of the combat."

A place to find out what a fight should feel like before any fight is in the game. Nothing here touches the camp or the story.

- Code: `src/js/19-arena.js`, all of it. One line each in `13-rifle-canteen.js` (`fire()` hands your shot to `arenaShot`), `19-update-render.js` (`arenaStep` beside `lookStep`) and `tools/build.py` (the page `dist/arena`).
- How to get there: the look test's **Combat** button, or the arena's own page (`dist/arena`), which opens in it. `Fight: 6 v 6` changes the numbers (4, 6, 8) and starts again. `Enemy: fires at you` can be turned off to watch.
- Check: `tests/run.sh arena <name> [seconds] [phone]` runs a fight, prints each side's state and takes pictures from several places (`tests/.out/arena_<name>_*.jpg`).
- It needs the recorded movement (`assets/clips.json`, not in the repository). Without it the button says so.

## What the first version is (29 Dec)

- The field is a place of its own (Troy, 29 Dec: "its own full environments not even in the camp. Just a totally like world space just for combat"). Going in puts the camp away: every object in the scene is hidden except the lights, the sky, the woods, the far hills and the men in the fight (`arenaHide`, run just before each picture is drawn), and everything is shown again as it was on leaving. In its place: a ground of its own laid over the camp's heights and painted from the camp's turf, and a hedge on an earth bank right round a field 68 m by 39 m, with trees in it, made with the camp's own leaf cards and tree builder (`arenaField`). The hedge cannot be walked through. The clock is held at dinner time. Men of the camp are put out of sight while you are there. Two lines of cover 34 m apart: two stone walls and a log pile to a side, 1.05 m high. A farmhouse corner 2.7 m high by you. All of it stops shots and cannot be walked through.
- Your side is the named men of the platoon. The enemy is our own soldier tinted grey: a stand-in until a German uniform has been drawn. Their rifle is the M1 model, fired at a bolt-action's pace.
- Each man keeps down behind cover (the `crouch` recording), comes up (`crouchUp`), aims, fires one to three shots, and gets down (`crouchDown`).
- A shot is aimed at a man who is up before a man who is down. A miss lands on the cover or behind it, and pins the man it was meant for and the men within 3 m of him: a pinned man stays down longer and shoots worse.
- A hit is the game's own (`hitMan`): a bullet in the head kills; otherwise light (he ducks for a few seconds and fights on), bad (he stays down behind cover, out of it) or grave (he goes down where he stood). Behind cover only the head, chest and arms can be hit.
- Your rifle works on them: the shot meets a wall or a man, and where on him decides the wound. A shot passing close pins a man.
- They shoot at you when they can see you. A hit on you is a red edge and a count; nothing happens to you yet.
- The line at the bottom counts each side: fighting, hurt, killed, and the time. The fight ends when one side has nobody fighting.

Every number is in `AR` at the top of the file.

## Not in it yet

Moving up or back, flanking, grenades (the player's and the men's), the order wheel, the medic and the drags and carries, a hurt man who crawls or calls, kneeling or lying to shoot, your own wounds, the real rifle sounds, a German uniform and rifle, a lane, a ditch and a gate in the field; German squad tactics round a machine gun (to be researched first).
