// Checks on the heads in src/js/08-trial-heads.js that need no browser. Run from the top of the repository:
//   node docs/faces/tools/head_check.mjs
// 1. Every per-head list has an entry for every head (a missing entry gives a head of no shape, and no error).
// 2. Every number of a head after the first eight lies inside the range the eight approved heads use (heads 0 to 7 are the standard).
// 3. The skull does not show through the hair: counts the points of the skull that ought to be under the hair (the top and the back
//    of the head) and are not. A point counts as bare when a line from the middle of the head out through it meets no hair beyond it.
// three.js comes from $FL_NODE_MODULES (default /home/claude/real/node_modules).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), NM = process.env.FL_NODE_MODULES || '/home/claude/real/node_modules';
const THREE = await import(pathToFileURL(path.join(NM, 'three/build/three.module.js')).href);
export function load(edit = s => s) { const src = edit(fs.readFileSync(path.resolve(here, '../../../src/js/08-trial-heads.js'), 'utf8')); return new Function('THREE', 'stats', src + '\nreturn { TRIAL_HEADS, TRIAL, trialHeadGeo };')(THREE, {}); }
export function bare(H, i, hat) { const g = H.trialHeadGeo(i, hat), pos = g.getAttribute('position'), col = g.getAttribute('color'), skin = new THREE.Color('#' + H.TRIAL_HEADS[i][0]).multiplyScalar(H.TRIAL.tone), hair = new THREE.Color('#' + H.TRIAL_HEADS[i][1]).multiplyScalar(H.TRIAL.tone);
  const near = (k, c) => Math.abs(col.getX(k) - c.r) + Math.abs(col.getY(k) - c.g) + Math.abs(col.getZ(k) - c.b) < 1e-4, mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster(), mid = new THREE.Vector3(0, 392 - 150, -5), p = new THREE.Vector3(), d = new THREE.Vector3(), seen = new Set(), out = [];
  for (let k = 0; k < pos.count; k++) { if (!near(k, skin)) continue; p.fromBufferAttribute(pos, k); const y = 392 - p.y, key = p.toArray().map(v => v.toFixed(1)).join(); if (seen.has(key)) continue; seen.add(key);
    if (!(y < 80 || (p.z < -20 && y < 130))) continue;   // the crown, and the back of the head above the ears: always under hair
    d.subVectors(p, mid).normalize(); ray.set(p.clone().addScaledVector(d, 0.05), d); const hits = ray.intersectObject(mesh);
    if (!hits.some(h => { const a = h.face.a; return near(a, hair) || col.getX(a) < hair.r * 1.01 && !near(a, skin); })) out.push([Math.round(p.x), Math.round(y), Math.round(p.z)]); }
  return out; }
export function lists(src) {   // the per-head lists inside trialHeadGeo, read out of the source text
  const one = (name, re) => { const m = src.match(re); if (!m) throw new Error('cannot find the list "' + name + '" in 08-trial-heads.js: has the code changed?'); return JSON.parse(m[1]); };
  const num = name => one(name, new RegExp('const ' + name + ' = (\\[[\\d., ]+\\])\\[i\\]'));
  return { W: num('W'), chin: num('chin'), thick: num('thick'), mouth: num('mouth'), height: num('height'), lock: one('lock thickness', /\]\), (\[[\d., ]+\])\[i\] - j \* 1\.6/), styles: one('styles', /const styles = (\[\[\[[\s\S]*?\]\]\]);/), noSideLock: one('side lock', /if \(!(\[[\d, ]*\])\.includes\(i\)\)/) }; }
if (process.argv[1] === fileURLToPath(import.meta.url)) { console.error = () => {};   /* (three.js prints a page about a head with no shape; this check says it in a line) */ const src = fs.readFileSync(path.resolve(here, '../../../src/js/08-trial-heads.js'), 'utf8'), H = load(), L = lists(src), n = H.TRIAL_HEADS.length, A = 8; let bad = 0; const say = t => { bad++; console.log(t); };
  for (const k of ['W', 'chin', 'thick', 'mouth', 'height', 'lock', 'styles']) if (L[k].length !== n) say(`The list "${k}" has ${L[k].length} entries for ${n} heads.`);
  const span = (name, v, all) => { const lo = Math.min(...all), hi = Math.max(...all); return v < lo || v > hi ? `${name} ${v} (the eight use ${lo} to ${hi})` : null; }, lum = hex => { const c = new THREE.Color('#' + hex).multiplyScalar(H.TRIAL.tone); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
  for (let i = A; i < n; i++) { const r = H.TRIAL_HEADS[i], out = [span('jaw', r[3], H.TRIAL_HEADS.slice(0, A).map(h => h[3])), span('nose', r[4], H.TRIAL_HEADS.slice(0, A).map(h => h[4])), ...r[5].map(v => span('fringe', v, H.TRIAL_HEADS.slice(0, A).flatMap(h => h[5]))),
      ...['W', 'chin', 'thick', 'mouth', 'height', 'lock'].map(k => L[k][i] === undefined ? null : span(k, L[k][i], L[k].slice(0, A))), span('brightness of the skin', +lum(r[0]).toFixed(3), H.TRIAL_HEADS.slice(0, A).map(h => +lum(h[0]).toFixed(3))),
      ...(L.styles[i] || []).flatMap((p, k) => ['x', 'y', 'z'].map((c, j) => span(`lock path point ${k} ${c}`, p[j], L.styles.slice(0, A).map(s => s[k][j]))))].filter(Boolean);
    if (out.length) say(`head ${i}: outside the approved range: ${out.join('; ')}`); else console.log(`head ${i}: every number is inside the range the eight approved heads use.`); }
  H.TRIAL_HEADS.forEach((_, i) => { for (const hat of [false, true]) { let b; try { b = bare(H, i, hat); } catch (e) { say(`head ${i}: could not be built (${e.message})`); break; } const nan = Number.isNaN(H.trialHeadGeo(i, hat).boundingSphere.radius); if (nan) { say(`head ${i}: has no shape (a number is missing)`); break; }
    if (b.length) say(`head ${i} ${hat ? 'under a helmet' : 'bare-headed'}: ${b.length} points of skull not under hair, at [x, y, z] ${JSON.stringify(b)}`); } });
  console.log(bad ? `${bad} thing(s) to look at, above.` : 'All well: lists complete, numbers in range, the skull under the hair on every head.'); }
