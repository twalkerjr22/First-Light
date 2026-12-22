// Studio: stand chosen men one at a time in the same spot and light, and photograph each from set distances and angles.
//   tests/run.sh studio '{"men":[0,4,5],"t":750,"shots":[["face",0.8,0],["three",0.85,0.7],["body",3.4,0.25]],"tag":"a"}'
// Writes st_<tag>_<shot>_<man>.jpg into tests/.out. t is the clock in minutes (330 reveille, 750 noon, 1125 golden hour).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const O = JSON.parse(process.argv[2] || '{}'), tag = O.tag || 'x', shots = O.shots || [['face', 0.8, 0]];
const q = await (await b.newContext({ viewport:{width:640,height:640} })).newPage();
q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))); q.on('console',m=>{ if(m.type()==='error' && !/404|favicon|ERR_/.test(m.text())) console.log('CONSOLE '+m.text().slice(0,300)); });
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test'); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const n = await q.evaluate(()=>{ const g=__g; document.getElementById('roam').onclick(); for(let i=0;i<10;i++) g.update(1/30); document.querySelectorAll('#hud,#objective,#mapWrap,.lab,#toast,#names,#prompt,#lookbar,#clock,#hint,#mini,#badge,#kitB,#back').forEach(e=>e.style&&(e.style.visibility='hidden')); return g.men.length; });
console.log('men', n);
for (const i of (O.men || [0])) for (const [name, dist, ang, lift = 0] of shots) {
  const who = await q.evaluate(({i, dist, ang, lift, t, face, X, Z})=>{ const g=__g, p=g.player, m=g.men[i];
    for (const o of g.men) if (o !== m && Math.hypot(o.x-X,o.z-Z)<9) { o.ctrl=null; o.x=300+o.i*2; o.z=300; }
    const px=X+dist*Math.sin(ang), pz=Z+dist*Math.cos(ang);
    const t0=g.DAY.t, set=()=>{ m.ctrl=null; m.mode='stand'; m.easy=false; m.speed=0; m.x=X; m.z=Z; m.yaw=m.home=face||0; m.lift=0; m.sitK=0; p.x=px; p.z=pz; p.yaw=ang; p.pitch=dist>2?-0.02:-0.03; p.vx=p.vz=0; };
    set(); p.y=g.heightAt(X,Z)+(dist>2?-0.62:(m.o.scale.y-1)*1.6)+lift; g.update(1/30); set(); g.render(); for(let k=0;k<24;k++){ g.update(1/30); set(); }   /* the men look at where the camera was last drawn, so it is drawn once in its place before they settle */ if (t!==undefined) { g.DAY.t=t; g.update(1/120); set(); }
    p.y=g.heightAt(X,Z)+(dist>2?-0.62:(m.o.scale.y-1)*1.6+(m.B.Head?(m.B.Head.scale.y-1)*0.12:0))+lift; g.render(); g.render(); g.DAY.t=t0; return m.name||('man '+i+' ('+m.key+')'); }, {i, dist, ang, lift, t:O.t, face:O.face, X:O.x??40, Z:O.z??12});
  await q.screenshot({path:`st_${tag}_${name}_${i}.jpg`,type:'jpeg',quality:90,timeout:180000, clip: dist>2 ? {x:170,y:20,width:300,height:600} : {x:120,y:130,width:400,height:400}}); console.log(name, i, who);
}
await b.close();
