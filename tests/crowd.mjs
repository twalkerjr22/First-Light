// What a crowd of men costs a frame. Stands you in the mess hall at a meal (the platoon seated) and counts, with the men and without them: draw calls, triangles, textures re-sent,
// and the script time of update and render; then lists what one man is made of. tests/run.sh crowd [faces]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const where = process.argv[2] || 'mess';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const ctx = await b.newContext({ viewport:{width:832,height:362}, deviceScaleFactor:1, hasTouch:true, isMobile:true });
const q = await ctx.newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
await q.evaluate(() => { document.getElementById('go').onclick(); });
await q.evaluate(w => { const g = __g; for (let i = 0; i < 20; i++) g.update(1/30); const x = [...document.querySelectorAll('#lookbar button')].find(e => e.textContent === (w === 'faces' ? 'Faces' : 'Mess')); x.click(); for (let i = 0; i < 240; i++) g.update(1/30); g.render(); g.render(); }, where);
const one = await q.evaluate(() => { const g = __g, m = g.mates[0], parts = []; m.o.traverse(o => { if (o.isMesh || o.isSkinnedMesh || o.isSprite) { const ge = o.geometry; parts.push({ type: o.type, vis: o.visible, tris: ge ? Math.round((ge.index ? ge.index.count : ge.attributes.position.count) / 3) : 0, shadow: o.castShadow, mat: Array.isArray(o.material) ? o.material.length + ' mats' : o.material.type, morphs: o.morphTargetInfluences ? o.morphTargetInfluences.filter(v => v !== 0).length + '/' + o.morphTargetInfluences.length : '', bones: o.skeleton ? o.skeleton.bones.length : '' }); } }); return parts; });
console.log('ONE MAN:'); for (const p of one) console.log('  ', JSON.stringify(p));
const count = (off) => q.evaluate(off => { const g = __g, gl = g.renderer.getContext(), C = { draws: 0, tris: 0, texSub: 0 }; g.SPEEDOFF.men = off; if (!off && g.SPD && g.SPD.vis0) g.men.forEach((m, i) => { m.o.visible = g.SPD.vis0[i]; });
  if (!gl.__w) { gl.__w = { C }; const wrap = (n, f) => { const o = gl[n].bind(gl); gl[n] = function (...a) { f(a, gl.__w.C); return o(...a); }; };
    wrap('drawElements', (a, C) => { C.draws++; C.tris += a[1] / 3; }); wrap('drawArrays', (a, C) => { C.draws++; C.tris += a[2] / 3; }); wrap('drawElementsInstanced', (a, C) => { C.draws++; C.tris += a[1] / 3 * a[4]; }); wrap('drawArraysInstanced', (a, C) => { C.draws++; C.tris += a[2] / 3 * a[3]; }); wrap('texSubImage2D', (a, C) => { C.texSub++; }); }
  gl.__w.C = C; for (let i = 0; i < 5; i++) { g.update(1/30); g.render(); } C.draws = C.tris = C.texSub = 0; const N = 20; let u = 0; for (let i = 0; i < N; i++) { const a = performance.now(); g.update(1/30); u += performance.now() - a; g.render(); }
  return { draws: Math.round(C.draws / N), tris: Math.round(C.tris / N), texSub: Math.round(C.texSub / N), updateMs: +(u / N).toFixed(2), seen: g.men.filter(m => m.seen).length, of: g.men.length }; }, off);
const on = await count(false), off = await count(true); await q.evaluate(() => { __g.SPEEDOFF.men = false; });
console.log('WITH MEN   ', JSON.stringify(on)); console.log('WITHOUT MEN', JSON.stringify(off));
console.log('THE MEN COST', JSON.stringify({ draws: on.draws - off.draws, tris: on.tris - off.tris, texSub: on.texSub - off.texSub, perManDraws: +((on.draws - off.draws) / Math.max(on.seen, 1)).toFixed(1) }));
// the script side of the frame, by function, with the men
const cdp = await ctx.newCDPSession(q); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
const N = 60; await q.evaluate(N => { const g = __g; for (let i = 0; i < N; i++) { g.update(1/30); g.render(); } }, N);
const { profile } = await cdp.send('Profiler.stop');
const self = new Map(), dt = profile.timeDeltas, ids = profile.samples, byId = new Map(profile.nodes.map(n => [n.id, n]));
for (let i = 0; i < ids.length; i++) { const n = byId.get(ids[i]), k = (n.callFrame.functionName || '(anonymous)') + (n.callFrame.url.includes('three') ? ' [three]' : ''); self.set(k, (self.get(k) || 0) + dt[i]); }
console.log([...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 26).map(([k, v]) => (v / 1000 / N).toFixed(2).padStart(6) + ' ms/frame  ' + k).join('\n'));
await q.screenshot({ path: 'crowd_' + where + '.png' }).catch(() => {});
await b.close();
