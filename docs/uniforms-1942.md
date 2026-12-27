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

## Known wrong, not yet changed

- White spades on helmets at Toccoa.
- Jump suits, jump boots and full web gear on trainees through the training day: coveralls and service shoes belong there.
