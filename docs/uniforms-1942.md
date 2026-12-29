# What the men wear at Camp Toccoa, 1942

Troy, 27 Dec 2026: "Should the men have on their PT kit? This is basically the beginning of camp. Please RESEARCH these details before or while implementing them."
The rule since then: look a thing up first, build it second.

## What the sources say

| Thing | What they say | Where from |
|---|---|---|
| The mountain run | No shirt, little blue shorts, white socks and boots | Guarnere's own account, *Brothers in Battle, Best of Friends*, the Toccoa chapter |
| The undershirt | A man on the same run wipes his face with his white paratrooper's undershirt | Malarkey, *Easy Company Soldier*, the Toccoa chapter |
| Whose idea the trunks were | Col. Sink's; swimming trunks as the warm-weather exercise uniform, from Toccoa on | Mark Bando, 101airborneww2.com/uniforms3.html |
| Work and training clothes | One-piece coveralls (Walter Gordon at the 34-foot tower) | joemuccia.substack.com, "Jump training at Camp Toccoa" |
| Jump boots, trousers tucked in, wings, the cap patch | Earned at jump school (December 1942 for the enlisted men) | Guarnere at normandy1944.info; Ambrose, chapter 1 |
| White spade on the helmet | Painted on just before D-Day, 1944 | National WWII Museum, Pfc. Sabo's helmet; Bando, insignia3.html |

Not found: what a company stood in for a talk like Rourke's first one. PT kit there is our reading, because he sends them up the mountain as he finishes.
Not settled: the shade of blue. Surviving pairs run from light to dark. Ours is a middle blue.

## What is built (27 Dec)

- `gptgym` (kit `gym` in `08-gpt-soldier.js`): white undershirt, blue trunks, white socks, ankle-high service shoes, nothing on the head.
- `kitStep` in `09-men.js` puts the men in it at roll call, at morning exercise and on the mountain, and back in their other clothes after. A man on guard with a rifle keeps his helmet.
- Trunks, knees, elbows and the back of the undershirt bend across the joint (`flexAt` in `08-soldier-figure.js`); every other piece still rides on one bone.
- Capt. Rourke is a qualified officer: his jump boots and cap patch stay.

## Shoulder patch and flag (looked up 28 Dec, for Troy's question about the eagle patch)

- The division patch was worn on the LEFT shoulder. Units that belonged to the 101st wore the eagle there through training and combat; attached units such as the 506th wore it while serving with the division. (Mark Bando, 101airborneww2.com/insignia.html)
- The 506th was activated at Camp Toccoa on 20 July 1942 and became part of the 101st on 10 June 1943. At Toccoa its men wore the GHQ Reserve shoulder patch; early in 1943 that gave way to the Airborne Command patch; the eagle came with the division. (Bando, same page; paratrooper.fr on the Airborne Command patch)
- The regiment's own "pair of dice" pocket patch dates from July 1942. Its metal crest was approved 20 April 1943.
- The flag was not a standing part of the uniform. It was an armband or cut-out patch (oilcloth, or gauze sewn to a band), pinned or sewn on for a particular operation: North Africa 1942, Normandy June 1944, Holland September 1944, Southern France, the Rhine. Usually the right sleeve; the 509th wore theirs on the left for Southern France. 48 stars. (ima-usa.com item notes for surviving armbands and jackets)
- Training wear at Toccoa: one-piece herringbone twill coveralls (first pattern, M1938). A 1942 photograph of Easy Company men at the outdoor exit trainer shows coveralls, not the jump suit; Bando lists the coveralls as stateside wear, sometimes worn on practice jumps. Jump coats were being issued at Toccoa by late 1942 (a 501st sergeant's, on Bando's uniform pages), so the suit existed there, as the better uniform and not the working one. Jump wings came at Fort Benning, after Toccoa.
- The Army licenses its marks, unit insignia among them, through its Trademark Licensing Program, and asks for written permission before they go on goods made for sale (army.mil/atlp; 32 CFR 507.10). Troy, 28 Dec: "Let's do our own."

