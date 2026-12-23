// The opening scene from the look test's Cutscene button, photographed at nine moments, then the moment after it ends.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const run = js => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
await run(`document.getElementById('go').onclick(); for (let i = 0; i < 30; i++) g.update(1/30); 0`);
const WHICH = process.env.SCENE === '2' ? 'Scene 2' : 'Scene 1', TAG = process.env.SCENE === '2' ? 'scene2' : 'scene';
await run(`[...document.querySelectorAll('#lookbar button')].find(b => b.textContent === ('${WHICH}')).onclick({ stopPropagation() {} }); g.update(1/30); 0`);
console.log('started', await run(`JSON.stringify({ on: g.SC.on, dur: +g.SC.dur.toFixed(1), t: g.DAY.t })`));
let n = 0; for (const t of process.env.SCENE === '2' ? [2.5, 5.4, 8.2, 10.8, 13.6, 18.6, 23, 27, 29.6] : [3, 7, 10.5, 13.6, 16.4, 19, 21.6, 24.4, 28]) { await run(`while (g.SC.on && g.SC.t < ${t}) g.update(1/30); g.render(); g.render(); 0`); await q.waitForTimeout(1500); await run('g.render(); 0'); await q.screenshot({ path: `${TAG}_${n++}.jpg`, type: 'jpeg', quality: 86, timeout: 180000 }); console.log(t, await run(`JSON.stringify({ cam: [g.camera.position.x, g.camera.position.y, g.camera.position.z].map(v => +v.toFixed(1)), ground: +g.heightAt(g.camera.position.x, g.camera.position.z).toFixed(1), line: document.getElementById('scLine').textContent.slice(0, 60), rk: [g.cadre.rourke.x.toFixed(1), g.cadre.rourke.z.toFixed(1)] })`)); }
await run(`for (let i = 0; i < 120 && g.SC.on; i++) g.update(1/30); for (let i = 0; i < 20; i++) g.update(1/30); g.render(); 0`); await q.waitForTimeout(2200); await run('g.render(); g.render(); 0'); await q.screenshot({ path: `${TAG}_9_after.jpg`, type: 'jpeg', quality: 86, timeout: 180000 });
console.log('after', await run(`JSON.stringify({ on: g.SC.on, t: g.DAY.t | 0, at: [p.x.toFixed(1), p.z.toFixed(1)], hud: !document.getElementById('hud').classList.contains('hidden'), obj: document.getElementById('objK').textContent })`));
await b.close();
