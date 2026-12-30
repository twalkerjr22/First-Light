// ---------- the men: the cadre, your platoon, and everyone else going about the morning ----------
const footGeo = new THREE.PlaneGeometry(1.25, 1.25).rotateX(-Math.PI / 2), footMat = new THREE.MeshBasicMaterial({ map: glowTex([[0, 'rgba(0,0,0,.62)'], [0.45, 'rgba(0,0,0,.34)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
const UP = new THREE.Vector3(0, 1, 0), nrm = new THREE.Vector3();
const footMesh = new THREE.InstancedMesh(footGeo, footMat, 72); footMesh.frustumCulled = false; footMesh.renderOrder = 2; footMesh.count = 0; scene.add(footMesh);
const TLEN = TR.length - 1, SEGLEN = trailCurve.getLength() / TLEN, TL = TLEN * SEGLEN, startS = 0;
const lowFloor = (x, z) => { for (const f of floors) if (f[4] < 0.6 && x >= f[0] && x <= f[1] && z >= f[2] && z <= f[3]) return f[4]; return 0; };   // a hut's floor or door step under a man (the towers' and the mock aircraft's floors are left to the player)
function trailAt(s, out) { const f = clamp(s / SEGLEN, 0, TLEN - 1e-3), i = f | 0, u = f - i, a = TR[i], b = TR[i + 1]; out.x = lerp(a.x, b.x, u); out.z = lerp(a.z, b.z, u); const L = Math.hypot(b.x - a.x, b.z - a.z) || 1; out.dx = (b.x - a.x) / L; out.dz = (b.z - a.z) / L; return out; }
// the trail, carried on south of the gate into camp so the platoon can form up there (negative distances)
function lineAt(s, out) { if (s >= 0) return trailAt(s, out); out.x = 0; out.z = -38 - s; out.dx = 0; out.dz = -1; return out; }
function setAnim(r, name, scale = 1) { if (r.cur !== name) { const a = r.acts[name], b = r.acts[r.cur]; if (r.cur === 'Loco') locoLeave(r); a.reset().setEffectiveWeight(1).fadeIn(0.25).play(); if (b) b.fadeOut(0.25); r.cur = name; } r.acts[name].timeScale = scale; }
const men = [], mates = [], cadre = {}, SKINS = {}, tp = {}, tmpO = { lift: 0, mode: 'run' };
let squadState = 'hold', frameNo = 0;
// the same figure painted many ways, so the company is not fifty copies of one man: skin from fair to a deep Mediterranean tan, hair from blond to black,
// and every measurement of the face (eye spacing and shape, brows, nose, mouth) moved about; each man also gets his own height and head shape
// Fair through olive to a Mediterranean tan. The Army of 1942-45 was segregated, so there are no Black men in this company and no man here may read as one;
// some may look Italian or Latino (there were Latino men in the real Easy Company). In full sun the picture's grading deepens and warms skin a good deal, so the
// deepest tones are judged in the rendered picture, not by their numbers, and the dealt features keep clear of a broad nose with full lips.
const SK = { fair: 0xe2b48f, light: 0xd3a07a, sun: 0xcb9872, tan: 0xc8956f, gold: 0xc39068, olive: 0xbb8960, bronze: 0xb5835a };
const HR = { black: 0x15110d, dark: 0x2a1f16, brown: 0x4a3523, sandy: 0x8a6a3c, red: 0x7a3a1c, blond: 0xb89a5a, grey: 0x77736b };
const PTK = { jacket: 0xdcd7c8 };
const LOOKS = {
  od0: {},
  od1: { seed: 3, uni: { skin: SK.olive, hair: HR.black }, eye: '#33241a', face: { nose: 1.15, mouth: 22, lipT: 3.8, brow: 7.5, blush: 0.12 } },
  od2: { seed: 7, uni: { skin: SK.fair, hair: HR.sandy }, eye: '#5a7a4a', face: { eyeGap: 25, nose: 0.9, mouth: 19, brow: 5 } },
  od3: { seed: 15, uni: { skin: SK.bronze, hair: HR.black }, eye: '#2e2018', stubble: true, face: { nose: 1.2, mouth: 22, brow: 8, browTilt: 2, eyeW: 12, blush: 0.1 } },
  od4: { seed: 17, uni: { skin: SK.light, hair: HR.black }, eye: '#3a2a1c', stubble: true, face: { brow: 9, browTilt: 3, eyeGap: 29, nose: 1.1 } },
  od5: { seed: 19, uni: { skin: SK.olive, hair: HR.dark }, eye: '#4a3a2a', moustache: true, face: { eyeH: 5, eyeW: 10, nose: 1.15, mouth: 20 } },
  od6: { seed: 21, uni: { skin: SK.fair, hair: HR.red }, eye: '#5b7f9a', face: { eyeGap: 26, brow: 5.5, mouth: 22, smile: -2, blush: 0.3 } },
  od7: { seed: 23, uni: { skin: SK.gold, hair: HR.dark }, eye: '#3a2a1c', face: { nose: 1.1, mouth: 22, lipT: 3.8, blush: 0.12, eyeGap: 28, scar: true } },
  od8: { seed: 25, uni: { skin: SK.tan, hair: HR.blond }, eye: '#6a8a5a', face: { eyeH: 7, eyeW: 12, brow: 5, mouth: 18, nose: 0.95, mole: true } },
  od9: { seed: 27, uni: { skin: SK.sun, hair: HR.black }, eye: '#2e2018', face: { eyeH: 4.3, eyeW: 11.5, lid: 1, brow: 6, browTilt: -2, nose: 1.05, mouth: 20 } },
  hale: { seed: 11, rank: 'sgt', uni: { skin: 0xc8946e, hair: HR.dark }, eye: '#4a3a2a', stubble: true, face: { old: true, bags: true, brow: 7.5 } },
  whitlock: { seed: 29, rank: 'sgt', uni: { skin: SK.olive, hair: HR.black }, eye: '#2e2018', face: { nose: 1.15, lipT: 3.8, blush: 0.1, old: true, mouth: 23, brow: 8 } },
  baines: { seed: 31, rank: 'cpl', uni: { skin: SK.light, hair: HR.sandy }, eye: '#5b7f9a', face: { eyeGap: 25, brow: 5, mouth: 19, nose: 0.92 } },
  tolliver: { seed: 33, rank: 'sgt', uni: { skin: SK.olive, hair: HR.grey }, eye: '#4a5f6e', moustache: true, face: { old: true, bags: true, brow: 8, browTilt: 2 } },
  nco: { seed: 35, rank: 'sgt', uni: { skin: SK.tan, hair: HR.brown }, eye: '#4a3a2a', stubble: true, face: { brow: 8, browTilt: 3, nose: 1.1, mouth: 22 } },
  pt0: { seed: 5, tee: true, bare: true, uni: { ...PTK, skin: 0xc9966f, hair: HR.dark } },
  pt1: { seed: 9, tee: true, bare: true, uni: { ...PTK, skin: SK.olive, hair: HR.black }, eye: '#33261a', face: { nose: 1.15, mouth: 22, brow: 7.5 } },
  pt2: { seed: 37, tee: true, bare: true, uni: { ...PTK, skin: SK.fair, hair: HR.blond }, eye: '#5b7f9a', face: { eyeGap: 26, brow: 5, mouth: 19 } },
  pt3: { seed: 39, tee: true, bare: true, uni: { ...PTK, skin: SK.bronze, hair: HR.dark }, eye: '#2e2018', face: { nose: 1.2, mouth: 23, eyeW: 12, browTilt: 2 } },
  officer: { seed: 13, cap: true, web: false, rank: 'none', moustache: true, uni: { jacket: 0xa3956a, trousers: 0x8c7d70, skin: 0xc49272, hair: 0x4a3a2a, patch: 0x9a8a6e }, face: { old: true, brow: 7.5, browTilt: 3, mouth: 19 } },
};
// ---------- a face of his own for every man ----------
// A look (above) gives a man his kit, his complexion and his hair. His face is his own: dealt from his number in the roll, so that no two men in camp are alike and
// he is the same man every time the game is loaded. Each man is also dealt one mark to know him by (and sometimes a second), in turn, so men who stand together differ.
// The men with names have faces set by hand, to suit who they are (FACES). Nothing here is meant to be comic: every range stays inside what a real face does.
const EYES = ['#33241a', '#3a2a1c', '#2e2018', '#4a3a2a', '#4a3a2a', '#5a4630', '#6b5a3a', '#4a5f6e', '#5b7f9a', '#5a7a4a', '#6f7f86'], EYES_DARK = ['#2e2018', '#33241a', '#3a2a1c', '#4a3a2a', '#5a4630'];
const MARKS = ['squint', 'heavyBrow', 'scarCheek', 'hooded', 'tash', 'gaunt', 'wideEyes', 'mole', 'stubble', 'bigEars', 'fullCheeks', 'scarBrow', 'thinLips', 'crook', 'closeEyes', 'sideburns', 'sunburn', 'pencil', 'fullLips', 'crow', 'archBrow', 'smallEars', 'scarLip', 'frown'];
function dealMark(k, F, O, r) { const side = r() < 0.5 ? -1 : 1;
  if (k === 'squint') { r(); F.eyeH = 4.3; F.lid = 1.3; F.crow = true; } else if (k === 'heavyBrow') { F.brow = 9.6 + r() * 1.6; F.browLong = 3; } else if (k === 'scarCheek') { F.scar = true; F.scarSide = side; } else if (k === 'hooded') { F.lid = 2.2 + r() * 0.8; F.eyeH = 4.6; }
  else if (k === 'tash') { O.moustache = true; F.tash = r() < 0.5 ? 'full' : 'chevron'; } else if (k === 'gaunt') { F.cheek = -1; F.jaw = 0.9; } else if (k === 'wideEyes') { F.eyeGap = 30.5; F.eyeW = 12.6; } else if (k === 'mole') F.mole = [side * (16 + r() * 22), 0.2 + r() * 0.2];
  else if (k === 'stubble') { O.stubble = true; F.heavy = true; } else if (k === 'bigEars') F.ear = 1.28; else if (k === 'fullCheeks') { F.cheek = 1; F.jaw = 0; F.blush = 0.28; } else if (k === 'scarBrow') { F.scar = 'brow'; F.scarSide = side; }
  else if (k === 'thinLips') { F.lipT = 2.3; F.mouth = 22 + r() * 2; } else if (k === 'crook') F.crook = side; else if (k === 'closeEyes') { F.eyeGap = 23.6; F.eyeW = 10; } else if (k === 'sideburns') F.sideburn = 0.3; else if (k === 'sunburn') F.sunburn = 1;
  else if (k === 'pencil') { O.moustache = true; F.tash = 'pencil'; } else if (k === 'fullLips') { F.lipT = 4.1; F.lowLip = true; } else if (k === 'crow') { F.crow = true; F.bags = true; } else if (k === 'archBrow') { F.arch = 3.4; F.brow = 5; } else if (k === 'smallEars') F.ear = 0.8;
  else if (k === 'scarLip') { F.scar = 'lip'; F.scarSide = side; } else if (k === 'frown') { F.smile = 2.2; F.browTilt = 4.5; } }
function manFace(L, i) {   // the face of the i-th man made, in look L: what to paint (o, face) and the cut of his head
  let s = ((i + 1) * 2654435761 + (L.seed || 1) * 40503) >>> 0; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, rng = (a, b) => a + r() * (b - a), dark = ((L.uni && L.uni.hair) ?? 0) < 0x4a3524;
  for (let k = 0; k < 4; k++) r();
  const F = { eyeGap: rng(25, 29.6), eyeW: rng(9.8, 12.6), eyeH: rng(4.6, 7), lid: 0, eyeTilt: rng(-1.6, 1.6), brow: rng(4.6, 8.8), browTilt: rng(-2, 3.6), arch: rng(-1, 1.8), nose: rng(0.88, 1.22), mouth: rng(18, 24), lipT: rng(2.9, 4.2), smile: rng(-1.4, 1.4), blush: rng(0.05, 0.26), jaw: rng(0, 0.6), cheek: rng(-0.5, 0.5), ear: rng(0.9, 1.12) };
  const O = { eye: (dark ? EYES_DARK : EYES)[(r() * (dark ? EYES_DARK : EYES).length) | 0], stubble: r() < 0.22, moustache: false, freckles: false }, age = r(); if (age > 0.86) { F.old = true; F.bags = r() < 0.6; F.crow = r() < 0.5; } else if (age > 0.66) F.bags = r() < 0.35;
  dealMark(MARKS[(i * 7 + 3) % MARKS.length], F, O, r); if (r() < 0.4) dealMark(MARKS[(r() * MARKS.length) | 0], F, O, r);
  const g3 = k => clamp(((r() + r() + r()) / 1.5 - 1) * 1.5 * (k || 1), -1.3, 1.3), sh = { jaw: g3(), chin: g3(), jut: g3(0.7), cheek: g3(), brow: g3(0.8), cheekbone: g3(), nose: g3(), noseLong: g3(), noseWide: g3(0.55), bridge: g3(), skull: g3(0.8), wide: g3(), long: g3(), lipLong: g3(0.8), noseUp: g3(0.9), mouthWide: 0 };   // the cut of his face: so much of each, either way
  if (F.cheek <= -1) { sh.cheek = -1.2; sh.cheekbone = 0.9; } else if (F.cheek >= 1) sh.cheek = 1.2; if (F.brow > 9.5) sh.brow = 1.2; if (F.crook) { sh.bridge = 1.2; sh.noseWide = 0.4; } if (F.jaw >= 0.9) sh.jaw = Math.max(sh.jaw, 0.8);   // the paint and the shape agree
  return { face: F, o: O, shape: sh, head: [rng(0.93, 1.08), rng(0.95, 1.07), rng(0.95, 1.07)], tall: rng(0.95, 1.05) };
}
// The men with names. Each is drawn to suit the man on the men's page; complexion and hair still come from his look.
const FACES = {
  'Capt. Rourke': { o: { eye: '#4a5f6e', moustache: true }, face: { tash: 'pencil', old: true, crow: true, brow: 7.5, browTilt: 3.6, arch: 1, eyeH: 5, eyeW: 11, lid: 0.8, mouth: 20, lipT: 2.8, jaw: 0.9, cheek: -0.5 }, shape: { jaw: 0.6, chin: 0.5, cheek: -0.6, brow: 0.5, cheekbone: 0.6, nose: 0.2, noseLong: 0.5, bridge: 0.7 }, head: [0.98, 1.05, 1] },
  'Sgt. Hale': { o: { eye: '#4a3a2a', stubble: true }, face: { heavy: true, old: true, bags: true, crow: true, brow: 9.6, browLong: 3, browTilt: 2, scar: 'brow', scarSide: -1, eyeH: 4.8, lid: 1.4, mouth: 23, lipT: 3, smile: 1.2, jaw: 1, crook: 1 }, shape: { jaw: 1.1, chin: -0.2, jut: 0.5, cheek: 0.2, brow: 1.2, nose: 0.8, noseWide: 0.3, bridge: 1 }, head: [1.07, 1, 1.03] },
  'S/Sgt. Tolliver': { o: { eye: '#4a5f6e', moustache: true }, face: { tash: 'chevron', old: true, bags: true, brow: 8, browTilt: 1, arch: 1.5, eyeH: 5.6, eyeTilt: -1.4, mouth: 21, cheek: 0.5, ear: 1.12 }, shape: { jaw: 0.2, chin: 0.2, cheek: 0.7, brow: 0.3, nose: 0.5, noseLong: 0.3, noseWide: 0.1 }, head: [1.04, 0.99, 1.02] },
  'Cpl. Baines': { o: { eye: '#5b7f9a' }, face: { eyeGap: 25, eyeW: 10.2, eyeH: 4.8, eyeTilt: 1.4, brow: 5, browTilt: 1, mouth: 20, smile: -1.4, nose: 0.92, ear: 1.15, sideburn: 0.24 }, shape: { jaw: -0.7, chin: 0.6, cheek: -0.5, cheekbone: 0.5, nose: -0.5, noseLong: 0.6, noseWide: -0.6 }, head: [0.95, 1.04, 0.98] },
  'Sgt. Whitlock': { o: { eye: '#2e2018' }, face: { old: true, brow: 9.2, browLong: 2, browTilt: 1.5, eyeGap: 28.5, eyeH: 5.4, lid: 1, nose: 1.1, mouth: 23, lipT: 3.1, jaw: 1, cheek: 0.3, blush: 0.1, crow: true }, shape: { jaw: 1.2, chin: 0.3, jut: 0.4, cheek: 0.4, brow: 0.9, nose: 0.4, noseLong: 0.3, noseWide: 0.1, bridge: 0.5 }, head: [1.08, 1.01, 1.04] },
  'Cpl. Dunne': { o: { eye: '#5a4630', moustache: true }, face: { tash: 'pencil', brow: 4.6, arch: 3.2, browTilt: 2.6, eyeGap: 25.4, eyeW: 10.4, eyeH: 5, mouth: 19, lipT: 2.3, smile: 0.8, cheek: -0.7, jaw: 0.6, nose: 0.9, ear: 0.92 }, shape: { jaw: -1, chin: 0.9, cheek: -1, cheekbone: 0.8, brow: -0.3, nose: -0.2, noseLong: 0.8, noseWide: -0.8, bridge: 0.5 }, head: [0.93, 1.07, 0.98] },
  'Pfc. Marchetti': { skin: SK.bronze, hair: HR.black, o: { eye: '#33241a', stubble: true }, face: { brow: 9, browLong: 3, browTilt: 0, lid: 2.4, eyeH: 5, eyeW: 12, eyeTilt: -1, mouth: 23, lipT: 3.2, nose: 1.1, jaw: 0.5, blush: 0.12 }, shape: { jaw: 0.5, chin: -0.2, cheek: 0.5, brow: 0.6, nose: 0.7, noseLong: 0.6, noseWide: 0, bridge: 0.9 }, head: [1.03, 1, 1.03] },
  'Pvt. Hollis': { o: { eye: '#5a7a4a' }, face: { eyeGap: 26, eyeW: 12.4, eyeH: 6.8, eyeTilt: -1.6, brow: 4.6, browTilt: -1.5, arch: 1.4, mouth: 18, lipT: 3, smile: 0.6, nose: 0.9, cheek: -0.2, ear: 0.9 }, shape: { jaw: -0.8, chin: -0.3, cheek: -0.3, brow: -0.7, nose: -0.8, noseWide: -0.5, bridge: -0.6 }, head: [0.95, 1.03, 0.98] },
  'Pvt. Brennan': { skin: SK.fair, hair: HR.red, o: { eye: '#5b7f9a' }, face: { eyeGap: 27, eyeW: 11.6, eyeH: 6.2, eyeTilt: 1, brow: 5.6, arch: 2.4, mouth: 24.5, lipT: 3.6, smile: -2.2, blush: 0.3, cheek: 0.8, ear: 1.26, sunburn: 0.6 }, shape: { jaw: 0.1, chin: -0.5, cheek: 1.1, brow: -0.4, nose: -0.3, noseLong: -0.3, noseWide: 0.1, bridge: -0.9 }, head: [1.02, 0.98, 1] },
  'Pvt. Oyler': { o: { eye: '#4a3a2a', stubble: true }, face: { heavy: true, bags: true, brow: 8, browTilt: 4.6, eyeH: 4.8, lid: 1.8, eyeTilt: -1.8, mouth: 21, lipT: 3, smile: 2.4, cheek: -0.6, jaw: 0.4, mole: [24, 0.3] }, shape: { jaw: -0.2, chin: 0.7, jut: -0.5, cheek: -0.9, brow: 0.5, nose: 0.4, noseLong: 0.9, bridge: 0.3 }, head: [1, 0.97, 1.02] },
  'Pvt. Lindqvist': { skin: SK.fair, hair: HR.blond, o: { eye: '#5b7f9a' }, face: { brow: 6.4, browTilt: 3.8, browLong: 2, eyeGap: 28, eyeW: 11.4, eyeH: 5.2, eyeTilt: 1.6, mouth: 21, lipT: 2.9, jaw: 1, cheek: -0.3, scar: 'lip', scarSide: 1, nose: 1, sunburn: 0.5 }, shape: { jaw: 1.1, chin: 0.6, jut: 0.7, cheek: -0.4, cheekbone: 0.9, brow: 0.4, noseLong: 0.2, noseWide: -0.4 }, head: [1.04, 1.04, 1.02] },
  'Pvt. Castellano': { skin: SK.olive, hair: HR.black, o: { eye: '#3a2a1c' }, face: { glasses: true, brow: 5.4, arch: 2, browTilt: -0.5, eyeGap: 26.6, eyeW: 11, eyeH: 5.8, mouth: 19.5, lipT: 3.2, cheek: -0.5, nose: 1.06, ear: 1.05, sideburn: 0.22 }, shape: { jaw: -0.9, chin: 0.5, cheek: -0.7, brow: -0.5, nose: 0.3, noseLong: 0.7, noseWide: -0.6, bridge: 0.8 }, head: [0.94, 1.06, 0.99] },
  'Pvt. Rudd': { o: { eye: '#2e2018', stubble: true }, face: { heavy: true, crook: -1, scar: true, scarSide: -1, brow: 8.6, browTilt: 3.4, eyeGap: 27, eyeW: 10.2, eyeH: 4.4, lid: 1.6, mouth: 22, lipT: 2.7, smile: 1.4, jaw: 1, cheek: -0.4, ear: 1.1 }, shape: { jaw: 1, chin: -0.3, jut: 0.6, cheek: -0.2, brow: 1.1, cheekbone: 0.5, nose: 0.7, noseWide: 0.3, bridge: 1.2 }, head: [1.05, 0.98, 1.04] },
  'Pfc. Novak': { o: { eye: '#5a4630', moustache: true }, face: { tash: 'pencil', brow: 6, browTilt: 1.2, arch: 2.6, eyeGap: 26, eyeW: 10.6, eyeH: 4.6, eyeTilt: 1.8, lid: 0.8, mouth: 22, lipT: 3, smile: -1.6, mole: [-20, 0.26], cheek: -0.2, sideburn: 0.3 }, shape: { jaw: -0.5, chin: 0.4, jut: -0.2, cheek: -0.4, cheekbone: 0.7, brow: -0.2, nose: -0.1, noseLong: 0.9, noseWide: -0.7, bridge: 0.3 }, head: [0.97, 1.02, 1] },
  'Pvt. Avery': { o: { eye: '#5a7a4a' }, face: { eyeGap: 27.5, eyeW: 12.8, eyeH: 7.2, eyeTilt: -0.6, brow: 4.4, browTilt: -2, arch: 2.2, mouth: 19, lipT: 3.9, lowLip: true, smile: -0.8, nose: 0.86, blush: 0.32, cheek: 1, jaw: 0, ear: 1.14 }, shape: { jaw: -0.9, chin: -0.9, jut: -0.5, cheek: 1.2, brow: -1, nose: -1.1, noseWide: 0.1, bridge: -0.9 }, head: [0.99, 0.97, 0.98] },
  'T/5 Pruitt': { o: { eye: '#6b5a3a' }, face: { brow: 6.2, browTilt: -2.2, arch: 1.6, eyeGap: 27.4, eyeW: 11.8, eyeH: 6, eyeTilt: -1.8, bags: true, mouth: 21, lipT: 3.6, smile: -0.6, cheek: 0.3, jaw: 0.3, crow: true, nose: 1.1 }, shape: { jaw: 0.1, chin: 0.1, cheek: 0.5, brow: -0.3, nose: 0.5, noseLong: -0.2, noseWide: 0.1, bridge: -0.2 }, head: [1.01, 1.02, 1] },
};
// The proportions of each named man's face, so that no two are built on the same plan: how wide the face is, how long below the eyes, how long the upper lip,
// whether the nose turns up or down. (Each from about -1 to 1; the men without names are dealt theirs.) Drafts for Troy, like the rest of FACES.
const RATIOS = { 'Capt. Rourke': { long: 0.7, wide: -0.6, noseUp: -0.3, lipLong: 0.3 }, 'Sgt. Hale': { wide: 0.9, long: -0.4, lipLong: 0.5, noseUp: -0.5 }, 'S/Sgt. Tolliver': { long: 0.3, wide: 0.2, noseUp: -0.6, lipLong: 0.6 }, 'Cpl. Baines': { wide: -0.3, long: -0.2, noseUp: 0.6, lipLong: -0.4 },
  'Sgt. Whitlock': { wide: 0.7, long: 0.2, lipLong: 0.2, noseUp: -0.2 }, 'Cpl. Dunne': { wide: -0.9, long: 0.9, noseUp: 0.2, lipLong: -0.3 }, 'Pfc. Marchetti': { wide: 0.5, long: -0.1, noseUp: -0.4, lipLong: 0.1 }, 'Pvt. Hollis': { wide: -0.4, long: 0.4, noseUp: 0.3, lipLong: 0.4 },
  'Pvt. Brennan': { wide: 0.3, long: -0.6, noseUp: 0.9, lipLong: -0.6 }, 'Pvt. Oyler': { wide: 0.6, long: 0.5, noseUp: -0.7, lipLong: 0.8 }, 'Pvt. Lindqvist': { wide: 0.1, long: 0.6, noseUp: 0.1, lipLong: -0.2 }, 'Pvt. Castellano': { wide: -0.7, long: 0.3, noseUp: -0.2, lipLong: 0.1 },
  'Pvt. Rudd': { wide: 1, long: -0.5, noseUp: -0.3, lipLong: 0.3 }, 'Pfc. Novak': { wide: -0.2, long: -0.3, noseUp: 0.5, lipLong: -0.5 }, 'Pvt. Avery': { wide: 0.2, long: -0.9, noseUp: 0.8, lipLong: -0.7 }, 'T/5 Pruitt': { wide: 0, long: 0.2, noseUp: 0.2, lipLong: 0.5 } };
for (const n in RATIOS) if (FACES[n]) FACES[n].shape = { ...(FACES[n].shape || {}), ...RATIOS[n] };
// Round wire spectacles, made once and worn by whoever has them: two rims, a bridge over the nose and arms back to the ears, set out on the head in metres.
let specsGeo = null; const specsMat = new THREE.MeshStandardMaterial({ color: 0x2a2520, roughness: 0.45, metalness: 0.6 }), lensMat = new THREE.MeshStandardMaterial({ color: 0xdfe8ee, roughness: 0.15, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false });
const mergeGeo = list => { const g2 = new THREE.BufferGeometry(), pos = [], nor = []; for (const q of list) { pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); } g2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g2.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g2; };
function spectacles() {
  if (!specsGeo) { const E = HEAD_EYE, z = E.z - 0.0125, y = E.y + 0.0015, R = 0.0168, parts = [], lens = [];
    for (const s of [-1, 1]) { parts.push(new THREE.TorusGeometry(R, 0.0011, 5, 22).translate(s * (E.x + 0.001), y, z)); lens.push(new THREE.CircleGeometry(R, 18).rotateY(Math.PI).translate(s * (E.x + 0.001), y, z));
      const a = new THREE.Vector3(s * (E.x + 0.001 + R), y + 0.003, z), b = new THREE.Vector3(s * 0.0745, HEAD.ear[1] - 0.004, 0.012), arm = new THREE.CylinderGeometry(0.0009, 0.0009, a.distanceTo(b), 4).rotateX(Math.PI / 2); arm.lookAt(b.clone().sub(a)); arm.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); parts.push(arm); }
    parts.push(new THREE.TorusGeometry(0.0062, 0.001, 4, 10, Math.PI).translate(0, y + 0.0015, z - 0.0005));
    specsGeo = [mergeGeo(parts.map(g2 => g2.toNonIndexed())), mergeGeo(lens.map(g2 => g2.toNonIndexed()))]; }
  const o = new THREE.Group(), f = new THREE.Mesh(specsGeo[0], specsMat), l = new THREE.Mesh(specsGeo[1], lensMat); o.add(f, l); o.matrixAutoUpdate = false; o.matrix.copy(trooper.headM); return o;
}
function setFace(m, F) {   // paint this man's own skin sheet and hang it on him; called when he is made, and again when a named man is given his name
  const L = m.L, FL = { ...L, ...F.o, face: F.face }; if (F.skin || F.hair) { FL.uni = { ...L.uni }; if (F.skin) m.skin = FL.uni.skin = F.skin; if (F.hair) FL.uni.hair = F.hair; }   /* a named man can have a complexion of his own, whatever kit he was made in */ FL.freckles = false;   /* no freckles on anyone (Troy, 21 Dec) */ m.face0 = F.face; if (m.fig2) FL.fig2 = true; const old = m.skinMat, tex = paintTrooper(FL, 'skin').tex; if (LOW) tex.anisotropy = 4;
  m.skinMat = trooperMat(tex, null, 1, !!m.fig2 && FIG3); shedSheet(tex); m.mesh.material = m.gpt && m.gptSkin ? [GPT_MAT, m.gptSkin] : [SKINS[m.fig2 ? m.key + '+2' : m.key], m.skinMat];   /* (a man in ChatGPT's body keeps its own two materials: it has no painted sheet) */ m.FL = FL; m.eyeM = null; if (old) { old.map.dispose(); old.dispose(); }
  m.headF = F.head; if (m.B.Head) m.B.Head.scale.set(F.head[0], F.head[1], F.head[2]); if (F.tall) m.o.scale.setScalar(F.tall);
  const Ff = F.face || {}, sh = { ears: clamp(((Ff.ear ?? 1) - 1) * 3.5, -1, 0.45), eyeGap: clamp(((Ff.eyeGap ?? 27) - 27) / 3, -1, 1), lips: clamp(((Ff.lipT ?? 3.4) - 3.4) / 0.9, -1, 1) + (Ff.lowLip ? 0.3 : 0), ...(F.shape || {}) }; sh.mouthWide = clamp(((Ff.mouth ?? 21) - 21) / 3, -1, 1);   // what the paint says of his ears, eyes and lips, the carving says too
  const inf = m.mesh.morphTargetInfluences; if (inf) MORPHS.forEach((k, n) => { if (n !== GRIP_L && n !== GRIP_R && n !== FLAT_R && n !== TRIG_R) inf[n] = sh[k] || 0; });   // the cut of his face (his hands are left as they are)
  m.sh = sh; if (m.fig2 && FIG3) faceShape(m);
  if (m.specs) { m.B.Head.remove(m.specs); m.specs = null; } if (Ff.glasses && HEAD_STYLE !== 'painted' && m.B.Head && trooper.headM) { m.specs = spectacles(); m.B.Head.add(m.specs); }   // round wire spectacles are a thing he wears, not paint
}
const OD = ['od0', 'od1', 'od2', 'od3', 'od4', 'od5', 'od6', 'od7', 'od8', 'od9'], PT = ['pt0', 'pt1', 'pt2', 'pt3'];
// Mercer's platoon at its real size: 35 men in a headquarters, two rifle squads of twelve and a 60 mm mortar squad of six (the February 1942 table for a parachute rifle platoon).
// The first twelve (NAMES) are the men you come to know. The rest (PLATOON_MORE) have a name, a face, a rank and a squad, and say little.
// Each row: name, the kit he is made in, complexion, hair, squad. Names are drafts for Troy to change.
const SQUADS = ['Headquarters', '1st Squad', '2nd Squad', 'Mortar squad'];
const SQUAD_OF = { 'Sgt. Whitlock': 0, 'T/5 Pruitt': 0, 'Cpl. Dunne': 1, 'Pfc. Marchetti': 1, 'Pvt. Hollis': 1, 'Pvt. Brennan': 1, 'Pvt. Oyler': 1, 'Pvt. Lindqvist': 2, 'Pvt. Castellano': 2, 'Pvt. Rudd': 2, 'Pfc. Novak': 2, 'Pvt. Avery': 2 };
const PLATOON_MORE = [
  ['T/5 Garrity', 'od2', 'light', 'brown', 0], ['Pvt. Weiss', 'od4', 'fair', 'dark', 0], ['Pvt. Tate', 'od8', 'sun', 'sandy', 0],
  ['Sgt. Kessler', 'nco', 'light', 'blond', 1], ['Pfc. Halloran', 'od6', 'fair', 'brown', 1], ['Pvt. Bowers', 'od0', 'tan', 'brown', 1], ['Pvt. Kowalczyk', 'od2', 'fair', 'blond', 1], ['Pvt. Sutter', 'od9', 'sun', 'dark', 1], ['Pvt. Morales', 'od3', 'bronze', 'black', 1], ['Pvt. Fenn', 'od4', 'light', 'sandy', 1],
  ['Sgt. Maddox', 'nco', 'tan', 'dark', 2], ['Cpl. Reyes', 'baines', 'olive', 'black', 2], ['Pfc. Driscoll', 'od6', 'fair', 'red', 2], ['Pvt. Yancey', 'od5', 'sun', 'brown', 2], ['Pvt. Petrakis', 'od1', 'olive', 'black', 2], ['Pvt. Ames', 'od8', 'light', 'brown', 2], ['Pvt. Coates', 'od7', 'gold', 'dark', 2],
  ['Sgt. Dobbs', 'nco', 'sun', 'brown', 3], ['Cpl. Vance', 'baines', 'light', 'dark', 3], ['Pfc. Abbott', 'od2', 'fair', 'sandy', 3], ['Pvt. Zielinski', 'od4', 'light', 'blond', 3], ['Pvt. Harlan', 'od3', 'tan', 'black', 3], ['Pvt. Mabry', 'od7', 'gold', 'brown', 3],
];
const KNOWN = 12;   // how many of the platoon are the known men; they keep the places they always had in every scene
const NAMES = ['Sgt. Whitlock', 'Cpl. Dunne', 'Pfc. Marchetti', 'Pvt. Hollis', 'Pvt. Brennan', 'Pvt. Oyler', 'Pvt. Lindqvist', 'Pvt. Castellano', 'Pvt. Rudd', 'Pfc. Novak', 'Pvt. Avery', 'T/5 Pruitt'];
function makeSkin(key) { const L = LOOKS[key]; let tex = trooperSkin, sheet = trooperSheet; if (key !== 'od0') { const pt = paintTrooper(L); tex = pt.tex; sheet = pt.cv; if (LOW && key !== 'mercer') { const c = document.createElement('canvas'); c.width = c.height = 768; c.getContext('2d').drawImage(pt.cv, 0, 0, 768, 768); tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; } } SKINS[key] = trooperMat(tex, sheet); shedSheet(tex); }   // phone quality gets the same sheets at three quarters of the size (it was half, which showed as a blur close to); Lt. Mercer, who is looked at closely on the player screen, keeps his whole
// The low-poly figure's face: the same man, his eyes and brows redrawn for the flat face (the paint is eyeLow in 08-soldier-figure.js). Each number here is taken from the
// number his first face was dealt, so a man with narrow eyes still has the narrowest and a man with a heavy brow the heaviest; where his lid and his brow peak is his own too.
// The cut of his head. On the low-poly figure the head is a shape of its own hung on the head bone (08-trial-heads.js), so the first figure's sliders are all at rest and
// the bone has the same scale on every man: the helmet hangs on it, and the Army's helmet came in one size.
function faceShape(m) { const low = !!m.fig2 && FIG3, h = m.headF || [1, 1, 1], inf = m.mesh.morphTargetInfluences, sh = m.sh || {};
  if (m.B.Head) { if (low) m.B.Head.scale.setScalar(m.gpt ? 1 : FIG_HEAD);   /* (the same for every man: the helmet hangs on this bone, and the Army's helmet came in one size. A man's own width of face is in his head's shape, not in this) */ else m.B.Head.scale.set(h[0], h[1], h[2]); }
  if (inf) MORPHS.forEach((k, n) => { if (n !== GRIP_L && n !== GRIP_R && n !== FLAT_R && n !== TRIG_R) inf[n] = low ? 0 : sh[k] || 0; }); setBuild(m); }
// Put a man in the rebuilt figure, or back in the first one. His skeleton, face and everything he is doing stay as they are: only the shape he is drawn with and the sheet
// painted for it change. Only men in helmet and web gear have a rebuilt figure so far.
// ChatGPT's soldier in place of our own low-poly body (the look test's Body button): the field kit, the officer in his cap, the training kit. Our heads either way.
// The men's cloth. The blue of the running trunks takes no shine: with the sun low behind a runner, cotton glared white along the seat and read as bare skin (27 Dec).
const gptCloth = () => { const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: !SMOOTH_MEN, roughness: 0.86, metalness: 0, envMapIntensity: 0.62 });
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n if (vColor.b > vColor.r * 2.0) { material.specularColor *= 0.15; material.specularF90 *= 0.06; }'); }; mat.envMapIntensity = 0.95; return bodyPaint(mat); };
let GPT_BODY = !new URLSearchParams(location.search).has('ourbody'), GPT_MAT = null;   // (on from 25 Dec; `?ourbody` starts with our own low-poly body instead, and the look test's Body button swaps them)
// A head on ChatGPT's soldier. It is bound to the skeleton, not hung on the head bone (26 Dec; Troy, of the neck, three times: "something weird going on with the neck... make
// the neck connect to the head so it doesn't look like two pieces"; "Still there"; "It's when the character turn their heads. I want the head and neck to be one connected part").
// His soldier had a neck of its own, fixed to the neck bone, and our head brought a second one, fixed to the head: standing straight one sat inside the other, and when a man
// turned his head to look at you they parted. Now there is one neck, the head's. Everything from the chin up goes wholly with the head bone; below the chin each point goes partly
// with the head and partly with the neck bone, more with the neck the lower it is, and wholly with it inside the collar. So when the head turns, the neck turns with it and stays in the collar.
const GPT_HEADS = {}, NECK_STILL = 345;   // (NECK_STILL: from here down, in the heads' own measure, the neck does not move with the head at all: about the top of the collar)
function gptHead(m, i, hat, ex) { trialHead(0, true); if (PNT.heads) { const o = new THREE.SkinnedMesh(paintedHead(facePick(m), hat), TRIAL.mat); o.userData.pick = i; o.userData.hat = hat; o.userData.painted = true; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.bind(m.mesh.skeleton, m.mesh.bindMatrix); return headShadow(o, new THREE.Vector3().setFromMatrixColumn(trooper.gptHeadBind, 0).length()); } const key = i + (hat ? 'h' : 'b') + (ex ? 'x' : ''); let g = GPT_HEADS[key];
  if (!g) { const g0 = trialHeadGeo(i, hat, false, ex), chin = g0.userData.chinY + 2, P0 = g0.attributes.position, n = P0.count, SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), B = trooper.gptBones;
    for (let v = 0; v < n; v++) { const y = 392 - P0.getY(v), w = y <= chin ? 1 : clamp((NECK_STILL - y) / (NECK_STILL - chin), 0, 1), d = smooth(NECK_STILL - 14, NECK_STILL + 16, y); SI[v * 4] = B.Head; SI[v * 4 + 1] = B.Neck; SI[v * 4 + 2] = B.Spine2; SW[v * 4] = w * (1 - d); SW[v * 4 + 1] = (1 - w) * (1 - d); SW[v * 4 + 2] = d; }   /* (27 Dec; Troy, of men lying down: "the characters neck is like popping out of the body". What is inside the coat belongs to the coat: it had gone with the neck bone, and when he tipped his head back it swung out through his chest) */
    g = g0.clone(); g.applyMatrix4(trooper.gptHeadBind); if (trooper.gptHeadBind.determinant() < 0) { const I = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, k) => k); for (let t = 0; t < I.length; t += 3) { const s = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = s; } g.setIndex(I); }   // (his left is our right: carried across, every face is turned over, and is turned back)
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.computeBoundingSphere(); GPT_HEADS[key] = g;
    if (g0.morphAttributes.position) { const M3 = new THREE.Matrix3().setFromMatrix4(trooper.gptHeadBind), v = new THREE.Vector3(); g.morphAttributes.position = g0.morphAttributes.position.map(a => { const A = new Float32Array(a.count * 3); for (let k = 0; k < a.count; k++) { v.fromBufferAttribute(a, k); if (v.x || v.y || v.z) v.applyMatrix3(M3).toArray(A, k * 3); } return new THREE.Float32BufferAttribute(A, 3); }); g.morphTargetsRelative = true; } }
  const o = new THREE.SkinnedMesh(g, TRIAL.mat); o.userData.pick = i; o.userData.hat = hat; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.bind(m.mesh.skeleton, m.mesh.bindMatrix); return headShadow(o, new THREE.Vector3().setFromMatrixColumn(trooper.gptHeadBind, 0).length()); }
