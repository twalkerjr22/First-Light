// Men asleep in their bunks, close, by daylight so the heads can be judged.   tests/run.sh sleepers <name>
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const tag = process.argv[2] || 'a';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:900,height:760}, deviceScaleFactor:1 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.env.FL_Q ? '&' + process.env.FL_Q : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const n = await q.evaluate(() => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1/30); g.DAY.t = 720; g.daySnap(); for (let i = 0; i < 30; i++) g.update(1/30);
  for (const id of ['lookbar', 'hud', 'tip', 'hint', 'toast', 'prompt', 'objective']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } document.body.classList.add('shot'); document.querySelectorAll('button').forEach(b => { if (b.textContent.trim().toUpperCase() === 'MENU') b.style.display = 'none'; });
  for (const s of g.sleepers.mates) s.visible = true; g.men.forEach((m, k) => { m.ctrl = s => { s.x = 20 + k * 0.8; s.z = 90; s.mode = 'stand'; s.speed = 0; }; });   // every man of the platoon shown asleep, and the men themselves stood out of the way
  return g.sleepers.spots.map(s => [s.x, s.y, s.z, s.e, s.up ? 1 : 0].map(v => +v.toFixed(2)).join(' ')).slice(0, 12).join(' | '); });
console.log(tag, 'spots', n);
// stand by bunk k and look at the head on its pillow: `ang` round it from the foot of the bed, `dist` away, `up` above it
const shot = async (name, k, ang, dist, up) => { await q.evaluate(([k, ang, dist, up]) => { const g = __g, s = g.sleepers.spots[k], p = g.player, hx = s.x, hy = s.y + 0.22, hz = s.z - s.e * 0.71, a = (s.e > 0 ? 0 : Math.PI) + ang;
  const set = () => { p.x = hx + Math.sin(a) * dist; p.z = hz + Math.cos(a) * dist; p.yaw = Math.atan2(Math.sin(a), Math.cos(a)); p.eye = hy + up - g.floorAt(p.x, p.z); p.pitch = Math.atan2(-up, dist); p.vx = p.vz = 0; }; for (let i = 0; i < 4; i++) { set(); g.update(1/60); set(); g.render(); } }, [k, ang, dist, up]); await q.screenshot({ path: `sleepers_${tag}_${name}.png` }); };
for (const k of [0, 1, 2, 3, 4, 5]) await shot('m' + k, k, 0.9, 0.55, 0.45);
await shot('side', 0, 1.57, 0.7, 0.15); await shot('top', 0, 0.3, 0.3, 0.7); await shot('wide', 2, 0.7, 1.3, 0.7);
await b.close();
