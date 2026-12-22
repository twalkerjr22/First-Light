import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,400)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const out = {}; const shot = async n => { await q.evaluate(()=>{ __g.render(); __g.render(); }); await q.waitForTimeout(400); await q.screenshot({path:`f_${n}.jpg`,type:'jpeg',quality:82,timeout:180000}); };
const txt = `(id)=>document.getElementById(id).textContent`;
const inject = () => q.evaluate(()=>{ window.T = { obj:()=>document.getElementById('objective').innerText.replace(/\n/g,' | '), sub:()=>document.getElementById('sub').textContent, toast:()=>document.getElementById('toast').textContent,
  goto(tx,tz,opt={}){ const g=__g,p=g.player; let n=0; g.keys.KeyW=true; if(opt.sprint) g.keys.ShiftLeft=true; while(Math.hypot(tx-p.x,tz-p.z)>(opt.r||0.8) && n++<(opt.max||3000)){ p.yaw=Math.atan2(-(tx-p.x),-(tz-p.z)); g.update(1/30); if(opt.until&&opt.until()) break; } g.keys.KeyW=false; g.keys.ShiftLeft=false; return n; },
  wait(sec,until){ const g=__g; let n=0; while(n++<sec*30){ g.update(1/30); if(until&&until()) break; } return n/30; } }; });
await inject();
console.log('== menu'); out.menu = await q.evaluate(()=>({go:document.getElementById('go').textContent, note:document.getElementById('note').textContent, mus:document.getElementById('mus').textContent}));
// ---- the mountain
console.log('== run'); out.run = await q.evaluate(()=>{ const g=__g, p=g.player, log=[]; document.getElementById('go').onclick(); T.wait(1); const r={stage:g.game.stage, obj:T.obj(), sub:T.sub().slice(0,50), mates:g.mates.slice(0,4).map(m=>[+m.x.toFixed(1),+m.z.toFixed(1),m.mode])};
  r.hale=T.sub().slice(0,40); T.goto(0,-30,{until:()=>g.game.brief===1}); r.brief=[g.game.brief, T.sub().slice(0,60)];
  g.keys.KeyW=true; let guard=0; while(g.game.stage==='run' && guard++<30*400){ const c=g.runCPs[g.game.cp], tr=g.TR; let bi=0,bd=1e9; for(let i=0;i<tr.length;i++){ const d=(tr[i].x-p.x)**2+(tr[i].z-p.z)**2; if(d<bd){bd=d;bi=i;} }
    let tx=c.x, tz=c.z; if (p.z < -36) { const dir = g.game.cp<=4 ? 1 : -1, j=Math.max(0,Math.min(tr.length-1,bi+dir*8)); if (Math.hypot(c.x-p.x,c.z-p.z) > 12) { tx=tr[j].x; tz=tr[j].z; } }
    p.yaw=Math.atan2(-(tx-p.x),-(tz-p.z)); const cp=g.game.cp; g.update(1/30); if(g.game.cp!==cp||g.game.stage!=='run') log.push({cp:g.game.cp, t:+g.game.t.toFixed(1), maxSt:p.maxSt, mates:g.mates.slice(0,3).map(m=>+Math.hypot(m.x-p.x,m.z-p.z).toFixed(1)), anim:g.mates[0].cur}); }
  g.keys.KeyW=false; r.log=log; r.after={stage:g.game.stage, obj:T.obj(), sub:T.sub().slice(0,90), results:g.game.results, save:g.getSave().stage}; return r; });
// ---- the obstacle course
console.log('== course'); out.course = await q.evaluate(()=>{ const g=__g, p=g.player, r={};
  T.goto(0,-33,{r:1.5}); r.n1=T.goto(41,g.CZ+6.4,{r:1.2}); r.atStation={pos:[+p.x.toFixed(1),+p.z.toFixed(1)],capIdle:g.capt.idle(), cap:[+g.cadre.rourke.x.toFixed(1),+g.cadre.rourke.z.toFixed(1)], mates:g.mates.slice(0,3).map(m=>[+m.x.toFixed(1),+m.z.toFixed(1),m.mode])};
  r.waitBrief=T.wait(40,()=>g.game.brief>=1); r.brief=[g.game.brief,T.obj(),T.sub().slice(0,50)];
  r.waitDemo=T.wait(60,()=>g.game.courseOpen); r.demo={step:g.game.demoStep, cap:[+g.cadre.rourke.x.toFixed(1), g.cadre.rourke.mode, +g.cadre.rourke.lift.toFixed(2)], obj:T.obj()};
  window.__capMid = null; return r; });
