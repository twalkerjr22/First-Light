// ---------- the combat arena: a place to find out what a fight should feel like, before any fight is in the game ----------
// 29 Dec; Troy: "We can actually just set up a test combat field a button takes you to a sort of battle 'arena' where we do all our testing of the combat". Built on its own branch
// while another chat worked on the uniforms, so everything is in this one file, with one line each in the frame loop, the rifle and the build.
// The look test's Combat button takes you out of the camp altogether (29 Dec; Troy: "I was thinking the combat arena is in its own full environments not even in the camp. Just a totally
// like world space just for combat"): the camp is put away and a hedged field stands in its place, with the woods and the hills round it. In the field are two lines of cover, a squad of
// yours behind one and a squad of stand-in enemy behind the other, and you beside a farmhouse corner with your rifle. First version: both sides fight from where they are. A man keeps down behind his cover, comes up, aims, fires a shot or two and gets down again; shots that
// come close keep him down longer and spoil his aim; a hit is a real hit (09-hit.js), so he is grazed, hurt, down or killed by where it lands. Nobody moves up, nobody is rescued and
// nobody gives an order yet: those come one at a time once this much feels right.
// The enemy are our own soldier in grey: a stand-in until a German uniform has been drawn. Every number that shapes the fight is in AR, to be changed after he has played it.
const AR = {
  cx: -10, cz: -14.5,   // the middle of the field
  fx: 34, fz: 19.5,   // half its length and half its width: the hedges stand this far from the middle
  gap: 17,   // each line of cover is this far from the middle: 34 m between the two
  h: 1.05,   // how high a wall or a log pile stands: a crouched man is hidden, a standing man shows his head and chest
  low: [1.6, 4.2],   // seconds a man keeps down between looks
  settle: [0.7, 1.5],   // seconds from coming up to his first shot
  cycle: { us: [0.9, 1.5], foe: [2.1, 2.9] },   // between shots: a semi-automatic M1, a bolt-action rifle
  hit: 0.5,   // the chance of an aimed shot at a standing man 10 m off; it falls with distance (hit * 10 / d)
  hitYou: 0.55,   // how good their shooting at you is, against their shooting at your men
  supNear: 0.45, supBy: 0.25, supFade: 0.13,   // what a close shot does to the man it was meant for, to the men beside him, and how fast it wears off (a second)
  supStay: 3.5,   // extra seconds down for a man fully pinned
  swipe: 0.0046, swipeAds: 0.5,   // looking by dragging a thumb: radians a pixel (a thumb drawn across a phone held sideways turns you about half way round), and how much less when aiming
  slowAt: [0.035, 0.1], slowK: 0.5,   // aim help: within this angle of a man who can be hit your look slows, down to this share
  snapAt: 0.13, snapT: 0.16, magnet: 1.35,   // aim help: bringing the rifle up within this angle of a man swings it on to him over this many seconds; and how much more forgiving a hit is
  zones: [['head', 21.4], ['chest', 12.9], ['armL', 9], ['armR', 9]],   // where a man standing behind cover can be hit: the Bougainville figures (09-wounds.js), without what the wall hides
  zonesOpen: [['head', 21.4], ['chest', 12.9], ['belly', 6.6], ['armL', 9], ['armR', 9], ['legL', 11.3], ['legR', 11.4]] };
const ARENA = { on: false, id: 0, size: 6, sizes: [4, 6, 8], atYou: true, t: 0, over: 0, us: [], foe: [], foeMen: [], cover: [], solids: [], group: null, emat: null, hud: null, red: null, youHit: 0, puffs: [], flashes: [], rate: null, hadRifle: false, auto: false, btn: null, hudT: 0, shots: 0, kills: 0, hedge: [], vis: new Map(), keep: new Set(), was: null, aimNew: true, slow: 1, helpT: 0, snap: null, adsWas: false, sw: null, mark: null };
const arV = new THREE.Vector3(), arW = new THREE.Vector3(), arD = new THREE.Vector3(), arQ = new THREE.Quaternion();
const arRnd = (a, b) => a + Math.random() * (b - a);

// ---- the field: two stone walls and a log pile to a side, and a farmhouse corner by you ----
function arenaStone() { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#58544a'; g.fillRect(0, 0, 256, 128);
  let k = 0; for (let row = 0; row < 5; row++) { const y = row * 25.6, off = (row % 2) * 22 + hash(row, 3) * 14; for (let x = -off; x < 256; ) { const w = 30 + hash(k, 7) * 34, t = hash(k, 11), l = 112 + t * 38, b = hash(k, 5) * 12; g.fillStyle = `rgb(${l | 0},${(l - 5) | 0},${(l - 20 - b) | 0})`; g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, 21.6, 5); g.fill();
        g.fillStyle = 'rgba(255,250,235,.09)'; g.fillRect(x + 5, y + 4, w - 12, 4); g.fillStyle = 'rgba(40,36,28,.14)'; g.fillRect(x + 4, y + 17, w - 9, 4); x += w; k++; } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
function arenaBark() { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#5b4a36'; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 46; i++) { const y = hash(i, 2) * 128, d = hash(i, 9); g.fillStyle = d > 0.5 ? 'rgba(30,22,14,.3)' : 'rgba(160,135,100,.2)'; g.fillRect(0, y, 64, 1.5 + hash(i, 4) * 2.5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
// one length of wall along z, from z0 to z1, its face at x; h high. It is cover (a box that stops a shot) and a thing you cannot walk through.
function arenaWall(G, mats, x, z0, z1, h, th = 0.46, alongX = false) { const len = Math.abs(z1 - z0), tex = mats.stone.clone(); tex.needsUpdate = true; tex.repeat.set(len / 2.4, h / 1.25); const m = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len : th, h, alongX ? th : len), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96, metalness: 0 })); const mid = (z0 + z1) / 2;
  m.position.set(alongX ? mid : x, h / 2, alongX ? x : mid); m.castShadow = m.receiveShadow = true; G.add(m);
  for (let i = 0, n = Math.round(len / 0.52); i < n; i++) { const s = 0.5 + hash(i, 13 + (x | 0)) * 0.06, ch = 0.07 + hash(i, 17) * 0.07, c = new THREE.Mesh(new THREE.BoxGeometry(alongX ? s : th + 0.07, ch, alongX ? th + 0.07 : s), mats.cap), at = Math.min(z0, z1) + (i + 0.5) * len / n; c.position.set(alongX ? at : x, h + ch / 2 - 0.01, alongX ? x : at); c.rotation.y = (hash(i, 23) - 0.5) * 0.09; c.castShadow = true; G.add(c); }
  const b = alongX ? [mid - len / 2, mid + len / 2, x - th / 2, x + th / 2, 0, h] : [x - th / 2, x + th / 2, Math.min(z0, z1), Math.max(z0, z1), 0, h]; ARENA.cover.push(b); }
