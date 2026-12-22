// Sitting, in pictures and numbers: six men on open ground caught at six moments of sitting down and of getting up, then the mess hall at dinner from inside.
// Prints, for the seated men at the mess, how high their hips, feet and hands are above the floor.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const run = (js, arg) => q.evaluate(([js, arg]) => { const g = __g, p = g.player; return eval(js); }, [js, arg]);
const pic = async n => { await q.waitForTimeout(300); await q.screenshot({path:`sit_${n}.jpg`,type:'jpeg',quality:86,timeout:180000}); };
await run("document.getElementById('roam').onclick(); for (let i = 0; i < 10; i++) g.update(1/30); document.getElementById('hud')?.style && 0");
const ONLY = process.env.SIT_ONLY || '';
for (const [name, dir] of ONLY ? [] : [['down', 1], ['up', -1]]) {
  console.log(name, JSON.stringify(await run(`Object.assign(p, { x: 0, z: 4.6, yaw: 0, pitch: -0.12 }); p.y = g.heightAt(p.x, p.z); for (let i = 0; i < 3; i++) g.update(1/30);
    const ms = g.men.filter(m => m.mate && m.o.visible).slice(0, 6); ms.forEach((m, i) => { m.x = p.x + (i - 2.5) * 1.05; m.z = p.z - 4.2; m.yaw = Math.PI / 2 + 0.45; m.over = false; m.mode = ${dir} > 0 ? 'sit' : 'stand'; m.speed = 0; m.sitDir = ${dir}; m.sitK = Math.max(0.002, ${dir} > 0 ? i / 5 : 1 - i / 5); m.sx = m.x; m.sz = m.z; m.syaw = m.yaw; m.rs = null; m.ctrl = null; });
    for (let j = 0; j < 3; j++) { ms.forEach((m, i) => { m.sitK = Math.max(0.002, ${dir} > 0 ? i / 5 : 1 - i / 5); m.sitDir = ${dir}; m.mode = ${dir} > 0 ? 'sit' : 'stand'; }); g.update(0.0001); } g.render(); g.render();
    const V = ms[0].B.Head.position.constructor, a = new V(); ms.map(m => { const gy = g.heightAt(m.x, m.z); return [m.name, +m.sitK.toFixed(2), 'hips', +(m.B.Hips.getWorldPosition(a).y - gy).toFixed(2), 'feet', +(m.B.LeftFoot.getWorldPosition(a).y - gy).toFixed(2), +(m.B.RightFoot.getWorldPosition(a).y - gy).toFixed(2), m.rs ? m.rs.a : 'old']; })`)));
  await pic(name);
}
if (!ONLY || ONLY === 'mess') {
// the mess hall at dinner: let the men file in and sit, a picture part way through and one when all are down
const H = await run("g.DAY.t = 12 * 60 + 17; g.daySnap(); JSON.stringify(g.MESS.hall)"); console.log('hall', H); const hall = JSON.parse(H);
// watch for the platoon coming to its benches: the camera stands across the hall from the men who are on their way down, and follows the same spot afterwards
const look = `(() => { const ms = g.men.filter(m => m.o.visible && m.sitK > 0 && m.over); if (!ms.length) return; const tx = ms.reduce((a, m) => a + m.x, 0) / ms.length, tz = ms.reduce((a, m) => a + m.z, 0) / ms.length; const H = g.MESS.hall, cz = (H.z0 + H.z1) / 2;
  window.__cam = window.__cam || { x: clampV(tx - 3.6, H.x0 + 0.8, H.x1 - 0.8), z: tz > cz ? H.z0 + 1.0 : H.z1 - 1.0, tx, tz }; })(); function clampV(v, a, b) { return Math.min(b, Math.max(a, v)); }
  if (window.__cam) { const c = window.__cam; Object.assign(p, { x: c.x, z: c.z }); p.y = Math.max(g.heightAt(p.x, p.z), g.floorAt(p.x, p.z)); p.yaw = Math.atan2(-(c.tx - p.x), -(c.tz - p.z)); p.pitch = -0.16; }`;
const count = `(() => { const ms = g.men.filter(m => m.o.visible && m.sitK > 0 && m.over); return JSON.stringify({ t: Math.round(g.DAY.t), sitting: ms.length, down: ms.filter(m => m.sitK === 1).length, mid: ms.filter(m => m.sitK < 1).length, clips: ms.reduce((o, m) => { const k = m.rs ? m.rs.a : 'old'; o[k] = (o[k] || 0) + 1; return o; }, {}) }); })()`;
let shots = 0, r;
for (let step = 0; step < 400 && shots < 4; step++) {
  r = JSON.parse(await run(`for (let i = 0; i < 14; i++) g.update(1/30); ${count}`));
  if (r.mid >= 4 || (shots > 0 && r.sitting)) { await run(`${look} g.update(0.0001); g.render(); g.render()`); await pic('mess_' + shots); console.log('mess_' + shots, JSON.stringify(r)); shots++; }
  if (r.t > 12 * 60 + 50) break;
}
console.log('seated', JSON.stringify(await run(`for (let i = 0; i < 150; i++) g.update(1/30); ${look} g.update(0.0001); g.render(); g.render(); const V = g.men[0].B.Head.position.constructor, a = new V(); const ms = g.men.filter(m => m.o.visible && m.sitK === 1 && m.over);
  const rows = ms.map(m => { const gy = Math.max(g.heightAt(m.x, m.z), g.floorAt(m.x, m.z)); return { hips: m.B.Hips.getWorldPosition(a).y - gy, lf: m.B.LeftFoot.getWorldPosition(a).y - gy, rf: m.B.RightFoot.getWorldPosition(a).y - gy, lh: m.B.LeftHand.getWorldPosition(a).y - gy, rh: m.B.RightHand.getWorldPosition(a).y - gy, clip: m.rs ? m.rs.a : 'old' }; });
  const mm = k => rows.length ? [Math.min(...rows.map(r => r[k])), Math.max(...rows.map(r => r[k]))].map(v => +v.toFixed(2)) : []; ({ t: Math.round(g.DAY.t), n: rows.length, hips: mm('hips'), leftFoot: mm('lf'), rightFoot: mm('rf'), leftHand: mm('lh'), rightHand: mm('rh'), clips: rows.reduce((o, r) => (o[r.clip] = (o[r.clip] || 0) + 1, o), {}) })`)));
await pic('mess_seated');
for (let k = 0; k < 2; k++) { await run(`for (let i = 0; i < 100; i++) g.update(1/30); ${look} g.update(0.0001); g.render(); g.render();`); await pic('mess_seated' + (k + 2)); }
}
// hut doors: one shut, seen from outside, and one hooked open, seen from inside its hut
if (ONLY === 'door') {
  console.log('doors', await run(`g.DAY.t = 13 * 60 + 20; g.daySnap(); const ds = g.doors; const shut = ds.filter(d => !d.open), open = ds.filter(d => d.open); window.__ds = { shut: shut[0], open: open[0] }; JSON.stringify({ n: ds.length, shut: shut.length, open: open.length })`));
  let k = 0; for (const which of ['shut', 'open', 'open']) { for (const [dist, side] of which === 'shut' ? [[2.6, 1], [2.6, -1]] : k++ ? [[1.9, -1]] : [[2.4, 1]]) {
    await run(`(() => { const d = window.__ds['${which}']; if (!d) return; const V = d.pivot.position.constructor, c = new V(0.64, 1.1, 0); d.pivot.updateMatrixWorld(true); d.pivot.localToWorld(c); const n = new V(0, 0, 1).transformDirection(d.pivot.matrixWorld);
      Object.assign(p, { x: c.x + n.x * ${dist} * ${side} + n.z * 0.9, z: c.z + n.z * ${dist} * ${side} - n.x * 0.9 }); p.y = Math.max(g.heightAt(p.x, p.z), g.floorAt(p.x, p.z)); p.yaw = Math.atan2(-(c.x - p.x), -(c.z - p.z)); p.pitch = -0.05; for (let i = 0; i < 4; i++) g.update(1/30); g.render(); g.render(); })()`);
    await pic('door_' + which + '_' + (side > 0 ? 'a' : 'b') + (k > 1 ? '2' : '')); } }
}
// the card tables in the evening: off duty, by lantern light
if (!ONLY || ONLY === 'cards') {
  console.log('cards', await run(`g.DAY.t = 19 * 60 + 20; g.daySnap(); for (let i = 0; i < 900; i++) g.update(1/30); const ms = g.men.filter(m => m.o.visible && m.cards && m.sitK > 0); const sp = g.CARD_SPOTS; const tx = ms.length ? ms.reduce((a, m) => a + m.x, 0) / ms.length : 0, tz = ms.length ? ms.reduce((a, m) => a + m.z, 0) / ms.length : 0; const near = ms.filter(m => Math.hypot(m.x - ms[0].x, m.z - ms[0].z) < 4); const cx = near.reduce((a, m) => a + m.x, 0) / (near.length || 1), cz = near.reduce((a, m) => a + m.z, 0) / (near.length || 1);
    window.__ct = { cx, cz }; Object.assign(p, { x: cx + 2.6, z: cz + 2.4 }); p.y = g.heightAt(p.x, p.z); p.yaw = Math.atan2(-(cx - p.x), -(cz - p.z)); p.pitch = -0.2; g.update(0.0001); g.render(); g.render(); JSON.stringify({ t: Math.round(g.DAY.t), players: ms.length, atThisTable: near.length, clips: ms.map(m => m.rs ? m.rs.a : 'old'), spots: sp && sp.length })`));
  await pic('cards_0');
  for (let k = 1; k < 3; k++) { await run(`for (let i = 0; i < 160; i++) g.update(1/30); const c = window.__ct; Object.assign(p, { x: c.cx + 2.6, z: c.cz + 2.4 }); p.yaw = Math.atan2(-(c.cx - p.x), -(c.cz - p.z)); p.pitch = -0.2; g.update(0.0001); g.render(); g.render();`); await pic('cards_' + k); }
}
await b.close();
