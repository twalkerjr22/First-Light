// A man aiming his rifle, close, from six sides.   tests/run.sh aim <name>
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const tag = process.argv[2] || 'a';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:900,height:760}, deviceScaleFactor:1 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.env.FL_Q ? '&' + process.env.FL_Q : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const who = await q.evaluate(() => { const g = __g; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1/30); g.DAY.t = 720; g.daySnap(); for (let i = 0; i < 60; i++) g.update(1/30);
  for (const id of ['lookbar', 'hud', 'tip', 'hint', 'toast', 'prompt', 'objective']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } document.body.classList.add('shot'); document.querySelectorAll('button').forEach(b => { if (b.textContent.trim().toUpperCase() === 'MENU') b.style.display = 'none'; });
  const row = [g.mates[4]]; g.men.forEach((m, k) => { if (!row.includes(m)) m.ctrl = s => { s.x = 20 + k * 0.8; s.z = 90; s.mode = 'stand'; s.speed = 0; s.aim = false; }; });
  row.forEach((m, k) => { m.ctrl = s => { s.x = 63.9; s.z = 27.9; s.yaw = s.home = 0; s.mode = 'aim'; s.aim = true; s.speed = 0; s.lift = 0; }; m.ctrl(m); });
  for (let i = 0; i < 90; i++) g.update(1/30); window.__m = row[0]; return row.map(m => m.name || m.key); });
console.log(tag, JSON.stringify(who));
const only = process.env.FL_SHOTS ? process.env.FL_SHOTS.split(',') : null;
const shot = async (name, ang, dist, h, pitch = 0) => { if (only && name !== 'pre' && !only.includes(name)) return; await q.evaluate(([ang, dist, h, pitch]) => { const g = __g, m = window.__m, p = g.player, a = m.yaw + ang, set = () => { p.x = m.x + Math.sin(a) * dist; p.z = m.z + Math.cos(a) * dist; p.yaw = Math.atan2(Math.sin(a), Math.cos(a)); p.pitch = pitch; p.vx = p.vz = 0; p.eye = h; }; for (let i = 0; i < 4; i++) { set(); g.update(1/60); set(); g.render(); } }, [ang, dist, h, pitch]); await q.screenshot({ path: `aim_${tag}_${name}.png` }); };
await shot('pre', 0.5, 1.5, 1.5);
console.log(tag, 'hands', await q.evaluate(() => { const g = __g, m = window.__m, T = { Vector3: m.gun.position.constructor }, out = {}; const mesh = m.mesh, geo = mesh.geometry, sk = mesh.skeleton, P = geo.attributes.position, I = geo.attributes.skinIndex, v = new T.Vector3(), c = Math.cos(m.yaw), s = Math.sin(m.yaw);
  const loc = w => { const dx = w.x - m.x, dz = w.z - m.z; return [(-c * dx + s * dz), w.y, (s * dx + c * dz)].map(n => +n.toFixed(3)); };
  for (const sd of ['Left', 'Right']) { const b = m.B[sd + 'Hand'], bi = sk.bones.indexOf(b), cen = new T.Vector3(); let n = 0; for (let i = 0; i < P.count; i++) if (I.getX(i) === bi) { cen.add(v.fromBufferAttribute(P, i)); n++; }
    cen.multiplyScalar(1 / n).applyMatrix4(mesh.bindMatrix).applyMatrix4(sk.boneInverses[bi]).applyMatrix4(b.matrixWorld); out[sd] = { hand: loc(cen), wrist: loc(v.setFromMatrixPosition(b.matrixWorld).clone()), n }; }
  m.gun.updateMatrixWorld(true); const gi = m.gun.matrixWorld.clone().invert();
  for (const sd of ['Left', 'Right']) { const b = m.B[sd + 'Hand'], bi = sk.bones.indexOf(b), lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < P.count; i++) if (I.getX(i) === bi) { v.fromBufferAttribute(P, i).applyMatrix4(mesh.bindMatrix).applyMatrix4(sk.boneInverses[bi]).applyMatrix4(b.matrixWorld).applyMatrix4(gi); [v.x, v.y, v.z].forEach((n, k) => { lo[k] = Math.min(lo[k], n); hi[k] = Math.max(hi[k], n); }); }
    out[sd].inGun = lo.map((n, k) => n.toFixed(3) + '..' + hi[k].toFixed(3)).join('  '); out[sd].wristInGun = v.setFromMatrixPosition(b.matrixWorld).applyMatrix4(gi).toArray().map(n => +n.toFixed(3)); }
  m.gun.updateMatrixWorld(true); out.gunR = loc(new T.Vector3(0, -0.022, 0.1).applyMatrix4(m.gun.matrixWorld)); out.gunL = loc(new T.Vector3(0, -0.037, -0.17).applyMatrix4(m.gun.matrixWorld)); out.shoulderR = loc(v.setFromMatrixPosition(m.B.RightArm.matrixWorld).clone()); out.shoulderL = loc(v.setFromMatrixPosition(m.B.LeftArm.matrixWorld).clone()); out.scale = m.o.scale.y; return JSON.stringify(out); }));
await shot('c0', 0.75, 1.0, 1.62, -0.18); await shot('c1', -0.55, 1.05, 1.32, 0.12); await shot('c2', 0.6, 1.05, 1.55, -0.1); await shot('c3', -1.45, 0.85, 1.5); await shot('c4', 1.5, 0.95, 1.42);
await shot('handsL', 1.15, 1.05, 1.45); await shot('handsR', -1.0, 1.05, 1.45); await shot('handsF', 0.15, 1.25, 1.5); await shot('under', 0.9, 1.0, 1.05, 0.3); await shot('over', -0.5, 0.9, 1.95, -0.45);
// the front hand, close: the camera stands `dist` from the hand itself, `up` above or below it, and looks at it
const hand = async (name, ang, dist, up) => { if (only && !only.includes(name)) return; await q.evaluate(([ang, dist, up]) => { const g = __g, m = window.__m, p = g.player, e = m.B.LeftHand.matrixWorld.elements, a = m.yaw + ang, gy = m.o.position.y;
  const set = () => { p.x = e[12] + Math.sin(a) * dist; p.z = e[14] + Math.cos(a) * dist; p.yaw = Math.atan2(Math.sin(a), Math.cos(a)); p.eye = e[13] - gy + up; p.pitch = Math.atan2(-up, dist); p.vx = p.vz = 0; }; for (let i = 0; i < 4; i++) { set(); g.update(1/60); set(); g.render(); } }, [ang, dist, up]); await q.screenshot({ path: `aim_${tag}_${name}.png` }); };
await hand('lh1', 0.75, 0.55, 0.12); await hand('lh2', -1.5, 0.55, 0.05); await hand('lh3', 0.1, 0.55, -0.1); await hand('lh4', 1.55, 0.55, 0.05); await hand('lh5', -0.9, 0.5, 0.3); await hand('lh6', 2.3, 0.55, 0.1);
await shot('front', 0.3, 1.7, 1.45); await shot('right', -1.5, 1.8, 1.45); await shot('left', 1.5, 1.8, 1.45); await shot('back', Math.PI - 0.4, 1.8, 1.55); await shot('high', 0.7, 1.5, 2.2, -0.5); await shot('far', 0.6, 4.2, 1.5);
await b.close();
