// ---------- morning exercise ----------
// 27 Dec; Troy, of the men doing jumping jacks by the fence, whose arms and legs were swung by a sum: "Can we get proper Mixamo animations for this type of stuff? Right now the
// animation looks awful". So exercise is five recordings of real men, each with its own way in and its way out: jumping jacks, squats, push-ups, sit-ups, burpees. The Army's list of
// November 1942 (Training Circular 87) has the last four, done together to a count, and no jumping jack; he asked for those, and they open the morning.
// A platoon does them together: everyone is at the same count, give or take a tenth of a second, because all go by one clock (`clock`, seconds). A man who walks up in the middle of a
// set waits for the next one; a man called off in the middle finishes the count he is on and gets up before he goes anywhere. The sergeant in front does the ones marked `lead` with
// them and stands and counts the rest. Any man told `ptDo(m, clock)` does it, anywhere.
// Each recording ends exactly where the next begins, hips included, so a man comes back to the spot he started from.
const PTSET = [{ in: 'jackIn', go: 'jack', out: 'jackOut', n: 14, lead: true, work: 0.7 }, { go: 'squat', n: 8, lead: true, work: 0.9 }, { in: 'pushIn', go: 'push', out: 'pushOut', n: 10, work: 1.1 }, { in: 'situpIn', go: 'situp', out: 'situpOut', n: 7, work: 0.8 }, { in: 'burpIn', go: 'burp', out: 'burpOut', n: 5, work: 1.7 }];
const PTX = { on: !!(REC && REC.c.jack && REC.c.push), rest: 7, wear: 95, fade: 0.32, up: 0 };   // rest: seconds between sets.  wear: seconds of work that would wear out a middling man
if (PTX.on) { let t = 0; for (const s of PTSET) { s.at = t; s.a = s.in ? REC.c[s.in].dur : 0; s.b = REC.c[s.go].dur; s.c = s.out ? REC.c[s.out].dur : 0; s.len = s.a + s.b * s.n + s.c; t += s.len + PTX.rest; const h = REC.c[s.in || s.go].h, e = s.in ? h.length - 3 : 0; s.x = s.in ? h[e] - h[0] : 0; s.z = s.in ? h[e + 2] - h[2] : 0; } PTX.cycle = t; }
function ptWhere(clock, W) {   // where in the morning's work that second is: which set, which part of it (0 in, 1 at it, 2 out) and how far into the part; false between sets
  const T = ((clock % PTX.cycle) + PTX.cycle) % PTX.cycle; for (let i = 0; i < PTSET.length; i++) { const s = PTSET[i], t = T - s.at; if (t < 0 || t >= s.len) continue; W.i = i; W.g = t < s.a ? 0 : t < s.a + s.b * s.n ? 1 : 2; W.t = W.g === 0 ? t : W.g === 1 ? (t - s.a) % s.b : t - s.a - s.b * s.n; return true; } return false; }
const ptW = { i: 0, g: 0, t: 0 };
function ptDo(m, clock, lead) { m.mode = PTX.on ? 'pt' : 'hips'; m.ptc = clock; m.ptl = !!lead; m.lift = 0; m.speed = 0; }
function ptGate(m, dt, px, pz) {   // straight after his orders each frame, like crawlGate
  if (!PTX.on) return; const E = m.ex, told = m.mode === 'pt', jump = E === undefined || Math.hypot(m.x - px, m.z - pz) > 1.5;
  if (told) { const e = E || (m.ex = { on: false, busy: false, i: 0, g: 0, t: 0 }), lag = 0.02 + hash(m.i, 89) * 0.12 + 0.1 * (m.tire || 0), at = ptWhere(m.ptc - lag, ptW), mine = at && (!m.ptl || PTSET[ptW.i].lead);
    if (!at) e.on = true; else if (jump) e.on = true;
    if (mine && e.on) { e.busy = true; e.i = ptW.i; e.g = ptW.g; e.t = ptW.t; } else { e.busy = false; m.mode = 'hips'; } }
  else if (E && E.busy) { if (jump) { m.ex = null; return; }   // called off: to the end of the count, then up
    const s = PTSET[E.i]; E.t += dt; if (E.g === 0 && E.t >= s.a) { E.g = 2; E.t = 0; } else if (E.g === 1 && E.t >= s.b) { E.g = 2; E.t -= s.b; } if (E.g === 2 && E.t >= s.c) { m.ex = null; return; }
    m.x = px; m.z = pz; m.yaw = E.yaw ?? m.yaw; m.mode = 'pt'; m.speed = 0; m.lift = 0; }
  else if (E) m.ex = null; else m.ex = null;
  if (m.ex && m.ex.busy) { m.ex.yaw = m.yaw; m.tire = clamp((m.tire || 0) + dt * (m.fit ?? 1) * PTSET[m.ex.i].work / PTX.wear, 0, 0.95); } }
// Changing from standing with his hands on his hips to the recording and back is eased from however he was a moment ago, so no arm jumps.
function ptPlace(m, dt, X, Z, YW, gy) { const E = m.ex, on = m.mode === 'pt', key = actKey(m);   /* (the same easing serves every recording laid on a whole man: 09-wounded.js) */
  if (key !== (m.ptWas || '')) { const was = m.ptWas || ''; m.ptWas = key; if (key !== 'pt' && was !== 'pt' || key && was) { m.ptF = 0; easeCut(m); } else { const nb = REC.bones.length, q = m.ptQ || (m.ptQ = new Float32Array(nb * 4)), bl = m.rb || (m.rb = REC.bones.map(n => m.B[n])); for (let j = 0; j < nb; j++) if (bl[j]) bl[j].quaternion.toArray(q, j * 4); m.ptF = 1; } }
  else if (m.ptF > 0) m.ptF = Math.max(0, m.ptF - dt / PTX.fade);
  if (key.startsWith('job')) { m.ac.f = false; return true; } if (key.startsWith('act')) { actPlace(m, dt, X, Z, YW, gy); return true; } if (key === 'dragged') { dragPlace(m, dt, gy); return true; }
  if (!on || !E) return false; const s = PTSET[E.i], name = E.g === 0 ? s.in : E.g === 1 ? s.go : s.out, c = REC.c[name], h = c.h, f = recAt(c, E.t, false), i0 = Math.floor(f), i1 = Math.min(c.n - 1, i0 + 1), a = f - i0, o = m.o, sc = o.scale.y || 1, cy = Math.cos(YW), sy = Math.sin(YW);
  const hx = (lerp(h[i0 * 3], h[i1 * 3], a) - h[0] + (E.g ? s.x : 0)) * CRAWL.recSx * sc, hy = (lerp(h[i0 * 3 + 1], h[i1 * 3 + 1], a) - REC.stand) * sc, hz = (lerp(h[i0 * 3 + 2], h[i1 * 3 + 2], a) - h[2] + (E.g ? s.z : 0)) * CRAWL.recSz * sc;
  o.rotation.set(0, YW + Math.PI, 0); o.position.set(X + cy * hx - sy * hz, gy + hy + PTX.up * sc, Z - sy * hx - cy * hz); m.ptN = name; m.ptT = E.t; return true; }
function ptPose(m) { recPose(m, m.ptN, m.ptT, 1, false); }
function ptEase(m) { const w = smooth(0, 1, m.ptF), q = m.ptQ, bl = m.rb; for (let j = 0; j < bl.length; j++) if (bl[j]) bl[j].quaternion.slerp(recQ.fromArray(q, j * 4), w); }