function arenaLogs(G, mats, x, z0, z1) { const len = z1 - z0, r = 0.27, put = (dx, y, rr, l) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr * 0.94, l, 10), [mats.bark, mats.end, mats.end]); m.rotation.x = Math.PI / 2; m.position.set(x + dx, y, (z0 + z1) / 2 + (hash(dx * 9 | 0, y * 7 | 0) - 0.5) * 0.24); m.castShadow = m.receiveShadow = true; G.add(m); };
  put(-r, r, r, len); put(r, r, r, len - 0.2); put(0, r + r * 1.72, r * 0.96, len - 0.35);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.09), mats.end); p.position.set(x + s * (r * 2 + 0.05), 0.36, z0 + 0.5); p.castShadow = true; G.add(p); const q = p.clone(); q.position.z = z1 - 0.5; G.add(q); }   // stakes that keep the pile from rolling
  ARENA.cover.push([x - r * 2, x + r * 2, z0, z1, 0, AR.h]); }
function arenaBuild() { const G = ARENA.group = new THREE.Group(), mats = { stone: arenaStone(), cap: new THREE.MeshStandardMaterial({ color: 0x777264, roughness: 0.95, metalness: 0 }), bark: new THREE.MeshStandardMaterial({ map: arenaBark(), roughness: 0.92, metalness: 0 }), end: new THREE.MeshStandardMaterial({ color: 0xb79a6b, roughness: 0.9, metalness: 0 }) };
  ARENA.cover.length = 0;
  for (const s of [1, -1]) { const x = AR.cx + s * AR.gap; arenaWall(G, mats, x, AR.cz - 9.4, AR.cz - 4.1, AR.h); arenaLogs(G, mats, x, AR.cz - 1.6, AR.cz + 2.6); arenaWall(G, mats, x, AR.cz + 4.6, AR.cz + 9.9, AR.h); }
  { const x = AR.cx + AR.gap, z = AR.cz + 11.4; arenaWall(G, mats, x, z, z + 4.2, 2.7, 0.5); arenaWall(G, mats, z, x, x + 3.6, 2.7, 0.5, true); }   // the farmhouse corner: the one piece that hides a standing man
  arenaField(G); G.userData.arena = true; scene.add(G);
  // dust and chips where a shot lands, and a flash at a muzzle
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.45, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const soft = new THREE.CanvasTexture(c);
  for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: 0xc2b393, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.userData.arena = true; scene.add(s); ARENA.puffs.push(s); }
  for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: new THREE.Color(0xffd9a0).multiplyScalar(5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.visible = false; s.userData.arena = true; scene.add(s); ARENA.flashes.push(s); }
  // what the screen says: the count of each side in one line, and a red edge when you are hit
  const st = document.createElement('style'); st.textContent = '#arenaHud{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:5;pointer-events:none;font:600 12px/1.35 Oswald,"Arial Narrow",sans-serif;letter-spacing:.08em;color:#f1ead8;text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.7);text-align:center;white-space:nowrap}#arenaHud b{font-weight:600;color:#ffd98a}#arenaHud .big{display:block;font-size:17px;letter-spacing:.14em;margin-bottom:2px}#arenaRed{position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(120,0,0,0) 45%,rgba(150,10,5,.75) 100%)}#arenaMark{position:fixed;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;z-index:5;pointer-events:none;opacity:0;background:linear-gradient(45deg,transparent 46%,#fff 46%,#fff 54%,transparent 54%),linear-gradient(-45deg,transparent 46%,#fff 46%,#fff 54%,transparent 54%);-webkit-mask:radial-gradient(circle,transparent 5px,#000 6px);mask:radial-gradient(circle,transparent 5px,#000 6px);filter:drop-shadow(0 0 2px rgba(0,0,0,.8))}#arenaMark.kill{background:linear-gradient(45deg,transparent 44%,#ff5a48 44%,#ff5a48 56%,transparent 56%),linear-gradient(-45deg,transparent 44%,#ff5a48 44%,#ff5a48 56%,transparent 56%)}body.arena.aimnew #sR{opacity:0!important}body.arena #mini,body.arena #clock,body.arena #objective,body.arena #mark{display:none!important}body.arena.look-min #bCrouch:not(.hidden),body.arena.look-min #bSprint:not(.hidden),body.arena.look-min #cross{display:block!important}@media (max-height:560px){#arenaHud{font-size:10px;bottom:4px}#arenaHud .big{font-size:13px}}';
  document.head.append(st); ARENA.hud = Object.assign(document.createElement('div'), { id: 'arenaHud' }); ARENA.red = Object.assign(document.createElement('div'), { id: 'arenaRed' }); ARENA.mark = Object.assign(document.createElement('div'), { id: 'arenaMark' }); document.body.append(ARENA.red, ARENA.hud, ARENA.mark);
  // looking by dragging the thumb (see arenaAim): the same touch the game gives to its look stick, read as how far it has moved since the last time and not as how far it is from where it came down
  const cv = $('c'), mv = e => { if (!ARENA.on || !ARENA.aimNew || mode !== 'play') return; for (const t of e.changedTouches) if (t.identifier === look.id) { const w = ARENA.sw; if (w && w.id === t.identifier) { const k = AR.swipe * lerp(1, AR.swipeAds, game.ads) * ARENA.slow; player.yaw -= (t.clientX - w.x) * k; player.pitch = clamp(player.pitch - (t.clientY - w.y) * k * 0.85, -1.3, 1.3); ARENA.helpT = 3; } ARENA.sw = { id: t.identifier, x: t.clientX, y: t.clientY }; } };
  cv.addEventListener('touchstart', e => { for (const t of e.changedTouches) if (t.clientX >= innerWidth / 2) ARENA.sw = null; }, { passive: true }); cv.addEventListener('touchmove', mv, { passive: true }); }
