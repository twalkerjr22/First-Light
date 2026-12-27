// ---------- planned scenes ----------
// A scene is the game taking the camera for a while: a flight along a list of points with a time for each leg, a place to look, words put up and taken down on a
// timetable, black bars top and bottom, and a way to skip it. It is played in the world as it stands, by the same camera, so it costs nothing to carry and matches
// whatever the camp looks like at that hour. What is said can have a recorded voice (`voice`: see 11-voice.js); the words are always on screen as well. Keep scenes short, and for moments the player cannot be in control of.
const SC = { on: false, t: 0, dur: 0, curve: null, legs: [], shots: null, cards: [], card: -1, lines: [], line: -1, cues: [], cue: 0, rkYaw: null, look: null, lookFrom: 1, ending: 0, done: null, a: new THREE.Vector3(), b: new THREE.Vector3() };
// A scene is shot one of two ways. A flight: one unbroken move along `path`. Or `shots`: a list of camera set-ups with cuts between them, each a place (or a slow move from
// one place to another) and something to look at, which can be a man, so the camera follows him. `cues` tell the men what to do and when; `lines` are what is said.
function sceneStart(def) {
  if (SC.on || mode !== 'play') return; if (player.seat) mealRise(); orderAside();
  Object.assign(SC, { on: true, t: 0, card: -1, line: -1, cue: 0, rkYaw: null, ending: 0, curve: null, legs: [], shots: def.shots || null, cards: def.cards || [], lines: def.lines || [], cues: (def.cues || []).slice().sort((a, b) => a[0] - b[0]), look: def.look ? new THREE.Vector3(...def.look) : null, lookFrom: def.lookFrom ?? 1, done: def.done || null, fov: def.fov || 54, camFn: def.cam || null, tickFn: def.tick || null, early: def.early || 0, voice: def.voice || null, watch: def.watch || null, rkMode: null, faded: false, cut: !!def.cut, black: def.black || 0 });
  SC.t = -SC.black;   // a scene can begin on a black screen with words on it: time runs up to nought before the camera's move begins
  if (def.path) { SC.curve = new THREE.CatmullRomCurve3(def.path.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'); let t = 0; for (let i = 1; i < def.path.length; i++) { SC.legs.push([t, def.path[i][3] || 2]); t += def.path[i][3] || 2; } SC.dur = t; }   // each point carries the seconds taken to reach it from the one before
  else SC.dur = def.dur;
  if (SC.voice) voiceLoad(SC.voice.track); SC.ring = beacon.visible; beacon.visible = false;   // (the ring on the ground that says where to stand is for the player, not for a scene)
  mode = 'scene'; game.wantAds = false; $('hud').classList.add('hidden'); $('back').classList.add('hidden'); hideTouch(); tipOff(); $('sub').style.opacity = 0; $('toast').style.opacity = 0; document.body.classList.add('in-scene');
  $('scene').classList.remove('hidden', 'out'); $('scH').textContent = ''; $('scP').textContent = ''; $('scText').classList.remove('on'); $('scLine').classList.remove('on'); $('scFade').style.transition = 'none'; $('scFade').style.opacity = def.cut ? 0 : 1; void $('scFade').offsetWidth; if (!SC.black && !def.cut) { $('scFade').style.transition = 'opacity 1.6s'; $('scFade').style.opacity = 0; }
  keyText($('scKeys'), how('[Enter] skips', '[A] skips', '')); if (def.start) def.start();
}
function sceneAt(t) {   // where the camera is and what it looks at, t seconds in
  t = Math.max(0, t); if (SC.camFn) { SC.camFn(t, SC.a, SC.b); return; }   // a scene can work out its own camera (the first waking, seen through Mercer's eyes)
  if (SC.shots) { let i = SC.shots.length - 1; while (i > 0 && SC.shots[i].t > t) i--; const s = SC.shots[i], end = i + 1 < SC.shots.length ? SC.shots[i + 1].t : SC.dur, k = smooth(0, 1, clamp((t - s.t) / Math.max(0.01, end - s.t), 0, 1)) * 0.5 + clamp((t - s.t) / Math.max(0.01, end - s.t), 0, 1) * 0.5, to = s.to || s.from;
    const ox = s.rel ? s.rel() : 0;   /* a shot can go along with a man as he walks: its camera place is then measured from him */
    SC.a.set(lerp(s.from[0], to[0], k) + ox, lerp(s.from[1], to[1], k), lerp(s.from[2], to[2], k)); if (s.who) { const m = s.who(); SC.b.set(m.x, Math.max(heightAt(m.x, m.z), floorAt(m.x, m.z)) + (s.up || 1.5), m.z); } else SC.b.set(s.look[0], s.look[1], s.look[2]); SC.fov = s.fov || 50; SC.lit = s.lit || null; return; }
  let i = SC.legs.length - 1; while (i > 0 && SC.legs[i][0] > t) i--; const [t0, d] = SC.legs[i], u = (i + clamp((t - t0) / d, 0, 1)) / SC.legs.length;
  SC.curve.getPoint(u, SC.a); SC.curve.getPoint(Math.min(1, u + 0.028), SC.b); if (u > 0.972) SC.b.copy(SC.a).add(SC.curve.getTangent(1));   // as a rule it looks where it is going
  if (SC.look) { const k = smooth(SC.lookFrom, 1, u); SC.b.lerp(SC.look, k); }   // toward the end it turns to what the scene is about
}
function sceneCam() { SC.lit = null; sceneAt(SC.t); if (SC.lit) { sunLight.intensity *= SC.lit[0]; hemiLight.intensity *= SC.lit[1]; }   /* a shot can have its own light, as on a film: [the sun, the light from the sky and the ground], against what the hour gives (the sky sets both afresh every frame) */ camera.position.copy(SC.a); camera.lookAt(SC.b); if (Math.abs(camera.fov - SC.fov) > 0.02) { camera.fov = SC.shots || SC.camFn ? SC.fov : lerp(camera.fov, SC.fov, 0.1); camera.updateProjectionMatrix(); } const p = player; p.x = SC.a.x; p.z = SC.a.z; p.vx = p.vz = 0; }   /* the lieutenant is carried along under the camera, so everything that is drawn or woken by where he is keeps up with it */
function sceneTick(dt) {
  if (!SC.on) return;
  if (SC.ending) { if ((SC.ending -= dt) <= 0) sceneEnd(); return; }
  SC.t += dt; if (SC.voice) voiceScene(SC.voice); if (SC.black && SC.t >= 0) { SC.black = 0; $('scFade').style.transition = 'opacity 2.4s'; $('scFade').style.opacity = 0; }   // the black lifts on the picture
  if (SC.tickFn) SC.tickFn(SC.t, dt);
  if (SC.early && !SC.faded && SC.t >= SC.dur - SC.early) { SC.faded = true; $('scText').classList.remove('on'); $('scFade').style.transition = 'opacity ' + SC.early + 's ease-in'; $('scFade').style.opacity = 1; }   // going to black while the camera is still moving
  let c = -1; SC.cards.forEach((k, i) => { if (SC.t >= k[0] && SC.t < k[1]) c = i; });
  if (c !== SC.card) { SC.card = c; if (c >= 0) { $('scH').textContent = SC.cards[c][2]; $('scP').textContent = SC.cards[c][3] || ''; $('scText').className = (SC.cards[c][4] || '') + ' on'; } else $('scText').classList.remove('on'); }
  while (SC.cue < SC.cues.length && SC.cues[SC.cue][0] <= SC.t) SC.cues[SC.cue++][1]();   // the men's cues
  let l = -1; SC.lines.forEach((k, i) => { if (SC.t >= k[0] && SC.t < k[1]) l = i; });
  if (l !== SC.line) { SC.line = l; if (l >= 0) { const e = $('scLine'), b = document.createElement('b'); e.textContent = ''; b.textContent = SC.lines[l][2] + ': '; e.append(b, SC.lines[l][3]); e.classList.add('on'); if (!VO.now) sfx.voice(SC.lines[l][2]); } else $('scLine').classList.remove('on'); }
  if (SC.t >= SC.dur) { if (SC.cut) sceneEnd(); else if (SC.faded) SC.ending = 0.25; else sceneSkip(); }   // (a scene that ends on a cut hands straight back to the player, with no black between)
}
function sceneSkip() { if (!SC.on || SC.ending) return; SC.ending = 1.0; voiceStop(0.7); $('scText').classList.remove('on'); $('scLine').classList.remove('on'); $('scFade').style.transition = 'opacity .9s'; $('scFade').style.opacity = 1; sfx.uiPick && sfx.uiPick(); }   // to black, from wherever it has got to
function sceneEnd() {
  voiceStop(0.2); if (SC.ring) beacon.visible = true; SC.ring = false; SC.on = false; SC.rkYaw = null; mode = 'play'; document.body.classList.remove('in-scene'); $('hud').classList.remove('hidden'); $('back').classList.remove('hidden'); if (TOUCH) showTouch(); const cut = SC.cut; if (SC.done) SC.done(); if (SC.on) return;   /* its ending began the next scene: leave the screen as that one set it */
  if (cut) $('scFade').style.transition = 'none';
  $('scene').classList.add('out'); $('scFade').style.transition = 'opacity 1.5s'; $('scFade').style.opacity = 0; setTimeout(() => { if (!SC.on) $('scene').classList.add('hidden'); }, 1600);
}
$('scSkip').onclick = () => sceneSkip(); $('scSkip').addEventListener('touchstart', e => { e.preventDefault(); sceneSkip(); }, { passive: false });
// ---------- the opening of a new game ----------
// Troy, 23 and 24 Dec: a black screen; the date and the place fade in and out; the black lifts on the camera coming over the mountain, in through the main gate under the
// arch, along the street, down the company street and into the barracks, quickening, over Mercer asleep and into his face as the picture goes black. Then through his own
// eyes (sceneWake): they open on the underside of the bunk above, he blinks, sits up and puts his feet on the floor as reveille sounds and the men get up; the first orders
// slip comes up, and "Understood" gives the player control. The look test's Scene 1 button plays the same thing.
const OPEN = { fired: true, lidK: 1 };
function mercerAsleep(on) {   // the lieutenant in his own bunk, for the camera to find (he is the one man of the hut who is never seen from outside otherwise)
  if (!home.post) return; if (!home.me && on) { if (!SKINS.mercer) makeSkin('mercer'); const m = home.me = piece(() => sleeper(home.post, 0, 'mercer')); sleepHeadMeshes(m); m.castShadow = false; scene.add(m); } if (home.me) home.me.visible = !!on; }
function sceneOpening() {
  const air = (x, z, up, s) => [x, Math.max(heightAt(x, z), 0) + up, z, s], b = home.post, fy = b.fy, e = b.e, hx = b.x, hy = b.y + 0.205, hz = b.z - e * 0.71, gz = GATE.z;
  sceneStart({ black: 5.4, early: 0.9,
    path: [air(PEAK.x - 40, PEAK.z - 120, 70), air(PEAK.x - 8, PEAK.z - 12, 34, 4.2), air(60, -170, 46, 3.2), air(150, -70, 42, 3.0), [192, 42, -22, 1.9], [204, 30, gz, 1.7],   // over the mountain and down toward the main gate, above the tops of the woods (they stand to about 32 m there), turning on to the line of the road just outside it (it went out half as far again until Troy found it too long, 24 Dec: "it goes really wide around the camp")
      [184, 13, gz, 1.6], [170, 6.4, gz, 1.3], [150, 5.0, gz, 1.5],   // down between the trees on to the road (it is clear for 7 m either side), over the truck standing at the gate, and in under the arch (the gate is at x = 156; the arch is 7 m high in the middle)
      [100, 4.9, gz + 0.4, 3.0], [40, 4.2, gz + 1, 3.3], [9, 3.0, gz + 2.5, 2.0], [2.4, 2.4, 27.5, 1.3],   // along the camp road to the head of the company street
      [1.8, fy + 1.76, 32.9, 1.4], [3.5, fy + 1.72, 34, 1.2], [8.8, fy + 1.66, 34, 1.5], [hx - 1.0, fy + 1.5, 34.3, 1.0],   // in at the hut door and along the aisle past the sleeping platoon, quicker now
      [hx + 1.0, fy + 1.22, b.z + e * 1.44, 0.7], [hx + 0.75, fy + 1.05, b.z + e * 0.14, 0.6], [hx + 0.22, hy + 0.115, hz + e * 0.15, 0.6]],   // into the bay beside his bunk, over him, and down to his face
    look: [hx, hy + 0.02, hz], lookFrom: 0.86,
    cards: [[-4.7, -1.5, '17 August 1942', 'Camp Toccoa, Georgia', 'date'], [2.2, 7.2, 'First Light', '', 'title'], [19.2, 23.8, 'Dog Company', '506th Parachute Infantry Regiment'], [28.6, 32.2, '2nd Lt. Daniel Mercer', '']],
    start: () => { if (LT.row) { LT.row.forEach(m => { m.ctrl = m.ctrl0; if (m.gun) m.gun.visible = true; }); LT.row = null; } /* (the look test's row of five goes back to bed) */ DAY.t = 323; daySnap(); for (const d of doors) if (d.propped) setDoor(d, true); mercerAsleep(true); OPEN.fired = false; tone(98, 7, 0.05, 'sine'); tone(147, 7, 0.035, 'sine', 0.6); tone(196, 6, 0.025, 'sine', 4); },
    done: () => sceneWake(),
  });
}
// Reveille on the first morning. The camp's own reveille (the bugle, every man out of his blankets and off to the parade ground) with the first orders slip of the game
// in place of the usual one: it is Sgt. Whitlock's, because the first man a new lieutenant hears from is his platoon sergeant.
function firstReveille() {
  if (OPEN.fired) return; OPEN.fired = true; DAY.t = 330.05; DAY.idx = callIndex(DAY.t); DAY.block = CALLS[DAY.idx].id; dayState(); dayCall(false); bugle('reveille'); placeBeacon(POST);
  order('Sgt. Whitlock', 'Reveille', 'Mornin\u2019, sir. Sergeant Whitlock, your platoon sergeant. That\u2019s reveille. Roll call\u2019s on the parade ground.', 'Go out to the parade ground, north of the barracks. Take your post in front of your platoon.',
    { key: 'call', quiet: true, then: () => { player.rise = 1.6; after(1.6, () => { if (mode === 'play') tip(how('[W][A][S][D] move \u00B7 the mouse looks \u00B7 [E] use a thing or talk to a man', 'Left stick moves \u00B7 right stick looks \u00B7 [X] use a thing or talk to a man', 'Left thumb moves \u00B7 right thumb looks \u00B7 the amber button uses a thing or talks to a man'), 12); }); } });   /* as the slip is put away he gets to his feet, and the first hint says how to walk */
}
const lidsSet = (k, blur) => { const L = $('lids'); if (Math.abs(k - OPEN.lidK) > 0.002) { OPEN.lidK = k; L.children[0].style.transform = `translateY(${(-k * 100).toFixed(1)}%)`; L.children[1].style.transform = `translateY(${(k * 100).toFixed(1)}%)`; } const f = blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : ''; if ($('c').style.filter !== f) $('c').style.filter = f; };
function sceneWake() {   // through Mercer's eyes: waking in his bunk
  const b = home.post, e = b.e, fy = b.fy, H = [b.x, b.y + 0.27, b.z - e * 0.67], S = [b.x + 0.82, fy + 1.22, b.z - e * 0.02];   // H: his head on the pillow. S: sitting on the edge of the bunk, leaning out from under the one above
  const lie = [0.02, 0.88, e * 0.47], floor = [0.93, -0.36, e * 0.1], out = [0.85, -0.05, e * 0.53], v = new THREE.Vector3(), w = new THREE.Vector3();   // looking up at the bunk above; down at the floor beside his own; level, across the hut
  const seg = (t, a, c, from, to) => from + (to - from) * smooth(a, c, t);
  const lid = t => t < 2.1 ? seg(t, 0.9, 2.1, 0, 0.38) : t < 2.55 ? seg(t, 2.1, 2.3, 0.38, 0) : t < 3.3 ? seg(t, 2.55, 3.3, 0, 0.72) : t < 3.6 ? seg(t, 3.3, 3.46, 0.72, 0) : t < 6.42 ? seg(t, 3.6, 4.5, 0, 1) : t < 6.56 ? seg(t, 6.42, 6.54, 1, 0) : seg(t, 6.58, 6.78, 0, 1);   // two slow tries, then open; one blink as he comes upright
  mercerAsleep(false); OPEN.lidK = -1; $('lids').classList.remove('hidden'); lidsSet(0, 16);
  sceneStart({ dur: 9.2, cut: true, fov: 68,
    cam: (t, a, look) => { const k1 = smooth(5.4, 7.3, t), k2 = smooth(7.5, 8.9, t), br = Math.sin(t * 1.9) * 0.004;
      a.set(lerp(H[0], S[0], k1), lerp(H[1], S[1], k1) + Math.sin(Math.PI * k1) * 0.05 + br, lerp(H[2], S[2], k1));
      v.set(lerp(lie[0], floor[0], k1), lerp(lie[1], floor[1], k1), lerp(lie[2], floor[2], k1)); w.set(out[0], out[1], out[2]); v.lerp(w, k2).normalize(); v.x += Math.sin(t * 0.7) * 0.012 * (1 - k1); look.copy(a).add(v); },
    tick: t => { lidsSet(lid(t), 16 * (1 - smooth(1.0, 5.2, t))); if (t >= 5.0) firstReveille(); },
    start: () => { DAY.t = 329.4; daySnap(); for (const d of doors) if (d.propped) setDoor(d, true); },
    done: () => { $('lids').classList.add('hidden'); OPEN.lidK = 1; $('c').style.filter = ''; firstReveille();
      const p = player, d = v.set(out[0], out[1], out[2]).normalize(); Object.assign(p, { x: S[0], z: S[2], yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y), vx: 0, vz: 0, crouch: false }); p.y = Math.max(heightAt(p.x, p.z), floorAt(p.x, p.z)); p.eye = S[1] - p.y; p.rise = 30; },   /* sitting on the edge of his bunk until the orders slip is answered; then he stands */
  });
}
// A second example, with men acting and the camera cutting between set-ups: the captain's first words to the company. The platoon is formed at roll call. Capt. Rourke
// walks along its front, stops, turns to it and speaks. Four set-ups: wide from behind the ranks, low along the front rank's faces as he passes, on him from between two
// men of the front rank, and from behind him looking back at the ranks. Everything the men do here they could already do: stand in ranks, walk, turn, speak.
function sceneAddress(first) {   // first: the real thing on a new game's first morning; it ends with the platoon at the trail gate and the mountain to run
  if (LT.row) { LT.row.forEach(m => { m.ctrl = m.ctrl0; if (m.gun) m.gun.visible = true; }); LT.row = null; } DAY.t = 341; daySnap(); for (let i = 0; i < 4; i++) updateMen(0.05);   // the company is on the parade ground
  let x0 = 1e9, x1 = -1e9, zf = 1e9, zb = -1e9; for (const m of mates) { x0 = Math.min(x0, m.x); x1 = Math.max(x1, m.x); zf = Math.min(zf, m.z); zb = Math.max(zb, m.z); } const cx = 6.575, r = cadre.rourke, rz = zf - 3.6, R = () => cadre.rourke;
  // What he says (rewritten 24 Dec: Troy found the first version dry and fake: "he doesn't introduce himself... it should be like real talk"). A company commander's first
  // words to men who arrived last week: who he is, that every man here asked to come, what he expects, what happens to the man who can't, why it matters, and the mountain.
  // Rourke speaks correctly and plainly, with no speech-making. Our own words: nothing here is taken from the series or the books.
  // Third wording, the same night (Troy: "you're putting everything in sentences... 'You men are not ready, period. But you will be ready, period.' Human beings don't talk in
  // perfect sentences... make it sound like a human being speaking"). So he speaks in runs, one thought leaning on the next with "and", "but" and "because", the way a man
  // does when he is talking to a hundred others and has not written it down. Each line stays up for as long as it takes to read.
  // Fourth, 27 Dec, written with Troy line by line and passed by him ("This works"): no "I don't ask for much", which was not true of him; the rules, the bunks, the contraband;
  // what it costs to get it wrong; that some of them will not live to see the end of the war, him too for all he knows (Troy's thought, the same afternoon); "this is not a democracy... I am the law"; and why the mountain, and what its name means. The words and their times are in
  // assets/voices/voices.json, taken from his recording, so the text, the cuts and the voice cannot come apart.
  const T0 = 8.9, say = VOICES.tracks['rourke-speech'], lines = say.lines.map(([a, b, text]) => [T0 + a, T0 + b + 0.25, 'Capt. Rourke', text]);
  // Where he stands and walks (27 Dec; Troy: "make him stand. Pace back and forth. Stand. Etc based on what he's saying"). He starts in the middle; walks along the front rank
  // while he tells them what he expects, and stops to look at a man on "I'll look at it myself"; goes down the line on the contraband and stops in front of Novak on "I'll find
  // it"; walks back on orders; stands dead still for the law and for what he will not lie about; turns his back on them to look at the mountain; and comes a step closer to say
  // why it is there. at(k, d): d seconds into his k-th line. The cuts follow the words (Troy: "use good camera work to match the words"; the men's faces when he says who won't make it).
  const at = (k, d = -0.2) => T0 + say.lines[k][0] + d, LEFT = 3.125, NOVAK = 10.025, NEAR = rz + 1.2, FACE = zf - 1.45, V = 'Capt. Rourke';   // (cx, LEFT and NOVAK are each opposite a man of the front rank, so a camera 0.57 to one side of him looks out between two men)
  const go = (x, sp, z = rz) => () => { capt.go([...(Array.isArray(x) ? x : [[x, z]])], sp); }, face0 = y => () => { SC.rkYaw = y; };
  const on = { who: R, rel: () => r.x - cx, lit: [0.48, 1.3] }, him = { ...on, from: [cx - 0.6, 1.63, zf + 0.42], to: [cx - 0.54, 1.64, zf + 0.12], up: 1.5, fov: 34 }, himNear = { ...on, from: [cx + 0.6, 1.6, zf + 0.3], to: [cx + 0.54, 1.62, zf + 0.04], up: 1.55, fov: 26 }, himClose = { ...on, from: [cx + 0.58, 1.62, zf + 0.1], to: [cx + 0.5, 1.63, zf - 0.35], up: 1.63, fov: 15, lit: [0.42, 1.3] };
  const walk = d => ({ ...on, from: [cx + d * 2.3, 1.58, zf - 0.95], to: [cx + d * 1.9, 1.6, zf - 1.05], up: 1.42, fov: 40 });   // going along with him as he walks, just ahead of him, between him and the men (d: which way he is going)
  // one man's face, from in front of him and to one side: s which side, back how far off, fov how tight
  const face = (name, s = 1, back = 1.45, fov = 24) => { const m = mates.find(q => q.name === name) || mates[0], side = 0.42 * s; m.o.updateMatrixWorld(true); const y = m.B.Head.matrixWorld.elements[13]; return { from: [m.x + side, y + 0.02, m.z - back], to: [m.x + side * 0.7, y + 0.03, m.z - back + 0.12], look: [m.x + 0.03 * s, y + 0.035, m.z], fov, lit: [1, 2.1] }; };   // (at the height of his own head: they are not all one size)
  const novak = mates.find(q => q.name === 'Pfc. Novak') || mates[0], hollis = mates.find(q => q.name === 'Pvt. Hollis') || mates[0];
  const hear = m => m.name === V ? (SC.rkYaw === Math.PI ? [cx, 60, -240] : SC.t > at(32, 1.2) ? [cx + 0.4, 1.6, zf - 0.9] : SC.t > at(8, -0.4) && SC.t < at(9) ? [novak.x, 1.6, novak.z] : SC.t > at(6, 3) && SC.t < at(7) ? [hollis.x, 1.6, hollis.z] : [r.x + 2.2 * Math.sin(SC.t * 0.33), 1.5, zf + 1.4]) : m.mate ? [r.x, 1.66, r.z] : null;   // he looks along his men as he talks, at a man when he means one, and at the last to Lt. Mercer; they look at him
  const G = mannerOf(r), hands = s => () => { G.stance = s; };   // how he holds his hands: behind his back as a rule; on his hips when he is telling them what it will cost them, and what the mountain is for. Changed only while he walks or is out of the picture, so nobody sees them jump
  sceneStart({ dur: T0 + say.dur + 0.4, voice: { track: 'rourke-speech', at: T0, far: () => Math.hypot(SC.a.x - r.x, SC.a.z - r.z) }, watch: hear,
    shots: [{ t: 0, from: [cx + 17, 8.5, zb + 19], to: [cx + 12, 6.2, zb + 13], look: [cx - 2, 1.4, zf - 8], fov: 46 },   // wide, from behind the ranks
      { t: 4.2, from: [x0 - 2.6, 1.56, zf - 1.5], to: [x0 - 1.7, 1.6, zf - 1.75], look: [x1, 1.5, zf - 0.5], fov: 38 },   // low along the front rank's faces as he comes past
      { t: 8.6, ...him },   // who he is
      { t: at(2), ...face('Pvt. Avery', 1) },   // "when it gets hard": the kid
      { t: at(3), from: [cx + 1.5, 1.82, rz - 2.3], to: [cx + 1.2, 1.78, rz - 1.9], look: [cx - 0.4, 1.4, zf + 2.5], fov: 44 },   // from behind him, all of them
      { t: at(3, 4.1), ...himClose },   // "... past me"
      { t: at(4), ...walk(-1) },   // what he expects: he walks down the line
      { t: at(6), from: [x1 + 0.4, 0.5, zf - 1.7], to: [x1 - 1.8, 0.48, zf - 1.7], look: [cx - 1.5, 0.34, zf + 0.2], fov: 32 },   // rifles, boots: along the front rank's boots
      { t: at(6, 3.5), from: [LEFT + 2.3, 1.64, zf - 1.25], to: [LEFT + 2.1, 1.64, zf - 1.25], look: [LEFT, 1.5, zf - 0.72], fov: 33, lit: [0.75, 1.5] },   // "... I'll look at it myself": the two of them face to face
      { t: at(7), ...face('Pfc. Novak', -1, 1.2, 28) },   // liquor: the man who will have a bottle
      { t: at(7, 2.4), ...walk(1) },   // food in your footlocker: he comes on down the line
      { t: at(8), from: [NOVAK + 2.3, 1.64, zf - 1.25], to: [NOVAK + 2.1, 1.64, zf - 1.25], look: [NOVAK, 1.5, zf - 0.72], fov: 33, lit: [0.75, 1.5] },   // contraband: in front of Novak
      { t: at(8, 2.4), ...himClose, from: [cx + 0.62, 1.66, zf + 0.75], to: [cx + 0.58, 1.66, zf + 0.6], fov: 22 },   // "... I'll find it": over Novak's shoulder
      { t: at(9), ...on, from: [cx - 1.6, 1.8, rz - 2.3], to: [cx - 1.4, 1.77, rz - 1.9], who: null, look: [cx + 0.6, 1.4, zf + 2.5], fov: 46, lit: null },   // orders: over his shoulder as he goes back
      { t: at(11), ...himNear },   // getting it wrong
      { t: at(12, 2.7), from: [x1 + 1.9, 1.6, zf - 1.1], to: [x1 + 1.2, 1.62, zf - 1.3], look: [x0, 1.52, zf - 0.3], fov: 30, lit: [1, 1.5] },   // "the men in your barracks will do it with you": shoulder to shoulder
      { t: at(13), ...himClose },   // the law
      { t: at(14), from: [x1 + 1.0, 1.6, zf - 1.35], to: [x0 + 2.2, 1.6, zf - 1.35], look: [cx - 10, 1.5, zf + 2.2], fov: 32, lit: [1, 1.6] },   // half won't make it: along their faces ...
      { t: at(15), ...face('Pvt. Brennan', -1) },   // ... then one man, and another, and another
      { t: at(15, 1.6), ...face('Pvt. Lindqvist', 1) },
      { t: at(15, 3.0), ...face('T/5 Pruitt', -1) },
      { t: at(16), ...him },   // the rest of you
      { t: at(16, 3.0), ...face('Pvt. Rudd', 1) },   // "some of you will hate me"
      { t: at(17), ...himNear },   // "... and come home"
      // the men who will not live to see the end of it (Troy, 27 Dec, his thought)
      { t: at(18), ...himClose },   // "I'm not going to lie to you"
      { t: at(19), from: [x0 + 1.0, 1.66, zf - 1.9], to: [x0 + 3.6, 1.66, zf - 1.9], look: [cx - 2.4, 1.62, zf + 14], fov: 28, lit: [1, 2.1] },   // slowly along their faces
      { t: at(20), ...(f => ({ ...f, from: [f.from[0] + 0.15, f.from[1], f.from[2] - 0.75], to: [f.to[0] + 0.3, f.to[1], f.to[2] - 0.7], look: [f.look[0] + 0.58, f.look[1], f.look[2]] }))(face('Cpl. Dunne', 1)) },   // the man next to you: two of them, shoulder to shoulder
      { t: at(20, 1.6), ...face('Pvt. Hollis', -1) },   // "... it might be you"
      { t: at(21), from: [cx + 5, 3.4, rz - 3.4], to: [cx + 4, 3.1, rz - 2.6], look: [cx - 0.6, 1.1, zf + 2.2], fov: 50 },   // every one of us: him and all of them in one picture
      { t: at(21, 1.6), ...himClose },   // "... me too"
      { t: at(22), ...himNear },   // "I can't change that"
      { t: at(23), ...him },   // hard to kill
      { t: at(24), from: [cx - 10, 7, zb + 34], to: [cx - 7, 7.6, zb + 30], look: [cx, 44, -140], fov: 54 },   // Currahee: the company small on the parade ground and the mountain over it, standing by itself
      { t: at(25, 1.4), from: [cx - 0.9, 1.5, rz + 2.0], to: [cx - 0.75, 1.52, rz + 1.8], look: [cx + 0.35, 2.75, rz - 6], fov: 50 },   // "stands alone": him, his back to them, looking up at it
      { t: at(26), ...himNear },   // down in the dark
      { t: at(27), ...face('Pvt. Castellano', 1) },   // no tank, no road back ...
      { t: at(27, 2.7), from: [cx + 9, 5.4, zb + 9], to: [cx + 10.5, 6.6, zb + 11.5], look: [cx, 1.2, zf - 3], fov: 40 },   // "... not see another man from this company": all of them, from behind and above
      { t: at(28), ...himClose, fov: 19 },   // what he needs to know
      { t: at(30), from: [cx + 8, 15, zb + 40], to: [cx + 6, 21, zb + 36], look: [cx, 42, -140], fov: 48 },   // three miles to the top
      { t: at(31), ...him, fov: 40 },
      { t: at(32), ...himNear, fov: 30 }],
    cues: [[0, () => { r.x = x0 - 4; r.z = rz; r.yaw = Math.PI / 2; SC.rkMode = 'hips'; G.stance = 'behind'; r.fid = 0; r.fidT = 400; r.sal = null; r.salCd = Math.max(r.salCd || 0, 400);   /* (no rubbing his jaw in the middle of it) */ capt.go([[cx + 0.3, rz]], 1.7); }], [8.3, face0(0)],   // he comes along the front from the left, stops in the middle and turns to them
      [at(4), go([[LEFT - 0.3, rz]], 0.95)], [at(6, 1.4), go([[LEFT, FACE + 0.3]], 1.1)], [at(7), go([[LEFT + 1.2, rz + 0.9], [NOVAK - 1.2, rz + 0.9], [NOVAK, FACE + 0.3]], 1.6)], [at(9), go([[NOVAK - 1, rz + 0.5], [cx - 0.3, rz]], 1.15)], [at(9, 1), hands('hips')], [at(14, 0.4), hands('behind')], [at(24, 0.7), face0(Math.PI)], [at(26, -1.0), face0(0)], [at(27, 0.3), hands('hips')], [at(27, 2.7), go([[cx, NEAR + 0.3]], 0.8)], [at(30, 0.6), hands('behind')]],
    cards: [[0.8, 4.0, 'Dog Company', 'The first morning. 0540.']],
    lines,
    start: () => { tone(110, 6, 0.04, 'sine'); tone(165, 6, 0.03, 'sine', 0.8); },
    done: first ? () => { G.stance = 'behind'; game.firstRun = true; begin('run'); } : () => { const p = player; Object.assign(p, { x: cx + 2.2, z: rz - 1.2, yaw: Math.PI, pitch: -0.03, vx: 0, vz: 0 }); p.y = heightAt(p.x, p.z); capt.go([[3, -20], [3, -33.6]], 1.6); },   /* you are standing in front of your platoon as he walks off toward the gate */
  });
}
