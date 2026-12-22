// eating at the mess: tray, seat, eating, getting up; and a meal missed
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | '))); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const out = await q.evaluate(()=>{ const g=__g, D=g.DAY, p=g.player, r={}, M=g.MESS, $=id=>document.getElementById(id); D.t=448; $('roam').onclick(); g.start && g.start();
  const use=()=>{ window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'})); window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'})); }, run=n=>{ for(let i=0;i<n;i++) g.update(1/30); }, face=(x,z)=>{ p.yaw=Math.atan2(p.x-x,p.z-z); };
  Object.assign(p,{x:M.cx-1.6,z:M.z}); run(120); r.block=D.block; r.obj0=$('objV').textContent; face(M.cx-0.2,M.z); run(3); r.prompt1=$('prompt').textContent; use(); run(3); r.tray=g.meal.tray; r.obj1=$('objV').textContent; r.beacon1=[+g.beacon.position.x.toFixed(1),+g.beacon.position.z.toFixed(1),g.beacon.visible];
  const s={x:M.tables[1]-0.72,z:M.seat0+0.95}; Object.assign(p,{x:s.x-0.8,z:s.z}); face(s.x,s.z); run(3); r.prompt2=$('prompt').textContent; use(); run(3); r.seated=!!p.seat; r.eye0=+p.eye.toFixed(2); r.obj2=$('objV').textContent;
  g.keys && (g.keys.KeyW=true); run(60); g.keys && (g.keys.KeyW=false); r.pinned=[+(p.x-s.x).toFixed(2),+(p.z-s.z).toFixed(2)]; r.eye=+p.eye.toFixed(2); const st0=p.stamina; p.stamina=20;
  const said=[]; let last=''; for(let i=0;i<30*19;i++){ g.update(1/30); const t=$('sub').textContent; if(t!==last){ last=t; if(t) said.push(t.slice(0,60)); } } r.said=said; r.done=g.meal.done; r.meals=g.getSave().meals; r.stamina=p.stamina|0; r.toast=$('toast').textContent; r.obj3=$('objV').textContent; r.prompt3=$('prompt').textContent;
  use(); run(3); r.up=!p.seat; r.at=[+p.x.toFixed(1),+p.z.toFixed(1)]; r.obj4=$('objV').textContent; r.mates=g.mates.filter(m=>m.mode==='sit').length;
  // next meal: stay away, and be told about it
  Object.assign(p,{x:-40,z:8}); const said2=[]; last=''; let guard=0; while(D.t<790 && guard++<60000){ g.update(1/15); const t=$('sub').textContent; if(t!==last){ last=t; if(/chow|eat|notice/.test(t)) said2.push(String(D.t|0)+' '+t.slice(0,70)); } } r.missed=g.getSave().missedMeals; r.said2=said2; r.t=D.t|0; return r; });
console.log(JSON.stringify(out,null,1)); await b.close();
