// node tests/fingerprint.mjs (with tests/.root built and served on 8767): for every baked shape of the soldier, a fingerprint of its points, of its hands alone, and of the two grip shapes; and triangle counts
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import crypto from 'crypto';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{ width: 200, height: 120 } })).newPage(); q.on('pageerror', e => console.log('PAGEERR ' + e.stack.slice(0, 500)));
await q.goto('http://localhost:8767/test.html?test&look'); await q.waitForFunction(() => window.__g, null, { timeout: 90000 });
const r = await q.evaluate(() => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 6; i++) g.update(1/30); const out = {}, seen = new Map();
  const take = (label, ge) => { if (!ge || seen.has(ge.uuid)) return; seen.set(ge.uuid, 1); const P = ge.attributes.position, H = ge.attributes.aHand, M = ge.morphAttributes.position || [], r6 = x => Math.round(x * 1e5);
    const all = [], hand = [], grip = []; for (let i = 0; i < P.count; i++) { const p = [r6(P.getX(i)), r6(P.getY(i)), r6(P.getZ(i))]; all.push(...p); if (H && H.getX(i) > 0.5) { hand.push(...p); for (const m of M.slice(-3)) grip.push(r6(m.getX(i)), r6(m.getY(i)), r6(m.getZ(i))); } }
    const W = ge.attributes.skinWeight, I = ge.attributes.skinIndex, sw = []; for (let i = 0; i < P.count; i++) sw.push(I.getX(i), I.getY(i), I.getZ(i), r6(W.getX(i)), r6(W.getY(i)), r6(W.getZ(i)));
    out[label] = { points: P.count, tris: (ge.index ? ge.index.count : P.count) / 3, all: all.join(','), hand: hand.join(','), grip: grip.join(','), sw: sw.join(','), handPts: hand.length / 3 }; };
  for (const m of g.men) if (m.mesh) take('worn by ' + m.name, m.mesh.geometry);
  const m = g.men.find(m => m.mesh && m.name && /Marchetti/.test(m.name)) || g.men.find(m => m.mesh); for (const k of ['suit', 'work', 'workhel', 'gym']) { g.kitWear(m, k); take('kit ' + k, m.mesh.geometry); } g.kitWear(m, 'suit');
  if (g.trooper) for (const n of ['gpt', 'gptbare', 'gptcap', 'gptcaplt', 'gptgym', 'gptwork', 'gptworkhel', 'gptworkcapt', 'gptworklt']) if (g.trooper.shapes[n]) { seen.clear(); take('shape ' + n, g.trooper.shapes[n].geometry); }   // every baked outfit by name (29 Dec), whoever happens to be wearing what
  return out; });
if (r.err) { console.log('no shapes:', r.err.slice(0, 600)); } else for (const k in r) { const h = s => crypto.createHash('md5').update(s).digest('hex').slice(0, 10); console.log(k.padEnd(26), 'points', String(r[k].points).padStart(6), 'tris', String(Math.round(r[k].tris)).padStart(6), 'all', h(r[k].all), 'weights', h(r[k].sw), 'handPts', r[k].handPts, 'hand', h(r[k].hand), 'grip', h(r[k].grip)); }
await b.close();
