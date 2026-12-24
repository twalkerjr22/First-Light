// Is the picture exactly the same? Takes the same three pictures with the game's dice and clock fixed; run it with and without a change and compare the files (tests/run.sh same a ; tests/run.sh same b soup).
// (from pose.mjs:) Do the men stand, sit and move exactly as before? Runs the day at several hours with the game's dice fixed, stands you among the platoon, and prints one number per scene made from
// every bone of every man who is drawn. Run it before and after a change to the men's code: the numbers must match. tests/run.sh pose > before.txt ... tests/run.sh pose > after.txt
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const ctx = await b.newContext({ viewport:{width:832,height:362} });
await ctx.addInitScript(() => { for (const n of ['setTimeout', 'setInterval', 'requestAnimationFrame']) { const o = window[n].bind(window); window[n] = (f, ...a) => o((...x) => { if (!window.__freeze && typeof f === 'function') return f(...x); }, ...a); }   /* once the day is being stepped by hand, nothing may run on the real clock and take a throw of the dice */
  for (const A of [window.AudioContext, window.webkitAudioContext]) if (A) { Object.defineProperty(A.prototype, 'state', { get: () => 'suspended' }); Object.defineProperty(A.prototype, 'currentTime', { get: () => 0 }); }   /* and no sound clock */
  let clk = 1000; performance.now = () => (clk += 0.25); Date.now = () => 1798000000000 + Math.round(clk += 0.25); let s = 0x2F6E2B1; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
const q = await ctx.newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.argv[3] ? '&' + process.argv[3] : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
await q.evaluate(() => { document.getElementById('go').onclick(); const g = __g; for (let i = 0; i < 10; i++) g.update(1/30); window.__freeze = true; });
const tag = process.argv[2] || 'a';
const press = t => q.evaluate(t => { const g = __g; [...document.querySelectorAll('#lookbar button')].find(e => e.textContent === t).click(); for (let i = 0; i < 50; i++) g.update(1/30); for (let i = 0; i < 2; i++) { g.render(); g.update(1/30); } g.render(); }, t);
for (const t of ['Faces', 'Range', 'Mess']) { await press(t); await q.screenshot({ path: `same_${tag}_${t}.png` }); console.log(tag, t, await q.evaluate(() => { const g = __g; return 'men in view ' + g.men.filter(m => m.o.visible && m.seen !== false).length + ', points a man ' + g.men[5].mesh.geometry.attributes.position.count; })); }
await b.close();
