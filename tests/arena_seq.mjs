// A few seconds of the arena as a strip of pictures a tenth of a second apart, from behind your line, to judge movement.   tests/run.sh arena-seq <name> [start seconds] [pictures]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const tag = process.argv[2] || 'q', t0 = +(process.argv[3] || 6), n = +(process.argv[4] || 12);
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:640,height:400}, deviceScaleFactor:1 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
await q.evaluate(t0 => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1/30); __arena.A.atYou = false; __arena.go(); const R = __arena.AR, p = g.player; for (const id of ['lookbar','arenaHud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  const put = () => { Object.assign(p, { x: R.cx + R.gap + 4.2, z: R.cz - 0.2, yaw: Math.PI / 2 + 0.05, pitch: -0.12, vx: 0, vz: 0 }); p.y = 0; }; window.__put = put; for (let i = 0; i < t0 * 30; i++) { put(); g.update(1/30); } }, t0);
for (let i = 0; i < n; i++) { const st = await q.evaluate(() => { const g = __g; for (let k = 0; k < 3; k++) { __put(); g.update(1/30); } g.render(); g.render(); return __arena.A.us.map(a => a.st[0] + (a.m.gun && a.m.gun.visible ? '+' : '-')).join(' '); }); await q.waitForTimeout(150); await q.screenshot({ path: `seq_${tag}_${String(i).padStart(2,'0')}.jpg`, type: 'jpeg', quality: 70, timeout: 120000 }); console.log(i, st); }
await b.close();
