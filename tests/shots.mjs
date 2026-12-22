import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const tall = process.argv[3]==='portrait', phone = process.argv[3]==='phone' || tall; const q = await (await b.newContext(phone ? { viewport: tall ? {width:390,height:844} : {width:844,height:390}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', hasTouch:true, isMobile:true, deviceScaleFactor:2 } : { viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,400)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); 
try { await q.waitForFunction(()=>window.__g,null,{timeout:150000}); } catch(e) { console.log('BOOT FAILED', await q.evaluate(()=>document.getElementById('go').textContent+' | '+document.getElementById('note').textContent)); await b.close(); process.exit(1); }
const views = JSON.parse(process.argv[2]||'[]');
console.log(JSON.stringify(await q.evaluate(()=>({men:__g.men.length, stats:__g.stats.men, go:document.getElementById('go').textContent, note:document.getElementById('note').textContent}))));
for (const v of views) {
  const r = await q.evaluate((v)=>{ const g=__g, p=g.player; if (v.pre) eval(v.pre); if (v.roam) document.getElementById('roam').onclick(); Object.assign(p,{x:v.x,z:v.z,yaw:v.yaw||0,pitch:v.pitch||0}); p.y=Math.max(g.heightAt(p.x,p.z), g.floorAt(p.x,p.z)); if (v.y!==undefined) p.y=v.y; for(let i=0;i<(v.steps||4);i++) g.update(1/30); if (v.post) eval(v.post); g.renderer.info.reset(); g.render(); g.render(); const i=g.renderer.info.render; return {calls:i.calls, tris:i.triangles}; }, v);
  await q.waitForTimeout(500); await q.screenshot({path:`s_${phone?'ph_':''}${v.n}.jpg`,type:'jpeg',quality:82,timeout:180000}); console.log(v.n, JSON.stringify(r));
}
await b.close();