// His hands are lit by which way each face of them really faces (28 Dec; Troy, of the hand under the rifle: "The fingers are still brown"). The smooth soldier is lit by the way each surface was DRAWN
// to face, and his fingers were drawn hanging open: closed round a rifle their backs were still lit as if they faced the ground, so they went dark. A hand is a few flat blocks, so nothing is lost
// by lighting it from its own faces, and it is right however the fingers are bent.
function skinHands(sh) { sh.vertexShader = 'attribute float aHand;\nvarying float vHand;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHand = aHand;'); sh.fragmentShader = 'varying float vHand;\n' + sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n if (vHand > 0.5) normal = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));'); }
function figSet(m, on, again, heads) { const hd = on && FIG3 ? (heads | 0) || 1 : 0, gp = !!(on && hd && GPT_BODY && trooper.shapes.gpt); if (!trooper.shapes.helmet3 || (!!m.fig2 === on && (m.hd3 | 0) === hd && !!m.gpt === gp && !again)) return;   /* (heads: 1, his head under the helmet; 2, bare-headed. again: paint him afresh though he is already in that figure) */ const k2 = m.key + '+2';
  if (on && !gp && !SKINS[k2]) { const pt = paintTrooper({ ...LOOKS[m.key], calm: true, flat: FIG3 }); SKINS[k2] = trooperMat(pt.tex, pt.cv, FIG3 ? 0 : 0.22, FIG3); shedSheet(pt.tex); }
  if (m.uni0 === undefined) m.uni0 = m.FL.uni || null; if (m.head3) { m.head3.parent && m.head3.parent.remove(m.head3); m.head3 = null; } if (m.lid) { m.lid.parent && m.lid.parent.remove(m.lid); m.lid = null; } m.hd3 = hd; const pick = hd ? trialPick(m) : 0;
  m.fig2 = on; m.gpt = gp; m.gym = false; m.mesh.geometry = trooper.shapes[gp ? (m.shape === 'cap' ? (m.L.own && trooper.shapes.gptcaplt ? 'gptcaplt' : 'gptcap') : m.shape === 'bare' ? 'gptgym' : hd === 2 ? 'gptbare' : 'gpt') : !on ? m.shape : m.shape === 'cap' ? 'cap3' : m.shape === 'bare' ? 'tee3' : hd === 2 ? 'bare3' : 'helmet3'].geometry;   /* (an officer keeps his cap and a man in training kit is bare-headed, whichever way the helmets are) */ m.FL = { ...m.FL, fig2: on }; if (hd) m.FL.uni = { ...(m.uni0 || {}), skin: trialSkin(pick) }; else if (m.uni0) m.FL.uni = m.uni0; else delete m.FL.uni;   /* (a head has a complexion of its own, and his hands are painted to match it) */
  const old = m.skinMat, tex = paintTrooper(m.FL, 'skin').tex; m.skinMat = trooperMat(tex, null, 1, on && FIG3); shedSheet(tex); faceShape(m); m.mesh.material = [SKINS[on ? k2 : m.key], m.skinMat];
  if (m.gptSkin) { m.gptSkin.dispose(); m.gptSkin = null; } if (gp) { GPT_MAT = GPT_MAT || gptCloth(); m.gptSkin = new THREE.MeshStandardMaterial({ color: PNT.heads ? faceSkin(facePick(m)) : new THREE.Color(trialSkin(pick)).multiplyScalar(0.96), flatShading: !SMOOTH_MEN, roughness: 0.86, metalness: 0, envMapIntensity: 0.62 }); if (SMOOTH_MEN) m.gptSkin.onBeforeCompile = skinHands; m.gptSkin.envMapIntensity = 0.95; bodyPaint(m.gptSkin, { skin: true }); m.mesh.material = [GPT_MAT, m.gptSkin]; }
  m.FL.fig2 = on; m.eyeM = null; if (old) { old.map.dispose(); old.dispose(); }
  if (hd && m.B.Head) { m.head3 = gp ? gptHead(m, pick, m.shape === 'cap' || (m.shape === 'helmet' && hd === 1)) : trialHead(pick, m.shape === 'cap' || (m.shape === 'helmet' && hd === 1)); (gp ? m.mesh.parent : m.B.Head).add(m.head3); } }
