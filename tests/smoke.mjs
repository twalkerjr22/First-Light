// The look test's Smoke button, as a player would use it: press it, touch nothing, and photograph what the man in front of you does:
// the pack, the cigarette, the lighter and its flame, the first drag, the smoke, and at the end the butt on the ground.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const run = js => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
console.log(await run(`document.getElementById('go').onclick(); for (let i = 0; i < 30; i++) g.update(1/30); const btn = [...document.querySelectorAll('#lookbar button')].find(b => b.textContent === 'Smoke'); btn.onclick({ stopPropagation() {} }); for (let i = 0; i < 20; i++) g.update(1/30); const names = document.getElementById('toast').textContent; window.__m = g.men.find(m => m.name && names.startsWith(m.name)); p.pitch = -0.02; names + ' | ' + (window.__m ? window.__m.name + ' ' + window.__m.mode + ' ' + Math.hypot(window.__m.x - p.x, window.__m.z - p.z).toFixed(1) + ' m' : 'none')`));
const st = `JSON.stringify((m => ({ st: m.sm.st, t: +m.sm.t.toFixed(1), cig: m.cig ? [m.cig.visible, m.cig.ember.visible] : m.cig, pack: m.pack && m.pack.visible, lighter: m.lighter && [m.lighter.visible, m.lighter.flame.visible] }))(window.__m))`;
let n = 0; const until = async (cond, label, max = 600) => { for (let k = 0; k < max; k++) { if (await run(`g.update(1/30); (m => ${cond})(window.__m)`)) break; } await run('g.render(); g.render(); 0'); console.log(label, await run(st)); await q.screenshot({ path: 'smoke_' + (n++) + '.jpg', type: 'jpeg', quality: 86 }); };
await until(`m.sm.st === 'light' && m.sm.t > 2.0`, 'pack');
await until(`m.sm.t > 3.9`, 'cigarette out');
await until(`m.sm.t > 6.95`, 'flame');
await until(`m.sm.st === 'light' && m.sm.t > 8.2 || m.sm.st !== 'light'`, 'first drag');
await until(`m.sm.st === 'hold' && m.sm.t > 2.5`, 'between drags');
await run('window.__m.sm.age = 999; 0'); await until(`m.sm.st === 'end' && m.sm.t > 3.4`, 'done', 900); await run('p.pitch = -0.5; g.update(0.0001); g.render(); g.render(); 0'); await q.screenshot({ path: 'smoke_' + (n++) + '.jpg', type: 'jpeg', quality: 86 });
// the card table: a man who has just sat down takes one out, lights it, and then plays with it going
console.log('cards', await run(`g.DAY.t = 19 * 60 + 20; g.daySnap(); for (let i = 0; i < 500; i++) g.update(1/30); (() => { const ms = g.men.filter(m => m.o.visible && m.cards && m.sitK === 1 && m.smk); const m = ms[0]; if (!m) return 'no seated smoker'; m.sm = m.sm || { st: 'clight', t: 0 }; window.__m = m; const sy = Math.sin(m.yaw), cy = Math.cos(m.yaw); Object.assign(p, { x: m.x + sy * 1.7 - cy * 1.5, z: m.z + cy * 1.7 + sy * 1.5 }); p.y = g.heightAt(p.x, p.z); p.yaw = Math.atan2(-(m.x - p.x), -(m.z - p.z)); p.pitch = -0.1; for (let i = 0; i < 5; i++) g.update(1/30); m.sm.st = 'clight'; m.sm.t = 0; m.sm.pf = false; if (m.cig) m.cig.visible = false; return m.name + ' ' + ms.length + ' seated smokers'; })()`));
n = 10; await until(`m.sm.st === 'clight' && m.sm.t > 2.2`, 'cards: pack'); await until(`m.sm.t > 7.0 || m.sm.st !== 'clight'`, 'cards: flame'); await until(`m.sm.st === 'cards'`, 'cards: playing'); await until(`m.dragK > 0.9`, 'cards: drag', 900);
await b.close();
