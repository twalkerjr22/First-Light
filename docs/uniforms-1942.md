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

## Known wrong, not yet changed

- White spades on helmets at Toccoa.
- Jump suits, jump boots and full web gear on trainees through the training day: coveralls and service shoes belong there.
