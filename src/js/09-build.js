// ---------- a build for each man ----------
// Troy, 27 Dec 2026: "We need to add various for the soldiers bodies. Some should be taller. Some have more narrow shoulders. Some skinnier. Some a bit thicker / muscular."
// What the Army took (docs/builds.md): its letter of 9 January 1942 asked for parachute volunteers from 66 to 72 inches and from 150 to 185 pounds. So the company is a narrower mix
// than the Army at large: nobody tiny, nobody fat, no giants. A few got in over the line all the same (a company commander in the regiment stood six foot three), so one of ours may.
// inches: his height without shoes.  Then waist, chest, limbs, shoulders, each from -1 (slight) to 1 (heavy). Drafts for Troy, written from who the men are on the men's page.
const BUILDS = {
  'Capt. Rourke':    [72.5, -0.25, 0.35, 0.05, 0.55],   // tall, straight, nothing spare on him
  'Sgt. Hale':       [69.5, 0.85, 0.75, 0.65, 0.6],     // old Army: thick through and through
  'S/Sgt. Tolliver': [72, -0.55, -0.35, -0.45, -0.15],  // long and lean
  'Cpl. Baines':     [67, 0.6, 0.35, 0.45, 0.25],       // short and square
  'Sgt. Whitlock':   [71, 0.25, 0.65, 0.5, 0.75],       // the anchor: big and solid
  'Cpl. Dunne':      [70.5, -0.4, -0.35, -0.35, -0.5],  // trim, narrow
  'Pfc. Marchetti':  [68, 0.1, 0.75, 0.75, 0.5],        // not tall, all muscle
  'Pvt. Hollis':     [71, -0.6, -0.25, -0.15, 0.1],     // rangy, a country boy
  'Pvt. Brennan':    [67, -0.45, -0.45, -0.35, -0.4],   // small and quick
  'Pvt. Oyler':      [70, 0.8, 0.05, 0.1, -0.2],        // soft in the middle still
  'Pvt. Lindqvist':  [74, -0.15, 0.85, 0.65, 1],        // the athlete, and the tallest man in the platoon
  'Pvt. Castellano': [67.5, -0.6, -0.75, -0.75, -0.85], // slight, narrow in the shoulders
  'Pvt. Rudd':       [69, 0.35, 0.9, 1, 0.75],          // a bull
  'Pfc. Novak':      [66, -0.3, -0.05, -0.05, -0.05],   // the shortest: neat and compact
  'Pvt. Avery':      [69, -0.9, -0.8, -0.9, -0.7],      // the kid, not filled out yet
  'T/5 Pruitt':      [69.5, 0.1, 0, -0.15, -0.1],       // ordinary
};
// everyone else is dealt one from his number, always the same: a height, and one of six kinds of man with a little of his own on top
const BUILD_KINDS = [[-0.6, -0.5, -0.55, -0.45], [-0.25, -0.1, -0.1, 0], [0.05, 0.15, 0.1, 0.1], [0.55, 0.4, 0.4, 0.2], [-0.05, 0.7, 0.6, 0.7], [0.6, 0.05, 0.05, -0.25]];
function dealtBuild(i) { const K = BUILD_KINDS[Math.floor(hash(i, 101) * BUILD_KINDS.length) % BUILD_KINDS.length], r = k => (hash(i, k) - 0.5) * 0.4; return [66 + 6 * (hash(i, 103) * 0.6 + hash(i, 107) * 0.4), K[0] + r(109), K[1] + r(113), K[2] + r(127), K[3] + r(131)]; }
const BUILD_FULL = [0.3, 0.15, 0.1, 0.25];   // how much of a man's extra girth is shown (waist, chest, limbs, shoulders). 28 Dec; Troy, of the first men seen in the plain working suit: "Why do some of the soldiers look way to thick?" The heavy end of each slider had been drawn for a weightlifter: arms a quarter thicker on a sleeve that is already loose. The Army's limit was 185 pounds (docs/builds.md), so the big men are solid, not huge. The lean end is untouched.
const buildOf = m => BUILDS[m.name] || dealtBuild(m.i), BUILD_TALL = 1.747, BUILD_SOLE = 0.028;   // (the body's height at its own size in shoes, and the shoes; metres)
function setBuild(m) {   // his size, the four sliders, and his shoulder joints out or in by as much as his shoulders are
  if (!m.gpt || !trooperBuild) return; const b = buildOf(m), inf = m.mesh.morphTargetInfluences; m.o.scale.setScalar((b[0] * 0.0254 + BUILD_SOLE) / BUILD_TALL); if (inf) for (let k = 0; k < 4; k++) inf[k] = clamp(b[k + 1], -1.1, 1.1) * (b[k + 1] > 0 ? BUILD_FULL[k] : 1);
  for (const S of ['Left', 'Right']) { const a = m.B[S + 'Arm']; if (!a) continue; const p = m.arm0 || (m.arm0 = {}), q = p[S] || (p[S] = a.position.clone()), len = q.length() * 0.01; a.position.copy(q).multiplyScalar(1 + trooperBuild.out * trooperBuild.kT * b[4] * (b[4] > 0 ? BUILD_FULL[3] : 1) / len); } }
