// The hut inspection, played by the look test's Inspect button: the hut at 1300 with its faults, each fault close up, a man told and the sergeant sent, then the captain's
// walk with two faults left for him to find (a fail), and a second inspection with everything put right (a pass). Also: nobody walks through a wall on the way.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const run = js => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
const pic = async n => { await run('g.render(); g.render(); 0'); await q.screenshot({ path: 'inspect_' + n + '.jpg', type: 'jpeg', quality: 88, timeout: 180000 }); };
const press = `[...document.querySelectorAll('#lookbar button')].find(b => b.textContent === 'Inspect').onclick({ stopPropagation() {} })`;
const step = (secs, extra = '') => run(`for (let i = 0; i < ${Math.round(secs * 20)}; i++) { g.update(1/20); ${extra} } 0`);
const walls = `for (const m of [...g.mates, g.cadre.rourke]) { if (m.asleep) continue; for (const bx of g.boxes) if (m.x < 45 && m.x > bx[0] + 0.06 && m.x < bx[1] - 0.06 && m.z > bx[2] + 0.06 && m.z < bx[3] - 0.06) (window.__hit = window.__hit || {})[m.name + ' in ' + bx.map(v => v.toFixed(1)).join(',')] = 1; }`;
const look = (x, z, yaw, pitch) => run(`p.x = ${x}; p.z = ${z}; p.yaw = ${yaw}; p.pitch = ${pitch}; p.vx = p.vz = 0; g.update(0.0001); 0`);
await run(`document.getElementById('go').onclick(); for (let i = 0; i < 30; i++) g.update(1/30); 0`); await step(2);
// the call at 1300 as it happens in play: the men walk to the huts from wherever they were
await look(0, 25.5, Math.PI, -0.03); await pic('0_company_street'); await look(-3, 39.6, Math.PI / 2, -0.1); await pic('0_between_huts');
await run(press); await step(2, walls); console.log('after the button', await run(`JSON.stringify({ phase: g.INSP.phase, t: g.DAY.t | 0, atBunks: g.mates.filter(m => m.locked).length, hits: Object.keys(window.__hit || {}).slice(0, 6) })`));
await step(1.5); await run(`(L => { L.want = 1; })(g.LOCKERS.find(L => !L.jumbled)); for (let k = 0; k < 16; k++) g.update(1/20); 0`);
console.log('faults', await run(`JSON.stringify(g.INSP.faults.map(f => [f.kind, f.m.name, +f.s.x.toFixed(1), f.s.up ? 'upper' : 'lower', f.s.e]))`));
await look(6.6, 34, -Math.PI / 2, -0.1); await pic('1_hut_at_1300');
const F = await run(`g.INSP.faults.map(f => ({ kind: f.kind, x: f.s.x, e: f.s.e, up: f.s.up, ux: f.u ? f.u.x : f.L.x, uz: f.u ? f.u.z : f.L.z, lock: !!f.L }))`);
for (let i = 0; i < F.length; i++) { const f = F[i]; if (f.lock) await run(`g.INSP.faults[${i}].L.want = 1; for (let k = 0; k < 16; k++) g.update(1/20); 0`); const floor = f.kind === 'boots' || f.kind === 'butts' || f.kind === 'locker', px = f.ux - 1.5, pz = 34 - f.e * 0.15; await look(px, pz, Math.atan2(-(f.ux - px), -(f.uz - pz)), floor ? -0.55 : f.up ? 0.02 : -0.4); await run('g.update(0.2); 0'); await pic('2_fault_' + i + '_' + f.kind); }
console.log('prompt at a fault', await run(`g.update(0.05); document.getElementById('prompt').textContent`));
// tell the first man; send the sergeant
await run(`g.INSP.faults[0].told = g.game ? g.game.time : 0; 0`); const m0 = await run(`(f => ({ x: f.m.x, z: f.m.z, e: f.s.e }))(g.INSP.faults[0])`); await look(m0.x - 1.6, 34 - m0.e * 0.3, m0.e < 0 ? Math.PI - 0.9 : 0.9, -0.12); await step(1.6); await pic('3_man_told');
await step(3); console.log('after telling', await run(`g.INSP.faults.map(f => f.open)`));
await run(`g.INSP.wl = { t: 0, f: null, done: false }; 0`); await step(9); await look(12, 34, -Math.PI / 2, -0.1); await pic('4_sergeant_far_end'); await step(14);
console.log('after the sergeant', await run(`JSON.stringify({ open: g.INSP.faults.filter(f => f.open).map(f => [f.kind, f.m.name, +f.s.x.toFixed(1)]), wl: g.INSP.wl })`));
// make sure two are left for the captain, then bring him
console.log('left for him', await run(`(() => { let n = g.INSP.faults.filter(f => f.open).length; if (n < 2) { g.INSP.forced = true; } return n; })()`));
await look(8, 34.3, -Math.PI / 2, -0.06); await run(press);
for (let k = 0; k < 80 && (await run('g.INSP.phase')) === 'prep'; k++) await step(1, walls);
console.log('he is at the door', await run(`JSON.stringify({ phase: g.INSP.phase, absent: g.INSP.absent, rk: [g.cadre.rourke.x.toFixed(1), g.cadre.rourke.z.toFixed(1)] })`));
await look(10.5, 34.2, Math.PI / 2, -0.04); await step(2.5); await pic('5_captain_at_the_door');
let shot = 0; for (let k = 0; k < 160 && (await run('g.INSP.phase')) === 'walk'; k++) { await step(0.5, walls); if (await run('g.INSP.face != null && g.INSP.wait > 2.2 && g.INSP.wait < 3.2') && shot < 3) { const r = await run('[g.cadre.rourke.x, g.cadre.rourke.z, g.INSP.face]'); await look(r[0] - 2.1, 34.25, -Math.PI / 2 + (r[2] === 0 ? 0.35 : -0.35), -0.08); await pic('6_captain_finds_' + shot++); console.log('sub', await run(`document.getElementById('sub').textContent`)); } }
await step(1); console.log('verdict', await run(`JSON.stringify({ phase: g.INSP.phase, found: g.INSP.found, sub: document.getElementById('sub').textContent, orders: (g.rpgDay ? 0 : 0) })`)); await look(9.5, 34.2, Math.PI / 2, -0.04); await pic('7_verdict');
await step(40, walls); console.log('afterwards', await run(`JSON.stringify({ hits: Object.keys(window.__hit || {}).slice(0, 6), block: g.DAY.block, t: g.DAY.t | 0, objective: document.getElementById('objV').textContent })`));
// the punishment: at 1800 the platoon forms at the trail gate; lead it to the halfway marker and back
await run(press); await step(34, walls); await look(0.5, -21, 0, -0.05); await pic('8_platoon_at_the_gate'); console.log('1800', await run(`JSON.stringify({ run: g.INSP.run, formed: g.mates.filter(m => m.locked).length, note: document.getElementById('objV').textContent })`));
await run(`p.x = g.penCPs[0].x; p.z = g.penCPs[0].z + 3; 0`); await step(1);
const along = async (u0, u1) => { const n = Math.round(Math.abs(u1 - u0) / 0.004); for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; await run(`(q => { p.x = q.x; p.z = q.z; p.vx = p.vz = 0; for (let k = 0; k < 4; k++) g.update(1/15); })(g.trailCurve.getPointAt(${Math.max(0, u)}))`); } };
await along(0, 0.2); await run(`(() => { const a = g.trailCurve.getPointAt(0.2), c = g.trailCurve.getPointAt(0.19); p.yaw = Math.atan2(-(c.x - a.x), -(c.z - a.z)); p.pitch = -0.12; g.update(0.0001); })()`); await pic('9_platoon_on_the_mountain');
await along(0.2, 0.5); console.log('halfway', await run(`JSON.stringify({ cp: g.INSP.cp, near: g.mates.filter(m => Math.hypot(m.x - p.x, m.z - p.z) < 45).length })`)); await along(0.5, 0); await step(3);
console.log('back', await run(`JSON.stringify({ run: g.INSP.run, done: g.rpgDay().inspRun, note: document.getElementById('objV').textContent, sub: document.getElementById('sub').textContent })`));
await b.close();
