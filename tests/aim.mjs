// A man aiming his rifle, close, from six sides.   tests/run.sh aim <name>
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const tag = process.argv[2] || 'a';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:900,height:760}, deviceScaleFactor:1 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.env.FL_Q ? '&' + process.env.FL_Q : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const who = await q.evaluate(() => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1/30); g.DAY.t = 720; g.daySnap(); for (let i = 0; i < 60; i++) g.update(1/30);
  for (const id of ['lookbar', 'hud', 'tip', 'hint', 'toast', 'prompt', 'objective']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } document.body.classList.add('shot'); document.querySelectorAll('button').forEach(b => { if (b.textContent.trim().toUpperCase() === 'MENU') b.style.display = 'none'; });
  const row = [g.mates[0], g.mates[4], g.mates[2]]; g.mates.forEach((m, k) => { if (!row.includes(m)) m.ctrl = s => { s.x = 60 + k; s.z = 50; s.mode = 'stand'; s.speed = 0; }; });
  row.forEach((m, k) => { m.ctrl = s => { s.x = 63.9 + k * 2.6; s.z = 27.9; s.yaw = s.home = 0; s.mode = 'aim'; s.aim = true; s.speed = 0; s.lift = 0; }; m.ctrl(m); });
  for (let i = 0; i < 90; i++) g.update(1/30); window.__m = row[1]; return row.map(m => m.name || m.key); });
console.log(tag, JSON.stringify(who));
const shot = async (name, ang, dist, h, pitch = 0) => { await q.evaluate(([ang, dist, h, pitch]) => { const g = __g, m = window.__m, p = g.player, a = m.yaw + ang, set = () => { p.x = m.x + Math.sin(a) * dist; p.z = m.z + Math.cos(a) * dist; p.yaw = Math.atan2(Math.sin(a), Math.cos(a)); p.pitch = pitch; p.vx = p.vz = 0; p.eye = h; }; for (let i = 0; i < 4; i++) { set(); g.update(1/60); set(); g.render(); } }, [ang, dist, h, pitch]); await q.screenshot({ path: `aim_${tag}_${name}.png` }); };
await shot('front', 0.3, 1.7, 1.45); await shot('right', -1.5, 1.8, 1.45); await shot('left', 1.5, 1.8, 1.45); await shot('back', Math.PI - 0.4, 1.8, 1.55); await shot('high', 0.7, 1.5, 2.2, -0.5); await shot('far', 0.6, 4.2, 1.5);
await b.close();
