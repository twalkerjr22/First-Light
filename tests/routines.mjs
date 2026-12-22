// the other platoons through a day: where they are, what they are doing, and the guard's relief
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | '))); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const out = await q.evaluate(()=>{ const g=__g, D=g.DAY, p=g.player, log=[]; D.t=328; document.getElementById('roam').onclick(); g.start && g.start(); Object.assign(p,{x:-70,z:60}); g.render();
  const U=g.units, G=g.GUARD; const snap=()=>{ const row=[String(D.t|0).padStart(4)]; for(const u of U){ const e=u.plan[u.idx], by={}; let cx=0,cz=0; for(const m of u.m){ by[m.mode]=(by[m.mode]||0)+1; cx+=m.x; cz+=m.z; } row.push(e[2]+'/'+u.phase+' @'+(cx/u.m.length).toFixed(0)+','+(cz/u.m.length).toFixed(0)+' '+JSON.stringify(by).replace(/"/g,'')); } row.push('guard k'+G.k+' st'+G.stage+' on:'+G.m.filter(m=>Math.abs(m.z+36.2)<0.3).map(m=>m.pair).join('')); log.push(row.join(' | ')); };
  let next=330, n=0; const t0=performance.now(); while (D.t < 1300 && n < 60000) { g.update(1/15); n++; if (D.t >= next) { snap(); next += 15; } }
  return { log, ms: ((performance.now()-t0)/n).toFixed(2), n, men: g.men.length, nan: g.men.filter(m=>!isFinite(m.x)||!isFinite(m.z)).length }; });
for (const l of out.log) console.log(l); delete out.log; console.log(JSON.stringify(out)); await b.close();
