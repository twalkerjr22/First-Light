import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | '))); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const out = await q.evaluate(()=>{ const g=__g, D=g.DAY, p=g.player, r={log:[]}; D.t=328; document.getElementById('roam').onclick(); g.start && g.start();
  const snap=(tag)=>{ const by={}; for(const m of g.mates){ const k=m.asleep?'asleep':(m.mode+(m.locked?'':'*')); by[k]=(by[k]||0)+1; } r.log.push([tag, String(D.t|0), D.block, JSON.stringify(by), document.getElementById('objK').textContent, g.men.filter(m=>m.amb&&m.away).length+'away', (g.sleepers.all.visible?'S':'-')+g.sleepers.mates.filter(m=>m.visible).length]); };
  Object.assign(p,{x:-40,z:8,yaw:0}); r.mode=g.getMode(); snap('start');
  const said=[]; let last=''; const t0=performance.now(); let n=0;
  const run=(until, tag, hook)=>{ let guard=0; while(((D.t-until+1440)%1440)>720 && guard++<40000){ g.update(1/15); n++; if (hook) hook(); const s=document.getElementById('sub').textContent; if(s!==last){ last=s; if(s) said.push(String(D.t|0)+' '+s.slice(0,70)); } } snap(tag); };
  run(333,'rev+3'); 
  // take post at roll call
  Object.assign(p,{x:7.3,z:-10.2}); run(345,'post'); r.roll=g.getSave().roll; r.toast=document.getElementById('toast').textContent;
  Object.assign(p,{x:-40,z:8});
  run(359,'rev end'); run(375,'pt'); run(449,'pt end'); run(456,'mess+6'); run(470,'mess+20'); run(509,'mess end'); run(520,'range+10'); run(700,'range'); run(735,'dinner'); run(790,'drill+10'); run(1000,'drill'); run(1040,'supper'); run(1080,'free+15'); run(1300,'free'); run(1326,'taps+6'); run(1345,'taps+25'); run(60,'night'); run(329,'pre-rev'); run(334,'rev2+4'); run(350,'rev2+20');
  r.ms=((performance.now()-t0)/n).toFixed(2); r.n=n; r.save={day:g.getSave().day, roll:g.getSave().roll, absent:g.getSave().absent, clock:g.getSave().clock|0}; r.said=said; return r; });
for (const l of out.log) console.log(l.join(' | ')); delete out.log; console.log(out.said.join('\n')); delete out.said; console.log(JSON.stringify(out));
// bunk: nap by day, sleep at night
const bunk = await q.evaluate(()=>{ const g=__g, D=g.DAY, p=g.player, r={}; const w=g.home.wake; const use=()=>{ window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'})); window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'})); };
  D.t=600; g.daySnap(); Object.assign(p,{x:w.x,z:w.z,yaw:w.yaw}); for(let i=0;i<5;i++) g.update(1/60); r.napPrompt=document.getElementById('prompt').textContent; const d0=g.getSave().day; use(); for(let i=0;i<60*2;i++) g.update(1/60); r.napText=document.getElementById('sleepText').textContent; for(let i=0;i<60*4;i++) g.update(1/60); r.afterNap={t:D.t|0, block:D.block, day:g.getSave().day-d0, mode:g.getMode(), obj:document.getElementById('objK').textContent, seated:g.mates.filter(m=>m.mode==='sit').length};
  D.t=1330; g.daySnap(); for(let i=0;i<5;i++) g.update(1/60); r.sleepPrompt=document.getElementById('prompt').textContent; use(); for(let i=0;i<60*2;i++) g.update(1/60); r.sleepText=document.getElementById('sleepText').textContent; for(let i=0;i<60*4;i++) g.update(1/60); r.afterSleep={t:D.t|0, block:D.block, day:g.getSave().day-d0, mode:g.getMode(), obj:document.getElementById('objK').textContent, sub:document.getElementById('sub').textContent.slice(0,60), regen:p.regenMul, asleep:g.mates.filter(m=>m.asleep).length};
  g.begin('run'); for(let i=0;i<10;i++) g.update(1/60); r.mission={t:D.t|0, stage:g.game.stage, obj:document.getElementById('objK').textContent, mates:g.mates.slice(0,3).map(m=>[+m.x.toFixed(1),+m.z.toFixed(1),m.mode]), away:g.men.filter(m=>m.away).length, hale:[+g.cadre.hale.x.toFixed(1),+g.cadre.hale.z.toFixed(1)]};
  return r; });
console.log(JSON.stringify(bunk)); await b.close();
