// ---------- the camp goes about its day ----------
// Nobody walks in circles. The other platoons keep a timetable of their own: they fall in, march from one training ground to the next and do
// what is done there. The guard at the gate is relieved every two hours. A few men are on errands, with somewhere to be and something to do there.

// The camp's clear ways: named places, and which of them can be walked between in a straight line.
const WAY = { gate: [2, -31], north: [2, -20], mid: [0, -8], west: [-36, -8], east: [40, CZ + 4], courseW: [46.5, CZ + 5.5], sw: [-34, 12], s: [0, 14], se: [38, 12],
  roadWW: [-110, 21], roadW: [-62, 21], roadSW: [-34, 21], roadC: [0, 21], roadSE: [40, 21], roadE: [64, 21], roadEE: [92, 21], hq: [HQ.x + 1.6, 16.6], stW: [-62, 27.6],
  st1: [0, 29], st2: [0, 50], st3: [0, 67], tents: [39.4, 28], tentsS: [39.4, 50], mess: [44.5, 10], tower: [-61, 15], pool: [-88, 27.6], poolIn: [-88, 33.6], pt: [24, -21], guard: [-13, -32],
  jump: [-52, -4], gateW: [-119, 19.4], rangeIn: [-124.6, 16.4], rangeS: [RXO - 40.5, 3], range: [RXO - 41.5, -15] };
const wayAdj = {};
for (const l of 'gate-north north-mid north-pt gate-guard north-guard mid-west mid-east mid-s mid-sw mid-se west-sw west-jump jump-sw east-courseW east-se east-pt sw-s s-se sw-roadSW s-roadC se-roadSE roadWW-roadW roadW-roadSW roadSW-roadC roadC-roadSE roadSE-roadE roadE-roadEE roadEE-hq roadW-stW roadC-st1 st1-st2 st2-st3 roadSE-tents tents-tentsS se-mess mess-courseW roadW-tower sw-tower stW-pool pool-poolIn roadWW-gateW gateW-rangeIn rangeIn-rangeS rangeS-range'.split(' ')) {
  const [a, b] = l.split('-'), d = Math.hypot(WAY[a][0] - WAY[b][0], WAY[a][1] - WAY[b][1]); (wayAdj[a] = wayAdj[a] || []).push([b, d]); (wayAdj[b] = wayAdj[b] || []).push([a, d]);
}
function wayPath(a, b) {   // the shortest way from one named place to another, as a list of points
  const dist = { [a]: 0 }, prev = {}, open = new Set([a]);
  while (open.size) { let u = null; for (const k of open) if (u === null || dist[k] < dist[u]) u = k; open.delete(u); if (u === b) break; for (const [v, d] of wayAdj[u] || []) if (dist[v] === undefined || dist[u] + d < dist[v]) { dist[v] = dist[u] + d; prev[v] = u; open.add(v); } }
  const out = []; for (let k = b; k; k = prev[k]) out.unshift(WAY[k]); return out;
}
const nearWay = (x, z) => { let best = 'mid', bd = 1e9; for (const k in WAY) { const d = Math.hypot(WAY[k][0] - x, WAY[k][1] - z); if (d < bd) { bd = d; best = k; } } return best; };
function marchLine(P, closed) {   // a line of march: its corners, and how far along each one lies
  const Q = closed ? [...P, P[0]] : P, L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); return { Q, L, len: L[L.length - 1], closed };
}
function marchAt(Ln, d, o) {   // the point a distance d along a line of march (before its start or past its end, straight on)
  const { Q, L, len } = Ln; if (Ln.closed) d = ((d % len) + len) % len; let i = 1; while (i < Q.length - 1 && d > L[i]) i++;
  const a = Q[i - 1], b = Q[i], sl = (L[i] - L[i - 1]) || 1, k = (d - L[i - 1]) / sl; o.x = a[0] + (b[0] - a[0]) * k; o.z = a[1] + (b[1] - a[1]) * k; o.dx = (b[0] - a[0]) / sl; o.dz = (b[1] - a[1]) / sl; return o;
}
const RT = { frame: -1, clock: 0, lastT: -1, snap: true, stage: '', drillD: 0, drillV: 1.55 }, rA = {}, rB = {}, rC = {};
const DRILL_N = marchLine([[-28, -13], [28, -13], [28, -3], [-28, -3]], true), DRILL_S = marchLine([[-30, 4], [30, 4], [30, 11], [-30, 11]], true), LAPS = marchLine([[-38, -22], [42, -22], [45, 15], [-38, 15.5]], true);
function colSlot(Ln, d, back, lat, o) {   // a man's place in a column whose head is d along the line: `back` behind the head, `lat` to its right
  marchAt(Ln, d - back, rA); marchAt(Ln, d - back + 0.9, rB); marchAt(Ln, d - back - 0.9, rC); const tx = rB.x - rC.x, tz = rB.z - rC.z, tl = Math.hypot(tx, tz) || 1;
  o.x = rA.x - rA.dz * lat; o.z = rA.z + rA.dx * lat; o.yaw = Math.atan2(tx / tl, tz / tl); return o;
}
function keepPlace(s, tx, tz, yaw, v, dt, mode) {   // keep a man in his moving place: in it, he moves with it in step; out of it, he hurries to catch up
  const dx = tx - s.x, dz = tz - s.z, d = Math.hypot(dx, dz); s.lift = 0;
  if (d < 0.5) { s.x = tx; s.z = tz; turn(s, yaw, dt * 2.5); s.mode = v > 0.1 ? mode : 'stand'; s.speed = v; return true; }
  const sp = d > 12 ? 4.6 : Math.max(v * 1.45, 1.9), st = Math.min(d, sp * dt); s.x += dx / d * st; s.z += dz / d * st; s.yaw = Math.atan2(dx, dz); s.mode = sp > 3 ? 'run' : 'walk'; s.speed = sp; s.ph += dt * 6; return false;
}
function rankSpot(c, f, j, cols, sx, sz, o) {   // a place in a block of men centred on its front rank at c, facing f
  const col = j % cols - (cols - 1) / 2, row = j / cols | 0, fx = Math.sin(f), fz = Math.cos(f); o.x = c[0] + fz * col * sx - fx * row * sz; o.z = c[1] - fx * col * sx - fz * row * sz; o.yaw = f; return o;
}

