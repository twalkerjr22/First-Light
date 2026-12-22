import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = process.argv[2] || '', out = process.argv[3] || 'lab.jpg', W = +(new URLSearchParams(q).get('w') || 1600), H = +(new URLSearchParams(q).get('h') || 960);
const p = await (await b.newContext({ viewport:{width:W,height:H} })).newPage(); p.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | '))); p.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await p.goto('http://localhost:8790/'+(process.argv[4]||'index.html')+'?'+q); await p.waitForFunction(()=>window.__done,null,{timeout:60000}).catch(e=>console.log('timeout')); await p.waitForTimeout(300);
console.log(JSON.stringify(await p.evaluate(()=>window.__info||null))); await p.screenshot({path:out,type:'jpeg',quality:90}); await b.close();