// What a man has on goes with the hour (27 Dec; Troy, of the first speech: "All of the faces look the same", then "Should the men have on their PT kit? This is basically the
// beginning of camp. Please RESEARCH these details"). At roll call, at morning exercise and on the mountain he is in the kit the regiment ran in: white undershirt, blue trunks,
// white socks, ankle-high shoes, nothing on his head, so his hair and his whole face show (docs/uniforms-1942.md says where that comes from). For the rest of the day he is in
// what he wore before. The change is made while he is out of sight, or at a jump in time. A man standing guard with his rifle keeps his helmet.
const gymNow = () => typeof DAY !== 'undefined' && ((inCamp() && (DAY.block === 'reveille' || DAY.block === 'pt')) || (game.started && game.stage === 'run'));
// What a man has on, by the clock (29 Dec; Troy: "let's be accurate in terms of soldiers wearing the right clothing at camp"). What was looked up is in docs/uniforms-1942.md:
// the PT kit at roll call, exercise and on the mountain; the one-piece working suit for the working day ("fatigues: your lounging suit, your play suit, your training suit
// and your business suit", as a 1940s Army photograph's caption has it), with a plain steel helmet when he has a rifle in his hands (the range, the guard); and the jump suit,
// the best uniform in camp, bare-headed, when the company stands for inspection in its barracks. After retreat the Army's own guide says the service uniform, which is not
// built: until it is, the evening is spent in the working suit. In the look test the Clothes button overrides the clock, and the Wounded scenes are a fight, so field kit.
function kitWant(m) { if (m.shape === 'cap') return capWant(m); if (LOOK && typeof LT !== 'undefined') { if (LT.wear) return LT.wear; if (LT.at === 'hurt' || LT.at === 'arena') return 'suit'; }   /* (the Wounded scenes and the combat arena are fights: jump suit, field kit and helmet, whatever the camp's clock says) */
  if ((gymNow() || m.lookRun) && (m.mate || !(m.gun && m.gun.visible))) return 'gym';
  if (typeof game === 'undefined' || !game.started || typeof DAY === 'undefined') return 'suit';
  if (inCamp() && DAY.block === 'drill' && typeof inspDay === 'function' && inspDay()) return 'best';
  return (m.gun && m.gun.visible) || game.stage === 'range' || (m.mate && inCamp() && DAY.block === 'range') ? 'workhel' : 'work'; }   // (the whole platoon is under helmets for the range, not only the men whose turn it is to shoot)
// The officers (29 Dec; looked up for Troy's "Does rourke and Mercer wear these as well at camp?", docs/uniforms-1942.md). An officer in the working suit keeps his garrison cap
// and has his rank pinned to the right collar point. Lt. Mercer wears what his platoon wears, PT kit included. Capt. Rourke wears the working suit while the company is out at
// its training, and the jump coat when it stands in front of him (roll call, an inspection) and in the evening.
function capWant(m) { const own = !!m.L.own; if (LOOK && typeof LT !== 'undefined') { if (LT.wear) return LT.wear === 'gym' ? (own ? 'gym' : 'suit') : LT.wear === 'suit' ? 'suit' : 'work'; if (LT.at === 'hurt' || LT.at === 'arena') return 'suit'; }
  if (typeof game === 'undefined' || !game.started || typeof DAY === 'undefined') return 'suit'; if (own && gymNow()) return 'gym'; if (!inCamp()) return own ? 'work' : 'suit';
  const insp = DAY.block === 'drill' && typeof inspDay === 'function' && inspDay(); if (insp) return 'suit'; if (own) return 'work';
  return DAY.block === 'reveille' || DAY.block === 'free' || DAY.block === 'taps' ? 'suit' : 'work'; }
function kitStep(m, now) { if ((m.shape !== 'helmet' && m.shape !== 'cap') || !m.gpt || m.hd3 !== 1) return; const want = kitWant(m); if ((m.wear || 'suit') === want || (!now && m.seen)) return; if (!kitWear(m, want) && want !== 'suit') kitWear(m, 'suit'); }   // (a man changes when the call changes or while nobody is looking at him, never in front of you)
// Any of his outfits put on a man at once (28 Dec; the look test's Clothes button): 'suit' the jump suit, 'work' the one-piece working suit bare-headed, 'workhel' the same
// under a plain helmet, 'gym' the PT kit. The day's own timetable of clothes will call this too. False if he is not a man who changes (an officer, a cook) or the outfit is not built.
function kitWear(m, what) { if (!m.gpt || !m.head3) return false;
  if (m.shape === 'cap') { const lt = !!m.L.own, bare = what === 'gym', sh = trooper.shapes[bare ? (lt ? 'gptgym' : '') : what === 'work' || what === 'workhel' ? (lt ? 'gptworklt' : 'gptworkcapt') : lt ? 'gptcaplt' : 'gptcap']; if (!sh) return false;   // (an officer: the working suit with his cap and his rank on the collar, or the jump coat; only the lieutenant turns out in PT kit)
    const hat0 = !m.gym; m.mesh.geometry = sh.geometry; m.gym = bare; m.wear = bare ? 'gym' : what === 'work' || what === 'workhel' ? 'work' : 'suit'; if (hat0 === bare) { const at = m.head3.parent; at.remove(m.head3); m.head3 = gptHead(m, trialPick(m), !bare); at.add(m.head3); } return true; }
  if (m.shape !== 'helmet') return false; const sh = trooper.shapes[{ suit: m.hd3 === 2 ? 'gptbare' : 'gpt', best: 'gptbare', work: 'gptwork', workhel: 'gptworkhel', gym: 'gptgym' }[what]]; if (!sh) return false;   // ('best': the jump suit bare-headed, for an inspection indoors)
  m.mesh.geometry = sh.geometry; m.gym = what === 'gym'; m.wear = what; const at = m.head3.parent; at.remove(m.head3); m.head3 = gptHead(m, trialPick(m), what === 'workhel' || (what === 'suit' && m.hd3 === 1)); at.add(m.head3); return true; }
