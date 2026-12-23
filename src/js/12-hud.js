// ---------- the heads-up display ----------
let subT = 0, toastT = 0; const timers = [], after = (sec, fn) => timers.push({ t: game.time + sec, fn });   // things that happen a little later, on the game's own clock
const pick = a => a[(Math.random() * a.length) | 0];
// A spoken line stays long enough to be read by someone who was looking at the camp, not at the bottom of the screen (Troy, 22 Dec: "I was missing messages as it
// pops up and then goes away"): a third longer than it used to, and never less than its own length asks for (about sixteen letters a second, after a beat to find it).
const sayFor = (text, dur = 5.5) => Math.max(dur * 1.3, 2.5 + String(text ?? '').length / 16);
function say(who, text, dur = 5.5) { $('sub').textContent = ''; const b = document.createElement('b'); b.textContent = who + ': '; $('sub').append(b, text ?? ''); $('sub').style.opacity = 1; subT = sayFor(text, dur); sfx.voice(who); }
const sayLine = say;   // the same thing under a name the start-up code does not reuse for its own loading messages (the checks call it)
function seq(lines) {   // a run of spoken lines, dropped if the event changes under them
  const id = ++game.seq; let t = 0;
  for (const [who, text, dur = 5] of lines) { after(t, () => { if (game.seq === id && mode !== 'menu') say(who, text, dur); }); t += sayFor(text, dur) + 0.3; }
  return t;
}
// ---------- orders ----------
// There are two kinds of message. Chatter is a line at the bottom of the screen and goes away by itself (say). An order is something you are told to do or a place you
// are wanted: it comes up as a typed orders slip in the middle of the screen, with its own sound, and the game holds until you say you have read it (Troy, 22 Dec:
// "nothing tells me this is important" / "having to acknowledge it too may be useful. Like some type of mission brief pop up"). After that it lives in the corner note,
// which pulses, and on the Orders list of your own page. An order waits its turn: it never comes up over a menu, a card game, your own page, or a running stopwatch.
const ORD = { q: [], cur: null, at: 0 };
const orderAuto = () => TEST && !window.__orders;   // the automatic checks play whole days with nobody to press Understood: there an order is filed unseen, unless the check asks to see the slips
function order(who, title, text, todo, opt = {}) {
  const o = { who, title, text, todo, ...opt }; if (o.key) for (let i = ORD.q.length - 1; i >= 0; i--) if (ORD.q[i].key === o.key) ORD.q.splice(i, 1);   /* a newer call replaces one you never saw: only the latest is still an order */
  if (orderAuto()) { orderFile(o); if (o.then) o.then(); return; } ORD.q.push(o);
}
// A decision. The same slip, the same hold on the game, but with two or three answers on it. Under each answer it says who it will please and who it will cost, in words
// and never numbers, and any risk is said outright (Troy, 22 Dec: "choices must have weight and make sense otherwise it's just choices for the sake of choices"; show what
// each side moves so the player picks on what he values). Rule: a choice is only put to the player when each answer changes what happens next, what a man thinks of him,
// or his own standing.
function choice(title, text, opts) { const o = { choice: true, title, text, opts }; if (orderAuto()) { const pick = opts[Math.min(window.__pick ?? opts.length - 1, opts.length - 1)]; if (pick.act) pick.act(); return; } ORD.q.push(o); }
function choiceMove(d) { const o = ORD.cur; if (!o || !o.choice) return; ORD.sel = clamp(ORD.sel + d, 0, o.opts.length - 1); [...$('orOpts').children].forEach((b, i) => b.classList.toggle('on', i === ORD.sel)); tone(520, 0.05, 0.04, 'triangle'); }
function choicePick(i) { const o = ORD.cur; if (!o || !o.choice || performance.now() - ORD.at < 600 || !o.opts[i]) return; ORD.cur = null; $('order').classList.add('hidden'); mode = 'play'; sfx.orderOk(); if (o.opts[i].act) o.opts[i].act(); }
function orderFile(o) { const T = rpgDay(), L = T.orders || (T.orders = []); L.push([hhmm(DAY.t), o.who, o.title, o.todo]); if (L.length > 12) L.shift(); }
function orderTick() {
  if (ORD.cur || !ORD.q.length || mode !== 'play' || game.running || player.down > 0) return; const o = ORD.cur = ORD.q.shift(); ORD.at = performance.now(); mode = 'order'; game.wantAds = false;
  $('orOpts').textContent = ''; $('orOk').style.display = o.choice ? 'none' : ''; $('orStamp').textContent = o.choice ? 'Your call' : 'Orders'; $('orTitle').textContent = o.title;
  if (o.choice) { ORD.sel = 0; $('orFrom').textContent = `${hhmm(DAY.t)} hours`; $('orSay').textContent = o.text; $('orDo').textContent = '';
    o.opts.forEach((op, i) => { const b = document.createElement('button'), n = document.createElement('small'); b.textContent = op.label; n.textContent = op.note || ''; b.append(n); if (!i) b.className = 'on'; b.onclick = () => choicePick(i); b.addEventListener('touchstart', e => { e.preventDefault(); choicePick(i); }, { passive: false }); $('orOpts').append(b); });
    keyText($('orKeys'), how('[\u2191] [\u2193] then [Enter]', 'D-pad, then [A]', '')); }
  else { $('orFrom').textContent = `From ${o.who} \u00B7 ${hhmm(DAY.t)} hours`; $('orSay').textContent = '\u201C' + o.text + '\u201D'; $('orDo').textContent = o.todo; keyText($('orKeys'), how('[E] or [Enter]', '[A]', '')); }
  $('order').classList.remove('hidden'); $('sub').style.opacity = 0; subT = 0; if (!o.quiet) sfx.order();
}
function orderAck() {   // "Understood": the slip is filed, the game goes on, and the corner note says where you are wanted
  const o = ORD.cur; if (o && o.choice) return choicePick(ORD.sel); if (!o || performance.now() - ORD.at < 450) return;   /* a key already going down as the slip arrives does not dismiss it unread */
  ORD.cur = null; $('order').classList.add('hidden'); mode = 'play'; sfx.orderOk(); orderFile(o); if (o.then) o.then();
  const e = $('objective'); e.classList.remove('flash', 'pulse'); void e.offsetWidth; e.classList.add('pulse');
}
function orderAside() { if (ORD.cur) { ORD.q.unshift(ORD.cur); ORD.cur = null; $('order').classList.add('hidden'); } }   // the pause menu opened over a slip: it comes back when play does
$('orOk').onclick = () => orderAck(); $('orOk').addEventListener('touchstart', e => { e.preventDefault(); orderAck(); }, { passive: false });
// ---------- a conversation ----------
// A third kind of message, beside chatter (say: overheard, goes away by itself) and an order (the slip). Troy, 23 Dec: "when we are talking to someone it should be
// like Breath of the Wild where you have to press something to continue, either choosing your reply or continue to the next thing they have to say", and the text
// should look "like it's being typed, letter by letter", with a typewriter's key strikes under it.
// So: when a man speaks to you face to face, his words type out in a box with his name on it. A press finishes a line still typing; the next press goes on to his
// next line. Where you may answer, your replies are listed under his last line and you pick one. The game holds while the box is up, as it does under an order.
// convo(who, lines, { man, replies: [{ label, act }], then }): lines are strings, or [who, text] where another man speaks. A reply's act, or then, may open the next talk.
const TK = { q: [], cur: null, i: 0, at: 0, t0: 0, n: 0, sel: 0, times: [], text: '', keyAt: 0, letters: 0 };
const TK_CPS = 42, TK_COMMA = 0.13, TK_STOP = 0.26, TK_KEY_EVERY = 3;   // letters a second; the beat after a comma and after a full stop; one key strike is heard for this many letters
function convo(who, lines, opt = {}) {
  const c = { who, lines: (Array.isArray(lines) ? lines : [lines]).map(l => Array.isArray(l) ? l : [who, l]), ...opt };
  if (orderAuto()) { const l = c.lines[c.lines.length - 1]; say(l[0], l[1], 4); if (c.replies) { const r = c.replies[c.replies.length - 1]; if (r.act) r.act(); } else if (c.then) c.then(); return; }   /* the automatic checks have nobody to press: the last line is shown as chatter and the last reply (the one that ends a talk) is taken */
  TK.q.push(c);
}
function convoOpen(c) {
  TK.cur = c; TK.at = performance.now(); mode = 'talk'; game.wantAds = false; $('sub').style.opacity = 0; subT = 0;
  if (c.man) { const m = c.man, yaw = Math.atan2(player.x - m.x, player.z - m.z); m.yaw = yaw; if (!(m.sitK > 0) && m.mode !== 'crawl') m.o.rotation.y = yaw + Math.PI; }   // he turns to you
  $('talk').classList.remove('hidden'); document.body.classList.add('talking'); convoLine(0);
}
function convoLine(i) {
  const c = TK.cur, [who, text] = c.lines[i]; TK.i = i; TK.text = text; TK.n = 0; TK.letters = 0; TK.t0 = performance.now(); TK.times = []; let t = 0.1;
  for (let k = 0; k < text.length; k++) { TK.times.push(t); t += 1 / TK_CPS; const ch = text[k], nx = text[k + 1]; if (nx === ' ' || nx === undefined) t += ch === ',' || ch === ';' || ch === ':' ? TK_COMMA : ch === '.' || ch === '?' || ch === '!' ? TK_STOP : 0; }
  $('tkWho').textContent = who; $('tkOpts').textContent = ''; $('talk').classList.remove('done', 'ask'); keyText($('tkKeys'), ''); convoDraw();
}
function convoDraw() {
  const c = TK.cur, done = TK.n >= TK.text.length; $('tkA').textContent = TK.text.slice(0, TK.n); $('tkB').textContent = TK.text.slice(TK.n); if (!done || $('talk').classList.contains('done')) return;
  $('talk').classList.add('done'); const last = TK.i === c.lines.length - 1;
  if (last && c.replies) { TK.sel = 0; $('talk').classList.add('ask'); c.replies.forEach((r, k) => { const b = document.createElement('button'); b.textContent = r.label; if (!k) b.className = 'on'; b.onclick = e => { e.stopPropagation(); convoPick(k); }; b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); convoPick(k); }, { passive: false }); $('tkOpts').append(b); });
    keyText($('tkKeys'), how('[\u2191] [\u2193] then [Enter]', 'D-pad, then [A]', 'Tap your answer')); }
  else keyText($('tkKeys'), how('[E] or [Enter]', '[A]', 'Tap to go on'));
}
function convoTick() {   // every frame, on the real clock: the game's own clock is stopped while a man is speaking to you
  if (!TK.cur) { if (!TK.q.length || mode !== 'play' || game.running || player.down > 0) return; convoOpen(TK.q.shift()); }
  if (mode !== 'talk' || TK.n >= TK.text.length) return; const now = performance.now(), el = (now - TK.t0) / 1000; let n = TK.n; while (n < TK.times.length && TK.times[n] <= el) n++; if (n === TK.n) return;
  for (let k = TK.n; k < n; k++) if (TK.text[k] !== ' ' && TK.letters++ % TK_KEY_EVERY === 0 && now - TK.keyAt > 55) { TK.keyAt = now; sfx.key(); }
  TK.n = n; convoDraw();
}
function convoPress() {   // one press: finish the line, or go on to the next, or take the reply that is marked, or end the talk
  const c = TK.cur, now = performance.now(); if (!c || now - TK.at < 220) return; TK.at = now;
  if (TK.n < TK.text.length) { TK.n = TK.text.length; convoDraw(); return; }
  if (TK.i < c.lines.length - 1) { convoLine(TK.i + 1); return; }
  if (c.replies) return convoPick(TK.sel, true);
  convoEnd(c.then);
}
function convoMove(d) { const c = TK.cur; if (!c || !c.replies || !$('talk').classList.contains('done') || TK.i < c.lines.length - 1) return; TK.sel = clamp(TK.sel + d, 0, c.replies.length - 1); [...$('tkOpts').children].forEach((b, k) => b.classList.toggle('on', k === TK.sel)); sfx.key(); }
function convoPick(k, pressed) { const c = TK.cur, now = performance.now(); if (!c || !c.replies || !c.replies[k] || TK.i < c.lines.length - 1 || TK.n < TK.text.length || (!pressed && now - TK.at < 220)) return; TK.at = now; convoEnd(c.replies[k].act); }
function convoEnd(next) {   // what follows may be the next thing he says: then the box stays up and goes straight on
  const man = TK.cur && TK.cur.man; TK.cur = null; mode = 'play'; if (next) next();
  if (TK.q.length && mode === 'play') return convoOpen(TK.q.shift()); $('talk').classList.add('hidden'); document.body.classList.remove('talking');
  if (man && mode === 'play') saluteNow(man);   // the talk is over: he salutes you before he goes (Troy, 23 Dec: "after speaking with me men should salute")
}
function convoAside() { if (TK.cur) { TK.q.unshift(TK.cur); TK.cur = null; $('talk').classList.add('hidden'); document.body.classList.remove('talking'); } }   // the pause menu opened over a talk: it starts again when play does
$('talk').addEventListener('click', () => convoPress()); $('talk').addEventListener('touchstart', e => { e.preventDefault(); convoPress(); }, { passive: false });
// A short notice about you (a marker reached, pay day, a meal eaten). It used to be written across the middle of the screen; now it is shown on your own badge at the
// left, the same round mark the men's notices use at the right: what happened in capitals, and what you got beneath it.
function toast(text) { $('toast').textContent = text; const m = /^(.*?)(?: \u00B7 |: |\. )(.+)$/.exec(text), why = m ? m[2] : ''; youCard({ main: m ? m[1] : text, why: why && why[0].toUpperCase() + why.slice(1) }); }
// A thing worth knowing, said once, at the moment it is useful: a small plate at the foot of the screen that stays long enough to read. Keys are written in square
// brackets and drawn as keys. `how` picks the wording for what the player is holding: a keyboard and mouse, a controller, or a touch screen.
let tipT = 0;
function keyText(e, text) { e.textContent = ''; String(text).split(/\[([^\]]+)\]/).forEach((s, i) => { if (!s) return; if (i % 2) { const b = document.createElement('b'); b.textContent = s; e.append(b); } else e.append(s); }); }
function tip(text, secs = 10) { keyText($('hint'), text); $('hint').classList.add('on'); tipT = secs; }
function tipOff() { tipT = 0; $('hint').classList.remove('on'); }
const how = (keysText, padText, touchText) => padS.on ? padText : TOUCH ? touchText : keysText;
function tipOnce(key, text, secs) { if (!save.told) save.told = {}; if (save.told[key]) return false; save.told[key] = 1; tip(text, secs); return true; }
// Things explained the first time they come up, each once in a save. They wait their turn: one is never shown over another.
const tipQ = []; let tipGap = 0;
function tipLater(key, text, secs = 14, first) { if ((save.told && save.told[key]) || tipQ.some(q => q[0] === key)) return; tipQ[first ? 'unshift' : 'push']([key, text, secs]); }
const CALL_TIPS = {   // what each part of the camp's day asks of you, in plain words
  reveille: 'Morning roll call. Stand at the marker in front of your platoon to be counted present.',
  pt: 'Morning exercise. Nothing is asked of you here: join in, run the mountain, or walk the camp.',
  mess: 'A meal. Take a tray at the serving line in the mess hall, then sit down with your platoon. Eating lifts your Spirit, and the men notice who sits with them.',
  range: 'The platoon is shooting at the rifle range, outside the west gate. Pick up your rifle from the sandbags there if you want to shoot.',
  drill: 'Marching practice. Sgt. Whitlock runs it, and your time is your own.',
  free: 'Off duty until lights out. Talk to your men, sit in on a card game at one of the tables outside, or buy something from Pfc. Novak.',
  taps: 'Lights out. Sleep in your bunk (the marker shows where). Sleeping ends the day and saves the game.' };
