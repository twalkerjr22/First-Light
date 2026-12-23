// Where the processor's time goes in a frame: runs the game's own update and render 150 times with Chrome's profiler on and lists the functions that took the most time.
// tests/run.sh perf [low]   (low: phone quality). The drawing itself is done by software here, so only the script side of a frame is meaningful.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const low = process.argv[2] === 'low';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const ctx = await b.newContext(low ? { viewport:{width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 } : { viewport:{width:1280,height:720} });
const q = await ctx.newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
await q.evaluate(() => { document.getElementById('go').click(); }); await q.waitForTimeout(1500);
await q.evaluate(() => { const g = __g; for (let i = 0; i < 40; i++) g.update(1/30); g.render(); });
const cdp = await ctx.newCDPSession(q); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
const t = await q.evaluate(() => { const g = __g; let u = 0, r = 0; const N = 150; for (let i = 0; i < N; i++) { const a = performance.now(); g.update(1/30); const b = performance.now(); g.render(); const c = performance.now(); u += b - a; r += c - b; } return { update: u / N, render: r / N, men: g.men.length, shown: g.men.filter(m => m.o.visible).length, low: document.getElementById('lookfps') ? document.getElementById('lookfps').textContent : '' }; });
const { profile } = await cdp.send('Profiler.stop');
const self = new Map(), dt = profile.timeDeltas, ids = profile.samples, byId = new Map(profile.nodes.map(n => [n.id, n])); let total = 0;
for (let i = 0; i < ids.length; i++) { const n = byId.get(ids[i]), k = (n.callFrame.functionName || '(anonymous)') + (n.callFrame.url.includes('three') ? ' [three]' : ''); self.set(k, (self.get(k) || 0) + dt[i]); total += dt[i]; }
console.log(low ? 'PHONE QUALITY' : 'HIGH QUALITY', JSON.stringify(t));
console.log([...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 28).map(([k, v]) => (v / 1000 / 150).toFixed(2).padStart(6) + ' ms/frame  ' + k).join('\n'));
await b.close();