function makeMan(look, x, z, yaw, mode, ctrl) {
  const L = LOOKS[look], key = Object.keys(LOOKS).find(k => LOOKS[k] === L), shape = L.cap ? 'cap' : L.bare ? 'bare' : 'helmet';
  if (!SKINS[key]) makeSkin(key);
  trooper.holder.add(trooper.shapes[shape]); const o = SkeletonUtils.clone(trooper.src); trooper.holder.remove(trooper.shapes[shape]);
  const B = {}; let mesh = null; o.traverse(q => { if (q.isSkinnedMesh) { q.frustumCulled = false; mesh = q; } if (q.isBone) B[q.name.replace(/^mixamorig:?/, '')] = q; });
  o.rotation.order = 'YXZ'; scene.add(o); if (LOCO.on && !LOCO.made) locoMake(o, B); const mx = new THREE.AnimationMixer(o), acts = {}; for (const n of ['Idle', 'Walk', 'Run', 'Stand']) acts[n] = mx.clipAction(trooper.clips[n]);
  const m = { o, mesh, mx, acts, cur: null, B, L, skin: (L.uni && L.uni.skin) ?? UNI.skin, x, z, lift: 0, yaw, home: yaw, mode, ctrl, seed: lrnd() * 10, ph: lrnd() * 6, name: null, mate: false, aim: false, tick: men.length % 4, speed: 0, i: men.length, gun: null, eyes: true, key, shape };   // eyes: he turns his face to you and blinks when you are near
  lrnd(); lrnd(); lrnd(); lrnd(); setFace(m, L.own ? { face: L.face || {}, o: {}, shape: L.shape, head: [1, 1, 1] } : manFace(L, men.length)); if (FIG2ALL) figSet(m, true);   // his own face, his own height and the cut of his head (the four numbers drawn here keep every later roll of the dice where it was)
  // A man nobody can see is not worked out bone by bone when the picture is drawn. The engine goes through every part of every man each frame (68 parts a man) whether or not he
  // is drawn; for a man out of sight, or put away, that is skipped. The game's own code, outside the drawing, still gets him in full when it asks, and he is done in full the frame he comes into view.
  m.o.updateMatrixWorld = function (force) { if (DRAWING && (m.seen === false || !this.visible)) return; THREE.Object3D.prototype.updateMatrixWorld.call(this, force); };
  setAnim(m, 'Idle'); mx.update(m.seed); men.push(m); return m;
}
// turn a bone to lie along a direction given in the man's own terms: to his right, up, straight ahead
const mv = new THREE.Vector3(), mq = new THREE.Quaternion(), mw = new THREE.Quaternion(), mpq = new THREE.Quaternion(), ma = new THREE.Vector3(), mb = new THREE.Vector3(), mm = new THREE.Matrix4(), ms = new THREE.Vector3(1, 1, 1), mz = new THREE.Vector3(0, 0, 0);
function point(m, bone, child, r, u, f, next) {   // next: the bone after `child`, when the very next thing is to point `child` at it (that call works out everything below; this one then only needs these three)
  if (!bone || !child) return; const c = Math.cos(m.yaw), s = Math.sin(m.yaw);
  mv.set(-c * r + s * f, u, s * r + c * f).normalize(); ma.setFromMatrixPosition(bone.matrixWorld); mb.setFromMatrixPosition(child.matrixWorld).sub(ma).normalize();
  mq.setFromUnitVectors(mb, mv); bone.getWorldQuaternion(mw); worldQ(bone.parent, mpq); mpq.invert().multiply(mq).multiply(mw); if (POSE_W < 1) bone.quaternion.slerp(mpq, POSE_W); else bone.quaternion.copy(mpq);
  if (next) { bone.updateWorldMatrix(false, false); child.updateWorldMatrix(false, false); next.updateWorldMatrix(false, false); } else bone.updateMatrixWorld(true);
}
let DRAWING = false;
let POSE_W = 1;   // how far a pose is taken on: 1 is all the way; less while a man is part way through sitting down or getting up
const SIT_DROP = -0.43, SIT_DOWN = REC ? 1.8 : 0.8, SIT_UP = REC ? 1.7 : 0.65, BENCH_DOWN = REC ? 3.0 : 1.6, BENCH_UP = REC ? 2.8 : 1.35;   /* with the recorded movement a man takes the time a real one does */   /* a bench takes longer: one leg over, then the other, then down */
const sitEase = m => smooth(m.over ? 0.5 : 0, 1, m.sitK);   // how far he is down on the seat; at a bench the first half goes on getting over it   // how far the hips come down on to a bench, and the seconds it takes to sit and to rise
// ---------- each man moves his own way ----------
// A face of his own is not enough if every man stands, walks and looks about like every other (Troy: "The walking. The blinking. The hands. All the same.").
// Each man has a manner: how he stands when nobody is drilling him, how much he swings his arms and turns his shoulders when he walks, how he carries his back and his head.
// The named men's are set to suit them; everyone else is dealt one from his number in the roll, so he is the same man every day.
const STANCES = ['easy', 'easy', 'easy', 'hips', 'hips', 'folded', 'folded', 'belt', 'belt', 'behind', 'onehip'];
const MANNERS = {
  'Capt. Rourke': { stance: 'behind', lean: -0.03, swing: 0.7, twist: 0.8, chin: -0.05 }, 'Sgt. Hale': { stance: 'hips', lean: 0.04, swing: 0.9, twist: 1.15, chin: 0.02 }, 'S/Sgt. Tolliver': { stance: 'folded', lean: 0.02, swing: 0.8, twist: 0.9 }, 'Cpl. Baines': { stance: 'hips', lean: 0, swing: 1.1, twist: 1 },
  'Sgt. Whitlock': { stance: 'behind', lean: -0.01, swing: 0.75, twist: 0.85, chin: -0.02 }, 'Cpl. Dunne': { stance: 'behind', lean: -0.04, swing: 0.55, twist: 0.6, chin: -0.06 }, 'Pfc. Marchetti': { stance: 'belt', lean: 0.02, swing: 0.9, twist: 0.95 }, 'Pvt. Hollis': { stance: 'easy', lean: 0.07, swing: 0.7, twist: 0.8, chin: 0.09, slouch: 0.1 },
  'Pvt. Brennan': { stance: 'hips', lean: 0, swing: 1.35, twist: 1.25, chin: -0.04, tilt: 0.04 }, 'Pvt. Oyler': { stance: 'folded', lean: 0.08, swing: 0.8, twist: 0.9, chin: 0.05, slouch: 0.12 }, 'Pvt. Lindqvist': { stance: 'hips', lean: -0.04, swing: 1.25, twist: 1.1, chin: -0.07 }, 'Pvt. Castellano': { stance: 'onehip', lean: 0.04, swing: 0.85, twist: 0.85, tilt: -0.05, chin: 0.03 },
  'Pvt. Rudd': { stance: 'folded', lean: 0.06, swing: 1.1, twist: 1.35, chin: 0.02 }, 'Pfc. Novak': { stance: 'belt', lean: 0.01, swing: 1.05, twist: 1.1, tilt: 0.05 }, 'Pvt. Avery': { stance: 'easy', lean: -0.02, swing: 1.4, twist: 1.15, chin: -0.08 }, 'T/5 Pruitt': { stance: 'belt', lean: 0.03, swing: 0.9, twist: 0.9, chin: 0.02 },
};
function mannerOf(m) {   // dealt once, from his number
  if (m.man) return m.man; const r = k => hash(m.i * 7 + k, 311 + k * 17), named = MANNERS[m.name] || {};
  return m.man = { stance: STANCES[r(1) * STANCES.length | 0], side: r(2) < 0.5 ? -1 : 1, lean: -0.04 + r(3) * 0.13, swing: 0.6 + r(4) * 0.75, twist: 0.65 + r(5) * 0.7, chin: -0.07 + r(6) * 0.15, tilt: (r(7) - 0.5) * 0.09, slouch: r(8) < 0.3 ? r(9) * 0.12 : 0, ...named }; }
const GAIT_BONES = [['LeftArm', 'swing'], ['RightArm', 'swing'], ['LeftForeArm', 'swing'], ['RightForeArm', 'swing'], ['Spine', 'twist'], ['Spine1', 'twist'], ['Spine2', 'twist']], gaitMeans = {}, gq = new THREE.Quaternion();
function gaitMean(clip, bone) {   // where a bone sits on average through the walk or the run: his swing is how far from there the animation is allowed to carry it
  const key = clip + bone; if (key in gaitMeans) return gaitMeans[key]; const t = trooper.clips[clip].tracks.find(q => q.name.replace(/^mixamorig:?/, '') === bone + '.quaternion'); if (!t) return gaitMeans[key] = null;
  const v = t.values, a = [0, 0, 0, 0]; for (let i = 0; i < v.length; i += 4) { const sg = v[0] * v[i] + v[1] * v[i + 1] + v[2] * v[i + 2] + v[3] * v[i + 3] < 0 ? -1 : 1; for (let k = 0; k < 4; k++) a[k] += v[i + k] * sg; }
  return gaitMeans[key] = new THREE.Quaternion(a[0], a[1], a[2], a[3]).normalize(); }
function gait(m, clip) {   // straight after the animation has set his bones for this frame: more swing or less, and the way he carries himself
  const G = mannerOf(m), B = m.B; for (const [bn, k] of GAIT_BONES) { const b = B[bn], mean = b && gaitMean(clip, bn); if (mean) { gq.copy(mean).slerp(b.quaternion, G[k]); b.quaternion.copy(gq); } }
  carriage(m, G, 1); }
