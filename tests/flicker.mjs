// What flickers in the distance as you move: three pictures a short step apart from the same spot, and the difference between them made visible.
// Far things barely shift on screen over a 20 cm step, so anything bright in the far part of the difference picture is flicker, not movement.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:844,height:390}, deviceScaleFactor: 3 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const run = (js) => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
await run("document.getElementById('roam').onclick(); for (let i = 0; i < 10; i++) g.update(1/30); g.DAY.t = 10 * 60 + 20; g.daySnap(); for (let i = 0; i < 20; i++) g.update(1/30); document.querySelectorAll('body > *:not(canvas)').forEach(e => { if (e.tagName !== 'SCRIPT') e.style.visibility = 'hidden'; }); 0");
const V = JSON.parse(process.argv[2] || '[[30,22,-1.5708]]'); let n = 0;
for (const [x, z, yaw] of V) { for (let k = 0; k < 3; k++) { await run(`Object.assign(p, { x: ${x} - Math.sin(${yaw}) * ${k * 0.2}, z: ${z} - Math.cos(${yaw}) * ${k * 0.2}, yaw: ${yaw}, pitch: 0.03 }); p.y = g.heightAt(p.x, p.z); g.update(0.0001); g.render(); g.render(); 0`); await q.screenshot({ path: `flick_${n}_${k}.png` }); } n++; }
console.log('pr', await run("devicePixelRatio + ' ' + document.querySelector('canvas').width")); await b.close();
