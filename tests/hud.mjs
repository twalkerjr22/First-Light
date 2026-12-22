// The look test on a phone, at the sizes of Troy's own screen, upright and sideways and turned from one to the other.
// Pictures of each, and a list of every pair of buttons on the screen that overlap. Also how upright the standing men are after a long stand.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:395,height:754}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 })).newPage();
q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const frames = n => q.evaluate(n => { const g = __g; for (let i = 0; i < n; i++) g.update(1/30); g.render(); g.render(); }, n);
const clash = () => q.evaluate(() => { const els = [...document.querySelectorAll('#lookbar button, #back, #kitB, #objective, #mini, #clock, .tb, #stickL, #stickR, #say, #hint')].filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 4 && r.height > 4 && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0.05; }), out = [], nm = e => (e.id || e.className || e.tagName) + ':' + (e.textContent || '').trim().slice(0, 14);
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { const a = els[i].getBoundingClientRect(), c = els[j].getBoundingClientRect(); if (els[i].contains(els[j]) || els[j].contains(els[i])) continue; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) out.push(nm(els[i]) + ' x ' + nm(els[j])); }
  const lb = document.getElementById('lookbar')?.getBoundingClientRect(); return { size: innerWidth + 'x' + innerHeight, bar: lb && [lb.left, lb.top, lb.right, lb.bottom].map(Math.round), clash: out }; });
await q.screenshot({path:'hud_title_tall.jpg',type:'jpeg',quality:84});
await q.evaluate(() => document.getElementById('go').onclick()); await frames(30);
const pic = async n => { await q.waitForTimeout(700); await frames(3); await q.waitForTimeout(300); await q.screenshot({path:`hud_${n}.jpg`,type:'jpeg',quality:84}); const c = await clash(); console.log(c.clash.length ? 'FAIL overlap ' + n : n, JSON.stringify(c)); };
await pic('tall');
await q.setViewportSize({width:747,height:325}); await pic('turned_wide');     // the phone turned on its side mid-game, as in Troy's picture
await q.setViewportSize({width:395,height:754}); await pic('turned_tall');
await q.setViewportSize({width:844,height:390}); await pic('wide_big');
await q.setViewportSize({width:747,height:325});
// a long stand: thirty seconds of game time, then how far each standing man's head is above his hips (a straight man: about 0.6 of a metre)
const up = await q.evaluate(() => { const g = __g; for (let i = 0; i < 900; i++) g.update(1/30); g.render(); const V = g.men[0].B.Head.position.constructor, a = new V(), c = new V(), out = [];
  for (const m of g.men) { if (!m.o.visible) continue; m.B.Head.getWorldPosition(a); m.B.Hips.getWorldPosition(c); out.push({ n: m.name || '#' + m.i, up: +(a.y - c.y).toFixed(2), mode: m.mode }); }
  out.sort((x, y) => x.up - y.up); return { men: out.length, lowest: out.slice(0, 6), highest: out.slice(-2) }; });
const bent = up.lowest.filter(m => m.mode !== 'crawl' && m.up < 0.4);   // a man on his feet whose head is not well above his hips has folded over
console.log(bent.length ? 'FAIL bent men' : 'upright ok', JSON.stringify(up));
await pic('after_long_stand');
await b.close();
