// Do the men stand, sit and move exactly as before? Runs the day at several hours with the game's dice fixed, stands you among the platoon, and prints one number per scene made from
// every bone of every man who is drawn. Run it before and after a change to the men's code: the numbers must match. tests/run.sh pose > before.txt ... tests/run.sh pose > after.txt
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const ctx = await b.newContext({ viewport:{width:416,height:182} });
await ctx.addInitScript(() => { for (const n of ['setTimeout', 'setInterval', 'requestAnimationFrame']) { const o = window[n].bind(window); window[n] = (f, ...a) => o((...x) => { if (!window.__freeze && typeof f === 'function') return f(...x); }, ...a); }   /* once the day is being stepped by hand, nothing may run on the real clock and take a throw of the dice */
  for (const A of [window.AudioContext, window.webkitAudioContext]) if (A) { Object.defineProperty(A.prototype, 'state', { get: () => 'suspended' }); Object.defineProperty(A.prototype, 'currentTime', { get: () => 0 }); }   /* and no sound clock */
  let clk = 1000; performance.now = () => (clk += 0.25); Date.now = () => 1798000000000 + Math.round(clk += 0.25); let s = 0x2F6E2B1; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
const q = await ctx.newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.argv[2] ? '&' + process.argv[2] : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
await q.evaluate(() => { document.getElementById('go').onclick(); const g = __g; for (let i = 0; i < 10; i++) g.update(1/30); window.__freeze = true; });
const scene = (name, setup, frames = 70) => q.evaluate(([name, setup, frames]) => { const g = __g; eval(setup);
  const ms = g.mates, cx = ms.reduce((a, m) => a + m.x, 0) / ms.length, cz = ms.reduce((a, m) => a + m.z, 0) / ms.length; if (!/KEEP/.test(setup)) Object.assign(g.player, { x: cx + 1.7, z: cz + 2.3, yaw: 0.6, pitch: 0, vx: 0, vz: 0 });
  for (let i = 0; i < frames; i++) g.update(1/30); g.render();
  let h = 2166136261, n = 0, bones = 0; const mix = v => { h ^= v; h = Math.imul(h, 16777619); };
  g.men.forEach((m, i) => { if (m.seen === false || !m.o.visible) return; n++; mix(i); for (const bn of m.mesh.skeleton.bones) { const e = bn.matrixWorld.elements; for (let k = 0; k < 16; k++) mix(Math.round(e[k] * 2e4)); bones++; } const f = m.mesh.morphTargetInfluences; if (f) for (const v of f) mix(Math.round(v * 1e4)); });
  let lids = 2166136261; { const L = g.eyeLids; if (L) { const a = L.instanceMatrix.array; for (let k = 0; k < L.count * 16; k++) { lids ^= Math.round(a[k] * 2e4); lids = Math.imul(lids, 16777619); } } }
  const modes = {}; g.men.forEach(m => { if (m.seen !== false) { const k = m.sitK > 0 ? 'sit' : m.mode; modes[k] = (modes[k] || 0) + 1; } });
  return name.padEnd(10) + ' men ' + String(n).padStart(2) + '  pose ' + (h >>> 0).toString(16).padStart(8, '0') + '  lids ' + (g.eyeLids ? (lids >>> 0).toString(16) : '-') + '  ' + JSON.stringify(modes); }, [name, setup, frames]);
const at = t => `g.DAY.t = ${t}; g.daySnap();`;
const press = t => `[...document.querySelectorAll('#lookbar button')].find(e => e.textContent === '${t}').click(); /*KEEP*/`;
for (const [n, s, f] of [['mess 1', press('Mess'), 60], ['mess 1b', '/*KEEP*/', 150], ['0610', at(370)], ['0700', at(420)], ['0735 meal', at(464), 120], ['0900', at(540)], ['1030', at(630)], ['1107', at(667)], ['mess 2', press('Mess'), 200], ['1215 meal', at(735), 120], ['1400', at(840)], ['1600', at(960)], ['mess 3', press('Mess'), 90], ['1715 meal', at(1035), 120], ['1900', at(1140), 150], ['2030', at(1230), 150],
  ['faces', `[...document.querySelectorAll('#lookbar button')].find(e => e.textContent === 'Faces').click(); /*KEEP*/`, 120], ['smoke', `g.DAY.t = 1150; g.daySnap(); [...document.querySelectorAll('#lookbar button')].find(e => e.textContent === 'Smoke').click(); /*KEEP*/`, 200]]) console.log(await scene(n, s, f));
await b.close();