await shot('demo');
console.log('== course2'); out.course2 = await q.evaluate(()=>{ const g=__g, p=g.player, r={}, CZ=g.CZ;
  T.goto(50.5,CZ,{r:0.6}); p.yaw=-Math.PI/2; g.keys.KeyW=true; let n=0, ev=[], maxY=0, crouched=false; const jumpAt=[59.6,67.6,75.6,108.3,118.6];
  while(g.game.stage==='course' && n++<30*90){ p.yaw=Math.atan2(-(200-p.x),-(CZ-p.z)*(p.x>112&&p.x<137?6:1)); // hold the centre line on the log
    const x0=p.x; g.keys.Space = jumpAt.some(j=>p.x>j&&p.x<j+0.5) ; if(p.x>86.6&&p.x<101.9){ if(!p.crouch){p.crouch=true;} } else if(p.crouch) p.crouch=false;
    const cp=g.game.cp; g.update(1/30); maxY=Math.max(maxY,p.y); if(g.game.cp!==cp) ev.push({cp:g.game.cp,t:+g.game.t.toFixed(1),x:+p.x.toFixed(1),y:+p.y.toFixed(2)}); if(Math.abs(p.x-128)<0.2) r.onLog={y:+p.y.toFixed(2),z:+p.z.toFixed(2),mates:g.mates.filter(m=>m.mode==='crawl').length}; if(Math.abs(p.x-94)<0.1) r.underWire={eye:+p.eye.toFixed(2),crawlers:g.mates.filter(m=>m.mode==='crawl').length, mateX:g.mates.slice(0,4).map(m=>+m.x.toFixed(0))}; }
  g.keys.KeyW=false; g.keys.Space=false; r.ev=ev; r.maxY=+maxY.toFixed(2); r.mud=g.game.mud; r.after={stage:g.game.stage,obj:T.obj(),sub:T.sub().slice(0,80),results:g.game.results,regen:p.regenMul,x:+p.x.toFixed(1)}; return r; });
// ---- the rifle range
console.log('== range'); out.range = await q.evaluate(()=>{ const g=__g, p=g.player, r={};
  T.goto(151.6,g.CZ,{r:0.8}); T.goto(152.4,g.CZ+7.4,{r:1}); r.walk=T.goto(44,g.CZ+7.8,{r:1.5}); r.pos=[+p.x.toFixed(1),+p.z.toFixed(1)]; T.goto(38,16,{r:2}); T.goto(-108,16,{r:2}); T.goto(-119,19.4,{r:1.2}); T.goto(-124.6,16.4,{r:1.2}); T.goto(g.RXO-40.5,3,{r:1.5}); r.gate=[+p.x.toFixed(1),+p.z.toFixed(1)]; T.goto(g.RXO-44.4,-15,{r:1.2,until:()=>g.game.brief===1}); T.wait(0.5); r.brief=[g.game.brief,T.obj(),T.sub().slice(0,60)];
  T.goto(g.RXO-45.6,-14.7,{r:0.4,max:200}); p.yaw=Math.PI/2+0.25; p.pitch=-0.5; T.wait(0.3); r.focus=g.getFocus()&&g.getFocus().label(); g.useFocus(); T.wait(0.3); r.start={cp:g.game.cp,rifle:g.game.rifle,obj:T.obj(),ammo:document.getElementById('ammo').innerText.replace(/\n/g,' '),up:g.targets.filter(t=>t.up).length};
  T.wait(8); r.mates=g.mates.map(m=>m.mode+(m.gun?'+gun':'')).join(','); return r; });
