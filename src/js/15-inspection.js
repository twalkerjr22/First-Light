// ---------- the hut inspection ----------
// On an inspection day Capt. Rourke walks the lieutenant's hut at 1430. Sgt. Whitlock warns you in the morning; at 1300 the platoon goes to its huts and stands by its
// bunks, and you have until the captain comes to find what is wrong and have it put right: do it yourself, tell the man whose bunk it is, or send Whitlock to the far end.
// Then the captain walks the aisle, on the clock and in front of you (it is not a film), stops at whatever is still wrong, and gives his verdict at the door.
// First version (Troy, 22 Dec: "simple faults first"): five plain faults. Nothing hidden, no bottle, and failing costs the platoon its evening, not yet a run up the mountain.
const INSP = { phase: '', faults: [], stops: [], si: 0, step: '', wait: 0, found: 0, absent: false, face: null, wl: null, ready: false, forced: false, coming: false, confined: false, tipped: false, you: 0 };
const INSP_CALL = 780, INSP_AT = 870;   // to the huts at 1300; the captain at 1430
const inspDay = () => inCamp() && (INSP.forced || (!LOOK && (save.day || 1) % 2 === 0));   // every other day at Toccoa: days two and four
const inspDue = b => b === 'drill' && inspDay() && !rpgDay().insp;
const inspHolds = b => (b === 'drill' && (INSP.phase === 'prep' || INSP.phase === 'walk')) || (b === 'free' && !!INSP.run);
const myHut = () => home.post && home.post.hut, inHut = (x, z, h = myHut()) => !!h && Math.abs(x - h.c[0]) < 8.9 && Math.abs(z - h.c[1]) < h.hw - 0.05;
const lastName = n => n.replace(/^\S+\s+/, '');
// what can be wrong. Each: what you do about it yourself, what you tell the man, what the captain says when he finds it, and the note when it is put right
const FAULT = {
  blanket: { fix: n => `Make ${n}'s bunk`, tell: 'make your bunk', rk: n => `${n}. This bunk isn\u2019t made.`, done: 'Bunk made' },
  gear: { fix: n => `Stow the gear on ${n}'s bunk`, tell: 'stow your gear', rk: n => `Equipment on the bed, ${n}. It has a place. This isn\u2019t it.`, done: 'Gear stowed' },
  boots: { fix: n => `Put ${n}'s boots away`, tell: 'put your boots away', rk: n => `${n}. Boots go under the bunk, not in my aisle.`, done: 'Boots put away' },
  locker: { tell: 'square away your footlocker', rk: n => `Look at this footlocker, ${n}. Nothing in it is where it belongs.`, done: 'Footlocker squared away' },   // not seen from the aisle: the lid has to come up
  butts: { fix: () => 'Pick up the cigarette ends', tell: 'pick up those cigarette ends', rk: n => `Cigarette ends on my floor. Yours, ${n}?`, done: 'Floor swept' },
};
const FAULT_OF = { 'Pvt. Oyler': 'blanket', 'Pvt. Brennan': 'gear', 'Pvt. Avery': 'boots', 'Pvt. Rudd': 'butts', 'Pfc. Novak': 'locker', 'Pvt. Castellano': 'gear', 'Pvt. Hollis': 'boots' };   // dealt by who the men are: the griper's bed, the talker's kit, the kid's boots, the hard case's cigarettes, the fixer's footlocker
const FAULT_SAY = { 'Pvt. Oyler': 'It was made, sir. It came unmade.', 'Pvt. Brennan': 'Right away, sir. I was just gettin\u2019 to it.', 'Pvt. Avery': 'Yes, sir! Sorry, sir!', 'Pvt. Rudd': 'Sir.', 'Pfc. Novak': 'Consider it done, Lieutenant.', 'Pvt. Castellano': 'Yes, sir. My mistake.', 'Pvt. Hollis': 'Yes, sir.', 'Pvt. Lindqvist': 'Won\u2019t happen twice, sir.' };
function inspShape(kind, s) {   // the fault itself, built bold enough to be seen from the aisle
  const e = s.e, x = s.x, z = s.z, y = s.y, fy = s.fy, K = 0x5f6440;
  if (kind === 'blanket') {   // thrown back in a heap, one end trailing off the bunk toward the aisle, the pillow knocked crooked
    put(cbox(0.72, 0.17, 0.66, 0.06), K, x + 0.05, y + 0.14, z - e * 0.05, 0.42, { rz: 0.07, lo: 0.8, hi: 1.12, jit: 0.2 }); put(cbox(0.5, 0.13, 0.5, 0.05), 0x6a6f49, x - 0.12, y + 0.24, z + e * 0.2, -0.5, { rz: -0.1, lo: 0.85, hi: 1.12, jit: 0.2 });
    put(cbox(0.56, 0.05, 0.62, 0.02), K, x - 0.08, y - 0.04, z + e * 0.93, 0.12, { rx: e * 1.05, lo: 0.78, hi: 1.05, jit: 0.18 }); put(cbox(0.4, 0.1, 0.27, 0.04), 0xe9e4d2, x + 0.16, y + 0.2, z - e * 0.5, 0.7, { rz: 0.25, lo: 0.85, hi: 1.05 });
    return { c: [x, y + 0.12, z], sz: [0.98, 0.5, 2.04] };
  }
  if (kind === 'gear') {   // his helmet, a haversack and his web belt left on the blanket
    put(new THREE.SphereGeometry(0.155, 10, 6, 0, 6.283, 0, 1.75), 0x3f4630, x - 0.14, y + 0.07, z + e * 0.42, 0, { lo: 0.75, hi: 1.25 }); put(cbox(0.36, 0.2, 0.28, 0.05), 0x8a7f55, x + 0.14, y + 0.15, z + e * 0.02, 0.3, { lo: 0.82, hi: 1.08, jit: 0.12 }); put(bx(0.3, 0.012, 0.09), 0x6d6644, x + 0.14, y + 0.256, z + e * 0.02, 0.3);
    put(bx(0.62, 0.035, 0.07), 0x9a9066, x + 0.02, y + 0.07, z - e * 0.36, 0.5, flat(1)); put(cyl(0.05, 0.05, 0.14, 8), 0x55603a, x - 0.2, y + 0.12, z - e * 0.3, 0, { lo: 0.8, hi: 1.2 });
    return { c: [x, y + 0.14, z], sz: [0.98, 0.42, 2.04] };
  }
  if (kind === 'boots') {   // kicked off in the aisle in front of his footlocker, one on its side
    const bz = s.lz + e * 0.52, boot = (bxp, ry, down) => { put(cbox(0.12, 0.055, 0.31, 0.02), 0x2a1c12, bxp, fy + (down ? 0.07 : 0.03), bz, ry, down ? { rz: 1.45 } : {}); put(cbox(0.115, 0.1, 0.2, 0.03), 0x6b4425, bxp + (down ? 0.05 : 0), fy + (down ? 0.07 : 0.1), bz + Math.cos(ry) * 0.05, ry, down ? { rz: 1.45, lo: 0.8, hi: 1.1 } : { lo: 0.8, hi: 1.1 }); put(cyl(0.062, 0.058, 0.2, 8), 0x6b4425, bxp + (down ? 0.16 : 0), fy + (down ? 0.07 : 0.24), bz - Math.cos(ry) * 0.07, ry, down ? { rz: 1.45, lo: 0.8, hi: 1.12 } : { lo: 0.8, hi: 1.12 }); };
    boot(s.lx - 0.2, 0.5, false); boot(s.lx + 0.22, -0.9, true);
    return { c: [s.lx, fy + 0.16, bz], sz: [0.95, 0.38, 0.5] };
  }
  // cigarette ends: a tin used for an ashtray tipped on the boards by the bunk, ash spilled, the ends scattered
  const bxp = x + 1.2, bz = z + e * 1.5;   // at the aisle's edge, in front of the gap between two bunks put(cyl(0.26, 0.26, 0.008, 12), 0x2b2a27, bxp, fy + 0.006, bz, 0, flat(1)); put(cyl(0.06, 0.06, 0.1, 10), 0xb9b9ae, bxp + 0.16, fy + 0.062, bz + 0.05, 0.4, { rz: 1.5708, lo: 0.8, hi: 1.25 });
  for (let i = 0; i < 7; i++) { const a = hash(i * 5 + 1, 17) * 6.283, d = 0.06 + hash(i * 3 + 2, 29) * 0.26; put(bx(0.1, 0.03, 0.03), i % 3 ? 0xe8e2d0 : 0xc79b5a, bxp + Math.sin(a) * d, fy + 0.022, bz + Math.cos(a) * d, a * 2.3, flat(1.1)); }
  return { c: [bxp, fy + 0.1, bz], sz: [0.72, 0.26, 0.72] };
}
// the footlockers: whose one is, what its prompt says, what using it does
const lockerFault = L => INSP.faults.find(f => f.L === L && f.open);
function lockerOwner(L) { const f = INSP.faults.find(q => q.L === L); if (f) return f.m; if (INSP.bottle && INSP.bottle.L === L) return INSP.bottle.m; let own = null; sleepers.spots.forEach((s, k) => { if (Math.abs(s.x - L.x) < 0.1 && s.e === L.toward && (!own || !s.up)) own = mates[k]; }); return own; }
const bottleIn = L => INSP.bottle && INSP.bottle.L === L && INSP.bottle.state === 'hidden' && (INSP.phase === 'prep' || INSP.phase === 'walk');
function lockerLabel(L) { const o = lockerOwner(L), n = o ? lastName(o.name) + "'s" : 'the', f = lockerFault(L); return L.want && bottleIn(L) ? 'Pick up the bottle' : !L.want ? `Open ${n} footlocker` : f && !f.seen && !f.told && (INSP.phase === 'prep' || INSP.phase === 'walk') ? `Square away ${n} footlocker` : `Close ${n} footlocker`; }
function lockerUse(L) { const f = lockerFault(L); if (L.want && bottleIn(L)) return bottleCard(); if (!L.want) { L.want = 1; burst(260, 1.2, 0.09, 0.26, 'lowpass'); tone(170, 0.16, 0.035, 'sawtooth', 0.03); } else if (f && !f.seen && !f.told && (INSP.phase === 'prep' || INSP.phase === 'walk')) inspFix(f, true); else { L.want = 0; burst(220, 1.1, 0.07, 0.3, 'lowpass', 0.22); } }
function inspMake(c) {
  const f = { ...c, open: true, seen: false, told: 0 }; let box;
  if (c.kind === 'locker') { f.L = LOCKERS.find(L => Math.abs(L.x - c.s.x) < 0.1 && L.toward === c.s.e && !INSP.faults.some(q => q.L === L)); if (f.L) { f.L.jumbled = true; f.L.want = 0; f.L.k = 0.001; return f; } f.kind = c.kind = 'gear'; }   /* (a bunk with no footlocker of its own to open: his kit is on the bed) */ f.mesh = piece(() => { box = inspShape(c.kind, c.s); }); f.mesh.castShadow = true; scene.add(f.mesh);
  f.u = { x: box.c[0], z: box.c[2], reach: 1.95, when: () => f.open && !f.seen && !f.told && INSP.phase !== 'done', label: () => FAULT[c.kind].fix(lastName(c.m.name)), act: () => inspFix(f, true), hl: { c: box.c, s: box.sz } }; usables.push(f.u);
  return f;
}
function inspGone(f) { if (f.L) { f.L.jumbled = false; f.L.k = Math.min(f.L.k, 0.999); } if (f.mesh) { scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh = null; } const i = usables.indexOf(f.u); if (i >= 0) usables.splice(i, 1); }
function inspClear() { for (const f of INSP.faults) inspGone(f); INSP.faults.length = 0; for (const L of LOCKERS) L.want = 0; INSP.peekL = null; bottleGone(); INSP.bottle = null; }
function inspFix(f, byYou) { if (!f.open) return; f.open = false; inspGone(f); burst(900, 0.8, 0.16, 0.22, 'bandpass'); burst(2600, 0.7, 0.08, 0.1, 'highpass', 0.07); if (byYou) { INSP.you++; toast(FAULT[f.kind].done); } }
// ---------- the bottle of whiskey ----------
// On some inspections Pfc. Novak has a bottle under the shirts in his footlocker. Nobody can see it until that lid is lifted. Finding it puts the first real decision in
// the game to the lieutenant: turn him in (the captain thinks better of you; Novak is punished and trusts you less; the platoon hears of it) or cover for him (Novak trusts
// you more and the men see whose side you are on; the bottle is poured out and the captain never hears of it. Troy, 22 Dec: "don't put the whiskey bottle in my footlocker.
// Just assume that we trash it"). What covering costs is the captain's good opinion you could have had. Left where it is, the captain
// has an even chance of finding it himself, and then it counts against the hut and against you for missing it.
const bottleDay = () => INSP.forced || (save.day || 1) % 4 === 0;   // not at the first inspection, which teaches the walk; always from the look test's button
function bottleGone() { const B = INSP.bottle; if (B && B.mesh) { scene.remove(B.mesh); B.mesh.geometry.dispose(); B.mesh = null; B.L.extra = null; } }
function bottleDeal() {
  bottleGone(); INSP.bottle = null; if (!bottleDay()) return; const k = mates.findIndex(m => m.name === NOVAK), s = sleepers.spots[k]; if (!s) return;
  const L = LOCKERS.find(q => Math.abs(q.x - s.x) < 0.1 && q.toward === s.e); if (!L) return;
  const mesh = piece(() => {   // a pint lying on the folded shirts: brown glass, a paper label with nothing printed on it, a cork. Drawn bold
    put(cyl(0.05, 0.05, 0.2, 10), 0x7a3d10, 0.02, 0.185, 0.02, 0.5, { rz: 1.5708, lo: 0.7, hi: 1.5 }); put(cyl(0.02, 0.034, 0.08, 8), 0x7a3d10, 0.02 + Math.cos(0.5) * 0.14, 0.185, 0.02 - Math.sin(0.5) * 0.14, 0.5, { rz: 1.5708, lo: 0.7, hi: 1.5 }); put(cyl(0.022, 0.022, 0.03, 8), 0xc9a36a, 0.02 + Math.cos(0.5) * 0.19, 0.185, 0.02 - Math.sin(0.5) * 0.19, 0.5, { rz: 1.5708 });
    put(cyl(0.052, 0.052, 0.09, 10), 0xe6dcc0, 0.02 - Math.cos(0.5) * 0.02, 0.185, 0.02 + Math.sin(0.5) * 0.02, 0.5, { rz: 1.5708, lo: 0.9, hi: 1.05 }); });
  mesh.position.set(L.x, L.fy + 0.29, L.z); mesh.visible = L.k > 0.1; scene.add(mesh); L.extra = mesh; INSP.bottle = { L, m: mates[k], mesh, state: 'hidden' };
}
function bottleCard() {
  choice('A bottle of whiskey', "Under the folded shirts in Pfc. Novak's footlocker. Liquor in the barracks is forbidden, and Capt. Rourke is on his way.", [
    { label: 'Turn him in', note: 'Capt. Rourke thinks better of you. Novak is punished and trusts you less, and the platoon hears of it.', act: () => { INSP.bottle.state = 'reported'; bottleGone(); say(NOVAK, 'Lieutenant. Sir, that\u2019s just a little something for the cold.', 4.5); } },
    { label: 'Cover for him', note: 'Novak trusts you more, and the men see whose side you\u2019re on. You pour it out, and Capt. Rourke never hears of it.', act: () => { INSP.bottle.state = 'gone'; bottleGone(); convo(NOVAK, ['I won\u2019t forget that, Lieutenant.'], { man: mates.find(m => m.name === NOVAK) }); regard(NOVAK, 15, 'You covered for him over the whiskey'); morale(3, 'The men saw you cover for Novak'); toast('The bottle is poured out and gone'); } },
    { label: 'Not yet', note: 'Leave it where it is for now.', act: () => {} },
  ]);
}
function inspDeal() {   // three to five faults, the same ones if the day is loaded again
  inspClear(); bottleDeal(); const day = save.day || 1, h = myHut(), cand = [], kinds = {};
  mates.forEach((m, k) => { const s = sleepers.spots[k]; if (!s || s.hut !== h || (INSP.bottle && INSP.bottle.m === m)) return; const kind = FAULT_OF[m.name] || (m.extra ? ['blanket', 'gear', 'boots', 'locker'][(hash(k * 3, 5) * 4) | 0] : null); if (kind) cand.push({ m, k, s, kind, w: hash(k * 13 + 1, day * 7) + (FAULT_OF[m.name] ? 0.3 : 0) }); });
  cand.sort((a, b) => b.w - a.w); const n = 3 + ((hash(day, 91) * 3) | 0);
  for (const c of cand) { if (INSP.faults.length >= n) break; if ((kinds[c.kind] = (kinds[c.kind] || 0) + 1) > 2) continue; INSP.faults.push(inspMake(c)); }
  if (!INSP.faults.some(f => f.L)) {   // there is always one footlocker that needs opening, or nobody would open any
    const free = LOCKERS.filter(L => !(INSP.bottle && INSP.bottle.L === L) && !INSP.faults.some(f => Math.abs(f.s.x - L.x) < 0.1 && f.s.e === L.toward)), L = free[(hash(day, 57) * free.length) | 0], k = L ? sleepers.spots.findIndex(s => Math.abs(s.x - L.x) < 0.1 && s.e === L.toward && mates[sleepers.spots.indexOf(s)]) : -1;
    if (k >= 0) INSP.faults.push(inspMake({ m: mates[k], k, s: sleepers.spots[k], kind: 'locker' })); }
}
function inspStart() {
  Object.assign(INSP, { phase: 'prep', si: 0, step: '', wait: 0, found: 0, absent: false, face: null, wl: null, ready: false, coming: false, tipped: false, you: 0 }); inspDeal();
  mates.forEach(m => { if (!m.asleep) { m.task = null; m.cards = false; } }); if (!inHut(player.x, player.z)) placeBeacon({ x: myHut().out[0], z: myHut().out[1] });
}
// what the corner note says while an inspection is on
function inspNote() { return INSP.phase === 'prep' ? 'Look over your hut before Capt. Rourke comes at 1430. Fix what you find, or tell the man whose bunk it is.' : INSP.phase === 'walk' ? 'Capt. Rourke is inspecting your hut.' : INSP.run === 'form' ? 'The platoon is forming at the gate to the mountain trail, north of the parade ground. Lead it up to the halfway marker and back.' : INSP.run === 'go' ? (INSP.cp === 1 ? 'Lead the platoon up the mountain to the halfway marker.' : 'Bring the platoon back down to the gate.') : INSP.run === 'solo' ? 'Sgt. Whitlock has taken the platoon up the mountain without you.' : ''; }
// a man of the platoon while the huts are being readied or inspected, or kept in for the evening: at the aisle end of his own bunk, beside his footlocker
function inspMate(m, dt) {
  if (INSP.run) return inspRunMate(m, dt);
  const k = m.k, s = sleepers.spots[k]; m.aim = false; m.easy = INSP.phase !== 'prep' && INSP.phase !== 'walk';   /* standing by for inspection is standing at attention, from the moment he is at his bunk: still, arms straight down (Troy, 22 Dec: "they should all be standing still at attention"). Only a platoon kept in for the evening stands easy */ if (!s) { m.mode = 'stand'; m.speed = 0; return; }
  let tx = s.sx, tz = s.sz, yaw = s.e > 0 ? 0 : Math.PI;
  if (m.snap) { m.x = tx; m.z = tz; m.yaw = yaw; m.via = null; m.task = 0; m.locked = true; m.snap = false; }
  if (m.task == null) { m.task = 0; const e3 = m.via && m.via.length ? m.via[m.via.length - 1] : [m.x, m.z]; if (!inHut(e3[0], e3[1], s.hut)) m.via = [...(m.via || []), ...hutIn(e3, s)]; }
  if (m.via && m.via.length) { m.locked = false; if (stepTo(m, m.via[0][0], m.via[0][1], dt, 0.4)) m.via.shift(); return; }
  const told = INSP.phase === 'prep' && INSP.faults.find(f => f.open && f.told && f.m === m);
  if (told) { yaw += Math.PI; if (game.time - told.told > 3.6) { inspFix(told, false); if (told.L) told.L.want = 0; } }   // he turns to his bunk and puts it right
  const wl = k === 0 && INSP.phase === 'prep' && INSP.wl;
  if (wl && !wl.done) {   // the platoon sergeant works down the far end, one fault at a time
    const h = s.hut, f = wl.f && wl.f.open ? wl.f : (wl.f = INSP.faults.find(q => q.open && !q.told && Math.abs(q.s.x - h.in[0]) > 11.5) || null);
    if (!f) { wl.done = true; say('Sgt. Whitlock', 'Far end is squared away, sir.', 3.5); }
    else { tx = f.s.x - 0.35; tz = h.c[1]; yaw = f.s.e > 0 ? Math.PI : 0; if (Math.hypot(tx - m.x, tz - m.z) < 0.2) { if (f.L) f.L.want = 1; if ((wl.t += dt) > 4.2) { wl.t = 0; inspFix(f, false); if (f.L) f.L.want = 0; wl.f = null; } } else wl.t = 0; }
  }
  if (Math.hypot(tx - m.x, tz - m.z) > 0.14) { m.locked = false; stepTo(m, tx, tz, dt, 0.14); return; }
  m.locked = true; m.x = tx; m.z = tz; m.lift = 0; m.mode = told || (wl && !wl.done && wl.f) ? 'hips' : 'stand'; turn(m, yaw, dt); m.speed = 0;
}
// the prompt on a man during the inspection: tell him about his own fault, send the platoon sergeant to the far end, or say you are ready
function inspLabel(s) {
  if (INSP.phase !== 'prep' || !s.mate) return '';
  const f = INSP.faults.find(q => q.open && !q.told && q.m === s && (!q.L || q.L.want)); if (f) return `Tell ${s.name}: ${FAULT[f.kind].tell}`;   /* a footlocker has to have been opened before you can know to tell him */
  if (s.k === 0) return !INSP.wl ? 'Have Sgt. Whitlock check the far end' : !INSP.ready ? 'Tell Sgt. Whitlock you\u2019re ready for the captain' : '';
  return '';
}
function inspUse(s) {
  if (INSP.phase !== 'prep' || !s.mate) return false;
  const f = INSP.faults.find(q => q.open && !q.told && q.m === s && (!q.L || q.L.want)); if (f) { f.told = game.time; sfx.uiPick && sfx.uiPick(); convo(s.name, [FAULT_SAY[s.name] || 'Yes, sir.'], { man: s }); return true; }
  if (s.k === 0 && !INSP.wl) { INSP.wl = { t: 0, f: null, done: false }; convo('Sgt. Whitlock', ['I\u2019ll take the far end, sir.'], { man: s }); return true; }
  if (s.k === 0 && !INSP.ready) { INSP.ready = true; convo('Sgt. Whitlock', ['I\u2019ll send word to the captain, sir.'], { man: s }); return true; }
  return false;
}
function inspFace(s, dt) { if (SC.on && SC.rkYaw != null) { turn(s, SC.rkYaw, dt); s.mode = 'stand'; s.speed = 0; s.lift = 0; return true; }   /* in a planned scene he faces where the scene has him face */
  if (INSP.phase !== 'walk' || INSP.face == null) return false; turn(s, INSP.face, dt); s.mode = 'stand'; s.speed = 0; s.lift = 0; return true; }   // the captain looks at what he has stopped for, not at you
