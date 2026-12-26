// The named men's heads: all sixteen in a row at noon, photographed four at a time, with helmets and bare-headed.   tests/run.sh named <name>
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const tag = process.argv[2] || 'a';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1200,height:640}, deviceScaleFactor:1 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.env.FL_Q ? '&' + process.env.FL_Q : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
if (process.env.FL_OTHERS) await q.evaluate(() => { window.__others = true; });   // FL_OTHERS=1: sixteen men who are not among the named, to see the dealt heads
const who = await q.evaluate(() => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1/30); g.DAY.t = 720; g.daySnap(); for (let i = 0; i < 60; i++) g.update(1/30);
  for (const id of ['lookbar', 'hud', 'tip', 'hint', 'toast', 'prompt', 'objective']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } document.body.classList.add('shot'); document.querySelectorAll('button').forEach(b => { if (b.textContent.trim().toUpperCase() === 'MENU') b.style.display = 'none'; });
  const order = ['Capt. Rourke', 'Sgt. Hale', 'S/Sgt. Tolliver', 'Cpl. Baines', 'Sgt. Whitlock', 'Cpl. Dunne', 'Pfc. Marchetti', 'Pvt. Hollis', 'Pvt. Brennan', 'Pvt. Oyler', 'Pvt. Lindqvist', 'Pvt. Castellano', 'Pvt. Rudd', 'Pfc. Novak', 'Pvt. Avery', 'T/5 Pruitt'];
  const row = window.__others ? g.men.filter(m => !order.includes(m.name) && m.shape === 'helmet').slice(0, 16) : order.map(n => g.men.find(m => m.name === n)).filter(Boolean); g.men.forEach((m, k) => { if (!row.includes(m)) m.ctrl = s => { s.x = 20 + k * 0.8; s.z = 95; s.mode = 'stand'; s.speed = 0; }; });
  row.forEach((m, k) => { m.ctrl = s => { s.x = 58 + k * 0.62; s.z = 27.9; s.yaw = s.home = 0; s.mode = 'stand'; s.speed = 0; s.lift = 0; s.aim = false; if (s.gun) s.gun.visible = false; }; m.ctrl(m); });
  for (let i = 0; i < 60; i++) g.update(1/30); window.__row = row; return row.map(m => m.name + ':' + m.shape + ':' + (typeof (m.head3 && 1)) ); });
console.log(tag, who.length, who.join(' | '));
const shot = async (name, k, dist, h, ang = 0) => { await q.evaluate(([k, dist, h, ang]) => { const g = __g, p = g.player, cx = 58 + k * 0.62, set = () => { p.x = cx + Math.sin(ang) * dist; p.z = 27.9 + Math.cos(ang) * dist; p.yaw = Math.atan2(Math.sin(ang), Math.cos(ang)); p.pitch = 0; p.vx = p.vz = 0; p.eye = h; }; for (let i = 0; i < 4; i++) { set(); g.update(1/60); set(); g.render(); } }, [k, dist, h, ang]); await q.screenshot({ path: `named_${tag}_${name}.png` }); };
for (let gk = 0; gk < 4; gk++) await shot('helm' + gk, gk * 4 + 1.5, 1.55, 1.72);
await q.evaluate(() => { const g = __g, b = document.getElementById('lookbar'); b.style.display = ''; [...b.querySelectorAll('button')].find(e => e.textContent.startsWith('Helmets')).click(); b.style.display = 'none'; for (let i = 0; i < 30; i++) g.update(1/30); });
for (let gk = 0; gk < 4; gk++) await shot('bare' + gk, gk * 4 + 1.5, 1.55, 1.72);
// each man by himself, bare-headed, square on and close: the way you see him when you talk to him
for (let k = 0; k < who.length; k++) { const h = await q.evaluate(k => { const g = __g, m = window.__row[k], v = new g.THREE.Vector3(); m.B.Head.getWorldPosition(v); return v.y - m.o.position.y + 0.1 + (g.floorAt ? 0 : 0); }, k); await shot('p' + k, k, 0.72, h); }
if (process.env.FL_SIDE) for (let gk = 0; gk < 4; gk++) await shot('side' + gk, gk * 4 + 1.5, 1.6, 1.72, 0.7);
await b.close();
