// A soldier who does as he is told. One man, his recorded movement (moves.bin: Mixamo, turned on to our soldier by painted/make/moves.py), his rifle, and a plan for getting from
// whatever he is doing to whatever he is asked: a standing man told to lie down goes by way of the knee; a man lying on his rifle told to walk gets up first.
// makeActor(K, m, MV) -> { cmd(name), step(dt, eye), list, now }.   K: the tools of main.js.   m: a man made by man().   MV: moves.bin read into { h, get }.
export const MOVES = [
  ['Stance', [['stand', 'Stand'], ['crouch', 'Crouch'], ['kneel', 'Kneel'], ['prone', 'Lie down']]],
  ['Rifle', [['draw', 'Pull out rifle'], ['stow', 'Sling rifle'], ['aim', 'Aim'], ['fire', 'Fire'], ['reload', 'Reload']]],
  ['Move', [['walk', 'Walk'], ['jog', 'Jog'], ['sprint', 'Sprint'], ['cwalk', 'Crouch walk'], ['crun', 'Low run'], ['crawl', 'Crawl'], ['jump', 'Jump'], ['dive', 'Dive'], ['twalk', 'Tired walk'], ['trun', 'Tired run'], ['halt', 'Halt']]],
  ['Camp', [['salute', 'Salute'], ['smoke', 'Smoke'], ['talk', 'Talk'], ['shift', 'Stand easy'], ['sit', 'Sit'], ['drink', 'Sit and drink'], ['laugh', 'Sit and laugh']]],
  ['Exercise', [['jack', 'Jumping jacks'], ['push', 'Push-ups'], ['situp', 'Sit-ups'], ['burp', 'Burpees'], ['squat', 'Squats']]],
  ['Hurt', [['limp', 'Limp'], ['limparm', 'Hurt arm'], ['hurtleg', 'Hurt, standing'], ['wave', 'Wave for help'], ['writhe', 'Writhe'], ['moan', 'Lie wounded'], ['shotf', 'Shot in front'], ['shotb', 'Shot from behind'], ['shotr', 'Shot in the side'], ['shoth', 'Shot in the head'], ['up', 'Get up']]]];
// what each recording is called on Mixamo, for the line under the buttons
const NAMES = { crouchDown: 'Standing To Crouched', crouch: 'Crouching Idle', crouchUp: 'Crouched To Standing', crouchWalk: 'Crouched Walking', crouchRun: 'Crouched Run', kneelDown: 'Kneeling Down', kneel: 'Kneeling Idle', kneelUp: 'Standing', rifKneelDn: 'Rifle Stand To Kneel', rifKneel: 'Rifle Kneel Idle', rifKneelUp: 'Rifle Kneel To Stand', rifKneelProne: 'Rifle Kneel To Prone', rifProneKneel: 'Rifle Prone To Kneel', rifProne: 'Prone Idle', rifProneFire: 'Prone Firing Rifle', rifProneLoad: 'Prone Reloading', walkStd: 'Standard Walk', jog: 'Jog Forward', sprint: 'Fast Run', crawl: 'Prone Forward', jump: 'Running Jump', dive: 'Run To Dive', walkTired: 'Sad Walk', runTired: 'Run Forward', salute: 'Salute', smoke: 'Smoking', talk: 'Talking', shift: 'Weight Shift', sitDown: 'Stand To Sit', sitRest: 'Sitting Idle', sitDrink: 'Sitting Drinking', sitLaugh: 'Sitting Laughing', sitUp: 'Sit To Stand', jackIn: 'Start Jumping Jacks', jack: 'Jumping Jacks', jackOut: 'Stop Jumping Jacks', pushIn: 'Idle To Push Up', push: 'Push Up', pushOut: 'Push Up To Idle', situpIn: 'Idle To Situp', situp: 'Situps', situpOut: 'Situp To Idle', burpIn: 'Burpee Start', burp: 'Burpee', burpOut: 'Burpee End', squat: 'Air Squat', limp: 'Injured Walk', limpArm: 'Injured Walking', hurtLeg: 'Injured Hurting Idle', hurtWave: 'Injured Wave Idle', hurtWrithe: 'Writhing In Pain', hurtMoan: 'Laying Moaning', dieFront: 'Death From The Front', dieBack: 'Death From The Back', dieRight: 'Death From Right', dieHeadF: 'Death From Front Headshot', getUp: 'Getting Up', turnL: 'Left Turn 90', turnR: 'Right Turn 90' };

