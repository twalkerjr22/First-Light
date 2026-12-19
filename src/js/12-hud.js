// ---------- the heads-up display ----------
let subT = 0, toastT = 0; const timers = [], after = (sec, fn) => timers.push({ t: game.time + sec, fn });   // things that happen a little later, on the game's own clock
const pick = a => a[(Math.random() * a.length) | 0];
function say(who, text, dur = 5.5) { $('sub').textContent = ''; const b = document.createElement('b'); b.textContent = who + ': '; $('sub').append(b, text); $('sub').style.opacity = 1; subT = dur; }
function seq(lines) {   // a run of spoken lines, dropped if the event changes under them
  const id = ++game.seq; let t = 0;
  for (const [who, text, dur = 5] of lines) { after(t, () => { if (game.seq === id && mode !== 'menu') say(who, text, dur); }); t += dur + 0.3; }
  return t;
}
function toast(text) { $('toast').textContent = text; $('toast').style.opacity = 1; toastT = 3.4; }
const fmt = t => { const m = t / 60 | 0, s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
const STAGE_NAME = { run: 'The Mountain', course: 'Obstacle Course', range: 'Rifle Range' }, ORDER = ['run', 'course', 'range'];
function setObjective(k, v) {
  $('objK').textContent = 'Objective \u00B7 ' + k; if ($('objV').textContent !== v) { $('objV').textContent = v; const o = $('objective'); o.classList.remove('flash'); void o.offsetWidth; o.classList.add('flash'); }
  const at = game.stage === 'penalty' ? ORDER.indexOf(game.penalty) : game.stage === 'roam' ? (save.wings ? 3 : -1) : ORDER.indexOf(game.stage);
  $('objSteps').textContent = ''; if (at >= 0) ORDER.forEach((e, i) => { const s = document.createElement(i < at ? 'u' : i === at ? 'b' : 'span'); s.textContent = (i < at ? '\u2713 ' : i === at ? '\u25B8 ' : '\u25CB ') + STAGE_NAME[e]; $('objSteps').append(s); });
}