function carriage(m, G, k) { const B = m.B; if (B.Spine) B.Spine.rotateX((G.lean + G.slouch * 0.5) * k); if (B.Spine2) B.Spine2.rotateX(G.slouch * k); if (B.Neck) B.Neck.rotateX((G.chin - G.lean * 0.5) * k); if (B.Head) B.Head.rotateZ(G.tilt * k); }
const STANCE_POSE = {   // where the upper arm and the forearm point, for the left (s = -1) and right (s = 1): to his right, up, ahead
  hips: s => [[s * 0.7, -0.7, -0.28], [-s * 0.6, -0.72, 0.34]],
  folded: s => [[s * 0.3, -0.92, 0.24], [-s * 0.93, s < 0 ? 0.2 : 0.06, 0.36]],
  belt: s => [[s * 0.42, -0.88, 0.02], [-s * 0.5, -0.42, 0.72]],
  behind: s => [[s * 0.3, -0.9, -0.3], [-s * 0.62, -0.5, -0.56]],
};
// Where a man is shown, and which way he is shown facing (26 Dec, movement: walking and running). The camp moves its men like pieces on a board: a man told to go is at full
// speed that instant and stock still the instant he arrives, he faces a new way between one picture and the next (measured: turned at up to 40 radians a second, which is a
// quarter turn in a single picture), and a man catching up his place in a column is put into it from half a metre off. None of that is how a body moves. So the picture of him
// follows where the camp has put him a moment behind: he gathers speed and loses it over about a fifth of a second, he comes round to a new heading at a rate a man can turn
// at, and a small put-in-place is a quick step, not a jump. The camp's own reckoning (m.x, m.z, m.yaw) is untouched; a man sitting, or moved far in one go, is shown where he is.
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
function shownStep(m, dt, md) {
  const dx = m.x - (m.xs ?? m.x), dz = m.z - (m.zs ?? m.z), d = Math.hypot(dx, dz), moving = md === 'walk' || md === 'run' || md === 'march';
  const lift = m.lift === SIT_DROP ? 0 : m.lift;   // (how far off the ground the camp has him, on the obstacle course: shown the same moment behind, so he still rises where the wall is)
  if (m.xs === undefined || m.sitK > 0 || md === 'act' || md === 'dragged' || d > (m.sw || m.cu ? 3.2 : 1.6) || md === 'crawl' || md === 'sit' || dt <= 0) { m.sw = m.cu = null; m.xs = m.x; m.zs = m.z; m.ys = m.yaw; m.ls = lift; m.vs = moving ? m.speed : 0; return; }
  if (startStep(m, dt, md, lift)) return;   /* a standing man told to walk steps off, and makes up the ground (09-crawl.js) */
  const k = 1 - Math.exp(-dt * 10); m.xs += dx * k; m.zs += dz * k; m.ls += (lift - m.ls) * k; m.vs = d * k / dt;
  if (turnStep(m, dt, md, moving)) return;   /* a man standing easy steps round to a new heading (09-crawl.js) */
  const max = (md === 'run' ? 10 : moving ? 6.5 : 4.5) * dt; m.ys += clamp(wrapA(m.yaw - m.ys), -max, max);
}
function atEase(m, dt) {   // standing about off duty: his own way of standing eased on, his weight on one leg, a look about him, and now and then a small habit
  const G = mannerOf(m), B = m.B; m.stK = Math.min(1, (m.stK || 0) + dt * 1.8); const w = smooth(0, 1, m.stK);
  const rec = !!(REC && REC.c.shift); if (rec) standRec(m, dt, w); const tk = rec && REC.c.talk ? talkStep(m, dt, w) : 0;   // his legs and trunk from a real man standing, and a word with the man beside him (08-recorded.js)
  // a look about: every few seconds his head goes to something new and stays a while (his face comes back to you when you are close: see eyeMan)
  if ((m.glT = (m.glT ?? hash(m.i, 5) * 4) - dt) < 0) { m.glT = 2.2 + Math.random() * 5.5; const far = Math.random() < 0.3; m.glY = (Math.random() - 0.5) * (far ? 1.5 : 0.7); m.glP = (Math.random() - 0.45) * 0.22; }
  m.gy = lerp(m.gy || 0, m.glY || 0, 1 - Math.exp(-dt * 2.6)); m.gp = lerp(m.gp || 0, m.glP || 0, 1 - Math.exp(-dt * 2.6));
  // a habit: rubbing his jaw, or shifting his weight to the other leg
  if ((m.fidT = (m.fidT ?? 6 + hash(m.i, 9) * 14) - dt) < 0) { m.fidT = 9 + Math.random() * 16; if (Math.random() < 0.5) m.fid = 2.6; else G.side = -G.side; }
  m.sideK = lerp(m.sideK ?? G.side, G.side, 1 - Math.exp(-dt * 1.6)); const fk = m.fid > 0 ? smooth(0, 0.5, m.fid) * (1 - smooth(2.1, 2.6, m.fid)) : 0; if (m.fid > 0) m.fid -= dt;
  const pose = STANCE_POSE[G.stance === 'onehip' ? 'hips' : G.stance];
  if (pose) { POSE_W = w * (1 - tk); for (const [S, s] of [['Left', -1], ['Right', 1]]) { if (G.stance === 'onehip' && s !== G.side) continue; if (fk > 0.02 && s === 1) continue; const [a, f] = pose(s); point(m, B[S + 'Arm'], B[S + 'ForeArm'], a[0], a[1], a[2], B[S + 'Hand']); point(m, B[S + 'ForeArm'], B[S + 'Hand'], f[0], f[1], f[2]); } }
  if (fk > 0.02 && tk < 0.3) { POSE_W = fk; point(m, B.RightArm, B.RightForeArm, 0.12, -0.92, 0.36, B.RightHand); point(m, B.RightForeArm, B.RightHand, -0.42, 0.86, 0.3); }   /* the right hand up to his jaw, elbow down. (It went to the back of his neck with the elbow out, which from the front read as a salute: Troy took it for one, 22 Dec. Nothing but a salute may look like a salute.) */
  POSE_W = 1; const tr = 1 - (m.track || 0);
  if (!rec) { if (B.Hips) B.Hips.rotateZ(m.sideK * 0.04 * w); if (B.Spine) B.Spine.rotateZ(-m.sideK * 0.065 * w); }   /* (the tilt that stood for weight on one leg: the recording now really puts it there) */ carriage(m, G, w);
  if (m.tk && !m.tk.say && B.Head) B.Head.rotateX(0.1 * (m.tk.e || 0) * Math.max(0, Math.sin(m.tk.t * 1.3)) ** 4 * w);   // listening: a nod now and then
  if (B.Neck) { B.Neck.rotateY(m.gy * 0.4 * tr * w); B.Neck.rotateX((m.gp * 0.5 + fk * 0.12) * tr * w); } if (B.Head) { B.Head.rotateY(m.gy * 0.6 * tr * w); B.Head.rotateX(m.gp * 0.5 * tr * w); }
}
function overlay(m) {   // what the walk, run and stand animations cannot do: hands on hips, exercises, a rifle at the shoulder, the low crawl
  const B = m.B, md = m.sitK > 0 ? 'sit' : m.mode; POSE_W = md === 'sit' ? sitEase(m) : 1;
  if (m.jp && md === 'run') jumpPose(m);
  if (m.sw && md === 'walk') startPose(m);
  if (pacer(m)) pacePose(m);
  if (m.lw && (m.lw.Bal > 0 || m.lw.Wob > 0) && md === 'walk') balPose(m);
  if (LOCO.on && (m.wd || 0) > 0 && (md === 'run' || md === 'walk')) windPose(m, m.dtE || 0.016);
  if (LOCO.on && md === 'stand' && !m.easy && (m.wd > 0 || winded(m))) { windPose(m, m.dtE || 0.016); return; }
  if (md === 'hips' || md === 'stand') { atEase(m, m.dtE || 0.016); if (LOCO.on && ((m.wd || 0) > 0 || winded(m))) windPose(m, m.dtE || 0.016); if (m.tn) turnPose(m); if (m.gest && m.gest.w > 0.01 && REC && REC.c.talk) recPose(m, 'talk', m.gest.t % REC.c.talk.dur, m.gest.w, true, REC_UPPER); }   /* (a man stepping round to a new heading: 09-crawl.js) */
  else if (md === 'pt') { if (m.ex) ptPose(m); }
  else if (md === 'act') actPose(m);
  else if (md === 'dragged') dragPose(m);
  else if (md === 'aim' && B.RightArm && B.LeftArm) {   // The rifle at the shoulder, held as a rifleman holds it (25 Dec; Troy, of the men at the range: "fix the issue with the rifle", then "Still messed up").
    // What was wrong, in order: the rifle hung at a fixed height while the arms pointed four fixed ways, so hands and rifle never met; then, with the hands brought to it, he still
    // stood square with both fists under his chin and the butt on his breastbone. Now: his trunk is turned so the left shoulder leads, his head stays on the target, the butt sits in
    // the hollow of his right shoulder, the right hand takes the small of the stock and the left goes forward under the wood as far as his arm reaches.
    const c = Math.cos(m.yaw), s = Math.sin(m.yaw), tw = 0.2, spine = [B.Spine, B.Spine1, B.Spine2].filter(Boolean); let sg = 1;
    for (const b of spine) b.rotateY(tw); if (spine[0]) spine[0].updateMatrixWorld(true); rS.setFromMatrixPosition(B.LeftArm.matrixWorld); rT.setFromMatrixPosition(B.RightArm.matrixWorld);
    if ((rS.x - rT.x) * s + (rS.z - rT.z) * c < 0) { sg = -1; for (const b of spine) b.rotateY(-2 * tw); spine[0].updateMatrixWorld(true); rT.setFromMatrixPosition(B.RightArm.matrixWorld); }   // (whichever way round this skeleton turns: the left shoulder goes forward)
    if (B.Neck) { B.Neck.rotateY(-sg * tw * 1.5); if (B.Head) { B.Head.rotateY(-sg * tw * 1.5); B.Neck.rotateX(AIM_NOD * 0.4); B.Head.rotateX(AIM_NOD * 0.6); B.Head.rotateZ(sg * AIM_TILT); } B.Neck.updateMatrixWorld(true); }   // his face stays downrange
    const gp = m.gunP || (m.gunP = new THREE.Vector3()); gp.set(rT.x + s * AIM_FWD + c * 0.04, rT.y + AIM_UP, rT.z + c * AIM_FWD - s * 0.04);   // the rifle's middle, from where its butt sits: just inside and in front of the shoulder joint
    // The hands are laid ON the rifle the right way round (Troy, with photographs of riflemen and his own screenshot of two fists held beside the rifle: "hands still wrong").
    // Right: the palm against the right side of the small of the stock, fingers running down and forward to close under it, thumb over the top, elbow out. Left: under the wood, palm up, lying slantwise along it, fingers
    // closing up the far side, thumb along the near side. (man(): a direction given as right, up, forward of the way he faces.)
    const man = (v, r, u, f) => v.set(-c * r + s * f, u, s * r + c * f);
    m.trigT = 1; { const [ar, au, af] = TRIG.at; gripAt(m, 'Right', gp.x + s * af - c * ar, gp.y + au, gp.z + c * af + s * ar, man(hgA, ...TRIG.f), man(hgB, ...TRIG.n), ...AIM_EL); }   /* (29 Dec: the firing hand, three fingers under, one along the side, the thumb over: TRIG) */   /* (28 Dec: round the small of the stock, as it is when he carries it. It had been 11 cm further forward, with the fingers through the trigger housing) */
    // (25 Dec, later; Troy, with a 1942 photograph of a rifleman: "Why can the hand placement look just like the example image. Just the front hand placement". The hand had lain
    // far along the wood, a thick block beside it. It now lies across it from below, a little slantwise: the palm flat under the fore-end, the knuckles at its far edge so that the fingers stand up its far side, the thumb up
    // the near side. The place worked from is the far lower edge of the wood at the little finger's knuckle.)
    { const G = trooper.handGrip && trooper.handGrip.Left, sc = m.o.scale.y || 1, kn = G ? (G.knuckle - G.palm) * sc : 0.066, LA = FORE.z, LB = FORE.x;   // LA: how far along the rifle the little finger's knuckle is; LB: the wood's half-width and a hair more
      man(hgA, 0.906, 0.26, 0.423).normalize(); hgB.set(0, 1, 0).addScaledVector(hgA, -hgA.y).normalize(); hgZ.crossVectors(hgB, hgA);   // which way the fingers run, the palm faces, and the thumb's side of the hand lies (the hand is tipped a little, heel down, so the palm cups the wood and the wrist is not bent square)
      gripAt(m, 'Left', gp.x + s * LA - c * LB - hgA.x * kn + hgZ.x * 0.0263 * sc, gp.y + FORE.y - hgA.y * kn + hgZ.y * 0.0263 * sc, gp.z + c * LA + s * LB - hgA.z * kn + hgZ.z * 0.0263 * sc, hgA, hgB, -0.1, -1); } }
  else if (md === 'crawl') crawlPose(m);   /* (09-crawl.js) */
  else if (md === 'sit' && REC && m.rs) recSit(m);
  else if (md === 'sit') {   // on a bench at table: thighs level, shins down, forearms on the board; the right hand goes from plate to mouth, the left lifts the cup now and then, and he leans to his plate
    const T = m.ph / 2.2, u = (T / (4.2 + (m.seed % 1) * 1.8) + m.seed) % 1, v = (T / (17 + (m.seed * 3 % 1) * 9) + m.seed * 0.37) % 1;
    const pc = m.cards, drink = pc ? 0.1 + 0.05 * Math.sin(T * 0.9 + m.seed * 9) : v < 0.11 ? smooth(0, 0.3, v / 0.11) * (1 - smooth(0.7, 1, v / 0.11)) : 0, bite = pc ? 0.07 + 0.2 * smooth(0.02, 0.1, u) * (1 - smooth(0.16, 0.26, u)) : drink > 0 ? 0 : smooth(0.02, 0.13, u) * (1 - smooth(0.2, 0.31, u)), lean = pc ? 0.1 : Math.max(bite, drink * 0.25);   /* at cards (pc) he holds his hand up off the board in his left and now and then reaches out with his right */
    for (const [S, s] of [['Left', -1], ['Right', 1]]) { const up = s > 0 ? bite : drink;   // at rest the forearm lies along the board with the hand by the plate; raised, the hand comes in to the mouth
      point(m, B[S + 'UpLeg'], B[S + 'Leg'], s * 0.13, -0.05, 1, B[S + 'Foot']); point(m, B[S + 'Leg'], B[S + 'Foot'], 0, -1, 0.07);
      point(m, B[S + 'Arm'], B[S + 'ForeArm'], s * (0.2 + up * 0.12), -0.8, 0.46 + up * 0.06, B[S + 'Hand']); point(m, B[S + 'ForeArm'], B[S + 'Hand'], -s * (0.3 + up * 0.36), -0.1 + up * 0.84, 0.9 - up * 0.86); }
    point(m, B.Neck, B.Head, 0, 1, 0.1 + lean * 0.34);
    m.gripL = pc ? 0.55 : 0.8 * smooth(0, 0.25, drink); m.gripR = pc ? 0.55 : 0.75 * smooth(0, 0.2, bite);
    if (m.over && m.sitK < 0.62) for (const [S, s, t0] of [['Right', 1, 0.04], ['Left', -1, 0.3]]) { POSE_W = Math.sin(Math.PI * clamp((m.sitK - t0) / 0.27, 0, 1)); if (POSE_W > 0.01) { point(m, B[S + 'UpLeg'], B[S + 'Leg'], s * 0.12, -0.18, 1, B[S + 'Foot']); point(m, B[S + 'Leg'], B[S + 'Foot'], 0, -1, -0.2); } } }   /* over the bench: the knee comes up high and across, first one leg, then the other */
  POSE_W = 1;
}
// put a hand at a place: turn the upper arm and the forearm so the wrist comes to t (in the world), the elbow bending toward pole
// Where the hands take the rifle, measured on the rifle itself (to its right, up, and along it: metres). FORE: the line the left hand's fingers bend on, at the lower right edge of the fore-end; the wood there is
// 49 mm wide and its underside is 37 mm below the bore line. (28 Dec; Troy, of a man down on his haunches: "the fingers are still inside the wood of the rifle". Measured, every point of the hand against the
// rifle: 9 mm deep. The line had been 2 mm inside the wood's side and 8 mm above its underside, and the fingers leaned in over it.) SMALL: the middle of the right palm, on the right face of the small of the stock.
const AIM_UP = 0.1, AIM_NOD = 0.3, AIM_TILT = 0.3, AIM_FWD = 0.55, AIM_EL = [0.9, -0.38, -0.1];   // standing to aim: how far the rifle's middle is above and in front of his right shoulder joint, how far his head goes forward and over on to the stock, and which way his right elbow goes (29 Dec: as the kneeling man has it)
const FORE = { x: 0.0258, y: -0.0355, z: 0.19 }, SMALL = { x: 0.0228, y: -0.0303, z: 0.21 };
const rcT = new THREE.Vector3(), rcM = new THREE.Vector3(), rcP = new THREE.Vector3(), rcA = new THREE.Vector3(), rcE = new THREE.Vector3(), rcD = new THREE.Vector3(), rcV = new THREE.Vector3();
// Bring a hand to a place in the world, by the reach() below (hr, hu: which way the elbow goes, to his right and up).
const rS = new THREE.Vector3(), rT = new THREE.Vector3(), rK = new THREE.Vector3(), rW = new THREE.Vector3();
function reachTo(m, arm, fore, hand, x, y, z, hr, hu) { if (!arm || !fore || !hand) return; const c = Math.cos(m.yaw), s = Math.sin(m.yaw), sc = m.o.scale.y || 1;
  rW.set(x, y, z); rK.setFromMatrixPosition(arm.matrixWorld).sub(rW).normalize(); rW.addScaledVector(rK, 0.07 * sc);   // (the wrist stops a hand's breadth short, so that the palm is on the place)
  rK.set(-c * hr, hu, s * hr); reach(arm, fore, hand, rW, rK); }
// Lay a hand on a place in the world: the middle of the palm AT the place, the fingers running along `f` from the wrist and the palm facing `n` (both in the world). The arm is
// brought there by reach(), then the hand itself is turned. How the hand lies on its bone comes from the figure (trooper.handGrip); without it only the wrist is brought near.
const hgA = new THREE.Vector3(), hgB = new THREE.Vector3(), hgZ = new THREE.Vector3(), hgF = new THREE.Vector3(), hgN = new THREE.Vector3(), hgT = new THREE.Vector3(), hgM = new THREE.Matrix4(), hgQ = new THREE.Quaternion(), hgP = new THREE.Quaternion();
function gripAt(m, side, x, y, z, f, n, hr, hu, hf = 0) { const B = m.B, arm = B[side + 'Arm'], fore = B[side + 'ForeArm'], hand = B[side + 'Hand'], G = trooper.handGrip && trooper.handGrip[side]; if (!arm || !fore || !hand) return;
  if (!G) return reachTo(m, arm, fore, hand, x, y, z, hr, hu);
  const sc = m.o.scale.y || 1, c = Math.cos(m.yaw), s = Math.sin(m.yaw); hgF.copy(f).normalize(); hgN.copy(n).addScaledVector(hgF, -n.dot(hgF)).normalize(); hgT.crossVectors(hgF, hgN);
  hgQ.setFromRotationMatrix(hgM.makeBasis(hgF, hgN, hgT)).multiply(G.q);   // the turn the hand bone must have in the world
  rW.set(x, y, z).addScaledVector(hgF, -G.palm * sc).addScaledVector(hgN, -G.off * sc); rK.set(-c * hr + s * hf, hu, s * hr + c * hf); reach(arm, fore, hand, rW, rK);   // (hr, hu, hf: which way the elbow goes, right, up and forward)  where the wrist must be for the palm to lie on the place
  worldQ(fore, hgP); hand.quaternion.copy(hgP.invert().multiply(hgQ)); hand.updateMatrixWorld(true); }
// A knee is a hinge (28 Dec; Troy, of a carried man's leg: "the joint shouldn't bend that far... We want our bends and joints to be natural as possible"). Wherever a leg is set by where its foot must be or
// by which way its parts point, the thigh and shin are only aimed: nothing turns them about their own length, so the kneecap could face one way while the leg bent another, which reads as a knee bent
// sideways. This turns the thigh about its own length until its front faces away from the bend, and the shin until it hinges on the same line; the foot is left exactly as it was.
const KNEE = {}, knA = new THREE.Vector3(), knS = new THREE.Vector3(), knV = new THREE.Vector3(), knW = new THREE.Vector3(), knQ = new THREE.Quaternion(), knP = new THREE.Quaternion(), knT = new THREE.Quaternion(), knO = new THREE.Quaternion(), knM = new THREE.Matrix4();
function kneeAxes(m, n) { if (!KNEE[n]) { const sk = m.mesh.skeleton, i = sk.bones.indexOf(m.B[n]); if (i < 0) return null; const q = new THREE.Quaternion().setFromRotationMatrix(knM.copy(sk.boneInverses[i]).invert()).invert(); KNEE[n] = { f: new THREE.Vector3(0, 1, 0).applyQuaternion(q), l: new THREE.Vector3(1, 0, 0).applyQuaternion(q) }; } return KNEE[n]; }   // (which way the bone's front and its right side lay when he stood in the T pose, in the bone's own terms)
function kneeTurn(bone, child, axis, ang) { worldQ(bone, knO); worldQ(bone.parent, knP); knT.setFromAxisAngle(axis, ang); bone.quaternion.copy(knP.clone().invert().multiply(knT).multiply(knO)); child.quaternion.premultiply(knQ.copy(knO).invert().multiply(knT.invert()).multiply(knO)); bone.updateMatrixWorld(true); }   // turn a bone about a line in the world and leave the one below it facing as it did
function kneeTrue(m, S, most = 1.2) { const B = m.B, U = B[S + 'UpLeg'], L = B[S + 'Leg'], Ft = B[S + 'Foot'], AU = U && L && Ft && m.mesh && kneeAxes(m, S + 'UpLeg'), AL = AU && kneeAxes(m, S + 'Leg'); if (!AL) return;
  knA.setFromMatrixPosition(L.matrixWorld).sub(knV.setFromMatrixPosition(U.matrixWorld)).normalize(); knS.setFromMatrixPosition(Ft.matrixWorld).sub(knV.setFromMatrixPosition(L.matrixWorld)).normalize(); knV.copy(knS).addScaledVector(knA, -knS.dot(knA)); if (knV.lengthSq() < 0.012) return;   // (a straight leg has no bend to face away from)
  knV.normalize().negate(); worldQ(U, knO); knW.copy(AU.f).applyQuaternion(knO); knW.addScaledVector(knA, -knW.dot(knA)).normalize(); let a = Math.atan2(knS.crossVectors(knW, knV).dot(knA), knW.dot(knV)); if (Math.abs(a) > 0.02 && Math.abs(a) < most) kneeTurn(U, L, knA, a);
  knS.setFromMatrixPosition(Ft.matrixWorld).sub(knV.setFromMatrixPosition(L.matrixWorld)).normalize(); worldQ(U, knO); knV.copy(AU.l).applyQuaternion(knO); knV.addScaledVector(knS, -knV.dot(knS)).normalize(); worldQ(L, knO); knW.copy(AL.l).applyQuaternion(knO); knW.addScaledVector(knS, -knW.dot(knS)).normalize(); a = Math.atan2(knA.crossVectors(knW, knV).dot(knS), knW.dot(knV)); if (Math.abs(a) > 0.02 && Math.abs(a) < most) kneeTurn(L, Ft, knS, a); }