function arenaPuff(x, y, z, k = 1) { const s = ARENA.puffs.find(p => !p.visible) || ARENA.puffs[0]; s.visible = true; s.position.set(x, y, z); s.userData = { t: 0, k, vy: 0.5 + Math.random() * 0.6 }; }
function arenaFlash(m) { const s = ARENA.flashes.find(p => !p.visible) || ARENA.flashes[0]; arenaMuzzle(m, arV); s.position.copy(arV); s.scale.setScalar(0.34 + Math.random() * 0.14); s.visible = true; s.userData = { t: 0 }; }
function arenaMuzzle(m, v) { if (m.gun && m.gun.visible) { arD.set(0, 0, -1).applyQuaternion(m.gun.quaternion); return v.copy(m.gun.position).addScaledVector(arD, 1.02); } return v.set(m.x + Math.sin(m.yaw) * 0.9, heightAt(m.x, m.z) + 1.45, m.z + Math.cos(m.yaw) * 0.9); }

// ---- the field itself: its own ground, a hedge on a bank all round with trees in it; and the camp put away while you are here ----
// The ground is laid over the camp's own heights, so every man's feet are where they were; the hedges and trees are made the way the camp's leafy trees and bushes are (04-forest.js), so they are the same hand.
function arenaField(G) { const X = AR.cx, Z = AR.cz, W = 560, N = 186, geo = new THREE.PlaneGeometry(W, W, N, N); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) + X, z = P.getZ(i) + Z; P.setXYZ(i, x, heightAt(x, z) + 0.004, z); } geo.computeVertexNormals();
  const turf = paintTurf(), gm = new THREE.MeshStandardMaterial({ color: 0x74903a, roughness: 1, metalness: 0, envMapIntensity: 0.5 });
  gm.onBeforeCompile = sh => { sh.uniforms.arTurf = { value: turf }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vArW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvArW = (modelMatrix * vec4(position, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D arTurf; varying vec2 vArW;').replace('#include <color_fragment>', '#include <color_fragment>\n vec3 arT = texture2D(arTurf, vArW / 6.5).rgb; float arF = texture2D(arTurf, vArW / 53.0 + 0.37).r, arH = texture2D(arTurf, vArW / 171.0 + 0.11).g;\n diffuseColor.rgb *= (0.6 + 0.8 * arT.r) * (0.8 + 0.4 * arF); diffuseColor.rgb *= vec3(1.0 + (arT.g - 0.5) * 0.3 + (arH - 0.5) * 0.5, 1.0, 1.0 - (arT.g - 0.5) * 0.3);'); };
  const ground = new THREE.Mesh(geo, gm); ground.receiveShadow = true; G.add(ground);
  // the hedges: an earth bank with a thick hedge on it and a tree every so often, right round the field. You cannot get through one.
  const leafMap = leafAtlas(), hedgeMat = sculptMaterial(SCULPT_COL.bush, { map: leafMap }), depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafMap, alphaTest: 0.3, side: THREE.DoubleSide }), bankMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, flatShading: true });
  let sd = 4711; const rng = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, trees = {};
  const tree = (name, x, z) => { const K = KINDS[name]; if (!trees[name]) { const B = broadleaf(K, 0); trees[name] = { bg: paintTrunk(B.bg, K.h), lg: leafCards(B.list, 24, 0.58, 0.62, K.seed * 131 + 17), bark: paintedBark(name), leaf: sculptMaterial(SCULPT_COL[name], { map: leafMap }) }; } const T = trees[name], o = new THREE.Group(), b = new THREE.Mesh(T.bg, T.bark), l = new THREE.Mesh(T.lg, T.leaf); b.castShadow = l.castShadow = true; b.receiveShadow = true; l.customDepthMaterial = depth; o.add(b, l); o.position.set(x, heightAt(x, z) + 0.3, z); o.rotation.y = rng() * 6.28; o.scale.setScalar(0.72 + rng() * 0.3); G.add(o); };
  const hedge = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / len, uz = (z1 - z0) / len, px = -uz, pz = ux, n = Math.round(len / 2), pos = [], col = [], list = [], earth = [0.36, 0.27, 0.16], top = [0.27, 0.37, 0.14];
    const ring = t => { const x = x0 + ux * len * t, z = z0 + uz * len * t, h = 0.62 + 0.16 * hash(Math.round(t * 97), 5), w = 1.05 + 0.2 * hash(Math.round(t * 97), 9), y = heightAt(x, z); return [[x + px * w, y, z + pz * w], [x + px * 0.5, y + h, z + pz * 0.5], [x - px * 0.5, y + h, z - pz * 0.5], [x - px * w, y, z - pz * w]]; };
    for (let i = 0; i < n; i++) { const A = ring(i / n), B = ring((i + 1) / n); for (let k = 0; k < 3; k++) { const c = k === 1 ? top : earth; for (const v of [A[k], B[k], B[k + 1], A[k], B[k + 1], A[k + 1]]) { pos.push(...v); col.push(...c); } } }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bg.computeVertexNormals(); const bank = new THREE.Mesh(bg, bankMat); bank.castShadow = bank.receiveShadow = true; G.add(bank);
    for (let d = 0.3; d < len; d += 0.62 + rng() * 0.3) { const o = (rng() - 0.5) * 0.7, x = x0 + ux * d + px * o, z = z0 + uz * d + pz * o, tall = rng() < 0.3; list.push({ p: new THREE.Vector3(x, heightAt(x, z) + 1.0 + rng() * 0.45 + (tall ? 0.7 : 0), z), r: 0.74 + rng() * 0.34, sh: 0.8 + rng() * 0.24 }); if (rng() < 0.5) list.push({ p: new THREE.Vector3(x - px * o * 1.6, heightAt(x, z) + 0.55 + rng() * 0.2, z - pz * o * 1.6), r: 0.6 + rng() * 0.2, sh: 0.72 + rng() * 0.16 }); }
    const lg = leafCards(list, 15, 0.62, 0.66, (sd >>> 3) + 7), hm = new THREE.Mesh(lg, hedgeMat); hm.castShadow = true; hm.customDepthMaterial = depth; hm.frustumCulled = false; G.add(hm);
    for (let d = 5 + rng() * 8; d < len - 4; d += 11 + rng() * 9) tree(['oak', 'ash', 'oak', 'aspen'][(rng() * 4) | 0], x0 + ux * d, z0 + uz * d);
    ARENA.hedge.push([Math.min(x0, x1) - 0.9, Math.max(x0, x1) + 0.9, Math.min(z0, z1) - 0.9, Math.max(z0, z1) + 0.9, 0, 2.4]); };
  const a = X - AR.fx, b = X + AR.fx, c = Z - AR.fz, d = Z + AR.fz; hedge(a, c, b, c); hedge(b, c, b, d); hedge(b, d, a, d); hedge(a, d, a, c); }
