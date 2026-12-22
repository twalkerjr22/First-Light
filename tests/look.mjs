// Look test: opens the test page with ?look and takes pictures of each exhibit by day and by night.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const phone = process.argv[2]==='phone';
const q = await (await b.newContext(phone ? { viewport:{width:390,height:844}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 } : { viewport:{width:1280,height:720} })).newPage();
q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
console.log(JSON.stringify(await q.evaluate(()=>({go:document.getElementById('go').textContent, note:document.getElementById('note').textContent, men:__g.men.length}))));
const shot = async (name, js, steps=40) => { const r = await q.evaluate(([js,steps])=>{ const g=__g, p=g.player; eval(js); g.update(1/30); g.render(); for(let i=0;i<steps;i++) g.update(1/30); g.render(); g.render(); return {mode:g.getMode(), obj:document.getElementById('objK').textContent, cap:document.getElementById('objV').textContent.slice(0,50), calls:g.info().calls}; }, [js,steps]); await q.waitForTimeout(400); await q.screenshot({path:`look_${phone?'ph_':''}${name}.jpg`,type:'jpeg',quality:86,timeout:180000}); console.log(name, JSON.stringify(r)); };
const only = process.argv[3] || '';
const near = (x, dx, dz, pitch) => `p.x=${x}+(${dx});p.z=29.4+(${dz});p.yaw=Math.atan2(-(${x}-p.x),-(29.4-p.z));p.pitch=${pitch};`;
await shot('faces', "document.getElementById('go').onclick()");
if (!only || only === 'faces') {
  await shot('faceNew', near(62.0, 0, -0.8, 0.02), 40);
  await shot('faceNewSide', near(62.0, -0.62, -0.62, 0.02), 50);
  await shot('faceNewSide2', near(62.0, 0.62, -0.62, 0.02), 50);
  await shot('faceNewBlink', "g.men.find(m=>m.name==='New').blink=-0.02;", 2);
  await shot('faceOld', near(60.4, 0, -0.8, 0.02), 40);
  await shot('faceNewLow', 'p.crouch=true;'+near(62.0, 0, -0.75, 0.55), 50);
  await shot('faceOldLow', near(60.4, 0, -0.75, 0.55), 50);
  await q.evaluate(()=>{__g.player.crouch=false;});
  await shot('faceBoth', "p.x=61.2;p.z=27.6;p.yaw=Math.PI;p.pitch=0.0;", 40);
}
if (!only || only === 'roam') {   // the free-roam buttons: +1 hour, Fast clock, Mess, Bunk, Faces
  const btn = n => `[...document.querySelectorAll('#lookbar button')][${n}].click()`, state = () => q.evaluate(() => ({ t: Math.round(__g.DAY.t), block: __g.DAY.block, rate: __g.DAY.rate, clock: document.getElementById('clockT').textContent, bar: [...document.querySelectorAll('#lookbar button')].map(b => b.textContent).join('|'), barTop: document.getElementById('lookbar').style.top, toast: document.getElementById('toast').textContent, prompt: document.getElementById('prompt').textContent + '/' + document.getElementById('bUse').textContent }));
  console.log('start', JSON.stringify(await state()));
  await shot('hour', btn(0), 6); console.log('hour', JSON.stringify(await state()));
  await shot('fast', btn(1), 30); console.log('fast', JSON.stringify(await state()));
  await shot('fastest', btn(1), 30); console.log('fastest', JSON.stringify(await state()));
  await shot('fastOff', btn(1), 2); console.log('fastOff', JSON.stringify(await state()));
  for (const [n, t] of [['c0500', 300], ['c1900', 1140], ['c2300', 1380]]) { await shot(n, `g.DAY.t=${t};g.daySnap();p.x=-10;p.z=8;p.yaw=2.2;p.pitch=0.12`, 4); console.log(n, JSON.stringify(await q.evaluate(() => document.getElementById('clock').className))); }
  await shot('mess', btn(2), 60); console.log('mess', JSON.stringify(await state()));
  await shot('messSeat', "p.yaw=-Math.PI/2", 4); console.log('messSeat', JSON.stringify(await state()));
  await shot('bunk', btn(3), 20); console.log('bunk', JSON.stringify(await state()));
  await shot('dusk', "g.DAY.t=1190;g.daySnap();p.x=-10;p.z=8;p.yaw=2.2;p.pitch=0.12", 6); console.log('dusk', JSON.stringify(await state()));
  await shot('facesBack', btn(4), 10);
}
await b.close();
