// the look test's Sharp button: press it through its steps on a screen like Troy's phone (832 x 362 at two dots a point) and keep a picture of each: tests/run.sh sharp
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:832,height:362}, deviceScaleFactor:2, hasTouch:true, isMobile:true })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message)); q.on('console',m=>{ if (m.type()==='error') console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
await q.evaluate(() => document.getElementById('go').onclick());
const step = () => q.evaluate(() => { const g = __g; for (let i = 0; i < 4; i++) g.update(1 / 30); g.render(); });
await q.evaluate(() => { const g = __g; for (let i = 0; i < 40; i++) g.update(1 / 30); g.render(); });
const btn = () => q.evaluate(() => { const bs = [...document.querySelectorAll('#lookbar button')], x = bs.find(e => /^Sharp/.test(e.textContent)); return x ? x.textContent : null; });
console.log('button', await btn());
for (let i = 0; i < 6; i++) {
  await step(); const label = await btn(), pr = await q.evaluate(() => __g.renderer.getPixelRatio());
  await q.evaluate(() => { document.body.classList.add('shot'); for (const id of ['lookbar', 'toast']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; } });
  await step(); await q.screenshot({ path: `sharp_${i}.png` }); console.log(i, label, 'ratio', pr.toFixed(3));
  await q.evaluate(() => { for (const id of ['lookbar', 'toast']) { const e = document.getElementById(id); if (e) e.style.visibility = ''; } const x = [...document.querySelectorAll('#lookbar button')].find(e => /^Sharp/.test(e.textContent)); x.click(); });
}
await b.close();