// ---- platoons ----
const units = [];
// What a platoon does at a place. `spot` puts one man (j, or the sergeant when nco) in his place; `line` instead gives a line of march to go round.
const ACTS = {
  form: { spot(u, j, nco, o, e) { if (nco) { rankSpot(e[3], e[4], 0, 1, 1, 1, o); o.x += Math.sin(e[4]) * 3.2; o.z += Math.cos(e[4]) * 3.2; o.yaw = e[4] + Math.PI; o.mode = 'stand'; } else { rankSpot(e[3], e[4], j, u.files, 1.15, 1.4, o); o.mode = 'stand'; } } },
  pt: { spot(u, j, nco, o, e) { if (nco) { rankSpot(e[3], e[4], 0, 1, 1, 1, o); o.x += Math.sin(e[4]) * 5; o.z += Math.cos(e[4]) * 5; o.yaw = e[4] + Math.PI; o.mode = 'pt'; } else { rankSpot(e[3], e[4], j, Math.ceil(u.n / 2), 2.3, 2.4, o); o.mode = 'pt'; } } },
  class: { spot(u, j, nco, o, e) { if (nco) { rankSpot(e[3], e[4], 0, 1, 1, 1, o); o.x += Math.sin(e[4]) * 3.4; o.z += Math.cos(e[4]) * 3.4; o.yaw = e[4] + Math.PI; o.mode = 'hips'; } else { rankSpot(e[3], e[4], j, Math.ceil(u.n / 2), 1.25, 1.35, o); o.mode = j % 4 === 1 ? 'hips' : 'stand'; } } },
  range: { spot(u, j, nco, o) { if (nco) { o.x = RXO - 41.6; o.z = RZ; o.yaw = -Math.PI / 2; o.mode = 'hips'; } else { const [x, z] = rangeSlot(j); o.x = x; o.z = z; o.yaw = -Math.PI / 2; o.mode = 'aim'; } } },
  mess: { spot(u, j, nco, o) { const i = nco ? u.n : j, table = MESS.tables[(i / 12 | 0) % 3], q = i % 12, sd = q & 1 ? 1 : -1, sz = MESS.seat0 + (q >> 1) * MESS.pitch, aisle = table + sd * 1.5; o.x = table + sd * 0.72; o.z = sz; o.yaw = -sd * Math.PI / 2; o.mode = 'sit'; o.via = [MESS.door[0], MESS.door[1], [MESS.door[1][0], MESS.north], [aisle, MESS.north], [aisle, sz]]; } },   // in by the door, along the passage, down his aisle
  free: { spot(u, j, nco, o, e) { const i = nco ? u.n : j, g = i / 3 | 0, a = (i % 3) * 2.094 + g, cx = e[3][0] - 6 + g * 4.2, cz = e[3][1] + (g % 2) * 0.9; o.x = cx + Math.cos(a) * 0.85; o.z = cz + Math.sin(a) * 0.85; o.yaw = Math.atan2(cx - o.x, cz - o.z); o.mode = i % 3 === 1 ? 'hips' : 'stand'; } },
  turnin: { spot(u, j, nco, o, e) { rankSpot(e[3], e[4], nco ? u.n : j, 3, 0.75, 0.65, o); o.mode = 'stand'; } },   // gathered at their hut door, waiting to go in
  drill: { line: DRILL_S, v: 1.55, mode: 'march', halts: true },
  laps: { line: LAPS, v: 3.3, mode: 'run' },
  course: { solo(u, j, nco, s, dt) {   // each man runs the course, jogs back along its fence and goes again, a few seconds behind the man ahead
      if (nco) { if (!keepPlace(s, 47.4, CZ + 7.6, Math.PI / 2, 0, dt, 'walk')) return; s.mode = 'hips'; return; }
      const lz = CZ + (j % 3 - 1) * 1.1; if (!s.rp) { s.rp = []; s.rw = j * 4.5; }
      if (!s.rp.length) { if (Math.hypot(s.x - 48.4, s.z - lz) > 0.6 && !s.rq) { if (keepPlace(s, 48.4, lz, Math.PI / 2, 0, dt, 'walk')) s.rq = true; return; } if ((s.rw -= dt) > 0) { s.mode = 'stand'; s.speed = 0; turn(s, Math.PI / 2, dt); return; } s.rq = false; s.rw = 5 + (j % 3) * 2; s.rp = [[50.6, lz], [117.2, lz], [119.4, CZ], [136.9, CZ], [146.6, lz], [148.6, CZ + 6], [49.5, CZ + 6.2]]; }   /* (29 Dec: every man goes over the mud by the log. Two files in three used to run straight on through the mud beside it) */
      follow(s, s.rp, dt, s.rp.length > 2 ? 6.4 : 3.1);
    } },
};
function makeUnit(o) { const u = { files: 3, m: [], idx: -1, phase: 'do', d: 0, t: 0, lineIn: null, node: null, ...o }; units.push(u); return u; }
function unitMan(u, look, nco) { const i = u.m.length, m = makeMan(look, 0, 0, 0, 'stand', (s, dt) => unitCtrl(u, i, s, dt)); m.nco = !!nco; m.j = nco ? -1 : u.n++; u.m.push(m); return m; }
const planAt = (plan, t) => { let k = plan.length - 1; for (let i = 0; i < plan.length; i++) if (plan[i][0] <= t) k = i; return k; };
function unitTick(u, dt) {
  const t = game.stage === 'roam' ? DAY.t : 418, idx = planAt(u.plan, t), e = u.plan[idx], act = ACTS[e[2]];
  if (idx !== u.idx || RT.snap) {
    const first = u.idx < 0 || RT.snap; u.idx = idx; u.t = 0; for (const m of u.m) { m.rv = null; m.rp = null; m.rq = false; m.aim = false; m.arr = false; }
    if (first) { u.phase = 'do'; u.d = 0; u.node = e[1]; u.place = true; }
    else {   // fall in where they stand, then march by the camp's ways to the next place
      let cx = 0, cz = 0; for (const m of u.m) { cx += m.x; cz += m.z; } cx /= u.m.length; cz /= u.m.length; if (messExit(cx, cz)) { cx = WAY.mess[0]; cz = WAY.mess[1]; }   /* a platoon at table falls in outside the mess hall, not among the benches */
      const pts = wayPath(u.node || nearWay(cx, cz), e[1]), end = act.line ? act.line.Q[0] : act.solo ? [47, CZ + 5] : e[3] || WAY[e[1]];
      u.lineIn = marchLine([[cx, cz], ...pts.filter(p => Math.hypot(p[0] - cx, p[1] - cz) > 3), end]); u.phase = 'fall'; u.d = 0; u.node = e[1];
    }
  }
  const double = e[2] === 'laps' || u.double || (u.phase !== 'do' && u.lineIn && u.lineIn.len > 150), v = double ? 3.3 : 1.55;   // a long way to go (the range is outside the west gate) is covered at the double
  if (u.phase === 'fall') { u.t += dt; let ready = true; for (const m of u.m) if (!m.arr) ready = false; if (ready || u.t > 16) { u.phase = 'move'; u.t = 0; } }
  else if (u.phase === 'move') { u.d += v * dt; if (u.d >= u.lineIn.len) { u.phase = 'do'; u.d = 0; u.t = 0; for (const m of u.m) m.arr = false; } }
  else if (act.line) { u.t += dt; u.halt = act.halts && u.t % 52 > 45; if (!u.halt) u.d += act.v * dt; }
  u.v = u.phase === 'move' ? v : u.phase === 'do' && act.line && !u.halt ? act.v : 0; u.mv = u.phase === 'do' && act.line ? act.mode : double ? 'run' : 'march';
}
function unitCtrl(u, i, s, dt) {
  if (i === 0) { if (RT.frame !== frameNo) routinesTick(dt); unitTick(u, dt); }
  const e = u.plan[u.idx], act = ACTS[e[2]], o = rA2, back = s.nco ? 0.3 : (s.j / u.files | 0) * 1.25, lat = s.nco ? -((u.files - 1) / 2) * 1.05 - 1.1 : (s.j % u.files - (u.files - 1) / 2) * 1.05;
  if (u.phase !== 'do' || act.line) {   // in the column: falling in, on the march, or going round at drill
    if (!u.place && !s.xv) s.xv = messExit(s.x, s.z); if (u.place) s.xv = null;   /* a man still in the mess hall leaves it by the door before he falls in */
    if (s.xv && s.xv.length) { s.lift = 0; s.aim = false; s.arr = false; if (keepPlace(s, s.xv[0][0], s.xv[0][1], s.yaw, 0, dt, 'walk')) s.xv.shift(); else s.mode = s.speed > 3 ? 'run' : 'walk'; return; } s.xv = null;
    colSlot(u.phase === 'do' ? act.line : u.lineIn, u.d, back, lat, o); if (u.place) { s.x = o.x; s.z = o.z; s.yaw = o.yaw; }
    s.aim = false; s.arr = keepPlace(s, o.x, o.z, o.yaw, u.v, dt, u.mv); return;
  }
  if (act.solo) { if (u.place && !s.nco) { s.x = 48.4 - (s.j / 3 | 0) * 1.2; s.z = CZ + 4 + (s.j % 3) * 0.9; } act.solo(u, s.j, s.nco, s, dt); return; }
  o.via = null; o.aim = false; act.spot(u, s.j, s.nco, o, e);
  if (u.place) { s.x = o.x; s.z = o.z; s.yaw = o.yaw; s.arr = true; s.rv = []; }
  if (!s.arr) { if (!s.rv) s.rv = o.via ? o.via.map(p => p.slice()) : []; s.aim = false; if (s.rv.length) { if (keepPlace(s, s.rv[0][0], s.rv[0][1], s.yaw, 0, dt, 'walk')) s.rv.shift(); else s.mode = s.speed > 3 ? 'run' : 'walk'; return; } if (!keepPlace(s, o.x, o.z, o.yaw, 0, dt, 'walk')) return; s.arr = true; }
  s.x = o.x; s.z = o.z; turn(s, o.yaw, dt * 1.5); s.mode = o.mode; s.speed = 0; s.aim = o.mode === 'aim';
  if (o.mode === 'pt') ptDo(s, RT.clock + units.indexOf(u) * 41, s.nco); else if (o.mode === 'sit') { s.ph += dt * 2.2; s.lift = -0.43; } else s.lift = 0;
}
const rA2 = {};
function routinesTick(dt) {   // once a frame: the shared clock, and whether everyone must be dropped straight into place (a new day, a jump in time, the mission starting or ending)
  RT.frame = frameNo; RT.clock += dt; for (const u of units) u.place = false;
  const jump = Math.abs(DAY.t - RT.lastT) > 6 || RT.stage !== game.stage; RT.lastT = DAY.t; RT.stage = game.stage; RT.snap = jump || RT.first !== true; RT.first = true;
  RT.halt = RT.clock % 52 > 45; if (!RT.halt) RT.drillD += RT.drillV * dt;   // your own platoon's drill circuit
  guardTick(dt);
}

