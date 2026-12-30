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

import { UNSLING, BODY, makeStrap, swing } from './sling.js';

export function makeActor(K, m, MV) {
  const { THREE, BN, BIX, REST, reach, fist, play, CL, clamp, lerp, smooth, V, W, WQ, scene, groundAt, rifleG, gearMat, movers, sfx, step: footfall } = K, B = m.B, g = m.g, KP = MV.h.bones.map(n => BIX[n]), NK = KP.length;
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
  const S = { post: 'stand', kn: 'rif', gun: 'sling', gt: 0, aim: false, ak: 0, loop: null, Q: [], seg: null, t: 0, want: null, fire: -1, load: -1, ammo: 8, name: 'stand', slow: 1, drop: null, ov: 0, ly: 0, lp: 0, held: 0, scrub: null, take: 1, crawlK: 0 };
  const HOME = { x: m.x, z: m.z, yaw: m.yaw }, R0 = 3.4, CX = HOME.x + Math.sin(HOME.yaw + Math.PI / 2) * R0, CZ = HOME.z + Math.cos(HOME.yaw + Math.PI / 2) * R0, SEAT = K.seat;
  const snap = { q: BN.map(() => Qt()), p: V(), k: 1, T: .3 }; let started = false, faceT = null, lastEye = null;
  const REP = { stand: [], crouch: [], kneel: [], prone: [], sit: [], down: [] };
  const C = (c, o = {}) => ({ c, ...o }), end = post => () => { S.post = post; };
  // the way from one stance to another
  function way(to) {
    const f = S.post, gun = S.gun === 'hand', dn = () => gun ? C('rifKneelDn', { rate: 1.3, end: () => { S.post = 'kneel'; S.kn = 'rif'; } }) : C('kneelDown', { rate: 1.5, end: () => { S.post = 'kneel'; S.kn = 'two'; } }), up = () => gun || S.kn === 'rif' ? C('rifKneelUp', { rate: 1.2, end: end('stand') }) : C('kneelUp', { rate: 1.5, end: end('stand') });
    const toProne = C('rifKneelProne', { rate: 1.35, one: 1, fade: .4, end: end('prone') }), offGround = C('getUp', { t0: 2.15, t1: 6.2, rate: 2, fade: .5, end: end('stand') }), knee = () => C('rifProneKneel', { rate: 1.3, one: 1, end: () => { S.post = 'kneel'; S.kn = 'rif'; } });
    if (f === to) return []; if (f === 'sit') return [C('sitUp', { end: end('stand') }), ...rest('stand', to)]; if (f === 'down') return [V(0, 0, 1).applyQuaternion(B[0].quaternion).y > .2 ? C('situpOut', { fade: .6, end: end('stand') }) : offGround, ...rest('stand', to)];
    if (f === 'stand') return to === 'crouch' ? [gun ? C('rifCrouch', { end: end('crouch') }) : C('crouchDown', { end: end('crouch') })] : to === 'kneel' ? [dn()] : to === 'prone' ? [gun ? dn() : C('rifKneelDn', { rate: 1.3, end: () => { S.post = 'kneel'; S.kn = 'rif'; } }), toProne] : [];
    if (f === 'crouch') return to === 'stand' ? [gun ? C('rifCrouch', { rev: 1, end: end('stand') }) : C('crouchUp', { end: end('stand') })] : to === 'kneel' ? [{ do: () => { S.post = 'kneel'; S.kn = gun ? 'rif' : 'two'; fade(.5); } }] : [{ do: () => { S.post = 'kneel'; S.kn = 'rif'; fade(.4); } }, toProne];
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
    draw: () => [...afoot(), ...draw()], stow: () => [...afoot(), ...(S.gun === 'laid' ? [...way('stand'), { goto: RACK }, { lean: -1 }, { draw: -1 }] : stow())], aim: () => S.aim ? [{ aim: false }] : [{ loop: null }, ...(['down', 'sit'].includes(S.post) ? way('stand') : []), ...draw(), { face: 1 }, { aim: true }],
    fire: () => [...(S.aim ? [] : PLAN.aim()), { ready: 1 }, S.ammo > 0 ? { do: fire } : { do: load }], reload: () => [{ loop: null }, ...(['down', 'sit'].includes(S.post) ? way('stand') : []), ...draw(), { do: load }],
    walk: () => go('walkStd'), jog: () => go('jog'), sprint: () => go('sprint', { hold: 'port' }), twalk: () => go('walkTired'), trun: () => go('runTired', { hold: 'port' }), limp: () => [...stow(), ...go('limp')], limparm: () => [...stow(), ...go('limpArm')],
    cwalk: () => [{ aim: false }, ...way('crouch'), loop('crouchWalk', { go: 1 })], crun: () => [{ aim: false }, ...draw(), ...way('stand'), loop('crouchRun', { go: 1, hold: 'crouch' })], crawl: () => [{ aim: false }, ...way('prone'), loop('crawl', { go: 1, rate: 1.6 })],
    jump: () => [...go('jog', { hold: 'port' }), { wait: 1.3 }, C('jump', { hold: 'port', fade: .12, turn: 0 }), { wait: .7 }, { loop: null }, { face: 1 }], dive: () => [...go('sprint', { hold: 'port' }), { wait: 1.1 }, C('dive', { t1: .9, hold: 'port', fade: .1, slide: 1, end: end('prone') }), { loop: null }, { do: () => fade(.32) }],
    salute: () => [...stow(), ...way('stand'), { loop: null }, { face: 1 }, C('salute')], smoke: () => [...stow(), ...way('stand'), { loop: null }, C('smoke', { t1: 12.9, act: smoking })], talk: () => [...stow(), ...way('stand'), { loop: null }, { face: 1 }, C('talk')], shift: () => [...stow(), ...way('stand'), loop('shift')],
    sit: () => sit('sitRest'), drink: () => sit('sitDrink'), laugh: () => sit('sitLaugh'),
    jack: () => pt('jack'), push: () => pt('push'), situp: () => pt('situp'), burp: () => pt('burp'), squat: () => [...setDown(), ...way('stand'), { loop: null }, { goto: SPOT }, loop('squat')],
    hurtleg: () => [...stow(), ...way('stand'), loop('hurtLeg')], wave: () => [...stow(), ...way('stand'), loop('hurtWave')], writhe: () => fall('hurtWrithe'), moan: () => fall('hurtMoan'),
    shotf: () => die('dieFront'), shotb: () => die('dieBack'), shotr: () => die('dieRight'), shoth: () => die('dieHeadF'), up: () => [...way('stand'), { loop: null }] };
  const afoot = () => S.post === 'stand' && S.gun !== 'laid' && S.loop && ['walkStd', 'walkTired'].includes(S.loop.c) ? [] : [{ loop: null }];   // the rifle comes off or goes on without his stopping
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
  const armed = () => S.gun === 'hand', idleOf = () => S.post === 'crouch' ? (armed() ? 'rifCrouch' : 'crouch') : S.post === 'kneel' ? (armed() ? 'rifKneel' : 'kneel') : S.post === 'prone' ? 'rifProne' : S.post === 'sit' ? 'sitRest' : null;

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
      else if (s.draw) { if (S.gun === 'dropped' && S.post === 'stand') { S.gun = 'hand'; S.drop = null; } if (s.draw > 0 ? S.gun === 'hand' : S.gun === 'sling') continue; S.seg = s; S.gt = 0; s.from = S.gun === 'hand'; if (s.from) { was.p.copy(hold.p); was.q.copy(hold.q); } if (s.draw > 0) fade(.25); return; }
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
  const aimed = (fw, up, o) => { const f = W().copy(fw).normalize(), x = W().crossVectors(up, f).normalize(); return o.setFromRotationMatrix(M1.makeBasis(x, W().crossVectors(f, x), f)); };
  const GRIP = V(-.030, -.058, -.062), byGrip = (p, o) => { o.p.copy(GRIP).applyQuaternion(o.q).multiplyScalar(-1).add(p); };
  let spin = 0; const turned = v => spin ? v.applyAxisAngle(UP, spin) : v;
  function holdAt(n, o) {
    spin = 0; if (S.shown === 'turnL' || S.shown === 'turnR') { const f = W(0, 0, 1).applyQuaternion(B[0].quaternion); spin = Math.atan2(f.x, f.z); }
    inG(B[BIX.Spine2], M1); chest.setFromMatrixPosition(M1); cq.setFromRotationMatrix(M1); const cp = (x, y, z) => W(x, y, z).applyQuaternion(cq).add(chest);
    if (n === 'port') { aimed(W(.60, .66, .46).applyQuaternion(cq), W(-.35, .55, -.55).applyQuaternion(cq), o.q); byGrip(cp(-.165, -.225, .300), o); o.l = .235; }
    else if (n === 'live') fromHands(o);
    else if (n === 'one') { const u = S.t / clips[S.seg.c].dur, k = smooth(.12, .88, S.seg.c === 'rifKneelProne' ? u : 1 - u); o.p.lerpVectors(RAM.p, RPR.p, k).applyQuaternion(cq).add(chest); o.q.slerpQuaternions(RAM.r, RPR.r, k).premultiply(cq); o.l = lerp(RAM.l, RPR.l, k); }
    else { const P = S.post === 'prone' ? RPR : S.post === 'kneel' ? RAM : S.post === 'crouch' ? RCR : RID, k = smooth(0, 1, S.ak), kick = S.fire >= 0 ? Math.exp(-S.fire * 13) * Math.min(1, S.fire * 60) : 0; o.p.copy(P.p).applyQuaternion(cq).add(chest); o.q.copy(P.r).premultiply(cq); o.l = P.l;
      if (k > 0 && S.post !== 'prone') { inG(B[BIX.RightArm], M1); sh.setFromMatrixPosition(M1); aimed(W(0, 0, 1), W(-.05, 1, 0), q2); const b = W(.066, .020, .046).add(sh).sub(W(0, -.080, -.335).applyQuaternion(q2)); o.p.lerp(b, k); o.p.y += .05 * Math.sin(Math.PI * k); o.q.slerp(q2, k); o.l = lerp(o.l, .215, k); }   // aiming: the butt in the hollow of his shoulder, the barrel level
      if (kick) { o.p.addScaledVector(W(0, 0, 1).applyQuaternion(o.q), -.032 * kick); o.q.multiply(q1.setFromAxisAngle(W(1, 0, 0), -.035 * kick)); } }
    if (S.post === 'prone' && !S.seg && S.loop?.c !== 'crawl') { const d = W(0, 0, 1).applyQuaternion(o.q), a = Math.asin(d.y) * .85, r = q1.setFromAxisAngle(W(d.z, 0, -d.x).normalize(), a), c = W(-.026, -.052, -.062).applyQuaternion(o.q).add(o.p); o.p.sub(c).applyQuaternion(r).add(c); o.q.premultiply(r); }   // lying, the barrel is level
    return o;
  }
  const slungAt = o => { inG(B[BIX.Spine2], M1); o.q.setFromRotationMatrix(M2.makeBasis(W(1, 0, 0), W(0, -.05, -1).normalize(), W(0, 1, -.05).normalize())); o.p.set(-.218, 1.15, -.125).sub(REST[BIX.Spine2]).applyMatrix4(M1); o.q.premultiply(cq.setFromRotationMatrix(M1)); return o; };
  // where each hand goes on the rifle: the wrist, the way the fingers point, the way the back of the hand faces, where the elbow hangs. Worked out for your own hands in main.js
  const RM = new THREE.Matrix4(), at = (x, y, z) => W(x, y, z).applyMatrix4(RM), dir = (x, y, z) => W(x, y, z).applyQuaternion(hold.q).normalize();
  const gripR = () => { const F = dir(.24, -.26, .93), N = dir(.95, .02, -.24); return grip(at(-.030, -.058, -.062).addScaledVector(F, -.082).addScaledVector(N, -.022), F, N, W(-.75, -.65, -.1)); }, gripL = () => { const F = dir(-.62, .34, .70), N = dir(.12, .93, -.34); return grip(at(.004, -.046, clamp(hold.l ?? .235, .17, .36)).addScaledVector(F, -.080).addScaledVector(N, -.026), F, N, W(.10, -1, -.05)); };
  // ---- the rifle where the recorded hands have it: the grip in the right palm, the wood lying along to the left, the top up between his thumbs
  const palmOf = (s, o) => { inG(B[BIX[s + 'Hand']], M1); return o.copy(REST[BIX[s + 'HandMiddle1']]).sub(REST[BIX[s + 'Hand']]).multiplyScalar(.80).addScaledVector(K.HANDS[s].n, .030).applyMatrix4(M1); }, pR = V(), pL = V();
  function fromHands(o) {
    palmOf('Right', pR); palmOf('Left', pL); const f = W().subVectors(pL, pR), len = f.length(); f.normalize(); inG(B[BIX.RightHand], M1); const u = W(0, 1, 0).multiplyScalar(1.0).addScaledVector(W().copy(K.HANDS.Right.f).transformDirection(M1), 0);
    // the line from palm to palm is not quite the line of the barrel: the grip lies lower and to the side
    const l = clamp(len, .22, .46), a = W(.034, .012 + .010, l).normalize(); aimed(f, u, o.q); o.q.multiply(q1.setFromUnitVectors(a, W(0, 0, 1))); o.p.set(-.026, -.052, -.062).applyQuaternion(o.q).multiplyScalar(-1).add(pR); o.l = clamp(l - .062, .17, .27); return o; }
  // the poses all this hangs on, out of the recordings: standing with a rifle, crouched with one, and aiming
  const ARMS = ['Left', 'Right'].flatMap(a => ['Shoulder', 'Arm', 'ForeArm', 'Twist', 'Hand'].map(n => BIX[a + n])), grab = (n, k) => { const c = clips[n], P = { q: {}, p: V(), r: Qt(), l: .2, y: 0 }, o = { p: V(), q: Qt(), l: 0 }; sample(c, k * c.dur, false); P.y = v1.y; for (const j of KP) P.q[j] = B[j].quaternion.clone(); g.updateMatrixWorld(true); fromHands(o); P.l = o.l; inG(B[BIX.Spine2], M1); q2.setFromRotationMatrix(M1).invert(); P.p.copy(o.p).sub(v2.setFromMatrixPosition(M1)).applyQuaternion(q2); P.r.copy(o.q).premultiply(q2); return P; };
  const RID = grab('rifKneelDn', 0), RCR = grab('rifCrouch', 1), RAM = grab('rifKneel', .2), RPR = grab('rifProne', 0), wear = (P, L, w) => { for (const j of L) B[j].quaternion.slerp(P.q[j], w); };
  const breathe = t => { const a = Math.sin(t * 1.35), b = Math.sin(t * .47 + 1); add(B[BIX.Spine1], q1.setFromAxisAngle(W(1, 0, 0), -.010 * a)); add(B[BIX.Spine2], q1.setFromAxisAngle(W(0, 1, 0), .012 * b)); for (const k of ['Left', 'Right']) add(B[BIX[k + 'Shoulder']], q1.setFromAxisAngle(W(0, 0, 1), (k === 'Left' ? 1 : -1) * .014 * a)); };
  // ---- the swing. Places are given as on the man standing at rest, and ride on his chest
  const HOOK = [1.05, 1.35, .85], FK = [0, 0, 0], fk = (a, b, c) => { FK[0] = a; FK[1] = b; FK[2] = c; return FK; }, endHold = () => S.post === 'crouch' || S.post === 'kneel' ? 'crouch' : 'low', C0 = REST[BIX.Spine2], onChest = (x, y, z) => { inG(B[BIX.Spine2], M1); return W(x - C0.x, y - C0.y, z - C0.z).applyMatrix4(M1); }, A_ = { p: V(), q: Qt() }, E_ = { p: V(), q: Qt() };
  function swingAt(u, d, o) {
    const T = UNSLING; slungAt(A_); const lift = smooth(0, T.LIFT, u), k = clamp((u - T.LIFT) / (T.CATCH - T.LIFT), 0, 1), up = d.draw > 0 ? 1 : .35, side = W(1, 0, 0).applyQuaternion(A_.q);
    A_.p.add(onChest(-.012, .055, .06).sub(onChest(0, 0, 0)).multiplyScalar(lift)); A_.q.premultiply(q1.setFromAxisAngle(side, .20 * lift)); if (u <= T.LIFT) { o.p.copy(A_.p); o.q.copy(A_.q); }
    else { holdAt(endHold(), E_); const c = onChest(T.mid[0], C0.y + T.mid[1], C0.z + T.mid[2]), s = swing(k, .5, 1.1); c.multiplyScalar(2).addScaledVector(A_.p, -.5).addScaledVector(E_.p, -.5);   // a bow through the outermost place
      o.p.copy(A_.p).multiplyScalar((1 - s) * (1 - s)).addScaledVector(c, 2 * s * (1 - s)).addScaledVector(E_.p, s * s); o.q.slerpQuaternions(A_.q, E_.q, swing(k, .35, 1.25)).multiply(q1.setFromAxisAngle(W(0, 0, 1), T.roll * Math.sin(Math.PI * k)));
      if (k >= 1) { const t = (u - T.CATCH) * T.dur, e = t * Math.exp(-t * 17) * up * (1 - smooth(.90, 1, u)); o.p.addScaledVector(c.subVectors(E_.p, c).multiplyScalar(2 * 1.1 / ((T.CATCH - T.LIFT) * T.dur)), e * .55); o.p.y -= .75 * e; o.q.premultiply(q1.setFromAxisAngle(W(1, 0, 0).applyQuaternion(E_.q), 2.6 * e)); } }   // it lands with its weight, and the arms take it
    if (d.from && S.gt < .24 && S.scrub == null) { const w = smooth(0, .24, S.gt); o.p.lerpVectors(was.p, W().copy(o.p), w); o.q.slerpQuaternions(was.q, WQ(o.q), w); } return o; }
  const SH = [[0, -.212, 1.262, .196], [.13, -.225, 1.285, .240], [.24, -.290, 1.300, .262], [.44, -.345, 1.265, .325], [.62, -.245, 1.225, .355], [.74, -.215, 1.165, .345], [1, -.200, 1.130, .335]], shc = [1, 2, 3].map(i => K.curve(...SH.map(a => [a[0], a[i]])));
  const strapHand = u => { const a = gripSling(), k = smooth(.12, .44, u); a.p = onChest(shc[0](u), shc[1](u), shc[2](u)); a.F.lerp(onChest(.34, .30, .88).sub(onChest(0, 0, 0)), k).normalize(); a.N.lerp(onChest(.90, -.10, -.34).sub(onChest(0, 0, 0)), k).normalize(); a.pole.lerp(W(-.9, -.75, -.25), k); return a; };
  // his body goes with it: weight, hips, back, shoulder. The feet stay where they are
  const LG = ['Left', 'Right'].map(s => ({ b: ['UpLeg', 'Leg', 'Foot'].map(n => B[BIX[s + n]]), p: V(), q: Qt(), k: [Qt(), Qt(), Qt()] })), h_ = V(), k_ = V(), a_ = V(), x_ = V(), qa = Qt(), qb = Qt(), add = (b, r) => { inG(b.parent, M1); qa.setFromRotationMatrix(M1); b.quaternion.premultiply(qa).premultiply(r).premultiply(qa.invert()); };
  function body(u, w, feet) {
    const Y = BODY, ax = (x, y, z, a) => q1.setFromAxisAngle(W(x, y, z), a), rot = (n, y, p, r) => { const b = B[BIX[n]]; add(b, ax(0, 1, 0, y)); add(b, ax(1, 0, 0, p)); add(b, ax(0, 0, 1, r)); b.updateWorldMatrix(false, true); };
    if (feet) { for (const l of LG) { inG(l.b[2], M1); l.p.setFromMatrixPosition(M1); l.q.setFromRotationMatrix(M1); } const p = B[0].position; p.x += Y.hx(u) * w * -1; p.y += Math.min(0, Y.hy(u)) * w; p.z += Y.hz(u) * w; B[0].quaternion.premultiply(ax(0, 1, 0, Y.hipYaw(u) * w)); B[0].updateWorldMatrix(false, true);
      for (const l of LG) { const [t, s, f] = l.b, pos = (b, o) => o.setFromMatrixPosition(inG(b, M1)); pos(t, h_); pos(s, k_); pos(f, a_); const l1 = h_.distanceTo(k_), l2 = k_.distanceTo(a_), D = Math.min(h_.distanceTo(l.p), (l1 + l2) * .9995), an = r => Math.acos(clamp((l1 * l1 + l2 * l2 - r * r) / (2 * l1 * l2), -1, 1)); x_.subVectors(k_, h_).cross(v1.subVectors(a_, k_)); if (x_.lengthSq() < 1e-5) x_.set(1, 0, 0).applyQuaternion(B[0].quaternion); x_.normalize();
        add(s, q1.setFromAxisAngle(x_, an(h_.distanceTo(a_)) - an(D))); s.updateWorldMatrix(false, true); pos(f, a_); add(t, q1.setFromUnitVectors(v1.subVectors(a_, h_).normalize(), v2.subVectors(l.p, h_).normalize())); t.updateWorldMatrix(false, true); inG(s, M1); f.quaternion.copy(qa.setFromRotationMatrix(M1).invert().multiply(l.q)); } }
    const hy = feet ? Y.hipYaw(u) : 0, y = (Y.yaw(u) - hy) * w, p = Y.pitch(u) * w, r = Y.tilt(u) * w; rot('Spine', y * .3, p * .35, r * .35); rot('Spine1', y * .35, p * .35, r * .35); rot('Spine2', y * .35, p * .3, r * .3);
    const c = B[BIX.RightShoulder]; add(c, ax(0, 0, 1, -Y.clav(u) * w)); add(c, ax(0, 1, 0, Y.clavF(u) * w)); g.updateMatrixWorld(true); }
  // ---- the strap: over the shoulder when it is slung; then it slips off along the arm, runs over the hand and hangs under the rifle
  const palm = () => { inG(B[BIX.RightHand], M1); return W().copy(REST[BIX.RightHandMiddle1]).sub(REST[BIX.RightHand]).multiplyScalar(.98).addScaledVector(K.HANDS.Right.n, .026).applyMatrix4(M1); };
  const strap = makeStrap(gearMat, g), PIN = [V(), V(), V()], sideV = V(), S_ = { p: V(), q: Qt() }, flat = () => 0; movers.push(strap.mesh);
  function strapStep(dt, draws, eye) {
    const far = eye && Math.hypot(eye.x - m.x, eye.z - m.z) > 25, sl = S.gun === 'sling' && !draws; strap.mesh.visible = !far; m.slung[0].visible = far && sl; if (far) return; if (sl) slungAt(S_); else { S_.p.copy(hold.p); S_.q.copy(hold.q); }
    let k = 0; if (sl || draws) { const u = sl ? 0 : draws.draw > 0 ? S.gt : 1 - S.gt, T = UNSLING, off = smooth(T.LIFT * .75, T.LIFT + .16, u); k = 1 - smooth(T.CATCH - .02, T.CATCH + .10, u);
      const hd = W(shc[0](u), shc[1](u), shc[2](u)).sub(W(...HD0)); const up = sl ? 0 : BODY.clav(u) * .14, h = onChest(-.128, 1.335, .147), t = onChest(-.122, 1.513 + up, -.004 + .02 * smooth(0, T.LIFT, u)), lo = onChest(-.170 + hd.x * .4, 1.115 + hd.y * .5, .104 + hd.z * .5);
      inG(B[BIX.RightArm], M1); const sh = W(-.052, .028, .02).applyMatrix4(M1); inG(B[BIX.RightForeArm], M1); const el = W().setFromMatrixPosition(M1); inG(B[BIX.RightHand], M1); const wr = W().setFromMatrixPosition(M1); const run = smooth(T.LIFT + .02, T.CATCH - .04, u);
      const arm = run < .5 ? W().copy(sh).lerp(el, run * 2) : W().copy(el).lerp(wr, run * 2 - 1); t.lerp(sh, smooth(T.LIFT * .55, T.LIFT + .05, u)); if (u > T.LIFT + .05) t.copy(arm); const rA = W(0, -.166, -.247).applyQuaternion(S_.q).add(S_.p), rZ = W(0, -.058, .408).applyQuaternion(S_.q).add(S_.p);
      h.lerp(palm(), S.held); PIN[1].copy(h).lerp(t, off * (1 - S.held) * .85).lerp(palm(), S.held * off); PIN[0].copy(lo).lerp(W().copy(rA).lerp(PIN[1], .55), off); PIN[2].copy(t).lerp(W().copy(rZ).lerp(PIN[1], .55), off); sideV.copy(onChest(1, .15, 0).sub(onChest(0, 0, 0))); }
    strap.set(S_.p, S_.q, dt, k > 0 ? PIN : null, k, sideV, flat); }
  const HD0 = SH[0].slice(1);
  const gripTop = () => { const F = dir(.62, .34, .70), N = dir(-.12, .93, -.34); return grip(at(-.004, -.040, .330).addScaledVector(F, -.080).addScaledVector(N, -.026), F, N, W(-.8, -.6, -.2)); }, gripSling = () => { const o = onChest(0, 0, 0); return grip(onChest(-.212, 1.262, .196), onChest(.80, .56, -.16).sub(o).normalize(), onChest(.16, .06, -1).sub(o).normalize(), onChest(-.42, -1, -.12).sub(o)); };
  const GR = Array.from({ length: 64 }, () => ({})); let gi = 0; const grip = (p, F, N, pole) => { const o = GR[gi = (gi + 1) % 64]; o.p = p; o.F = F; o.N = N; o.pole = pole; return o; };
  const mixH = (a, b, k) => grip(W().copy(a.p).lerp(b.p, k), W().copy(a.F).lerp(b.F, k).normalize(), W().copy(a.N).lerp(b.N, k).normalize(), W().copy(a.pole).lerp(b.pole, k));
  const arms = s => ['Arm', 'ForeArm', 'Twist', 'Hand'].map(n => B[BIX[s + n]]), keepQ = [0, 0, 0, 0].map(Qt);
  const elbow = { Left: V(), Right: V() }, elbowT = { Left: -9, Right: -9 }; let clock = 0, DT = .016;   // an elbow swings round to where it should hang; it never jumps there
  const elbowOff = A => { inG(A[0], M1); const x = M1.elements[12], y = M1.elements[13], z = M1.elements[14]; inG(A[1], M1); return W(M1.elements[12] - x, M1.elements[13] - y, M1.elements[14] - z).normalize(); };
  function hand(s, h, w = 1) { if (w <= .001) return; const A = arms(s); if (w < 1) A.forEach((b, i) => keepQ[i].copy(b.quaternion)); const low = S.post === 'prone' || (S.seg && S.seg.one); const po = W().copy(h.pole);
    for (let i = 0; i < 6; i++) { reach(B, s, h.p, h.F, h.N, po, g); if (!low) break; inG(A[1], M1); if (M1.elements[13] > .055) break; po.x += s === 'Left' ? .28 : -.28; po.y += .12; }
    const e = elbowOff(A), l = clock - elbowT[s] < 2.5 * DT ? elbow[s] : null; if (l && l.angleTo(e) > .02 && DT > 0) { const k = 1 - Math.exp(-DT * 13), d = W().copy(l).lerp(e, k).normalize(); if (d.lengthSq() > .5) reach(B, s, h.p, h.F, h.N, d, g); elbow[s].copy(elbowOff(A)); } else elbow[s].copy(e); elbowT[s] = clock;
    if (w < 1) A.forEach((b, i) => b.quaternion.slerpQuaternions(keepQ[i], WQ(b.quaternion), w)); }
  const hang = s => { const k = s === 'Left' ? 1 : -1, ln = B[0].position.y - REST[0].y; return { p: V(k * .300, .872 + ln, .060), F: V(k * -.06, -1, .16), N: V(-k, -.04, .16), pole: V(k * .34, -.1, -1) }; };
  const TH = Object.fromEntries(['Left', 'Right'].map(s => [s, V().crossVectors(K.HANDS[s].curl, K.HANDS[s].n).normalize()])), thumb = (s, ...a) => a.forEach((k, i) => B[BIX[`${s}HandThumb${i + 1}`]].quaternion.setFromAxisAngle(TH[s], k));   // the thumb laid over the wood
  const relaxed = (s, k = .3) => fist(B, s, [k, k * 1.35, k * .9], .2), onStock = () => { fist(B, 'Right', [.80, 1.15, .7], .95); const c = K.HANDS.Right.curl; B[BIX.RightHandIndex1].quaternion.setFromAxisAngle(c, S.fire >= 0 && S.fire < .12 ? .55 : .35); B[BIX.RightHandIndex2].quaternion.setFromAxisAngle(c, .7); thumb('Right', .55, .45, .35); }, onFore = () => { fist(B, 'Left', [.80, 1.10, .70], .35); thumb('Left', .22, .15, .10); };
  const E3 = new THREE.Euler(), W0 = Qt(), BACK = ['Spine', 'Spine1', 'Spine2'], LOOK = [['Neck', .45], ['Head', .55]], headTo = (y, p, r, w) => { const b = B[BIX.Head]; b.parent.updateWorldMatrix(true, false); g.getWorldQuaternion(q1).invert(); b.parent.getWorldQuaternion(q2).premultiply(q1).invert(); q2.multiply(q1.setFromEuler(new THREE.Euler(p, y, r, 'YXZ'))); b.quaternion.slerp(q2, w); };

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
        const e1 = s.rev ? 0 : t1; hipsAt(c, e1, v1); hipsAt(c, s.rev ? c.dur : s.t0 || 0, v2); sample(c, e1, false); hipsAt(c, e1, v1); fade(s.keep ? 0.01 : .28); const dx = (v1.x - v2.x), dz = (v1.z - v2.z), cy = Math.cos(m.yaw), sy = Math.sin(m.yaw); snap.p.set(B[0].position.x, B[0].position.y, B[0].position.z); m.x += (cy * dx + sy * dz) * sz; m.z += (-sy * dx + cy * dz) * sz; moved(dx, dz, 0); if (s.end) s.end(); if (s.keep) S.last = [s.c, t1]; if (s.act) { pack.visible = cig.visible = lighter.visible = flame.visible = false; } if (s.slide) S.slide = 2.6; S.seg = null; const L = S.loop; next(); if (S.loop === L && !S.seg) S.loopT = 0; s = S.seg; if (s && s.c) { info = s.rev ? clips[s.c].dur : s.t0 || 0; } }
      if (s && s.c) { cName = s.c; info = s.rev ? clips[s.c].dur - S.t : S.t; hipsAt(clips[cName], s.rev ? clips[s.c].dur : s.t0 || 0, v2); offX = v2.x; offZ = v2.z; }
    }
    if (S.slide > .05) { drive(S.slide, 0); S.slide *= Math.exp(-dt * 6); }
    if (S.scrub != null) { if (!(s && s.draw > 0)) { S.post = 'stand'; S.loop = null; S.aim = false; S.gun = 'sling'; S.Q = []; S.want = null; s = S.seg = { draw: 1 }; } S.gt = S.scrub; }
    else if (s && s.draw) { const g0 = S.gt, r = clips[UNSLING.clip]; S.gt += dt / (r ? r.dur : s.draw > 0 ? UNSLING.dur : UNSLING.back); if (s.draw > 0 && g0 < UNSLING.CATCH && S.gt >= UNSLING.CATCH) UNSLING.onRifleCatch?.(m); if (S.gt >= 1) { S.gun = s.draw > 0 ? 'hand' : 'sling'; hk = 1; hn = endHold(); S.seg = null; if (s.draw > 0 && r) fade(.18); else if (S.post !== 'stand') fade(.35); } }
    if (s && s.lean) { S.gt += dt / 1.25; if (S.gt >= 1) { S.gun = s.lean > 0 ? 'laid' : 'hand'; hk = 1; hn = 'low'; S.seg = null; } }
    if (!cName && !(s && (s.goto || s.face === 1 && s.k === 1))) {   // nothing special: the thing he goes on doing, or how he waits
      const L = S.loop; if (L) { const c = clips[L.c], r = (L.rate || 1) * (L.go ? lerp(.25, 1, smooth(0, .55, L.age = (L.age || 0) + dt)) : 1); if (L.go) circle(c.far / c.dur * r * sz); S.loopT = (S.loopT || 0) + dt * r; cName = L.c; lp = true; info = S.loopT; } else if (S.post === 'down') { if (S.last) { cName = S.last[0]; info = S.last[1]; } } else { const c = idleOf(); if (c) { cName = c; lp = c !== 'rifCrouch'; info = lp ? m.t : clips[c].dur; } }
    } else if (!cName) { const c = idleOf(); if (c) { cName = c; lp = c !== 'rifCrouch'; info = lp ? m.t : clips[c].dur; } }
    S.shown = cName || 'stand'; if (S.gun === 'hand' && S.post === 'prone' && S.load >= 0 && !S.seg) { cName = 'rifProneLoad'; info = S.load * 1.5; lp = false; } else if (S.post === 'prone' && S.fire >= 0 && S.fire < .8 && !S.seg && !S.loop && S.gun === 'hand') { cName = 'rifProneFire'; info = S.fire; lp = false; }
    if (S.shown !== cName && cName) S.shown = cName;
    // ---- his body
    if (cName) { const c = clips[cName], f = sample(c, info, lp); const far = lp && (S.loop?.go || s?.goto) ? c.far * f / (c.n - 1) : 0, side = far ? c.side * f / (c.n - 1) : 0; if (cName === 'rifCrouch' && !(s && s.c)) { offX = c.p[(c.n - 1) * 3]; offZ = c.p[(c.n - 1) * 3 + 2]; } else if (lp || S.post === 'down' && !s) { offX = c.p[0]; offZ = c.p[2]; if (S.post === 'down' && !S.loop) { offX = c.p[(c.n - 1) * 3]; offZ = c.p[(c.n - 1) * 3 + 2]; } } else if (!s) { offX = c.p[0]; offZ = c.p[2]; } B[0].position.set(REST[0].x + v1.x - offX - side, v1.y, REST[0].z + v1.z - offZ - far); } else standing(m.t);
    { const D = s && s.draw, E = s && s.lean, u = D || E ? ((D || -E) > 0 ? S.gt : 1 - S.gt) : 0, w = D ? smooth(.45, 1, u) : E ? smooth(.45, 1, u) : S.gun === 'hand' ? 1 : 0; S.ov = D || E ? w : clamp(S.ov + clamp(w - S.ov, -dt / .3, dt / .3), 0, 1); if (S.ov > 0 && !(cName && (/^rif/.test(cName) || cName === 'crouchRun' || cName === 'crawl'))) { const o = smooth(0, 1, S.ov); if (!cName) { wear(RID, KP, o); B[0].position.lerp(W(REST[0].x, RID.y, REST[0].z), o); } else wear(cName === 'crouchWalk' || S.post === 'crouch' ? RCR : RID, ARMS, o); } g.updateMatrixWorld(true); if (S.gun === 'hand' && (!cName || cName === 'rifCrouch') && !(s && s.c)) breathe(m.t); }
    if (s && s.draw && clips[UNSLING.clip]) { const c = clips[UNSLING.clip], u = s.draw > 0 ? S.gt : 1 - S.gt; if (S.loop) { for (const l of LG) l.b.forEach((b, i) => l.k[i].copy(b.quaternion)); qb.copy(B[0].quaternion); } sample(c, u * c.dur, false); if (S.loop) { for (const l of LG) l.b.forEach((b, i) => b.quaternion.copy(l.k[i])); B[0].quaternion.copy(qb); } else B[0].position.set(REST[0].x + v1.x - c.p[0], v1.y, REST[0].z + v1.z - c.p[2]); }
    const leans = s && s.lean ? s : null, gun = S.gun === 'hand' && !leans, still = !cName && !(s && s.c);
    if (snap.k < 1) { snap.k = Math.min(1, snap.k + dt / snap.T); const w = smooth(0, 1, snap.k); B.forEach((b, i) => b.quaternion.slerpQuaternions(snap.q[i], WQ(b.quaternion), w)); B[0].position.lerpVectors(snap.p, W().copy(B[0].position), w); }
    g.position.set(m.x, groundAt(m.x, m.z), m.z); g.rotation.y = m.yaw; g.updateMatrixWorld(true);
    if (s && s.draw) { const u = s.draw > 0 ? S.gt : 1 - S.gt; if (!clips[UNSLING.clip]) body(u, s.draw > 0 ? 1 : .8, S.post === 'stand' && !S.loop); }
    // ---- aiming: he turns side on, his head comes down to the stock
    S.ak = clamp(S.ak + (S.aim && S.load < 0 && !(s && s.c) ? 1 : -1) * dt / .38, 0, 1); const ak = smooth(0, 1, S.ak); if (S.fire >= 0) { S.fire += dt; if (S.fire > .9) S.fire = -1; }
    if (ak > 0 && S.post !== 'prone') { const turn = (L, x, y, z, a) => { for (const n of L) { add(B[BIX[n]], q1.setFromAxisAngle(W(x, y, z), a / L.length)); B[BIX[n]].updateWorldMatrix(false, true); } }, jolt = S.fire >= 0 ? .035 * Math.exp(-S.fire * 11) : 0; inG(B[BIX.Spine2], M1); const f = W(0, 0, 1).transformDirection(M1); turn(BACK, 0, 1, 0, (-.66 - Math.atan2(f.x, f.z)) * ak); inG(B[BIX.Spine2], M1); const u = W(0, 1, 0).transformDirection(M1); turn(BACK, 1, 0, 0, (S.post === 'stand' ? .10 - Math.atan2(u.z, u.y) : 0) * ak - jolt); turn(BACK, 0, 0, 1, (Math.atan2(u.x, u.y) + .03) * ak);
      turn(['RightShoulder'], 0, 0, 1, -.16 * ak); turn(['RightShoulder'], 0, 1, 0, .16 * ak); turn(['LeftShoulder'], 0, 1, 0, -.18 * ak); }   // side on, his weight into it, the right shoulder up to the butt
    // ---- the rifle and his hands
    const draws = s && s.draw ? s : null, rl = S.load >= 0; m.slung[1].visible = S.gun === 'sling' && !draws; rifle.visible = gun || !!draws || !!S.drop || !!leans || S.gun === 'laid';
    if (S.held) S.held = Math.max(0, S.held - dt * 5); const armsFree = !gun && !draws && !leans, leaned = o => { M1.copy(g.matrixWorld).invert().multiply(LEAN); M1.decompose(o.p, o.q, v1); return o; };
    if (draws) {   // off the shoulder on its strap, round his right side, into the left hand; the same backwards to put it up
      const u = draws.draw > 0 ? S.gt : 1 - S.gt; RM.compose(swingAt(u, draws, hold).p, hold.q, W(1, 1, 1)); const rec = !!clips[UNSLING.clip], T = UNSLING;
      // the right hand has the strap by the chest: it pulls, carries the rifle out and round on it, lets it run off over the wrist, and comes down to the grip
      const HR = mixH(strapHand(u), gripR(), smooth(T.CATCH + .02, T.SETTLE, u)), w = snap.k < 1 && draws.draw > 0 ? smooth(0, 1, snap.k) : 1; hand('Right', HR, rec ? smooth(T.CATCH, T.SETTLE, u) : w);
      // the left comes up open and is there first; the wood lands in it, and from then on the two move as one
      const live = gripL(); let L = live; if (u < T.CATCH) { q1.copy(hold.q); v1.copy(hold.p); holdAt(endHold(), hold); RM.compose(hold.p, hold.q, W(1, 1, 1)); L = gripL(); hold.q.copy(q1); hold.p.copy(v1); RM.compose(hold.p, hold.q, W(1, 1, 1)); L.p.y -= .022 * (1 - smooth(T.CATCH - .08, T.CATCH, u)); L.pole.set(.45, -1, -.1); L = mixH(hang('Left'), L, smooth(T.LIFT - .04, T.CATCH - .05, u)); L.p.z += .06 * Math.sin(Math.PI * smooth(T.LIFT - .04, T.CATCH - .05, u)); }
      hand('Left', L, rec ? smooth(T.CATCH - .06, T.CATCH, u) : 1);
      const cl = smooth(T.CATCH - .015, T.CATCH + .035, u); fist(B, 'Left', fk(.25 + .37 * cl, .32 + .63 * cl, .22 + .33 * cl), .2 + .15 * cl); if (u > T.SETTLE - .03) onStock(); else { const o = smooth(T.CATCH - .06, T.CATCH + .04, u); fist(B, 'Right', fk(1.05 - .75 * o, 1.35 - .9 * o, .85 - .5 * o), .95 - .5 * o); }
      S.held = (rec ? 0 : w) * (1 - smooth(T.CATCH - .03, T.CATCH + .07, u));
    } else if (gun) {
      const L = S.loop; const live = !rl && !(s && s.one) && cName && (/^rif/.test(cName) || cName === 'crouchRun' || cName === 'crawl') && !(S.ak > 0 && S.post !== 'prone' && !s); let n = live ? 'live' : s && s.one ? 'one' : S.post === 'crouch' || S.post === 'kneel' ? 'crouch' : (s && s.hold) || (L && L.hold) || 'low';
      if (n !== hn) { if (hn) { was.p.copy(hold.p); was.q.copy(hold.q); hk = 0; } hn = n; } hk = Math.min(1, hk + dt / .34); holdAt(n, hold); if (hk < 1) { const w = smooth(0, 1, hk); hold.p.lerpVectors(was.p, W().copy(hold.p), w); hold.q.slerpQuaternions(was.q, WQ(hold.q), w); } if (S.pick > 0) S.pick -= dt;
      RM.compose(hold.p, hold.q, W(1, 1, 1)); let wl = 1, wr = 1; const pl = elbowOff(arms('Left')), pr = elbowOff(arms('Right')); let HR = gripR(); HR.pole = S.post === 'prone' || S.ak > 0 ? pr : pr.add(W(-.45, .12, -.10));   // his elbow a little out, so the butt has room inside it
     
      S.crawlK = clamp((S.crawlK || 0) + (L && L.c === 'crawl' && !s ? dt : -dt) / .3, 0, 1); wl *= 1 - smooth(0, 1, S.crawlK);   // crawling, he pulls himself along with it
      if (s && s.one) { const u = S.t / clips[s.c].dur; wl *= 1 - smooth(.06, .2, u) * (1 - smooth(.78, .95, u)); }   // his left hand goes down to take his weight
      if (rl) { const T = S.post === 'prone' ? clips.rifProneLoad.dur / 1.5 : 2.7, t = S.load; S.load += dt; clip.visible = false;
        if (S.post === 'prone') { const u = t / T; wr = 1 - smooth(.04, .14, u) * (1 - smooth(.84, .96, u)); clip.visible = u > .3 && u < .62; }
        else { inG(B[BIX.Hips], M1); const pouch = { p: W(-.150, .10, .185).applyMatrix4(M1), F: W(.45, -.75, .1).normalize(), N: W(-.5, -.2, .8).normalize(), pole: W(-1, -.2, -.5) }, F = dir(.30, -.42, .85), N = dir(.35, .88, .30), top = { p: at(-.022, .118, -.085), F, N, pole: W(-.9, -.1, -.2) }, dn = { ...top, p: at(-.020, .092, -.080) };
          const seq = [[.25, HR], [.75, pouch], [.95, pouch], [1.40, top], [1.62, dn], [1.82, top], [2.25, HR], [9, HR]]; let i = 0; while (i < seq.length - 2 && t > seq[i + 1][0]) i++; HR = t < seq[0][0] ? HR : mixH(seq[i][1], seq[i + 1][1], smooth(seq[i][0], seq[i + 1][0], t)); clip.visible = t > .9 && t < 1.62; }
        if (t > (S.post === 'prone' ? T * .6 : 1.6) && !S.fed) { S.fed = 1; sfx('clip'); } if (S.load >= T - .02) { S.load = -1; S.fed = 0; S.ammo = 8; clip.visible = false; } }
      if (S.take < 1) { S.take = Math.min(1, S.take + dt / .4); const w = smooth(0, 1, S.take); wl *= w; wr *= w; }   // taking it up again
      const HL = gripL(); HL.pole = pl; if (ak > 0 && S.post !== 'prone') { HL.pole.lerp(W(.22, -1, .05), ak); HR.pole.lerp(W(-.80, -.62, -.10), ak); } hand('Left', HL, wl); hand('Right', HR, wr); if (wr > .5 && !(rl && S.load > .3 && S.load < 2.2)) onStock(); else fist(B, 'Right', [.5, .7, .5], .5); if (wl > .5) onFore(); else relaxed('Left', .12);
      if (clip.visible) { inG(B[BIX.RightHand], M1); clip.position.copy(REST[BIX.RightHandIndex2]).sub(REST[BIX.RightHand]).multiplyScalar(1.05).applyMatrix4(M1); clip.quaternion.copy(hold.q); }
    } else if (leans) {   // bends and stands it against the crate, or takes it up again
      const u = leans.lean > 0 ? S.gt : 1 - S.gt, bd = Math.sin(Math.PI * smooth(0, 1, clamp(u * 1.05, 0, 1))); for (const [n, w] of [['Spine', .54], ['Spine1', .44]]) B[BIX[n]].quaternion.multiply(q1.setFromAxisAngle(W(1, 0, 0), w * bd)); g.updateMatrixWorld(true); const a = holdAt('low', { p: W(), q: WQ() }), b = leaned({ p: W(), q: WQ() }), w = smooth(.05, .62, u); hold.p.lerpVectors(a.p, b.p, w); hold.q.slerpQuaternions(a.q, b.q, w); RM.compose(hold.p, hold.q, W(1, 1, 1));
      { inG(B[BIX.RightArm], M1); const sp = W().setFromMatrixPosition(M1), t = mixH(gripR(), gripTop(), smooth(.06, .30, u)).p.sub(sp), over = t.length() - .50; if (over > 0) { hold.p.addScaledVector(t.normalize(), -over * (1 - smooth(.88, 1, w))); RM.compose(hold.p, hold.q, W(1, 1, 1)); } }   // never further off than his arm
      hand('Left', mixH(gripL(), hang('Left'), smooth(.10, .40, u))); hand('Right', mixH(mixH(gripR(), gripTop(), smooth(.06, .30, u)), hang('Right'), smooth(.64, .96, u))); if (u < .7) fist(B, 'Right', [.75, 1.05, .6], .5); else relaxed('Right'); if (u < .2) onFore(); else relaxed('Left');
    } else if (S.gun === 'laid') leaned(hold); else if (S.drop) { const D = S.drop; D.t += dt; D.vy -= 9.8 * dt; D.p.y += D.vy * dt; const gy = groundAt(D.p.x, D.p.z) + .035; const e = W(1, 0, 0).applyQuaternion(D.q); if (D.p.y > gy) D.q.premultiply(q1.setFromAxisAngle(e, dt * 2.2)); if (D.p.y <= gy) { D.p.y = gy; D.vy *= -.2; const f = W(0, 0, 1).applyQuaternion(D.q); f.y = 0; f.normalize(); aimed(UP.clone().multiplyScalar(.02).add(f), W().crossVectors(f, UP), q2); D.q.slerp(q2, 1 - Math.exp(-dt * 14)); }
      if (S.post === 'stand' && !(s && s.c)) { S.drop = null; S.gun = 'hand'; hn = 'low'; hk = 0; S.take = 0; was.p.copy(hold.p); was.q.copy(hold.q); } else { M1.copy(g.matrixWorld).invert().multiply(M2.compose(D.p, D.q, W(sz, sz, sz))); M1.decompose(hold.p, hold.q, v1); } }
    rifle.position.copy(hold.p); rifle.quaternion.copy(hold.q); rifle.scale.setScalar(1);
    if (S.gun === 'laid' && still && !leans) { hand('Right', hang('Right'), snap.k < 1 ? smooth(0, 1, snap.k) : 1); }
    if (armsFree) { relaxed('Left', cName === 'push' || /push|burp|crawl|getUp/.test(cName || '') ? .04 : .28); relaxed('Right', /push|burp|crawl|getUp|salute/.test(cName || '') ? .04 : .28);
      if (still || (S.gun === 'sling' && cName === 'walkStd')) { const w = snap.k < 1 ? smooth(0, 1, snap.k) : 1; if (S.gun === 'sling') { hand('Right', gripSling(), w); fist(B, 'Right', HOOK, .95); S.held = w; } if (still) hand('Left', hang('Left'), w); } }
    if (s && s.act) s.act(S.t, dt); cup.visible = cName === 'sitDrink';  if (cup.visible) { fist(B, 'Right', [.7, .9, .6], .5); }
    flash.visible = S.fire >= 0 && S.fire < .055; if (flash.visible) { flash.position.copy(at(0, .004, .86)); flash.scale.setScalar(.34 + .12 * Math.random()); flash.material.rotation = Math.random() * 6; }
    // ---- his head: on the sights, on you, or as recorded
    const T_ = still || (!s && !S.loop && ['stand', 'crouch', 'kneel'].includes(S.post)); let ty = 0, tp = 0, w = 0, rate = 4.5; inG(B[BIX.Head], M1); const hf = W(0, 0, 1).transformDirection(M1), cy = Math.atan2(hf.x, hf.z), cp = -Math.asin(clamp(hf.y, -1, 1));
    if (draws && !clips[UNSLING.clip]) { const u = draws.draw > 0 ? S.gt : 1 - S.gt; ty = BODY.hy_(u) * .8; tp = BODY.hp_(u); w = smooth(0, .12, u) * (1 - smooth(.84, 1, u)); rate = 9; }   // he looks to what he is doing
    else if (S.load >= 0 && S.post !== 'prone') { ty = .30; tp = .58; w = smooth(0, .3, S.load) * (1 - smooth(2.1, 2.5, S.load)); rate = 7; }   // loading, he looks down at it
    else if (T_ && eye && ak < .5) { const dx = eye.x - m.x, dz = eye.z - m.z, d = Math.hypot(dx, dz), a = bend(Math.atan2(dx, dz) - m.yaw); if (d < 9 && Math.abs(a) < 1.35) { ty = a; tp = clamp(-Math.atan2(eye.y - groundAt(m.x, m.z) - M1.elements[13] * sz, d), -.5, .4); w = 1; } }
    const gy = w * clamp(ty - cy, -.95, .95), gp = w * clamp(tp - cp, -.55, .55) * .85, e_ = 1 - Math.exp(-dt * rate); S.ly += (gy - S.ly) * e_; S.lp += (gp - S.lp) * e_; m.hy = S.ly; m.ty = gy;
    if (Math.abs(S.ly) + Math.abs(S.lp) > .002) for (const [n, k] of LOOK) { const b = B[BIX[n]]; add(b, q1.setFromAxisAngle(UP, S.ly * k)); b.updateWorldMatrix(false, true); inG(b, M1); add(b, q1.setFromAxisAngle(W(1, 0, 0).transformDirection(M1), S.lp * k)); b.updateWorldMatrix(false, true); }
    if (ak > 0 && S.post !== 'prone') { const N = B[BIX.Neck], H = B[BIX.Head]; q2.setFromEuler(E3.set(.03, .06, .13, 'YXZ')); inG(H.parent, M1); qa.setFromRotationMatrix(M1).invert().multiply(q2); qb.copy(H.quaternion).slerp(qa, ak); H.quaternion.copy(qb); H.updateWorldMatrix(false, true);
      for (let i = 0; i < 3; i++) { inG(B[BIX.RightEye], M1); v1.setFromMatrixPosition(M1); v2.set(0, .046, -.150).applyQuaternion(hold.q).add(hold.p); v2.z = v1.z; inG(N, M1); a_.setFromMatrixPosition(M1); inG(H, M1); qb.setFromRotationMatrix(M1); add(N, q1.setFromUnitVectors(W().subVectors(v1, a_).normalize(), W().subVectors(v2, a_).normalize()).slerp(W0, 1 - ak)); N.updateWorldMatrix(false, true); inG(N, M1); H.quaternion.copy(qa.setFromRotationMatrix(M1).invert().multiply(qb)); H.updateWorldMatrix(false, true); } inG(B[BIX.RightEye], M1); S.off = v2.sub(v1.setFromMatrixPosition(M1)).length(); }
    strapStep(dt, draws, eye);
    // ---- smoke and brass
    for (const p of puffs) if (p.t < p.life) { p.t += dt; const a = p.t / p.life; p.v.multiplyScalar(Math.exp(-dt * 1.8)); p.p.addScaledVector(p.v, dt); p.p.y += dt * .10; p.s.position.copy(p.p); p.s.scale.setScalar(p.size * (1 + a * 5)); p.s.material.opacity = .8 * (1 - a) * Math.min(1, a * 10); p.s.material.color.setScalar(K.light()); if (a >= 1) p.s.visible = false; }
    for (const b of brass) if (b.t < 6) { b.t += dt; b.v.y -= 9.8 * dt; b.o.position.addScaledVector(b.v, dt); const y = groundAt(b.o.position.x, b.o.position.z) + .008; if (b.o.position.y < y) { b.o.position.y = y; b.v.set(b.v.x * .3, -b.v.y * .3, b.v.z * .3); b.w.multiplyScalar(.3); } b.o.rotation.x += b.w.x * dt; b.o.rotation.z += b.w.z * dt; if (b.t >= 6) b.o.visible = false; }
    // his boots, when he goes anywhere
    if (spd > .4 && S.loop?.c !== 'crawl') { const c = clips[cName]; const ph = lp && c ? (info / c.dur * 2) % 1 : 1; if (ph < pt_) footfall(m.x, m.z, spd); pt_ = ph; }
  }
  // for looking at one moment of it: debugUnslingScrub(0 to 1) holds him there, debugUnslingScrub() lets him go on
  if (typeof window !== 'undefined') window.debugUnslingScrub = u => { S.scrub = u == null ? null : clamp(u, 0, 1); };
  return { cmd, step, S, clips, NAMES, get now() { return S.name; }, get rec() { const s = S.seg; return s && (s.draw || s.lean) || S.load >= 0 && S.post !== 'prone' ? 'made by hand' : NAMES[S.shown] || (S.shown === 'stand' ? 'standing' : S.shown); }, home: HOME };
}