let tipBlock = '';
function tipTick(dt) {   // every frame (called from rpgTick)
  if (tipT > 0) { if ((tipT -= dt) <= 0) { $('hint').classList.remove('on'); tipGap = 1.5; } return; } if (tipGap > 0) { tipGap -= dt; return; }
  if (mode !== 'play') return;
  if (inCamp() && DAY.block !== tipBlock) { tipBlock = DAY.block; if (CALL_TIPS[tipBlock]) tipLater('call:' + tipBlock, CALL_TIPS[tipBlock]); }
  if (tipQ.length && subT <= 0) { const [k, t, s] = tipQ.shift(); tipOnce(k, t, s); }   /* not while somebody is speaking: one thing to read at a time */
}
const fmt = t => { const m = t / 60 | 0, s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
const STAGE_NAME = { run: 'The Mountain', course: 'Obstacle Course', range: 'Rifle Range' }, ORDER = ['run', 'course', 'range'];
function setObjective(k, v) {
  $('objK').textContent = 'Objective \u00B7 ' + k; if ($('objV').textContent !== v) { $('objV').textContent = v; const o = $('objective'); o.classList.remove('flash'); void o.offsetWidth; o.classList.add('flash'); }
  const at = game.stage === 'penalty' ? ORDER.indexOf(game.penalty) : game.stage === 'roam' ? (save.wings ? 3 : -1) : ORDER.indexOf(game.stage);
  $('objSteps').textContent = ''; if (at >= 0) ORDER.forEach((e, i) => { const s = document.createElement(i < at ? 'u' : i === at ? 'b' : 'span'); s.textContent = (i < at ? '\u2713 ' : i === at ? '\u25B8 ' : '\u25CB ') + STAGE_NAME[e]; $('objSteps').append(s); });
}

