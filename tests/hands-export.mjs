// The hands as the first drawing had them, at rest and in each grip, for painted/make/hands.py to fit the painted man's fingers to.   node tests/hands-export.mjs OUT.json   (with the test page being served)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:640,height:360} })).newPage(); q.on('pageerror',e=>console.log('ERR',e.message));
await q.goto('http://localhost:8767/test.html?test&look&oldhands'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const o = await q.evaluate(()=>{ const s=__g.trooper.shapes.gptwork.geometry, H=s.attributes.aHand.array, ids=[]; for(let i=0;i<H.length;i++) if(H[i]>0.5) ids.push(i); const mp=new Map(ids.map((v,i)=>[v,i])), pick=a=>ids.flatMap(i=>[a[i*3],a[i*3+1],a[i*3+2]]), I=Array.from(s.index.array), T=[]; for(let i=0;i<I.length;i+=3) if(mp.has(I[i])&&mp.has(I[i+1])&&mp.has(I[i+2])) T.push(mp.get(I[i]),mp.get(I[i+1]),mp.get(I[i+2]));
 return JSON.stringify({p:pick(s.attributes.position.array),i:T,m:Object.fromEntries([['gripL',19],['gripR',20],['flatR',21],['trigR',22]].map(([k,n])=>[k,pick(s.morphAttributes.position[n].array)])),grip:JSON.parse(JSON.stringify(__g.trooper.handGrip))}); });
fs.writeFileSync(process.argv[2],o); console.log(o.length); await b.close();
