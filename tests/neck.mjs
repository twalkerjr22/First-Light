// A man's jaw and neck, close and from low down, held long enough for him to turn his head to you, at mid-morning and at noon.   tests/run.sh neck <name>   (FL_Q=faceted for the faceted men; FL_T=611 for another minute of the day)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const tag = process.argv[2] || 'a';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:800,height:640}, deviceScaleFactor:1 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.env.FL_Q ? '&' + process.env.FL_Q : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
await q.evaluate((T) => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1/30); g.DAY.t = T; g.daySnap(); for (let i = 0; i < 60; i++) g.update(1/30);
  for (const id of ['lookbar', 'hud', 'tip', 'hint', 'toast', 'prompt', 'objective']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } document.body.classList.add('shot'); document.querySelectorAll('button').forEach(b => { if (b.textContent.trim().toUpperCase() === 'MENU') b.style.display = 'none'; });
  const row = g.mates.slice(0, 5); row.forEach((m, k) => { m.ctrl = s => { s.x = 63.88 + k * 0.9; s.z = 27.9; s.yaw = s.home = 0; s.mode = 'stand'; s.speed = 0; s.lift = 0; s.aim = false; if (s.gun) s.gun.visible = false; }; m.ctrl(m); }); for (let i = 0; i < 60; i++) g.update(1/30); window.__row = row; }, +(process.env.FL_T || 611));
const shot = async (name, k, ang, dist, h, pitch) => { await q.evaluate(([k, ang, dist, h, pitch]) => { const g = __g, m = window.__row[k], fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), dx = fx * Math.cos(ang) - fz * Math.sin(ang), dz = fx * Math.sin(ang) + fz * Math.cos(ang), p = g.player;
    const set = () => { p.x = m.x + dx * dist; p.z = m.z + dz * dist; p.yaw = Math.atan2(dx, dz); p.pitch = pitch; p.vx = p.vz = 0; p.eye = h; }; for (let i = 0; i < 90; i++) { set(); g.update(1/30); } set(); g.render(); }, [k, ang, dist, h, pitch]); await q.screenshot({ path: `neck_${tag}_${name}.png` }); };
for (const k of [0, 1, 3]) { await shot('m' + k + 'a', k, 0.9, 0.7, 1.35, 0.3); await shot('m' + k + 'b', k, -1.1, 0.7, 1.35, 0.3); }
await shot('row', 2, 1.25, 1.5, 1.3, 0.12);   // down the row from one end, as he stands at the range
if (process.env.FL_DIAG) { await q.evaluate(() => { for (const m of window.__row) if (m.head3) { m.head3.receiveShadow = false; m.head3.material = m.head3.material.clone(); m.head3.material.needsUpdate = true; } }); await shot('m0a_noshadow', 0, 0.6, 0.62, 1.42, 0.38); }
await b.close();