await q.evaluate(()=>{ const g=__g,p=g.player; p.yaw=Math.PI/2-0.5; p.pitch=-0.05; T.wait(0.2); }); await shot('line');
await q.evaluate(()=>{ const g=__g,p=g.player,t=g.targets[2]; const dx=t.x+0.04-p.x,dy=g.heightAt(t.x,t.z)+1.15-(p.y+p.eye),dz=t.z-p.z,L=Math.hypot(dx,dy,dz); p.yaw=Math.atan2(-dx,-dz); p.pitch=Math.asin(dy/L); g.game.wantAds=true; T.wait(1); }); await shot('ads');
console.log('== shoot'); out.shoot = await q.evaluate(()=>{ const g=__g, p=g.player, r={log:[]};
  for(const t of g.targets){ const dx=t.x+0.04-p.x,dy=g.heightAt(t.x,t.z)+1.15-(p.y+p.eye),dz=t.z-p.z,L=Math.hypot(dx,dy,dz); p.yaw=Math.atan2(-dx,-dz); p.pitch=Math.asin(dy/L); g.game.wantAds=true; T.wait(4,()=>g.game.ads>0.98&&g.game.cool<=0&&g.game.reload<=0&&p.recoil<0.001); g.fire(); r.log.push([g.game.hits,g.game.clip,g.game.reserve]); T.wait(0.5); if(g.game.clip===0) T.wait(3.5); }
  r.hits=g.game.hits; r.shots=g.game.shots; T.wait(6,()=>g.getMode()==='done'); r.mode=g.getMode(); r.done=!document.getElementById('done').classList.contains('hidden'); r.table=document.getElementById('resTable').innerText.replace(/\n/g,' | ').replace(/\t/g,': '); r.save=g.getSave(); return r; });
await q.waitForTimeout(300); await q.screenshot({path:'f_done.jpg',type:'jpeg',quality:82});
console.log('== roam'); out.roam = await q.evaluate(()=>{ const g=__g,p=g.player; document.getElementById('dRoam').onclick(); T.wait(0.5); const r={stage:g.game.stage,obj:T.obj(),rifle:g.game.rifle,reserve:g.game.reserve,up:g.targets.filter(t=>t.up).length};
  // canteen and talk
  p.stamina=20; g.drink(); T.wait(1.5); r.drink={water:g.game.water,stam:+p.stamina.toFixed(0),cant:document.getElementById('cant').textContent}; g.game.water=0; g.drink(); r.empty=T.toast();
  Object.assign(p,{x:g.RXO-36,z:-7.7,yaw:0,pitch:-0.3}); T.wait(0.2); r.wp=g.getFocus()&&g.getFocus().label(); g.useFocus(); r.filled=[g.game.water,T.toast()];
  const m=g.mates[0]; Object.assign(p,{x:m.x,z:m.z+2.2,yaw:0,pitch:0}); T.wait(0.3); r.talk=g.getFocus()&&g.getFocus().label(); g.useFocus(); r.said=T.sub().slice(0,70); return r; });
await q.reload(); await q.waitForFunction(()=>window.__g,null,{timeout:150000}); await inject();
console.log('== reload'); out.reload = await q.evaluate(()=>({go:document.getElementById('go').textContent, note:document.getElementById('note').textContent}));
// ---- failing an event sends you up the mountain, then back to try again; and continuing from a save
console.log('== penalty'); out.penalty = await q.evaluate(()=>{ const g=__g,p=g.player,r={}; g.begin('course'); g.start(); T.wait(0.3); g.game.courseOpen=true; g.game.cp=5; g.game.running=true; g.game.t=60; g.advance(); r.a=[g.game.stage,g.game.penalty,T.obj(),T.sub().slice(0,60)]; g.advance(); g.advance(); g.advance(); r.b=[g.game.stage,g.game.retry,g.game.courseOpen,T.obj()]; r.save=g.getSave().stage; return r; });
await q.reload(); await q.waitForFunction(()=>window.__g,null,{timeout:150000}); await inject();
console.log('== cont'); out.cont = await q.evaluate(()=>{ const g=__g, r={go:document.getElementById('go').textContent, again:document.getElementById('again').textContent+'/'+document.getElementById('again').classList.contains('hidden')}; document.getElementById('go').onclick(); for(let i=0;i<10;i++) g.update(1/30); r.stage=g.game.stage; r.retry=g.game.retry; r.pos=[g.player.x,g.player.z]; r.obj=document.getElementById('objective').innerText.replace(/\n/g,' | '); return r; });
out.perf = await q.evaluate(()=>{ const g=__g; g.begin('run'); g.start(); for(let i=0;i<30;i++) g.update(1/60); const t0=performance.now(); for(let i=0;i<300;i++) g.update(1/60); return {msPerUpdate:+((performance.now()-t0)/300).toFixed(2), men:g.men.length}; });
console.log(JSON.stringify(out,null,1)); await b.close();
