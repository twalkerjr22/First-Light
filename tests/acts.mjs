// A salute and a cigarette, in pictures: a man off duty salutes as you walk up (four moments), a smoker lights up and takes a drag (six moments), and the card table after dark.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test' + (process.env.FL_Q ? '&' + process.env.FL_Q : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const run = (js) => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
const pic = async n => { await q.waitForTimeout(250); await q.screenshot({path:`acts_${n}.jpg`,type:'jpeg',quality:88,timeout:180000}); };
await run("document.getElementById('roam').onclick(); for (let i = 0; i < 10; i++) g.update(1/30); document.querySelectorAll('#tut,#tip').forEach(e => e.style.display = 'none'); 0");
await run("g.DAY.t = 18 * 60 + 12; g.daySnap(); for (let i = 0; i < 240; i++) g.update(1/30); 0");
// stand in front of one man: dist metres off, a little to one side, looking at his chest
const front = (pickJs, dist, h) => `(() => { const m = ${pickJs}; if (!m) return 'nobody'; window.__m = m; const sy = Math.sin(m.yaw), cy = Math.cos(m.yaw); Object.assign(p, { x: m.x + sy * ${dist} - cy * 0.25, z: m.z + cy * ${dist} + sy * 0.25 }); p.y = Math.max(g.heightAt(p.x, p.z), g.floorAt(p.x, p.z)); p.yaw = Math.atan2(-(m.x - p.x), -(m.z - p.z)); p.pitch = ${h}; return m.name + ' ' + m.mode; })()`;
const hold = "(() => { const m = window.__m; m.ctrl0 = m.ctrl0 || m.ctrl; const x = m.x, z = m.z, yaw = m.yaw; m.ctrl = s => { s.x = x; s.z = z; s.yaw = yaw; s.mode = 'hips'; s.speed = 0; s.easy = true; }; })()";
const easy = "g.men.filter(m => m.mate && m.o.visible && !m.cards && m.sitK <= 0 && (m.mode === 'hips' || m.mode === 'stand') && g.floorAt(m.x, m.z) <= g.heightAt(m.x, m.z) + 0.06)";
console.log('salute', await run(front(`${easy}.find(m => !m.smk && m.k < 12 && m.k > 0)`, 2.1, 0.06))); await run(hold);
await run("window.__m.salCd = 0; window.__m.sal = null; g.update(1/30); 0");
let k = 0; for (const t of [0.35, 0.5, 0.6, 1.3, 1.6]) { await run(`for (let i = 0; i < ${Math.round(t * 30)}; i++) g.update(1/30); g.render(); g.render(); 0`); console.log('  sal', await run("JSON.stringify(window.__m.sal && +window.__m.sal.t.toFixed(2))")); await pic('salute_' + k++); }
// a smoker
console.log('smoke', await run(front(`${easy}.find(m => { m.smk = undefined; return m !== window.__m && m.k < 12 && (m.name in {'Pvt. Rudd':1,'Pvt. Oyler':1,'Pvt. Brennan':1,'Pfc. Marchetti':1}); })`, 2.0, 0.06))); await run(hold);
await run("window.__m.salCd = 999; window.__m.sm = { st: 'wait', t: 0, next: 0, n: 2 }; g.update(1/30); 0");
k = 0; let at = 0; for (const t of [3.6, 7.3, 8.15, 9.3, 14.3, 15.4]) { await run(`for (let i = 0; i < ${Math.round((t - at) * 30)}; i++) g.update(1/30); g.render(); g.render(); 0`); at = t; console.log('  smk', await run("JSON.stringify([window.__m.sm.st, +window.__m.sm.t.toFixed(2), window.__m.cig && window.__m.cig.visible, window.__m.cig && window.__m.cig.ember.visible])")); await pic('smoke_' + k++); }
// cards after dark
console.log('cards', await run(`g.DAY.t = 20 * 60 + 40; g.daySnap(); for (let i = 0; i < 700; i++) g.update(1/30); (() => { const ms = g.men.filter(m => m.o.visible && m.cards && m.sitK === 1); const sm = ms.filter(m => m.sm && m.sm.st === 'cards'); const m = sm[0] || ms[0]; if (!m) return 'none'; window.__m = m; const sy = Math.sin(m.yaw), cy = Math.cos(m.yaw); Object.assign(p, { x: m.x + sy * 2.3 - cy * 1.2, z: m.z + cy * 2.3 + sy * 1.2 }); p.y = g.heightAt(p.x, p.z); p.yaw = Math.atan2(-(m.x - p.x), -(m.z - p.z)); p.pitch = -0.12; if (m.sm) { m.sm.t = 0; } for (let i = 0; i < 45; i++) g.update(1/30); g.render(); g.render(); return JSON.stringify({ seated: ms.length, smoking: sm.map(m => m.name), drag: m.dragK }); })()`)); await pic('cards_night');
await b.close();
