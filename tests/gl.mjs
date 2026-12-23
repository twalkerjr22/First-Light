// What one frame asks of the graphics card, counted: draw calls, bytes of data re-sent, textures re-sent. tests/run.sh gl [low]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const low = process.argv[2] === 'low';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const ctx = await b.newContext(low ? { viewport:{width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 } : { viewport:{width:1280,height:720} });
const q = await ctx.newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
await q.evaluate(() => { document.getElementById('go').click(); }); await q.waitForTimeout(1500);
const r = await q.evaluate(() => { const g = __g, gl = g.renderer.getContext(), C = { draws: 0, bufBytes: 0, bufCalls: 0, texSub: 0, texBytes: 0, tris: 0 };
  for (let i = 0; i < 30; i++) g.update(1/30); g.render(); g.render();
  const wrap = (n, f) => { const o = gl[n].bind(gl); gl[n] = function (...a) { f(a); return o(...a); }; };
  for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) wrap(n, () => C.draws++);
  wrap('bufferSubData', a => { C.bufCalls++; const d = a[2]; C.bufBytes += a.length > 4 ? a[4] * (d.BYTES_PER_ELEMENT || 1) : (d.byteLength || 0); }); wrap('bufferData', a => { C.bufCalls++; C.bufBytes += a[1].byteLength || a[1] || 0; });
  wrap('texSubImage2D', a => { C.texSub++; const d = a[a.length - 1]; C.texBytes += d && d.byteLength || 0; });
  const N = 20; for (let i = 0; i < N; i++) { g.update(1/30); g.render(); }
  const out = {}; for (const k in C) out[k] = Math.round(C[k] / N); out.pixels = gl.drawingBufferWidth + 'x' + gl.drawingBufferHeight; out.composer = !!g.composer; out.men = g.men.filter(m => m.o.visible).length; return out; });
console.log(low ? 'PHONE QUALITY' : 'HIGH QUALITY', 'per frame:', JSON.stringify(r)); await b.close();
