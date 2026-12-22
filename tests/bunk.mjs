import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message)); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:90000});
const out = {};
out.doors = await q.evaluate(()=>{ const g=__g, p=g.player; document.getElementById('roam').onclick(); const key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c}));
  const walk=(secs)=>{ key('KeyW',1); for(let i=0;i<secs*60;i++) g.update(1/60); key('KeyW',0); for(let i=0;i<20;i++) g.update(1/60); return [+p.x.toFixed(2), +p.z.toFixed(2)]; };
  const r={count:g.doors.length}, D=g.doors.find(d=>Math.hypot(d.pivot.position.x-5,d.pivot.position.z-34)<1.5);
  Object.assign(p,{x:0.5,z:34,yaw:-Math.PI/2,vx:0,vz:0}); r.closedBlocks = walk(2.5);            // walking east from the company street into the shut door in the gable end
  g.findFocus(); r.prompt = document.getElementById('prompt').textContent; key('KeyE',1); key('KeyE',0); for(let i=0;i<40;i++) g.update(1/60); r.afterUse = {open:D.open, angle:+D.pivot.rotation.y.toFixed(2), prompt:(g.findFocus(), document.getElementById('prompt').textContent)};
  r.walkIn = walk(1.6); r.y = +p.y.toFixed(2);
  // to the footlocker: stand in the aisle in front of it, facing it
  Object.assign(p,{x:g.home.chest.x, z:g.home.chest.z-0.75, yaw:Math.PI, vx:0, vz:0}); for(let i=0;i<5;i++) g.update(1/60); r.chestPrompt = document.getElementById('prompt').textContent;
  key('KeyE',1); key('KeyE',0); for(let i=0;i<30;i++) g.update(1/60); r.chestMode = g.getMode(); r.inside = [...document.querySelectorAll('#chIn div span')].map(e=>e.textContent); r.onYou=[...document.querySelectorAll('#chOut div span')].map(e=>e.textContent);
  document.querySelector('#chIn div button').click(); r.afterTake = {cap:document.getElementById('chCap').textContent, desc:document.getElementById('chDesc').textContent.slice(0,50), save:g.getSave().carry}; g.render(); g.render(); return r; });
await q.waitForTimeout(900); await q.screenshot({path:'m_chest.jpg',type:'jpeg',quality:82,timeout:120000});
out.sleep = await q.evaluate(()=>{ const g=__g, p=g.player, r={}; document.getElementById('chClose').onclick(); const w=g.home.wake; g.DAY.t=1330; g.daySnap(); Object.assign(p,{x:w.x,z:w.z,yaw:w.yaw,stamina:20}); for(let i=0;i<5;i++) g.update(1/60); r.prompt=document.getElementById('prompt').textContent; r.dayBefore=g.getSave().day;
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'})); window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'})); r.mode=g.getMode(); for(let i=0;i<60*2;i++) g.update(1/60); r.mid={black:document.getElementById('black').style.opacity, text:document.getElementById('sleepText').textContent}; for(let i=0;i<60*4;i++) g.update(1/60); r.after={mode:g.getMode(), day:g.getSave().day, stamina:p.stamina, regen:p.regenMul, toast:document.getElementById('toast').textContent, black:document.getElementById('black').style.opacity}; p.pitch=-0.2; g.update(1/60); g.render(); g.render(); return r; });
await q.waitForTimeout(900); await q.screenshot({path:'m_bunk.jpg',type:'jpeg',quality:82,timeout:120000});
await q.evaluate(()=>{ const g=__g, p=g.player; Object.assign(p,{x:0,z:30,yaw:Math.PI,pitch:-0.05}); for(let i=0;i<3;i++) g.update(1/60); g.toggleBig(true); g.render(); g.render(); });
await q.waitForTimeout(900); await q.screenshot({path:'m_bigmap.jpg',type:'jpeg',quality:82,timeout:120000});
await q.evaluate(()=>{ const g=__g; g.toggleBig(false); g.begin('run'); for(let i=0;i<4;i++) g.update(1/60); g.render(); g.render(); });
await q.waitForTimeout(900); await q.screenshot({path:'m_mini.jpg',type:'jpeg',quality:86,timeout:120000});
console.log(JSON.stringify(out,null,1)); await b.close();
