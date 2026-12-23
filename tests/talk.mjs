// A conversation, in pictures: your platoon sergeant's line typing out, his line finished with the replies listed, one of his answers, and the box gone at the end.
// On a desktop screen and on a phone held sideways. Also checks that the game's clock and the men hold while the box is up.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
for (const [tag, ctx] of [['desk', { viewport:{width:1280,height:720} }], ['phone', { viewport:{width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 }]]) {
  const q = await (await b.newContext(ctx)).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));
  await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
  const run = (js) => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
  const pic = async n => { await run("g.update(1/30); g.render(); g.render(); 0"); await q.screenshot({path:`talk_${tag}_${n}.jpg`,type:'jpeg',quality:88,timeout:180000}); };
  const box = () => run("document.getElementById('talk').classList.contains('hidden') ? 'no box' : document.getElementById('tkWho').textContent + ': ' + document.getElementById('tkA').textContent + ' | replies ' + document.getElementById('tkOpts').children.length");
  const wait = async ms => { await q.waitForTimeout(ms); await run("g.update(1/30); 0"); };
  await run("window.__orders = true; document.getElementById('roam').onclick(); for (let i = 0; i < 10; i++) g.update(1/30); g.DAY.t = 1150; g.daySnap(); for (let i = 0; i < 30; i++) g.update(1/30); while (g.ORD.cur || g.ORD.q.length) { g.ORD.q.length = 0; g.orderAck(); g.update(1/30); } 0");
  await run("const m = g.mates.find(x => x.name === 'Sgt. Whitlock'); p.x = 6; p.z = 20; p.yaw = 0; p.pitch = -0.02; m.x = p.x - Math.sin(p.yaw) * 1.9; m.z = p.z - Math.cos(p.yaw) * 1.9; m.asleep = false; g.update(1/30); m.x = p.x - Math.sin(p.yaw) * 1.9; m.z = p.z - Math.cos(p.yaw) * 1.9; m.speed = 0; m.mode = 'stand'; g.whitlockTalk(m, 'Evenin\u2019, sir. You wanted to see me?'); g.update(1/30); 0");
  await wait(450); console.log(tag, 'typing', await box()); await pic('1_typing');
  console.log(tag, 'clock and men held', await run("const t0 = g.DAY.t, at = g.men.map(m => m.x + m.z).join(); for (let i = 0; i < 60; i++) g.update(1/30); [g.DAY.t === t0, g.men.map(m => m.x + m.z).join() === at]"));
  await wait(1500); console.log(tag, 'typed out', await box()); await pic('2_replies');
  await run("g.convoPick(0); g.update(1/30); 0"); await wait(300); await run("g.convoPress(); 0"); await wait(300); console.log(tag, 'he answers', await box()); await pic('3_answer');
  for (let k = 0; k < 8; k++) { await wait(260); if ((await box()).includes('Anything else')) break; await run("g.convoPress(); 0"); }
  await wait(1600); console.log(tag, 'back to the questions', await box());
  await run("g.convoMove(1); g.convoMove(1); 0"); await wait(260); await run("g.convoPress(); g.update(1/30); 0"); console.log(tag, 'after the last reply', await box());
  console.log(tag, 'he salutes', await run("const m = g.mates.find(x => x.name === 'Sgt. Whitlock'); const a = !!m.sal; for (let i = 0; i < 27; i++) g.update(1/30); g.render(); [a, !!m.sal, m.mode, m.speed.toFixed(2), Math.hypot(m.x - p.x, m.z - p.z).toFixed(2)]")); await pic('4_salute');
  await q.close();
}
await b.close();
