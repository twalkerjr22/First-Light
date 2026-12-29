const glide = { x: 0, z: 0, yaw: 0, k: 0, seat: null, lx: null, lz: 0, lyaw: 0 };   // the player's view easing on to a seat and off it
// ---------- camp life that runs whether or not you are playing: trucks, smoke, birds, the targets ----------
let lifeT = 0; const SMOKE_COL = new THREE.Color(0xc9c2b4);
function updateLife(dt) {
  lifeT += dt; touchTick(dt); ambTick(dt);
  for (const t of targets) { const goal = t.up ? 0 : 1.5; if (t.angle !== goal) { t.angle += clamp(goal - t.angle, -dt * (t.up ? 3 : 9), dt * (t.up ? 3 : 9)); t.hinge.rotation.z = t.angle; } }
  let nearD = 1e9, nearV = 0;
  for (const m of movers) {   // trucks pass through camp along the road and brake for anyone in front of them
    if (m.wait > 0) { if ((m.wait -= dt) > 0) continue; m.x = -m.dir * 334; m.g.visible = true; }
    const z = 20 + m.dir * 1.6; let blocked = false;
    const chk = (ox, oz) => { const a = (ox - m.x) * m.dir; if (a > 1 && a < 14 && Math.abs(oz - z) < 2.3) blocked = true; };
    if (mode !== 'menu') chk(player.x, player.z); for (const s of men) if (s.o.visible) chk(s.x, s.z);
    m.v = lerp(m.v, blocked ? 0 : m.vmax, 1 - Math.exp(-dt * (blocked ? 4 : 0.8))); m.x += m.dir * m.v * dt;
    if (Math.abs(m.x) > 335) { m.wait = 3 + Math.random() * 16; m.g.visible = false; continue; }
    const yf = heightAt(m.x + m.dir * 2.6, z), yb = heightAt(m.x - m.dir * 2.6, z);
    m.g.position.set(m.x, (yf + yb) / 2, z); m.g.rotation.x = -Math.atan2(yf - yb, 5.2); m.roll += m.v * dt / 0.52;
    const d = Math.hypot(player.x - m.x, player.z - z); if (d < nearD) { nearD = d; nearV = m.v; }
  }
  movers.forEach((m, k) => { m.g.updateMatrix(); TW.forEach(([wx, wz], i) => { if (m.wait > 0) wm.makeScale(0, 0, 0); else wm.copy(m.g.matrix).multiply(mm.compose(mv.set(wx, 0.52, wz), wq.setFromEuler(we.set(m.roll, 0, 0)), ms)); wheelMesh.setMatrixAt(k * 6 + i, wm); }); }); if (wheelMesh) wheelMesh.instanceMatrix.needsUpdate = true;
  if (ac && !eng) { eng = ac.createOscillator(); eng.type = 'sawtooth'; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 190; engGain = ac.createGain(); engGain.gain.value = 0; eng.connect(f).connect(engGain).connect(master); eng.start(); }
  if (eng) { eng.frequency.value = 46 + nearV * 5; engGain.gain.value = mode === 'play' ? Math.pow(clamp(1 - nearD / 55, 0, 1), 2) * 0.16 : 0; }
  { const lean = 2 + 9 * WIND.k, dl = 0.2 + 0.8 * (1 - SKY.night);   // the smoke leans with the wind, and after dark it is no brighter than the night
    for (const sp of smoke) { const a = sp.userData.age = (sp.userData.age + dt * 0.11) % 1; sp.position.set(MESS.smoke[0] + a * a * lean * WIND.x + a * 1.2 + Math.sin(a * 9 + sp.id) * 0.4, MESS.smoke[1] + a * (10.5 - 4 * WIND.k), MESS.smoke[2] - 0.2 + a * 1.5 + a * a * lean * WIND.z); sp.scale.setScalar(0.8 + a * 4.5); sp.material.opacity = Math.sin(a * Math.PI) * 0.3; sp.material.color.copy(SMOKE_COL).multiplyScalar(dl); } }
  birdData.forEach((b, i) => { b.a += b.w * dt; dummy.position.set(b.cx + Math.cos(b.a) * b.r, b.h + Math.sin(b.a * 3) * 2, b.cz + Math.sin(b.a) * b.r); dummy.rotation.set(0, -b.a, 0.3); dummy.scale.set(1.5, 1.5 * Math.sin(lifeT * 7 + i), 1.5); dummy.updateMatrix(); birds.setMatrixAt(i, dummy.matrix); }); if (birds) birds.instanceMatrix.needsUpdate = true;
  if (birds) birds.visible = SKY.night < 0.8;   /* the birds go to roost at night; their voices are part of the sound of the place now, and keep the hours birds keep (see the sound) */
  // the men on the firing line beside you take their shots
  if (((game.stage === 'range' && game.cp === 1) || (inCamp() && DAY.block === 'range')) && mode === 'play' && (mfireT -= dt) < 0) { mfireT = 0.45 + Math.random() * 1.3; const m = mates[Math.random() * mates.length | 0]; if (m.mode === 'aim') { mflash.position.set(m.x - 1.2, heightAt(m.x, m.z) + 1.5, m.z - 0.1); mflash.visible = true; mflashT = 0.07; sfx.far(m); } }
  if (mflashT > 0 && (mflashT -= dt) <= 0) mflash.visible = false;
}