function inspVerdict() {
  const n = INSP.found + (INSP.absent ? 1 : 0), T = rpgDay(), r = cadre.rourke, h = myHut(), slack = (save.rk || 0) > 0 ? 2 : (save.rk || 0) < 0 ? 0 : 1; INSP.face = null; INSP.phase = 'done';   // slack: how many faults he lets go. One as a rule; two if he thinks well of you; none if he does not
  if (n === 0) { T.insp = 'pass'; say('Capt. Rourke', 'Not a thing out of place. That\u2019s how a barracks is kept, Lieutenant.', 6); earn(15, 'Hut inspection', 'Nothing out of place', 'insp'); morale(6, 'The hut passed inspection', 'insp'); spirit(5, 'Your hut passed inspection', 'insp'); }
  else if (n <= slack) { T.insp = 'pass'; say('Capt. Rourke', INSP.absent && !INSP.found ? 'The barracks is in order. Its lieutenant wasn\u2019t in it. Be here next time.' : n === 1 ? 'One fault. I\u2019ll let one go. Not two.' : 'Two faults. For you, Lieutenant, I\u2019ll let it go this once.', 6); earn(8, 'Hut inspection', 'One fault', 'insp'); morale(2, 'The hut passed inspection', 'insp'); }
  else { T.insp = 'fail'; morale(-6, 'The hut failed inspection', 'insp'); spirit(-5, 'Your hut failed inspection', 'insp');
    order('Capt. Rourke', "Captain's orders", `${['', 'One fault', 'Two faults', 'Three faults', 'Four faults', 'Five faults', 'Six faults'][n] || n + ' faults'} in one barracks, Lieutenant. Your platoon runs the mountain at 1800, and you\u2019ll lead it. Maybe the climb will teach them to make a bed.`, 'At 1800 the platoon forms at the gate to the mountain trail, north of the parade ground. Lead it up to the halfway marker and back.', { key: 'insp' }); }
  capt.go([h.out.slice(), [h.out[0], HEAD_Z], [3, -20], [3, -33.6]], 2.6);
  mates.forEach((m, k) => { const s = sleepers.spots[k]; m.task = null; m.locked = false; if (s && !m.asleep) m.via = hutOut(s); });
  after(4.5, () => { inspClear(); if (inCamp() && DAY.block === 'drill') say('Sgt. Whitlock', 'Platoon, fall in on the parade ground! We drill until supper.', 4.5); }); DAY.lastMin = -1; beacon.visible = false; persist();
}
// ---------- the punishment: the platoon runs the mountain ----------
// A failed inspection is paid for at 1800. Instead of going off duty the platoon forms at the gate to the mountain trail; the lieutenant leads it to the halfway marker and
// back, and the evening is whatever is left afterwards. It pays no experience (failing must never be worth it); running it with them gives back half the morale the failure
// cost. If he is not at the gate within an hour by the clock (a little over a minute), Sgt. Whitlock takes them up without him, and that costs more.
function inspRunTick(T, dt) {
  if (!INSP.run) { if (T.insp === 'fail' && !T.inspRun && DAY.block === 'free') { INSP.run = 'form'; INSP.cp = 0; INSP.runT = DAY.t; mates.forEach(m => { if (!m.asleep) { m.task = null; m.cards = false; m.locked = false; } }); placeBeacon(penCPs[0]); DAY.lastMin = -1; } return !!INSP.run; }
  const p = player, near = (o, d) => Math.hypot(p.x - o.x, p.z - o.z) < d, end = how => { T.inspRun = how; INSP.run = ''; squadState = 'hold'; mates.forEach(m => { m.task = null; m.locked = false; m.via = [[clamp(m.x, -3, 3.4), -25]]; });   /* straight back down from the gate first, clear of what stands beside it, then wherever the evening takes him */ beacon.visible = false; DAY.lastMin = -1; persist(); };
  if (DAY.block !== 'free') { if (INSP.run !== 'solo') morale(-4, 'The mountain was never run', 'inspRun'); end('missed'); return false; }   // lights out came first
  if (INSP.run === 'form') {
    if (near(penCPs[0], 5.2)) { INSP.run = 'go'; INSP.cp = 1; squadMode('gate'); squadState = 'follow'; sfx.good(); say('Sgt. Whitlock', 'Platoon, on the lieutenant! Double time!', 4); placeBeacon(penCPs[1]); DAY.lastMin = -1; }
    else if (DAY.t - INSP.runT > 60) { INSP.run = 'solo'; INSP.lead = 0; INSP.dir = 1; squadMode('gate'); beacon.visible = false; DAY.lastMin = -1; morale(-4, 'The platoon ran the mountain without you', 'inspRun'); if (near(penCPs[0], 60)) say('Sgt. Whitlock', 'We can\u2019t wait on him. Platoon, follow me!', 4); }
  } else if (INSP.run === 'solo') { INSP.lead += INSP.dir * 3.3 * dt; if (INSP.lead > TL * 0.5) INSP.dir = -1; if (INSP.dir < 0 && INSP.lead <= 0) end('missed'); }
  else if (near(penCPs[INSP.cp], 5.2)) {
    sfx.good();
    if (INSP.cp === 1) { INSP.cp = 2; say('Sgt. Whitlock', 'Halfway, sir. Turn them around.', 4); placeBeacon(penCPs[2]); DAY.lastMin = -1; }
    else { say('Sgt. Whitlock', 'Platoon, fall out. What\u2019s left of the evening is yours.', 5); morale(3, 'You ran the mountain with them', 'inspRun'); end('done'); }
  }
  return !!INSP.run;
}
function inspRunMate(m, dt) {
  m.aim = false; m.easy = false;
  if (INSP.run === 'go') return mateRun(m, dt);
  if (INSP.run === 'solo') {   // the same column, keeping station on the sergeant's pace up to the marker and down again
    const want = INSP.lead - (m.row * 2.3 + 0.6), d = want - m.s; m.v = lerp(m.v, Math.abs(d) < 0.35 ? 0 : clamp(d * 1.5 + INSP.dir * 2.8, -8.6, 8.6), 1 - Math.exp(-dt * 5)); if (Math.abs(m.v) > 0.3) m.dir = Math.sign(m.v);
    m.s = clamp(m.s + m.v * dt, -40, TL - 1); const sp = Math.abs(m.v); m.mode = sp > 2.4 ? 'run' : sp > 0.3 ? 'walk' : 'stand'; m.speed = sp; m.lift = 0; lineAt(m.s, tp); m.x = tp.x - tp.dz * m.lat; m.z = tp.z + tp.dx * m.lat; m.yaw = Math.atan2(tp.dx * m.dir, tp.dz * m.dir); return;
  }
  lineAt(-(2.4 + m.row * 1.9), tp); const tx = tp.x - tp.dz * m.lat, tz = tp.z + tp.dx * m.lat;   // forming up: his place in the column at the gate, facing the mountain
  if (m.snap) { m.x = tx; m.z = tz; m.yaw = Math.PI; m.via = null; m.task = 0; m.locked = true; m.snap = false; }
  if (m.task == null) { m.task = 0; const s = sleepers.spots[m.k], e3 = m.via && m.via.length ? m.via[m.via.length - 1] : [m.x, m.z], way = []; if (s && inHut(e3[0], e3[1], s.hut)) way.push(...hutOut(s)); const from = way.length ? way[way.length - 1] : e3; if (from[0] > 45 && from[1] < 30) way.push([38, 15]); m.via = [...(m.via || []), ...way]; }
  if (m.via && m.via.length) { m.locked = false; if (stepTo(m, m.via[0][0], m.via[0][1], dt, 0.4)) m.via.shift(); return; }
  if (Math.hypot(tx - m.x, tz - m.z) > 0.2) { m.locked = false; stepTo(m, tx, tz, dt, 0.2); return; }
  m.locked = true; m.x = tx; m.z = tz; m.lift = 0; m.mode = 'stand'; turn(m, Math.PI, dt); m.speed = 0;
}
function inspTick(dt) {
  const T = rpgDay(), h = myHut(), r = cadre.rourke; if (!h) return; if (inspRunTick(T, dt)) return;
  if (!INSP.phase || INSP.phase === 'done') {
    if (INSP.phase === 'done' && DAY.block !== 'drill') INSP.phase = '';
    if (!inspDay() || T.insp || INSP.phase) return;
    if (!T.inspWarn && DAY.t >= 362 && DAY.t < INSP_CALL) { T.inspWarn = 1; order('Sgt. Whitlock', 'Inspection today', "The captain inspects the platoon's barracks at 1430, sir. I\u2019ll have the men standing by their bunks from 1300.", 'Be in your hut at 1300. It stands at the head of the company street, south of the main street. Look it over before Capt. Rourke comes at 1430.', { key: 'insp' }); }
    if (DAY.block === 'drill' && DAY.t >= INSP_CALL) inspStart(); return;
  }
  if (DAY.block !== 'drill') { inspClear(); INSP.phase = ''; return; }   // the afternoon ran out (the clock was pushed on): nothing is judged
  const here = inHut(player.x, player.z);
  if (INSP.phase === 'prep') {
    if (here && beacon.visible) beacon.visible = false;
    if (here && !INSP.tipped) { INSP.tipped = true; tip('Walk the hut. Look at every bunk, and open the footlockers: what\u2019s wrong inside one can\u2019t be seen from the aisle. Sgt. Whitlock, by the door, will check the far end if you ask him.', 11); }
    if (!INSP.coming && (INSP.ready || DAY.t >= INSP_AT - 20)) { INSP.coming = true; if (Math.hypot(r.x - 3, r.z + 33.6) > 4) { r.x = 3; r.z = -33.6; } /* he always comes from the gate to the mountain, down the middle of the camp */ capt.go([[3, -20], [h.out[0], HEAD_Z], h.out.slice()], INSP.ready ? 3 : 2.6); }
    if (INSP.coming && capt.idle() && Math.hypot(r.x - h.out[0], r.z - h.out[1]) < 1) {   // he is at the step
      INSP.phase = 'walk'; INSP.absent = !here; INSP.step = 'door'; INSP.wait = 3.4; DAY.lastMin = -1; say('Sgt. Whitlock', 'Platoon, ten-HUT!', 2.6);
      const bays = [...new Set(sleepers.spots.filter(s => s.hut === h).map(s => +s.x.toFixed(2)))].sort((a, b) => Math.abs(a - h.in[0]) - Math.abs(b - h.in[0])); INSP.stops = bays; INSP.si = -1; capt.go([h.in.slice()], 1.5); for (const L of LOCKERS) if (!L.jumbled) L.want = 0;   /* the men shut what you left open; one that is wrong inside and open stays open for him to see */
    }
    return;
  }
  if (INSP.phase !== 'walk' || !capt.idle()) return;
  if ((INSP.wait -= dt) > 0) return;
  if (INSP.step === 'door') { INSP.step = 'bays'; const B = INSP.bottle;
    if (B && B.state === 'reported') { B.state = 'done'; say('Capt. Rourke', 'Whiskey, in my barracks. Private Novak, the latrine is yours for a week. You did right to bring it to me, Lieutenant.', 7); standing(1, 'You brought him the bottle'); regard(NOVAK, -18, 'You turned him in over the whiskey'); morale(-4, 'The platoon saw you turn Novak in'); INSP.wait = 6; return; }
    say('Capt. Rourke', INSP.absent ? 'Sergeant. Where is your lieutenant?' : 'Lieutenant. Let\u2019s see how your men live.', 4); INSP.wait = 2.4; return; }
  if (INSP.step === 'bays') {
    const bay = INSP.stops[INSP.si], at = q => Math.abs(q.s.x - bay) < 0.1, day = save.day || 1; if (INSP.peekL) { if (!INSP.peekL.jumbled) INSP.peekL.want = 0; INSP.peekL = null; }
    const f = bay == null ? null : INSP.faults.find(q => q.open && !q.seen && at(q) && (!q.L || q.L.want));
    if (f) { f.seen = true; INSP.found++; INSP.face = f.s.e < 0 ? 0 : Math.PI; say('Capt. Rourke', FAULT[f.kind].rk(f.m.name), 4.5); burst(180, 1.1, 0.12, 0.2, 'lowpass'); INSP.wait = 3.8; return; }
    const B = INSP.bottle, hard = (save.rk || 0) < 0;   // out of favour he lifts every lid
    if (B && B.state === 'hidden' && bay != null && Math.abs(B.L.x - bay) < 0.1) {   // left where it was: an even chance he lifts that lid
      if (!B.L.want && !B.passed) { B.passed = true; if (hard || hash(day * 5 + 2, 23) < 0.5) { B.L.want = 1; INSP.face = B.L.toward < 0 ? 0 : Math.PI; burst(260, 1.2, 0.09, 0.26, 'lowpass'); INSP.wait = 1.5; return; } }
      else if (B.L.want) { B.state = 'found'; INSP.found++; INSP.face = B.L.toward < 0 ? 0 : Math.PI; say('Capt. Rourke', 'Whiskey. In my barracks. Private Novak, the latrine is yours for a week. And you looked this barracks over, Lieutenant.', 7); burst(180, 1.1, 0.12, 0.2, 'lowpass'); standing(-1, 'He found what you missed'); morale(-2, 'The captain found a bottle in the hut'); INSP.wait = 6; return; }
    }
    const hid = bay == null ? null : INSP.faults.find(q => q.open && !q.seen && at(q) && q.L && !q.L.want && !q.passed);   // a footlocker that is wrong inside and shut: he has about an even chance of lifting its lid
    if (hid) { hid.passed = true; if (hard || hash(day * 3 + INSP.si * 7, 11) < 0.5) { hid.L.want = 1; INSP.face = hid.s.e < 0 ? 0 : Math.PI; burst(260, 1.2, 0.09, 0.26, 'lowpass'); INSP.wait = 1.4; return; } }
    if (bay != null && INSP.face == null && hash(INSP.si * 7 + 3, day * 5) > 0.55) {   // now and then he stops at a bunk that is right, lifts the lid of its footlocker, looks, and walks on without a word
      const Ls = LOCKERS.filter(L => Math.abs(L.x - bay) < 0.1 && !L.jumbled), L = Ls[(hash(INSP.si, 3) * Ls.length) | 0]; INSP.face = L ? (L.toward < 0 ? 0 : Math.PI) : hash(INSP.si, 3) > 0.5 ? 0 : Math.PI; if (L) { L.want = 1; INSP.peekL = L; burst(260, 1.2, 0.09, 0.22, 'lowpass'); } INSP.wait = 2.2; return; }
    INSP.face = null; INSP.si++;
    if (INSP.si < INSP.stops.length) { capt.go([[INSP.stops[INSP.si], h.c[1]]], 1.25); INSP.wait = 0.5; }
    else { INSP.step = 'back'; capt.go([h.in.slice()], 1.6); INSP.wait = 0.6; }
    return;
  }
  if (INSP.step === 'back') inspVerdict();
}
