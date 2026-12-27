// ---------- the camp day: a clock from reveille to lights out, and a platoon that lives by it ----------
const CALLS = [   // minutes after midnight
  { at: 330, id: 'reveille', name: 'Reveille', what: 'Roll call. Take your post in front of the platoon on the parade ground.' },
  { at: 360, id: 'pt', name: 'Physical training', what: 'Calisthenics on the parade ground. The mountain is there if you want it.' },
  { at: 450, id: 'mess', name: 'Breakfast', what: 'Mess call. The company eats in the mess hall, east of the parade ground.' },
  { at: 510, id: 'range', name: 'Rifle range', what: 'The platoon is shooting on the range. Your rifle is on the sandbags.' },
  { at: 720, id: 'mess', name: 'Dinner', what: 'Mess call. The company eats in the mess hall.' },
  { at: 780, id: 'drill', name: 'Close-order drill', what: 'Sgt. Whitlock has the platoon on the parade ground.' },
  { at: 1020, id: 'mess', name: 'Supper', what: 'Mess call. The company eats in the mess hall.' },
  { at: 1080, id: 'free', name: 'Off duty', what: 'The evening is your own. Walk the camp and talk to your men.' },
  { at: 1320, id: 'taps', name: 'Lights out', what: 'Taps. Your bunk is in the barracks south of the parade ground.' },
];
const DAY_RATE = 0.825;   // game minutes to a real second: reveille to lights out (0530 to 2200) is 20 minutes, an hour about 73 seconds
const DAY = { rate: DAY_RATE, t: 330, idx: 0, block: 'reveille', since: 0, night: false, deep: false, up: true, lastMin: -1, tint: '', present: false, live: false };
const FORM = { x: 6, z: -5 }, POST = { x: FORM.x + 1.3, z: FORM.z - 5.2 };
const hhmm = t => { const m = Math.floor(t) % 1440; return String(m / 60 | 0).padStart(2, '0') + String(m % 60).padStart(2, '0'); };
const callIndex = t => { let i = CALLS.length - 1; for (let k = 0; k < CALLS.length; k++) if (CALLS[k].at <= t) i = k; return t < CALLS[0].at ? CALLS.length - 1 : i; };
const nextCall = () => CALLS[(DAY.idx + 1) % CALLS.length];
const inCamp = () => game.stage === 'roam' && game.started;
function bugle(kind) {   // a bugle is three or four notes of one chord; each call is its own figure on them
  const G = 392, Cn = 523.25, E = 659.25, H = 784, fig = { reveille: [[G, 1], [Cn, 1], [E, 1], [Cn, 1], [G, 1], [Cn, 1], [E, 2], [Cn, 1], [E, 1], [H, 1], [E, 1], [Cn, 1], [E, 1], [Cn, 3]], mess: [[Cn, 1], [E, 1], [H, 2], [E, 1], [Cn, 1], [E, 2], [Cn, 1], [G, 1], [Cn, 4]], assembly: [[G, 1], [Cn, 2], [Cn, 1], [E, 2], [Cn, 1], [G, 3]], taps: [[G, 3], [G, 1.5], [Cn, 7], [G, 3], [Cn, 1.5], [E, 7]] }[kind] || [], u = kind === 'taps' ? 0.2 : 0.125;
  let t = 0; for (const [f, n] of fig) { tone(f, n * u * 0.92, 0.075, 'triangle', t); tone(f * 2, n * u * 0.9, 0.018, 'square', t); t += n * u; }
}
const CALL_LINE = {
  reveille: ['assembly', 'Sgt. Hale', 'Dog Company, fall in! Roll call on the parade ground.'], pt: [null, 'Sgt. Whitlock', 'Open ranks for calisthenics. Side-straddle hop. Ready, begin!'],
  mess: ['mess', 'Sgt. Hale', 'Mess call. Platoon, fall out for chow.'], range: ['assembly', 'S/Sgt. Tolliver', 'Platoon to the firing line. Nobody fires until I say so.'],
  drill: ['assembly', 'Sgt. Whitlock', 'Platoon, fall in! Forward, march!'], free: [null, 'Sgt. Hale', 'That\u2019s it for today, sir. The men are off duty till lights out.'], taps: ['taps', 'Sgt. Hale', 'Lights out in the company area. Good night, sir.'],
};
const DAY_TALK = {
  reveille: ['All present, sir.', 'Cold this morning, sir.'], pt: ['I hate calisthenics, sir.', 'I joined up to jump outta planes, sir. Not this.'],
  mess: ['Powdered eggs again, sir.', 'Coffee\u2019s awful, sir.', 'Sit down, sir. There\u2019s room.'], range: ['Windy today, sir.', 'Sergeant Tolliver keeps tellin\u2019 me to squeeze, sir.'],
  drill: ['Left, right, left, sir. All day.'], free: ['Got a letter from home today, sir. My sister\u2019s gettin\u2019 married.', 'Some of the fellas got a card game goin\u2019, sir.', 'Quiet night, sir.'], taps: [],
};
function dayHud() {
  const c = CALLS[DAY.idx], n = nextCall(), note = inspNote(), what = note || c.what, k = `${LOOK ? 'Look test' : 'Day ' + (save.day || 1)} \u00B7 ${hhmm(DAY.t)} \u00B7 ${note ? (DAY.block === 'drill' ? 'Hut inspection' : "Captain's orders") : c.name}`;
  if ($('objK').textContent !== k) $('objK').textContent = k;
  if (c.id !== 'mess' && $('objV').textContent !== what) { $('objV').textContent = what; const o = $('objective'); o.classList.remove('flash'); void o.offsetWidth; o.classList.add('flash'); }
  mealHud();
  const nx = 'Next \u00B7 ' + hhmm(n.at) + ' ' + n.name; if ($('objSteps').textContent !== nx) { $('objSteps').textContent = ''; const s = document.createElement('span'); s.textContent = nx; $('objSteps').append(s); if (LOOK) lookBarPos(); }
}
function clockHud() { const t = DAY.t, k = hhmm(t), e = $('clockT'); if (e.textContent !== k) { e.textContent = k; const ph = t < 240 || t >= 1245 ? 'night' : t < 420 ? 'rise' : t < 1095 ? 'day' : 'set', c = $('clock'); if (c.className !== ph) c.className = ph; } }   /* its mark follows the sun: up at 0400, full day from 0700, going down from 1815, night from 2045 */   // the time of day, under the map
function dayState() {
  const t = DAY.t, camp = inCamp(); DAY.since = ((t - CALLS[DAY.idx].at + 1440) % 1440) / DAY.rate;
  DAY.night = camp && (t >= 1320 || t < 330); DAY.deep = camp && (t >= 1340 || t < 322); DAY.up = !camp || (t >= 336 && t < 1320);
  if (sleepers.all && sleepers.all.visible !== DAY.night) sleepers.all.visible = DAY.night;
}
function dayTint() {   // the day is lit by the sun and the night by the moon now (see the sky); nothing is washed over the picture any more
  if (DAY.tint) { DAY.tint = ''; $('night').style.background = 'transparent'; } return;
  const t = DAY.t, ramp = (a, b) => clamp((t - a) / (b - a), 0, 1), night = inCamp() ? (t < 400 ? 1 - ramp(300, 350) : ramp(1170, 1300)) : 0, warm = inCamp() ? Math.max(ramp(1080, 1170) * (1 - ramp(1170, 1260)), ramp(305, 345) * (1 - ramp(345, 400))) : 0;
  const a = Math.max(night * 0.6, warm * 0.1), r = lerp(255, 5, night) | 0, g = lerp(140, 12, night) | 0, b = lerp(60, 40, night) | 0, v = a < 0.004 ? '' : `rgba(${r},${g},${b},${a.toFixed(2)})`;
  if (v !== DAY.tint) { DAY.tint = v; $('night').style.background = v || 'transparent'; }
}
// The way to a man's bunk and back. Men walk straight from point to point, so the points keep them on open ground: along the main street to the head of the company
// street, down it to the hut's step, in at the door, along the aisle, and in beside his own footlocker.
const HEAD_Z = 28.6;   // the main street's south edge, clear of every hut
function hutIn(e, s) {
  const h = s.hut, way = [], onStreet = Math.abs(e[0]) < 4.4 && e[1] > HEAD_Z - 1;
  if (inHut(e[0], e[1], h)) return [[e[0], h.c[1]], [s.sx, h.c[1]], [s.sx, s.sz]];   // already in his own hut: across to the aisle and along it
  if (e[0] > 45 && e[0] < MESS.hall.x0 && e[1] < MESS.hall.z1 + 1) way.push([MESS.hall.x0 - 2.6, MESS.hall.z1 + 2.7]);   // out of the mess door and round the hall's corner
  if (!onStreet) { const from = way.length ? way[way.length - 1] : e; if (Math.abs(from[1] - HEAD_Z) > 1) way.push([from[0], HEAD_Z]); way.push([h.out[0], HEAD_Z]); }   /* straight to the main street's south verge, then along it: the middle of the street has things standing in it */
  way.push(h.out.slice(), h.in.slice(), [s.sx, h.c[1]], [s.sx, s.sz]); return way;
}
const hutOut = s => [[s.sx, s.hut.c[1]], s.hut.in.slice(), s.hut.out.slice(), [s.hut.out[0], HEAD_Z]];
function dayWake(snap) {   // every man up and out of his blankets
  mates.forEach((m, k) => { if (m.asleep) { const s = sleepers.spots[k]; m.asleep = false; if (s && !snap) { m.x = s.sx; m.z = s.sz; m.via = hutOut(s); } } m.task = null; m.wait = 0; m.locked = false; if (snap) { m.via = null; m.snap = true; } });
  for (const s of sleepers.mates) s.visible = false;
}
function dayCall(announce) {   // a new call: every man leaves what he is doing for what comes next
  const b = DAY.block, p = player;
  if (b !== 'taps') dayWake(false);
  mates.forEach(m => { if (m.asleep) return; const seated = m.mode === 'sit'; m.task = null; m.wait = 0; m.locked = false; if (m.cards) { m.cards = false; const cs = cardSeatOf(m.k); if (cs && b !== 'free' && Math.hypot(m.x - cs.x, m.z - cs.z) < 3) m.via = cs.sp.via.slice().reverse().map(q => q.slice()); }   /* a man at cards walks out to the street the way he came in */ if (b !== 'mess') { const h = MESS.hall, ex = messExit(m.x, m.z); if (ex) m.via = ex; else if (m.via) m.via = m.via.filter(q => !(q[0] > h.x0 - 2 && q[0] < h.x1 && q[1] > h.z0 && q[1] < h.z1)); }   /* a man in the mess hall leaves it by the door, and one still on his way in turns back before it */
    if (!m.via || !m.via.length) m.via = null; if (seated) m.mode = 'stand';
    const end = m.via && m.via.length ? { x: m.via[m.via.length - 1][0], z: m.via[m.via.length - 1][1] } : m;   // the range is outside the west gate: go and come by the gate, not through the fence
    if (b === 'range' && end.x > -121) m.via = [...(m.via || []), ...toRange(end)]; else if (b !== 'range' && end.x < -121) m.via = [...(m.via || []), ...fromRange()]; });
  DAY.was = b; DAY.present = false; DAY.live = true;
  if (announce) dayAnnounce(); else { DAY.lastMin = -1; dayHud(); }
}
function dayAnnounce() {   // the bugle, the sergeant's voice, and where you are wanted
  const b = DAY.block, [call, who, text] = CALL_LINE[b]; if (call) bugle(DAY.idx === 0 ? 'reveille' : call);
  if (inspDue(b)) order('Sgt. Whitlock', 'Hut inspection', 'Platoon, to your huts! Stand by your bunks. The captain comes through at 1430.', 'Go to your hut at the head of the company street. Fix what\u2019s wrong before Capt. Rourke comes, or tell the man whose bunk it is.', { key: 'call', quiet: true });
  else if (b === 'free' && rpgDay().insp === 'fail' && !rpgDay().inspRun) order('Sgt. Whitlock', 'The mountain', "The platoon is forming at the trail gate, sir. Captain's orders.", 'Go to the gate to the mountain trail, north of the parade ground. Lead the platoon up to the halfway marker and back.', { key: 'call', quiet: !!call });
  else if (b === 'free') say(who, text, 5.5); else order(who, CALLS[DAY.idx].name, text, b === 'mess' ? `Take your ${CALLS[DAY.idx].name.toLowerCase()} at the serving line in the mess hall, east of the parade ground.` : CALLS[DAY.idx].what, { key: 'call', quiet: !!call });   /* the bugle is the order's sound when there is one */
  beacon.visible = false; if (b === 'reveille' && !DAY.present) placeBeacon(POST); else if (b === 'taps' && home.bed) placeBeacon(home.bed);
  DAY.lastMin = -1; dayHud();
}
function daySnap() {   // drop everyone into the day as it stands (walking into camp, waking up, coming off the mission)
  if (player.seat) mealRise();
  DAY.idx = callIndex(DAY.t); DAY.block = CALLS[DAY.idx].id; dayState(); dayWake(true); DAY.live = DAY.since < 15; DAY.was = DAY.block; DAY.present = false;
  for (const m of men) { kitStep(m, true); if (m.amb) m.away = DAY.night; }
  beacon.visible = false; if (DAY.block === 'reveille') placeBeacon(POST); else if (DAY.block === 'taps' && home.bed) placeBeacon(home.bed);
  DAY.lastMin = -1; dayHud(); dayTint();
}
function dayReset(t) {   // the mission runs on its own morning: everyone awake, nobody at table
  if (player.seat) mealRise();
  DAY.t = t; DAY.idx = callIndex(t); DAY.block = CALLS[DAY.idx].id; mates.forEach(m => { m.asleep = false; m.task = null; m.via = null; m.locked = false; m.snap = false; m.lift = 0; }); for (const s of sleepers.mates) s.visible = false;
  for (const m of men) m.away = false; dayState(); dayTint();
}
function dayTick(dt) {
  const camp = inCamp();
  if (!camp && DAY.t >= 990) { dayTint(); return; }   // a morning's training never runs past the afternoon
  const was = DAY.t; DAY.t += dt * DAY.rate; if (DAY.t >= 1440) DAY.t -= 1440;
  if (was < 330 && DAY.t >= 330 && camp) { save.day = (save.day || 1) + 1; save.rested = 0; player.regenMul = 1; toast(`Day ${save.day} \u00B7 you haven\u2019t slept`); spirit(-12, 'No sleep'); }
  const i = callIndex(DAY.t);
  if (i !== DAY.idx) {
    if (camp && DAY.live && DAY.block === 'reveille' && !DAY.present) { save.absent = (save.absent || 0) + 1; after(6, () => { if (inCamp()) say('Sgt. Hale', 'You missed roll call, sir. Captain noticed.', 5.5); }); }
    if (camp && game.first === 1 && DAY.block === 'reveille') firstMissed();
    if (camp && DAY.block === 'mess') mealBlockEnd();
    DAY.idx = i; DAY.block = CALLS[i].id; dayState(); if (camp) dayCall(DAY.rate < 4); /* no bugles or shouting while the clock is being run fast */ save.clock = DAY.t; persist();
  }
  dayState();
  if (camp) {
    const mn = DAY.t | 0; inspTick(dt); if (mn !== DAY.lastMin) { DAY.lastMin = mn; dayHud(); } mealTick(dt); payTick();
    if (DAY.block === 'reveille' && !DAY.present && Math.hypot(player.x - POST.x, player.z - POST.z) < 3.4) { DAY.present = true; save.roll = (save.roll || 0) + 1; beacon.visible = false; sfx.good(); toast('Present at roll call'); say('Sgt. Hale', pick(['Platoon all present or accounted for, sir.', 'All present, sir. Good morning.', 'Every man here, sir. Most of them awake.']), 5); persist(); if (game.first === 1) { game.first = 2; game.firstT = 4.2; } }
    firstTick(dt);
  }
  dayTint();
}
// where a man of the platoon belongs at this hour, and what he does when he gets there
function stepTo(m, x, z, dt, tol, base = 0) {
  const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz); if (d <= tol) return true;
  const sp = d > 8 ? 4.9 : Math.min(2.2, 0.9 + d * 0.9) + base, st = Math.min(d, sp * dt); m.x += dx / d * st; m.z += dz / d * st; m.yaw = Math.atan2(dx, dz); m.mode = sp > 3 ? 'run' : 'walk'; m.speed = sp; m.lift = 0; m.ph += dt * 6;
  return d - st <= tol;
}
function dayMate(m, dt) {
  m.easy = DAY.block === 'free' || (DAY.block === 'range' && m.k >= KNOWN);   // off duty, and waiting his turn on the range, a man stands as he likes; in ranks he stands as he is told
  const k = m.k, b = DAY.block, n = mates.length, cols = b === 'reveille' && n > 24 ? 12 : n > 12 ? 9 : n > 8 ? 6 : 4, col = k % cols - (cols - 1) / 2, row = k / cols | 0; m.aim = false;   // a full platoon falls in nine abreast; at roll call in three ranks of twelve, a squad to a rank as the Army did it, with the twelve named men in front (Troy, 27 Dec: "Our named characters should be front")
  if (m.asleep) { m.speed = 0; m.lift = 0; return; }
  if (inspHolds(b)) return inspMate(m, dt);   // the huts are being readied or inspected, or the platoon is kept in for the evening
  let tx = m.x, tz = m.z, yaw = Math.PI, md = 'stand', moving = false;
  if (b === 'reveille') { tx = FORM.x + col * 1.15; tz = FORM.z + row * 1.4; }
  else if (b === 'pt') { tx = FORM.x + col * 2.3; tz = FORM.z + row * 2.5; md = 'jacks'; }
  else if (b === 'range') { [tx, tz] = rangeSlot(k); yaw = -Math.PI / 2; md = k < KNOWN ? 'aim' : k % 3 === 1 ? 'hips' : 'stand'; }
  else if (b === 'drill') { colSlot(DRILL_N, RT.drillD, (k / 3 | 0) * 1.25, (k % 3 - 1) * 1.05, rA2); tx = rA2.x; tz = rA2.z; yaw = rA2.yaw; md = RT.halt ? 'stand' : 'march'; moving = !RT.halt; }   // round the north of the parade ground in column of threes, halting on command
  else if (b === 'free') { const cs = cardSeatOf(k);   // off duty: a few sit down to cards at the tables out of doors, the rest stand about in their groups
    if (cs && !m.cards && !m.snap && DAY.t < 1081 + hash(k * 7, save.day || 1) * 14) { const [x, z, f] = roamSpot(k); tx = x; tz = z; yaw = f; md = 'stand'; }   /* they do not all set off for the tables on the stroke of the call: each drifts over in his own time */
    else if (cs) { tx = cs.x; tz = cs.z; yaw = cs.yaw; md = 'sit'; m.cards = true; if (m.snap) m.task = 0; if (m.task == null) { m.task = 0; m.via = [...(m.via || []), ...cs.sp.via.map(q => q.slice())]; } }
    else { const [x, z, f] = roamSpot(k); tx = x; tz = z; yaw = f; md = k % 3 === 1 ? 'hips' : 'stand'; } }
  else if (b === 'mess') {   // through the serving line, then to his place on the bench
    const [ti, sd, row] = messPlace(k), table = MESS.tables[ti], sz = MESS.seat0 + row * MESS.pitch; m.aisle = table + sd * 1.5;
    if (m.snap) m.task = 2;
    if (m.task == null) { if (DAY.since < k * 0.9) { yaw = m.yaw; } else { m.task = 0; m.locked = false; const e2 = m.via && m.via.length ? m.via[m.via.length - 1] : [m.x, m.z]; const h = MESS.hall, round = e2[0] > h.x1 && e2[1] > h.z0 - 1 && e2[1] < h.z1 + 1 ? [[h.x1 + 2, h.z1 + 2.8]] : [], cnr = e2[0] > h.x0 - 2 ? [[h.x0 - 2.7, e2[1] < MESS.z ? h.z0 - 1.8 : h.z1 + 1.8]] : [];   /* from the east he goes round the hall, never through its wall */
      m.via = [...(m.via || []), ...(e2[0] < 30 ? [[38, 15]] : []), ...round, ...cnr, MESS.door[0].slice(), MESS.door[1].slice(), [MESS.door[1][0], MESS.north], [68.3, MESS.north]]; } }   /* a way already being walked (back in from the range) is finished first */
    if (m.task === 0) { tx = MESS.cx - 0.95; tz = MESS.z + (k % 3 - 1) * 1.7 - 0.6; yaw = Math.PI / 2; if (m.locked && (m.wait = (m.wait || 0) + dt) > 2.0) { m.task = 2; m.wait = 0; m.locked = false; m.via = [[68.3, MESS.north], [m.aisle, MESS.north], [m.aisle, sz]]; } }
    if (m.task === 2) { tx = table + sd * 0.72; tz = sz; yaw = -sd * Math.PI / 2; md = 'sit'; }
  } else {   // lights out: to his tent, to his cot, and under the blanket
    const s = sleepers.spots[k];
    if (s) { if (m.task == null && !m.snap) { m.task = 0; const e3 = m.via && m.via.length ? m.via[m.via.length - 1] : [m.x, m.z]; m.via = [...(m.via || []), ...hutIn(e3, s)]; }
      tx = s.sx; tz = s.sz; yaw = s.e > 0 ? 0 : Math.PI; if (m.snap || (m.locked && !(m.via && m.via.length))) { m.asleep = true; m.snap = false; m.x = s.sx; m.z = s.sz; sleepers.mates[k].visible = true; m.speed = 0; return; } }
  }
  if (m.snap) { m.x = tx; m.z = tz; m.yaw = yaw; m.via = null; m.locked = true; m.snap = false; }
  if (m.via && m.via.length) { m.locked = false; if (stepTo(m, m.via[0][0], m.via[0][1], dt, 0.4)) m.via.shift(); return; }
  const d = Math.hypot(tx - m.x, tz - m.z);
  if (d > (m.locked ? (moving ? 1.5 : 0.3) : 0.14)) { m.locked = false; stepTo(m, tx, tz, dt, 0.14, moving ? 1.55 : 0); return; }
  m.locked = true; m.x = tx; m.z = tz; m.lift = 0; m.mode = md;
  if (moving) { m.yaw = yaw; m.speed = 1.55; return; }
  turn(m, yaw, dt); m.speed = 0;
  if (md === 'jacks') { m.ph += dt * 5.2; m.lift = Math.abs(Math.cos(m.ph)) * 0.07; }
  else if (md === 'sit') { m.ph += dt * 2.2; m.lift = -0.43; }
  else if (md === 'aim') m.aim = true;
}
function haleCtrl(s, dt) {   // the first sergeant takes the roll in front of the platoon, and otherwise keeps the gate
  const form = inCamp() && (DAY.block === 'reveille' || DAY.block === 'pt'), px = form ? FORM.x - 1.3 : -3, pz = form ? FORM.z - 5.2 : -33.6;
  if (!stepTo(s, px, pz, dt, 0.25)) return;
  s.mode = 'stand'; s.speed = 0; s.lift = 0; if (form) turn(s, 0, dt); else watch(s, dt);
}
// your bunk: by day you can lie down until the next call; at night you sleep until reveille
const napTime = () => inCamp() && DAY.t >= 330 && DAY.t < 1320;
const bunkLabel = () => napTime() ? 'Rest on your bunk until ' + (nextCall().id === 'taps' ? 'lights out' : nextCall().name.toLowerCase()) : 'Sleep in your bunk';

