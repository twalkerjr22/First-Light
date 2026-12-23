// print the value of an expression run inside the test page: tests/run.sh probe '<js expression using g>'
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message)); q.on('console',m=>{ if (m.type()==='error') console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
console.log(JSON.stringify(await q.evaluate(src=>{ const g=__g; return eval(src); }, process.argv[2]), null, 1));
await b.close();
