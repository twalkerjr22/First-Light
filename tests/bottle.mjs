// The bottle of whiskey: found in Novak's footlocker, the decision card, covering for him, and (in a second inspection) turning him in. Pictures and what changed.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
for (const [tag, ctx] of [['desk', { viewport:{width:1280,height:720} }], ['phone', { viewport:{width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 }]]) {
  const q = await (await b.newContext(ctx)).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));
  await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
  const run = js => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
  const pic = async n => { await run('g.render(); g.render(); 0'); await q.waitForTimeout(1100); await q.screenshot({ path: `bottle_${tag}_${n}.jpg`, type: 'jpeg', quality: 88, timeout: 180000 }); };
  const press = `[...document.querySelectorAll('#lookbar button')].find(b => b.textContent === 'Inspect').onclick({ stopPropagation() {} })`;
  const step = secs => run(`for (let i = 0; i < ${Math.round(secs * 20)}; i++) g.update(1/20); 0`);
  const open = async () => { await run(`(B => { B.L.want = 1; p.x = B.L.x - 1.25; p.z = 34 - B.L.toward * 0.1; p.yaw = Math.atan2(-(B.L.x - p.x), -(B.L.z - p.z)); p.pitch = -0.62; p.vx = p.vz = 0; })(g.INSP.bottle)`); await step(1); };
  const card = () => run(`window.__orders = true; (B => g.usables.find(u => Math.abs(u.x - B.L.x) < 0.01 && Math.abs(u.z - B.L.z) < 0.01 && u.label().includes('bottle')).act())(g.INSP.bottle); g.update(1/20); g.update(1/20); document.getElementById('orTitle').textContent`);
  await run(`document.getElementById('go').onclick(); for (let i = 0; i < 30; i++) g.update(1/30); 0`); await run(press); await step(1.5);
  console.log(tag, 'bottle', await run(`JSON.stringify(g.INSP.bottle && { owner: g.INSP.bottle.m.name, bay: g.INSP.bottle.L.x, state: g.INSP.bottle.state, faults: g.INSP.faults.map(f => f.kind + ':' + f.m.name) })`));
  await open(); console.log(tag, 'prompt', await run(`g.update(0.05); document.getElementById('prompt').textContent`)); await pic('1_in_the_footlocker');
  console.log(tag, 'card', await card()); await pic('2_the_decision');
  if (tag === 'phone') { await q.close(); continue; }
  await q.waitForTimeout(700); await run(`g.choicePick(1); 0`); await step(0.5); await q.waitForTimeout(1500); await step(0.1); console.log('he says', await run(`document.getElementById('tkWho').textContent + ': ' + document.getElementById('tkA').textContent`)); await pic('3_he_says'); await run(`g.convoPress(); 0`); await q.waitForTimeout(300); await run(`g.convoPress(); 0`); await step(0.2); console.log('covered', await run(`JSON.stringify({ state: g.INSP.bottle.state, box: document.getElementById('talk').classList.contains('hidden') ? 'closed' : 'open', rourke: g.rkBand()[1], prompt: (g.update(0.05), document.getElementById('prompt').textContent) })`)); await pic('3_covered');
  await run(`g.INSP.faults.forEach(f => g.inspFix(f, false)); 0`); await run(press); for (let k = 0; k < 120 && (await run('g.INSP.phase')) !== 'done'; k++) await step(1);
  console.log('first verdict', await run(`JSON.stringify({ insp: g.rpgDay().insp, sub: document.getElementById('sub').textContent })`)); await step(8);
  // a second inspection: this time turn him in
  await run(`window.__orders = false; 0`); await run(press); await step(1.5); await open(); console.log('card again', await card()); await q.waitForTimeout(700); await run(`g.choicePick(0); 0`); await step(0.5);
  await run(`window.__orders = false; g.INSP.faults.forEach(f => g.inspFix(f, false)); 0`); await run(press);
  for (let k = 0; k < 80 && (await run('g.INSP.step')) !== 'bays'; k++) await step(0.5); await run(`p.x = 10.5; p.z = 34.2; p.yaw = Math.PI / 2; p.pitch = -0.04; g.update(0.001); 0`); await pic('4_turned_in');
  console.log('turned in', await run(`JSON.stringify({ sub: document.getElementById('sub').textContent, rourke: g.rkBand()[1] })`));
  for (let k = 0; k < 120 && (await run('g.INSP.phase')) !== 'done'; k++) await step(1); console.log('second verdict', await run(`JSON.stringify({ insp: g.rpgDay().insp, sub: document.getElementById('sub').textContent })`));
  await q.close();
}
await b.close();