let trackS = -16, trackV = 0, hbT = 0, downT = 0, lastPace = '', lastCant = '';   // trackS: where you are along the trail (metres from the gate; negative inside camp)
let stamShowT = 0;
function update(dt) {
  pollPad(); convoTick(); if (mode === 'order' || mode === 'talk') { music.update(); return; }   // an orders slip is up: the whole game holds still until it is acknowledged (Troy, 22 Dec: "the game should pause while you have an order in front of you"). The clock, the men, every stopwatch and everything due "a little later" wait with it
  time.value += dt; game.time += dt; music.update(); updateLife(dt); washTick(dt); rpgTick(dt);
  for (let i = timers.length - 1; i >= 0; i--) if (timers[i].t <= game.time) timers.splice(i, 1)[0].fn();
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').style.opacity = 0;
  if (subT > 0 && (subT -= dt) <= 0) $('sub').style.opacity = 0; orderTick(); if (mode === 'scene') sceneTick(dt);
  for (const d of doors) { d.a = lerp(d.a, d.open ? 1 : 0, 1 - Math.exp(-dt * 7)); d.pivot.rotation.y = (d.yaw0 || 0) + (d.swing || -1) * d.a * (Math.PI / 2 - 0.08); }
  lockTick(dt); menSteps(dt); if (home.lid) home.lid.rotation.x = lerp(home.lid.rotation.x, mode === 'chest' && !chestKit ? -home.lidDir * 1.25 : 0, 1 - Math.exp(-dt * 8));
  if (mode === 'sleep') updateSleep(dt); if (mode === 'play') dayTick(dt); skyTick(DAY.t, dt, camP); clockHud(); if (LOOK) { lookStep(dt); arenaStep(dt); }
  if (mapCv && (mode === 'play' || mode === 'chest') && (miniT -= dt) <= 0) { miniT = 0.07; drawMap($('mini').getContext('2d'), 280, player.x, player.z, 62, true); if (bigOpen) drawMap($('big').getContext('2d'), 900, 0, -112, 262, false); }
  if (mode === 'play') findFocus(); else if (focus) { focus = null; $('prompt').style.opacity = 0; }
  if (mode === 'play') {
    const p = player, downed = p.down > 0, aimK = lerp(1, 0.42, game.ads) * arenaAimK();   /* (in the combat arena the look slows as the sights cross a man: 19-arena.js) */
    if (!downed) { p.yaw -= (look.x * Math.abs(look.x) * 2.6 + padS.rx * Math.abs(padS.rx) * 3.0) * aimK * dt; p.pitch = clamp(p.pitch - (look.y * Math.abs(look.y) * 1.7 + padS.ry * Math.abs(padS.ry) * 2.0) * aimK * dt, -1.3, 1.3); }
    // under the wire you stay down whether you mean to or not
    let under = false; for (const s of solids) if (s[4] > 0.5 && p.x > s[0] - 0.34 && p.x < s[1] + 0.34 && p.z > s[2] - 0.34 && p.z < s[3] + 0.34 && p.y + 1.78 > s[4] && p.y + 1.0 <= s[4]) under = true;
    lowStep(dt); const low = p.crouch || under, head = p.prone ? MOVE.proneHead : low ? 1.0 : 1.78;
    /* Sitting down or getting up, your view glides to its new place and height instead of jumping there, in about the time the men take. */
    if (p.seat !== glide.seat) { glide.seat = p.seat; if (glide.lx != null && Math.hypot(p.x - glide.lx, p.z - glide.lz) < 3) { glide.x = glide.lx - p.x; glide.z = glide.lz - p.z; glide.yaw = Math.atan2(Math.sin(glide.lyaw - p.yaw), Math.cos(glide.lyaw - p.yaw)); glide.k = 1; } }
    glide.k = Math.max(0, glide.k - dt / 0.75); glide.lx = p.x; glide.lz = p.z; glide.lyaw = p.yaw;
    if (p.rise > 0) p.rise -= dt;   // getting up off his bunk on the first morning: slower than straightening from a crouch
    p.eye = lerp(p.eye, downed ? 0.32 : p.seat ? 1.17 : p.prone ? MOVE.proneEye : low ? 0.95 : 1.68, 1 - Math.exp(-dt * (downed ? 5 : glide.k > 0 ? 3.4 : p.rise > 0 ? 2.6 : p.prone || p.eye < 0.8 ? 5.5 : 12)));   /* (down on to his stomach and up off it take longer than a crouch) */
    let fx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x + padS.lx, fz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y - padS.ly;
    if (downed || p.seat) fx = fz = 0;
    const ml = Math.hypot(fx, fz), moving = ml > 0.18, joyMag = Math.hypot(joy.x, joy.y), padMag = Math.hypot(padS.lx, padS.ly); if (moving) { fx /= ml; fz /= ml; } else fx = fz = 0;
    const sn = Math.sin(p.yaw), cs = Math.cos(p.yaw), dx = fx * cs - fz * sn, dz = -fx * sn - fz * cs;
    if (sprintOn && (game.ads >= 0.3 ? !perk('hold') : !moving || fz <= 0 || low)) { if ((sprintIdle += dt) > 0.35) setSprint(false); } else sprintIdle = 0;   // a sprint switched on by the button or a click of the stick ends when you stop, crouch or aim...
    if (sprintOn && p.stamina <= 1) setSprint(false);   // ...or when you are spent: it never runs you into the red by itself (holding the key still can)
    const sprint = (keys.ShiftLeft || keys.ShiftRight || padS.run || sprintOn) && moving && fz > 0 && !low && p.grounded && game.ads < 0.3;   // pushing the stick all the way is a jog, which costs nothing
    const breath = !!(game.rifle && game.ads > 0.7 && p.stamina > 0 && !downed && (keys.ShiftLeft || keys.ShiftRight || padS.run || sprintOn) && perk('hold')); if (breath !== game.breath) { game.breath = breath; if (breath) sfx.inhale(); } if (breath) { p.stamina = Math.max(0, p.stamina - 9 * dt); p.sinceSprint = 0; }   /* Hold your breath: the run button, while aiming, steadies the shot and spends stamina */
    const redlining = sprint && p.stamina <= 0, strolling = !(keys.KeyW || keys.ArrowUp) && ((joyMag > 0.18 && joyMag < 0.55) || (padMag > 0.18 && padMag < 0.55)), inside = floorAt(p.x, p.z) > -1e8;
    p.sprinting = sprint;
    let speed = p.prone ? MOVE.crawl * smooth(0.5, 0.36, p.eye) : low ? 1.9 : sprint ? (redlining ? 6.1 : 7.6) : game.ads > 0.5 ? (perk('aimwalk') ? 3.6 : 2.4) : strolling ? 3.4 : inside ? 3.6 : 5.2;   // crouch, sprint, in the red, aiming, walk, indoors, jog
    if (moving && p.grounded) { const dh = heightAt(p.x + dx, p.z + dz) - heightAt(p.x, p.z), easy = dh > 0 && perk('hills'); speed *= clamp(1 - dh * (easy ? 0.375 : 0.75), easy ? 0.79 : 0.58, 1.12); }
    if (sprint) { if (p.stamina > 0) { p.stamina = Math.max(0, p.stamina - 11.5 * (perk('legs') ? 0.85 : 1) * dt); if (p.stamina <= 0) { game.spentCount++; say(game.stage === 'range' ? 'Sgt. Hale' : 'Sgt. Whitlock', `You\u2019re in the red, sir. Ease off${hasCanteen() && game.water > 0 ? (TOUCH ? ' or take a drink' : ' or take a drink with Q') : ''}, or you\u2019ll go down.`, 4); } } p.sinceSprint = 0; }
    else { p.sinceSprint += dt; if (p.sinceSprint > (perk('wind') ? 0.35 : 0.7)) p.stamina = Math.min(p.maxSt, p.stamina + (!moving ? (perk('still') ? 36.4 : 26) : strolling || low ? 15 : 5) * p.regenMul * spiritRegen() * dt); }
    // running on empty: the red builds, and if it fills you go down
    if (redlining && !downed) { p.red = Math.min(1, p.red + dt / (perk('push') ? 9 : 4.5)); if (p.red >= 1) { p.down = p.downT = perk('up') ? 2.1 : 4.2; p.red = 0.35; game.collapses++; game.legClean = false; p.crouch = false; say('Sgt. Whitlock', pick(['Lieutenant is down! Give him air!', 'Man down! Easy, sir. Breathe.', 'He\u2019s out. Hold up, platoon!']), 4); } }
    else p.red = Math.max(0, p.red - dt / (moving ? 7 : 3.5));
    if (downed) { p.down -= dt; p.vx = p.vz = 0; if (p.down <= 0) { p.stamina = p.maxSt * (perk('up') ? 0.6 : 0.4); say('Sgt. Whitlock', 'Get up, sir. Take it slow from here.', 3.5); } }
    if (p.red > 0.04 && (hbT -= dt) <= 0) { hbT = lerp(0.78, 0.34, p.red); tone(62, 0.1, 0.18 + 0.4 * p.red); tone(52, 0.13, 0.12 + 0.3 * p.red, 'sine', 0.13); if (p.red > 0.3) burst(520, 0.7, 0.28, 0.1 * p.red, 'bandpass', 0.2); }
    if (game.drinkT > 0) { game.drinkT -= dt; p.stamina = Math.min(p.maxSt, p.stamina + (game.drinkRate || 38) * dt); p.red = Math.max(0, p.red - dt * 0.5); }
    // Weight (29 Dec; the Movement ticket: "Lt. Mercer: weight when he starts and stops"). He used to be at any speed a fifth of a second after the stick moved and stopped
    // dead as fast, from a walk or a flat sprint alike: a camera on a rail. A man gathers speed over a few steps, more slowly the faster he is already going, and takes a
    // step or two to stop. The WAY he is heading still follows the stick at once (that is aim and control, and must not lag); only how FAST he is going has weight.
    // Backing up and stepping sideways are slower than going forward, as they are on legs. The numbers are in MOVE (10-player.js).
    if (moving && p.grounded) speed *= fz < -0.3 ? lerp(MOVE.side, MOVE.back, clamp((-fz - 0.3) / 0.6, 0, 1)) : lerp(1, MOVE.side, clamp(Math.abs(fx) * 1.4 - 0.4, 0, 1));
    { const acc = 1 - Math.exp(-dt * (p.grounded ? 11 : 2)), v0 = Math.hypot(p.vx, p.vz); let ex = lerp(p.vx, moving ? dx * speed : 0, acc), ez = lerp(p.vz, moving ? dz * speed : 0, acc);
      if (p.grounded) { const vE = Math.hypot(ex, ez), v1 = clamp(vE, v0 - MOVE.stop * dt, v0 + (v0 > MOVE.jog ? MOVE.gainFast : low ? MOVE.gainLow : MOVE.gain) * dt); if (vE > 1e-5) { ex *= v1 / vE; ez *= v1 / vE; } }
      p.vx = ex; p.vz = ez; }
    // What his head does with it: it dips a little as he drives off, rocks back as he checks, tips a little into a sidestep. All of it small, in time with the body, and
    // none of it while he aims (looked up first: view movement the player did not ask for is what makes people ill, so it is slight and can be scaled by MOVE.head).
    { const fs = -p.vx * sn - p.vz * cs, ls = p.vx * cs - p.vz * sn, af = dt > 0 ? (fs - (p.fs0 || 0)) / dt : 0, calm = (1 - game.ads) * MOVE.head * (downed || p.seat ? 0 : 1); p.fs0 = fs;
      p.lean = lerp(p.lean || 0, clamp(-af * 0.0011, -0.016, 0.018) * calm, 1 - Math.exp(-dt * 9)); p.roll = lerp(p.roll || 0, clamp(-ls / 5.2, -1, 1) * 0.013 * calm, 1 - Math.exp(-dt * 7)); }
    if (p.prone && (keys.Space || padS.jump)) p.prone = false;   /* (jump, lying: he gets up to a crouch) */
    if ((keys.Space || padS.jump) && p.grounded && !low && !downed && !p.seat && p.stamina > 4) { p.vy = 5.3; p.grounded = false; p.stamina -= 4; p.sinceSprint = 0; }
    let nx = p.x + p.vx * dt, nz = p.z + p.vz * dt;
    const gx = (nx / 6) | 0, gz = (nz / 6) | 0, r = 0.36;   // bump into trunks and boulders
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const t of trunkGrid.get((gx + a) + ',' + (gz + b)) || []) { const ddx = nx - t.x, ddz = nz - t.z, d = Math.hypot(ddx, ddz), min = t.r + 0.38; if (d < min && d > 1e-4) { nx = t.x + ddx / d * min; nz = t.z + ddz / d * min; } }
    const out = (x0, x1, z0, z1) => { if (nx > x0 - r && nx < x1 + r && nz > z0 - r && nz < z1 + r) { const a = nx - (x0 - r), b = (x1 + r) - nx, c = nz - (z0 - r), d = (z1 + r) - nz, m = Math.min(a, b, c, d); if (m === a) nx = x0 - r; else if (m === b) nx = x1 + r; else if (m === c) nz = z0 - r; else nz = z1 + r; } };
    for (const [x0, x1, z0, z1] of boxes) out(x0, x1, z0, z1);
    for (const [x0, x1, z0, z1, y0, y1] of solids) if (p.y < y1 - 0.35 && p.y + head > y0) out(x0, x1, z0, z1);   // things with a height: over them, under them, or not at all
    for (const o of men) { if ((o.mate && game.stage === 'course') || !o.o.visible) continue; const ddx = nx - o.x, ddz = nz - o.z, d = Math.hypot(ddx, ddz); if (d < 0.62 && d > 1e-4 && Math.abs(p.y - heightAt(o.x, o.z) - o.lift) < 1.6) { nx = o.x + ddx / d * 0.62; nz = o.z + ddz / d * 0.62; } }
    for (const m of movers) { if (m.wait > 0) continue; for (const o of [-2.4, 0, 2.4]) { const ddx = nx - (m.x + m.dir * o), ddz = nz - (20 + m.dir * 1.6), d = Math.hypot(ddx, ddz); if (d < 1.75 && d > 1e-4) { nx += ddx / d * (1.75 - d); nz += ddz / d * (1.75 - d); } } }
    nx = clamp(nx, -EDGE, EDGE); nz = clamp(nz, -EDGE, EDGE);
    p.x = nx; p.z = nz; const hs = Math.hypot(p.vx, p.vz), bob0 = p.bob; p.bob += dt * Math.PI * stepRate(hs);   // half a turn of the bob is one step: the head, the rifle and the sound of the boot all keep the one time
    const gy = Math.max(heightAt(p.x, p.z), floorAt(p.x, p.z), topAt(p.x, p.z, p.y + 0.02));
    if (p.grounded) { if (gy < p.y - 0.45) p.grounded = false; else p.y = lerp(p.y, gy, 1 - Math.exp(-dt * 14)); }
    if (!p.grounded) { p.vy -= 15 * dt; p.y += p.vy * dt; if (p.y <= gy) { const hit = -p.vy; p.y = gy; p.vy = 0; p.grounded = true; if (hit > 2) { p.dipV = (p.dipV || 0) - clamp(hit * 0.2, 0, 2) * MOVE.head; (inside ? sfx.board : sfx.step)(true); } } }   // (29 Dec: coming down, his knees take it: the view sinks and comes back up, more from higher, and both boots are heard)
    { const k = 130, c = 15; p.dipV = (p.dipV || 0) + (-k * (p.dip || 0) - c * (p.dipV || 0)) * dt; p.dip = clamp((p.dip || 0) + p.dipV * dt, -0.16, 0.03); }
    if (p.grounded && !p.prone && hs > 0.6 && Math.floor(bob0 / Math.PI - STEP_AT) !== Math.floor(p.bob / Math.PI - STEP_AT)) (inside ? sfx.board : sfx.step)(hs > 5.5, hs);   // the boot lands just as the head comes to the bottom of its bob
    // the rifle
    game.cool = Math.max(0, game.cool - dt);
    if (game.reload > 0) { game.reload -= dt; if (game.reload <= 0) { const n = Math.min(8 - game.clip, game.reserve); game.clip += n; game.reserve -= n; updateAmmo(); } }
    game.ads = lerp(game.ads, (game.wantAds || padS.ads) && game.rifle && (game.reload <= 0 || perk('eyes')) && !downed ? 1 : 0, 1 - Math.exp(-dt * (perk('snap') ? 21 : 14)));
    game.aimT = game.ads > 0.9 ? (game.aimT || 0) + dt : 0; { const word = game.breath ? 'Holding breath' : game.aimT >= 2 && perk('patient') ? 'Steady aim' : ''; if (word !== game.perkWord) { game.perkWord = word; $('perkV').textContent = word; if (word === 'Steady aim') tone(990, 0.05, 0.035, 'sine'); } }   /* a perk that is working says so by the stamina bar */
    p.recoil = lerp(p.recoil, 0, 1 - Math.exp(-dt * 9));
    // where you are on the mountain, for the platoon to keep station on
    const [td, ti] = p.z > -38 && Math.abs(p.x) < 30 ? [0, -1] : nearTrail(p.x, p.z), ns = ti < 0 ? -(p.z + 38) : td < 30 ? ti * SEGLEN : trackS; trackV = lerp(trackV, (ns - trackS) / Math.max(dt, 1e-3), 1 - Math.exp(-dt * 4)); trackS = ns;
    if (game.running) { game.t += dt; $('timerV').textContent = fmt(game.t); $('timer').classList.toggle('late', game.t > game.pass); }
    // the day's events
    const near = (o, d) => Math.hypot(p.x - o.x, p.z - o.z) < d, cap = cadre.rourke, st = game.stage;
    if (st === 'run') {
      if (game.cp === 0 && game.brief === 0 && near(cap, 7.5)) { game.brief = 1; game.briefAt = game.time; say('Capt. Rourke', line('gate'), 6.5); }
      if (near(runCPs[game.cp], game.cp === 4 ? 4.2 : 5.2)) advance();
    } else if (st === 'penalty') { if (near(penCPs[game.cp], 5.2)) advance(); }
    else if (st === 'course') {
      if (game.cp === 0 && !game.courseOpen && game.brief === 0 && capt.idle() && near(cap, 10)) {   // the captain briefs the platoon, then runs the course himself to show how it is done
        game.brief = 1; beacon.visible = false; setObjective('Obstacle Course', 'Listen to the captain');
        const T = seq([['Capt. Rourke', line('brief'), 6], ['Capt. Rourke', 'Watch. I\u2019ll show you once.', 3.5]]), id = game.seq;
        after(T, () => { if (game.seq === id && game.stage === 'course') { game.brief = 2; capt.go([[50.6, CZ], [148, CZ], [148.6, CZ + 5.4]], 6.4); setObjective('Obstacle Course', 'Watch the captain run the course'); } });
      }
      if (game.brief === 2 && game.cp === 0) {
        const NARR = [[57, `Hurdles. Over them, never around. ${TOUCH ? 'Jump button.' : 'Space to jump.'}`], [86, `The wire. Get low and stay low${TOUCH ? ' with the Crouch button' : ' with C'}.`], [107, 'The wall. Hit it running and jump early.'], [118, 'The log. Slow is smooth. Fall in the mud and you start it again.'], [146.5, 'That\u2019s the standard, Dog Company. Meet it.']];
        if (game.demoStep < NARR.length && cap.x > NARR[game.demoStep][0]) { say('Capt. Rourke', NARR[game.demoStep][1], 4.5); game.demoStep++; if (game.demoStep === 2) { game.courseOpen = true; setObjective('Obstacle Course', 'Your turn. Start at the gate when ready.'); placeBeacon(courseCPs[0]); } }
      }
      if ((game.cp > 0 || game.courseOpen) && near(courseCPs[game.cp], 3.2)) advance();
      if (game.stage === 'course' && game.cp > 0 && p.grounded && p.y < 0.3 && p.x > 121 && p.x < 135 && Math.abs(p.z - CZ) < 3.1) { p.x = 118; p.z = CZ; p.vx = p.vz = 0; game.mud++; say('Cpl. Baines', line('mud'), 4); }
    } else if (st === 'range' && game.cp === 0 && game.brief === 0 && near({ x: RXO - 44.6, z: RZ }, 3.6)) {
      game.brief = 1; beacon.visible = false; setObjective('Rifle Range', 'Pick up your rifle from the sandbags');
      say('S/Sgt. Tolliver', `Your rifle is against the bags, sir. M1, .30 caliber, eight rounds. Look at it and ${TOUCH ? 'tap the amber button' : 'press E'} to pick it up.`, 7);
    } else if (st === 'roam' && game.rifle) { if (targets.every(t => !t.up)) { if ((downT += dt) > 3) { downT = 0; for (const t of targets) t.up = true; } } else downT = 0; }
    // the stamina bar, the canteen, the red at the edge of your sight, the blackout
    $('stamBar').style.width = Math.round(150 * p.maxSt / 100) + 'px'; $('stamFill').style.width = (p.red > 0.02 ? 100 : 100 * p.stamina / p.maxSt).toFixed(1) + '%'; $('stam').classList.toggle('low', p.stamina <= 0.5 || p.red > 0.02);
    { const busy = p.stamina < p.maxSt - 0.5 || p.red > 0.02 || game.drinkT > 0 || game.breath; stamShowT = busy ? 1.6 : Math.max(0, stamShowT - dt); $('stam').classList.toggle('idle', stamShowT <= 0); }   // the stamina bar and the canteen are only on screen while they are in use: running, winded, drinking, and for a moment after (Troy: it should only show when sprinting)
    const pace = downed ? 'Stamina \u00B7 down' : p.red > 0.02 ? 'Stamina \u00B7 in the red' : p.sprinting ? 'Stamina \u00B7 sprint' : hs > 4.4 ? 'Stamina \u00B7 jog' : 'Stamina'; if (pace !== lastPace) $('stamK').textContent = lastPace = pace;
    const cant = hasCanteen() ? 'Canteen ' + '\u25CF'.repeat(game.water) + '\u25CB'.repeat(3 - game.water) : 'Canteen in footlocker'; if (cant !== lastCant) $('cant').textContent = lastCant = cant;
    $('tired').style.opacity = p.stamina < 30 ? ((30 - p.stamina) / 60).toFixed(2) : 0;
    $('red').style.opacity = clamp(p.red * (0.75 + 0.25 * Math.sin(time.value * 9)), 0, 1).toFixed(3); $('black').style.opacity = downed ? clamp(Math.min(4.2 - p.down, p.down) * 1.6, 0, 0.92).toFixed(3) : 0;
    $('cross').style.opacity = lerp(0.8, 0, game.ads).toFixed(2); $('cross').classList.toggle('on', !!focus);
    touchKit();
  }
  if (player.seat) { player.x = player.seat.x; player.z = player.seat.z; }   // at table you stay in your seat, whatever the bench's edges think
  if (!SPEEDOFF.menStill) updateMen(dt);   // (the speed test can hold the men still, to tell what moving them costs from what drawing them costs)
}
const homeTag = document.createElement('div'); homeTag.className = 'ntag hidden'; homeTag.textContent = 'Your bunk'; $('tags').appendChild(homeTag);
const tagPool = Array.from({ length: 6 }, () => { const d = document.createElement('div'); d.className = 'ntag hidden'; $('tags').appendChild(d); return d; });
function render() {
  if (mode === 'sheet') return sheetRender();   /* the player screen: the world waits, and Lt. Mercer stands in its place */
  const p = player, hs = Math.hypot(p.vx, p.vz);
  if (mode === 'menu' && !TEST) { const a = time.value * 0.05; camera.position.set(-7 + Math.sin(a) * 2.5, 2.3, -14); camera.rotation.set(0.07, -0.32 + Math.sin(a * 1.3) * 0.1, 0); }
  else { const k = Math.min(1, hs / 3) * (p.grounded ? 1 : 0) * (1 - game.ads * 0.7), dn = p.down > 0 ? Math.min(1, ((p.downT || 4.2) - p.down) * 2.5, p.down * 2.5) : 0; const ge = smooth(0, 1, glide.k); camera.position.set(p.x + glide.x * ge, p.y + p.eye + Math.sin(p.bob * 2) * 0.03 * k + (p.dip || 0), p.z + glide.z * ge); camera.rotation.set((p.pitch + p.recoil + (p.lean || 0)) * (1 - dn) + 0.5 * dn, p.yaw + glide.yaw * ge, Math.sin(p.bob) * 0.005 * k + (p.roll || 0) * (1 - dn) + 0.5 * dn); }   /* (lean, roll, dip: the weight of his own body, see MOVE) */
  const sprinting = p.sprinting && hs > 4, fov = lerp(sprinting ? 73 : 68, perk('eye') ? 27.7 : 36, game.ads); if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = lerp(camera.fov, fov, 0.16); camera.updateProjectionMatrix(); }
  if (gun) { gun.visible = game.rifle && mode !== 'menu';   // the rifle: at the hip, up to the eye, kicking, reloading
    const rl = game.reload > 0 ? Math.sin(Math.min(1, ((game.reloadT || 2.1) - game.reload) / (game.reloadT || 2.1)) * Math.PI) : 0, bobAmp = p.grounded ? Math.min(hs, 8) * 0.0075 : 0, sway = 1 - game.ads * 0.85;
    gunKick.z = lerp(gunKick.z, 0, 0.2); gunKick.rot = lerp(gunKick.rot, 0, 0.18);
    gun.position.set(lerp(GUN_HIP.x, 0, game.ads) + Math.sin(p.bob) * bobAmp * 0.5 * sway, lerp(GUN_HIP.y, -SIGHT_Y * 0.9, game.ads) - rl * 0.16 + Math.abs(Math.cos(p.bob)) * bobAmp * 0.5 * sway - (sprinting ? 0.05 : 0), lerp(GUN_HIP.z, -0.23, game.ads) + gunKick.z);   // (aiming, the rear sight is a hand's breadth from the eye, as it is on the rifle: it was held further off and the sights were small on the screen)
    gun.rotation.set(gunKick.rot + rl * 0.5 - (sprinting ? 0.25 : 0) + lerp(GUN_HIP.up, 0, game.ads), lerp(GUN_HIP.yaw, 0, game.ads) + (sprinting ? 0.5 : 0) * (1 - game.ads), rl * 0.5 + lerp(GUN_HIP.roll, 0, game.ads)); gunHandsPose(); }
  if (mode === 'scene') sceneCam();
  camera.updateMatrixWorld(); camP.copy(camera.position);
  followShadow(camP, LIGHT); farShadowDraw();
  updateGrass(camP.x, camP.z);
  updateForest(camera);
  sunVU.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
  // the marker over the objective, and name tags over the men standing close in front of you
  const mk = $('mark');
  if (beacon.visible && mode === 'play') {
    tmpV.set(beacon.position.x, beacon.position.y + 3.2, beacon.position.z); const dist = Math.hypot(beacon.position.x - p.x, beacon.position.z - p.z); tmpV.project(camera); const behind = tmpV.z > 1; let sx = tmpV.x, sy = tmpV.y; if (behind) { sx = -sx; sy = -1; }
    mk.style.left = clamp((sx * 0.5 + 0.5) * innerWidth, 40, innerWidth - 40) + 'px'; mk.style.top = clamp((-sy * 0.5 + 0.5) * innerHeight, 110, innerHeight - (TOUCH ? (innerHeight > innerWidth ? 270 : 150) : 90)) + 'px'; $('markV').textContent = Math.round(dist) + ' m'; mk.classList.toggle('hidden', dist < 6);
  } else mk.classList.add('hidden');
  let nt = 0;
  if (mode === 'play') for (const s of men) {
    if (!s.name || !s.o.visible || nt >= 6 || Math.hypot(s.x - p.x, s.z - p.z) > 4.6) continue;
    tmpV.set(s.x, heightAt(s.x, s.z) + s.lift + (s.mode === 'crawl' ? 0.8 : 2.04), s.z).project(camera); if (tmpV.z > 1 || Math.abs(tmpV.x) > 1.05 || Math.abs(tmpV.y) > 1.05) continue;
    const el = tagPool[nt++]; if (el.textContent !== s.name) el.textContent = s.name; el.style.left = (tmpV.x * 0.5 + 0.5) * innerWidth + 'px'; el.style.top = (-tmpV.y * 0.5 + 0.5) * innerHeight + 'px'; el.classList.remove('hidden');
  }
  for (; nt < 6; nt++) tagPool[nt].classList.add('hidden');
  { const h = home.bed, t = homeTag; let on = false;   // your own bunk is labelled when you are in the room with it
    if (h && mode === 'play' && Math.hypot(h.x - p.x, h.z - p.z) < 9 && Math.abs(floorAt(p.x, p.z) - floorAt(h.x, h.z)) < 0.5) { tmpV.set(h.x, floorAt(h.x, h.z) + 1.05, h.z).project(camera); if (tmpV.z < 1 && Math.abs(tmpV.x) < 0.96 && Math.abs(tmpV.y) < 0.92) { on = true; t.style.left = (tmpV.x * 0.5 + 0.5) * innerWidth + 'px'; t.style.top = (-tmpV.y * 0.5 + 0.5) * innerHeight + 'px'; } }
    t.classList.toggle('hidden', !on); }
  hlTick();
  RENDERS++; if (SPEEDOFF.men) for (const m of men) m.o.visible = false;
  DRAWING = true;   // while the picture is drawn the engine walks every object in the scene; men out of sight are left out of that walk (see the men)
  try { if (composer && !SPEEDOFF.post) { grade.uniforms.uTime.value = time.value % 10; composer.render(); } else renderer.render(scene, camera); } finally { DRAWING = false; }
}

