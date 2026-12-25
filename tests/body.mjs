// The men at work in a given body: at the range with rifles, asleep in their bunks, at the mess, saluting.   tests/run.sh body <name>   (FL_Q=gptbody for ChatGPT's body)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const tag = process.argv[2] || 'a';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:900,height:760}, deviceScaleFactor:1 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.env.FL_Q ? '&' + process.env.FL_Q : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
await q.evaluate(() => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1/30); });
const hide = () => q.evaluate(() => { for (const id of ['lookbar', 'hud', 'tip', 'hint', 'toast', 'prompt', 'objective']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } document.body.classList.add('shot'); });
const press = (label, t, n = 150) => q.evaluate(([label, t, n]) => { const g = __g, bar = document.getElementById('lookbar'); bar.style.display = ''; if (t !== null) { g.DAY.t = t; g.daySnap(); for (let i = 0; i < 120; i++) g.update(1/30); }
  const btn = [...bar.querySelectorAll('button')].find(e => e.textContent.startsWith(label)); if (btn) btn.click(); for (let i = 0; i < n; i++) g.update(1/30); g.render(); g.render(); return !!btn; }, [label, t, n]);
// stand close to the nearest man who is doing `what`, a little to one side of his front
const near = (pick, dist, h, side = 0.5) => q.evaluate(([pick, dist, h, side]) => { const g = __g, p = g.player, f = new Function('m', 'return ' + pick), c = g.men.filter(m => { try { return f(m); } catch (e) { return false; } }).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (!c) return 'none';
  const a = c.yaw + side, set = () => { p.x = c.x + Math.sin(a) * dist; p.z = c.z + Math.cos(a) * dist; p.yaw = Math.atan2(-Math.sin(a), -Math.cos(a)) + Math.PI; p.yaw = Math.atan2(Math.sin(a), Math.cos(a)); p.pitch = 0; p.vx = p.vz = 0; p.eye = h; }; for (let i = 0; i < 4; i++) { set(); g.update(1/60); set(); g.render(); } return (c.name || c.key) + ' ' + c.mode; }, [pick, dist, h, side]);
const shot = async name => { await hide(); await q.screenshot({ path: `body_${tag}_${name}.png` }); };
console.log(tag, 'range', await press('Range', 10 * 60)); await shot('range');
console.log(tag, 'aim', await near("m.aim || m.mode === 'aim'", 1.15, 1.45, 0.9)); await shot('rifle'); await near("m.aim || m.mode === 'aim'", 1.1, 1.4, -0.9); await shot('rifle2');
console.log(tag, 'points', await q.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(__g.stats).filter(([k]) => k.startsWith('points_'))))));
console.log(tag, 'draw', await q.evaluate(() => { const g = __g, r = g.renderer; for (let i = 0; i < 3; i++) g.render(); r.info.reset(); const t0 = performance.now(); for (let i = 0; i < 12; i++) g.render(); const ms = (performance.now() - t0) / 12; return JSON.stringify({ ms: Math.round(ms), tris: Math.round(r.info.render.triangles / 12), calls: Math.round(r.info.render.calls / 12) }); }));   // one picture's cost where the platoon stands at the range (on this machine's software renderer: only good for comparing bodies)
console.log(tag, 'mess', await press('Mess', 12 * 60 + 20)); await shot('mess');
console.log(tag, 'bunk', await press('Bunk', 23 * 60 + 30)); await shot('bunk');
console.log(tag, 'sleep', await near("m.mode === 'sleep' || m.mode === 'lie' || m.asleep", 1.6, 1.3)); await shot('sleep');
console.log(tag, 'bodies', await q.evaluate(() => { const c = {}; for (const m of __g.men) { const k = (m.gpt ? 'gpt' : m.fig2 ? 'ours' : 'first') + '/' + m.shape; c[k] = (c[k] || 0) + 1; } return JSON.stringify(c) + ' ' + location.search; }));
console.log(tag, 'modes', await q.evaluate(() => { const c = {}; for (const m of __g.men) c[m.mode] = (c[m.mode] || 0) + 1; return JSON.stringify(c); }));
await b.close();