export function makeActor(K, m, MV) {
  const { THREE, BN, BIX, REST, reach, fist, play, CL, clamp, lerp, smooth, V, scene, groundAt, rifleG, gearMat, movers, sfx, step: footfall } = K, B = m.B, g = m.g, KP = MV.h.bones.map(n => BIX[n]), NK = KP.length;
  const clips = {}; for (const n in MV.h) if (n !== 'bones' && !/\.[qp]$/.test(n)) { const [fps, N] = MV.h[n], p = MV.get(n + '.p'); clips[n] = { n: N, fps, dur: (N - 1) / fps, q: MV.get(n + '.q'), p, far: p[(N - 1) * 3 + 2] - p[2], side: p[(N - 1) * 3] - p[0] }; }
  const Qt = () => new THREE.Quaternion(), q1 = Qt(), q2 = Qt(), v1 = V(), v2 = V(), UP = V(0, 1, 0), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4();
  // ---- his things: the rifle in his hands (the one on his back and its sling came with the man), a clip, a cigarette, the flash
  const rifle = new THREE.Mesh(rifleG, gearMat); rifle.castShadow = rifle.receiveShadow = true; rifle.frustumCulled = false; rifle.visible = false; g.add(rifle); movers.push(rifle);
  const lit = (c, r = .8, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, emissive: e, emissiveIntensity: e ? 2.4 : 0 }), box = (x, y, z, c) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x, y, z), lit(c)); o.castShadow = o.receiveShadow = true; o.visible = false; return o; };
  const clip = box(.018, .070, .044, 0x4a3a1c); g.add(clip); const pack = box(.055, .085, .020, 0xb9b39a), lighter = box(.034, .050, .013, 0x55564f), cup = new THREE.Mesh(new THREE.CylinderGeometry(.038, .036, .085, 14), lit(0x5b5f57, .5)); cup.visible = false;
  const cig = new THREE.Group(); { const a = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0042, .072, 7), lit(0xe9e4d6)), b = new THREE.Mesh(new THREE.SphereGeometry(.0048, 7, 6), lit(0x3a1408, 1, 0xff5a1c)); b.position.y = .037; cig.add(a, b); cig.visible = false; }
  const soft = (stops, s = 64) => { const c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'), r = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); for (const [k, v] of stops) r.addColorStop(k, v); x.fillStyle = r; x.fillRect(0, 0, s, s); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft([[0, '#fffbe0'], [.25, 'rgba(255,205,110,.95)'], [.6, 'rgba(255,120,30,.35)'], [1, 'rgba(255,90,10,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); flash.visible = false; g.add(flash);
  const flame = new THREE.Sprite(flash.material.clone()); flame.visible = false; g.add(flame); const smokeT = soft([[0, 'rgba(236,236,230,.55)'], [.5, 'rgba(228,228,222,.22)'], [1, 'rgba(220,220,214,0)']]), puffs = [];
  const puff = (p, vel, s, life) => { let o = puffs.find(q => q.t >= q.life); if (!o) { if (puffs.length > 40) return; o = { s: new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, fog: false })), p: V(), v: V() }; scene.add(o.s); puffs.push(o); } o.p.copy(p); o.v.copy(vel); o.size = s; o.life = life; o.t = 0; o.s.visible = true; };
  const brass = []; { const ge = new THREE.CylinderGeometry(.006, .006, .062, 7), ma = new THREE.MeshStandardMaterial({ color: 0xb98a3a, roughness: .35, metalness: .7 }); for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(ge, ma); o.visible = false; scene.add(o); brass.push({ o, v: V(), w: V(), t: 9 }); } } let bi = 0;
  for (const o of [pack, lighter]) B[BIX.LeftHand].add(o); B[BIX.RightHand].add(cig, cup); movers.push(clip, pack, lighter, cup);
  { const L = REST[BIX.LeftHand], a = REST[BIX.LeftHandMiddle1].clone().sub(L), R = REST[BIX.RightHand], b = REST[BIX.RightHandIndex2].clone().add(REST[BIX.RightHandMiddle2]).multiplyScalar(.5).sub(R); pack.position.copy(a).multiplyScalar(.95).add(V(-.03, -.02, .02)); lighter.position.copy(pack.position); cig.position.copy(b).add(V(.012, -.012, .012)); cig.quaternion.setFromUnitVectors(UP, V(.75, -.25, .60).normalize()); cup.position.copy(REST[BIX.RightHandMiddle1]).sub(R).add(V(.045, -.01, .015)); }

  // ---- what he is doing
  const S = { post: 'stand', kn: 'rif', gun: 'sling', gt: 0, aim: false, ak: 0, loop: null, Q: [], seg: null, t: 0, want: null, fire: -1, load: -1, ammo: 8, name: 'stand', slow: 1, drop: null };
  const HOME = { x: m.x, z: m.z, yaw: m.yaw }, R0 = 3.4, CX = HOME.x + Math.sin(HOME.yaw + Math.PI / 2) * R0, CZ = HOME.z + Math.cos(HOME.yaw + Math.PI / 2) * R0, SEAT = K.seat;
  const snap = { q: BN.map(() => Qt()), p: V(), k: 1, T: .3 }; let started = false, faceT = null, lastEye = null;
  const REP = { stand: [], crouch: [], kneel: [], prone: [], sit: [], down: [] };
  const C = (c, o = {}) => ({ c, ...o }), end = post => () => { S.post = post; };
  // the way from one stance to another
  function way(to) {
    const f = S.post, gun = S.gun === 'hand', dn = () => gun ? C('rifKneelDn', { rate: 1.3, end: () => { S.post = 'kneel'; S.kn = 'rif'; } }) : C('kneelDown', { rate: 1.5, end: () => { S.post = 'kneel'; S.kn = 'two'; } }), up = () => S.kn === 'rif' ? C('rifKneelUp', { rate: 1.2, end: end('stand') }) : C('kneelUp', { rate: 1.5, end: end('stand') });
    const toProne = C('rifKneelProne', { rate: 1.35, one: 1, fade: .4, end: end('prone') }), offGround = C('getUp', { t0: 2.15, t1: 6.2, rate: 2, fade: .5, end: end('stand') }), knee = () => C('rifProneKneel', { rate: 1.3, one: 1, end: () => { S.post = 'kneel'; S.kn = 'rif'; } });
    if (f === to) return []; if (f === 'sit') return [C('sitUp', { end: end('stand') }), ...rest('stand', to)]; if (f === 'down') return [V(0, 0, 1).applyQuaternion(B[0].quaternion).y > .2 ? C('situpOut', { fade: .6, end: end('stand') }) : offGround, ...rest('stand', to)];
    if (f === 'stand') return to === 'crouch' ? [C('crouchDown', { end: end('crouch') })] : to === 'kneel' ? [dn()] : to === 'prone' ? [gun ? dn() : C('rifKneelDn', { rate: 1.3, end: () => { S.post = 'kneel'; S.kn = 'rif'; } }), toProne] : [];
    if (f === 'crouch') return to === 'stand' ? [C('crouchUp', { end: end('stand') })] : to === 'kneel' ? [{ do: () => { S.post = 'kneel'; S.kn = gun ? 'rif' : 'two'; fade(.5); } }] : [{ do: () => { S.post = 'kneel'; S.kn = 'rif'; fade(.4); } }, toProne];
    if (f === 'kneel') return to === 'stand' ? [up()] : to === 'crouch' ? [{ do: () => { S.post = 'crouch'; fade(.5); } }] : [toProne];
    if (f === 'prone') return to === 'kneel' ? [knee()] : to === 'crouch' ? [knee(), { do: () => { S.post = 'crouch'; fade(.5); } }] : gun ? [knee(), C('rifKneelUp', { rate: 1.2, end: end('stand') })] : [offGround];
    return [];
  }
  const rest = (from, to) => { const p = S.post; S.post = from; const r = way(to); S.post = p; return r; };
  // for sitting and exercise the rifle is leaned against the crate, and he goes back for it when he needs it
  const RACK = K.rack, LEAN = K.lean, SPOT = { x: HOME.x + .4, z: HOME.z - .4, yaw: HOME.yaw }, setDown = () => S.gun === 'laid' ? [] : [{ aim: false }, ...way('stand'), { loop: null }, { draw: 1 }, { goto: RACK }, { lean: 1 }];
  const draw = () => S.gun === 'hand' ? [] : S.gun === 'laid' ? [...way('stand'), { goto: RACK }, { lean: -1 }] : [...(S.post === 'stand' || S.post === 'crouch' || S.post === 'kneel' ? [] : way('stand')), { draw: 1 }], stow = () => S.gun === 'sling' || S.gun === 'laid' ? [] : [{ aim: false }, ...way('stand'), { draw: -1 }];
  const loop = (c, o = {}) => ({ loop: { c, ...o } });
  const PLAN = {
    stand: () => [{ aim: false }, ...way('stand'), { loop: null }], crouch: () => [{ aim: false }, ...way('crouch'), { loop: null }], kneel: () => [...way('kneel'), { loop: null }], prone: () => [...way('prone'), { loop: null }], halt: () => [{ loop: null }, { aim: false }, { face: 1 }],
    draw: () => [{ loop: null }, ...draw()], stow: () => [{ loop: null }, ...(S.gun === 'laid' ? [...way('stand'), { goto: RACK }, { lean: -1 }, { draw: -1 }] : stow())], aim: () => S.aim ? [{ aim: false }] : [{ loop: null }, ...(['down', 'sit'].includes(S.post) ? way('stand') : []), ...draw(), { face: 1 }, { aim: true }],
    fire: () => [...(S.aim ? [] : PLAN.aim()), { ready: 1 }, S.ammo > 0 ? { do: fire } : { do: load }], reload: () => [{ loop: null }, ...(['down', 'sit'].includes(S.post) ? way('stand') : []), ...draw(), { do: load }],
    walk: () => go('walkStd'), jog: () => go('jog'), sprint: () => go('sprint', { hold: 'port' }), twalk: () => go('walkTired'), trun: () => go('runTired', { hold: 'port' }), limp: () => [...stow(), ...go('limp')], limparm: () => [...stow(), ...go('limpArm')],
    cwalk: () => [{ aim: false }, ...way('crouch'), loop('crouchWalk', { go: 1 })], crun: () => [{ aim: false }, ...draw(), ...way('stand'), loop('crouchRun', { go: 1, hold: 'crouch' })], crawl: () => [{ aim: false }, ...way('prone'), loop('crawl', { go: 1, rate: 1.6 })],
    jump: () => [...go('jog', { hold: 'port' }), { wait: 1.3 }, C('jump', { hold: 'port', fade: .12, turn: 0 }), { wait: .7 }, { loop: null }, { face: 1 }], dive: () => [...go('sprint', { hold: 'port' }), { wait: 1.1 }, C('dive', { t1: .9, hold: 'port', fade: .1, slide: 1, end: end('prone') }), { loop: null }, { do: () => fade(.32) }],
    salute: () => [...stow(), ...way('stand'), { loop: null }, { face: 1 }, C('salute')], smoke: () => [...stow(), ...way('stand'), { loop: null }, C('smoke', { t1: 12.9, act: smoking })], talk: () => [...stow(), ...way('stand'), { loop: null }, { face: 1 }, C('talk')], shift: () => [...stow(), ...way('stand'), loop('shift')],
    sit: () => sit('sitRest'), drink: () => sit('sitDrink'), laugh: () => sit('sitLaugh'),
    jack: () => pt('jack'), push: () => pt('push'), situp: () => pt('situp'), burp: () => pt('burp'), squat: () => [...setDown(), ...way('stand'), { loop: null }, { goto: SPOT }, loop('squat')],
    hurtleg: () => [...stow(), ...way('stand'), loop('hurtLeg')], wave: () => [...stow(), ...way('stand'), loop('hurtWave')], writhe: () => fall('hurtWrithe'), moan: () => fall('hurtMoan'),
    shotf: () => die('dieFront'), shotb: () => die('dieBack'), shotr: () => die('dieRight'), shoth: () => die('dieHeadF'), up: () => [...way('stand'), { loop: null }] };
  const go = (c, o = {}) => [{ aim: false }, ...way('stand'), loop(c, { go: 1, ...o })];
  const pt = c => [...setDown(), ...way('stand'), { loop: null }, { goto: SPOT }, C(c + 'In'), { ...loop(c), out: c + 'Out' }];
  const sit = c => S.post === 'sit' ? [loop(c)] : [...setDown(), ...way('stand'), { loop: null }, { goto: SEAT }, C('sitDown', { end: end('sit') }), loop(c)];
  const die = c => [{ aim: false }, ...way('stand'), { loop: null }, { do: () => { if (S.gun === 'hand') letGo(); } }, C(c, { end: end('down'), keep: 1 })], fall = c => [...stow(), ...way('stand'), { loop: null }, C('kneelDown', { rate: 1.6, end: end('down') }), { ...loop(c, { fade: .7 }) }];

  function fade(T = .3) { snap.k = 0; snap.T = T; B.forEach((b, i) => snap.q[i].copy(b.quaternion)); snap.p.copy(B[0].position); }
  function moved(dx, dz, dyaw) { // he has been put down elsewhere under his own hips: what he is fading out of is told so
    const c = Math.cos(dyaw), s = Math.sin(dyaw), x = snap.p.x - dx, z = snap.p.z - dz; snap.p.x = x * c - z * s; snap.p.z = x * s + z * c; snap.q[0].premultiply(q1.setFromAxisAngle(UP, -dyaw)); B[0].position.copy(snap.p); B[0].quaternion.copy(snap.q[0]);
    const r = Qt().setFromAxisAngle(UP, -dyaw); for (const h of [hold, was]) { h.p.x -= dx; h.p.z -= dz; h.p.applyQuaternion(r); h.q.premultiply(r); } for (const n in elbow) elbow[n].applyQuaternion(r); }
  function sample(c, t, lp) { let f = t * c.fps; const L = c.n - 1; f = lp ? ((f % L) + L) % L : clamp(f, 0, L); const i = Math.min(Math.floor(f), L - 1), a = f - i, k = c.q, o = i * NK * 4, o2 = o + NK * 4; for (let j = 0; j < NK; j++) { q1.set(k[o + j * 4], k[o + j * 4 + 1], k[o + j * 4 + 2], k[o + j * 4 + 3]); q2.set(k[o2 + j * 4], k[o2 + j * 4 + 1], k[o2 + j * 4 + 2], k[o2 + j * 4 + 3]); B[KP[j]].quaternion.copy(q1.normalize().slerp(q2.normalize(), a)); }
    const P = c.p, r = i * 3; v1.set(lerp(P[r], P[r + 3], a), lerp(P[r + 1], P[r + 4], a), lerp(P[r + 2], P[r + 5], a)); return f; }
  const hipsAt = (c, t, o) => { let f = clamp(t * c.fps, 0, c.n - 1); const i = Math.min(Math.floor(f), c.n - 2), a = f - i, P = c.p, r = i * 3; return o.set(lerp(P[r], P[r + 3], a), 0, lerp(P[r + 2], P[r + 5], a)); };
  function standing(t) { play(m, CL.idle, t * .75); for (const n of ['Hips', 'Spine', 'Spine1', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot']) B[BIX[n]].quaternion.slerp(q1.identity(), .78); const p = B[0].position, r = REST[0]; p.set(lerp(p.x, r.x, .4), lerp(p.y, r.y - .004, .92), lerp(p.z, r.z, .6)); }
  const idleOf = () => S.post === 'crouch' ? 'crouch' : S.post === 'kneel' ? (S.kn === 'rif' ? 'rifKneel' : 'kneel') : S.post === 'prone' ? 'rifProne' : S.post === 'sit' ? 'sitRest' : null;

  // ---- one thing after another
  const busy = () => (S.seg && (S.seg.c || S.seg.goto || S.seg.draw || S.seg.lean || S.seg.face)) || S.load >= 0;
  function cmd(n) { if (!PLAN[n]) return; S.want = n; S.wantT = 0; }
  function next() {
    for (let guard = 0; guard < 30; guard++) {
      if (S.want && !busy()) { const n = S.want; S.want = null; S.name = n; S.seg = null; const outs = S.loop && S.loop.out && !(n === 'halt') ? [C(S.loop.out)] : S.loop && S.loop.out ? [C(S.loop.out)] : []; if (outs.length) S.loop = null; S.Q = [...outs, ...PLAN[n]()]; }
      if (S.seg) return; const s = S.Q.shift(); if (!s) return;
      if ('loop' in s) { const a = S.loop?.c, b = s.loop?.c; if (a !== b) { S.loopT = 0; if (started) fade(s.loop?.fade ?? .3); } S.loop = s.loop ? { ...s.loop, out: s.out } : null; }
      else if (s.do) s.do(); else if ('aim' in s) S.aim = s.aim; else if (s.wait) { S.seg = s; S.t = 0; return; } else if (s.ready) { S.seg = s; return; }
      else if (s.c) { S.seg = s; S.t = s.t0 || 0; fade(s.fade ?? .22); return; }
      else if (s.draw) { if (S.gun === 'dropped' && S.post === 'stand') { S.gun = 'hand'; S.drop = null; } if (s.draw > 0 ? S.gun === 'hand' : S.gun === 'sling') continue; S.seg = s; S.gt = 0; if (s.draw > 0) fade(.25); return; }
      else if (s.lean) { if (s.lean > 0 ? S.gun === 'laid' : S.gun === 'hand') continue; S.seg = s; S.gt = 0; return; }
      else if (s.goto || s.face) { if (s.face && !lastEye) continue; S.seg = s; S.t = 0; fade(.25); return; }
    }
  }
  const letGo = () => { g.updateMatrixWorld(true); const w = rifle.matrixWorld; S.drop = { p: V().setFromMatrixPosition(w), q: Qt().setFromRotationMatrix(w), vy: .4, t: 0 }; S.gun = 'dropped'; };
  function fire() { if (S.ammo <= 0 || S.gun !== 'hand') return; S.fire = 0; S.ammo--; sfx('shot'); if (!S.ammo) sfx('ping'); g.updateMatrixWorld(true); const at = v => v.applyMatrix4(rifle.matrixWorld), d = V(0, 0, 1).transformDirection(rifle.matrixWorld); for (let i = 0; i < 4; i++) puff(at(V(0, .005, .80 + i * .07)), d.clone().multiplyScalar(1.2 - i * .2), .10 + i * .05, .5 + i * .12);
    const b = brass[bi++ % brass.length]; b.o.position.copy(at(V(-.02, .02, .06))); b.o.quaternion.setFromUnitVectors(UP, d); b.v.copy(V(-1, .9, -.15).transformDirection(rifle.matrixWorld)).multiplyScalar(2 + Math.random()); b.w.set(9, 4, 13); b.t = 0; b.o.visible = true; }
  function load() { S.load = 0; }

  // ---- the rifle: where it lies in his own space for each way of holding it
  const hold = { p: V(), q: Qt() }, was = { p: V(), q: Qt() }; let hk = 1, hn = '', shown = false; const chest = V(), cq = Qt(), sh = V();
  const inG = (b, o) => { b.updateWorldMatrix(true, false); return o.multiplyMatrices(M2.copy(g.matrixWorld).invert(), b.matrixWorld); };
  const aimed = (fw, up, o) => { const f = fw.clone().normalize(), x = V().crossVectors(up, f).normalize(); return o.setFromRotationMatrix(M1.makeBasis(x, V().crossVectors(f, x), f)); };
  const GRIP = V(-.030, -.058, -.062), byGrip = (p, o) => { o.p.copy(GRIP).applyQuaternion(o.q).multiplyScalar(-1).add(p); };
  let spin = 0; const turned = v => spin ? v.applyAxisAngle(UP, spin) : v;
  function holdAt(n, o) {
    spin = 0; if (S.shown === 'turnL' || S.shown === 'turnR') { const f = V(0, 0, 1).applyQuaternion(B[0].quaternion); spin = Math.atan2(f.x, f.z); }
    inG(B[BIX.Spine2], M1); chest.setFromMatrixPosition(M1); cq.setFromRotationMatrix(M1); const cp = (x, y, z) => V(x, y, z).applyQuaternion(cq).add(chest);
    if (n === 'low') { aimed(turned(V(.40, -.26, .88)), turned(V(-.18, 1, .1)), o.q); byGrip(cp(-.150, -.235, .315), o); }
    else if (n === 'port') { aimed(V(.60, .66, .46).applyQuaternion(cq), V(-.35, .55, -.55).applyQuaternion(cq), o.q); byGrip(cp(-.165, -.225, .300), o); }
    else if (n === 'crouch') { aimed(turned(V(.34, .04, .94)), turned(V(-.15, 1, 0)), o.q); byGrip(cp(-.170, -.190, .320), o); }
    else { inG(B[BIX.RightArm], M1); sh.setFromMatrixPosition(M1); const k = n === 'aim' ? S.ak : 0, low = S.post === 'prone'; const kick = S.fire >= 0 ? Math.exp(-S.fire * 13) * Math.min(1, S.fire * 60) : 0; aimed(V(.01, .035 * kick + (n === 'aim' ? 0 : low ? .05 : -.02), 1), V(-.03, 1, 0), o.q);
      o.p.set(sh.x + .068, sh.y + .118, sh.z + .375 - .032 * kick); if (n !== 'aim') { if (low) o.p.y -= .02; else { o.p.y -= .11; o.p.z += .02; } } o.p.y = Math.max(o.p.y, .205); }
    return o;
  }
  const slungAt = o => { inG(B[BIX.Spine2], M1); o.q.setFromRotationMatrix(M2.makeBasis(V(1, 0, 0), V(0, -.05, -1).normalize(), V(0, 1, -.05).normalize())); o.p.set(-.218, 1.15, -.125).sub(REST[BIX.Spine2]).applyMatrix4(M1); o.q.premultiply(cq.setFromRotationMatrix(M1)); return o; };
  // where each hand goes on the rifle: the wrist, the way the fingers point, the way the back of the hand faces, where the elbow hangs. Worked out for your own hands in main.js
  const RM = new THREE.Matrix4(), at = (x, y, z) => V(x, y, z).applyMatrix4(RM), dir = (x, y, z) => V(x, y, z).applyQuaternion(hold.q).normalize();
  const gripR = () => { const F = dir(.34, .30, .88), N = dir(.93, .12, -.36); return { p: at(-.030, -.058, -.062).addScaledVector(F, -.082).addScaledVector(N, -.022), F, N, pole: V(-.75, -.65, -.1) }; }, gripL = () => { const F = dir(-.62, .34, .70), N = dir(.12, .93, -.34); return { p: at(.004, -.046, .235).addScaledVector(F, -.080).addScaledVector(N, -.026), F, N, pole: V(.10, -1, -.05) }; };
  const gripTop = () => { const F = dir(.62, .34, .70), N = dir(-.12, .93, -.34); return { p: at(-.004, -.040, .330).addScaledVector(F, -.080).addScaledVector(N, -.026), F, N, pole: V(-.8, -.6, -.2) }; }, gripSling = () => { inG(B[BIX.Spine2], M1); const a = V(-.182, 1.262, .150).sub(REST[BIX.Spine2]).applyMatrix4(M1); return { p: a, F: V(.40, .88, .06).transformDirection(M1), N: V(.10, .05, -1).transformDirection(M1), pole: V(-.22, -1, -.22) }; };
  const mixH = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), F: a.F.clone().lerp(b.F, k).normalize(), N: a.N.clone().lerp(b.N, k).normalize(), pole: a.pole.clone().lerp(b.pole, k) });
  const arms = s => ['Arm', 'ForeArm', 'Twist', 'Hand'].map(n => B[BIX[s + n]]), keepQ = [0, 0, 0, 0].map(Qt);
  const elbow = { Left: V(), Right: V() }, elbowT = { Left: -9, Right: -9 }; let clock = 0, DT = .016;   // an elbow swings round to where it should hang; it never jumps there
  const elbowOff = A => { inG(A[0], M1); const x = M1.elements[12], y = M1.elements[13], z = M1.elements[14]; inG(A[1], M1); return V(M1.elements[12] - x, M1.elements[13] - y, M1.elements[14] - z).normalize(); };
  function hand(s, h, w = 1) { if (w <= .001) return; const A = arms(s); if (w < 1) A.forEach((b, i) => keepQ[i].copy(b.quaternion)); const low = S.post === 'prone' || (S.seg && S.seg.one); let po = h.pole.clone();
    for (let i = 0; i < 6; i++) { reach(B, s, h.p, h.F, h.N, po, g); if (!low) break; inG(A[1], M1); if (M1.elements[13] > .055) break; po.x += s === 'Left' ? .28 : -.28; po.y += .12; }
    const e = elbowOff(A), l = clock - elbowT[s] < 2.5 * DT ? elbow[s] : null; if (l && l.angleTo(e) > .02 && DT > 0) { const k = 1 - Math.exp(-DT * 13), d = l.clone().lerp(e, k).normalize(); if (d.lengthSq() > .5) reach(B, s, h.p, h.F, h.N, d, g); elbow[s].copy(elbowOff(A)); } else elbow[s].copy(e); elbowT[s] = clock;
    if (w < 1) A.forEach((b, i) => b.quaternion.slerpQuaternions(keepQ[i], b.quaternion.clone(), w)); }
  const hang = s => { const k = s === 'Left' ? 1 : -1, ln = B[0].position.y - REST[0].y; return { p: V(k * .300, .872 + ln, .060), F: V(k * -.06, -1, .16), N: V(-k, -.04, .16), pole: V(k * .34, -.1, -1) }; };
  const relaxed = (s, k = .3) => fist(B, s, [k, k * 1.35, k * .9], .2), onStock = () => { fist(B, 'Right', [.75, 1.05, .6], .5); const c = K.HANDS.Right.curl; B[BIX.RightHandIndex1].quaternion.setFromAxisAngle(c, S.fire >= 0 && S.fire < .12 ? .55 : .35); B[BIX.RightHandIndex2].quaternion.setFromAxisAngle(c, .7); }, onFore = () => fist(B, 'Left', [.62, .95, .55], .35);
  const headTo = (y, p, r, w) => { const b = B[BIX.Head]; b.parent.updateWorldMatrix(true, false); g.getWorldQuaternion(q1).invert(); b.parent.getWorldQuaternion(q2).premultiply(q1).invert(); q2.multiply(q1.setFromEuler(new THREE.Euler(p, y, r, 'YXZ'))); b.quaternion.slerp(q2, w); };

  // the smoke, with everything it needs: the pack, the cigarette, the lighter and its flame, the drag and what he breathes out. Times are the recording's own, in seconds
  const SM = { pack0: .5, out: 2.2, pack1: 4.3, light0: 4.8, flame0: 6.05, lit: 6.5, flame1: 7.2, light1: 8.1, mouth: 7.65, chest: 8.6, flick: 11.2 }; let wisp = 0, exh = 0;
  function smoking(t, dt) {
    pack.visible = t > SM.pack0 && t < SM.pack1; cig.visible = t > SM.out && t < SM.flick; lighter.visible = t > SM.light0 && t < SM.light1; cig.children[1].visible = t > SM.lit; const w = smooth(SM.flame0 - .7, SM.flame0 - .15, t) * (1 - smooth(SM.mouth + .15, SM.chest, t)) + smooth(9.5, 9.95, t) * (1 - smooth(10.3, 10.8, t));
    inG(B[BIX.Head], M1); const mouth = V(-.012, -.055, .098).applyMatrix4(M1);
    if (w > 0) { const F = V(.42, .84, -.34).normalize(), N = V(-.30, -.20, -.93).normalize(); hand('Right', { p: mouth.clone().add(V(-.045, -.125, .062)), F, N, pole: V(-.55, -1, .1) }, w); }
    const wl = smooth(SM.light0 + .4, SM.flame0 - .1, t) * (1 - smooth(SM.flame1, SM.light1 - .2, t)); if (wl > 0) hand('Left', { p: mouth.clone().add(V(.085, -.135, .105)), F: V(-.45, .80, .10).normalize(), N: V(.55, .1, .80).normalize(), pole: V(.6, -1, .1) }, wl);
    fist(B, 'Right', [.35, .5, .4], .35); fist(B, 'Left', [.8, 1, .7], .5); g.updateMatrixWorld(true);
    flame.visible = t > SM.flame0 && t < SM.flame1; if (flame.visible) { flame.position.copy(lighter.getWorldPosition(v2)).applyMatrix4(M2.copy(g.matrixWorld).invert()).add(V(0, .045, 0)); flame.scale.setScalar(.035 + .008 * Math.random()); }
    if (cig.children[1].visible && cig.visible && (wisp -= dt) < 0) { wisp = .35 + Math.random() * .25; puff(cig.children[1].getWorldPosition(v2), V((Math.random() - .5) * .05, .16, (Math.random() - .5) * .05), .035, 2.2); }
    if ((t > 8.75 && t < 9.5 || t > 10.9 && t < 11.7) && (exh -= dt) < 0) { exh = .13; v2.copy(mouth).applyMatrix4(g.matrixWorld); puff(v2, V(Math.sin(m.yaw) * .5, .06, Math.cos(m.yaw) * .5).multiplyScalar(.6 + Math.random() * .4), .09, 2.6); }
  }

  let pt_ = 0;
  function step(dt0, eye) {
    const dt = dt0 * S.slow; m.t += dt; clock += dt; DT = dt; lastEye = eye; if (!started) { S.loop = null; standing(0); }
    if (S.want && S.seg && (S.seg.wait || S.seg.ready)) { S.seg = null; S.Q = []; } else if (S.want && S.seg && S.seg.act) { S.seg = null; S.Q = []; pack.visible = cig.visible = lighter.visible = flame.visible = false; fade(.35); } next(); started = true;
    let s = S.seg, spd = 0, cName = null, lp = false, offX = 0, offZ = 0, info = null; const sz = m.o.size || 1;
    const drive = (v, turn) => { spd = v; m.yaw += turn * dt; m.x += Math.sin(m.yaw) * v * dt; m.z += Math.cos(m.yaw) * v * dt; }, bend = a => Math.atan2(Math.sin(a), Math.cos(a));
const circle = v => { const dx = m.x - CX, dz = m.z - CZ, d = Math.hypot(dx, dz), along = Math.atan2(dz, -dx) + clamp((d - R0) * .9, -.9, .9); drive(v, clamp(bend(along - m.yaw) * 3 + v / R0, -2.2, 2.2)); };   // round a ring, its middle on his left
    if (s && s.wait) { S.t += dt; if (S.t >= s.wait) { S.seg = null; next(); s = S.seg; } }
    if (s && s.ready) { if (S.ak > .97 && S.load < 0) { S.seg = null; next(); s = S.seg; } }
    if (s && s.goto) {   // walks to a place and turns to face as he should
      const T = s.goto, dx = T.x - m.x, dz = T.z - m.z, d = Math.hypot(dx, dz), c = clips.walkStd; S.t += dt; if (!s.there && d < .10) { s.there = 1; fade(.3); }
      if (!s.there) { const a = bend(Math.atan2(dx, dz) - m.yaw), v = c.far / c.dur * clamp(1.3 - Math.abs(a), .15, 1) * smooth(0, .35, d + .12); drive(v, clamp(a * 5, -3.2, 3.2)); cName = 'walkStd'; lp = true; s.p = (s.p || 0) + v * dt / c.far * c.dur; info = s.p; } else { const a = bend(T.yaw - m.yaw); m.yaw += clamp(a, -dt * 3, dt * 3); if (Math.abs(a) < .03) { S.seg = null; next(); s = S.seg; } }
    } else if (s && s.face) { const a = bend(Math.atan2(eye.x - m.x, eye.z - m.z) - m.yaw); if (!s.k) { s.k = Math.abs(a) > .9 && S.post === 'stand' ? (a > 0 ? 'turnL' : 'turnR') : 1; S.t = 0; fade(.2); }
      if (s.k === 1) { m.yaw += clamp(a, -dt * 1.8, dt * 1.8); if (Math.abs(a) < .05 || S.post === 'prone' && Math.abs(a) < .5) { S.seg = null; next(); s = S.seg; } }
      else { S.t += dt * 1.2; cName = s.k; info = S.t; if (S.t >= clips[s.k].dur) { const w = s.k === 'turnL' ? Math.PI / 2 : -Math.PI / 2; fade(.2); m.yaw += w; moved(0, 0, w); s.k = null; cName = null; } } }
    if (s && s.c && s === S.seg) {
      const c = clips[s.c], t1 = s.t1 ?? c.dur; S.t += dt * (s.rate || 1);
      if (S.t >= t1) {   // done: he stands where the recording has brought him
        hipsAt(c, t1, v1); hipsAt(c, s.t0 || 0, v2); sample(c, t1, false); fade(s.keep ? 0.01 : .28); const dx = (v1.x - v2.x), dz = (v1.z - v2.z), cy = Math.cos(m.yaw), sy = Math.sin(m.yaw); snap.p.set(B[0].position.x, B[0].position.y, B[0].position.z); m.x += (cy * dx + sy * dz) * sz; m.z += (-sy * dx + cy * dz) * sz; moved(dx, dz, 0); if (s.end) s.end(); if (s.keep) S.last = [s.c, t1]; if (s.act) { pack.visible = cig.visible = lighter.visible = flame.visible = false; } if (s.slide) S.slide = 2.6; S.seg = null; const L = S.loop; next(); if (S.loop === L && !S.seg) S.loopT = 0; s = S.seg; if (s && s.c) { info = s.t0 || 0; } }
      if (s && s.c) { cName = s.c; info = S.t; hipsAt(clips[cName], s.t0 || 0, v2); offX = v2.x; offZ = v2.z; }
    }
    if (S.slide > .05) { drive(S.slide, 0); S.slide *= Math.exp(-dt * 6); }
    if (s && s.draw) { S.gt += dt / 1.85; if (S.gt >= 1) { S.gun = s.draw > 0 ? 'hand' : 'sling'; hk = 1; hn = 'low'; S.seg = null; } }
    if (s && s.lean) { S.gt += dt / 1.25; if (S.gt >= 1) { S.gun = s.lean > 0 ? 'laid' : 'hand'; hk = 1; hn = 'low'; S.seg = null; } }
    if (!cName && !(s && (s.goto || s.face === 1 && s.k === 1))) {   // nothing special: the thing he goes on doing, or how he waits
      const L = S.loop; if (L) { const c = clips[L.c], r = (L.rate || 1) * (L.go ? lerp(.25, 1, smooth(0, .55, L.age = (L.age || 0) + dt)) : 1); if (L.go) circle(c.far / c.dur * r * sz); S.loopT = (S.loopT || 0) + dt * r; cName = L.c; lp = true; info = S.loopT; } else if (S.post === 'down') { if (S.last) { cName = S.last[0]; info = S.last[1]; } } else { const c = idleOf(); if (c) { cName = c; lp = true; info = m.t; } }
    } else if (!cName) { const c = idleOf(); if (c) { cName = c; lp = true; info = m.t; } }
    S.shown = cName || 'stand'; if (S.gun === 'hand' && S.post === 'prone' && S.load >= 0 && !S.seg) { cName = 'rifProneLoad'; info = S.load * 1.5; lp = false; } else if (S.post === 'prone' && S.fire >= 0 && S.fire < .8 && !S.seg && !S.loop && S.gun === 'hand') { cName = 'rifProneFire'; info = S.fire; lp = false; }
    if (S.shown !== cName && cName) S.shown = cName;
    // ---- his body
    if (cName) { const c = clips[cName], f = sample(c, info, lp); const far = lp && (S.loop?.go || s?.goto) ? c.far * f / (c.n - 1) : 0, side = far ? c.side * f / (c.n - 1) : 0; if (lp || S.post === 'down' && !s) { offX = c.p[0]; offZ = c.p[2]; if (S.post === 'down' && !S.loop) { offX = c.p[(c.n - 1) * 3]; offZ = c.p[(c.n - 1) * 3 + 2]; } } else if (!s) { offX = c.p[0]; offZ = c.p[2]; } B[0].position.set(REST[0].x + v1.x - offX - side, v1.y, REST[0].z + v1.z - offZ - far); } else standing(m.t);
    const leans = s && s.lean ? s : null, gun = S.gun === 'hand' && !leans, still = !cName && !(s && s.c);
    if (snap.k < 1) { snap.k = Math.min(1, snap.k + dt / snap.T); const w = smooth(0, 1, snap.k); B.forEach((b, i) => b.quaternion.slerpQuaternions(snap.q[i], b.quaternion.clone(), w)); B[0].position.lerpVectors(snap.p, B[0].position.clone(), w); }
    g.position.set(m.x, groundAt(m.x, m.z), m.z); g.rotation.y = m.yaw; g.updateMatrixWorld(true);
    // ---- aiming: he turns side on, his head comes down to the stock
    S.ak = clamp(S.ak + (S.aim && S.load < 0 && !(s && s.c) ? 1 : -1) * dt / .38, 0, 1); const ak = smooth(0, 1, S.ak); if (S.fire >= 0) { S.fire += dt; if (S.fire > .9) S.fire = -1; }
    if (ak > 0) { const k = S.post === 'prone' ? 0 : S.post === 'kneel' ? -.20 : -.62, jolt = S.fire >= 0 ? .035 * Math.exp(-S.fire * 11) : 0; for (const [n, w] of [['Spine', .35], ['Spine1', .35], ['Spine2', .3]]) { const b = B[BIX[n]]; b.quaternion.premultiply(q1.setFromAxisAngle(UP, k * w * ak)); b.quaternion.multiply(q1.setFromAxisAngle(V(1, 0, 0), (S.post === 'prone' ? 0 : .055) * ak - jolt * w)); } }
    // ---- the rifle and his hands
    const draws = s && s.draw ? s : null, rl = S.load >= 0; m.slung.forEach(o => { o.visible = S.gun === 'sling' && !draws; }); rifle.visible = gun || !!draws || !!S.drop || !!leans || S.gun === 'laid';
    const armsFree = !gun && !draws && !leans, leaned = o => { M1.copy(g.matrixWorld).invert().multiply(LEAN); M1.decompose(o.p, o.q, v1); return o; };
    if (draws) {   // the rifle comes off the shoulder, round his right side and into both hands. Mixamo has nothing for a slung rifle, so this one is made by hand
      const u = draws.draw > 0 ? S.gt : 1 - S.gt, a = slungAt({ p: V(), q: Qt() }), b = { p: V(-.345, 1.18, .10), q: aimed(V(-.10, .98, .16), V(.10, -.1, -1), Qt()) }, c = { p: V(-.150, 1.15, .355), q: aimed(V(.30, .90, .30), V(-.30, .30, -.90), Qt()) }, d = holdAt('low', { p: V(), q: Qt() }); const KEY = [[.16, a], [.42, b], [.66, c], [1, d]]; let i = 0; while (i < 2 && u > KEY[i + 1][0]) i++; const [t0, A] = KEY[i], [t1, E] = KEY[i + 1], w = smooth(0, 1, clamp((u - t0) / (t1 - t0), 0, 1)), w2 = lerp(clamp((u - t0) / (t1 - t0), 0, 1), w, .5); hold.p.lerpVectors(A.p, E.p, w2); hold.q.slerpQuaternions(A.q, E.q, w2); RM.compose(hold.p, hold.q, V(1, 1, 1));
      const R1 = mixH(gripSling(), gripTop(), smooth(.14, .34, u)), R2 = mixH(R1, gripR(), smooth(.66, .84, u)); hand('Right', R2, draws.draw > 0 && snap.k < 1 ? smooth(0, 1, snap.k) : 1); hand('Left', mixH(hang('Left'), gripL(), smooth(.38, .66, u))); if (u > .75) onStock(); else fist(B, 'Right', [.8, 1.1, .7], .5); if (u > .6) onFore(); else relaxed('Left');
    } else if (gun) {
      const L = S.loop, ph = s && s.c === 'rifKneelProne' ? 'line' : null; let n = rl && S.post !== 'prone' ? 'low' : S.aim || S.ak > .5 ? 'aim' : ph || (s && s.hold) || (L && L.hold) || (S.post === 'prone' || s && s.one ? 'line' : S.post === 'crouch' || L && /^crouch/.test(L.c) ? 'crouch' : S.post === 'kneel' || s && /^rifKneel/.test(s.c || '') ? 'crouch' : L && /jog|sprint|runT/.test(L.c) ? 'port' : 'low');
      if (n !== hn) { if (hn) { was.p.copy(hold.p); was.q.copy(hold.q); hk = 0; } hn = n; } hk = Math.min(1, hk + dt / .34); holdAt(n, hold); if (hk < 1) { const w = smooth(0, 1, hk); hold.p.lerpVectors(was.p, hold.p.clone(), w); hold.q.slerpQuaternions(was.q, hold.q.clone(), w); } if (S.pick > 0) S.pick -= dt;
      RM.compose(hold.p, hold.q, V(1, 1, 1)); let wl = 1, wr = 1, HR = gripR();
      if (s && s.one) { const u = S.t / clips[s.c].dur; wl = 1 - smooth(.06, .2, u) * (1 - smooth(.78, .95, u)); }   // his left hand goes down to take his weight
      if (rl) { const T = S.post === 'prone' ? clips.rifProneLoad.dur / 1.5 : 2.7, t = S.load; S.load += dt; clip.visible = false;
        if (S.post === 'prone') { const u = t / T; wr = 1 - smooth(.04, .14, u) * (1 - smooth(.84, .96, u)); clip.visible = u > .3 && u < .62; }
        else { inG(B[BIX.Hips], M1); const pouch = { p: V(-.150, .10, .185).applyMatrix4(M1), F: V(.45, -.75, .1).normalize(), N: V(-.5, -.2, .8).normalize(), pole: V(-1, -.2, -.5) }, F = dir(.30, -.42, .85), N = dir(.35, .88, .30), top = { p: at(-.022, .118, -.085), F, N, pole: V(-.9, -.1, -.2) }, dn = { ...top, p: at(-.020, .092, -.080) };
          const seq = [[.25, HR], [.75, pouch], [.95, pouch], [1.40, top], [1.62, dn], [1.82, top], [2.25, HR], [9, HR]]; let i = 0; while (i < seq.length - 2 && t > seq[i + 1][0]) i++; HR = t < seq[0][0] ? HR : mixH(seq[i][1], seq[i + 1][1], smooth(seq[i][0], seq[i + 1][0], t)); clip.visible = t > .9 && t < 1.62; }
        if (t > (S.post === 'prone' ? T * .6 : 1.6) && !S.fed) { S.fed = 1; sfx('clip'); } if (S.load >= T - .02) { S.load = -1; S.fed = 0; S.ammo = 8; clip.visible = false; } }
      hand('Left', gripL(), wl); hand('Right', HR, wr); if (wr > .5 && !(rl && S.load > .3 && S.load < 2.2)) onStock(); else fist(B, 'Right', [.5, .7, .5], .5); if (wl > .5) onFore(); else relaxed('Left', .12);
      if (clip.visible) { inG(B[BIX.RightHand], M1); clip.position.copy(REST[BIX.RightHandIndex2]).sub(REST[BIX.RightHand]).multiplyScalar(1.05).applyMatrix4(M1); clip.quaternion.copy(hold.q); }
    } else if (leans) {   // bends and stands it against the crate, or takes it up again
      const u = leans.lean > 0 ? S.gt : 1 - S.gt, bd = Math.sin(Math.PI * smooth(0, 1, clamp(u * 1.05, 0, 1))); for (const [n, w] of [['Spine', .54], ['Spine1', .44]]) B[BIX[n]].quaternion.multiply(q1.setFromAxisAngle(V(1, 0, 0), w * bd)); g.updateMatrixWorld(true); const a = holdAt('low', { p: V(), q: Qt() }), b = leaned({ p: V(), q: Qt() }), w = smooth(.05, .62, u); hold.p.lerpVectors(a.p, b.p, w); hold.q.slerpQuaternions(a.q, b.q, w); RM.compose(hold.p, hold.q, V(1, 1, 1));
      { inG(B[BIX.RightArm], M1); const sp = V().setFromMatrixPosition(M1), t = mixH(gripR(), gripTop(), smooth(.06, .30, u)).p.sub(sp), over = t.length() - .50; if (over > 0) { hold.p.addScaledVector(t.normalize(), -over * (1 - smooth(.88, 1, w))); RM.compose(hold.p, hold.q, V(1, 1, 1)); } }   // never further off than his arm
      hand('Left', mixH(gripL(), hang('Left'), smooth(.10, .40, u))); hand('Right', mixH(mixH(gripR(), gripTop(), smooth(.06, .30, u)), hang('Right'), smooth(.64, .96, u))); if (u < .7) fist(B, 'Right', [.75, 1.05, .6], .5); else relaxed('Right'); if (u < .2) onFore(); else relaxed('Left');
    } else if (S.gun === 'laid') leaned(hold); else if (S.drop) { const D = S.drop; D.t += dt; D.vy -= 9.8 * dt; D.p.y += D.vy * dt; const gy = groundAt(D.p.x, D.p.z) + .035; const e = V(1, 0, 0).applyQuaternion(D.q); if (D.p.y > gy) D.q.premultiply(q1.setFromAxisAngle(e, dt * 2.2)); if (D.p.y <= gy) { D.p.y = gy; D.vy *= -.2; const f = V(0, 0, 1).applyQuaternion(D.q); f.y = 0; f.normalize(); aimed(UP.clone().multiplyScalar(.02).add(f), V().crossVectors(f, UP), q2); D.q.slerp(q2, 1 - Math.exp(-dt * 14)); }
      if (S.post === 'stand' && !(s && s.c)) { S.drop = null; S.gun = 'hand'; hn = 'low'; hk = 1; } else { M1.copy(g.matrixWorld).invert().multiply(M2.compose(D.p, D.q, V(sz, sz, sz))); M1.decompose(hold.p, hold.q, v1); } }
    rifle.position.copy(hold.p); rifle.quaternion.copy(hold.q); rifle.scale.setScalar(1);
    if (S.gun === 'laid' && still && !leans) { hand('Right', hang('Right'), snap.k < 1 ? smooth(0, 1, snap.k) : 1); }
    if (armsFree) { relaxed('Left', cName === 'push' || /push|burp|crawl|getUp/.test(cName || '') ? .04 : .28); relaxed('Right', /push|burp|crawl|getUp|salute/.test(cName || '') ? .04 : .28);
      if (still || (S.gun === 'sling' && cName === 'walkStd')) { const w = snap.k < 1 ? smooth(0, 1, snap.k) : 1; if (S.gun === 'sling') { hand('Right', gripSling(), w); fist(B, 'Right', [1, 1.3, .8], .6); } if (still) hand('Left', hang('Left'), w); } }
    if (s && s.act) s.act(S.t, dt); cup.visible = cName === 'sitDrink';  if (cup.visible) { fist(B, 'Right', [.7, .9, .6], .5); }
    flash.visible = S.fire >= 0 && S.fire < .055; if (flash.visible) { flash.position.copy(at(0, .004, .86)); flash.scale.setScalar(.34 + .12 * Math.random()); flash.material.rotation = Math.random() * 6; }
    // ---- his head: on the sights, on you, or as recorded
    const T_ = still || (!s && !S.loop && ['stand', 'crouch', 'kneel', 'prone'].includes(S.post)); let ty = 0, tp = 0, w = 0; if (T_ && eye) { const dx = eye.x - m.x, dz = eye.z - m.z, d = Math.hypot(dx, dz), a = bend(Math.atan2(dx, dz) - m.yaw); if (d < 9 && Math.abs(a) < 1.9) { ty = clamp(a, -1.1, 1.1); inG(B[BIX.Head], M1); tp = clamp(-Math.atan2(eye.y - groundAt(m.x, m.z) - M1.elements[13] * sz, d), -.6, .4); } w = 1; }
    m.hy = lerp(m.hy, ty, 1 - Math.exp(-dt * 4.5)); m.hp = lerp(m.hp, tp, 1 - Math.exp(-dt * 4.5)); m.hw = lerp(m.hw ?? 1, w, 1 - Math.exp(-dt * 6)); if (m.hw > .01) headTo(m.hy, m.hp, 0, m.hw * (1 - ak)); if (ak > 0) headTo(.02, S.post === 'prone' ? .02 : .10, .16, ak);
    // ---- smoke and brass
    for (const p of puffs) if (p.t < p.life) { p.t += dt; const a = p.t / p.life; p.v.multiplyScalar(Math.exp(-dt * 1.8)); p.p.addScaledVector(p.v, dt); p.p.y += dt * .10; p.s.position.copy(p.p); p.s.scale.setScalar(p.size * (1 + a * 5)); p.s.material.opacity = .8 * (1 - a) * Math.min(1, a * 10); p.s.material.color.setScalar(K.light()); if (a >= 1) p.s.visible = false; }
    for (const b of brass) if (b.t < 6) { b.t += dt; b.v.y -= 9.8 * dt; b.o.position.addScaledVector(b.v, dt); const y = groundAt(b.o.position.x, b.o.position.z) + .008; if (b.o.position.y < y) { b.o.position.y = y; b.v.set(b.v.x * .3, -b.v.y * .3, b.v.z * .3); b.w.multiplyScalar(.3); } b.o.rotation.x += b.w.x * dt; b.o.rotation.z += b.w.z * dt; if (b.t >= 6) b.o.visible = false; }
    // his boots, when he goes anywhere
    if (spd > .4 && S.loop?.c !== 'crawl') { const c = clips[cName]; const ph = lp && c ? (info / c.dur * 2) % 1 : 1; if (ph < pt_) footfall(m.x, m.z, spd); pt_ = ph; }
  }
  return { cmd, step, S, clips, NAMES, get now() { return S.name; }, get rec() { const s = S.seg; return s && (s.draw || s.lean) || S.load >= 0 && S.post !== 'prone' ? 'made by hand' : NAMES[S.shown] || (S.shown === 'stand' ? 'standing' : S.shown); }, home: HOME };
}
