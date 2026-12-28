import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{ width: 200, height: 120 } })).newPage(); q.on('pageerror', e => console.log('PAGEERR ' + e.stack.slice(0, 500)));
await q.goto('http://localhost:8767/test.html?test&look'); await q.waitForFunction(() => window.__g, null, { timeout: 60000 });
await q.evaluate(() => { document.getElementById('go').onclick(); for (let i = 0; i < 6; i++) __g.update(1/30); window.__b = document.createElement('button'); });
const T = [6, 6, 8, 16, 14, 6, 10, 4, 4, 34, 58, 62, 6, 4]; for (let i = 0; i < T.length; i++) { console.log(i % 13, await q.evaluate(s => { __g.lookHurt(__b); let bad = 0; for (let k = 0; k < s * 15; k++) { __g.update(1/15); } for (const m of __g.mates) { const e = m.B.Hips.matrixWorld.elements; if (!isFinite(e[12] + e[13] + e[14])) bad++; } return __b.textContent + ' broken men ' + bad + ' lift ' + (window.__L ? __L.st : '-') + ' litter ' + (window.__T ? __T.st : '-'); }, T[i])); }
await b.close();
