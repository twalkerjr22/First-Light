// ---------- what a man's face shows ----------
// 27 Dec; Troy: "can we use facial expressions? So when men are wounded they should[n't] have the same expression as when they aren't wounded. Same thing for the medic trying to help an injured
// soldier etc. remember these things will be during combat". The shapes are made in 08-trial-heads.js (`looks`); here is when each is worn. A man with nothing the matter keeps the face he always had: shut, level mouth.
// A face comes from what he is doing, so nobody has to set it. For anything else, m.look: 'fear', 'alert', 'effort', 'pain' or 'cry' (a man under fire, a man who sees a friend hit).
// The numbers: brow down, inner brow up, eyes narrowed, teeth, mouth open, eyes shut. Each man goes by his own clock, so two men side by side are never at the same moment of it.
const FX = { none: [0, 0, 0, 0, 0, 0], fear: [0, 1.15, 0, 0.12, 0.34, 0], alert: [0.6, 0, 0.35, 0, 0, 0], effort: [0.85, 0, 0.7, 0.8, 0, 0], pain: [1, 0, 1, 0.95, 0, 0], shutPain: [1, 0, 1, 1, 0, 1], cry: [0.9, 0.35, 1, 0.5, 0.85, 1], pant: [0.45, 0.8, 0.3, 0, 0.35, 0], tight: [0.7, 0, 0.45, 0, 0, 0], work: [0.75, 0, 0.35, 0, 0, 0], worry: [0.1, 1, 0.1, 0, 0.08, 0], drained: [0.1, 0.55, 0.4, 0, 0.16, 0], out: [0.1, 0.4, 0.4, 0, 0.14, 1], dead: [0, 0, 0, 0, 0.24, 1] };
// a round of faces one after another: [how long, which] ...
function fxRound(t, L) { let all = 0; for (const [d] of L) all += d; let u = ((t % all) + all) % all; for (const [d, f] of L) { if (u < d) return FX[f]; u -= d; } return FX.none; }
const fxBad = m => { let s = 0; if (m.wounds) for (const w of m.wounds) s = Math.max(s, w.sev); return s; };
function faceFor(m) { const t = m.fxT, n = m.mode === 'act' && m.ac ? m.ac.n : '', job = m.mode === 'act' && m.ac && m.ac.job, sev = fxBad(m); if (m.dead) return m.deadT > 0.12 ? FX.dead : FX.shutPain; if (m.look) return FX[m.look] || FX.none;
  if (sev) { if (m.eased) return fxRound(t, [[3.4, 'out'], [1.6, 'drained']]);   /* (the morphine has taken hold) */ if (sev === 1) return fxRound(t, [[2.6, 'tight'], [0.7, 'pain'], [1.9, 'alert']]);
    if (m.mode === 'dragged') { const st = m.dg && m.dg.D.st; return st === 'go' || st === 'up' || st === 'set' ? fxRound(t, [[0.9, 'shutPain'], [0.6, 'cry'], [0.7, 'pain'], [0.5, 'pant']]) : fxRound(t, [[1.6, 'pain'], [1.2, 'pant']]); }
    if (job) return m.ac.part === 'litter' ? fxRound(t, [[2, 'drained'], [1.2, 'pain'], [1.6, 'out']]) : fxRound(t, [[1.2, 'shutPain'], [0.8, 'pain'], [0.6, 'cry'], [0.6, 'pant']]);
    if (n === 'hurtWrithe') return fxRound(t, sev > 2 ? [[1, 'shutPain'], [1.1, 'cry'], [0.7, 'pain'], [0.8, 'cry'], [0.8, 'pant']] : [[1.3, 'shutPain'], [0.9, 'pain'], [0.8, 'cry'], [1.1, 'pant']]);
    if (n === 'hurtStill') return fxRound(t, [[2.4, 'out'], [1.4, 'drained'], [0.8, 'pain']]); if (n === 'hurtMoan') return fxRound(t, [[1.6, 'shutPain'], [1.3, 'pant'], [0.9, 'pain'], [1, 'drained']]);
    return fxRound(t, [[1.7, 'pain'], [0.7, 'shutPain'], [1, 'pant'], [0.9, 'pain']]); }
  if (n === 'kneel' && (m.tend || (m.care && m.care.st !== 'done'))) { const h = m.tend || m.care.hurt; return fxBad(h) > 2 ? fxRound(t, [[2.6, 'work'], [1.4, 'worry'], [1.8, 'work'], [0.8, 'effort']]) : fxRound(t, [[4.2, 'work'], [1.3, 'worry']]); }   /* (Pruitt: his mind on the work, and now and then what he thinks of it) */
  if ((n === 'kneelDown' || m.mode === 'run') && m.care && m.care.st !== 'done') return FX.worry;
  if (m.dgD && m.dgD.st !== 'done') { const s = m.dgD.st; return s === 'go' || s === 'up' ? fxRound(t, [[1.1, 'effort'], [0.6, 'tight']]) : FX.tight; }
  if (job && m.ac.part === 'lift') return fxRound(t, [[1.6, 'effort'], [0.7, 'tight']]); if (job && m.ac.part === 'raise') return m.lit && m.lit.t > 3.2 && m.lit.t < 8.6 ? FX.effort : FX.work;
  if (n === 'walkStd' && m.ac.o && m.ac.o.pose === carryBend) return fxRound(t, [[1.3, 'effort'], [0.9, 'tight']]); if (m.lit && m.mode === 'act') return m.lit.on ? fxRound(t, [[2, 'tight'], [0.8, 'effort']]) : FX.work;
  if (/^crouch/.test(n)) return FX.alert; return FX.none; }
const fxReady = m => { const h = m.head3; if (!h || !h.isSkinnedMesh || !h.userData.pick) return false; if (h.morphTargetInfluences && h.morphTargetInfluences.length > 4) return true; const was = h.morphTargetInfluences ? h.morphTargetInfluences[0] : 0; h.geometry = gptHead(m, h.userData.pick, h.userData.hat, true).geometry; h.updateMorphTargets(); h.morphTargetInfluences[0] = was; return true; };
// his own face again, at once: for a man out of sight
function fxOff(m) { const inf = m.head3 && m.head3.morphTargetInfluences; if (inf) for (let i = 1; i < inf.length; i++) inf[i] = 0; if (inf && m.fxTalk) inf[0] = 0; m.fx = null; m.fxTalk = 0; if (m.fxShut && m.lid) m.lid.visible = false; m.fxShut = false; }
// every frame, for a man near enough for his face to be seen
function faceStep(m, dt) { m.fxT = (m.fxT ?? hash(m.i, 41) * 9) + dt * (0.85 + 0.3 * hash(m.i, 43)); const W = faceFor(m); if (W === FX.none && !m.fx) return; if (!m.fx) { if (!fxReady(m)) return; m.fx = [0, 0, 0, 0, 0, 0]; } if (!fxReady(m)) return; const f = m.fx, k = 1 - Math.exp(-dt * 8), inf = m.head3.morphTargetInfluences; let sum = 0; for (let i = 0; i < 6; i++) { f[i] += (W[i] - f[i]) * (i === 5 ? 1 - Math.exp(-dt * 14) : k); sum += f[i]; }
  for (let i = 0; i < 4; i++) inf[i + 1] = f[i]; m.fxTalk = f[4]; m.fxShut = f[5] > 0.5; if (sum < 0.01 && W === FX.none) { for (let i = 0; i < 4; i++) inf[i + 1] = 0; m.fx = null; m.fxTalk = 0; m.fxShut = false; } }
