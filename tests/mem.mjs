// How much memory the game's pictures take once it has loaded, set up as an iPhone (or as a computer: tests/run.sh mem pc). tests/run.sh mem
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const pc = process.argv[2] === 'pc';
const ctx = await b.newContext(pc ? { viewport:{width:1512,height:860}, deviceScaleFactor:2 } : { viewport:{width:832,height:362}, deviceScaleFactor:3, hasTouch:true, isMobile:true, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' });
const q = await ctx.newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message));
await ctx.addInitScript(() => { const mk = document.createElement.bind(document); window.__cv = []; document.createElement = function (n, ...a) { const e = mk(n, ...a); if (String(n).toLowerCase() === 'canvas') window.__cv.push(new WeakRef(e)), (window.__cvAll = (window.__cvAll || 0) + 1); return e; }; });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const expr = fs.readFileSync(new URL('./mem_probe.txt', import.meta.url),'utf8').replace(/^\(\(\)=>\{/, '(()=>{ const g = __g;');
console.log(JSON.stringify(await q.evaluate(expr), null, 1));
console.log(JSON.stringify(await q.evaluate(() => { const g = __g, r = g.renderer, sz = new g.THREE.Vector2(); r.getDrawingBufferSize(sz); let live = 0, mb = 0; for (const w of window.__cv) { const c = w.deref(); if (c) { live++; mb += c.width * c.height * 4 / 1048576; } } const L = []; g.scene.traverse(o => { if (o.isLight && o.shadow && o.castShadow) L.push(o.shadow.mapSize.x + 'x' + o.shadow.mapSize.y); });
  return { drawingBuffer: sz.x + 'x' + sz.y, pixelRatio: r.getPixelRatio(), shadowMaps: L, farShadow: g.FARSH ? g.FARSH.size : null, canvasesMade: window.__cvAll, canvasesStillAliveBeforeGC: live, aliveMB: Math.round(mb), SKIN_K_guess: null }; })));
await b.close();
