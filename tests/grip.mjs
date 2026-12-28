// grip.mjs scene "[t,...]" : how deep each hand sits inside the rifle he holds (mm). The op rod and the sling count, so 2 to 5 mm is a hand lying on them; more is a finger in the wood.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const scene = +process.argv[2], times = JSON.parse(process.argv[3] || '[1,2,3,4,5,6,7,8,9,10,11,12]');
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{ width: 200, height: 120 } })).newPage(); q.on('pageerror', e => console.log('PAGEERR ' + e.stack.slice(0, 500)));
await q.goto('http://localhost:8767/test.html?test&look'); await q.waitForFunction(() => window.__g, null, { timeout: 60000 });
console.log(await q.evaluate(([scene, times]) => { const g = __g, p = g.player, T = g.THREE, out = []; document.getElementById('go').onclick(); for (let i = 0; i < 6; i++) g.update(1/30); const bt = document.createElement('button'); do g.lookHurt(bt); while (!bt.textContent.startsWith('Wounded ' + scene + '/'));
  const ray = new T.Raycaster(), v = new T.Vector3(), dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]]; let t = 0; const worst = {};
  for (const tt of times) { while (t < tt) { const m0 = g.LT.row[0]; p.x = m0.x; p.z = m0.z + 5; g.update(1/30); t += 1/30; }
    for (const m of g.men) { const gun = m.gun || m.rifle; if (!gun || !gun.visible || !m.mesh || !m.o.visible) continue; if (Math.hypot(gun.position.x - m.x, gun.position.z - m.z) > 2) continue; m.o.updateMatrixWorld(true); gun.updateMatrixWorld(true); const sides = []; gun.traverse(o => { if (o.material) { sides.push([o.material, o.material.side]); o.material.side = T.DoubleSide; } });
      const sk = m.mesh.skeleton, I = { Left: sk.bones.indexOf(m.B.LeftHand), Right: sk.bones.indexOf(m.B.RightHand) }, si = m.mesh.geometry.attributes.skinIndex, sw = m.mesh.geometry.attributes.skinWeight, q4 = gun.getWorldQuaternion(new T.Quaternion());
      for (const S of ['Left', 'Right']) { let n = 0, deep = 0, tot = 0; for (let i = 0; i < si.count; i++) { if (si.getX(i) !== I[S] || sw.getX(i) < 0.5) continue; tot++; m.mesh.getVertexPosition(i, v); v.applyMatrix4(m.mesh.matrixWorld); let d = 1e9, inside = true; for (const dd of dirs) { ray.set(v, new T.Vector3(...dd).applyQuaternion(q4)); const h = ray.intersectObject(gun, true); if (h.length % 2 === 0) { inside = false; break; } d = Math.min(d, h[0].distance); } if (inside) { n++; deep = Math.max(deep, d); } }
        const k = m.name + ' ' + S; if (!worst[k] || deep > worst[k][1]) worst[k] = [tt, deep, n, tot, m.ac ? m.ac.n : m.mode]; }
      for (const [mt, s] of sides) mt.side = s; } }
  for (const k in worst) out.push(k.padEnd(24) + ' worst at ' + worst[k][0] + ' s: ' + (worst[k][1] * 1000).toFixed(1) + ' mm deep, ' + worst[k][2] + ' of ' + worst[k][3] + ' points inside  (' + worst[k][4] + ')'); return out.join('\n'); }, [scene, times]));
await b.close();