// the dawn sky is a high-dynamic-range photograph, stored as two ordinary images: colour and brightness exponent
async function loadSky() {
  const px = async (url) => { const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not load ' + url)); i.src = url; }); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height); };
  const [a, e] = await Promise.all([px('sky_rgb.png'), px('sky_e.png')]), w = a.width, h = a.height, data = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { const s = Math.pow(2, e.data[i * 4] - 128) / 255; data[i * 4] = a.data[i * 4] * s; data[i * 4 + 1] = a.data[i * 4 + 1] * s; data[i * 4 + 2] = a.data[i * 4 + 2] * s; data[i * 4 + 3] = 1; }
  return { image: { data, width: w, height: h } };
}

// models ship as glTF JSON; the geometry inside is unpacked here and handed to the loader in one piece
async function loadModel(gl, url) {
  const json = await (await fetch(url)).json(), b64 = json.buffers[0].uri.split(',')[1]; delete json.buffers[0].uri;
  const raw = atob(b64), bin = new Uint8Array(Math.ceil(raw.length / 4) * 4); for (let i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i);
  let txt = new TextEncoder().encode(JSON.stringify(json)); if (txt.length % 4) { const t = new Uint8Array(Math.ceil(txt.length / 4) * 4).fill(32); t.set(txt); txt = t; }
  const glb = new Uint8Array(12 + 8 + txt.length + 8 + bin.length), dv = new DataView(glb.buffer);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, glb.length, true);
  dv.setUint32(12, txt.length, true); dv.setUint32(16, 0x4E4F534A, true); glb.set(txt, 20);
  dv.setUint32(20 + txt.length, bin.length, true); dv.setUint32(24 + txt.length, 0x004E4942, true); glb.set(bin, 28 + txt.length);
  return new Promise((res, rej) => gl.parse(glb.buffer, '', res, rej));
}