// What stays when the camp is put away: the lights, the sky, the woods, the far hills, the men in the fight and what they bleed and drop. Everything else in the scene is hidden for as long as
// you are here, and shown again exactly as it was when you leave. It is done just before each picture is drawn, so nothing the camp switches on behind our back gets through.
function arenaKeeps() { const K = ARENA.keep; K.clear(); for (const o of [skyDome, sunDisc, moonDisc, SKY.glow, footMesh, ARENA.group, DROPS.mesh, BLOT.mesh, TRAIL.mesh, ...(DROPS.mist || [])]) if (o) K.add(o); for (const kind of forest) for (const l in kind.lod) for (const o of kind.lod[l]) K.add(o); for (const f of FELL) K.add(f.g); for (const A of [...ARENA.us, ...ARENA.foe]) { K.add(A.m.o); if (A.m.gun) K.add(A.m.gun); } }
function arenaHide() { arenaKeeps(); const K = ARENA.keep, V = ARENA.vis; for (const c of scene.children) { if (c.isLight || c.isCamera || c.type === 'Object3D' || K.has(c) || c.userData.arena || c.layers.mask === 4) continue;
    if (c.isMesh && !c.isInstancedMesh && c.material !== groundMat && c.geometry) { if (!c.geometry.boundingSphere) c.geometry.computeBoundingSphere(); if (c.geometry.boundingSphere.radius > 330) continue; }   /* the far hills */
    if (!V.has(c)) V.set(c, c.visible); if (c.visible) c.visible = false; } }
function arenaWorld(on) { if (on) { ARENA.was = scene.onBeforeRender; scene.onBeforeRender = function (...a) { if (ARENA.on) arenaHide(); if (ARENA.was) ARENA.was.apply(this, a); }; arenaHide(); return; }
  scene.onBeforeRender = ARENA.was || function () {}; for (const [c, v] of ARENA.vis) c.visible = v; ARENA.vis.clear(); for (const m of men) if (m.awayWas !== undefined) { if (!m.foe) m.away = m.awayWas; m.awayWas = undefined; } }

// ---- does a shot from a to b pass through cover? (the walls are boxes: where the line crosses one, is it below its top) ----
function arenaBlocked(ax, ay, az, bx, by, bz) { const dx = bx - ax, dy = by - ay, dz = bz - az; for (const [x0, x1, z0, z1, y0, y1] of ARENA.cover) { let t0 = 0, t1 = 1;
    for (const [o, d, lo, hi] of [[ax, dx, x0, x1], [ay, dy, y0, y1], [az, dz, z0, z1]]) { if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) { t0 = 2; break; } continue; } let a = (lo - o) / d, b = (hi - o) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) break; }
    if (t0 <= t1 && t0 <= 1) return t0; } return -1; }

// ---- the men ----
// A man in the fight: m, the soldier; side; post, where he fights from; st, what he is doing (low, rise, aim, drop); sup, how pinned he is, 0 to 1; out, hurt badly enough to be out of it; down, on the ground.
function arenaMan(m, side, x, z, yaw) { const A = { m, side, x, z, yaw, st: 'low', t: 0, wait: arRnd(0.4, 3.2), sup: 0, left: 0, next: 0, tgt: null, out: false, down: false, ft: 0, light: 0, id: ARENA.id };
  m.x = x; m.z = z; m.yaw = m.home = yaw; m.path = null; m.ezNew = 1; m.xs = undefined; m.look = m.care = m.tend = m.lit = m.dgD = m.dg = m.ez = m.ac = null; m.leads = false; m.aim = false; m.easy = false; m.speed = 0; m.lift = 0; m.sitK = 0; m.away = false; m.dead = null; m.agp = undefined;
  if (m.ctrl !== A.fn) { if (!m.arenaOn) m.ctrlCamp = m.ctrl; m.arenaOn = true; } A.fn = m.ctrl = (s, dt) => { if (!ARENA.on || A.id !== ARENA.id) { if (s.ctrl === A.fn) s.ctrl = s.ctrlCamp; s.arenaOn = false; return s.ctrl && s.ctrl !== A.fn ? s.ctrl(s, dt) : undefined; } arenaThink(A, dt); }; return A; }
