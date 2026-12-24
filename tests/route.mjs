// What a frame costs along a walk. From where the look test starts, across the parade ground to the rifle range, facing the way you go; at each stop it counts what a frame
// sends to the graphics chip and how much the men cost. tests/run.sh route
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const ctx = await b.newContext({ viewport:{width:832,height:362}, deviceScaleFactor:1, hasTouch:true, isMobile:true });
const q = await ctx.newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const info = await q.evaluate(() => { document.getElementById('go').onclick(); const g = __g; for (let i = 0; i < 30; i++) g.update(1/30); g.render();
  const T = g.THREE, d = new T.Vector3(); g.camera.getWorldDirection(d); const by = {}; g.men.forEach(m => { if (!m.o.visible) return; const k = m.sitK > 0 ? 'sit' : m.mode; (by[k] = by[k] || []).push([Math.round(m.x), Math.round(m.z)]); });
  const cen = a => [Math.round(a.reduce((s, p) => s + p[0], 0) / a.length), Math.round(a.reduce((s, p) => s + p[1], 0) / a.length), a.length];
  return { player: [g.player.x.toFixed(1), g.player.z.toFixed(1), g.player.yaw.toFixed(2)], looking: [d.x.toFixed(2), d.z.toFixed(2)], t: g.DAY.t, groups: Object.fromEntries(Object.entries(by).map(([k, a]) => [k, cen(a)])), aim: (by.aim || []).slice(0, 4) }; });
console.log(JSON.stringify(info));
const stops = await q.evaluate(async () => { const g = __g, gl = g.renderer.getContext(), P = g.THREE.Object3D.prototype, C = { draws: 0, tris: 0, texSub: 0, sub: 0, mw: 0 };
  const wrap = (n, f) => { const o = gl[n].bind(gl); gl[n] = function (...a) { f(a); return o(...a); }; };
  wrap('drawElements', a => { C.draws++; C.tris += a[1] / 3; }); wrap('drawArrays', a => { C.draws++; C.tris += a[2] / 3; }); wrap('drawElementsInstanced', a => { C.draws++; C.tris += a[1] / 3 * a[4]; }); wrap('drawArraysInstanced', a => { C.draws++; C.tris += a[2] / 3 * a[3]; }); wrap('texSubImage2D', () => { C.texSub++; }); wrap('bufferSubData', a => { C.sub += (a[2] && a[2].byteLength) || 0; }); wrap('bufferData', a => { C.sub += (a[1] && a[1].byteLength) || 0; });
  const o0 = P.updateMatrixWorld, o1 = P.updateWorldMatrix; P.updateMatrixWorld = function (f) { C.mw++; return o0.call(this, f); }; P.updateWorldMatrix = function (x, y) { C.mw++; return o1.call(this, x, y); };
  const aim = g.men.filter(m => m.o.visible && m.mode === 'aim'), ax = aim.reduce((s, m) => s + m.x, 0) / aim.length, az = aim.reduce((s, m) => s + m.z, 0) / aim.length, x0 = g.player.x, z0 = g.player.z, out = [];
  // which way is "forward" for a yaw: read it off the camera
  const T = g.THREE, d = new T.Vector3(); g.player.yaw = 0; g.update(1/30); g.render(); g.camera.getWorldDirection(d); const f0 = Math.atan2(d.x, d.z); g.player.yaw = 0.5; g.update(1/30); g.render(); g.camera.getWorldDirection(d); const sign = Math.sign(Math.atan2(Math.sin(Math.atan2(d.x, d.z) - f0), Math.cos(Math.atan2(d.x, d.z) - f0))) || 1;
  const want = Math.atan2(ax - x0, az - z0), yaw = (want - f0) * sign;
  const N = 14; for (let s = 0; s <= N; s++) { const k = s / N; Object.assign(g.player, { x: x0 + (ax - x0) * k, z: z0 + (az - z0) * k, yaw, pitch: 0, vx: 0, vz: 0 }); for (let i = 0; i < 12; i++) { g.update(1/30); } g.render(); g.render();
    C.draws = C.tris = C.texSub = C.sub = C.mw = 0; const F = 6; let u = 0; for (let i = 0; i < F; i++) { const a = performance.now(); g.update(1/30); u += performance.now() - a; g.render(); }
    const seen = g.men.filter(m => m.o.visible && m.seen !== false), sh = seen.filter(m => m.mesh.castShadow).length, modes = {}; seen.forEach(m => { const k2 = m.sitK > 0 ? 'sit' : m.mode; modes[k2] = (modes[k2] || 0) + 1; });
    out.push([Math.round(Math.hypot(ax - x0, az - z0) * k) + ' m', 'draws ' + Math.round(C.draws / F), 'tris ' + (C.tris / F / 1e6).toFixed(2) + 'M', 'bonesSent ' + Math.round(C.texSub / F), 'buf ' + Math.round(C.sub / F / 1024) + 'K', 'matrix ' + Math.round(C.mw / F), 'update ' + (u / F).toFixed(1) + 'ms', 'men ' + seen.length + ' (shadow ' + sh + ')', JSON.stringify(modes)].join('  ')); }
  return out; });
console.log(stops.join('\n'));
await b.close();
