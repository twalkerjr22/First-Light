// A stranger's walk through the first day and the first evening, photographed step by step.
//   tests/run.sh walk <prefix> [desktop|phone] [only,these,steps]
// Every step is run in order (so the game is always in the same state); `only` just limits which steps are photographed.
// Pictures land in tests/.out/<prefix>_<step>.jpg (phone: <prefix>_ph_<step>.jpg). What is on screen at each step is printed as text.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const prefix = process.argv[2] || 'w', phone = process.argv[3] === 'phone', quick = process.argv[3] === 'quick', only = (process.argv[4] || '').split(',').filter(Boolean);
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext(phone ? { viewport:{width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 } : { viewport:{width:1280,height:720} })).newPage();
let errors = 0; q.on('pageerror',e=>{ errors++; console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')); }); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
// The test machine cannot reach the web fonts, so the game's own typefaces are served from tests/.root/fonts when they have been put there
// (the latin .woff2 files of Stardos Stencil 700, Courier Prime 400/700, Oswald 400/600 and IBM Plex Mono 400, from the @fontsource packages). Without them the pictures use stand-ins.
const fonts = await q.evaluate(async ()=>{ const F=[['Stardos Stencil',700,'stardos-stencil-latin-700-normal'],['Courier Prime',400,'courier-prime-latin-400-normal'],['Courier Prime',700,'courier-prime-latin-700-normal'],['Oswald',400,'oswald-latin-400-normal'],['Oswald',600,'oswald-latin-600-normal'],['IBM Plex Mono',400,'ibm-plex-mono-latin-400-normal']]; let n=0;
  for (const [fam,w,file] of F) { try { const f=new FontFace(fam,`url(fonts/${file}.woff2)`,{weight:String(w)}); await f.load(); document.fonts.add(f); n++; } catch(e) {} } return n; });
console.log('fonts loaded:', fonts, 'of 6');
await q.evaluate(()=>{ const g=__g, p=g.player; window.$=id=>document.getElementById(id); { const st=window.setTimeout; window.setTimeout=(f,t,...a)=>t>=5000?0:st(f,t,...a); }   /* a hint that hides itself after some seconds of real time would be gone before a slow test machine has taken its picture */
  window.W=n=>{ for(let i=0;i<n;i++) g.update(1/30); };
  window.key=c=>{ dispatchEvent(new KeyboardEvent('keydown',{code:c})); dispatchEvent(new KeyboardEvent('keyup',{code:c})); }; window.use=()=>key('KeyE');
  window.face=(x,z)=>{ p.yaw=Math.atan2(p.x-x,p.z-z); };
  window.put=(x,z,fx,fz)=>{ Object.assign(p,{x,z,vx:0,vz:0,pitch:-0.05}); p.y=Math.max(g.heightAt(x,z),g.floorAt(x,z)); if(fx!==undefined) face(fx,fz); };
  window.goto=(tx,tz,opt={})=>{ let n=0; g.keys.KeyW=true; while(Math.hypot(tx-p.x,tz-p.z)>(opt.r||0.8) && n++<(opt.max||3000)){ p.yaw=Math.atan2(-(tx-p.x),-(tz-p.z)); g.update(1/30); if(opt.until&&opt.until()) break; } g.keys.KeyW=false; return n; };
  window.until=(fn,max=3000)=>{ let n=0; while(!fn() && n++<max) g.update(1/30); return n; };
  window.front=(m,d=1.7)=>{ put(m.x+Math.sin(m.yaw)*d, m.z+Math.cos(m.yaw)*d, m.x, m.z); };
  const vis=e=>e && +getComputedStyle(e).opacity>0.05 && !e.classList.contains('hidden');
  window.S=()=>({ mode:g.getMode(), t:g.DAY.t|0, obj:$('objective').innerText.replace(/\n/g,' | '), sub:vis($('sub'))?$('sub').textContent:'', prompt:$('prompt').style.opacity>0?$('prompt').textContent:'', spirit:$('spiritV').textContent, you:$('youCard').classList.contains('on')?[$('ycMain').textContent,$('ycWhy').textContent,$('ycMore').textContent].filter(Boolean).join(' / '):'', men:$('menCard').classList.contains('on')?$('mcMain').textContent+' / '+$('mcWhy').textContent:'', tip:$('hint').classList.contains('on')?$('hint').textContent:'', mark:$('mark').classList.contains('hidden')?'':$('markV').textContent }); });
const STEPS = [
  ['title', `Object.assign(p,{x:-7,z:-14,yaw:-0.32,pitch:0.07}); p.y=g.heightAt(-7,-14)+0.6; W(3)`],   // the real title looks at the gate from here (the test page does not move the camera by itself)
  ['opening', `window.__opening=true; { const st=document.createElement('style'); st.id='hold'; st.textContent='#intro{animation:none!important}#intro *{animation:none!important;opacity:1!important}'; document.head.append(st); } $('go').onclick(); W(20)`],   // the card is held still for its picture: a slow test machine would otherwise photograph it after it had lifted
  ['start', `$('hold').remove(); $('intro').classList.add('hidden'); W(200)`],
  ['start_10s', `W(120)`],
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
  ['trade_keys', `key('ArrowDown'); key('ArrowDown'); W(2)`],
  ['trade_bought', `key('Enter'); W(5); window.__carry=g.getSave().carry.join(',')+' cash '+g.getSave().cash`],
  ['give', `$('chClose').onclick(); W(100); { const n=g.mates.find(m=>m.name==='Pvt. Avery'); front(n); W(4); front(n); W(2); use(); W(5); }`],
  ['give_done', `key('Enter'); W(3); window.__carry2=g.getSave().carry.join(',')`],   // the mark is already on Give (the keys were used in the trade just now)
  ['give_closed', `key('Escape'); W(30)`],
  ['cards_prompt', `{ let sp=null; until(()=>(sp=g.CARD_SPOTS.find(s=>g.cardsOn(s))),4000); window.__sp=sp; if (sp) { const sx=sp.x+0.42, sz=sp.z+0.8; put(sx,sz+1.5,sx,sz); p.pitch=-0.35; W(5); } }`],
  ['cards', `use(); W(5)`],
  ['cards_dealt', `key('ArrowRight'); key('Space'); W(5); window.__bet=g.cg.bet`],
  ['cards_stood', `if (g.cg.phase==='play') g.cardsStand(); W(5)`],
  ['footlocker', `g.cardsLeave(); W(10); put(g.home.chest.x,g.home.chest.z-0.75); p.yaw=Math.PI; p.pitch=-0.5; W(6)`],
  ['footlocker_open', `use(); W(5)`],
  ['taps', `$('chClose').onclick(); put(0,30); p.yaw=Math.PI; g.DAY.t=1319.6; W(60)`],
  ['bunk', `{ const w=g.home.wake; put(w.x,w.z); p.yaw=w.yaw; p.pitch=-0.3; W(6); }`],
  ['sleep', `use(); W(70)`],
  ['day2', `W(110)`],
  ['day2_5s', `W(150)`],
  ['pause', `$('back').onclick(); W(2)`],
  // a controller: the footlocker worked with the d-pad and A, closed with B; the pause screen walked with the d-pad
  ['pad_footlocker', `window.PAD={axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),connected:true}; Object.defineProperty(navigator,'getGamepads',{value:()=>[PAD],configurable:true}); window.pad=i=>{ PAD.buttons[i].pressed=true; g.update(1/30); PAD.buttons[i].pressed=false; g.update(1/30); };
     $('go').onclick(); W(5); put(g.home.chest.x,g.home.chest.z-0.75); p.yaw=Math.PI; p.pitch=-0.5; W(6); pad(2); W(3); window.__pad={mode0:g.getMode(), carry0:g.getSave().carry.length}; pad(13); pad(13); pad(0); W(2); __pad.carry1=g.getSave().carry.length; __pad.at=document.querySelector('.navat')?.textContent`],
  ['pad_closed', `pad(1); W(3); __pad.mode1=g.getMode(); pad(9); W(2); __pad.mode2=g.getMode(); pad(13); __pad.menuAt=document.querySelector('#menu .navat')?.textContent; window.__padOut=JSON.stringify(__pad)`],
];
// tests/run.sh walk <prefix> quick: a short pass over a few screens, starting from a free roam of the camp, for when the whole walk is too slow
const QUICK = [
  ['sheet_you', `$('roam').onclick(); W(10); g.openSheet('you'); W(2)`],
  ['footlocker_open', `g.closeSheet(); W(2); put(g.home.chest.x,g.home.chest.z-0.75); p.yaw=Math.PI; p.pitch=-0.5; W(6); use(); W(5)`],
  ['cards_dealt', `$('chClose').onclick(); g.DAY.t=1085; g.daySnap(); { let sp=null; until(()=>(sp=g.CARD_SPOTS.find(s=>g.cardsOn(s))),1500); if (sp) { const sx=sp.x+0.42, sz=sp.z+0.8; put(sx,sz+1.5,sx,sz); p.pitch=-0.35; W(5); use(); W(5); key('ArrowRight'); key('Space'); W(5); } }`],
  ['sleep', `g.cardsLeave(); W(5); g.DAY.t=1321; g.daySnap(); { const w=g.home.wake; put(w.x,w.z); p.yaw=w.yaw; p.pitch=-0.3; W(6); } use(); W(70)`],
  ['day2', `W(110)`],
  ['pause', `$('back').onclick(); W(2)`],
];
const PHONE = ['title','opening','start','run_go','run_end','report','roam_start','sheet_you','sheet_skill_open','mess_done','trade','trade_bought','cards_dealt','footlocker_open','day2','pause'];
for (const [name, js, wait] of quick ? QUICK : STEPS) {
  let r; try { r = await q.evaluate((js)=>{ const g=__g, p=g.player; eval(js); g.render(); g.render(); const r=S(); for (const k of ['__carry','__carry2','__bet','__padOut']) if (window[k]!==undefined) { r[k.slice(2)]=window[k]; delete window[k]; } return r; }, js); } catch (e) { r = { error: String(e).slice(0, 300) }; }
  console.log(name, JSON.stringify(r));
  if (only.length ? only.includes(name) : (!phone || PHONE.includes(name))) { await q.waitForTimeout(wait || 750); try { await q.evaluate(()=>{ __g.render(); }); await q.screenshot({path:`${prefix}_${phone?'ph_':''}${name}.jpg`,type:'jpeg',quality:84,timeout:180000}); } catch (e) { console.log('SHOT FAILED', name, String(e).slice(0,200)); } }
}
console.log(errors ? 'PAGE ERRORS: ' + errors : 'no page errors');
await b.close();
