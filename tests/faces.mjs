// Faces: a contact sheet of the men's faces, to check that every man in camp is his own man. Writes faces_<n>.jpg crops into tests/.out.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const phone = process.argv[2]==='phone';
const q = await (await b.newContext(phone ? { viewport:{width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 } : { viewport:{width:640,height:640} })).newPage();
q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
if (process.argv[2] === 'look' || process.argv[2] === 'lookphone') {   // the look test's own row of faces: the first five, then the next five
  const ph = process.argv[2] === 'lookphone', lq = await (await b.newContext(ph ? { viewport:{width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 } : { viewport:{width:1280,height:720} })).newPage();
  lq.on('pageerror',e=>console.log('PAGEERR '+e.message)); await lq.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await lq.waitForFunction(()=>window.__g,null,{timeout:150000});
  const snap = async (name, js) => { const r = await lq.evaluate((js)=>{ const g=__g; eval(js); for(let i=0;i<90;i++) g.update(1/30); g.render(); g.render(); return { toast: (document.getElementById('toast')||{}).textContent, bar: [...document.querySelectorAll('#lookbar button')].map(b=>b.textContent) }; }, js); await lq.waitForTimeout(300); await lq.screenshot({path:`lookfaces_${ph?'ph_':''}${name}.jpg`,type:'jpeg',quality:88,timeout:180000}); console.log(name, JSON.stringify(r)); };
  await snap('a', "document.getElementById('go').onclick()"); await snap('b', "[...document.querySelectorAll('#lookbar button')][4].click()"); await snap('c', "[...document.querySelectorAll('#lookbar button')][2].click()"); await b.close(); process.exit(0);
}
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const turn = +(process.argv[4] || 0);
const n = await q.evaluate((turn)=>{ const g=__g; globalThis.__turn = turn; document.getElementById('roam').onclick(); for(let i=0;i<10;i++) g.update(1/30); document.querySelectorAll('#hud,#objective,#mapWrap,.lab,#toast,#names,#prompt').forEach(e=>e.style&&(e.style.visibility='hidden')); return g.men.length; }, turn);
console.log('men', n);
const list = (process.argv[3] || '').split(',').filter(Boolean).map(Number);
const ids = list.length ? list : [...Array(Math.min(n, 60)).keys()];
for (const i of ids) { const name = await q.evaluate((i)=>{ const g=__g, p=g.player, m=g.men[i]; for (const o of g.men) if (o !== m && Math.hypot(o.x-40,o.z-12)<6) { o.ctrl=null; o.x=300+o.i*2; o.z=300; } m.ctrl=null; m.mode='stand'; m.speed=0; m.x=40; m.z=12; m.yaw=m.home=0; m.lift=0; m.sitK=0; const A=globalThis.__turn||0, px=40+0.8*Math.sin(A), pz=12+0.8*Math.cos(A); p.x=px; p.z=pz; p.yaw=A; p.pitch=-0.03; p.vx=p.vz=0; for(let k=0;k<8;k++){ g.update(1/30); p.x=px; p.z=pz; p.yaw=A; p.pitch=-0.03; m.x=40; m.z=12; m.yaw=0; } p.y=g.heightAt(40,12)+(m.o.scale.y-1)*1.6+(m.B.Head?(m.B.Head.scale.y-1)*0.12:0); g.render(); g.render(); return m.name||('man '+i+' ('+m.key+')'); }, i); await q.screenshot({path:`face_${turn?'t_':''}${i}.jpg`,type:'jpeg',quality:88,timeout:180000, clip: phone ? {x:272,y:0,width:300,height:300} : {x:120,y:130,width:400,height:400}}); console.log(i, name); }
await b.close();
