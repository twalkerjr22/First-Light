// How heavy a man is: the triangles and points of each body and of the heads built so far.   tests/run.sh counts   (FL_Q=faceted for the faceted men)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:900,height:500}, deviceScaleFactor:1 })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look' + (process.env.FL_Q ? '&' + process.env.FL_Q : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
console.log(JSON.stringify(await q.evaluate(() => { const s = __g.stats, out = { smooth: typeof SMOOTH_MEN !== 'undefined' && SMOOTH_MEN }; let heads = 0, n = 0; for (const k in s) { if (/^(tris|points)_gpt/.test(k) || k === 'gptfit') out[k] = s[k]; if (/^tris_trial/.test(k)) { heads += s[k]; n++; } } out.heads = n; out.trisAHead = n ? Math.round(heads / n) : 0; return out; })));
await b.close();