What the game does: our own patch on the left shoulder of the jump coat (src/js/08-gpt-patch.js): a blue shield edged in gold, a white canopy, the sun half up on the horizon. No tab with a word over it yet. Troy, 28 Dec 18:28: "Looks good to me." To come: no patch on the Toccoa coveralls when those are made; the flag as below.

Who wore the flag when (looked up 28 Dec, second pass): for Normandy the small gauze flag, loosely sewn or pinned on the right sleeve, went to the 82nd only; the 101st wore a gas detection brassard on the shoulder instead ("flag = 82nd; gas detection brassard = 101st", paratrooper.be/articles/invasion-arm-flags). For Holland the flag armband was worn by everybody in the 101st (paratrooper.fr). So our men: a brassard and no flag for the Normandy jump, the flag armband for Holland.

The flag in Normandy, sources disagree (found 28 Dec, later the same evening): Ambrose's Band of Brothers has Easy Company's men given a flag to sew on the right sleeve of the jump jacket before D-Day. The insignia collectors' page above says the Normandy flag was the 82nd's. Not settled; settle it from photographs when the Normandy mission is built.

## Camp clothing: the plan (28 Dec)

Troy, 28 Dec 18:28: "let's be accurate in terms of soldiers wearing the right clothing at camp."

What the sources give so far:

- The 506th was at Toccoa from 20 July to 15 November 1942 (camptoccoaatcurrahee.org).
- Working and training clothes: one-piece herringbone twill coveralls, first pattern (the table above; the photograph of Easy Company men at the exit trainer).
- That cloth was a light sage green, not the jump suit's tan (atthefront.com on the first-pattern HBT uniform).
- The jump coat: a 501st sergeant issued one at Toccoa in late 1942 "wore it only at formations and special occasions" (Bando, uniforms3.html). So the suit is the best uniform in camp, not the working one.
- Jump boots, bloused trousers, wings and the cap patch: after qualifying. Winters and the other officers made their five jumps at Toccoa and could then "blouse our boots" (his memoir); the enlisted men qualified at Benning in December.
- The Army's ordinary footwear was the ankle-high russet service shoe, worn with canvas leggings (Wikipedia, M1943 uniform and Jump boot).
- Helmets: plain. The spades came in 1944.

