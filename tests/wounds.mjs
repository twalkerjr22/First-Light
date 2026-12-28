// Hurt men and blood, photographed from the look test: node tests/wounds.mjs [[stage,seconds,"camera js"],...]   pictures in /tmp/w_N.jpg
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{ width: 800, height: 420 } })).newPage(); q.on('pageerror', e => console.log('PAGEERR ' + e.stack.slice(0, 400))); q.on('console', m => /THREE|shader|ERROR/i.test(m.text()) && console.log(m.text().slice(0, 4000)));
await q.goto('http://localhost:8767/test.html?test&look'); await q.waitForFunction(() => window.__g, null, { timeout: 90000 });
const run = js => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
await run(`document.getElementById('go').onclick(); for (let i = 0; i < 6; i++) g.update(1/30); const st = document.createElement('style'); st.textContent = '#lookbar,#hud,#sub,.hint,#hint,#toast,#stick,#touch,.tag{display:none!important}'; document.head.append(st); window.__b = document.createElement('button'); 0`);
const stages = JSON.parse(process.argv[2] || '[[0,8],[1,8]]'); let at = -1, n = 0;
for (const [i, sec, cam] of stages) { while (at < i) { await run(`g.lookHurt(__b); 0`); at++; } await run(`for (let k = 0; k < ${sec * 20}; k++) g.update(1/20); ${cam || ''}; g.game.fovT = 0; g.update(1/60); g.render(); 0`); await q.waitForTimeout(250); fs.writeFileSync(`/tmp/w_${n++}.jpg`, await q.screenshot({ type: 'jpeg', quality: 90, timeout: 60000 })); }
await b.close();
