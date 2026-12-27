// The men's builds side by side: node tests/builds.mjs <name> [field]. Each man's height is measured from the ground to the top of his head.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; const out = process.argv[2] || 'b', field = process.argv[3] === 'field';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{ width: 1400, height: 520 } })).newPage(); q.on('pageerror', e => console.log('PAGEERR ' + e.message));
await q.goto('http://localhost:8767/test.html?test&look'); await q.waitForFunction(() => window.__g, null, { timeout: 150000 });
const run = js => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
await run(`document.getElementById('go').onclick(); for (let i = 0; i < 6; i++) g.update(1/30); g.sceneAddress(); g.VO.buf = new Proxy({}, { get: () => undefined }); for (let i = 0; i < 280; i++) g.update(1/30); document.getElementById('scene').style.display = 'none'; ${field ? 'g.DAY.t = 610; g.daySnap(); ' : ''}0`);
const ROWS = [['Pvt. Rudd','Pvt. Castellano','Pvt. Avery','Pvt. Lindqvist','Pfc. Marchetti','Pfc. Novak']];
for (let r = 0; r < ROWS.length; r++) for (const [vw, yaw, mode] of [['aim', -1.1, 'aim'], ['aimf', .5, 'aim'], ['wind', 1.0, 'stand']]) {
  await run(`(() => { const N = ${JSON.stringify(ROWS[r])}, row = N.map(n => g.men.find(m => m.name === n)); window.__row = row; g.capt && (g.capt.path = []); g.SC.watch = () => null; g.SC.rkYaw = null; g.SC.t = 20; g.SC.shots = [{ t: 0, from: [2.6, 1.15, 0], look: [2.6, .93, -14], fov: 24, lit: [.8, 1.5] }]; row.forEach((m, k) => { m.ctrl = s => { s.x = k * 1.05 - .05; s.z = -8.4; s.yaw = ${yaw}; s.mode = '${mode}'; s.easy = ${mode === 'stand'}; s.tire = 1;  s.speed = 0; s.lift = 0; s.aim = ${mode === 'aim'}; s.sal = null; s.salCd = 999; s.path = []; s.vs = 0; if (s.gun) s.gun.visible = ${mode === 'aim'}; }; }); for (let i = 0; i < 40; i++) { g.update(1/30); for (const m of g.men) if (!row.includes(m)) m.o.visible = false; } g.render(); return 0; })()`);
  await q.waitForTimeout(500); await q.screenshot({ path: `tests/.out/builds_${out}_${r}_${vw}.jpg`, type: 'jpeg', quality: 88, timeout: 180000 }); }
await b.close();