// A hand is never inside his own thigh (28 Dec; Troy: "the guys hand is going through his legs"). The recordings were made by a thinner man, and a hand that hung beside his leg or lay on it can be inside
// ours. If the middle of a palm is nearer the middle of a thigh than the thigh is thick, the hand is brought straight out to its surface; the elbow goes on pointing where it pointed.
const hcP = new THREE.Vector3(), hcA = new THREE.Vector3(), hcB = new THREE.Vector3(), hcN = new THREE.Vector3(), hcE = new THREE.Vector3(), hcW = new THREE.Vector3();
function handsClear(m, sides = ['Left', 'Right']) { const B = m.B, sc = m.o.scale.y || 1, R = 0.112 * sc; for (const S of sides) { const arm = B[S + 'Arm'], fore = B[S + 'ForeArm'], hand = B[S + 'Hand']; if (!arm || !fore || !hand) continue; hcW.setFromMatrixPosition(hand.matrixWorld); hcE.setFromMatrixPosition(fore.matrixWorld); hcP.copy(hcW).sub(hcE).normalize().multiplyScalar(0.06 * sc).add(hcW);
    for (const L of ['Left', 'Right']) { if (!B[L + 'UpLeg'] || B[L + 'Leg'].scale.x < 0.1) continue; hcA.setFromMatrixPosition(B[L + 'UpLeg'].matrixWorld); hcB.setFromMatrixPosition(B[L + 'Leg'].matrixWorld).sub(hcA); const q = clamp(hcN.copy(hcP).sub(hcA).dot(hcB) / hcB.lengthSq(), 0.1, 1.05); hcN.copy(hcA).addScaledVector(hcB, q); hcN.subVectors(hcP, hcN); const d = hcN.length(); if (d >= R) continue;
      if (d < 0.01) hcN.set(0, 1, 0); else hcN.multiplyScalar(1 / d); if (hcN.y < 0.2) { hcN.y += 0.5; hcN.normalize(); }   /* (out, and rather over the top of it than under) */ hcW.addScaledVector(hcN, R - d); hcA.setFromMatrixPosition(arm.matrixWorld).add(hcW).multiplyScalar(0.5); reach(arm, fore, hand, hcW.clone(), hcE.sub(hcA).normalize().clone()); m.o.updateMatrixWorld(true); break; } } }
function pointW(bone, child, dir, next) {   // next: the bone after `child`, when the caller is about to turn `child` itself and work out everything below it then; only these three are worked out here
  ma.setFromMatrixPosition(bone.matrixWorld); mb.setFromMatrixPosition(child.matrixWorld).sub(ma).normalize(); mq.setFromUnitVectors(mb, dir); bone.getWorldQuaternion(mw); worldQ(bone.parent, mpq); mpq.invert().multiply(mq).multiply(mw); if (POSE_W < 1) bone.quaternion.slerp(mpq, POSE_W); else bone.quaternion.copy(mpq); if (next) { bone.updateWorldMatrix(false, false); child.updateWorldMatrix(false, false); next.updateWorldMatrix(false, false); } else bone.updateMatrixWorld(true); }
