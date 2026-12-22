// ---------- the heads-up display ----------
let subT = 0, toastT = 0; const timers = [], after = (sec, fn) => timers.push({ t: game.time + sec, fn });   // things that happen a little later, on the game's own clock
const pick = a => a[(Math.random() * a.length) | 0];
function say(who, text, dur = 5.5) { $('sub').textContent = ''; const b = document.createElement('b'); b.textContent = who + ': '; $('sub').append(b, text); $('sub').style.opacity = 1; subT = dur; }
function seq(lines) {   // a run of spoken lines, dropped if the event changes under them
  const id = ++game.seq; let t = 0;
  for (const [who, text, dur = 5] of lines) { after(t, () => { if (game.seq === id && mode !== 'menu') say(who, text, dur); }); t += dur + 0.3; }
  return t;
}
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

