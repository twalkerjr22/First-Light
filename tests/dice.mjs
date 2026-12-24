// How many throws of the dice and readings of the clock has the game made by each point of its start? Two builds that should behave alike must give the same counts;
// where they first differ is where one of them did something extra.   tests/run.sh dice [url words]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const ctx = await b.newContext({ viewport:{width:416,height:182} });
await ctx.addInitScript(() => { for (const n of ['setTimeout', 'setInterval', 'requestAnimationFrame']) { const o = window[n].bind(window); window[n] = (f, ...a) => o((...x) => { if (!window.__freeze && typeof f === 'function') return f(...x); }, ...a); }
  for (const A of [window.AudioContext, window.webkitAudioContext]) if (A) { Object.defineProperty(A.prototype, 'state', { get: () => 'suspended' }); Object.defineProperty(A.prototype, 'currentTime', { get: () => 0 }); }
  window.__n = { rnd: 0, clk: 0 }; window.__who = {}; window.__trace = location.search.includes('trace');
  let clk = 1000; performance.now = () => { window.__n.clk++; return (clk += 0.25); }; Date.now = () => { window.__n.clk++; return 1798000000000 + Math.round(clk += 0.25); }; let s = 0x2F6E2B1;
  Math.random = () => { window.__n.rnd++; if (window.__trace) { const k = (new Error().stack || '').split('\n').slice(2, 6).map(l => l.trim().replace(/^at /, '').replace(/\s*\(?https?:\/\/.*$/, '')).join(' < '); window.__who[k] = (window.__who[k] || 0) + 1; }
    s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
const q = await ctx.newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.argv[2] ? '&' + process.argv[2] : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
console.log('ready      ', JSON.stringify(await q.evaluate(() => ({ ...window.__n })))); if (process.argv[2] && process.argv[2].includes('trace')) { const who = await q.evaluate(() => window.__who); for (const [k, v] of Object.entries(who).sort((a, b) => b[1] - a[1]).slice(0, 60)) console.log('WHO', String(v).padStart(7), k); }
console.log('started    ', JSON.stringify(await q.evaluate(() => { document.getElementById('go').onclick(); const g = __g; for (let i = 0; i < 10; i++) g.update(1/30); window.__freeze = true; return { ...window.__n }; })));
console.log('70 frames  ', JSON.stringify(await q.evaluate(() => { const g = __g; for (let i = 0; i < 70; i++) g.update(1/30); g.render(); return { ...window.__n }; })));
await b.close();
