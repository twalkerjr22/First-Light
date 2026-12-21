// Style trial: opens the look test and takes pictures of the two men who stand side by side, the style on trial and the current one.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const phone = process.argv[2]==='phone';
const q = await (await b.newContext(phone ? { viewport:{width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 } : { viewport:{width:1280,height:720} })).newPage();
q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:8767/test.html?test&look'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const shot = async (name, js, steps=20) => { await q.evaluate(([js,steps])=>{ const g=__g, p=g.player, A=g.men.find(m=>m.name==='Carved'), B=g.men.find(m=>m.name==='Current'); const near=(m,ang,dist,pitch,drop)=>{ p.x=m.x+Math.sin(m.yaw+ang)*dist; p.z=m.z+Math.cos(m.yaw+ang)*dist; p.y=Math.max(g.heightAt(p.x,p.z),g.floorAt(p.x,p.z))-(drop||0); p.yaw=Math.atan2(-(m.x-p.x),-(m.z-p.z)); p.pitch=pitch; }; eval(js); if (!/near\(/.test(js)) { g.update(1/30); for(let i=0;i<steps;i++) g.update(1/30); } g.render(); g.render(); }, [js,steps]); await q.waitForTimeout(300); await q.screenshot({path:`style_${phone?'ph_':''}${name}.jpg`,type:'jpeg',quality:88,timeout:180000}); console.log(name); };
await shot('start', "document.getElementById('go').onclick()", 30);
for (const [n, m] of [['c', 'A'], ['o', 'B']]) { await shot(n + '_full', `near(${m},0,3.1,-0.2)`); await shot(n + '_q', `near(${m},0.7,2.6,-0.2)`); await shot(n + '_face', `near(${m},0.35,0.95,0.02,0.05)`); await shot(n + '_side', `near(${m},1.5,2.6,-0.2)`); }
await shot('both', "p.x=65.2;p.z=26.2;p.yaw=Math.PI;p.pitch=-0.12;", 2);
await b.close();
