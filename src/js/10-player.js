// ---------- you ----------
// How Lt. Mercer's own body gathers and loses speed (29 Dec). gain: metres a second he adds each second from a stand (so a jog of 5.2 takes 0.4 s); gainFast: the same
// once he is past a jog, on the way up to a sprint; gainLow: crouched; stop: what he loses each second when he checks (a jog stops in about a quarter of a second and
// two thirds of a metre, a sprint in under half a second and about a metre and a half); back, side: how fast he can go backwards and sideways, against forwards;
// head: how much his view moves with his body (1 as built; 0 holds it still).
const MOVE = { gain: 13, gainFast: 7, gainLow: 9, stop: 20, jog: 5.0, back: 0.62, side: 0.82, head: 1, proneHold: 0.35, crawl: 0.85, proneEye: 0.34, proneHead: 0.55 };   /* lying down (29 Dec): seconds the crouch control is held before he goes on down to the ground; metres a second on his stomach (the men's own crawl is 0.85); his eye and the top of him when he lies */
const player = { x: 0, z: -22, y: 0, vy: 0, yaw: 0, pitch: -0.03, bob: 0, vx: 0, vz: 0, eye: 1.68, crouch: false, grounded: true, stamina: 100, maxSt: 100, regenMul: 1, red: 0, down: 0, sinceSprint: 9, sprinting: false, recoil: 0 };
const game = { stage: 'roam', cp: 0, running: false, t: 0, pass: 224, legClean: true, collapses: 0, spentCount: 0, started: false, results: {}, retry: {}, penalty: null, brief: 0, briefAt: 0, demoStep: 0, courseOpen: false, mud: 0, seq: 0, water: 3, drinkT: 0, rifle: false, clip: 8, reserve: 16, shots: 0, hits: 0, reload: 0, cool: 0, ads: 0, wantAds: false, rangeDone: false, time: 0 };
// saves: kept on this device and, when you are signed in, in your account so they follow you between devices
// three saves, each its own journey; `save` is the one being played
const blank = () => ({ v: 1, maxSt: 100, best: null, runs: 0 }), used = s => !!(s && s.at);
function fixSave(s) { if (!s.day) s.day = 1; if (!Array.isArray(s.chest)) s.chest = ['uniform', 'letters', 'photo', 'manual', 'shaving', 'ration', 'socks']; if (!Array.isArray(s.carry)) s.carry = ['tags', 'watch', 'canteen']; return s; }
let slots = [null, null, null], slot = 0, save = blank();
try { const all = JSON.parse(localStorage.getItem('fl2-slots') || 'null'); if (all && Array.isArray(all.list)) { for (let i = 0; i < 3; i++) slots[i] = all.list[i] && all.list[i].v === 1 ? all.list[i] : null; slot = clamp(all.cur | 0, 0, 2); } else { const s = JSON.parse(localStorage.getItem('fl2-save') || 'null'); if (s && s.v === 1) slots[0] = s; } } catch (e) {}
if (slots[slot]) save = slots[slot];
const latest = () => { let b = -1; slots.forEach((s, i) => { if (used(s) && (b < 0 || s.at > slots[b].at)) b = i; }); return b; };
const storeLocal = () => { try { localStorage.setItem('fl2-slots', JSON.stringify({ cur: slot, list: slots })); } catch (e) {} };
function useSlot(i, fresh) { slot = i; save = fixSave(fresh || !slots[i] ? blank() : slots[i]); slots[i] = save; DAY.t = typeof save.clock === 'number' ? save.clock : 330; }
let cloudRef = null, cloudOK = false, cloudWrite = Promise.resolve();
const cloudPush = () => { if (cloudRef) { const copy = JSON.parse(JSON.stringify({ v: 2, cur: slot, list: slots, at: Date.now() })); cloudWrite = cloudWrite.then(() => cloudRef.set(copy)).catch(() => {}); } };
const persist = () => { if (LOOK) return; save.at = Date.now(); save.clock = DAY.t; save.lay = 2; if (game.started && game.stage === 'roam') save.pos = [+player.x.toFixed(1), +player.z.toFixed(1), +player.yaw.toFixed(2)]; slots[slot] = save; storeLocal(); cloudPush(); };
const keys = {}, joy = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0, ox: 0, oy: 0 };
let mode = 'menu';
// Getting low, in two steps, on one control (C, the Crouch button, B on a controller). A tap is one step: standing to a crouch, a crouch to standing, lying to a crouch.
// Held, it takes him on down to lie on his stomach. Z goes straight to the ground and straight back up. The men kneel and lie to shoot (09-stance.js); this is Lt. Mercer's own.
const LOWC = { was: false, t: 0, did: '', touch: false };
function lowProne() { const p = player; if (p.prone) { p.prone = false; p.crouch = false; } else if (p.grounded && !p.seat && !(p.down > 0)) { p.prone = true; p.crouch = true; } }
function lowStep(dt) { const p = player, d = !!(keys.KeyC || LOWC.touch || (typeof padS !== 'undefined' && padS.low));
  if (d && !LOWC.was) { LOWC.t = 0; LOWC.did = ''; if (!p.crouch && !p.prone) { p.crouch = true; LOWC.did = 'c'; } }   /* pressed while standing: he crouches at once */
  if (d) { LOWC.t += dt; if (LOWC.t > MOVE.proneHold && !p.prone && p.grounded && !p.seat && LOWC.did !== 'p') { p.prone = true; p.crouch = true; LOWC.did = 'p'; } }
  if (!d && LOWC.was && !LOWC.did) { if (p.prone) p.prone = false; else p.crouch = false; }   /* a tap that took him nowhere on the way down brings him up a step */
  if (p.prone && (p.seat || p.down > 0 || !p.crouch)) p.prone = false; LOWC.was = d; }

