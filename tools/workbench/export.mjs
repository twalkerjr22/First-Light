// Turns the downloaded clips into the one small file the game loads: refitted to the soldier, trimmed to the part wanted, body bones only, 15 frames a second.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const SPECS = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), OUT = process.argv[3];
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const out = { v: 1, bones: null, clips: {} };
for (const s of SPECS) { const p = await (await b.newContext({ viewport:{width:200,height:200} })).newPage(); p.on('pageerror', e => console.log('PAGEERR ' + e.message));
  await p.goto(`http://localhost:8790/fig.html?fbx=clips/${s.file}.fbx&as=C&men=a|od0&views=body:0.9&w=200&h=200&fps=${s.fps || 15}&t0=${s.t0 || 0}&t1=${s.t1 || 1e9}${s.face ? '&face=1' : ''}`); await p.waitForFunction(() => window.__done, null, { timeout: 90000 });
  const r = await p.evaluate(() => window.__rt); await p.close(); if (!out.bones) out.bones = r.bones; if (out.bones.join() !== r.bones.join()) throw new Error('bone lists differ: ' + s.name);
  out.clips[s.name] = { fps: r.fps, n: r.n, q: r.q, h: r.h }; out.stand = r.stand; console.log(s.name, 'turned by', r.yawFix, 'frames', r.n, 'hips first', r.hip0, 'last', r.hip1, 'standing hips', r.stand); }
await b.close(); fs.writeFileSync(OUT, JSON.stringify(out)); console.log('wrote', OUT, fs.statSync(OUT).size, 'bytes');
