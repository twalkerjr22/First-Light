// A stranger's walk through the first day and the first evening, photographed step by step.
//   tests/run.sh walk <prefix> [desktop|phone] [only,these,steps]
// Every step is run in order (so the game is always in the same state); `only` just limits which steps are photographed.
// Pictures land in tests/.out/<prefix>_<step>.jpg (phone: <prefix>_ph_<step>.jpg). What is on screen at each step is printed as text.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const prefix = process.argv[2] || 'w', phone = process.argv[3] === 'phone', only = (process.argv[4] || '').split(',').filter(Boolean);
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext(phone ? { viewport:{width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 } : { viewport:{width:1280,height:720} })).newPage();
let errors = 0; q.on('pageerror',e=>{ errors++; console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')); }); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
await q.evaluate(()=>{ const g=__g, p=g.player; window.$=id=>document.getElementById(id);
  window.W=n=>{ for(let i=0;i<n;i++) g.update(1/30); };
  window.key=c=>{ dispatchEvent(new KeyboardEvent('keydown',{code:c})); dispatchEvent(new KeyboardEvent('keyup',{code:c})); }; window.use=()=>key('KeyE');
  window.face=(x,z)=>{ p.yaw=Math.atan2(p.x-x,p.z-z); };
  window.put=(x,z,fx,fz)=>{ Object.assign(p,{x,z,vx:0,vz:0,pitch:-0.05}); p.y=Math.max(g.heightAt(x,z),g.floorAt(x,z)); if(fx!==undefined) face(fx,fz); };
  window.goto=(tx,tz,opt={})=>{ let n=0; g.keys.KeyW=true; while(Math.hypot(tx-p.x,tz-p.z)>(opt.r||0.8) && n++<(opt.max||3000)){ p.yaw=Math.atan2(-(tx-p.x),-(tz-p.z)); g.update(1/30); if(opt.until&&opt.until()) break; } g.keys.KeyW=false; return n; };
  window.until=(fn,max=3000)=>{ let n=0; while(!fn() && n++<max) g.update(1/30); return n; };
  window.front=(m,d=1.7)=>{ put(m.x+Math.sin(m.yaw)*d, m.z+Math.cos(m.yaw)*d, m.x, m.z); };
  const vis=e=>e && +getComputedStyle(e).opacity>0.05 && !e.classList.contains('hidden');
  window.S=()=>({ mode:g.getMode(), t:g.DAY.t|0, obj:$('objective').innerText.replace(/\n/g,' | '), sub:vis($('sub'))?$('sub').textContent:'', toast:$('toast').style.opacity>0?$('toast').textContent:'', prompt:$('prompt').style.opacity>0?$('prompt').textContent:'', note:$('rpgNote').style.opacity>0?$('rpgNote').textContent:'', spirit:$('spiritV').textContent, award:$('award').classList.contains('on')?$('award').innerText.replace(/\n/g,' | '):'', men:$('menCard').classList.contains('on')?$('mcMain').textContent+' / '+$('mcWhy').textContent:'', hint:!$('hint').classList.contains('hidden'), mark:$('mark').classList.contains('hidden')?'':$('markV').textContent }); });
const STEPS = [
  ['title', `W(3)`],
  ['start', `$('go').onclick(); W(20)`],
  ['start_10s', `W(280)`],
  ['gate_brief', `goto(0,-30,{until:()=>g.game.brief===1}); W(20)`],
  ['run_go', `goto(g.runCPs[0].x,g.runCPs[0].z,{r:2,until:()=>g.game.cp>=1}); W(45)`],
  ['run_sprint', `g.keys.KeyW=true; g.keys.ShiftLeft=true; W(150); g.keys.KeyW=false; g.keys.ShiftLeft=false; W(2)`],
  ['run_marker', `put(g.runCPs[1].x,g.runCPs[1].z); W(6)`],
  ['run_end', `g.game.cp=6; g.game.t=205; put(g.runCPs[6].x,g.runCPs[6].z); W(40)`],
  ['run_end_3s', `W(90)`],
  ['course_brief', `put(41,g.CZ+6.4,60,g.CZ); until(()=>g.game.brief>=1,1800); W(40)`],
  ['course_demo', `until(()=>g.game.brief>=2,900); W(90); face(g.cadre.rourke.x,g.cadre.rourke.z)`],
  ['course_open', `until(()=>g.game.courseOpen,1800); W(20); face(g.courseCPs[0].x,g.CZ)`],
  ['course_go', `put(g.courseCPs[0].x-0.5,g.CZ,200,g.CZ); W(12)`],
  ['range_report', `g.game.results.course=38; g.enterStage('range'); W(30); face(-88,-15)`],
  ['range_brief', `put(g.RXO-42.5,g.RZ,g.RXO-60,g.RZ); W(30)`],
  ['range_rifle', `{ const u=g.usables.find(u=>{ try { return /rifle/i.test(u.label()); } catch(e) { return false; } }); put(u.x+1.1,u.z+0.2,u.x,u.z); p.pitch=-0.5; W(6); }`],
  ['range_fire', `use(); W(40); p.pitch=0; face(g.RXO-90,g.RZ); W(5)`],
  ['report', `g.game.results.hits=8; g.game.results.shots=15; g.finishMission(); W(5)`],
  ['roam_start', `$('dRoam').onclick(); W(40)`],
  ['roam_hint', `W(250)`],
  ['sheet_you', `g.openSheet('you'); W(2)`],
  ['sheet_skills', `g.sheetStep(1); W(2)`],
  ['sheet_skill_open', `g.sheetAct(); W(2)`],
  ['sheet_kit', `g.sheetBack(); g.sheetStep(1); W(2)`],
  ['sheet_men', `g.sheetStep(1); g.SH.mate=g.mates.findIndex(m=>m.name==='Pfc. Novak'); g.sheetMove(0); W(2)`],
  ['sheet_record', `g.sheetStep(1); W(2)`],
  ['map', `g.closeSheet(); W(2); g.toggleBig(true); W(2)`],
  ['mess_call', `g.toggleBig(false); put(20,-2,60,10); g.DAY.t=449.6; W(50)`],
  ['mess_line', `put(g.MESS.cx-1.6,g.MESS.z,g.MESS.cx-0.2,g.MESS.z); W(150)`],
  ['mess_sit', `use(); W(3); { const s={x:g.MESS.tables[1]-0.72,z:g.MESS.seat0+0.95}; put(s.x-0.8,s.z,s.x,s.z); W(3); window.__p2=$('prompt').textContent; use(); W(90); }`],
  ['mess_done', `until(()=>g.meal.done,900); W(12)`],
  ['mess_done_3s', `W(100)`],
  ['free_call', `use(); W(5); put(20,-2,0,30); g.DAY.t=1079.6; W(60)`],
  ['novak', `W(900); { const n=g.mates.find(m=>m.name==='Pfc. Novak'); front(n); W(4); front(n); W(2); }`],
  ['trade', `use(); W(5)`],
  ['trade_bought', `document.querySelector('#chIn button').click(); W(5)`],
  ['give', `$('chClose').onclick(); W(100); { const n=g.mates.find(m=>m.name==='Pvt. Avery'); front(n); W(4); front(n); W(2); use(); W(5); }`],
  ['give_done', `{ const bt=[...document.querySelectorAll('#chOut button')].find(x=>x.textContent==='Give'); if (bt) bt.click(); W(3); $('chClose').onclick(); W(30); }`],
  ['cards_prompt', `{ let sp=null; until(()=>(sp=g.CARD_SPOTS.find(s=>g.cardsOn(s))),4000); window.__sp=sp; if (sp) { const sx=sp.x+0.42, sz=sp.z+0.8; put(sx,sz+1.5,sx,sz); p.pitch=-0.35; W(5); } }`],
  ['cards', `use(); W(5)`],
  ['cards_dealt', `g.cardsDeal(); W(5)`],
  ['cards_stood', `if (g.cg.phase==='play') g.cardsStand(); W(5)`],
  ['footlocker', `g.cardsLeave(); W(10); put(g.home.chest.x,g.home.chest.z-0.75); p.yaw=Math.PI; p.pitch=-0.5; W(6)`],
  ['footlocker_open', `use(); W(5)`],
  ['taps', `$('chClose').onclick(); put(0,30); p.yaw=Math.PI; g.DAY.t=1319.6; W(60)`],
  ['bunk', `{ const w=g.home.wake; put(w.x,w.z); p.yaw=w.yaw; p.pitch=-0.3; W(6); }`],
  ['sleep', `use(); W(70)`],
  ['day2', `W(110)`],
  ['day2_5s', `W(150)`],
  ['pause', `$('back').onclick(); W(2)`],
];
const PHONE = ['title','start','run_go','run_end','roam_start','sheet_you','sheet_skill_open','mess_done','trade','cards_dealt','footlocker_open','pause'];
for (const [name, js] of STEPS) {
  let r; try { r = await q.evaluate((js)=>{ const g=__g, p=g.player; eval(js); g.render(); g.render(); return S(); }, js); } catch (e) { r = { error: String(e).slice(0, 300) }; }
  console.log(name, JSON.stringify(r));
  if (only.length ? only.includes(name) : (!phone || PHONE.includes(name))) { await q.waitForTimeout(750); try { await q.evaluate(()=>{ __g.render(); }); await q.screenshot({path:`${prefix}_${phone?'ph_':''}${name}.jpg`,type:'jpeg',quality:84,timeout:180000}); } catch (e) { console.log('SHOT FAILED', name, String(e).slice(0,200)); } }
}
console.log(errors ? 'PAGE ERRORS: ' + errors : 'no page errors');
await b.close();
