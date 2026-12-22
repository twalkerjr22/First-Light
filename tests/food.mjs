// Food at the mess, in pictures: the men's plates at dinner (just sat down, and near the end), the tray in your hands after the serving line, and your own plate at table.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const run = (js) => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
const pic = async n => { await q.waitForTimeout(300); await q.screenshot({path:`food_${n}.jpg`,type:'jpeg',quality:88,timeout:180000}); };
await run("document.getElementById('roam').onclick(); for (let i = 0; i < 10; i++) g.update(1/30); 0");
await run("g.DAY.t = 12 * 60 + 17; g.daySnap(); 0");
let r; for (let k = 0; k < 60; k++) { r = await run("for (let i = 0; i < 30; i++) g.update(1/30); g.men.filter(m => m.o.visible && m.sitK === 1 && m.over).length"); if (r >= 30) break; }
const stand = (x, z, tx, tz, pitch) => `Object.assign(p, { x: ${x}, z: ${z} }); p.y = Math.max(g.heightAt(p.x, p.z), g.floorAt(p.x, p.z)); p.yaw = Math.atan2(-(${tx} - p.x), -(${tz} - p.z)); p.pitch = ${pitch}; g.update(0.0001); g.render(); g.render(); 0`;
const T = await run("JSON.stringify({ t: g.MESS.tables, s0: g.MESS.seat0, pitch: g.MESS.pitch, hall: g.MESS.hall, n: g.meal.plates.count })"); console.log('mess', r, T); const M = JSON.parse(T);
await run(stand(M.t[2] + 0.05, M.s0 - 1.5, M.t[2], M.s0 + 2.2, -0.42)); await pic('plates_start');
await run("g.meal.tray = true; for (let i = 0; i < 6; i++) g.update(1/30); 0"); await run(stand(M.t[1] - 1.5, M.s0 - 1.6, M.t[1] - 0.6, M.s0 + 3, -0.12)); await pic('tray');
await run(stand(M.t[1] - 1.5, M.s0 - 1.6, M.t[1] - 0.6, M.s0 + 3, -0.5)); await pic('tray_down');
console.log('sat', await run("const u = g.usables.find(u => u.label && u.label() === 'Sit down and eat'); if (u) u.act(); for (let i = 0; i < 20; i++) g.update(1/30); p.pitch = -0.55; g.update(0.0001); g.render(); g.render(); JSON.stringify({ seat: !!p.seat, held: g.meal.held.visible, food: g.meal.food.visible })")); await pic('own_plate');
await run("for (let i = 0; i < 30 * 45; i++) g.update(1/30); 0"); await run("p.pitch = -0.5; g.update(0.0001); g.render(); g.render(); 0"); await pic('own_plate_later');
console.log('later', await run("JSON.stringify({ plates: g.meal.plates.count, ate: g.men.filter(m => m.ate > 0).map(m => +m.ate.toFixed(2)).slice(0, 8), done: g.meal.done })"));
await b.close();
