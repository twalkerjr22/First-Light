# Second opinion: does the play make sense to a stranger?

How I looked: I read the interface source, then drove the game through a whole first day and evening with a script
(`tests/walk.mjs` on branch `play-feel`: title, new game, the mountain, the course, the range, the captain's report, the
player screen and its pages, the map, breakfast, Novak, the card table, the footlocker, lights out, sleep, day two, the
pause menu). 52 steps, each photographed on a desktop (1280x720) and 12 of them at phone size held sideways (844x390).
Pictures: `/home/claude/fl-play/tests/.out/a_<step>.jpg` and `a_ph_<step>.jpg`. Limits: stills only, no sound heard, a
script walked for me (so I did not feel the controls), and the test browser could not load the web fonts on this pass,
so lettering in the `a_` pictures is a stand-in.

## What has since been done on branch `play-feel` (so this file is not read as a list of open faults)

Done, and photographed again (`/home/claude/review/play-after/`, same steps as `play-before/`):
fix-now items 1 (money), 2 (title and pause screen), 3 (an opening card; the proper arrival is still the owner's call),
4 (one badge language: yours at the left, the men's at the right; hints in one quiet place), 5 (plain objectives with
places, in my files), 6 (keys taught when first needed; the full list on the pause screen; each part of the day, Spirit,
morale and trust explained once), 7 (keys and controller work every button), 8 (trade, give, footlocker, cards and the
captain's report rebuilt in paint and paper), and from 9 the report's last line, the evening hint, the trust ladder and
the sleep card's lettering.

Not done, because the files are not mine: the day's schedule wording (`15-camp-day.js`, table at the end), the rifle
at table and in bed (`15-mess-meal.js`, `13-rifle-canteen.js`), "Platoon to the firing line" (`15-camp-day.js`), the
title camera (`19-update-render.js`). Lt. Mercer's wide stance on the player screen is the figure's own standing pose
(`08`/`09`), not a fault of the screen.

## The short answer

The camp itself is the best thing in the game and the first day has a real shape (mountain, course, range, a report from
the captain). What lets it down is everything written on top of the picture: a title screen that looks like a web page,
no opening at all, five different visual styles for messages, soldier's words where plain ones are needed, and an evening
whose three best activities (Novak, cards, the men) nobody tells you exist. And one real bug: in a new game your pay
never reaches your pocket.

## Fix now (ranked)

1. **Bug: a new game has no money.** After "Pay day · $40.00 in hand" Novak's screen says "In your pocket: $0.00" and
   "You have not the money", and the card table shows "In your pocket: $NaN" (`a_trade_bought.jpg`, `a_cards_dealt.jpg`).
   A fresh save has no `cash` field, so the first pay adds $40 to nothing. Every new player hits it on day one and cannot
   buy or bet. *(Fixed on my branch, in `payTick`.)*
2. **The title screen is not the front of a game.** Centred white text on a dark wash, web-page buttons in a row, the
   camp gate sign showing through the title's own letters (`a_title.jpg`). Nothing of the game's materials. On the phone
   the paragraph fills the screen (`a_ph_title.jpg`). The pause menu is the same card with the same paragraph about who
   you are (`a_pause.jpg`).
3. **There is no opening.** Press New game and you are instantly standing behind thirty backs with a subtitle already
   half read (`a_start.jpg`). No place, no date, no "who am I", no beat to look at the camp. The first prompt the game
   offers is "Talk to T/5 Garrity", a man who has nothing to say about anything.
4. **Messages come in five styles and three of them sit in the middle of the picture.**
   - the amber capitals across the screen ("MARKER REACHED · STAMINA +5%", "PAY DAY", "CAMP RUNS ON THE CLOCK · REST ON
     YOUR BUNK TO SKIP TO THE NEXT CALL"): mid-screen, full width, 3.4 seconds, gone before a slow reader finishes
     (`a_roam_hint.jpg`); on the phone it runs straight through the men's badge (`a_ph_run_end.jpg`, `a_ph_mess_done.jpg`);
   - the experience box: a bordered panel in the centre (`a_run_end.jpg`); on the phone it lands between the thumbs;
   - the Spirit line: loose capitals at the lower left, on the phone under the Fire button (`a_ph_mess_done.jpg`);
   - the controls line: eleven keys in one row for twelve seconds; on the phone it crosses the middle of the screen
     behind the subtitle (`a_ph_start.jpg`);
   - the approved round badge for the men, which is the only one that looks designed.
   One language is needed: things about the men at the right (as approved), things about you at the left in the same
   round-badge form, and teaching hints in one quiet place that stays long enough to read.
5. **Soldier's words in the objectives.** "Fall in at the gate", "Fall in with your platoon at the course", "Report to
   the rifle range", "Touch the summit cairn", the timer's "PASS 3:44" (pass what?), "the firing line". None says where.
   A stranger does not know that the obstacle course is east or that the range is outside the west gate, 180 m away.
6. **Keys are taught once, in a 12-second line, and never again.** Shift, Space, C, right click and Q do get a spoken
   line at the right moment (good). M (map) and I (player screen) are never mentioned again, and nothing ever tells you
   that the player screen exists or that you have just earned something to look at there. A controller player is never
   told a single button.
7. **A controller (or keyboard) cannot press Buy, Give, Take or Stow**, and cannot change the stake at cards. Those
   screens only answer a mouse or a finger. On a handheld PC that is a dead end.
8. **Trade, give, footlocker, cards and the captain's report are the old dark-glass panels** (`a_trade.jpg`,
   `a_footlocker_open.jpg`, `a_cards_dealt.jpg`, `a_report.jpg`), next to a player screen that is properly built from
   paint and paper. They read as a different, older game. They also say "Tap a thing to look at it" to a mouse player.
9. **Small wrong notes in my area**
   - The captain's report ends "your platoon is waiting" and then drops you where you stood, rifle in hand, with an
     objective about calisthenics (`a_roam_start.jpg`). Nothing says "the day now runs on a clock" until a 3-second
     banner nine seconds later.
   - "The evening is your own. Walk the camp and talk to your men." is the whole instruction for the richest two hours
     of the day. The card tables and Novak's trade are never mentioned.
   - The trust words are all "Wary" on the company page with no hint that this is a ladder of four steps.
   - On the player screen Lt. Mercer is caught mid-stride, not standing for inspection (`a_sheet_you.jpg`).
   - The sleep card and the "Day 2" card use the old lettering.

## What is never explained (to someone who was never a soldier)

- **Reveille, mess call, chow, taps, close-order drill, calisthenics, roll call, "take your post", "fall in/out".** The
  day's schedule is written almost entirely in these (`15-camp-day.js`, not my file). Suggested plain versions are at
  the end of this file.
- **Why go to anything.** Roll call, meals and lights out have a marker and a consequence. Physical training, the range
  and drill have neither: the objective describes what the platoon is doing, not what you may do or what you get.
- **Spirit.** The first time the word appears is "A HOT MEAL · SPIRIT UP". What is it, where do I see it, why care?
- **Trust and morale.** The badges are lovely but the first one ("MORALE / You led the mountain run") arrives with no
  idea what morale is for.
- **Stamina going "into the red"** is explained well by Whitlock. Keep.
- **The canteen**: three dots, Q to drink, water points to refill. Only "take a drink with Q" is ever said, and only
  when you are already in the red.
- **Skill points.** "30 / 100 to the next skill point" appears before you know skills exist.
- **Resting on your bunk skips to the next call.** Said once in the 3-second banner.
- **Saving.** It saves by itself; the only place that says so is small grey type on the pause menu.

## Where a stranger is lost, bored or unsure

- **0:00 to 0:20** Lost: which way is "the gate"? (It is straight ahead, 16 m, behind the platoon; the diamond helps.)
- **The mountain (about 3.5 minutes)**: the one long stretch with nothing to do but hold forward. Whitlock and Rourke
  speak in the first 20 seconds, then silence to the top. *Owner's call below.*
- **After the run**: "Fall in with your platoon at the course". Where? Hale does say "east of the parade ground" seven
  seconds later, if the captain's line has not replaced it.
- **The course**: about 70 seconds of standing and watching before you may move. It is a good demonstration; the
  objective should say you can start as soon as the captain is past the second obstacle (that is the rule in the code).
- **The range**: clear. "Drop all 10 targets. 24 rounds." is the best-written objective in the game.
- **After the report**: unsure what the game now is. This is the moment to say it: the camp runs on a clock, here is
  what is on now, here is where you may go.
- **Evening**: bored unless you stumble on a card table. Novak looks like any other man until you are close enough to
  read "Trade with Pfc. Novak".
- **Night**: clear (marker to your bunk, "Sleep in your bunk").

## Feedback that is missing

- Buying from Novak makes one soft tap; the thing appears in a list on the right. No "bought" line, no money moving.
- A gift: the screen says "It is his now." and the badge fires behind the panel where it cannot be seen.
- Cards: money won or lost is in a sentence; the pocket line does not move visibly.
- The meal: sixteen seconds seated with no sign of how long it takes ("Eat. The men talk; you can listen.").
- Sprinting: the stamina bar appears only while in use (good), but its meaning ("empty = you fall") is spoken once.
- Carrying the rifle into the mess hall and to bed (`a_mess_done.jpg`, `a_day2.jpg`): nobody remarks on it and it sits
  in the middle of the meal. *(Not my files: `15-mess-meal.js`, `13-rifle-canteen.js`.)*

## Needs the owner's decision

1. **The mountain's quiet middle.** Three and a half minutes of holding forward. Options: the men talk on the climb
   (two or three short exchanges, each man in his own voice); or the first day's run goes only to the halfway marker;
   or leave it, as the honest length of a hard run. I would add the talk.
2. **Should the first morning explain Spirit, trust and morale at all, or let them be discovered?** I have made each
   first notice carry one extra line of plain explanation. If he prefers discovery, that line comes out.
3. **Duty hours with nothing for the player** (physical training, drill, the range on later days): give each a reason
   to turn up (a little experience or trust for being there, as roll call has), or say plainly that they are optional.
4. **Novak's hours.** He trades only off duty, 1800 to 2200, and nothing says so until you try at the wrong time.
   Either a line from Hale on day one ("Novak sells smokes and chocolate after supper, sir") or let it be found.
5. **The rifle after the range.** Should it be handed back by itself when you leave the range? Walking into breakfast
   with it up looks wrong.
6. **Title screen view.** The camera behind the title looks at the gate from the parade ground. A slow walk through
   the camp at first light would sell the game better, but it belongs to the render file (`19-update-render.js`).
7. **The opening.** I added a short typed card (place, date, who you are) that fades into the first view. A proper
   arrival (the truck into camp, the gate, meeting Hale) is the "wow" version; it is a piece of work of its own.

## The first ten minutes need, most of all

1. A front door: a title screen in the game's own paint and paper, with the camp behind it.
2. Ten seconds of arrival before the first order: where, when, who.
3. Every order in plain words with a place in it.
4. One message language, at the edges, readable at a phone's size.
5. After the captain's report, one clear card: "The camp runs on a clock. This is what is on now."

## Suggested plain wording for the day's calls (file `15-camp-day.js`, not mine)

| Call | Now | Plain |
|---|---|---|
| Reveille | Roll call. Take your post in front of the platoon on the parade ground. | Morning roll call. Stand in front of your platoon on the parade ground (the marker shows where). |
| Physical training | Calisthenics on the parade ground. The mountain is there if you want it. | Morning exercise on the parade ground. You are free to join in, or to run the mountain. |
| Breakfast / Dinner / Supper | Mess call. The company eats in the mess hall... | Breakfast is served in the mess hall, east of the parade ground. Eat with your men. |
| Rifle range | The platoon is shooting on the range. Your rifle is on the sandbags. | The platoon is shooting at the rifle range, outside the west gate. Your rifle is on the sandbags there. |
| Close-order drill | Sgt. Whitlock has the platoon on the parade ground. | Marching practice on the parade ground. Sgt. Whitlock runs it; you are free. |
| Off duty | The evening is your own. Walk the camp and talk to your men. | The evening is yours. Talk to your men, sit in on a card game, or see Pfc. Novak if you want to buy something. |
| Lights out | Taps. Your bunk is in the barracks south of the parade ground. | Time to sleep. Your bunk is in the barracks south of the parade ground (the marker shows where). |

Spoken lines may keep "chow", "fall in" and "taps": that is how the men talk. The objective under them should not.