// ---- the guard at the gate ----
const GUARD = { k: -1, stage: 0, t: 0, m: [], cpl: null, posts: [[-5.2, -36.2], [5.6, -36.2]], rest: [[-14.6, -33.3], [-13.3, -33.3]], cplHome: [-12, -31.4] };
function guardTick(dt) {
  const k = Math.floor(DAY.t / 120), G = GUARD;
  if (k !== G.k) { if (G.k < 0 || RT.snap) { G.stage = 0; G.snapTo = true; } else { G.stage = 1; G.t = 0; } G.k = k; }
  if (G.stage === 2 && (G.t += dt) > 5) G.stage = 3;
}
function guardCtrl(s, dt) {
  const G = GUARD, on = (G.k & 1) === (s.pair), i = s.gi; let tx, tz, yaw, md = 'stand', v = 0;
  if (s === G.cpl) {
    if (G.stage === 1 || G.stage === 2) { tx = 0.4; tz = -33.6; yaw = Math.PI; } else { tx = G.cplHome[0]; tz = G.cplHome[1]; yaw = Math.PI / 2; md = 'hips'; }
  } else if (on) {   // the relief: up behind the post, wait to take over, then onto it
    if (G.stage === 1 || G.stage === 2) { tx = G.posts[i][0]; tz = G.posts[i][1] + 2.0; yaw = Math.PI; } else { tx = G.posts[i][0]; tz = G.posts[i][1]; yaw = Math.PI; }
  } else {   // the old guard: holds the post until relieved, then back to the guard's corner
    if (G.stage === 1) { tx = G.posts[i][0]; tz = G.posts[i][1]; yaw = Math.PI; } else if (G.stage === 2) { tx = G.posts[i][0]; tz = G.posts[i][1]; yaw = 0; } else { tx = G.rest[i][0]; tz = G.rest[i][1]; yaw = Math.PI / 2; md = i ? 'hips' : 'stand'; }
  }
  if (G.snapTo) { s.x = tx; s.z = tz; s.yaw = yaw; }
  const there = keepPlace(s, tx, tz, yaw, 0, dt, 'march'); s.gThere = there; if (there) s.mode = md;
  if (s === G.cpl) {   // the corporal of the guard watches the stages through
    if (G.snapTo) G.snapTo = false;
    if (G.stage === 1 && G.m.every(m => m.gThere) && there) { G.stage = 2; G.t = 0; }
    if (G.stage === 3 && G.m.every(m => m.gThere) && there) G.stage = 0;
  }
}

