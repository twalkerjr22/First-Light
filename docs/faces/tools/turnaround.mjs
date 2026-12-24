// Heads in the game at noon, from all round. Chosen men of the platoon are called out one at a time to the same spot, three metres in front of
// the look test's row, and photographed with the helmets on and then with them off (the look test's Helmets button).
// tests/fig.mjs photographs faces square on only, in the row, where a neighbour blocks any view from the side and each man glances about.
// Here the man stands alone. First "face": you in front of him and he looking at you, the picture tests/fig.mjs takes. Then, for the men in
// FL_MEN, he stops looking at you and the camera goes round him: front, three-quarter, side, behind. The sun stays where it is.
// Run it through the test runner, which builds and serves the game (the runner takes a script path relative to tests/):
//   FL_PORT=8771 FL_MEN=8 FL_FRONT=1,2,3 FL_TAG=nine tests/run.sh ../docs/faces/tools/turnaround
// FL_MEN:   men photographed looking at you, then from all round
// FL_FRONT: men photographed looking at you only
//           (a man is named by his place in the platoon list, 0 Sgt. Whitlock, 1 Cpl. Dunne ...; his head is his place modulo the number of heads)
// FL_ROW=1: also the row of five from the front, the side and behind, as tests/fig.mjs takes them
// Pictures: tests/.out/<tag>_m<man>_<helmet|bare>_<face|front|quarter|side|back>.png and <tag>_row_<helmet|bare>_<front|side|back>.png, 900 x 760.
// Each picture takes about twenty seconds on this machine, each man called out about ten more.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const list = v => (v || '').split(',').filter(Boolean).map(Number), tag = process.env.FL_TAG || 'turn', allRound = list(process.env.FL_MEN), frontOnly = list(process.env.FL_FRONT).filter(k => !allRound.includes(k));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const q = await (await b.newContext({ viewport: { width: 900, height: 760 }, deviceScaleFactor: 1 })).newPage(); q.on('pageerror', e => console.log('PAGEERR ' + e.message));
await q.goto('http://localhost:' + (process.env.FL_PORT || 8767) + '/test.html?test&look'); await q.waitForFunction(() => window.__g, null, { timeout: 150000 });
const hide = "for (const id of ['lookbar', 'hud', 'tip', 'hint', 'toast', 'prompt', 'objective']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }";
const info = await q.evaluate((hide) => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1 / 30); g.DAY.t = 720; g.daySnap(); for (let i = 0; i < 90; i++) g.update(1 / 30);   // noon
  eval(hide); document.body.classList.add('shot'); document.querySelectorAll('button').forEach(b => { if (b.textContent.trim().toUpperCase() === 'MENU') b.style.display = 'none'; });
  return { men: g.men.length, platoon: g.mates.length, row: g.mates.slice(0, 5).map(m => [m.name, +m.x.toFixed(2), +m.z.toFixed(2)]) }; }, hide);
console.log(tag, JSON.stringify(info));
const press = n => q.evaluate(([n, hide]) => { const g = __g, bar = document.getElementById('lookbar'); bar.style.display = ''; const btn = [...bar.querySelectorAll('button')].find(e => e.textContent.startsWith('Helmets'));
  for (let i = 0; i < n; i++) btn.click(); const text = btn.textContent; eval(hide); for (let i = 0; i < 60; i++) g.update(1 / 30); return text; }, [n, hide]);
// call a man out to the spot (or send him back): standing easy, no rifle, no glances and no small habits. You stand in front of him, so he looks at you.
const call = (man, out) => q.evaluate(([man, out]) => { const g = __g, m = g.mates[man], p = g.player;
  if (out) { m.__ctrl = m.ctrl; m.__eyes = m.eyes; m.ctrl = s => { s.x = 65.2; s.z = 30.9; s.yaw = s.home = 0; s.mode = 'stand'; s.speed = 0; s.lift = 0; s.aim = false; if (s.gun) s.gun.visible = false; s.glT = s.fidT = 1e9; s.glY = s.glP = s.gy = s.gp = s.fid = 0; };
    for (let i = 0; i < 240; i++) { p.x = 65.2; p.z = 30.9 + 0.72; p.vx = p.vz = 0; g.update(1 / 30); } }   // eight seconds to arrive and stand still: photographed sooner, a man called from his dinner is still in mid-stride
  else { m.ctrl = m.__ctrl; m.eyes = m.__eyes; if (m.gun) m.gun.visible = true; m.glT = 1; m.fidT = 8; for (let i = 0; i < 30; i++) g.update(1 / 30); }
  return m.name; }, [man, out]);
// stop him turning his face to you (eyeMan in 09-eyes.js turns a standing man's face to you within five and a half metres), so the camera can go round a head that keeps still.
// What is left is the way he stands when he is not looking at anyone; the answer says how far that tips his face down.
const eyesOff = man => q.evaluate(man => { const g = __g, m = g.mates[man]; m.eyes = false; m.track = 0; for (let i = 0; i < 60; i++) g.update(1 / 30);
  const f = new g.THREE.Vector3(0, 0, 1); if (m.head3) { m.head3.updateWorldMatrix(true, false); f.transformDirection(m.head3.matrixWorld); } return 'face tipped ' + (-Math.asin(f.y) * 180 / Math.PI).toFixed(1) + ' degrees down'; }, man);
// one picture: the camera so far from the man's head (or from his feet, as tests/fig.mjs does), so far round him from straight ahead, at the height of his eyes
const shot = async (name, man, ang, dist, feet, h) => { await q.evaluate(([man, ang, dist, feet, h]) => { const g = __g, m = g.mates[man], v = new g.THREE.Vector3(), fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), dx = fx * Math.cos(ang) - fz * Math.sin(ang), dz = fx * Math.sin(ang) + fz * Math.cos(ang), p = g.player;
    const set = () => { m.B.Head.getWorldPosition(v); if (feet) { v.x = m.x; v.z = m.z; } p.x = v.x + dx * dist; p.z = v.z + dz * dist; p.yaw = Math.atan2(dx, dz); p.pitch = 0; p.vx = p.vz = 0; p.eye = h || v.y + 0.13; };
    for (let i = 0; i < 4; i++) { set(); g.update(1 / 60); set(); g.render(); } }, [man, ang, dist, feet, h]); await q.screenshot({ path: `${tag}_${name}.png` }); };
const views = [['front', 0], ['quarter', 0.62], ['side', Math.PI / 2], ['back', Math.PI]];
for (const state of ['helmet', 'bare']) {
  console.log(tag, state, await press(state === 'helmet' ? 0 : 1));   // the look test starts with "Helmets: on"; one press of that button takes them off
  if (process.env.FL_ROW) { await shot(`row_${state}_front`, 2, 0, 2.2, true, 1.5); await shot(`row_${state}_side`, 2, 1.2, 2.1, true, 1.5); await shot(`row_${state}_back`, 2, Math.PI, 2.2, true, 1.5); }
  for (const k of [...allRound, ...frontOnly]) { const name = await call(k, true); await shot(`m${k}_${state}_face`, k, 0, 0.72, true);   // "face": he looks at you, as when you talk to him; the picture tests/fig.mjs takes
    let tip = ''; if (allRound.includes(k)) { tip = await eyesOff(k); for (const [view, ang] of views) await shot(`m${k}_${state}_${view}`, k, ang, 0.72, false); }
    await call(k, false); console.log(tag, state, 'man', k, name, tip); } }
await b.close();
