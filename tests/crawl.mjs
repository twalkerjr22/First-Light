// A man crawling under the wire: is he on the ground, and does a hand, elbow or knee that is on the ground stay where it was put while he moves?   tests/run.sh crawl <name>
// Pictures: crawl_<name>_side<k>.jpg (six moments of one man from the side, low), crawl_<name>_front.jpg, crawl_<name>_strip.jpg is made by the caller if wanted.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const tag = process.argv[2] || 'a', V = +(process.env.FL_V || 0) || null;
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const q = await (await b.newContext({ viewport:{width:1280,height:720} })).newPage(); q.on('pageerror',e=>console.log('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));
await q.goto('http://localhost:'+(process.env.FL_PORT||8767)+'/test.html?test' + (process.env.FL_Q ? '&' + process.env.FL_Q : '')); await q.waitForFunction(()=>window.__g,null,{timeout:150000});
const run = (js) => q.evaluate(js => { const g = __g, p = g.player; return eval(js); }, js);
const pic = async n => { await q.waitForTimeout(200); await q.screenshot({path:`crawl_${tag}_${n}.jpg`,type:'jpeg',quality:90,timeout:180000}); };
await run("document.getElementById('roam').onclick(); for (let i = 0; i < 10; i++) g.update(1/30); document.querySelectorAll('#tut,#tip').forEach(e => e.style.display = 'none'); 0");
// one man is put under the wire and made to crawl east along the lane at the pace the camp gives a crawling man
console.log(await run(`(() => { const m = g.men.find(m => m.mate && m.name === 'Pvt. Hollis') || g.men.find(m => m.mate); window.__m = m; const o = {}; const pace = g.courseStep ? g.courseStep(o, 95, -16) : 2.7; window.__v = ${V || 'pace'}; window.__x = 90.5;
  m.ctrl = (s, dt) => { window.__x += window.__v * dt; s.x = window.__x; s.z = -15.2; s.yaw = Math.PI / 2; s.mode = 'crawl'; s.speed = window.__v; s.lift = 0; s.aim = false; s.sitK = 0; };
  window.__cam = (dx, dz, pitch, fov) => { Object.assign(p, { x: m.x + dx, z: m.z + dz, crouch: true }); p.y = g.heightAt(p.x, p.z); p.yaw = Math.atan2(-(m.x - p.x), -(m.z - p.z)); p.pitch = pitch; g.render(); g.camera.fov = fov; g.camera.updateProjectionMatrix(); g.render(); };
  window.__meas = () => { const V3 = g.camera.position.constructor, v = new V3(), out = {}, gy = g.heightAt(m.o.position.x, m.o.position.z); m.o.updateMatrixWorld(true);
    const lows = { arms: 9, legs: 9, trunk: 9 }, mesh = m.mesh, pos = mesh.geometry.attributes.position, si = mesh.geometry.attributes.skinIndex, sw = mesh.geometry.attributes.skinWeight, bones = mesh.skeleton.bones;
    for (let i = 0; i < pos.count; i += 2) { let best = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } } const n = bones[best].name, grp = /Arm|Hand|Shoulder/.test(n) ? 'arms' : /Leg|Foot|Toe/.test(n) ? 'legs' : /Hips|Spine/.test(n) ? 'trunk' : null; if (!grp) continue;
      mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); const h = v.y - g.heightAt(v.x, v.z); if (h < lows[grp]) lows[grp] = h; }
    for (const k in lows) out['lowest_' + k] = +lows[k].toFixed(3);
    for (const bn of ['LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'Hips', 'Head']) { v.setFromMatrixPosition(m.B[bn].matrixWorld); out[bn] = [+v.x.toFixed(3), +(v.y - gy).toFixed(3), +v.z.toFixed(3)]; }
    out.P = m.cr ? m.cr.P : 0; out.ank = ['Left', 'Right'].map(S => { const k = new V3().setFromMatrixPosition(m.B[S + 'Leg'].matrixWorld), f = new V3().setFromMatrixPosition(m.B[S + 'Foot'].matrixWorld), t = new V3().setFromMatrixPosition(m.B[S + 'ToeBase'].matrixWorld); return +(f.clone().sub(k).normalize().angleTo(t.sub(f).normalize()) * 57.3).toFixed(0); }); return out; };
  for (let i = 0; i < 6; i++) g.update(1/30); window.__cam(0, 2.3, -0.2, 44); for (let i = 0; i < 20; i++) g.update(1/60);
  return JSON.stringify({ man: m.name, height: +m.o.scale.y.toFixed(3), pace_the_camp_gives: pace, pace_used: window.__v }); })()`));
if (process.env.FL_ONLY === 'signs') { for (const [sx, sz] of [[-1, 1], [-1, -1], [-1, 0], [1, 1], [0, 0]]) { const rows = JSON.parse(await run(`(() => { g.CRAWL.recSx = ${sx}; g.CRAWL.recSz = ${sz}; const rows = []; for (let i = 0; i < 20; i++) g.update(1/120); for (let i = 0; i < 560; i++) { g.update(1/120); if (i % 60 === 0) window.__cam(0, 2.3, -0.2, 44); rows.push(window.__meas()); } return JSON.stringify(rows); })()`));
    let line = [], tot = 0; for (const bn of ['LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftLeg', 'RightLeg']) { const lo = Math.min(...rows.map(r => r[bn][1])); let s = 0, n = 0; for (let i = 1; i < rows.length; i++) if (rows[i][bn][1] < lo + 0.02 && rows[i - 1][bn][1] < lo + 0.02) { s += Math.hypot(rows[i][bn][0] - rows[i - 1][bn][0], rows[i][bn][2] - rows[i - 1][bn][2]) * 120; n++; } line.push(bn + ' ' + (s / n).toFixed(2)); if (/ForeArm/.test(bn)) tot += s / n; }
    console.log('sideways', sx, 'forward', sz, ' elbows together', tot.toFixed(2), ' |', line.join('  ')); } await b.close(); process.exit(0); }
if (process.env.FL_ONLY === 'dive') {   // a man running at the wire dives into the crawl; and at the far end he gets up. Pictures every few frames from the side, and where his hips, head and hands are
  for (const [what, x0, v, n, every] of [['dive', 76, 6.4, 56, 4], ['up', 100.2, 0.85, 110, 8]]) {
    console.log(what, await run(`(() => { const m = window.__m; window.__x = ${x0}; let mode = '${what}' === 'dive' ? 'run' : 'crawl'; m.dv = m.gu = null; m.cr = null; m.cw = mode === 'crawl';
      m.ctrl = (s, dt) => { const o = {}; const pace = g.courseStep(o, s.x, -15.2); s.x += pace * dt; s.z = -15.2; s.yaw = Math.PI / 2; s.mode = o.mode; s.speed = pace; s.lift = 0; s.aim = false; s.sitK = 0; };
      m.x = ${x0}; m.z = -15.2; for (let i = 0; i < 30; i++) { g.update(1/60); if (i % 10 === 0) window.__cam(1.5, 3.4, -0.2, 62); if ('${what}' === 'up' && i === 0) { m.x = ${x0}; } }
      return JSON.stringify({ x: +m.x.toFixed(2), mode: m.mode, dive: g.diveSet ? (({ land, v, len, T }) => ({ land: +land.toFixed(2), v: +v.toFixed(2), len: +len.toFixed(2), T: +T.toFixed(2) }))(g.diveSet()) : null }); })()`));
    let k = 0, log = []; for (let i = 0; i < n; i++) { const r = JSON.parse(await run(`(() => { const m = window.__m, was = !!(m.dv || m.gu); g.update(1/30); const on = !!(m.dv || m.gu); const r = window.__meas(); return JSON.stringify({ on, st: m.dv ? 'dive ' + m.dv.t.toFixed(2) : m.gu ? 'up ' + m.gu.t.toFixed(2) : m.mode, x: +m.x.toFixed(2), hips: r.Hips[1], head: r.Head[1], hand: Math.min(r.LeftHand[1], r.RightHand[1]), foot: Math.min(r.LeftFoot[1], r.RightFoot[1]), low: Math.min(r.lowest_trunk, r.lowest_arms, r.lowest_legs) }); })()`));
      log.push(r); if (r.on && i % every === 0 && k < 12) { await run("window.__cam(1.2, 3.6, -0.18, 58); 0"); await pic(what + (k++)); } }
    const on = log.filter(r => r.on); console.log(' frames in it', on.length, ' lowest any part goes', Math.min(...on.map(r => r.low)).toFixed(2), ' head lowest', Math.min(...on.map(r => r.head)).toFixed(2));
    console.log(log.filter((r, i) => i % 3 === 0).map(r => r.st + ' x' + r.x + ' hips' + r.hips.toFixed(2) + ' head' + r.head.toFixed(2) + ' low' + r.low.toFixed(2)).join('\n')); }
  await b.close(); process.exit(0); }
if (process.env.FL_ONLY === 'start') {   // a standing man is told to walk: how far he is shown to have gone, where each foot is, and how far a foot travels while it is down (it should not)
  await run(`(() => { const m = window.__m; m.dv = m.gu = m.jp = m.tn = null; m.cr = null; m.cw = false; m.x = 64; m.z = 27.9; m.xs = undefined; window.__go = -1;
    m.ctrl = s => { const t = window.__go; s.x = 64; s.z = 27.9 + (t > 0 ? t * 1.4 : 0); s.yaw = s.home = 0; s.mode = t >= 0 ? 'walk' : 'stand'; s.easy = true; s.speed = t >= 0 ? 1.4 : 0; s.lift = 0; s.aim = false; s.sitK = 0; s.salCd = 99; s.sal = null; if (s.gun) s.gun.visible = false; };
    window.__cam2 = () => { Object.assign(p, { x: 68.6, z: 28.5, crouch: false }); p.y = g.heightAt(p.x, p.z); p.yaw = Math.atan2(-(64 - p.x), -(28.5 - p.z)); p.pitch = -0.1; g.render(); g.camera.fov = 44; g.camera.updateProjectionMatrix(); g.render(); };
    for (let i = 0; i < 90; i++) { g.update(1/60); if (i % 10 === 0) window.__cam2(); } return 0; })()`);
  const walk = (n, picAt) => `(() => { const m = window.__m, rows = [], slide = { L: 0, R: 0 }, later = { L: 0, R: 0 }; let last = null;
    for (let i = 0; i < ${n}; i++) { window.__go = i / 60; g.update(1/60); const r = window.__meas(), L = r.LeftFoot, R = r.RightFoot;
      if (last) { const S = i < 80 ? slide : later; if (L[1] < 0.15 && last.L[1] < 0.15) S.L += Math.abs(L[2] - last.L[2]); if (R[1] < 0.15 && last.R[1] < 0.15) S.R += Math.abs(R[2] - last.R[2]); } last = { L, R };
      if (i % 6 === 0) rows.push((i / 60).toFixed(1) + 's ' + (m.sw ? m.sw.t.toFixed(2) : m.cu ? 'makes up' : 'walk') + ' gone ' + (m.zs - 27.9).toFixed(2) + ' (orders ' + (m.z - 27.9).toFixed(2) + ') v ' + m.vs.toFixed(1) + ' hips ' + r.Hips[1].toFixed(2) + ' L ' + (L[2] - 27.9).toFixed(2) + '/' + L[1].toFixed(2) + ' R ' + (R[2] - 27.9).toFixed(2) + '/' + R[1].toFixed(2)); }
    return rows.join('\\n') + '\\na foot travelled while down (ankle below 0.15 m): in the first 1.3 s L ' + slide.L.toFixed(2) + ' R ' + slide.R.toFixed(2) + ' m; in the 2 s of plain walking after, L ' + later.L.toFixed(2) + ' R ' + later.R.toFixed(2) + ' m'; })()`;
  if (!process.env.FL_PICS) console.log(await run(walk(200)));
  else { await run(`window.__go = -1; for (let i = 0; i < 40; i++) g.update(1/60); 0`); let k = 0;
    for (let i = 0; i < 64; i++) { await run(`window.__go = ${i} / 60; g.update(1/60); 0`); if (i % 8 === 0) { await run('window.__cam2(); 0'); await pic('start' + (k++)); } } }
  await b.close(); process.exit(0); }
if (process.env.FL_ONLY === 'feet') {   // which foot is forward, and by how much, all through a recording and through the walk: so a recording can be handed to the walk (or taken from it) in step
  await run(`(() => { const m = window.__m; m.dv = m.gu = m.jp = m.tn = null; m.cr = null; m.cw = false; m.x = 64; m.z = 27.9; m.xs = undefined;
    m.ctrl = s => { s.x = 64; s.z = 27.9; s.yaw = s.home = 0; s.mode = 'stand'; s.easy = false; s.speed = 0; s.lift = 0; s.aim = false; s.sitK = 0; s.salCd = 99; s.sal = null; };
    for (let i = 0; i < 30; i++) g.update(1/60); return 0; })()`);
  const sep = `(() => { const r = window.__meas(); return [r.LeftFoot[2] - r.RightFoot[2], r.LeftFoot[1], r.RightFoot[1]].map(v => +v.toFixed(3)); })()`;
  if (process.env.FL_LEAN) { const lean = `(() => { const r = window.__meas(); return (Math.atan2(r.Head[2] - r.Hips[2], r.Head[1] - r.Hips[1]) * 57.3).toFixed(1); })()`, out = [];   // how far his head is forward of his hips, as an angle: minus is leaning back
    out.push('standing ' + await run(`(() => { g.update(0); return ${lean}; })()`));
    for (let t = 0.3; t <= 1.5; t += 0.1) out.push(t.toFixed(1) + ': ' + await run(`(() => { const m = window.__m; g.update(0); g.recPose(m, 'startWalk', ${t}, 1, false); return ${lean}; })()`));
    for (const t of [0, 0.26, 0.52, 0.77]) out.push('walk ' + t + ': ' + await run(`(() => { const m = window.__m; for (const k in m.acts) { m.acts[k].stopFading().setEffectiveWeight(k === 'Walk' ? 1 : 0); } m.acts.Walk.play(); m.acts.Walk.time = ${t}; m.mx.update(0); return ${lean}; })()`));
    console.log('lean (degrees forward): ' + out.join('  ')); await b.close(); process.exit(0); }
  for (const [name, t0, t1] of [['startWalk', 0.3, 2.95], ['stopWalk', 0, 2.2]]) { const out = [];
    for (let t = t0; t <= t1 + 1e-6; t += 0.05) out.push(t.toFixed(2) + ':' + JSON.parse(await run(`(() => { const m = window.__m; g.update(0); g.recPose(m, '${name}', ${t}, 1, false); return JSON.stringify(${sep}); })()`)).join('/'));
    console.log(name + ' (time: left foot ahead of right / left height / right height): ' + out.join('  ')); }
  const dur = JSON.parse(await run(`window.__m.acts.Walk.getClip().duration`)), out = [];
  for (let k = 0; k < 24; k++) { const t = dur * k / 24; out.push(t.toFixed(2) + ':' + JSON.parse(await run(`(() => { const m = window.__m; for (const k in m.acts) { m.acts[k].stopFading().setEffectiveWeight(k === 'Walk' ? 1 : 0); } m.acts.Walk.play(); m.acts.Walk.time = ${t}; m.mx.update(0); return JSON.stringify(${sep}); })()`)).join('/')); }
  console.log('Walk, one cycle of ' + dur.toFixed(3) + ' s: ' + out.join('  '));
  await b.close(); process.exit(0); }
if (process.env.FL_ONLY === 'turn') {   // a man standing easy is told to face another way: which way he faces all the way through (it must go steadily from the old to the new), how far his feet travel, pictures
  const face = `(() => { const r = window.__meas(), dx = r.LeftArm[0] - r.RightArm[0], dz = r.LeftArm[2] - r.RightArm[2]; return Math.atan2(dz, -dx) * 57.3; })()`;   // the way his chest faces, from the line of his shoulders
  await run(`(() => { const m = window.__m; m.dv = m.gu = m.jp = m.tn = null; m.cr = null; m.cw = false; window.__yaw = 0; m.x = 64; m.z = 27.9; m.xs = undefined;
    m.ctrl = s => { s.x = 64; s.z = 27.9; s.yaw = s.home = window.__yaw; s.mode = 'stand'; s.easy = true; s.speed = 0; s.lift = 0; s.aim = false; s.sitK = 0; s.salCd = 99; s.sal = null; if (s.gun) s.gun.visible = false; };
    window.__cam2 = () => { Object.assign(p, { x: 64.4, z: 31.3, crouch: false }); p.y = g.heightAt(p.x, p.z); p.yaw = Math.atan2(-(64 - p.x), -(27.9 - p.z)); p.pitch = -0.12; g.render(); g.camera.fov = 44; g.camera.updateProjectionMatrix(); g.render(); };
    for (let i = 0; i < 60; i++) { g.update(1/60); if (i % 10 === 0) window.__cam2(); } return 0; })()`);
  for (const sign of (process.env.FL_SIGNS || '1').split(',').map(Number)) { await run(`g.TURN.sign = ${sign}; 0`);
    for (const [name, to] of (process.env.FL_PICS ? [['a quarter turn one way', 90]] : [['a quarter turn one way', 90], ['a sixth of a turn on', 150], ['back again', 0]])) {
      await run(`window.__yaw = ${to} / 57.3; 0`); const hs = [], hands = [], feet = { LeftFoot: 0, RightFoot: 0 }; let last = null, k = 0, was = false, frames = 0, st = '';
      for (let i = 0; i < 110; i++) { const r = JSON.parse(await run(`(() => { g.update(1/60); if (${i} % 12 === 0) window.__cam2(); const r = window.__meas(); return JSON.stringify({ f: ${face}, on: !!window.__m.tn, L: r.LeftFoot, R: r.RightFoot, hand: r.RightHand[1] - r.Head[1], fid: window.__m.fid || 0, smk: Object.keys(window.__m).filter(k => /sm|sal|drag/i.test(k) && window.__m[k]).join(',') }); })()`)); if (i % 6 === 0) hands.push(r.hand.toFixed(2)); st = 'habit ' + r.fid.toFixed(1) + ' ' + r.smk;
        if (r.on) frames++; if (i % 6 === 0) hs.push(Math.round(r.f)); if (last) { feet.LeftFoot += Math.hypot(r.L[0] - last.L[0], r.L[2] - last.L[2]); feet.RightFoot += Math.hypot(r.R[0] - last.R[0], r.R[2] - last.R[2]); } last = r;
        if (sign === 1 && name === 'a quarter turn one way' && r.on && i % 7 === 0 && k < 8) { await run('window.__cam2(); 0'); await pic('turn' + (k++)); } }
      console.log('sign ' + sign + ', ' + name + ' (to ' + to + '): stepping for ' + (frames / 60).toFixed(2) + ' s; faces, ten times a second: ' + hs.join(' ') + ' | right hand above head: ' + hands.join(' ') + ' (' + st + ') | feet travelled L ' + feet.LeftFoot.toFixed(2) + ' R ' + feet.RightFoot.toFixed(2) + ' m'); } }
  await b.close(); process.exit(0); }
if (process.env.FL_ONLY === 'jumpprobe') {   // each jump recording on our man, moment by moment: how high his hips and each ankle are (which foot he leaves the ground from, when, and which he lands on)
  for (const clip of ['jump', 'jumpHigh']) { const rows = JSON.parse(await run(`(() => { const m = window.__m, rows = []; g.RJUMP.clip = '${clip}'; g.RJUMP.up = 1; m.x = 40; m.z = -15.2; m.cr = null; m.dv = m.gu = null; m.cw = false;
      m.ctrl = (s, dt) => { s.x = 40; s.z = -15.2; s.yaw = Math.PI / 2; s.mode = 'run'; s.speed = 0; s.lift = 0; s.aim = false; s.sitK = 0; };
      const c = (g.REC && g.REC.c['${clip}']) || null; const dur = c ? c.dur : 0.9;
      for (let k = 0; k * (1/30) <= dur; k++) { m.jp = { t: k / 30, x: 40, z: -15.2, up: 1 }; g.update(1e-4); m.jp = { t: k / 30, x: 40, z: -15.2, up: 1 }; window.__cam(0, 3.2, -0.1, 50); const r = window.__meas(); rows.push([+(k / 30).toFixed(2), r.Hips[1], r.LeftFoot[1], r.RightFoot[1], +(r.LeftFoot[0] - 40).toFixed(2), +(r.RightFoot[0] - 40).toFixed(2)]); }
      return JSON.stringify(rows); })()`));
    console.log(clip + ': time  hips  left ankle up  right ankle up  (left, right ankle ahead of him)'); for (const r of rows) console.log('  ' + r[0].toFixed(2) + '  ' + r[1].toFixed(2) + '  ' + r[2].toFixed(2) + (r[2] < 0.16 ? '*' : ' ') + '  ' + r[3].toFixed(2) + (r[3] < 0.16 ? '*' : ' ') + '   ' + r[4] + ' ' + r[5]); }
  await b.close(); process.exit(0); }
if (process.env.FL_ONLY === 'jumps') {   // which recording, and how much of its height, takes a man clear of the log
  for (const [clip, up] of [['jump', 0.5]]) { await run('g.RJUMP.dbg = []; 0');
    await run(`(() => { const m = window.__m; g.RJUMP.rise = ${up}; m.dv = m.gu = m.jp = null; m.cr = null; m.cw = false; m.x = 55; m.z = -15.2;
      m.ctrl = (s, dt) => { const o = {}; const pace = g.courseStep(o, s.x, -15.2); s.x += pace * dt; s.z = -15.2; s.yaw = Math.PI / 2; s.mode = o.mode; s.speed = pace; s.lift = o.lift; s.aim = false; s.sitK = 0; };
      for (let i = 0; i < 12; i++) { g.update(1/60); if (i % 6 === 0) window.__cam(1.5, 3.4, -0.2, 62); } return 0; })()`);
    const o = { low: 9, hips: 0 }; let shot = false; for (let i = 0; i < 90; i++) { const r = JSON.parse(await run(`(() => { const m = window.__m; g.update(1/60); const r = window.__meas(); return JSON.stringify({ x: m.x, hips: r.Hips[1], low: Math.min(r.lowest_legs, r.lowest_trunk) }); })()`));
      if (Math.abs(r.x - 61) < 0.3) { o.low = Math.min(o.low, r.low); o.hips = Math.max(o.hips, r.hips); } if (!shot && r.x > 61.05) { shot = true; await run("window.__cam(0.3, 3.4, -0.16, 50); 0"); await pic('jumps_' + clip + '_' + up); } if (r.x > 64) break; }
    console.log(await run('JSON.stringify(g.RJUMP.dbg.filter((r, i) => i % 3 === 0))')); console.log(clip, 'rise ' + up, ': lowest part of him over the log', o.low.toFixed(2), '(log 0.74); hips highest', o.hips.toFixed(2)); }
  await b.close(); process.exit(0); }
if (process.env.FL_ONLY === 'jump') {   // a man runs the three log hurdles: how far clear of the log's top (0.74 m) is the lowest part of him as he passes over each, and pictures
  console.log(await run(`(() => { const m = window.__m; m.dv = m.gu = m.jp = null; m.cr = null; m.cw = false; m.x = 54; m.z = -15.2;
    m.ctrl = (s, dt) => { const o = {}; const pace = g.courseStep(o, s.x, -15.2); s.x += pace * dt; s.z = -15.2; s.yaw = Math.PI / 2; s.mode = o.mode; s.speed = pace; s.lift = o.lift; s.aim = false; s.sitK = 0; };
    for (let i = 0; i < 20; i++) { g.update(1/60); if (i % 10 === 0) window.__cam(1.5, 3.4, -0.2, 62); } return m.x.toFixed(2) + ' ' + m.mode; })()`));
  const over = {}, trace = []; let k = 0, last = -1;
  for (let i = 0; i < 260; i++) { const r = JSON.parse(await run(`(() => { const m = window.__m; g.update(1/60); const r = window.__meas(); return JSON.stringify({ x: m.x, jp: m.jp ? +m.jp.t.toFixed(2) : -1, hips: r.Hips[1], low: Math.min(r.lowest_legs, r.lowest_trunk), foot: Math.min(r.LeftFoot[1], r.RightFoot[1]), lf: r.LeftFoot[1], rf: r.RightFoot[1], ank: r.ank }); })()`));
    for (const h of [61, 69, 77]) if (Math.abs(r.x - h) < 0.3) { const o = over[h] || (over[h] = { low: 9, hips: 0 }); o.low = Math.min(o.low, r.low); o.hips = Math.max(o.hips, r.hips); }
    if (r.jp >= 0 && r.x < 64.5 && i % 5 === 0 && k < 12) { await run("window.__cam(0.4, 2.3, 0.04, 74); 0"); await pic('jump' + (k++)); }
    if (r.x > 57.5 && r.x < 64.5 && i % 2 === 0) trace.push(r.x.toFixed(1) + (r.jp >= 0 ? ' t' + r.jp.toFixed(2) : '      ') + ' hips ' + r.hips.toFixed(2) + ' L ' + r.lf.toFixed(2) + ' R ' + r.rf.toFixed(2) + ' shin-to-foot ' + r.ank.join(' '));
    if (r.x > 80) break; }
  console.log(trace.join('\n'));
  for (const h in over) console.log('hurdle at', h, ': lowest part of him', over[h].low.toFixed(2), 'm up (the log tops out at 0.74); hips highest', over[h].hips.toFixed(2));
  await b.close(); process.exit(0); }
// 1. is he on the ground: the lowest point of his trunk, his legs and his arms above the ground, over two seconds of crawling
const rows = JSON.parse(await run(`(() => { const rows = []; for (let i = 0; i < 240; i++) { g.update(1/120); if (i % 40 === 0) window.__cam(0, 2.3, -0.2, 44); const r = window.__meas(); r.x = window.__m.o.position.x; rows.push(r); } return JSON.stringify(rows); })()`));
const span = k => { const a = rows.map(r => r[k]); return [Math.min(...a).toFixed(3), Math.max(...a).toFixed(3)].join(' to '); };
console.log('above the ground, metres (lowest to highest over two seconds):  trunk', span('lowest_trunk'), ' legs', span('lowest_legs'), ' arms', span('lowest_arms'));
{ const A = rows.flatMap(r => r.ank); console.log('angle between shin and foot, degrees (a standing man: about ' + (process.env.FL_STAND || '65') + '):', Math.min(...A), 'to', Math.max(...A)); }
console.log('joint heights:', ['LeftArm', 'LeftForeArm', 'LeftHand', 'Hips', 'LeftLeg', 'LeftFoot', 'Head'].map(k => k + ' ' + Math.min(...rows.map(r => r[k][1])).toFixed(2) + '-' + Math.max(...rows.map(r => r[k][1])).toFixed(2)).join('  '));
// 2. does what is on the ground stay put: how fast each elbow, hand and knee travels along the ground while it is down (within 2.5 cm of the lowest it gets), and how far he went
const dist = rows[rows.length - 1].x - rows[0].x; let line = [];
for (const bn of ['LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot']) { const lo = Math.min(...rows.map(r => r[bn][1])); let s = 0, n = 0; for (let i = 1; i < rows.length; i++) if (rows[i][bn][1] < lo + 0.025 && rows[i - 1][bn][1] < lo + 0.025) { s += Math.hypot(rows[i][bn][0] - rows[i - 1][bn][0], rows[i][bn][2] - rows[i - 1][bn][2]) * 120; n++; } line.push(bn + ' ' + (n ? (s / n).toFixed(2) : '-') + ' (' + n + ')'); }
console.log('he went', dist.toFixed(2), 'm in 2 s. Speed along the ground of each part while it is down, m/s (frames down of 240):\n  ' + line.join('  '));
{ let hs = 0, hn = 0, fs = 0, fn = 0, flips = 0, hmax = 0, fmax = 0; for (let i = 1; i < rows.length; i++) { const P = rows[i].P; if (!P) continue; if (P !== rows[i - 1].P) { flips++; continue; } const H = (P > 0 ? 'Right' : 'Left') + 'Hand', F = (P > 0 ? 'Left' : 'Right') + 'Foot', dh = Math.hypot(rows[i][H][0] - rows[i - 1][H][0], rows[i][H][2] - rows[i - 1][H][2]) * 120, df = Math.hypot(rows[i][F][0] - rows[i - 1][F][0], rows[i][F][2] - rows[i - 1][F][2]) * 120; hs += dh; hn++; fs += df; fn++; hmax = Math.max(hmax, dh); fmax = Math.max(fmax, df); }
  if (hn) console.log('THE HAND THAT IS DOWN moves along the ground at', (hs / hn).toFixed(3), 'm/s on average (most', hmax.toFixed(2) + '); THE FOOT THAT IS DOWN at', (fs / fn).toFixed(3), '(most', fmax.toFixed(2) + '). Hands put down in 2 s:', flips); }
// 3. pictures: six moments from the side, low; one from ahead and above; one from behind as you would follow him
if (process.env.FL_ONLY !== 'numbers') {
  for (let k = 0; k < 6; k++) { await run(`(() => { for (let i = 0; i < ${process.env.FL_GAP || 14}; i++) g.update(1/120); window.__cam(0.2, 2.3, -0.2, 44); return 0; })()`); await pic('side' + k); }
  await run("window.__cam(2.6, 1.6, -0.3, 34); 0"); await pic('front');
  await run("window.__cam(-3.2, 1.2, -0.28, 34); 0"); await pic('behind');
  await run("window.__cam(0.3, 7.5, -0.1, 42); 0"); await pic('far'); }
await b.close();
