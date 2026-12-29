// Boots against feet (29 Dec). Troy: the footsteps do not match the steps being taken, and the other soldiers' sound awful.   node tests/steps.mjs   (tests/.root built and served on 8767)
// It follows one walking man among others for a while and reports: how many times a foot of his came down, how many of those were heard, how far each sound was from the
// moment the foot was really flat, and how many men's boots were sounding at once.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'] });
const q = await (await b.newContext({ viewport:{ width: 300, height: 200 } })).newPage(); q.on('pageerror', e => console.log('PAGEERR ' + e.message.slice(0, 300)));
await q.goto('http://localhost:' + (process.env.FL_PORT || 8767) + '/test.html?test&look'); await q.waitForFunction(() => window.__g, null, { timeout: 150000 });
await q.evaluate(() => { document.getElementById('go').onclick(); for (let i = 0; i < 6; i++) __g.update(1/30); }); await q.waitForTimeout(1200);
for (const [label, minutes] of [['off duty, men walking about (1702)', 1022], ['the platoon leaving the mess (0828)', 508]].filter((x, i) => !process.argv[2] || +process.argv[2] === i)) console.log(await q.evaluate(([label, minutes]) => { const g = __g, p = g.player, R = g.STEP.hear;
  g.DAY.t = minutes; if (g.daySnap) g.daySnap(); for (let i = 0; i < 90; i++) g.update(1/30);
  let played = 0, now = 0; const heardAt = []; g.STEP.log = []; let mine = 0, seenLog = 0; const heardMen = new Set(); const mk = g.ac.createStereoPanner.bind(g.ac); g.ac.createStereoPanner = () => { played++; heardAt.push(now); return mk(); };   // every other man's step goes out through a panner; your own does not
  const walking = () => g.men.filter(m => m.o.visible && !m.asleep && m.speed > 0.4 && (m.mode === 'walk' || m.mode === 'run'));
  let who = null, tries = 0; while (!who && tries++ < 600) { const w = walking(); who = w.sort((a, c) => w.filter(o => Math.hypot(o.x - c.x, o.z - c.z) < 8).length - w.filter(o => Math.hypot(o.x - a.x, o.z - a.z) < 8).length)[0]; if (!who) g.update(1/30); }
  if (!who) return label + ': nobody walking';
  const dt = 1 / 60, tr = [], near = []; let wanted = 0; const st = new Map();
  for (let f = 0; f < 60 * 14; f++) { now = f * dt; if (!(who.speed > 0.4) || !who.o.visible) { const w = walking(); if (w.length) who = w.sort((a, c) => Math.hypot(a.x - who.x, a.z - who.z) - Math.hypot(c.x - who.x, c.z - who.z))[0]; }
    p.x = who.x + 1.6; p.z = who.z + 1.2; p.vx = p.vz = 0; g.update(dt); g.render && f % 20 === 0 && g.render();
    const inR = walking().filter(m => Math.hypot(m.x - p.x, m.z - p.z) < R); near.push(inR.length);
    for (; seenLog < g.STEP.log.length; seenLog++) { heardMen.add(g.STEP.log[seenLog]); if (g.STEP.log[seenLog] === who) mine++; }
    for (const m of inR) { const y = [m.B.LeftFoot, m.B.RightFoot].map(B => B.matrixWorld.elements[13] - m.o.position.y), s = st.get(m) || st.set(m, { lo: Math.min(...y), up: [false, false] }).get(m); s.lo = Math.min(s.lo + dt * 0.1, ...y);
      for (let i = 0; i < 2; i++) { if (s.up[i] && y[i] < s.lo + 0.03) { s.up[i] = false; wanted++; if (m === who) tr.push(now); } else if (!s.up[i] && y[i] > s.lo + 0.07) s.up[i] = true; } } }
  g.ac.createStereoPanner = mk; const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const lag = tr.map(t => { const h = heardAt.filter(x => x >= t - 0.02 && x <= t + 0.12)[0]; return h == null ? null : h - t; }), got = lag.filter(x => x != null).length;
  return label + '\n   men walking within earshot: ' + mean(near).toFixed(1) + ' on average, ' + Math.max(...near) + ' at most\n   feet that came down (all of them): ' + wanted + ' in 14 s; steps sounded: ' + played + ' (' + Math.round(100 * played / Math.max(1, wanted)) + '%)\n   the man beside you (' + (who.name || 'a private') + '): ' + tr.length + ' of his feet came down, ' + (g.STEP.log.length ? mine + ' of them were heard as his' : 'a sound fell near ' + got + ' of them (this build cannot say whose)') + (g.STEP.log.length ? '\n   different men heard in those 14 s: ' + heardMen.size : ''); }, [label, minutes]));
await b.close();