// ---- men on errands ----
function errand(look, stops, v = 1.7, direct = false) {   // stops: [x, z, seconds to stay, how he stands there, which way he faces]
  const st = { i: 0, path: [], wait: 0 };
  return makeMan(look, stops[0][0], stops[0][1], stops[0][4] || 0, 'stand', (s, dt) => {
    const p = stops[st.i];
    if (st.path.length) { follow(s, st.path, dt, v); s.lift = 0; if (s.mode === 'crawl') s.mode = 'walk'; return; }
    s.mode = p[3] || 'stand'; s.speed = 0; turn(s, p[4] || 0, dt * 2);
    if ((st.wait += dt) > p[2]) { st.wait = 0; st.i = (st.i + 1) % stops.length; const q = stops[st.i]; st.path = direct ? [[q[0], q[1]]] : [...wayPath(nearWay(p[0], p[1]), nearWay(q[0], q[1])), [q[0], q[1]]]; }
  });
}

function buildRoutines(hi) {
  // 2nd Platoon, in field uniform: drill, the obstacle course, the range, meals at the first sitting
  const p2 = makeUnit({ name: '2nd Platoon', n: 0, files: 3, plan: [[330, 'mid', 'form', [-22, -4], Math.PI], [360, 'mess', 'mess'], [415, 's', 'drill'], [505, 'courseW', 'course'], [660, 'mess', 'mess'], [742, 'range', 'range'], [925, 'mess', 'mess'], [1020, 'st1', 'free', [-14, 27.6]], [1290, 'st2', 'turnin', [-3.1, 45], -Math.PI / 2]] });
  for (let i = 0, n = hi ? 9 : 6; i < n; i++) unitMan(p2, OD[(i + 4) % 10]); unitMan(p2, 'nco', true);
  // 3rd Platoon, in training kit: calisthenics inside the gate, double time round the parade ground, the jump tower, the course, meals after you
  const p3 = makeUnit({ name: '3rd Platoon', n: 0, files: 2, double: true, plan: [[330, 'pt', 'pt', [24.5, -27], Math.PI], [420, 'north', 'laps'], [465, 'jump', 'class', [-60, -5.4], Math.PI], [525, 'mess', 'mess'], [600, 's', 'drill'], [690, 'pt', 'pt', [24.5, -27], Math.PI], [790, 'mess', 'mess'], [860, 'courseW', 'course'], [1000, 'north', 'laps'], [1090, 'mess', 'mess'], [1150, 'st1', 'free', [18, 27.6]], [1290, 'st2', 'turnin', [3.1, 56], Math.PI / 2]] });
  for (let i = 0, n = hi ? 10 : 5; i < n; i++) unitMan(p3, PT[i % 4]); unitMan(p3, 'nco', true);
  // the guard: two on the gate, two resting in the guard's corner, and the corporal who marches the relief out every two hours, day and night
  for (let i = 0; i < 4; i++) { const m = makeMan(OD[(i * 3 + 1) % 10], 0, 0, 0, 'stand', guardCtrl); m.pair = i >> 1; m.gi = i & 1; m.keep = true; GUARD.m.push(m); }
  GUARD.cpl = makeMan('od7', 0, 0, 0, 'hips', guardCtrl); GUARD.cpl.keep = true;
  // the sentry on the motor pool walks his post
  errand('od2', [[-100, 34.4, 5, 'stand', Math.PI], [-80, 34.4, 5, 'stand', Math.PI]], 1.3, true).keep = true;
  // the company runner with messages: orderly room, the mess, the guard, the range
  errand('od6', [[HQ.x - 1.3, HQ.z + 11.4, 10, 'stand', Math.PI], [52.9, 12.2, 6, 'stand', Math.PI / 2], [-11, -30.4, 7, 'stand', -Math.PI / 2], [RXO - 40.4, -9, 6, 'stand', -Math.PI / 2]], 2.1);
  // the duty sergeant on his rounds: the gate, the calisthenics field, the course, the mess, headquarters, the range
  errand('nco', [[3.4, -32.6, 8, 'hips', Math.PI], [15.5, -24, 7, 'hips', Math.PI / 2], [45.2, CZ + 8.8, 8, 'hips', Math.PI / 2], [52.8, 8.2, 6, 'hips', Math.PI / 2], [HQ.x + 1.9, HQ.z + 11, 8, 'stand', Math.PI], [-54, -7.5, 7, 'hips', -Math.PI / 2], [RXO - 40.2, -18, 8, 'hips', -Math.PI / 2]], 1.5);
  if (hi) {
    // the mail orderly goes door to door down the company street
    errand('od9', [[-62, 27.8, 18, 'stand', Math.PI / 2], [-3.2, 34, 5, 'stand', -Math.PI / 2], [3.2, 45, 5, 'stand', Math.PI / 2], [-3.2, 56, 5, 'stand', -Math.PI / 2], [3.2, 67, 5, 'stand', Math.PI / 2], [41, 30.4, 6, 'stand', Math.PI / 2]], 1.6);
    // a mechanic between the trucks and the supply hut
    errand('od5', [[-84, 35.6, 14, 'hips', 0], [-96, 35.6, 10, 'hips', 0], [-28, 31.2, 8, 'hips', 0]], 1.6);
    // the cook's helper fetching water for the kitchen
    errand('pt1', [[56.7, 12.95, 8, 'stand', -Math.PI / 2], [48.3, 3.0, 10, 'hips', -Math.PI / 2]], 1.5, true);   /* the straight line between his two stops runs through the middle of the hall's doorway */
  }
}
