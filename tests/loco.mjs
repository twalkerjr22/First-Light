// The recorded walks and runs, one at a time on one man: where in each his left foot is furthest ahead (LOCO.at), how low his soles come, and how fast a foot on the ground goes back under him.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{ width: 700, height: 560 } })).newPage(); q.on('pageerror', e => console.log('PAGEERR ' + e.message));
await q.goto('http://localhost:8767/test.html?test&look'); await q.waitForFunction(() => window.__g, null, { timeout: 150000 });
console.log(await q.evaluate(() => { const g = __g, m = g.men.find(m => m.name === 'Pvt. Hollis'), L = g.LOCO, out = [];
  const w = b => { const e = b.matrixWorld.elements; return [e[12], e[13], e[14]]; };
  m.o.position.set(0, 0, 0); m.o.rotation.set(0, 0, 0); m.mx.stopAllAction(); const sc = m.o.scale.y;
  const clips = Object.fromEntries(m.mx._actions.map(a => [a.getClip().name, a.getClip()]));
  for (const n of Object.keys(L.at)) { const clip = n === 'Walk' ? m.acts.Walk.getClip() : g.trooperClips()[n], a = m.mx.clipAction(clip); a.reset().setEffectiveWeight(1).play(); a.timeScale = 0; const N = 60, R = [];
    for (let i = 0; i < N; i++) { a.time = i / N * clip.duration; m.mx.update(0); m.o.updateMatrixWorld(true); const h = w(m.B.Hips), l = w(m.B.LeftFoot), r = w(m.B.RightFoot), lt = w(m.B.LeftToeBase), rt = w(m.B.RightToeBase); R.push({ l: -(l[2] - h[2]) / sc, r: -(r[2] - h[2]) / sc, ly: l[1] / sc, ry: r[1] / sc, lt: lt[1] / sc, rt: rt[1] / sc, hy: h[1] / sc }); }
    let k = 0, kr = 0; R.forEach((v, i) => { if (v.l > R[k].l) k = i; if (v.r > R[kr].r) kr = i; }); const min = f => Math.min(...R.map(f)), sp = []; for (let i = 0; i < N; i++) { const p = R[i], s = R[(i + 1) % N]; if (p.ly < min(v => v.ly) + 0.025) sp.push((p.l - s.l) * N / clip.duration); }
    out.push(`${n.padEnd(6)} dur ${clip.duration.toFixed(3)} len ${L.len[n].toFixed(2)} pace ${(L.len[n] / clip.duration).toFixed(2)}  left ahead at ${(k / N).toFixed(2)}, right at ${(kr / N).toFixed(2)}  ankle low ${min(v => v.ly).toFixed(3)}/${min(v => v.ry).toFixed(3)} toe low ${min(v => v.lt).toFixed(3)}/${min(v => v.rt).toFixed(3)} hips ${min(v => v.hy).toFixed(2)}  foot back at ${(sp.reduce((x, y) => x + y, 0) / sp.length).toFixed(2)}`); a.stop(); }
  const s = m.acts.Stand; s.reset().setEffectiveWeight(1).play(); m.mx.update(0); m.o.updateMatrixWorld(true); out.push('standing: ankle ' + (w(m.B.LeftFoot)[1] / sc).toFixed(3) + ' toe ' + (w(m.B.LeftToeBase)[1] / sc).toFixed(3) + ' hips ' + (w(m.B.Hips)[1] / sc).toFixed(2)); return out.join('\n'); }));
await b.close();
