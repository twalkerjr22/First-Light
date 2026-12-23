// ---------- planned scenes ----------
// A scene is the game taking the camera for a while: a flight along a list of points with a time for each leg, a place to look, words put up and taken down on a
// timetable, black bars top and bottom, and a way to skip it. It is played in the world as it stands, by the same camera, so it costs nothing to carry and matches
// whatever the camp looks like at that hour. Words only: no voices (Troy, 22 Dec). Keep scenes short, and for moments the player cannot be in control of.
const SC = { on: false, t: 0, dur: 0, curve: null, legs: [], shots: null, cards: [], card: -1, lines: [], line: -1, cues: [], cue: 0, rkYaw: null, look: null, lookFrom: 1, ending: 0, done: null, a: new THREE.Vector3(), b: new THREE.Vector3() };
// A scene is shot one of two ways. A flight: one unbroken move along `path`. Or `shots`: a list of camera set-ups with cuts between them, each a place (or a slow move from
// one place to another) and something to look at, which can be a man, so the camera follows him. `cues` tell the men what to do and when; `lines` are what is said.
function sceneStart(def) {
  if (SC.on || mode !== 'play') return; if (player.seat) mealRise(); orderAside();
  Object.assign(SC, { on: true, t: 0, card: -1, line: -1, cue: 0, rkYaw: null, ending: 0, curve: null, legs: [], shots: def.shots || null, cards: def.cards || [], lines: def.lines || [], cues: (def.cues || []).slice().sort((a, b) => a[0] - b[0]), look: def.look ? new THREE.Vector3(...def.look) : null, lookFrom: def.lookFrom ?? 1, done: def.done || null, fov: 54 });
  if (def.path) { SC.curve = new THREE.CatmullRomCurve3(def.path.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'); let t = 0; for (let i = 1; i < def.path.length; i++) { SC.legs.push([t, def.path[i][3] || 2]); t += def.path[i][3] || 2; } SC.dur = t; }   // each point carries the seconds taken to reach it from the one before
  else SC.dur = def.dur;
  mode = 'scene'; game.wantAds = false; $('hud').classList.add('hidden'); $('back').classList.add('hidden'); hideTouch(); tipOff(); $('sub').style.opacity = 0; $('toast').style.opacity = 0; document.body.classList.add('in-scene');
  $('scene').classList.remove('hidden', 'out'); $('scH').textContent = ''; $('scP').textContent = ''; $('scText').classList.remove('on'); $('scLine').classList.remove('on'); $('scFade').style.transition = 'none'; $('scFade').style.opacity = 1; void $('scFade').offsetWidth; $('scFade').style.transition = 'opacity 1.6s'; $('scFade').style.opacity = 0;
  keyText($('scKeys'), how('[Enter] skips', '[A] skips', '')); if (def.start) def.start();
}
function sceneAt(t) {   // where the camera is and what it looks at, t seconds in
  if (SC.shots) { let i = SC.shots.length - 1; while (i > 0 && SC.shots[i].t > t) i--; const s = SC.shots[i], end = i + 1 < SC.shots.length ? SC.shots[i + 1].t : SC.dur, k = smooth(0, 1, clamp((t - s.t) / Math.max(0.01, end - s.t), 0, 1)) * 0.5 + clamp((t - s.t) / Math.max(0.01, end - s.t), 0, 1) * 0.5, to = s.to || s.from;
    SC.a.set(lerp(s.from[0], to[0], k), lerp(s.from[1], to[1], k), lerp(s.from[2], to[2], k)); if (s.who) { const m = s.who(); SC.b.set(m.x, Math.max(heightAt(m.x, m.z), floorAt(m.x, m.z)) + (s.up || 1.5), m.z); } else SC.b.set(s.look[0], s.look[1], s.look[2]); SC.fov = s.fov || 50; return; }
  let i = SC.legs.length - 1; while (i > 0 && SC.legs[i][0] > t) i--; const [t0, d] = SC.legs[i], u = (i + clamp((t - t0) / d, 0, 1)) / SC.legs.length;
  SC.curve.getPoint(u, SC.a); SC.curve.getPoint(Math.min(1, u + 0.028), SC.b); if (u > 0.972) SC.b.copy(SC.a).add(SC.curve.getTangent(1));   // as a rule it looks where it is going
  if (SC.look) { const k = smooth(SC.lookFrom, 1, u); SC.b.lerp(SC.look, k); }   // toward the end it turns to what the scene is about
}
function sceneCam() { sceneAt(SC.t); camera.position.copy(SC.a); camera.lookAt(SC.b); if (Math.abs(camera.fov - SC.fov) > 0.02) { camera.fov = SC.shots ? SC.fov : lerp(camera.fov, SC.fov, 0.1); camera.updateProjectionMatrix(); } const p = player; p.x = SC.a.x; p.z = SC.a.z; p.vx = p.vz = 0; }   /* the lieutenant is carried along under the camera, so everything that is drawn or woken by where he is keeps up with it */
function sceneTick(dt) {
  if (!SC.on) return;
  if (SC.ending) { if ((SC.ending -= dt) <= 0) sceneEnd(); return; }
  SC.t += dt; let c = -1; SC.cards.forEach((k, i) => { if (SC.t >= k[0] && SC.t < k[1]) c = i; });
  if (c !== SC.card) { SC.card = c; if (c >= 0) { $('scH').textContent = SC.cards[c][2]; $('scP').textContent = SC.cards[c][3] || ''; $('scText').className = (SC.cards[c][4] || '') + ' on'; } else $('scText').classList.remove('on'); }
  while (SC.cue < SC.cues.length && SC.cues[SC.cue][0] <= SC.t) SC.cues[SC.cue++][1]();   // the men's cues
  let l = -1; SC.lines.forEach((k, i) => { if (SC.t >= k[0] && SC.t < k[1]) l = i; });
  if (l !== SC.line) { SC.line = l; if (l >= 0) { const e = $('scLine'), b = document.createElement('b'); e.textContent = ''; b.textContent = SC.lines[l][2] + ': '; e.append(b, SC.lines[l][3]); e.classList.add('on'); sfx.voice(SC.lines[l][2]); } else $('scLine').classList.remove('on'); }
  if (SC.t >= SC.dur) sceneSkip();
}
function sceneSkip() { if (!SC.on || SC.ending) return; SC.ending = 1.0; $('scText').classList.remove('on'); $('scLine').classList.remove('on'); $('scFade').style.transition = 'opacity .9s'; $('scFade').style.opacity = 1; sfx.uiPick && sfx.uiPick(); }   // to black, from wherever it has got to
function sceneEnd() {
  SC.on = false; SC.rkYaw = null; mode = 'play'; document.body.classList.remove('in-scene'); $('hud').classList.remove('hidden'); $('back').classList.remove('hidden'); if (TOUCH) showTouch(); if (SC.done) SC.done();
  $('scene').classList.add('out'); $('scFade').style.transition = 'opacity 1.5s'; $('scFade').style.opacity = 0; setTimeout(() => { if (!SC.on) $('scene').classList.add('hidden'); }, 1600);
}
$('scSkip').onclick = () => sceneSkip(); $('scSkip').addEventListener('touchstart', e => { e.preventDefault(); sceneSkip(); }, { passive: false });
// The opening, as an example of what a scene can be (Troy, 22 Dec: "a camera coming in over the horizon from high above, and then coming to the camp and going down to the
// ground and into the barracks, and then you wake up"). Before reveille: over the mountain, down its south face to the gate, across the parade ground, down the company
// street, in at the hut door and along the aisle past the sleeping platoon to the one empty bunk. Black. Then you are standing by it and the bugle goes.
function sceneOpening() {
  const air = (x, z, up, s) => [x, Math.max(heightAt(x, z), 0) + up, z, s], h = myHut(), bed = home.bed, fy = h.fy;
  sceneStart({
    path: [air(PEAK.x - 40, PEAK.z - 120, 70), air(PEAK.x - 8, PEAK.z - 12, 34, 4.2), air(16, -168, 40, 3.2), air(6, -92, 30, 2.8), air(1.5, -36, 14, 2.6), [2, 5.5, 4, 2.6], [2.2, 2.5, 26.5, 2.6], [1.8, fy + 1.76, 32.9, 1.9], [3.5, fy + 1.72, 34, 1.3], [5.4, fy + 1.7, 34, 1.2], [8.8, fy + 1.68, 34, 1.9], [13.3, fy + 1.64, 34.15, 2.6], [bed.x - 1.25, fy + 1.5, bed.z + home.lidDir * 1.35, 2.4]],
    look: [bed.x + 0.1, fy + 0.72, bed.z - home.lidDir * 0.35], lookFrom: 0.9,
    cards: [[1.2, 6.2, 'First Light', '', 'title'], [8.4, 13.2, 'Camp Toccoa, Georgia', 'August 1942'], [15.2, 20.2, 'Dog Company', '506th Parachute Infantry Regiment'], [24.6, 29.4, '2nd Lt. Daniel Mercer', 'Reveille is at 0530.']],
    start: () => { if (LT.row) { LT.row.forEach(m => { m.ctrl = m.ctrl0; if (m.gun) m.gun.visible = true; }); LT.row = null; } /* (the look test's row of five goes back to bed) */ DAY.t = 323; daySnap(); for (const d of doors) if (d.propped) setDoor(d, true); tone(98, 7, 0.05, 'sine'); tone(147, 7, 0.035, 'sine', 0.6); tone(196, 6, 0.025, 'sine', 4); },
    done: () => { const w = home.wake, p = player; Object.assign(p, { x: w.x, z: w.z, yaw: w.yaw, pitch: -0.05, vx: 0, vz: 0 }); p.y = Math.max(heightAt(w.x, w.z), floorAt(w.x, w.z)); DAY.t = 329.2; daySnap(); },   /* on your feet by your bunk with a minute to go: the bugle and the first order follow by themselves */
  });
}
// A second example, with men acting and the camera cutting between set-ups: the captain's first words to the company. The platoon is formed at roll call. Capt. Rourke
// walks along its front, stops, turns to it and speaks. Four set-ups: wide from behind the ranks, low along the front rank's faces as he passes, on him from between two
// men of the front rank, and from behind him looking back at the ranks. Everything the men do here they could already do: stand in ranks, walk, turn, speak.
function sceneAddress() {
  if (LT.row) { LT.row.forEach(m => { m.ctrl = m.ctrl0; if (m.gun) m.gun.visible = true; }); LT.row = null; } DAY.t = 341; daySnap(); for (let i = 0; i < 4; i++) updateMen(0.05);   // the company is on the parade ground
  let x0 = 1e9, x1 = -1e9, zf = 1e9, zb = -1e9; for (const m of mates) { x0 = Math.min(x0, m.x); x1 = Math.max(x1, m.x); zf = Math.min(zf, m.z); zb = Math.max(zb, m.z); } const cx = (x0 + x1) / 2, r = cadre.rourke, rz = zf - 3.6, R = () => cadre.rourke;
  sceneStart({ dur: 31,
    shots: [{ t: 0, from: [cx + 17, 8.5, zb + 19], to: [cx + 12, 6.2, zb + 13], look: [cx - 2, 1.4, zf - 8], fov: 46 },
      { t: 6.2, from: [x0 - 2.6, 1.56, zf - 1.5], to: [x0 - 1.7, 1.6, zf - 1.75], look: [x1, 1.5, zf - 0.5], fov: 38 },
      { t: 11.6, from: [cx - 0.62, 1.63, zf + 0.42], to: [cx - 0.5, 1.64, zf + 0.12], who: R, up: 1.52, fov: 36 },
      { t: 25.2, from: [cx + 1.5, 1.82, rz - 2.3], to: [cx + 1.2, 1.78, rz - 1.9], look: [cx - 0.4, 1.4, zf + 2.5], fov: 44 }],
    cues: [[0, () => { r.x = x0 - 9; r.z = rz; r.yaw = Math.PI / 2; capt.go([[cx, rz]], 1.55); }], [11.9, () => { SC.rkYaw = 0; }]],   // he comes along the front from the left, stops in the middle and turns to them
    cards: [[0.9, 5.4, 'Dog Company', 'The first morning. 0540.']],
    lines: [[12.6, 16.8, 'Capt. Rourke', 'I\u2019m Captain Rourke. This is Dog Company, and you\u2019re not fit to be in it. Not yet.'], [17.2, 21.4, 'Capt. Rourke', 'That mountain is how I\u2019ll know when you are. You\u2019ll climb it until it stops being hard.'], [21.8, 24.9, 'Capt. Rourke', 'Some of you\u2019ll be gone inside a month. The rest will be paratroopers.'], [25.9, 30.2, 'Capt. Rourke', 'Lieutenant Mercer. Take your platoon up.']],
    start: () => { tone(110, 6, 0.04, 'sine'); tone(165, 6, 0.03, 'sine', 0.8); },
    done: () => { const p = player; Object.assign(p, { x: cx + 2.2, z: rz - 1.2, yaw: Math.PI, pitch: -0.03, vx: 0, vz: 0 }); p.y = heightAt(p.x, p.z); capt.go([[3, -20], [3, -33.6]], 1.6); },   /* you are standing in front of your platoon as he walks off toward the gate */
  });
}
