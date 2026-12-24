// The face bench: photograph heads from src/js/08-trial-heads.js alone, in a few seconds, without building or starting the game.
//   node docs/faces/tools/bench.mjs <out.png> ['?heads=0,8&views=0,35,90,180&px=1.3']     (run from the top of the repository; see bench.html for the query)
// It serves the repository on a port of its own (FL_BENCH_PORT, default 8793) so the page reads the real source file, takes three.js from
// $FL_NODE_MODULES (default /home/claude/real/node_modules), and uses the same Playwright and Chrome as tests/*.mjs.
// It starts a browser, so do not run it while two game tests are running: use bench.sh, which waits its turn the way tests/run.sh does.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..'), NM = process.env.FL_NODE_MODULES || '/home/claude/real/node_modules', port = +(process.env.FL_BENCH_PORT || 8793);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const srv = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]);
  const f = u === '/three.module.js' ? path.join(NM, 'three/build/three.module.js') : u === '/bench.html' ? path.join(here, 'bench.html') : path.join(root, path.normalize(u));
  if (!f.startsWith(root) && !f.startsWith(NM)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(d); }); });
await new Promise(ok => srv.listen(port, '127.0.0.1', ok));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const p = await (await b.newContext({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1 })).newPage(); p.on('pageerror', e => console.log('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') console.log('ERR ' + m.text()); });
await p.goto('http://127.0.0.1:' + port + '/bench.html' + (process.argv[3] || '')); await p.waitForFunction(() => window.done, null, { timeout: 60000 }).catch(() => console.log('timeout'));
console.log(await p.title()); await p.locator('#c').screenshot({ path: process.argv[2] || 'bench.png' }); await b.close(); srv.close();
