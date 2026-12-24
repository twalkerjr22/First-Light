// The soldier close up, to judge the figure. The look test's row of five, seen from the front, the side, behind and close.   tests/run.sh fig <name> [one|all]
// "one" presses the look test's Soldier button once (the middle man rebuilt, the four round him today's); "all" presses it twice (every man rebuilt).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const tag = process.argv[2] || 'a', presses = { one: 1, all: 2 }[process.argv[3]] || 0;
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:900,height:760}, deviceScaleFactor:1 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const info = await q.evaluate((presses) => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1/30); g.DAY.t = 720; g.daySnap(); for (let i = 0; i < 90; i++) g.update(1/30);
  const btn = [...document.querySelectorAll('#lookbar button')].find(e => e.textContent.startsWith('Soldier')); for (let i = 0; i < presses; i++) btn.click(); const label = btn.textContent;
  for (const id of ['lookbar', 'hud', 'tip', 'hint', 'toast', 'prompt', 'objective']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } document.body.classList.add('shot');
  const r = g.mates.slice(0, 5); document.querySelectorAll('button').forEach(b => { if (b.textContent.trim().toUpperCase() === 'MENU') b.style.display = 'none'; }); window.__row = r;
  return { label, rebuilt: g.men.filter(m => m.fig2).length, men: g.men.length, tris: Object.fromEntries(Object.entries(g.stats).filter(([k]) => k.startsWith('tris_'))) }; }, presses);
console.log(tag, JSON.stringify(info));
const shot = async (name, ang, dist, h, pitch, side = 0) => { await q.evaluate(([ang, dist, h, pitch, side]) => { const g = __g, r = window.__row, m = r[2], fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), a = ang, dx = fx * Math.cos(a) - fz * Math.sin(a), dz = fx * Math.sin(a) + fz * Math.cos(a);
    const p = g.player, set = () => { p.x = m.x + dx * dist + fz * side; p.z = m.z + dz * dist - fx * side; p.yaw = Math.atan2(dx, dz); p.pitch = pitch; p.vx = p.vz = 0; p.eye = h; }; for (let i = 0; i < 4; i++) { set(); g.update(1/60); set(); g.render(); } }, [ang, dist, h, pitch, side]); await q.screenshot({ path: `fig_${tag}_${name}.png` }); };
if (process.argv[4] !== 'faces') { await shot('front', 0, 2.2, 1.5, 0); await shot('side', 1.2, 2.1, 1.5, 0); await shot('back', Math.PI, 2.2, 1.5, 0); await shot('chest', 0.3, 1.05, 1.62, 0); await shot('pair', 0, 1.25, 1.6, 0, 0.33); await shot('pairlow', 0, 1.7, 1.0, 0, 0.33); }
// men on the move and seated, to see the joints bend: the afternoon drill, then a meal   (tests/run.sh fig <name> all walk)
if (process.argv[4] === 'walk') { for (const [name, t, mode] of [['march', 13 * 60 + 12, 'march'], ['sit', 12 * 60 + 22, 'sit']]) {
  const found = await q.evaluate(([t, mode]) => { const g = __g; g.DAY.t = t; g.daySnap(); for (let i = 0; i < 240; i++) g.update(1/30); const m = g.mates.find(m => m.mode === mode && m.fig2) || g.men.find(m => m.mode === mode && m.fig2) || g.mates.find(m => m.fig2 && m.speed > 0.5); window.__row = [m, m, m, m, m]; return m ? m.mode + ' ' + (m.name || '') : 'none'; }, [t, mode]); console.log(tag, name, found);
  if (found !== 'none') { await shot(name + '_side', 1.35, 2.3, 1.45, 0); await shot(name + '_front', 0.5, 2.4, 1.45, 0); } } }
// faces close up, ten men: each man's face square on, the way you see him when you talk to him   (tests/run.sh fig <name> all faces)
if (process.argv[4] === 'faces') { for (let set = 0; set < 2; set++) { if (set) await q.evaluate(() => { const g = __g, b = document.getElementById('lookbar'); b.style.display = ''; [...b.querySelectorAll('button')].find(e => e.textContent === 'Faces').click(); b.style.display = 'none'; for (let i = 0; i < 90; i++) g.update(1/30); });
  for (let k = 0; k < 5; k++) { const eye = await q.evaluate(([set, k]) => { const g = __g, m = g.mates[set * 5 + k]; window.__row = [m, m, m, m, m]; const v = new g.THREE.Vector3(); m.B.Head.getWorldPosition(v); return v.y + 0.13; }, [set, k]);
    await shot('face' + (set * 5 + k), 0, 0.72, eye, 0); } } }
await b.close();
