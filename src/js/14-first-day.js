// ---------- the first day: the mountain, the obstacle course, the rifle range ----------
const runCPs = [0, 0.26, 0.52, 0.78, 1, 0.52, 0].map(u => { const p = trailCurve.getPointAt(u); return { x: p.x, z: p.z }; });
const runLabels = ['Go to the camp gate. Your platoon is waiting there.', 'Run up the mountain trail', 'Keep climbing', 'Push on to the top', 'Touch the pile of stones at the top', 'Run back down the mountain', 'Finish at the camp gate'];   // plain words, and where to go: most players were never soldiers
const courseCPs = [52, 82, 104, 114, 138, 146].map(x => ({ x, z: CZ }));
const courseLabels = ['Go to the start of the obstacle course', 'Jump the hurdles', 'Crawl under the wire', 'Get over the wall', 'Walk the log across the mud', 'Sprint to the finish'];
const penCPs = [0, 0.5, 0].map(u => { const p = trailCurve.getPointAt(u); return { x: p.x, z: p.z }; }), penLabels = ['Go to the camp gate', 'Run up to the halfway marker', 'Run back down to the gate'];
const PASS = { run: 224, course: 42 };   /* the run is longer since the mountain was raised and the trail given its switchbacks */
// the captain's remarks change from run to run and with how you did
const LINES = {
  gate: ['Run it at a steady pace, Mercer. Sprint at the end. Don\u2019t burn out on the way up.', 'To the top and back. Your platoon runs with you.', 'A lot of men quit on this mountain, Lieutenant. Don\u2019t be one of them.'],
  runStart: ['I\u2019m timing you myself, Mercer. In this company the officers finish first.', 'The mountain doesn\u2019t care that you\u2019re an officer, Lieutenant. Neither do I.', 'Your men are watching you, Lieutenant. Run like it.'],
  runExcellent: ['{t}. Good time, Lieutenant.', '{t}. That\u2019s a good time. Do it again tomorrow.'],
  runPass: ['{t}. That\u2019s a pass. Don\u2019t get comfortable.', '{t}. You passed. Barely.'],
  runSlow: ['{t}. That\u2019s too slow, Lieutenant. Do better.', '{t}. Your platoon had to wait for you, Mercer.'],
  brief: ['Listen up. Hurdles, wire, wall, log. In France it\u2019ll be hedgerows and ditches, and somebody shooting at you.', 'This course takes forty seconds, Dog Company. I want every one of them.', 'You have to move fast when you hit the ground. This is where you learn it.'],
  coursePass: ['{t}. Good. You were paying attention.', '{t}. That\u2019s a pass. The men were faster. Rifle range, all of you.', '{t}. You stayed on your feet. That\u2019s a pass.'],
  courseFail: ['{t}. Not good enough. Run the mountain, Lieutenant. Halfway and back. Your platoon will wait.', '{t}. I showed you how to do it. Run the mountain. Halfway and back. Then you run my course again.'],
  mudFail: ['Three times in the mud. Run the mountain, Mercer. Halfway and back. Then you do the log again.'],
  rangeFail: ['{h} out of ten. A paratrooper who can\u2019t shoot is no use to me. Run the mountain. Halfway and back. Then you shoot again.'],
  rangePass: ['{h} out of ten. That\u2019ll do, Lieutenant.', '{h} out of ten. Good. It\u2019s harder when they shoot back.'],
  rangeSecond: ['{h} out of ten. We\u2019re out of time, Mercer. You and I will be back here at dawn.'],
  penalty: ['Run. And think about why you\u2019re running.', 'Why are you still here, Lieutenant? Go.'],
  mud: ['You\u2019re in the mud, sir. Get back on the log. Take it slow.', 'Mud again, sir. Look at the end of the log, not your feet.', 'You fell off, sir. Walk it this time.'],
};
const line = (k, v = {}) => pick(LINES[k]).replace('{t}', v.t ?? '').replace('{h}', v.h ?? '');
const beacon = new THREE.Group();
{ const col = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 34, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); col.position.y = 17; col.visible = false;   /* the beam is gone: the diamond marker with its distance points the way, and the ring on the ground shows the exact spot */
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.75, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd58a, transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); ring.position.y = 0.06; beacon.add(col, ring); beacon.visible = false; scene.add(beacon); }
function placeBeacon(p) { beacon.position.set(p.x, heightAt(p.x, p.z), p.z); beacon.visible = true; }
function buildCairn() {   // the pile of stones every man touches at the top
  const F = facets(); let sd = 5; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  for (const [x, y, z, s] of [[0, 0.3, 0, 0.62], [0.5, 0.25, 0.2, 0.45], [-0.45, 0.25, -0.2, 0.48], [0.1, 0.25, -0.5, 0.42], [0.05, 0.85, 0.05, 0.46], [-0.1, 1.3, 0, 0.34], [0.02, 1.65, 0.02, 0.24]]) addBlob(F, new THREE.Vector3(x, y, z), s, 0, 0.9 + r() * 0.25, (r() * 50) | 0);
  const m = new THREE.Mesh(F.build(), new THREE.MeshStandardMaterial({ color: 0x8d8a80, vertexColors: true, flatShading: true, roughness: 0.92 })); m.position.set(PEAK.x, heightAt(PEAK.x, PEAK.z) - 0.05, PEAK.z); m.castShadow = m.receiveShadow = true; scene.add(m); addTrunk(PEAK.x, PEAK.z, 0.75, false);
  /* outcrops of grey rock among the trees on the summit and its shoulders */
  const G = facets(); let n = 0;
  for (let i = 0; i < 44; i++) { const a = r() * 6.283, d = 8 + r() * r() * 84, x = PEAK.x + Math.sin(a) * d, z = PEAK.z + Math.cos(a) * d, s = (1.2 + r() * 2.4) * lerp(1.1, 0.7, d / 92), sq = 0.78 + r() * 0.3, seed = (r() * 90) | 0;
    if (trailD(x, z) < s + 3.2) continue; const y = heightAt(x, z); addBlob(G, new THREE.Vector3(x, y + s * 0.18, z), s, 0, sq, seed); if (r() < 0.6) addBlob(G, new THREE.Vector3(x + s * 0.7, y + s * 0.05, z + (r() - 0.5) * s), s * 0.62, 0, 0.95, seed + 3); addTrunk(x, z, s * 0.78, false); n++; }
  const crag = new THREE.Mesh(G.build(), new THREE.MeshStandardMaterial({ color: 0x8a877d, vertexColors: true, flatShading: true, roughness: 0.95 })); crag.castShadow = crag.receiveShadow = true; scene.add(crag);
}
const gradeOf = (t, pass) => t <= pass * 0.82 ? 'Excellent' : t <= pass ? 'Pass' : 'Too slow';
function saveStage(stage) { save.stage = stage === 'done' ? 'run' : stage; save.done = stage === 'done'; if (save.done) save.wings = true; save.results = { ...game.results }; save.retry = { ...game.retry }; save.maxSt = player.maxSt; save.regenMul = player.regenMul; persist(); }
function enterStage(stage) {
  game.stage = stage; game.cp = 0; game.running = false; game.t = 0; game.seq++; game.courseOpen = false; game.mud = 0; game.brief = 0; game.demoStep = 0; game.rangeDone = false;
  $('timer').classList.add('hidden'); rifleProp.visible = false;
  if (stage === 'run') { equip(false); squadMode('gate'); setObjective('The Mountain', runLabels[0]); placeBeacon(runCPs[0]);
    const fromRoll = !!game.firstRun; game.firstRun = false;   /* straight from the first roll call: the captain has just said it himself */
    const hale = () => order('Sgt. Hale', 'The mountain', fromRoll ? 'Your platoon\u2019s at the trail gate, sir. Captain\u2019s waitin\u2019. Mountain first.' : 'Morning, Lieutenant. Your platoon\u2019s at the gate. Captain Rourke is waiting. We run the mountain first.', runLabels[0], { key: 'stage' }), id = game.seq, fresh = () => game.seq === id && game.stage === 'run' && game.cp === 0 && mode === 'play';
    const opened = !!game.intro; game.intro = false; if (opened) after(4.4, () => { if (fresh() && !game.brief) hale(); }); else hale();   /* a new game opens on a card (where, when, who): the sergeant waits for it to lift */
    if (!fromRoll) after(opened ? 6.2 : 1.5, () => { if (fresh()) tip(how('[W][A][S][D] move \u00B7 the mouse looks \u00B7 [E] use a thing or talk to a man', 'Left stick moves \u00B7 right stick looks \u00B7 [X] use a thing or talk to a man', 'Left thumb moves \u00B7 right thumb looks \u00B7 the amber button uses a thing or talks to a man'), 12); }); }
  if (stage === 'course') {
    equip(false); squadMode('hold');
    if (game.retry.course) { game.courseOpen = true; setObjective('Obstacle Course', 'Run the obstacle course again. Start at its gate.'); placeBeacon(courseCPs[0]); }
    else { setObjective('Obstacle Course', 'Join your platoon at the obstacle course, east of the parade ground'); placeBeacon({ x: 42, z: CZ + 6.6 }); }
  }
  if (stage === 'range') { equip(false); squadMode('hold'); for (const t of targets) t.up = false; rifleProp.visible = true; setObjective('Rifle Range', 'Go to the rifle range, outside the west gate'); placeBeacon({ x: RXO - 44.6, z: RZ }); }
  if (stage === 'penalty') { equip(false); setObjective("Captain's orders", penLabels[0]); placeBeacon(penCPs[0]); }
  onStage(stage);
  if (STAGE_NAME[stage]) saveStage(stage); else if (stage === 'penalty' && game.penalty) saveStage(game.penalty);
}
function gain() {
  if (!game.legClean) { toast('No stamina gained \u00B7 you collapsed on that stretch'); game.legClean = true; return; }
  if (player.maxSt >= 160) return; player.maxSt = Math.min(160, player.maxSt + 5); save.maxSt = player.maxSt; persist(); toast(`Marker reached \u00B7 stamina +5% (now ${player.maxSt}%)`);
}
function startClock(pass) { game.running = true; game.t = 0; game.pass = pass; $('timer').classList.remove('hidden', 'late'); $('timerK').textContent = 'TIME TO BEAT ' + fmt(pass).slice(0, 4); sfx.whistle(); }
function advance() {
  sfx.good();
  if (game.stage === 'run') {
    if (game.cp === 0) {
      startClock(PASS.run); squadMode('follow'); tip(how('Hold [Shift] to sprint. The bar at the bottom left is your stamina: run it empty and you fall.', 'Click the left stick to sprint. The bar at the bottom left is your stamina: run it empty and you fall.', 'Sprint is the button by your right thumb. The bar at the left is your stamina: run it empty and you fall.'), 11);
      const wait = game.brief ? Math.max(0, 6 - (game.time - game.briefAt)) : 0, id = game.seq;
      after(wait, () => { if (game.seq === id && game.stage === 'run' && game.cp >= 1 && game.cp < 3) seq([['Sgt. Whitlock', `Platoon, on the lieutenant! A steady jog holds all day, sir. ${TOUCH ? 'Push the stick all the way' : 'Hold Shift'} to sprint when it counts.`, 5.5], ['Sgt. Whitlock', 'You run out of breath, you go into the red, sir. Stay there too long and you\u2019ll pass out.', 5], ['Capt. Rourke', line('runStart'), 5.5]]); });
    }
    if (game.cp === 4) say('Sgt. Whitlock', 'That\u2019s the top, sir. Touch the stones and turn around. It\u2019s all downhill from here.');
    if (game.cp >= 1 && game.cp <= 5) gain();   // every marker reached on your feet makes you fitter
    game.cp++;
    if (game.cp >= runCPs.length) {
      game.running = false; game.results.run = game.t; const g = gradeOf(game.t, PASS.run), ft = fmt(game.t); earn(g === 'Excellent' ? 45 : g === 'Pass' ? 30 : 10, 'Mountain run \u00B7 ' + g, ft + ' up and down', 'run'); morale(g === 'Excellent' ? 3 : g === 'Pass' ? 2 : -2, g === 'Excellent' || g === 'Pass' ? 'You led the mountain run' : 'You fell behind on the mountain', 'run');
      if (save.best === null || save.best === undefined || game.t < save.best) save.best = game.t; save.runs = (save.runs || 0) + 1; save.rested = 0;
      let text = line(g === 'Too slow' ? 'runSlow' : g === 'Excellent' ? 'runExcellent' : 'runPass', { t: ft });
      if (game.collapses > 0) text += ` And you fell on your face ${game.collapses === 1 ? 'once' : game.collapses + ' times'} in front of your men.`;
      else if (game.spentCount >= 3) text += ` And you ran yourself into the red ${game.spentCount} times. Pace.`;
      say('Capt. Rourke', text, 6.5);
      after(6.6, () => { tipLater('page', how('[I] opens your own page: experience, skills, your men. [M] opens the map.', 'D-pad up opens your own page: experience, skills, your men. [Y] opens the map.', 'Player opens your own page: experience, skills, your men. Tap the round map to open it.'), 12, true); });
      after(sayFor(text, 6.5) + 0.3, () => { if (mode === 'play' && game.stage === 'course' && game.brief === 0) order('Sgt. Hale', 'Obstacle course', 'The obstacle course is east of the parade ground, sir. The captain\u2019s waiting there.', 'Join your platoon at the obstacle course, east of the parade ground.', { key: 'stage' }); });   /* once the captain has had his say on your run */
      enterStage('course');
    } else { setObjective('The Mountain', runLabels[game.cp]); placeBeacon(runCPs[game.cp]); }
  } else if (game.stage === 'course') {
    if (game.cp === 0) { startClock(PASS.course); game.seq++; say('Cpl. Baines', `Go! Jump the logs. Get low for the wire${TOUCH ? ' with the Crouch button' : ' with C'}.`); }
    game.cp++;
    if (game.cp >= courseCPs.length) {
      game.running = false; game.results.course = game.t; const ft = fmt(game.t), fail = game.t > PASS.course || game.mud >= 3; earn(fail ? 8 : gradeOf(game.t, PASS.course) === 'Excellent' ? 30 : 20, 'Obstacle course \u00B7 ' + (fail ? 'Not passed' : gradeOf(game.t, PASS.course)), ft, 'course'); morale(fail ? -2 : 2, fail ? 'You didn\u2019t pass the obstacle course' : 'You took the obstacle course with them', 'course');
      if (fail && !game.retry.course) punish('course', game.mud >= 3 ? line('mudFail') : line('courseFail', { t: ft }));
      else {
        const said = fail ? `${ft}. Still slow, Mercer, and we\u2019re out of morning. Rifle range.` : line('coursePass', { t: ft }); say('Capt. Rourke', said, 6.5);
        after(sayFor(said, 6.5) + 0.3, () => { if (mode === 'play' && game.stage === 'range' && game.brief === 0) order('Sgt. Hale', 'Rifle range', 'The captain wants the platoon on the rifle range, sir. Out the west gate. Sergeant Tolliver has your rifle.', 'Go to the rifle range, outside the west gate.', { key: 'stage' }); });
        if (!fail) { player.regenMul = Math.max(player.regenMul, 1.3); toast('Fitness up \u00B7 stamina comes back 30% faster'); }
        enterStage('range');
      }
    } else { setObjective('Obstacle Course', courseLabels[game.cp]); placeBeacon(courseCPs[game.cp]); }
  } else if (game.stage === 'penalty') {
    if (game.cp === 0) say('Capt. Rourke', line('penalty'), 5);
    game.cp++;
    if (game.cp >= penCPs.length) {
      const ret = game.penalty; game.retry[ret] = true;
      say('Sgt. Hale', ret === 'course' ? 'Welcome back, sir. The course is waiting. So is the captain.' : 'Welcome back, sir. Back to the range. Take your time on the trigger.', 6);
      enterStage(ret);
    } else { setObjective("Captain's orders", penLabels[game.cp]); placeBeacon(penCPs[game.cp]); }
  }
}
function punish(ret, text) { game.penalty = ret; enterStage('penalty'); order('Capt. Rourke', "Captain's orders", text, 'Run the mountain again: up to the halfway marker and back down to the gate. Then you get one more try.', { key: 'stage' }); }   /* the captain's punishment is an order, not a remark */
function startRange() {
  game.cp = 1; beacon.visible = false; equip(true); game.rangeDone = false;
  game.clip = 8; game.reserve = 16; game.shots = 0; game.hits = 0; updateAmmo();
  for (const t of targets) t.up = true;
  setObjective('Rifle Range', 'Knock down all 10 targets. You have 24 rounds.'); tip(how('[Left click] fire \u00B7 [Right click] aim \u00B7 [R] reload', '[RT] fire \u00B7 [LT] aim \u00B7 [X] reload', 'Fire, Aim and Reload are the buttons at the right'), 12);
  say('S/Sgt. Tolliver', `Eight rounds to a clip. ${TOUCH ? 'Tap Aim to steady up' : 'Right click to aim'}, squeeze, don\u2019t pull. Fire when ready.`, 7); sfx.bolt();
}
function finishMission() {
  const r = game.results, h = r.hits ?? game.hits, sh = r.shots ?? game.shots, q = h >= 10 && sh <= 12 ? 'Expert' : h >= 10 && sh <= 17 ? 'Sharpshooter' : h >= 7 ? 'Marksman' : 'Unqualified';
  const rows = [['Mountain run', `${fmt(r.run ?? 0)} \u00B7 ${gradeOf(r.run ?? 999, PASS.run)}`], ['Obstacle course', `${fmt(r.course ?? 0)} \u00B7 ${gradeOf(r.course ?? 999, PASS.course)}`], ['Rifle range', `${h}/10 in ${sh} rounds \u00B7 ${q}`], ['Best time on the mountain', save.best !== null && save.best !== undefined ? fmt(save.best) : '\u2013'], ['Stamina', Math.round(player.maxSt) + '%']];
  const tb = $('resTable'); tb.textContent = ''; for (const [a, b] of rows) { const tr = document.createElement('tr'), x = document.createElement('td'), y = document.createElement('td'); x.textContent = a; y.textContent = b; tr.append(x, y); tb.append(tr); }
  game.stage = 'done'; mode = 'done'; tipOff(); $('done').classList.remove('hidden'); NAV.i = 0; NAV.on = NAV.on || padS.on; setTimeout(navMark, 0); $('hud').classList.add('hidden'); hideTouch(); document.exitPointerLock?.(); saveStage('done');
}
function begin(stage = 'run', keep = false) {
  ORD.q.length = 0; ORD.cur = null; $('order').classList.add('hidden');   // no orders slip waits over from another game
  const p = player, at = stage === 'course' ? [30, CZ + 7, -Math.PI / 2] : stage === 'range' ? [RXO - 38, -11, Math.PI / 2] : [0, -22, 0];
  Object.assign(p, { x: at[0], z: at[1], yaw: at[2], pitch: -0.03, vx: 0, vz: 0, vy: 0, crouch: false, red: 0, down: 0, grounded: true, recoil: 0, maxSt: save.maxSt || 100, regenMul: Math.max(keep ? save.regenMul || 1 : 1, save.rested === save.day ? 1.2 : 1) }); p.stamina = p.maxSt; p.y = heightAt(p.x, p.z);
  Object.assign(game, { started: true, results: keep ? { ...(save.results || {}) } : {}, retry: keep ? { ...(save.retry || {}) } : {}, penalty: null, water: 3, spentCount: 0, drinkT: 0, collapses: 0, legClean: true });
  for (const t of targets) t.up = false; dayReset(stage === 'course' ? 512 : stage === 'range' ? 602 : 362); resetMen(); $('done').classList.add('hidden'); enterStage(stage);
}
// A new game begins in the dark before the first reveille, with the camp living by its own clock: the platoon is asleep in its huts, the opening scene brings the camera
// to the lieutenant's bunk, he wakes, and the camp's own reveille takes everyone to roll call. When he takes his post there (or misses it), Capt. Rourke speaks to the
// company and the first morning's training begins as it always did (the mountain, the course, the range). game.first: 1 until roll call, 2 while the captain is awaited, 0 after.
function beginFirst() {
  ORD.q.length = 0; ORD.cur = null; $('order').classList.add('hidden');
  const p = player, w = home.wake; Object.assign(p, { x: w.x, z: w.z, yaw: w.yaw, pitch: -0.03, vx: 0, vz: 0, vy: 0, crouch: false, red: 0, down: 0, grounded: true, recoil: 0, maxSt: 100, regenMul: 1 }); p.stamina = p.maxSt; p.y = Math.max(heightAt(p.x, p.z), floorAt(p.x, p.z));
  Object.assign(game, { started: true, results: {}, retry: {}, penalty: null, water: 3, spentCount: 0, drinkT: 0, collapses: 0, legClean: true, stage: 'roam', running: false, cp: 0, first: 1, firstT: 0, firstRun: false }); game.seq++;
  for (const t of targets) t.up = false; equip(false); resetMen(); $('timer').classList.add('hidden'); $('done').classList.add('hidden'); beacon.visible = false; rifleProp.visible = false; squadMode('hold'); placeRoam(); capt.path = []; save.dayHint = save.dayHint || 0; DAY.t = 323; daySnap();
}
function firstTick(dt) {   // called while the camp's clock runs: is it time for the captain?
  if (game.first === 2 && (game.firstT -= dt) <= 0) { game.first = 0; sceneAddress(true); }
}
function firstMissed() {   // reveille is over and the lieutenant never took his post: no speech for him. The picture goes dark and comes back on the parade ground with his platoon gone to the trail gate
  game.first = 0; const k = $('black'); k.style.transition = 'opacity .7s'; k.style.opacity = 1; setTimeout(() => { if (mode !== 'play' || game.stage !== 'roam') { k.style.opacity = 0; return; } game.firstRun = true; begin('run'); k.style.opacity = 0; }, 800);
}
function beginRoam(load = false) {
  ORD.q.length = 0; ORD.cur = null; $('order').classList.add('hidden');
  if (load) {   // coming back to a save: where you stood, as fit as you were
    const p = player, at = Array.isArray(save.pos) && save.lay === 2 ? save.pos : [0, -22, 0];   /* a place saved before the camp was laid out afresh may now be inside a wall: start on the parade ground instead */ Object.assign(p, { x: at[0], z: at[1], yaw: at[2] || 0, pitch: -0.03, vx: 0, vz: 0, vy: 0, crouch: false, red: 0, down: 0, grounded: true, recoil: 0, maxSt: save.maxSt || 100, regenMul: Math.max(save.regenMul || 1, save.rested === save.day ? 1.2 : 1) }); p.stamina = p.maxSt; p.y = Math.max(heightAt(p.x, p.z), floorAt(p.x, p.z));
    Object.assign(game, { results: { ...(save.results || {}) }, retry: {}, water: 3, spentCount: 0, drinkT: 0, collapses: 0, legClean: true }); equip(false); resetMen();
  }
  Object.assign(game, { stage: 'roam', running: false, started: true, cp: 0, penalty: null }); game.seq++; $('timer').classList.add('hidden'); $('done').classList.add('hidden'); beacon.visible = false;
  rifleProp.visible = !game.rifle; for (const t of targets) t.up = true; game.reserve = 96; updateAmmo(); squadMode('hold'); placeRoam(); capt.path = [];
  daySnap(); if (!save.dayHint) { save.dayHint = 1; tipLater('clock', 'From here the camp runs on a clock. The top left says what\u2019s on now and what comes next. To skip ahead, rest on your bunk.', 16); }
}

