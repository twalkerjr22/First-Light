// How near does any unnamed man's head come to a named man's? Reads the game's own head file and deals the first 200 men.   node tools/heads-check.mjs
import fs from 'fs';
const src = fs.readFileSync(new URL('../src/js/08-trial-heads.js', import.meta.url), 'utf8'), a = src.indexOf('const TRIAL_HEADS = ['), b = src.indexOf('const TRIAL = {');
const { MEN_HEADS, dealtHead, headApart } = new Function(src.slice(a, b) + '; return { MEN_HEADS, dealtHead, headApart };')();
let worst = 9, who = '', under = 0; const names = Object.keys(MEN_HEADS);
for (let i = 0; i < 200; i++) { const R = dealtHead('d' + i); let d = 9, n = ''; for (const k of names) { const v = headApart(R, MEN_HEADS[k]); if (v < d) { d = v; n = k; } } if (d < worst) { worst = d; who = 'man ' + i + ' and ' + n; } if (d < 0.75) under++; }
let pair = 9, pn = ''; for (let x = 0; x < names.length; x++) for (let y = x + 1; y < names.length; y++) { const v = headApart(MEN_HEADS[names[x]], MEN_HEADS[names[y]]); if (v < pair) { pair = v; pn = names[x] + ' and ' + names[y]; } }
console.log('unnamed men dealt: 200; nearest to a named man: ' + worst.toFixed(2) + ' (' + who + '); under the 0.75 line: ' + under);
console.log('named men: the two nearest each other: ' + pair.toFixed(2) + ' (' + pn + ')');
const marks = [...Array(200).keys()].map(i => dealtHead('d' + i)); console.log('of the 200: crew cut ' + marks.filter(r => r.top === 'crew').length + ', combed back ' + marks.filter(r => r.top === 'back').length + ', clipped sides ' + marks.filter(r => r.sides).length + ', moustache ' + marks.filter(r => r.stache).length + ', spectacles ' + marks.filter(r => r.glasses).length + ', scar ' + marks.filter(r => r.scar).length);