const arenaUp = A => !A.m.dead && !A.down && !A.out;   // still fighting
const arenaShown = A => arenaUp(A) && (A.st === 'aim' || (A.st === 'rise' && A.t > 0.3) || (A.st === 'drop' && A.t < 0.22));   // enough of him above the wall to be shot at
function arenaThink(A, dt) { const m = A.m, C = REC.c, back = C.crouchDown.h[(C.crouchDown.n - 1) * 3 + 2], low = { z: back, after: rifleLow, rifle: true }; m.path = null;
  if (m.dead) { deadStep(m, dt); return; }
  if (A.down) { A.ft += dt; actDo(m, A.fall, A.ft, { once: true }); return; }   // hit hard: he goes down where he stood and does not get up
  A.sup = Math.max(0, A.sup - AR.supFade * dt); A.t += dt; m.x = A.x; m.z = A.z;
  const foes = A.side === 'us' ? ARENA.foe : ARENA.us, live = foes.some(arenaUp), go = s => { A.st = s; A.t = 0; };
  if (A.out) { if (A.st !== 'low') { actDo(m, 'crouchDown', A.t, { once: true, after: rifleLow, rifle: true }); if (A.t > C.crouchDown.dur) go('low'); } else actDo(m, 'crouch', A.t, low); return; }   // hurt and out of it: he stays down behind his cover
  if (A.st === 'low') { actDo(m, 'crouch', A.t + m.seed, low); if (A.t > A.wait && live && !ARENA.over && A.sup < 0.8) go('rise'); }
  else if (A.st === 'rise') { actDo(m, 'crouchUp', A.t, { once: true, z: back, after: rifleLow, rifle: true }); if (A.t > C.crouchUp.dur * 0.86) { go('aim'); A.tgt = arenaPick(A); A.left = 1 + (Math.random() < 0.55) + (A.side === 'us' && Math.random() < 0.3); A.next = arRnd(...AR.settle) * (1 + A.sup * 1.2); } }
  else if (A.st === 'aim') { m.mode = 'aim'; m.aim = true; m.speed = 0; m.lift = 0; m.ac = null; const T = A.tgt, tx = T ? (T.you ? player.x : T.x) : A.x + Math.sin(A.yaw), tz = T ? (T.you ? player.z : T.z) : A.z + Math.cos(A.yaw), want = Math.atan2(tx - m.x, tz - m.z), r = Math.atan2(Math.sin(want - m.yaw), Math.cos(want - m.yaw)); m.yaw += clamp(r, -dt * 2.6, dt * 2.6);
    if (A.sup > 0.85 || !live || ARENA.over) { go('drop'); return; }   // too hot to stay up
    if (A.left > 0 && A.t > A.next && Math.abs(r) < 0.06) { if (!T || (!T.you && !arenaUp(T))) A.tgt = arenaPick(A); arenaFire(A); A.left--; if (A.left > 0 && A.sup < 0.6) A.next = A.t + arRnd(...AR.cycle[A.side]) * (1 + A.sup * 0.6); else { A.next = A.t + 0.25; A.left = 0; } }
    if (A.left <= 0 && A.t > A.next) go('drop'); }
  else { actDo(m, 'crouchDown', A.t, { once: true, after: rifleLow, rifle: true }); if (A.t > C.crouchDown.dur) { go('low'); A.wait = arRnd(...AR.low) + A.sup * AR.supStay + A.light; A.light = 0; m.yaw = A.yaw; } } }
// Whom he shoots at: a man he can see over the wall before a man who is down behind it; nearer before farther; sometimes you.
function arenaPick(A) { const foes = (A.side === 'us' ? ARENA.foe : ARENA.us).filter(arenaUp); let best = null, bw = 0; for (const T of foes) { const d = Math.hypot(T.x - A.x, T.z - A.z), w = (arenaShown(T) ? 3 : 1) * (30 / (d + 6)) * (0.6 + Math.random() * 0.8); if (w > bw) { bw = w; best = T; } }
  if (A.side === 'foe' && ARENA.atYou) { const d = Math.hypot(player.x - A.x, player.z - A.z), seen = arenaBlocked(A.x, 1.5, A.z, player.x, camP.y - 0.15, player.z) < 0, w = (seen ? 2.6 : 0.5) * (30 / (d + 6)) * (0.6 + Math.random() * 0.8); if (w > bw) best = { you: true }; } return best; }
function arenaZone(open) { const Z = open ? AR.zonesOpen : AR.zones; let k = Math.random() * Z.reduce((a, z) => a + z[1], 0); for (const [z, w] of Z) if ((k -= w) <= 0) return z; return 'chest'; }
function arenaFire(A) { const m = A.m, T = A.tgt; sfx.far(m); arenaFlash(m); ARENA.shots++; if (!T) return; arenaMuzzle(m, arW);
  if (T.you) { const d = Math.hypot(player.x - m.x, player.z - m.z), clear = arenaBlocked(arW.x, arW.y, arW.z, player.x, camP.y - 0.2, player.z) < 0, p = clear ? clamp(AR.hit * AR.hitYou * 10 / d * (1 - 0.6 * A.sup) * (player.crouch ? 0.6 : 1), 0.01, 0.5) : 0;
    if (Math.random() < p) arenaYouHit(); else { const t = clear ? 1 : arenaBlocked(arW.x, arW.y, arW.z, player.x, camP.y - 0.2, player.z), a = Math.random() * 6.28, o = clear ? 0.5 + Math.random() * 1.4 : 0; arenaPuff(lerp(arW.x, player.x, t) + Math.cos(a) * o, clear ? 0.06 : lerp(arW.y, camP.y - 0.2, t), lerp(arW.z, player.z, t) + Math.sin(a) * o, clear ? 1 : 0.7); } return; }
  const d = Math.hypot(T.x - m.x, T.z - m.z), dx = (T.x - m.x) / d, dz = (T.z - m.z) / d, shown = arenaShown(T), p = shown ? clamp(AR.hit * 10 / d * (1 - 0.6 * A.sup), 0.01, 0.6) : 0;
  if (Math.random() < p) { arenaHit(T, arenaZone(false), dx, dz); return; }
  // a miss, or a shot to keep his head down: it strikes the top of his cover or the ground behind him, and he and the men beside him feel it
  const side = (Math.random() - 0.5) * 1.6, over = Math.random() < 0.45; arenaPuff(T.x - dx * (over ? -2.5 - Math.random() * 3 : 0.8) + dz * side, over ? 0.05 : AR.h + 0.04, T.z - dz * (over ? -2.5 - Math.random() * 3 : 0.8) - dx * side, over ? 1 : 0.75);
  for (const O of (T.side === 'us' ? ARENA.us : ARENA.foe)) if (arenaUp(O)) { const r = Math.hypot(O.x - T.x, O.z - T.z); if (O === T) O.sup = Math.min(1, O.sup + AR.supNear); else if (r < 3) O.sup = Math.min(1, O.sup + AR.supBy); } }
