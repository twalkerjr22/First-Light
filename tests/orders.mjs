// Orders, in pictures: the slip that comes up on the first morning, the corner note after it is acknowledged, the slip for a call in a camp day, and the Orders list on
// the player screen. On a desktop screen and on a phone held sideways. Also checks that the game's clock holds while a slip is up and that chatter now stays longer.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
for (const [tag, ctx] of [['desk', { viewport:{width:1280,height:720} }], ['phone', { viewport:{width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 }]]) {
  const q = await (await b.newContext(ctx)).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));
  await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
  const run = (js) => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
  const pic = async n => { await q.waitForTimeout(500); await q.screenshot({path:`orders_${tag}_${n}.jpg`,type:'jpeg',quality:88,timeout:180000}); };
  const mode = () => run("document.getElementById('order').classList.contains('hidden') ? 'no slip' : 'slip: ' + document.getElementById('orTitle').textContent");
  await run("window.__orders = true; document.getElementById('go').onclick(); for (let i = 0; i < 20; i++) g.update(1/30); g.render(); g.render(); 0");
  console.log(tag, 'first morning', await mode()); await pic('1_first_morning');
  console.log(tag, 'clock and men held', await run("const t0 = g.DAY.t, at = g.men.map(m => m.x + m.z + m.yaw).join(); for (let i = 0; i < 90; i++) g.update(1/30); [g.DAY.t === t0, g.men.map(m => m.x + m.z + m.yaw).join() === at]"));
  await run("g.orderAck(); for (let i = 0; i < 3; i++) g.update(1/30); g.render(); g.render(); 0"); console.log(tag, 'after Understood', await mode()); await q.waitForTimeout(250); await pic('2_corner_note');
  await run("g.sayLine('Pvt. Novak', 'Powdered eggs again, sir. You get used to them, they tell me.', 4.5); g.render(); 0"); console.log(tag, 'chatter stays', await run("[g.sayFor('Sit down, sir.', 4.5), g.sayFor('Powdered eggs again, sir. You get used to them, they tell me.', 4.5), g.sayFor('x'.repeat(140), 7)].map(v => +v.toFixed(1)).join(' / ')")); await pic('3_chatter');
  // a camp day: one minute before breakfast, then let the call come
  await run("g.toMenu(); document.getElementById('roam').onclick(); for (let i = 0; i < 10; i++) g.update(1/30); g.DAY.t = 449.4; g.daySnap(); 0");
  for (let k = 0; k < 20; k++) { if ((await mode()) !== 'no slip') break; await run("for (let i = 0; i < 20; i++) g.update(1/30); g.render(); 0"); }
  await run("g.render(); g.render(); 0"); console.log(tag, 'camp day', await mode()); await pic('4_mess_call');
  await run("g.orderAck(); g.order('Sgt. Whitlock', 'Close-order drill', 'Platoon, fall in! Forward, march!', 'Sgt. Whitlock has the platoon on the parade ground.', { key: 'call' }); for (let i = 0; i < 3; i++) g.update(1/30); 0"); await q.waitForTimeout(500);
  await run("g.orderAck(); g.update(1/30); g.openSheet(); for (let i = 0; i < 3; i++) g.update(1/30); g.render(); 0"); await pic('5_orders_list');
  await q.close();
}
await b.close();
