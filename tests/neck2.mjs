// The look test's Range scene as Troy stands in it: Sgt. Whitlock and Cpl. Dunne from close and low, at the scene's own time.   tests/run.sh neck2 <name>
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const tag = process.argv[2] || 'a';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:900,height:640}, deviceScaleFactor:1 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.env.FL_Q ? '&' + process.env.FL_Q : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const info = await q.evaluate(() => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1/30);
  const btn = [...document.querySelectorAll('#lookbar button')].find(e => e.textContent.trim().toUpperCase() === 'RANGE'); if (btn) btn.click(); for (let i = 0; i < 240; i++) g.update(1/30);
  for (const id of ['lookbar', 'hud', 'tip', 'hint', 'toast', 'prompt', 'objective']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } document.body.classList.add('shot'); document.querySelectorAll('button').forEach(b => { if (b.textContent.trim().toUpperCase() === 'MENU') b.style.display = 'none'; });
  const w = g.men.find(m => m.name === 'Sgt. Whitlock'), d = g.men.find(m => m.name === 'Cpl. Dunne'); window.__two = [w, d]; return { t: Math.round(g.DAY.t), w: w && [w.x, w.z, w.yaw, w.mode, w.shape], d: d && [d.x, d.z, d.yaw, d.mode], p: [g.player.x, g.player.z] }; });
console.log(tag, JSON.stringify(info));
const shot = async (name, k, ang, dist, h, pitch) => { await q.evaluate(([k, ang, dist, h, pitch]) => { const g = __g, m = window.__two[k], fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), dx = fx * Math.cos(ang) - fz * Math.sin(ang), dz = fx * Math.sin(ang) + fz * Math.cos(ang), p = g.player;
    const set = () => { p.x = m.x + dx * dist; p.z = m.z + dz * dist; p.yaw = Math.atan2(dx, dz); p.pitch = pitch; p.vx = p.vz = 0; p.eye = h; }; for (let i = 0; i < 3; i++) { set(); g.render(); } }, [k, ang, dist, h, pitch]); await q.screenshot({ path: `neck2_${tag}_${name}.png` }); };
await shot('w1', 0, 0.35, 0.75, 1.3, 0.3); await shot('w2', 0, -0.5, 0.7, 1.3, 0.32); await shot('d1', 1, 0.35, 0.75, 1.3, 0.3);
await b.close();