// A hit on a man in the fight. What it does to him is the game's own (hitMan): killed outright by a bullet in the head; otherwise light, bad or grave by the odds for a bullet.
function arenaHit(T, zone, dx, dz) { const m = T.m; if (T.side === 'foe' && ARENA.emat) { m.wm = m.wm || {}; m.wm.cloth = m.wm.cloth || bloodMat(ARENA.emat); }   /* (his grey stays grey under the blood) */
  const wasGun = m.gun && m.gun.visible, w = hitMan(m, zone, dx, dz, 'bullet'); if (!w) return; T.sup = 1;
  if (!(m.dead && zone === 'head')) { woundAt(m, w, arV); spray(arV.x, arV.y, arV.z, dx, dz, w.sev >= 3 ? 0.75 : w.sev === 2 ? 0.55 : 0.32); }   /* blood where the bullet struck, thrown the way it was going (Troy, 29 Dec: "when shooting an enemy there should be blood that shows we want the game to feel juicy"). A head shot that kills throws its own. */
  if (m.dead) return; if (w.sev >= 3) { T.down = true; T.ft = 0; T.fall = REC.c.dieFront ? ((dx * Math.sin(m.yaw) + dz * Math.cos(m.yaw)) < 0 ? 'dieFront' : 'dieBack') : 'hurtStill'; if (wasGun) dropGun(m); m.aim = false; }
  else if (w.sev === 2) { T.out = true; if (T.st === 'low') T.t = m.seed; else { T.st = 'drop'; T.t = 0; } m.aim = false; }
  else { T.light = arRnd(3, 5.5); if (T.st === 'aim' || T.st === 'rise') { T.st = 'drop'; T.t = 0; T.left = 0; m.aim = false; } } }
function arenaYouHit() { ARENA.youHit++; ARENA.red.style.transition = 'none'; ARENA.red.style.opacity = 1; requestAnimationFrame(() => { ARENA.red.style.transition = 'opacity 1.1s ease-out'; ARENA.red.style.opacity = 0; }); if (sfx.tink) sfx.tink(); }

// ---- your own shots (one line in fire(), 13-rifle-canteen.js): what the bullet meets first, a wall or a man, and where on him ----
const AR_BODY = [['head', 'Head', null, 0.125, 0.09], ['chest', 'Spine2', null, 0.2, 0], ['chest', 'Spine1', null, 0.18, 0], ['belly', 'Spine', null, 0.17, 0], ['belly', 'Hips', null, 0.17, 0],
  ['armL', 'LeftArm', 'LeftForeArm', 0.075, 0], ['armL', 'LeftForeArm', null, 0.07, 0], ['armL', 'LeftForeArm', 'LeftHand', 0.065, 0], ['armR', 'RightArm', 'RightForeArm', 0.075, 0], ['armR', 'RightForeArm', null, 0.07, 0], ['armR', 'RightForeArm', 'RightHand', 0.065, 0],
  ['legL', 'LeftUpLeg', null, 0.11, 0], ['legL', 'LeftUpLeg', 'LeftLeg', 0.1, 0], ['legL', 'LeftLeg', null, 0.09, 0], ['legL', 'LeftLeg', 'LeftFoot', 0.08, 0], ['legR', 'RightUpLeg', null, 0.11, 0], ['legR', 'RightUpLeg', 'RightLeg', 0.1, 0], ['legR', 'RightLeg', null, 0.09, 0], ['legR', 'RightLeg', 'RightFoot', 0.08, 0]];
function arenaShot(O, D) { if (!ARENA.on) return; let best = 1e9, who = null, zone = '';
  for (const T of ARENA.foe) { const m = T.m; if (m.dead || T.down) continue; const sc = m.o.scale.y || 1; if (Math.hypot(m.x - O.x, m.z - O.z) > 300) continue;
    for (const [z, a, b, r, up] of AR_BODY) { if (!m.B[a]) continue; arV.setFromMatrixPosition(m.B[a].matrixWorld); if (b && m.B[b]) arV.lerp(arW.setFromMatrixPosition(m.B[b].matrixWorld), 0.5); arV.y += up * sc; arV.sub(O); const t = arV.dot(D); if (t <= 0) continue; const d2 = arV.lengthSq() - t * t, R = r * sc * (ARENA.aimNew && ARENA.helpT > 0 ? AR.magnet : 1.08); if (d2 > R * R) continue; const h = t - Math.sqrt(R * R - d2); if (h < best) { best = h; who = T; zone = z; } } }
  const far = Math.min(best, 400), wall = arenaBlocked(O.x, O.y, O.z, O.x + D.x * far, O.y + D.y * far, O.z + D.z * far);
  if (wall >= 0) { arenaPuff(O.x + D.x * far * wall, O.y + D.y * far * wall, O.z + D.z * far * wall, 0.7); who = null; best = far * wall; }
  else if (!who && D.y < -0.004) { const t = Math.min(400, -O.y / D.y); arenaPuff(O.x + D.x * t, 0.06, O.z + D.z * t); best = t; }
  if (who) { const l = Math.hypot(D.x, D.z) || 1; const was = who.m.dead; arenaHit(who, zone, D.x / l, D.z / l); if (!was && who.m.dead) ARENA.kills++; arenaMark(!was && !!who.m.dead); }
  // a shot that passes close keeps a man's head down whether or not it hit anyone
  for (const T of ARENA.foe) if (arenaUp(T) && T !== who) { arV.set(T.x - O.x, 1.3 - O.y, T.z - O.z); const t = arV.dot(D); if (t > 0 && t < best + 3 && arV.lengthSq() - t * t < 2.2 * 2.2) T.sup = Math.min(1, T.sup + AR.supNear); } }

