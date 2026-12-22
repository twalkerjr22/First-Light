// the other platoons through a day: where they are, what they are doing, and the guard's relief
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | '))); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const out = await q.evaluate(()=>{ const g=__g, D=g.DAY, p=g.player, hits={}; D.t=328; document.getElementById('roam').onclick(); g.start && g.start(); Object.assign(p,{x:-70,z:60}); g.render();
  // every solid thing bigger than a post, shrunk a little: a man found inside one is walking through it
  const B=g.boxes.filter(b=>b[1]-b[0]>0.9||b[3]-b[2]>0.9).map(b=>[b[0]+0.15,b[1]-0.15,b[2]+0.15,b[3]-0.15]).filter(b=>b[1]>b[0]&&b[3]>b[2]);
  let n=0; while (D.t < 1300 && n < 60000) { g.update(1/15); n++; if (n%2) continue; g.men.forEach((m,i)=>{ if (m.asleep||m.hidden||m.mode==='sit'||!isFinite(m.x)) return; for (const b of B) if (m.x>b[0]&&m.x<b[1]&&m.z>b[2]&&m.z<b[3]) { const k=[b[0],b[1],b[2],b[3]].map(v=>v.toFixed(0)).join(','); const h=hits[k]||(hits[k]={n:0,men:{},t0:D.t|0,at:[+m.x.toFixed(1),+m.z.toFixed(1)]}); h.n++; h.men[m.name||(m.mate?'mate':m.nco?'nco':'man'+i)]=(h.men[m.name||(m.mate?'mate':m.nco?'nco':'man'+i)]||0)+1; h.t1=D.t|0; } }); }
  return { hits, boxes:B.length, men:g.men.length }; });
console.log(JSON.stringify(out.hits).replace(/\},"/g,'},\n"')); console.log(out.boxes, out.men); await b.close();
