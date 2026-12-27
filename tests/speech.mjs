// Rourke's first speech with his voice: a still from the middle of every shot, the words on screen there, and that picture, words and voice keep together in real time.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'] });
const q = await (await b.newContext({ viewport:{ width: 844, height: 390 } })).newPage(); q.on('pageerror', e => console.log('PAGEERR ' + e.message)); q.on('console', m => { if (/voice/.test(m.text())) console.log('LOG ' + m.text()); });
await q.goto('http://localhost:8767/test.html?test&look'); await q.waitForFunction(() => window.__g, null, { timeout: 150000 });
const run = js => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js), out = process.argv[2] || 's';
await run(`document.getElementById('go').onclick(); for (let i = 0; i < 6; i++) g.update(1/30); g.sceneAddress(); 0`);
if (process.env.FL_STILLS !== '0') { await run(`g.VO.buf = new Proxy({}, { get: () => undefined }); for (let i = 0; i < 280; i++) g.update(1/30); 0`);   // no voice for the stills: the clock is moved by hand
  const shots = JSON.parse(await run(`JSON.stringify(g.SC.shots.map((s, i, a) => [s.t, i + 1 < a.length ? a[i + 1].t : g.SC.dur]))`));
  for (let i = 0; i < shots.length; i++) { if (process.env.FL_SHOTS && !process.env.FL_SHOTS.split(',').includes(String(i))) continue; const [a, z] = shots[i], t = a + (z - a) * 0.55; const w = await run(`g.SC.t = ${t}; for (let i = 0; i < 4; i++) g.update(1/60); g.render(); document.getElementById('scLine').textContent`); await q.waitForTimeout(500); await q.screenshot({ path: `/home/claude/first-light/tests/.out/speech_${out}_${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 82, timeout: 180000 }); console.log(i, a.toFixed(1), (z - a).toFixed(1) + 's', w.slice(0, 90)); }
} else { for (let k = 0; k < 24; k++) { console.log(await run(`(() => { g.update(1/30); return JSON.stringify({ scene: +g.SC.t.toFixed(2), voice: +g.voiceAt().toFixed(2), on: g.SC.on, words: document.getElementById('scLine').textContent.slice(14, 60) }); })()`)); if (k === 2) await run('g.SC.t = 8.8; 0'); await q.waitForTimeout(k < 4 ? 500 : 6500); } }
await b.close();