function reach(arm, fore, hand, t, pole) {
  if (!arm || !fore || !hand) return; rcA.setFromMatrixPosition(arm.matrixWorld); const L1 = rcA.distanceTo(rcE.setFromMatrixPosition(fore.matrixWorld)), L2 = rcE.distanceTo(rcD.setFromMatrixPosition(hand.matrixWorld));
  rcD.copy(t).sub(rcA); const d = rcD.length() || 1e-4, D = clamp(d, Math.abs(L1 - L2) + 0.01, (L1 + L2) * 0.985); rcD.multiplyScalar(1 / d); const x = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - x * x));
  rcV.copy(pole).addScaledVector(rcD, -pole.dot(rcD)).normalize(); rcE.copy(rcA).addScaledVector(rcD, x).addScaledVector(rcV, h); rcV.copy(rcE).sub(rcA).normalize(); pointW(arm, fore, rcV, hand);
  rcE.setFromMatrixPosition(fore.matrixWorld); rcV.copy(t).sub(rcE).normalize(); pointW(fore, hand, rcV);
}
// a sitting man in recorded movement (08-recorded.js): the recording gives the whole body, and what the table needs is laid over it the way it always was — thighs level and shins
// down at this seat's height, forearms on the board, the right hand to the mouth with a bite, cards held up
function recSit(m) {
  const S = m.rs, B = m.B, all = smooth(0, 0.14, S.p);   // coming off his feet, or back on to them, the recording eases in over the first of it
  if (S.b && S.f < 1) { recPose(m, S.b, S.tb, all, S.lb); recPose(m, S.a, S.ta, smooth(0, 1, S.f), S.la); } else recPose(m, S.a, S.ta, all, S.la);
  if (HIP_REST === undefined) { const t = trooper.clips.TPose.tracks.find(t => /Hips\.position$/.test(t.name)); HIP_REST = t ? new THREE.Vector3().fromArray(t.values, 0) : null; }
  if (HIP_REST) B.Hips.position.lerp(HIP_REST, all); m.o.updateMatrixWorld(true);
  if (m.over && m.sitK < 0.62) for (const [Sd, s, t0] of [['Right', 1, 0.04], ['Left', -1, 0.3]]) { POSE_W = Math.sin(Math.PI * clamp((m.sitK - t0) / 0.27, 0, 1)); if (POSE_W > 0.01) { point(m, B[Sd + 'UpLeg'], B[Sd + 'Leg'], s * 0.12, -0.18, 1, B[Sd + 'Foot']); point(m, B[Sd + 'Leg'], B[Sd + 'Foot'], 0, -1, -0.2); } }   // the second leg is still coming over the bench as he starts down
  const down = smooth(0.6, 1, S.p), T = m.ph / 2.2, u = (T / (4.2 + (m.seed % 1) * 1.8) + m.seed) % 1, pc = m.cards, table = m.over || pc;
  const bite = pc ? 0.07 + 0.2 * smooth(0.02, 0.1, u) * (1 - smooth(0.16, 0.26, u)) : smooth(0.02, 0.13, u) * (1 - smooth(0.2, 0.31, u)), hold = pc ? 0.1 + 0.05 * Math.sin(T * 0.9 + m.seed * 9) : 0;
  for (const [Sd, s] of [['Left', -1], ['Right', 1]]) { const up = s > 0 ? Math.max(bite, m.dragK || 0) : hold;   /* at cards a smoker's right hand also comes up for a drag */
    POSE_W = down; if (POSE_W > 0.01) { point(m, B[Sd + 'UpLeg'], B[Sd + 'Leg'], s * 0.13, -0.05, 1, B[Sd + 'Foot']); point(m, B[Sd + 'Leg'], B[Sd + 'Foot'], 0, -1, 0.07); }
    /* at a mess table a hand is the recording's only while it is up off the board (a drink at the mouth, a gesture): the person recorded had no table in front of him, so a hand he rests in his lap would come up through ours. Below that height the arm lies on the board as it always did */
    const hd = B[Sd + 'Hand'], own = pc || !hd ? 0 : S.sw * smooth(S.gy + 0.86, S.gy + 1.0, hd.matrixWorld.elements[13]);
    POSE_W = table ? smooth(0.8, 1, S.p) * (1 - own) : 0;
    if (POSE_W > 0.01) { if (pc) { point(m, B[Sd + 'Arm'], B[Sd + 'ForeArm'], s * (0.2 + up * 0.12), -0.8, 0.46 + up * 0.06, B[Sd + 'Hand']); point(m, B[Sd + 'ForeArm'], B[Sd + 'Hand'], -s * (0.3 + up * 0.36), -0.1 + up * 0.84, 0.9 - up * 0.86); }
      else {   /* at the mess the wrist is put on the board itself, by the plate, however tall he sits; with a bite the right one travels to his mouth */
        const cy = Math.cos(m.yaw), sy = Math.sin(m.yaw), hw = B.Head.matrixWorld.elements, f0 = 0.4, r0 = s * 0.16, f1 = 0.07, r1 = s * 0.05;
        rcT.set(m.x + sy * f0 - cy * r0, S.gy + 0.83, m.z + cy * f0 + sy * r0); if (up > 0.001) { rcM.set(hw[12] + sy * f1 - cy * r1, hw[13] - 0.02, hw[14] + cy * f1 + sy * r1); rcT.lerp(rcM, up); rcT.y += Math.sin(Math.PI * up) * 0.04; }
        rcP.set(-cy * s * 0.75, -0.6, sy * s * 0.75); reach(B[Sd + 'Arm'], B[Sd + 'ForeArm'], hd, rcT, rcP);
        const fg = B[Sd + 'HandMiddle1'] || B[Sd + 'HandIndex1']; if (fg && up < 0.6) { const kw = POSE_W; POSE_W = kw * (1 - up / 0.6); rcV.set(sy * 0.94 + cy * s * 0.3, -0.14, cy * 0.94 - sy * s * 0.3).normalize(); pointW(hd, fg, rcV); POSE_W = kw; } } } }   /* the hand lies along the board, fingers toward the plate, not sticking up */
  POSE_W = table && !pc ? clamp(bite * 2.5, 0, 1) * smooth(0.8, 1, S.p) * (1 - S.sw) : 0; if (POSE_W > 0.01) point(m, B.Neck, B.Head, 0, 1, 0.1 + bite * 0.34);   // he leans to his plate with each bite
  { const cup = S.a === 'sitDrink' && B.RightHand ? S.sw * smooth(S.gy + 0.86, S.gy + 1.0, B.RightHand.matrixWorld.elements[13]) : 0, in0 = smooth(0.8, 1, S.p); m.gripL = pc ? 0.55 * in0 : 0; m.gripR = (pc ? 0.55 : !table ? 0 : Math.max(0.8 * cup, 0.75 * smooth(0, 0.2, bite) * (1 - S.sw))) * in0; }   // cards are held in both hands; at the mess the right hand closes on the fork as it comes up, or round the cup in a drink
  POSE_W = 1;
}
// --- the obstacle course, as a man takes it: how high he is at each point along the lane, and how fast he can go there
function courseStep(o, x, z) {
  let y = 0;
  if (!canJump()) for (const h of [61, 69, 77]) { const u = (x - h) / 1.25; if (Math.abs(u) < 1) y = Math.max(y, 0.95 * (1 - u * u)); }   /* (with the recordings he jumps the hurdles himself: jumpGate) */
  { const u = (x - 110) / 1.3; if (Math.abs(u) < 1) y = Math.max(y, 1.3 * (1 - u * u)); }
  const onLog = x > 119.2 && x < 136.8 && Math.abs(z - CZ) < 0.6;
  if (onLog) y = Math.max(y, 0.76 * smooth(119.2, 120.1, x) * (1 - smooth(135.9, 136.8, x)));
  o.lift = y; o.mode = x > (crawlMoves() ? 87.6 - diveSet().len : CRAWL.from) && x < 102.3 ? 'crawl' : 'run';
  o.onLog = onLog; o.logAt = (x - 120.1) / 15.8;   // (for the balance walk: 09-loco.js)
  return o.mode === 'crawl' ? (crawlRec() ? CRAWL.recPace : CRAWL.pace) : onLog ? (trooper.clips && trooper.clips.Bal ? BAL.pace : 3.4) : 6.4;
}
const inLane = s => s.x > 50 && s.x < 147.2 && Math.abs(s.z - CZ) < 3.4;
const turn = (s, yaw, dt) => { let d = yaw - s.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); s.yaw += d * Math.min(1, dt * 4); };
function follow(s, path, dt, speed) {   // walk a list of waypoints; true once there is nowhere left to go
  if (!path || !path.length) return true;
  const [tx, tz] = path[0], dx = tx - s.x, dz = tz - s.z, dist = Math.hypot(dx, dz);
  let sp = Math.min(speed, 1.2 + dist * 1.5), mode = sp > 3 ? 'run' : 'walk', y = 0;
  if (inLane(s)) { sp = Math.min(sp, courseStep(tmpO, s.x, s.z)); y = tmpO.lift; if (tmpO.mode === 'crawl') mode = 'crawl'; if (s.mesh && (balGate(s, tmpO.onLog, tmpO.logAt, dt) || logWait(s))) sp = 0; if (tmpO.onLog && mode === 'run') mode = 'walk'; } else if (s.bal) balGate(s, false, 0, dt);
  const step = Math.min(dist, sp * dt); if (dist > 1e-3) { s.x += dx / dist * step; s.z += dz / dist * step; s.yaw = Math.atan2(dx, dz); }
  s.lift = y; s.mode = mode; s.speed = sp; s.ph += dt * 6;
  if (dist < 0.35) path.shift();
  return false;
}
const exitLane = s => (inLane(s) || (s.x > 146 && s.x < 153 && Math.abs(s.z - CZ) < 3.4)) ? [[151.8, s.z], [152.6, CZ + 6.6]] : [];
const watch = (s, dt) => { const dx = player.x - s.x, dz = player.z - s.z, near = dx * dx + dz * dz < 900 && mode !== 'menu'; turn(s, near ? Math.atan2(dx, dz) : s.home, dt); };
// the captain walks to each event, briefs the platoon and shows how it is done
const capt = { path: [], speed: 5.6, go(pts, speed = 5.6) { capt.path = pts.map(p => p.slice()); capt.speed = speed; }, idle: () => capt.path.length === 0 };
const LANE_OFF = [2.5, -2, 4.2, -3.6, 6, -5.2, 7.6, -6.8, 9.2, -8.4, 10.8, -10];
const STATION = k => [38 + (k % 6) * 1.5, CZ + 8.4 + (k / 6 | 0) * 1.5], rangeSlot = k => k < KNOWN ? [RXO - 45.4, RZ + (k < 6 ? -(k + 1) : k - 5) * 2.15] : [RXO - 39.4 + ((k - KNOWN) / 12 | 0) * 1.4, RZ + ((k - KNOWN) % 12 - 5.5) * 1.25];   // twelve places on the firing line; the rest of the platoon wait their relay in two ranks behind it
// the way to the rifle range from anywhere in camp: along the north verge of the main street, out by the west gate, and round to the right
const fromRange = () => [[RXO - 40.5, 3], [-124.5, 16.5], [-119, 19.2], [-106, 17]];
const toRange = s => { const P = []; if (s.x > 40 && s.z < 2) P.push([44, CZ + 7.8]); if (s.x > -106) P.push([clamp(s.x, -100, 38), 16], [-108, 16]); if (s.x > -121) P.push([-119, 19.2], [-124.5, 16.5]); P.push([RXO - 40.5, 3]); return P; };
const ROAM = [[-10, -26.5], [30, -9], [-13, 27.4]], ROAM_MORE = [[31, 30], [5.5, 26.6], [30.5, 47], [17, -14], [0, 50.5], [14, 26.8]];   // where the men stand about off duty: the known men's three groups, and six more for the rest of the platoon
const roamSpot = k => { const c = k < KNOWN ? ROAM[k % 3] : ROAM_MORE[(k - KNOWN) % 6], a = k < KNOWN ? (k / 3 | 0) * 1.571 + (k % 3) * 0.7 : ((k - KNOWN) / 6 | 0) * 1.571 + ((k - KNOWN) % 6) * 0.5; return [c[0] + Math.sin(a) * 1.35, c[1] + Math.cos(a) * 1.35, Math.atan2(-Math.sin(a), -Math.cos(a))]; };
function squadMode(m) { squadState = m; if (m === 'gate') mates.forEach(q => { q.s = -(2.4 + q.row * 1.9); q.v = 0; q.dir = 1; q.path = null; lineAt(q.s, tp); q.x = tp.x - tp.dz * q.lat; q.z = tp.z + tp.dx * q.lat; q.yaw = Math.PI; q.lift = 0; }); }
function placeRoam() { mates.forEach((q, k) => { const [x, z, f] = roamSpot(k); Object.assign(q, { x, z, yaw: f, face: f, path: null, rest: k % 3 === 1 ? 'hips' : 'stand', lift: 0, v: 0, speed: 0 }); }); }
function mateRun(m, dt) {   // on the mountain: keep station on the lieutenant, the front pair beside him, the rest close behind (and leading him home on the way down)
  if (squadState === 'follow') { const want = trackS - (m.row === 0 ? -0.4 : m.row * 2.3 * (1 + 0.45 * colTired) + 0.6),   /* the column strings out as they tire */
    d = want - m.s, top = player.down > 0 ? 0 : 8.6; m.v = lerp(m.v, Math.abs(d) < 0.35 ? 0 : clamp(d * 1.5 + trackV * 0.85, -top, top), 1 - Math.exp(-dt * 5)); if (Math.abs(m.v) > 0.3) m.dir = Math.sign(m.v); }
  else m.v = lerp(m.v, 0, 1 - Math.exp(-dt * 5));
  m.s = clamp(m.s + m.v * dt, -40, TL - 1); const sp = Math.abs(m.v); m.mode = sp > 2.4 ? 'run' : sp > 0.3 ? 'walk' : 'stand'; m.speed = sp; m.lift = 0;
  lineAt(m.s, tp); m.x = tp.x - tp.dz * m.lat; m.z = tp.z + tp.dx * m.lat; m.yaw = Math.atan2(tp.dx * m.dir, tp.dz * m.dir);
}
function mateCtrl(m, dt) {
  const st = game.stage, k = m.k; m.aim = false;
  if (st === 'roam' && game.started) return dayMate(m, dt);   // in camp the platoon lives by the clock
  if (st === 'run' && squadState !== 'hold') return mateRun(m, dt);
  if (st === 'course' && game.cp >= 1 && !m.extra) {   // on the course with you (the rest of the platoon stand by at the start and take it after): each man holds a place ahead of or behind you and takes every obstacle
    m.path = null; const lz = CZ + [-2.3, -0.8, 0.8, 2.3][k % 4], xt = clamp(player.x + LANE_OFF[k], 46, 148.6 + (k % 6) * 1.3);
    if (m.x < 49.8) { const tx = Math.min(Math.max(xt, m.x), 50), dx = tx - m.x, dz = lz - m.z, dist = Math.hypot(dx, dz); if (dist > 0.15 && xt > 47) { const step = Math.min(dist, 5.8 * dt); m.x += dx / dist * step; m.z += dz / dist * step; m.yaw = Math.atan2(dx, dz); m.mode = 'run'; m.speed = 5.8; } else { m.mode = 'stand'; m.speed = 0; } m.lift = 0; }
    else { const zt = m.x > 112 && m.x < 138 ? CZ : lz, pace = courseStep(m, m.x, m.z) * (balGate(m, m.onLog, m.logAt, dt) || logWait(m) ? 0 : 1), v = clamp((xt - m.x) * 2.2, 0, pace * (xt - m.x > 3 && !m.onLog ? 1.3 : 1)); m.x += v * dt; m.z += clamp(zt - m.z, -3 * dt, 3 * dt); m.yaw = Math.PI / 2; if (m.mode !== 'crawl') m.mode = m.wob || (m.bal && m.onLog) ? 'walk' : v < 0.25 ? 'stand' : v < 3.6 ? 'walk' : 'run'; m.speed = v; if (v > 0.2) m.ph += dt * 6; }   /* (a man catching his balance on the log is not standing easy) */
    return;
  }
  if (m.path && m.path.length) { follow(m, m.path, dt, 5.8); return; }
  m.lift = 0; m.speed = 0; m.mode = 'stand';
  if (st === 'range') { turn(m, -Math.PI / 2, dt); if (game.cp === 1 && mode === 'play' && m.x < RXO - 40) { m.mode = 'aim'; m.aim = true; } }
  else if (st === 'course') turn(m, Math.PI, dt);
  else if (st === 'roam' || !game.started) { m.mode = m.rest || 'stand'; if (m.face !== undefined) turn(m, m.face, dt); }
}
const drill = { x: -18, dir: 1, t: 0 };
function buildMen() {
  const hi = true;   // the same men in phone quality as on a PC: the phone is only for spot checks, so it shows the whole company, not a thinned one (Troy, 21 Dec)
  const named = (m, n) => { m.name = n; if (FACES[n]) setFace(m, { tall: m.o.scale.x, ...FACES[n] }); if (m.fig2 && MEN_HEADS[n]) figSet(m, true, true, m.hd3 || 1); return m; };   // (and, on the new soldier, the head made for him: he was built before he had his name)   // a named man gets the face drawn for him
  cadre.rourke = named(makeMan('officer', 3.0, -33.6, 0, 'hips', (s, dt) => { if (!follow(s, capt.path, dt, capt.speed)) return; if (inspFace(s, dt)) return; s.mode = INSP.phase === 'walk' ? 'stand' : 'hips'; s.lift = 0; s.speed = 0; watch(s, dt); }), 'Capt. Rourke');
  cadre.hale = named(makeMan('hale', -3.0, -33.6, 0, 'stand', haleCtrl), 'Sgt. Hale');
  cadre.baines = named(makeMan('baines', 48.6, CZ + 4.6, -Math.PI / 2, 'hips', watch), 'Cpl. Baines');
  cadre.tolliver = named(makeMan('tolliver', RXO - 42.6, -6.6, Math.PI / 2, 'stand', watch), 'S/Sgt. Tolliver');
  for (let k = 0, n = NAMES.length; k < n; k++) { const m = named(makeMan(k === 0 ? 'whitlock' : OD[(k - 1) % 10], 0, 0, 0, 'stand', mateCtrl), NAMES[k]); Object.assign(m, { mate: true, k, row: k >> 1, lat: (k & 1 ? 1 : -1) * (k < 2 ? 1.5 : 0.85), s: 0, v: 0, dir: 1, path: null }); mates.push(m); }
  placeRoam();
  buildRoutines(hi);   // the other platoons, the guard, and the men on errands
  // other platoons running the mountain, keeping to the right of the trail
  for (let q = 0, nq = hi ? 2 : 1; q < nq; q++) for (let k = 0; k < 3; k++) {
    const st = { d: clamp(TL * (0.3 + q * 0.4) - k * 1.9, 2, TL - 2), dir: q === 1 ? -1 : 1, lat: 1.2 + (k & 1) * 0.8, v: 4.3 + q * 0.25 };
    makeMan(PT[(q * 3 + k) % 4], 0, 0, 0, 'run', (s, dt) => { st.d += st.dir * st.v * dt; if (st.d > TL - 2.5) st.dir = -1; if (st.d < 2.5) st.dir = 1; trailAt(st.d, tp); const fx = tp.dx * st.dir, fz = tp.dz * st.dir; s.x = tp.x - fz * st.lat; s.z = tp.z + fx * st.lat; s.yaw = Math.atan2(fx, fz); s.speed = st.v; });
  }
  if (hi) { makeMan('od3', RXO - 40.5, -24.5, Math.PI / 2, 'stand'); makeMan('od8', RXO - 41.4, -25.6, 1.2, 'hips'); makeMan('od5', -78.5, 37, 2.4, 'stand'); makeMan('od6', -79.6, 36.2, -0.6, 'hips'); }
  makeMan('pt0', 71.1, MESS.z - 1.3, -Math.PI / 2, 'stand'); if (hi) makeMan('pt2', 71.1, MESS.z + 1.0, -Math.PI / 2, 'hips');   // the cooks behind the serving line
  if (LOOK) lookBuild();
  mates.forEach(m => { m.squad = SQUAD_OF[m.name] ?? 1; });
  // the rest of the platoon, made last so that nobody else in camp changes his face
  PLATOON_MORE.forEach(([name, look, skin, hair, squad]) => { const m = makeMan(look, 0, 0, 0, 'stand', mateCtrl), k = mates.length; m.name = name; setFace(m, { ...manFace(m.L, m.i), skin: SK[skin], hair: HR[hair] }); Object.assign(m, { mate: true, extra: true, squad, k, row: k >> 1, lat: (k & 1 ? 1 : -1) * 0.85, s: 0, v: 0, dir: 1, path: null }); mates.push(m); });
  placeRoam();
  for (const m of men) if (!m.mate && !m.keep) m.amb = true;   // everyone but your own platoon turns in at lights out and is simply gone until reveille
  buildSleepers(mates.length); mealBuild();
  stats.men = men.length;
}
function resetMen() { squadMode('gate'); const r = cadre.rourke, h = cadre.hale; r.x = 3; r.z = -33.6; r.yaw = 0; r.lift = 0; capt.path = []; h.x = -3; h.z = -33.6; h.yaw = 0; }
// everyone moves to the next event when the stage changes
function onStage(stage) {
  const r = cadre.rourke;
  if (stage === 'run') capt.go(Math.hypot(r.x - 3, r.z + 33.6) > 1 ? [...exitLane(r), [3, -33.6]] : []);
  if (stage === 'course') capt.go(game.retry.course ? [...exitLane(r), [148.6, CZ + 5.4]] : [...(r.z < -24 ? [[6, -27]] : exitLane(r)), [41.75, CZ + 3.6]]);
  if (stage === 'range') capt.go([...exitLane(r), ...toRange(r), [RXO - 41.2, -15.6]]);
  mates.forEach((m, k) => { m.path = null; if (stage === 'course') m.path = [...exitLane(m), ...(m.x > 60 ? [[47, CZ + 6.6]] : []), STATION(k)]; if (stage === 'range') m.path = [...exitLane(m), ...toRange(m), rangeSlot(k)]; });
}
const camP = new THREE.Vector3(), tmpV = new THREE.Vector3();
const menFr = new THREE.Frustum(), menPm = new THREE.Matrix4(), menSph = new THREE.Sphere();
// A man's mouth follows his recording (09-men.js draws it; 11-voice.js listens to it). See `talk` in 08-trial-heads.js.
function mouthStep(m, dt) { const inf = m.head3 && m.head3.morphTargetInfluences; if (!inf || !inf.length) return; const want = Math.max(voiceMouth(m.name) || 0, m.fxTalk || 0); if (!want && !inf[0]) return; inf[0] += (want - inf[0]) * (1 - Math.exp(-dt * (want > inf[0] ? 38 : 26))); if (!want && inf[0] < 0.004) inf[0] = 0; }
function updateMen(dt) {
  frameNo++; drill.t += dt; drill.x += drill.dir * 1.55 * dt; if (drill.x > 22) drill.dir = -1; if (drill.x < -22) drill.dir = 1;
  let nf = 0;
  // Speed (Troy, 23 Dec): a man you cannot see, whose shadow you cannot see either, is not animated and not drawn. He still walks, sits and keeps his place in the
  // world. Men within fourteen metres are always done in full, so the boots of a man behind you are still heard as his feet land.
  menFr.setFromProjectionMatrix(menPm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const shLen = Math.min(26, 1.9 / Math.max(0.07, Math.tan(Math.asin(clamp(shL.y, 0.02, 1))))), shH = Math.hypot(shL.x, shL.z) || 1, shX = -shL.x / shH, shZ = -shL.z / shH;
  if (LOCO.on && mates.length) { let a = 0; for (const m of mates) a += tiredLook(m); colTired = lerp(colTired, a / mates.length, 1 - Math.exp(-dt * 0.7)); }
  for (const m of men) if (m.leads && m.ctrl) { m.led = m.led || [0, 0]; m.led[0] = m.x; m.led[1] = m.z; m.ctrl(m, dt); }   /* (who moves other men with him goes first, so that all of them are told before any of them is drawn: 09-ease.js) */
  sprayStep(dt); fellStep(dt); for (const m of men) { kitStep(m, false); if (m.wounds || m.bloody) woundStep(m, dt);
    if (m.ezNew && ++m.ezNew > 3) m.ezNew = 0; const px = m.leads ? m.led[0] : m.x, pz = m.leads ? m.led[1] : m.z, fresh = m.sitK == null; if (fresh) m.sitK = 0;
    if (m.stay > 0) { m.stay -= dt; m.speed = 0; if (m.mode === 'walk' || m.mode === 'run' || m.mode === 'march') m.mode = 'stand'; m.yaw = Math.atan2(player.x - m.x, player.z - m.z); }   /* he has just spoken with you: he stands facing you while he salutes, and only then goes about his business */
    else if (m.ctrl && !m.leads) m.ctrl(m, dt);
    jumpGate(m, dt, px); crawlGate(m, dt, px, pz); ptGate(m, dt, px, pz);   /* a man coming to the wire at a run dives, and at its far end he gets up before he goes on (09-crawl.js) */
    /* Nobody drops on to a seat or springs off one. Sitting down, the pose comes on and the hips come down over most of a second. Getting up, he is kept at his place, standing, until he is up; only then does he walk off. */
    if (m.mode === 'sit') { const jump = Math.hypot(m.x - px, m.z - pz), H = MESS.hall; m.over = m.x > H.x0 && m.x < H.x1 && m.z > H.z0 && m.z < H.z1;   /* at a mess table he has a bench to get over; a box at a card table he just sits on */
      if (m.sitK === 0) { if (fresh || jump > 1.5) m.sitK = 1; /* put straight on his seat (a save loaded, the clock moved on): already sitting */ else if (jump > 0.05 && jump < 0.7) { m.sfx = px - m.x; m.sfz = pz - m.z; } else m.sfx = m.sfz = null; }
      if (m.sfx == null) { const b = m.over ? 0.4 : 0; m.sfx = -Math.sin(m.yaw) * b; m.sfz = -Math.cos(m.yaw) * b; }   /* where he stood before he sat, and steps back to when he rises: behind the bench */
      m.sitK = Math.min(1, m.sitK + dt / (m.over ? BENCH_DOWN : SIT_DOWN)); m.sitDir = 1; m.sx = m.x; m.sz = m.z; m.syaw = m.yaw; }
    else if (m.sitK > 0) { const far = Math.hypot(m.x - m.sx, m.z - m.sz) > 3; m.sitK = far ? 0 : Math.max(0, m.sitK - dt / (m.over ? BENCH_UP : SIT_UP)); m.sitDir = -1; if (m.sitK > 0) { m.x = m.sx; m.z = m.sz; m.yaw = m.syaw; m.mode = 'stand'; m.speed = 0; } else { if (!far) { m.x = m.sx + m.sfx; m.z = m.sz + m.sfz; } m.sfx = m.sfz = null; } }   /* moved a long way in one step: he was placed somewhere else, not walking */
    const dx = m.x - camP.x, dz = m.z - camP.z, d2 = dx * dx + dz * dz; if (m.fx && d2 > 32 * 32) fxOff(m); if (m.amb) { if (DAY.night) { if (!m.away && (d2 > 3000 || DAY.deep)) m.away = true; } else if (m.away && (d2 > 3000 || DAY.up)) m.away = false; }
    const vis = d2 < 240 * 240 && !m.away && !m.asleep;
    if (m.o.visible !== vis) m.o.visible = vis; if (m.gun) m.gun.visible = vis && m.aim && Math.abs(m.gun.position.x - m.x) + Math.abs(m.gun.position.z - m.z) < 3; if (!vis) continue;
    const md = m.mode, o = m.o; shownStep(m, dt, md); m.pmd = md; const X = m.xs, Z = m.zs, YW = m.ys, gy = Math.max(heightAt(X, Z), lowFloor(X, Z));   /* (where he is shown and which way he is shown facing: a moment behind where the camp has put him, see shownStep) on a hut's floor or its step when he is in one */
    if (md !== 'crawl' && m.cr) { m.cr = null; o.rotation.z = 0; }
    const ptOn = PTX.on && ptPlace(m, dt, X, Z, YW, gy);   /* at exercise: 09-exercise.js */
    if (md === 'crawl') crawlPlace(m, X, Z, YW, gy);
    else if (!ptOn) { const k = m.sitK, sk = k > 0 ? sitEase(m) : 0, rec = REC && k > 0 ? recStep(m, dt) : (m.rs = null); let ox = 0, oz = 0;
      if (k > 0 && k < 1 && m.sfx != null) { const a = 1 - smooth(0, m.over ? 0.5 : 0.6, k), f = m.over ? 0.2 * (smooth(0.1, 0.5, k) - smooth(0.55, 1, k)) * (rec ? 0 : 1) : 0; ox = m.sfx * a + Math.sin(m.yaw) * f; oz = m.sfz * a + Math.cos(m.yaw) * f; }   /* from behind the bench, over it to stand at the table, then back and down on to the seat */
      if (rec) { const sc = o.scale.y, fw = -rec.hz * (m.over ? 0.405 : 0.6) * sc; rec.gy = gy;   /* the recording has him stand where his feet will be and sit back from there: his hips' travel, cut down to the room there is between a bench and its table */
        o.rotation.set(0, m.yaw + Math.PI, 0); o.position.set(m.x + ox + Math.sin(m.yaw) * fw, gy + (m.lift === SIT_DROP ? 0 : m.lift) + (rec.hy - REC.stand) * sc - 0.01, m.z + oz + Math.cos(m.yaw) * fw); }
      else { o.rotation.set(-0.2 * Math.sin(Math.PI * sk), YW + Math.PI, 0); o.position.set(X + ox, gy + m.ls + SIT_DROP * sk - 0.01, Z + oz); } }   /* he leans forward as he goes down or comes up */
    if (m.jp) o.position.y += jumpUp(m);   /* a running jump carries him up as the recording does (09-crawl.js) */
    m.mesh.castShadow = d2 < 60 * 60 && !SPEEDOFF.menShadow;
    if (LOCO.on) tireStep(m, gy, dt);
    { let seen = d2 < 14 * 14 || mode === 'menu' || mode === 'scene'; if (!seen) { menSph.center.set(m.x, gy + 1, m.z); menSph.radius = 3; seen = menFr.intersectsSphere(menSph); if (!seen && m.mesh.castShadow && shSet) { menSph.center.set(m.x + shX * shLen * 0.5, gy + 0.5, m.z + shZ * shLen * 0.5); menSph.radius = shLen * 0.5 + 3; seen = menFr.intersectsSphere(menSph); } }
      const body = o.children[0]; if (body && body.visible !== seen) body.visible = seen; m.seen = seen; if (!seen) continue; }
    if (d2 < 90 * 90 && nf < 72) { nrm.set(heightAt(m.x - 0.5, m.z) - heightAt(m.x + 0.5, m.z), 1, heightAt(m.x, m.z - 0.5) - heightAt(m.x, m.z + 0.5)).normalize(); mq.setFromUnitVectors(UP, nrm); { const hb = ptOn && m.B.Hips.matrixWorld.elements; mm.compose(mv.set(hb ? hb[12] : X, gy + 0.03, hb ? hb[14] : Z), mq, ms); } footMesh.setMatrixAt(nf++, mm); }
    const hgt = o.scale.y, still = md === 'stand' || md === 'hips';   /* His legs keep the pace of the ground he is really covering: a foot on the ground goes back under him at 1.573 m a second in the walk and 4.18 in the run, for a man of standard height (measured with a man walking on the spot, tests/run.sh walk; the rates had been set by eye at 1.5 and 3.9). And a man told to stand while he is still coming to rest walks the last of it. */
    if (LOCO.on && (md === 'run' || md === 'walk' || md === 'march' || (still && m.vs > 0.45 && !m.aim && !(m.sitK > 0)))) loco(m, still ? 'walk' : md, md === 'march' ? m.speed : m.vs, dt);   /* (his mix of recorded walks and runs: 09-loco.js) */
    else if (md === 'run') setAnim(m, 'Run', clamp(m.vs / (4.18 * hgt), 0.6, 1.7)); else if (md === 'walk' || (still && m.vs > 0.45 && !m.aim && !(m.sitK > 0))) setAnim(m, 'Walk', clamp(m.vs / (1.573 * hgt), 0.45, 1.7)); else if (md === 'march') setAnim(m, 'Walk', clamp(m.speed / 1.5, 0.7, 1.6)); else setAnim(m, (md === 'stand' || md === 'hips' || md === 'crawl' || md === 'pt' || md === 'act' || md === 'dragged') && !m.aim && !(m.sitK > 0) ? 'Stand' : 'Idle', 1);   /* standing, a man stands straight; the idle's crouch is kept for what was posed over it */
    const far = d2 > 70 * 70;
    if (!far || (frameNo + m.tick) % 4 === 0) { if (md === 'march' && !LOCO.on) m.acts.Walk.time = (drill.t * 1.03) % m.acts.Walk.getClip().duration; m.mx.update(far ? dt * 4 : dt); if (m.ez && m.ez.live) mxAll(m); }
    const ease = (md === 'hips' || (md === 'stand' && m.easy)) && !m.aim && m.sitK <= 0; if (!ease) m.stK = pacer(m) ? 1 : 0; m.dtE = dt; m.nr = d2 < SW.near * SW.near;
    if (LOCO.on) { if (!far && (md === 'walk' || md === 'run') && m.cur === 'Loco' && m.lf > 0.6) gait(m, m.ld); }
    else if (!far && (md === 'walk' || md === 'run') && m.acts[md === 'run' ? 'Run' : 'Walk'].getEffectiveWeight() > 0.6) gait(m, md === 'run' ? 'Run' : 'Walk');   /* marching is the one walk every man does alike */
    if (((ease && !far) || md === 'pt' || md === 'act' || md === 'dragged' || md === 'aim' || md === 'crawl' || md === 'sit' || m.sitK > 0 || m.jp || m.tn || m.sw || m.bal || pacer(m) || (LOCO.on && (m.wd > 0 || winded(m)))) && d2 < 120 * 120) { if (!(REC && m.rs && m.sitK > 0)) o.updateMatrixWorld(true);   /* a man sitting in recorded movement is laid out bone by bone and worked out in recSit, so doing it here as well was done twice */
      overlay(m); }
    if (m.ptF > 0 && d2 < 120 * 120) ptEase(m);
    if (md === 'act' || md === 'dragged' || ezBusy(m)) EZ.list.push(m); ankleClamp(m);   /* no boot is bent off its leg, whatever he is doing (09-crawl.js) */
    if (REC && d2 < 70 * 70) actsStep(m, dt, md, ease, d2);   /* a cigarette off duty, a salute to the lieutenant */
    if (d2 < 45 * 45) { const inf = m.mesh.morphTargetInfluences; if (inf) {   /* his hands close on what they hold: a rifle, a fork or a cup at table, a hand of cards; loose fists at a run. Open is how they hang (Troy, 22 Dec: hands don't grip) */
      let gl = 0, gr = 0; inf[FLAT_R] += ((m.sal ? 1 : 0) - inf[FLAT_R]) * Math.min(1, dt * 7); if (m.sal) gr = 0;   /* a saluting hand is flat, fingers straight and together */ else if (m.aim || md === 'aim') gl = gr = 0.95; else if (m.sitK > 0) { gl = m.gripL || 0; gr = m.gripR || 0; } else if (md === 'run') gl = gr = 0.6; else if (md === 'crawl') gl = gr = 0.08; else if (md === 'act' && m.lit && !/lift|round|ends|done/.test(m.lit.st)) gl = gr = 0.95 * (m.lit.gw ?? 1);   /* (round the handles of a litter) */ else if (md === 'act' && m.gripT > 0) { gr = m.gripT; gl = m.gripTL || 0; m.gripT = m.gripTL = 0; } else if (md === 'act' && m.ac && m.ac.o && m.ac.o.hold && m.wounds && /arm|elbow/.test(m.wounds[0].zone)) gl = gr = 0.5; else if (md === 'act' && m.ac && m.ac.o && m.ac.o.rifle) gl = gr = 0.95; else if (md === 'act' && m.ac && m.ac.o && m.ac.o.grip) { if (m.dgs > 0) gr = 0.95; else gl = 0.95; } else if (m.sm && m.sm.st !== 'wait') { gr = 0.2; gl = m.sm.gl || 0; }
      const k = Math.min(1, dt * 8), tr = m.trigT || 0; m.trigT = 0; if (tr) gr = 0;   /* (his firing hand has a shape of its own: TRIG) */ inf[TRIG_R] += (tr - inf[TRIG_R]) * k; inf[GRIP_L] += (gl - inf[GRIP_L]) * k; inf[GRIP_R] += (gr - inf[GRIP_R]) * k; } }
    if (PNT.body && m.gpt) manFar(m, Math.sqrt(d2));
    const lid = m.head3 && m.head3.userData.painted && m.head3.morphTargetInfluences ? m.head3.morphTargetInfluences[5] > 0 : m.lid && m.lid.visible;
    if (d2 < 30 * 30) { faceStep(m, dt); mouthStep(m, dt); if (m.fxShut || lid) lidShow(m, m.fxShut); }
    if (m.eyes && d2 < EYE.near * EYE.near) eyeMan(m, dt, Math.sqrt(d2)); else if (lid && !m.fxShut) { if (m.lid) m.lid.visible = false; else lidShow(m, false); }   /* (no lid is left shut on a man who has gone out of range in the middle of a blink) */
    if (m.aim) { if (!m.gun) { m.gun = garand(); scene.add(m.gun); } const c = Math.cos(m.yaw), s = Math.sin(m.yaw); m.gun.visible = true; if (m.gunP && Math.abs(m.gunP.x - m.x) + Math.abs(m.gunP.z - m.z) < 3) m.gun.position.copy(m.gunP); else m.gun.position.set(m.x - c * 0.1 + s * 0.42, gy + 1.47, m.z + s * 0.1 + c * 0.42);   /* (in his shoulder once he has been posed up close; at the old fixed place far off) */ m.gun.rotation.set(0, m.yaw + Math.PI, 0); }
    else if (m.gun && m.gun.visible && !(m.mode === 'act' && m.ac && m.ac.o && m.ac.o.rifle)) m.gun.visible = false;   // a rifle is only ever in hands
  }
  easeAll(dt); footMesh.count = nf; footMesh.instanceMatrix.needsUpdate = true; eyesDone(); if (REC) puffsStep(dt);
}
// talking to the men
// Where each man is from, which is how he talks (Troy, 23 Dec: "a lot of these men are from the USA, many from rural towns in the mid west and south"; "it should be 'Go talk to 'em'").
// Drafts, Troy's to change. Southerners: 'em, ain't, y'all, reckon, fixin' to, dropped g's. Midwesterners: plainer, 'em and dropped g's, "you bet" up north. Capt. Rourke speaks correctly.
const HOME = { 'Capt. Rourke': 'Connecticut', 'Sgt. Hale': 'Texas', 'S/Sgt. Tolliver': 'West Virginia', 'Cpl. Baines': 'Missouri', 'Sgt. Whitlock': 'Tennessee', 'Cpl. Dunne': 'Ohio', 'Pfc. Marchetti': 'Pennsylvania', 'Pvt. Hollis': 'Kentucky', 'Pvt. Brennan': 'Iowa', 'Pvt. Oyler': 'Indiana', 'Pvt. Lindqvist': 'Minnesota', 'Pvt. Castellano': 'Illinois', 'Pvt. Rudd': 'Alabama', 'Pfc. Novak': 'Ohio', 'Pvt. Avery': 'Georgia', 'T/5 Pruitt': 'Arkansas' };
const TALK = {   // how they talk (Troy, 23 Dec): plainly. Short sentences, the thing itself, the way soldiers talk to an officer. No turns of phrase
  'Capt. Rourke': ['You\u2019ve got somewhere to be, Lieutenant.', 'I don\u2019t tell an officer twice.', 'I expect more from you than from them.', 'Something you need, Mercer?'],
  'Sgt. Hale': ['He\u2019s hard on you \u2019cause the Germans are gonna be harder, sir.', 'Fill your canteen before the climb, sir. Water\u2019s right there.', 'Don\u2019t start out too fast, sir. You\u2019ll make his time.', 'You got good men, sir.'],
  'Cpl. Baines': ['Stopwatch don\u2019t lie, sir.', 'Jump early on the wall, sir. Everybody jumps late.', 'Go slow on the log, sir. Fast everywhere else.'],
  'S/Sgt. Tolliver': ['Watch the front sight, sir. Not the target.', 'Eight rounds, sir. The clip pops out when it\u2019s empty.', 'Squeeze the trigger, sir. Don\u2019t yank it.'],
  'Sgt. Whitlock': ['The platoon\u2019s with you, sir.', 'What do you need, sir?'],
  'Cpl. Dunne': ['Captain\u2019s in a bad mood, sir. He\u2019s always in a bad mood.', 'Heard we ship out in the fall, sir. Just a rumor.'],
  'Pfc. Marchetti': ['My ma thinks I\u2019m a cook, sir. I ain\u2019t told her about the jumpin\u2019.'],
  'Pvt. Hollis': ['Fifty bucks a month extra for jumpin\u2019, sir. That\u2019s why I\u2019m here.'],
  'Pvt. Brennan': ['I hate that mountain, sir.'],
  'Pvt. Oyler': ['I grew up on a farm, sir. This is worse.'],
  'Pvt. Lindqvist': ['Sure is hot down here, sir. I\u2019m from Minnesota.'],
  'Pvt. Castellano': ['You figure the chow\u2019s any better in England, sir?'],
  'Pvt. Rudd': ['How many more times we gotta run that mountain, sir?'],
  'Pfc. Novak': ['You need anything, sir, you come see me. I can get it.'],
  'Pvt. Avery': ['They say we\u2019re fixin\u2019 to go up the jump towers next week, sir. I ain\u2019t scared.'],
  'T/5 Pruitt': ['You got blisters, sir? Come see me after. Everybody\u2019s got \u2019em.'],
};
const STAGE_TALK = { run: ['Don\u2019t sprint the first bend, sir.', 'See you at the top, sir.'], course: ['The wire\u2019s lower than it looks, sir.', 'After you, sir.'], range: ['Tolliver says squeeze, don\u2019t yank, sir.', 'Bet you a dollar I hit more\u2019n you, sir.'], penalty: ['We\u2019ll be here when you get back, sir.', 'Sorry, sir. Captain says we wait.'], roam: ['Good day today, sir.', 'Quiet morning, sir.'] };
function talk(s, then) { if (s.mate && inCamp()) { if (regard(s.name, 3, 'You stopped to talk', 'talk')) morale(1, 'You were among the men', 'talk'); }   /* a word with a man counts once a day for him; being seen among them, once a day for the platoon */
  const own = TALK[s.name] || [], extra = s.mate ? (STAGE_TALK[game.stage] || (inCamp() && DAY_TALK[DAY.block]) || []) : []; const line = pick(Math.random() < 0.5 && extra.length ? extra : own.length ? own : extra);
  if (s.name === WHITLOCK && s.mate && inCamp()) return whitlockTalk(s, line, then);   // your platoon sergeant has more to tell you than one line
  convo(s.name, [line], { man: s, then }); }   // he speaks to you: his words type out in the box, and a press ends it (Troy, 23 Dec)
// Your platoon sergeant. Ask him and he tells you, in his own words, what your own page shows: how the platoon is holding up, who has not made up his mind about you,
// and how you stand with the captain. Each question brings you back to the same three, until you say that will be all.
const WHITLOCK = 'Sgt. Whitlock';
const WL_MEN = { High: 'Morale\u2019s high, sir. The men are doin\u2019 good.', Good: 'Morale\u2019s good, sir.', Steady: 'They\u2019re doin\u2019 okay, sir.', Low: 'Morale\u2019s low, sir. The men ain\u2019t happy.' };
const WL_RK = { Trusted: 'He trusts you, sir.', 'In good standing': 'I reckon he likes you, sir. He\u2019ll let small things slide.', 'No opinion yet': 'He ain\u2019t made up his mind about you yet, sir.', 'Watching you': 'He\u2019s watchin\u2019 you, sir.', 'On notice': 'He don\u2019t trust you, sir. He won\u2019t let nothin\u2019 slide.' };
function whitlockMen() {
  const L = [WL_MEN[moraleBand()[1]]], ks = mates.map(m => m.name).filter(n => n && n !== WHITLOCK && known(n)).sort((a, b) => trustOf(a) - trustOf(b));
  if (!ks.length) L.push('They don\u2019t know you yet, sir. Go talk to \u2019em.');
  else { const lo = ks[0], hi = ks[ks.length - 1]; if (trustOf(lo) < 50) L.push(`${lo} ${trustOf(lo) < 25 ? 'ain\u2019t sure about you yet' : 'is startin\u2019 to trust you'}, sir.`); if (hi !== lo && trustOf(hi) >= 50) L.push(`${hi} trusts you, sir.`); if (L.length === 1) L.push('Nobody stands out, sir.'); }
  return L;
}
function whitlockCaptain() { return [WL_RK[rkBand()[1]], inspDay() && DAY.t < INSP_AT ? 'He inspects the barracks at 1430 today, sir. Footlockers too.' : 'He inspects the barracks every other day, sir. Footlockers too.']; }
function whitlockTalk(s, line, then) {
  const again = () => whitlockTalk(s, 'Anything else, sir?', then);
  convo(WHITLOCK, [line], { man: s, replies: [
    { label: 'How are the men, Sergeant?', act: () => convo(WHITLOCK, whitlockMen(), { man: s, then: again }) },
    { label: 'What does the captain think of me?', act: () => convo(WHITLOCK, whitlockCaptain(), { man: s, then: again }) },
    { label: 'That\u2019ll be all, Sergeant.', act: then }] });
}