// ---- aiming (29 Dec; Troy: "it's a bit hard to aim right now. Maybe motion sensitivity is a bit slow? How does games like COD handle aiming?") ----
// What those games do, and what is done here for a thumb or a controller (never for a mouse, which needs none of it):
// 1. On a phone the look is a drag, not a stick: the picture turns by as much as the thumb moves, so a small move is a small correction and a quick one is a quick turn. Ours was a stick,
//    which turns at a speed and has to be stopped on the man.
// 2. Aiming down the sights turns slower than looking about, by about the amount the picture is magnified.
// 3. The look slows as the sights cross a man who can be hit, so they stay on him.
// 4. Bringing the rifle up near a man swings it the last little way on to him.
// 5. A shot that passes very close to a man counts.
// The look test's "Aiming" button puts all five on or off, to feel the difference.
function arenaAimK() { return ARENA.on && ARENA.aimNew ? ARENA.slow : 1; }   // (19-update-render.js multiplies the stick's and the controller's look by this)
function arenaAim(dt) { const p = player, on = ARENA.aimNew; document.body.classList.toggle('aimnew', on && look.id !== null); ARENA.slow = 1; if (!on) return;
  if (look.id !== null) { look.x = look.y = 0; } else ARENA.sw = null;   // the stick stands still: the drag does the looking
  if (Math.abs(padS.rx) + Math.abs(padS.ry) > 0.05) ARENA.helpT = 3; ARENA.helpT -= dt; const S = ARENA.snap;
  if (ARENA.helpT <= 0) { ARENA.adsWas = game.wantAds; ARENA.snap = null; return; }
  const cp = Math.cos(p.pitch), fx = -Math.sin(p.yaw) * cp, fy = Math.sin(p.pitch), fz = -Math.cos(p.yaw) * cp; let best = null, ba = 9;
  for (const T of ARENA.foe) { const m = T.m; if (m.dead || T.down || !m.B.Spine2 || !m.o.visible) continue; arV.setFromMatrixPosition(m.B.Spine2.matrixWorld); if (arenaBlocked(camP.x, camP.y, camP.z, arV.x, arV.y, arV.z) >= 0) continue; arW.copy(arV).sub(camP); const d = arW.length(); if (d < 1 || d > 150) continue; const a = Math.acos(clamp((arW.x * fx + arW.y * fy + arW.z * fz) / d, -1, 1)); if (a < ba) { ba = a; best = arW.clone().multiplyScalar(1 / d); } }
  if (best) ARENA.slow = lerp(AR.slowK, 1, smooth(AR.slowAt[0], AR.slowAt[1], ba));
  if (game.wantAds && !ARENA.adsWas && best && ba < AR.snapAt) ARENA.snap = { t: 0, yaw: Math.atan2(-best.x, -best.z), pitch: Math.asin(clamp(best.y, -1, 1)) }; ARENA.adsWas = game.wantAds;
  if (S) { S.t += dt; const k = Math.min(1, dt / Math.max(0.02, AR.snapT - S.t + dt)); p.yaw += Math.atan2(Math.sin(S.yaw - p.yaw), Math.cos(S.yaw - p.yaw)) * k * 0.9; p.pitch += (S.pitch - p.pitch) * k * 0.9; if (S.t >= AR.snapT || !game.wantAds) ARENA.snap = null; } }
function arenaMark(kill) { const e = ARENA.mark; if (!e) return; e.classList.toggle('kill', !!kill); e.style.transition = 'none'; e.style.opacity = 1; e.style.transform = 'scale(' + (kill ? 1.5 : 1.15) + ')'; requestAnimationFrame(() => { e.style.transition = 'opacity .35s ease-out, transform .35s ease-out'; e.style.opacity = 0; e.style.transform = 'scale(1)'; }); }

// ---- into the arena, and out of it ----
function arenaGo() { if (!REC || !ACT.on) { toast('The combat arena needs the recorded movement, which this copy was built without.'); return; }
  if (!ARENA.group) arenaBuild(); const p = player, was = ARENA.on;
  if (LT.row) { LT.row.forEach(m => { woundClear(m); m.ctrl = m.ctrl0; m.leads = false; m.look = m.care = m.tend = m.lit = m.dgD = null; m.lookRun = false; if (m.gun) m.gun.visible = !!m.aim; }); LT.row = null; }   // the look test's own row of men goes back to the platoon first
  for (const A of [...ARENA.us, ...ARENA.foe]) { woundClear(A.m); A.m.dead = null; A.m.aim = false; if (A.m.gun) A.m.gun.visible = false; } blotClear(); fellClear();
  ARENA.on = true; ARENA.id++; ARENA.t = 0; ARENA.over = 0; ARENA.youHit = 0; ARENA.shots = 0; ARENA.kills = 0; LT.at = 'arena'; LT.turns = LT.walks = false; document.body.classList.add('arena'); ARENA.group.visible = true;
  if (!was) { ARENA.rate = DAY.rate; ARENA.hadRifle = !!game.rifle; for (const b of [...ARENA.cover, ...ARENA.hedge]) { const s = [...b]; solids.push(s); ARENA.solids.push(s); } arenaWorld(true); }
  DAY.rate = 0.0001; DAY.t = 735; daySnap();   // dinner time: the parade ground is empty, the sun is high, and the clock is held so that no platoon marches through the fight
  const N = ARENA.size, slots = [-8.4, -6.75, -5.1, -0.9, 0.5, 1.9, 5.6, 7.25, 8.9], order = [1, 7, 4, 0, 8, 3, 5, 2, 6].slice(0, N).sort((a, b) => a - b), names = ['Sgt. Whitlock', 'Cpl. Dunne', 'Pfc. Marchetti', 'Pvt. Hollis', 'Pvt. Brennan', 'Pvt. Oyler', 'Pvt. Lindqvist', 'Pvt. Castellano', 'Pvt. Rudd', 'Pvt. Avery'];
  const ours = names.map(n => mates.find(m => m.name === n)).filter(Boolean); for (const m of mates) if (ours.length < N && !ours.includes(m) && m.name !== 'T/5 Pruitt') ours.push(m);
  for (const A of ARENA.us) if (!ours.slice(0, N).includes(A.m) && A.m.ctrl === A.fn) { A.m.ctrl = A.m.ctrlCamp; A.m.arenaOn = false; }   // a smaller fight than the last: the men left over go back to their day
  ARENA.us = ours.slice(0, N).map((m, i) => arenaMan(m, 'us', AR.cx + AR.gap + 0.78, AR.cz + slots[order[i]], -Math.PI / 2));
  const looks = ['od1', 'od2', 'od3', 'od4', 'od5', 'od6', 'od7', 'od8', 'od9']; while (ARENA.foeMen.length < N) { const m = makeMan(looks[ARENA.foeMen.length % looks.length], AR.cx - AR.gap - 0.78, AR.cz, Math.PI / 2, 'stand', null); m.foe = true; ARENA.foeMen.push(m); }
  ARENA.foeMen.forEach((m, i) => { if (i >= N) { m.away = true; m.ctrl = null; } }); ARENA.foe = ARENA.foeMen.slice(0, N).map((m, i) => arenaMan(m, 'foe', AR.cx - AR.gap - 0.78, AR.cz + slots[order[i]], Math.PI / 2));
  if (!ARENA.emat && typeof GPT_MAT !== 'undefined' && GPT_MAT) { ARENA.emat = GPT_MAT.clone(); ARENA.emat.onBeforeCompile = GPT_MAT.onBeforeCompile; ARENA.emat.color.setRGB(0.7, 0.9, 1.22); }   // field grey, near enough, on our own soldier: a stand-in
  for (const A of [...ARENA.us, ...ARENA.foe]) A.fn(A.m, 0.016);
  Object.assign(p, { x: AR.cx + AR.gap + 2.5, z: AR.cz + 17.9, yaw: 0.82, pitch: -0.02, vx: 0, vz: 0, crouch: false });   /* just behind your line and off its end, looking across the field: the farmhouse corner is two steps to your right */ p.y = heightAt(p.x, p.z);
  equip(true); game.clip = 8; game.reserve = 96; game.reload = 0; game.cool = 0; updateAmmo();
  toast(was ? 'Again. ' + N + ' against ' + N + '.' : 'The combat arena. ' + N + ' of your men against ' + N + '. You are by the farmhouse corner with your rifle.'); if (ARENA.btn) ARENA.btn.textContent = 'Fight again'; lookBarPos(); }