Looked at in photographs (28 Dec, evening; the pictures in Joe Muccia's "Jump training at Camp Toccoa"; a manner only, nothing of them is kept or copied):

- The suspended-harness trainer: the trainees are in pale one-piece suits, bare-headed, their steel helmets put down on the platform; dark boots, with the trouser legs hanging loose over them. No leggings. The instructor is in trunks and boots.
- Walter Gordon at the tower: the same suit, open at the collar, and a plain helmet on his head.
- Winters at a mock-up's door: a padded training helmet of the football kind, a harness and reserve, trousers loose over his boots, a round patch on his left shoulder (the GHQ Reserve patch fits).
- So: boots, not shoes and leggings, with the legs worn loose; a plain helmet at the tower and the mock-ups, nothing on the head otherwise.

Built (28 Dec, awaiting Troy's look): the working suit as a fifth outfit, `work` in `src/js/08-gpt-soldier.js`. Sage green (`SAGE` in `08-soldier-figure.js`), the coat's upper body and sleeves, its own cloth belt on a plain slide buckle, a flat pocket with a buttoned flap on each breast, a round seat of its own cloth, legs that hang loose to the ankle over the boots, no shoulder patch. Bare-headed (`gptwork`) or under a helmet with no spade (`gptworkhel`). `kitWear(m, 'suit' | 'work' | 'workhel' | 'gym')` in `09-men.js` puts an outfit on a man; the look test's Clothes button steps every man through the four. Not built yet: the day's timetable of clothes, the other platoons, the guard and cooks, the slanted side pockets, the padded training helmet.

After Troy's first look (28 Dec, 19:54 to 19:58): the men looked "way too thick", and the fork of both suits was "poking out". The heavy builds were reined in (docs/builds.md). The working suit got legs of its own: straight, a little slimmer than the jump trousers, with none of their gathers. The trousers of every suit got one fork piece, level with the front of the thighs where the legs part and drawing back out of sight below (`FORK` in `08-gpt-soldier.js`): before, the hips ended in a flat lid there and its edge showed as a lump.

Second look (28 Dec, 20:06 to 20:10): "Why is the private part area pointy? In both uniforms? RESEARCH how did the pants look? MAKE IT LOOK LIKE THAT"; "the arms are still way too big"; "LETS LET CHATGPT DO THE NEW UNFORMS".

- Looked at: a maker's faithful copy of the 1938 working suit on a figure (wwiiimpressions.com; a manner only). The front is flat from the belt down and the legs simply part, with no wedge and no point; sleeves and legs are straight and fairly close; the maker calls the crotch low hanging. Its pockets: two on the breast, two hidden side-entry pockets at the hips, two patch pockets behind, one tool pocket on the side.
- An original of the early type (paratrooper.fr, a dealer's listing): made to the specifications of December 1938 and April 1942; two breast patch pockets, only one of them with a flap; two slanted side pockets; a gusset pocket behind the right thigh; two large patch pockets behind; a buttoned tab at each ankle.
- Trousers of every suit: the top of each thigh is flat across the front and square down the inside, turned over for the right leg (`flatP`, `thighTop`), so the legs close on each other and leave a seam; the fork behind them is set back out of sight (`FORK`). No lump, no point.
- The working suit's own upper body and sleeves: about a tenth narrower and shallower than the coat, a plain straight sleeve.
- Decided by Troy: new uniforms are drafted by ChatGPT, as the soldier was. The hand-built working suit stands in until its draft comes back. Prompt and the file to attach: `docs/chatgpt/prompt-05-working-suit.txt`.

Still to look up before the timetable (not found in writing):

- What was on their feet with the coveralls: service shoes alone, with leggings, or boots.
- What was on their heads at training: helmet, liner, a cloth hat or nothing.
- The coverall's own details: pockets, belt, collar, how it closes.
- What a company stood in off duty and at meals in a Georgia summer (the jump suit, or khaki shirt and trousers).

To build:

1. The coveralls as a fifth outfit on the soldier, in the right green, with no shoulder patch.
2. Shoes (the PT kit's service shoe is already made) and whatever the photographs show with them.
3. A plain helmet for camp; the spade stays for the later war.
4. The day's timetable of clothes (`kitStep`): PT kit at reveille, exercise and the mountain (built); coveralls for the working day; the jump suit, no helmet or web gear, for formations and inspection; web gear and rifle only where they are used.
5. The same for the other platoons, the guard and the cooks.
6. A look-test button that steps one man through each outfit.
7. Left alone: the Wounded scenes, which are the later war.

What Winters did (looked up 28 Dec, Troy: "Research it what did winters do?"): he reported to Toccoa in August 1942 a new second lieutenant, not yet a qualified jumper, and trained beside his men. Later at Toccoa, Col. Sink had the officers qualify there: five jumps in one day from a plane off the small local airfield, on to a cornfield; Winters won the officers' contest (the mountain, push-ups, chin-ups, the obstacle course) and so was first man out of the first plane. From that evening they could "blouse our boots". After three or four groups the plane had an accident landing, Sink stopped it, and everyone else qualified at Benning (his memoir, the Toccoa chapter; one web source puts the officers' wings in November). Note for footwear: "blouse our boots" reads as if the boots were already on their feet and only the trousers changed; check against photographs.

Decided for Lt. Mercer (Troy, 28 Dec 19:37: "Yes"): he does as Winters did. He arrives unqualified and wears what his men wear, with his gold bar. Late in the Toccoa chapter the officers make their jumps, and from then he has bloused boots, wings and the cap patch before his men do. Capt. Rourke is already qualified.

Open for Troy: off-duty clothes if the photographs show khakis (that would be one more outfit).

Also noticed, not clothing: the real camp had no rifle range; the regiment marched thirty miles to Clemson's (Wikipedia, Camp Toccoa). Ours is outside the west gate.

## The day's timetable of clothes (built 29 Dec)

Looked up first (Troy's rule), for the two things the plan above had left open:

- Off duty and at meals. Nothing found that is about Toccoa itself. The Army in general, 1942: a wartime Army guide to the uniform says the service uniform, its "A", is the one worn after retreat, on Sundays and holidays, on pass and furlough and at formal ceremonies (lonesentry.com, blog post 11777). A recruit at Camp Croft, South Carolina, in March 1942 wrote on his photograph that the fatigue clothes are worn "every day on duty" (schistory.net, Camp Croft uniforms). An Army photograph's caption of the time calls fatigues the soldier's lounging, play, training and business suit (National Library of Medicine, image 101584939X29). AR 600-40 (1941) has the commanding officer prescribe the cotton uniform when the weather calls for it. Winters wore his best dress uniform to church on Sundays (his memoir).
- So: working suit through the working day, meals included; the service uniform (khaki shirt and trousers in a Georgia summer) after retreat and on Sundays. The service uniform is not built, so the evening is spent in the working suit for now. That is the one known gap.
- Heads at training: the photographs already looked at (above) are all there is. A plain steel helmet where there is a rifle or a tower, nothing otherwise.

What the game does now (`kitWant` and `kitStep` in `src/js/09-men.js`):

| When | What the men have on |
| --- | --- |
| Reveille, PT, the mountain run | PT kit |
| Breakfast, dinner, supper | Working suit, bare-headed |
| Rifle range | Working suit and a plain steel helmet, the whole platoon |
| Close-order drill | Working suit, bare-headed |
| Drill on an inspection day (days two and four) | Jump suit, bare-headed: the best uniform in camp |
| Off duty, lights out | Working suit (until the service uniform is built) |
| Any man with a rifle in his hands (the guard) | Working suit and a plain steel helmet |

- A man changes when the call changes while you are not looking at him, never in front of you.
- Every enlisted man in camp follows the same clock, other platoons and the cadre's sergeants and corporal included. The officers follow their own (next section).
- Look test: the Clothes button now starts at "by the clock" and then steps through jump suit, working suit, working suit and helmet, PT kit. The Wounded scenes are a fight, so they stay in the jump suit and field kit.
- Checked 29 Dec: the count of outfits at every call through a day and a night; the game's start (63 men in PT kit); a man seated at the mess in the working suit, from behind and both sides (the seat holds, nothing tears; from straight behind the belt sits close to the bench).

## Officers: rank and the clock (built 29 Dec)

Looked up first:

- Where an officer's rank went in 1942: on a shirt, until September 1942, the "U.S." pin was on the right collar point, the branch pin on the left and the rank on the shoulder loops; after September 1942 the rank went on the right collar point (worldwar2inreview, "Viewing Photographs", 24 Nov 2024; the same in Wikipedia, United States Army uniforms in World War II). The garrison cap carried the officer's rank on its left front (Wikipedia, same article).
- On working clothes: rank was rarely shown on fatigues at all, though sergeants' stripes were sometimes inked on the sleeves (elmc.co, "HBTs"). The coverall has no shoulder loops.
- Not found: a photograph of an officer's coveralls at Toccoa close enough to see a collar.

So, for the game: an officer in the working suit has his rank pinned to the right collar point and nothing on the left. That is the Army's rule from September 1942, two months into the regiment's time at Toccoa, and the only place a coverall can carry it. The sergeants' working suits carry no stripes.

What is built:

- **Rank on the working suit's right collar point:** one gold bar (Lt. Mercer), two silver bars (Capt. Rourke). Drawn a little bold.
- **The garrison cap** stays on an officer's head with the working suit; the men are bare-headed. The cap's rank is now each officer's own: it had been a captain's two silver bars on both officers, so Lt. Mercer was wearing a captain's cap. His is one gold bar.
- **The parachute patch on the cap** is a qualified jumper's. Capt. Rourke has it. Lt. Mercer does not, until he has made his five jumps (the officers' jump day).
- **Capt. Rourke's clock:** the jump coat at roll call, at an inspection and in the evening; the working suit while the company is out at its training and at meals (exercise, range, drill). He does not turn out in PT kit. This is a reading of "he wears it when he is out with the company", not a source.
- **Lt. Mercer's clock:** what his platoon wears, PT kit included; the jump coat for an inspection. He is seen on the player screen, which now shows him as he is dressed at that hour.
- In the code: marks `rank` and `wings` on the pieces in `08-gpt-soldier.js` (made by `tools/gpt-fit-05.py`, step M10); four officer outfits baked in `08-soldier-figure.js` (`gptcap`, `gptcaplt`, `gptworkcapt`, `gptworklt`); `capWant` and `kitWear` in `09-men.js`.
- Checked 29 Dec: every outfit that existed before is identical point for point (`node tests/fingerprint.mjs`, which now lists each outfit by name); close pictures of both collars and both caps; what the men, Rourke, Mercer and Hale wear at each call through a day and a night.

Known and left:

- Lt. Mercer still wears jump boots with his trousers bloused in the jump coat, which a man who has not yet qualified would not. Changing that is part of the officers' jump day.
- No rank on the jump coat itself (it belongs on the coat's shoulder straps). The cap carries it there.
- No branch pin (crossed rifles) anywhere.

## The working suit as built now (28 Dec, late)

The working suit in the game is ChatGPT's drawing from `docs/chatgpt/prompt-05-working-suit.txt`, fitted by hand (docs/chatgpt/README.md, the last section). It replaces the stand-in Claude built that evening. What it has: the buttoned front, a patch pocket on each breast with a flap on the wearer's right only, the cloth belt with a slide, slanted side openings, two rear pockets, the gusset pocket behind the right thigh, straight legs over the boots with a buttoned tab at the ankle, and our patch on the left sleeve. The PT kit (undershirt, trunks, service shoes) is ChatGPT's second drawing of it from the same return; what is worn is the same, only drawn smoother.

Still to do on it: rank on the collar for Mercer and Rourke; the padded training helmet; the day's timetable of clothes.

## What the officers wore in camp (looked up 28 Dec, for Troy's question about Rourke and Mercer)

What was found:
- A photograph of Lt. Winters at Toccoa, standing in the door of a fuselage mock-up (Joe Muccia's article on jump training at the camp): the same loose working clothes as the men, legs loose over the boots, a padded training helmet, a round patch on the left shoulder. So a platoon leader trained in what his men trained in.
- The runs up the mountain: Guarnere says Captain Sobel led them and set the pace; the men ran in the blue shorts and boots. The company commander was out with the company, not at a desk.
- Mark Bando's 101st uniform pages: a captain of the 501st photographed in the one-piece coveralls, and coveralls described as part of the paratroopers' wardrobe, mostly in the States.
- Army practice in 1942: an officer in work or field clothes wore his rank pinned to the collar, since those clothes have no shoulder loops.

What was NOT found: any photograph or account of a company commander at Toccoa on an ordinary day, or of what the officers wore at formations and inspections there. The usual Army answer is the service uniform (cotton khaki shirt and trousers in the summer months, wool from the autumn, garrison cap with the rank on it), but that is general practice, not a Toccoa source.

For the game:
- Lt. Mercer wears the working suit whenever the platoon does, with his gold bar on the collar.
- Capt. Rourke wears it when he is out with the company; his two bars on the collar.
- The sergeants and corporal of the cadre wear it like the men.
- The working suit needs our shoulder patch on its own left sleeve (it is on the coat's sleeve only today).
- A service uniform for inspections, the office and evenings is not built. It is its own piece of work.

## Known wrong, not yet changed

- White spades on helmets at Toccoa.
- After retreat the men should be in the service uniform (khaki shirt and trousers, garrison cap); they are in the working suit until it is built.
- No rank on the officers' jump coats (shoulder straps); Lt. Mercer in jump boots before he has qualified.