function arenaEnd() { ARENA.on = false; arenaWorld(false); document.body.classList.remove('aimnew'); ARENA.slow = 1; document.body.classList.remove('arena'); if (ARENA.group) ARENA.group.visible = false; ARENA.hud.textContent = ''; for (const s of ARENA.puffs) s.visible = false; for (const s of ARENA.flashes) s.visible = false;
  for (const s of ARENA.solids) { const i = solids.indexOf(s); if (i >= 0) solids.splice(i, 1); } ARENA.solids.length = 0;
  for (const A of [...ARENA.us, ...ARENA.foe]) { const m = A.m; woundClear(m); m.dead = null; m.aim = false; m.ac = null; if (m.mode === 'act' || m.mode === 'aim') m.mode = 'stand'; if (m.gun) m.gun.visible = false; if (m.ctrl === A.fn) m.ctrl = m.foe ? null : m.ctrlCamp; m.arenaOn = false; if (m.foe) m.away = true; }
  ARENA.us = []; ARENA.foe = []; blotClear(); fellClear(); if (ARENA.rate != null) DAY.rate = ARENA.rate; if (!ARENA.hadRifle) equip(false); if (ARENA.btn) ARENA.btn.textContent = 'Combat'; }   // (no daySnap here: the button that took you away has already put the camp where it wants it, and your men walk back to their day)
const ARENA_AT_YOU = ['Enemy: fires at you', 'Enemy: ignores you'];
function arenaStep(dt) { if (!LT.bar) return;
  if (!ARENA.btn) { const add = (label, fn) => { const b = document.createElement('button'); b.className = 'ghost sm'; b.textContent = label; b.onclick = e => { e.stopPropagation(); fn(b); b.blur(); }; LT.bar.insertBefore(b, LT.fps || null); return b; };
    ARENA.btn = add('Combat', () => arenaGo()); add('Fight: 6 v 6', b => { ARENA.size = ARENA.sizes[(ARENA.sizes.indexOf(ARENA.size) + 1) % ARENA.sizes.length]; b.textContent = 'Fight: ' + ARENA.size + ' v ' + ARENA.size; arenaGo(); }); add(ARENA_AT_YOU[0], b => { ARENA.atYou = !ARENA.atYou; b.textContent = ARENA_AT_YOU[ARENA.atYou ? 0 : 1]; toast(ARENA.atYou ? 'They shoot at you too. Use the corner, or crouch behind a wall.' : 'They leave you alone, so you can watch.'); }); add('Aiming: new', b => { ARENA.aimNew = !ARENA.aimNew; b.textContent = ARENA.aimNew ? 'Aiming: new' : 'Aiming: old'; toast(ARENA.aimNew ? 'New aiming: drag to look, and the sights hold on a man.' : 'Old aiming: the look stick, with no help.'); }); lookBarPos(); }
  if (window.FL_ARENA && !ARENA.auto && mode === 'play') { ARENA.auto = true; arenaGo(); ARENA.btn.classList.add('last'); }   // the arena's own page opens in the arena
  if (!ARENA.on) return; if (LT.at !== 'arena') { arenaEnd(); return; }   // another button took you somewhere else
  ARENA.t += dt; arenaAim(dt); for (const m of men) if (!m.arenaOn) { if (m.awayWas === undefined) m.awayWas = !!m.away; m.away = true; }   // nobody of the camp is here
  for (const A of ARENA.foe) { const m = A.m, M = m.mesh.material; if (ARENA.emat && Array.isArray(M) && M[0] === GPT_MAT) m.mesh.material = [ARENA.emat, M[1]]; }
  for (const s of ARENA.puffs) if (s.visible) { const u = s.userData; u.t += dt; s.position.y += u.vy * dt * (1 - u.t); s.scale.setScalar((0.18 + 0.75 * smooth(0, 0.5, u.t)) * u.k); s.material.opacity = 0.7 * (1 - smooth(0.08, 0.6, u.t)); if (u.t > 0.62) s.visible = false; }
  for (const s of ARENA.flashes) if (s.visible && (s.userData.t += dt) > 0.055) s.visible = false;
  const cnt = L => { let up = 0, hurt = 0, dead = 0; for (const A of L) { if (A.m.dead) dead++; else if (A.down || A.out) hurt++; else up++; } return [up, hurt, dead]; }, U = cnt(ARENA.us), F = cnt(ARENA.foe);
  if (!ARENA.over && ARENA.t > 2 && (!U[0] || !F[0])) { ARENA.over = ARENA.t; ARENA.won = !!U[0]; }
  if ((ARENA.hudT -= dt) < 0) { ARENA.hudT = 0.2; const line = (n, c) => `${n} <b>${c[0]}</b> fighting \u00B7 <b>${c[1]}</b> hurt \u00B7 <b>${c[2]}</b> killed`, s = Math.round(ARENA.over || ARENA.t), clock = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    ARENA.hud.innerHTML = (ARENA.over ? `<span class="big">${ARENA.won ? 'Their line is broken' : 'Your squad is out of the fight'} \u00B7 ${clock}</span>` : '') + line('Dog Co.', U) + ' &nbsp;|&nbsp; ' + line('Enemy', F) + (ARENA.atYou || ARENA.youHit ? ` &nbsp;|&nbsp; You: hit <b>${ARENA.youHit}</b>` : '') + (ARENA.over ? '' : ' &nbsp;|&nbsp; ' + clock); } }
window.__arena = { A: ARENA, AR, go: arenaGo, end: arenaEnd, shot: arenaShot, hit: arenaHit };
