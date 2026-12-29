// ---------- the M1 rifle: the one in your hands, the one waiting on the sandbags, the ones your men carry ----------
const SIGHT_Y = 0.088;   // height of the sight line above the rifle's own origin
// The rifle every man carries. Its shape is ChatGPT's buildRifle() (13-rifle-model.js); here it is made the game's own: metres, one mesh, the wood and leather dull and the steel with a
// little shine, and the colours brought to the game's (ChatGPT's walnut was a bright red-brown beside our men and huts). Built once: every rifle shares the same shape.
const RIFLE_PAINT = { walnut: 0x41251a, walnut2: 0x4a2b19, park: 0x33383a, steel: 0x5b5e5c, bolt: 0x7b8182, sling: 0x6e5636, brass: 0x9a7b3c, mark: 0xcfcab8 };
const RIFLE_RING = { hole: 6.1, wall: 3.5, deep: 4.4, z: 78.5 };   // millimetres: the hole's radius, how thick the ring is round it, how deep the ring is from front to back, and where it stands along the rifle
let RIFLE = null;
function rifleShape() { if (RIFLE) return RIFLE; const src = buildRifle(), pos = [], nor = [], col = [], idx = [[], []], c = new THREE.Color();
  // The rear sight's two ears. ChatGPT drew them low, so the ring stood up alone above them; on the M1, and in the sight Troy approved on 25 Dec ("a thick ring on a short stem, standing
  // between two ears with rounded tops"), they stand nearly as high as the ring, one each side. These are those ears, on ChatGPT's sight.
  for (const sd of [-1, 1]) for (const g of [new THREE.BoxGeometry(5.5, 18, 21).translate(sd * 17.75, 73, 78), new THREE.CylinderGeometry(10.5, 10.5, 5.5, 18).rotateZ(Math.PI / 2).translate(sd * 17.75, 82, 78)]) { const e = new THREE.Mesh(g, src.children[0].material); e.name = 'steel'; src.add(e); }
  // The ring you look through. ChatGPT's, like the one before it, had a wall 5 mm thick round a 9 mm hole (29 Dec; Troy: "The iron sight circle is hard to see out of. May need to make the
  // circle thinner"). RIFLE_RING is the ring now: 3.5 mm thick round a 12 mm hole, so the opening is 1.8 times what it was, and round in section as a ring is. Two tries before it were wrong and he said so: flat faces and 2.4 mm ("It still should have that round curved look", "It looks too thin now"). The proportions are off the close picture of a rear sight he sent with that: the hole about 64% of the ring across. Its foot still meets the stem.
  { const R = RIFLE_RING, st = src.children.find(m => m.name === 'steel'), g = st.geometry, p = g.attributes.position, old = Array.from(g.index.array), keep = [], near = (v, L) => L.some(q => Math.abs(v - q) < 0.06), inRing = i => near(p.getZ(i), [74, 75, 81, 82]) && near(Math.hypot(p.getX(i), p.getY(i) - 88), [8.6, 9.6, 5.5, 4.55]); let cut = 0;   /* (its ring is known by its own measurements, so the stem it stands on is left whole) */
    for (let i = 0; i < old.length; i += 3) { if (inRing(old[i]) && inRing(old[i + 1]) && inRing(old[i + 2])) cut++; else keep.push(old[i], old[i + 1], old[i + 2]); } g.setIndex(keep);   /* (ChatGPT's ring comes out of its steel; it draws all its steel as one piece) */
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R.hole + R.wall / 2, R.wall / 2, 14, 44).scale(1, 1, R.deep / R.wall).translate(0, 88, R.z), st.material); ring.geometry.computeVertexNormals();   /* (round in section, like the ring it replaces: "It still should have that round curved look") */ ring.name = 'steel'; src.add(ring); RIFLE_RING.cut = cut; }
  for (const m of src.children) { const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, o = pos.length / 3, to = idx[['park', 'steel', 'bolt', 'brass'].includes(m.name) ? 1 : 0]; c.set(RIFLE_PAINT[m.name] ?? m.material.color.getHex());
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i) * 0.001, p.getY(i) * 0.001, p.getZ(i) * 0.001); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); } for (let i = 0; i < g.index.count; i++) to.push(o + g.index.getX(i)); g.dispose(); m.material.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex([...idx[0], ...idx[1]]); g.addGroup(0, idx[0].length, 0); g.addGroup(idx[0].length, idx[1].length, 1);
  RIFLE = { g, mats: [new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74, metalness: 0 }), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 })] }; return RIFLE; }
function garand() { const R = rifleShape(), m = new THREE.Mesh(R.g, R.mats); m.castShadow = false; return m; }
// The rifle as it was until 29 Dec, kept until Troy has seen the new one in his own hands: nothing calls it.
function garandOld() {   // U.S. Rifle, Caliber .30, M1: the paratrooper's standard rifle. 43.6 in long with a 24 in barrel; walnut stock and two handguards; the gas cylinder under the muzzle;
  // a blade front sight between two wings and an aperture rear sight between two knobs; the operating rod's handle on the right. (25 Dec; Troy: "it looks..blocky and chunky. Can you
  // do research on what guns the paratroopers used in ww2 and improve the way our gun looks". It was a row of plain boxes. The wood is now shaped along its length: a deep butt
  // rising to a slim wrist, a fore-end that tapers to the lower band, and round-topped handguards. Its middle, its sight line and where the hands take it are where they were.)
  const m = piece(() => {
    const WAL = 0x4a3020, WAL2 = 0x54361f, PARK = 0x34383a, BR = 0x6f7476, SLING = 0x6e5a3a, P = (g, hex, x, y, z, rx = 0, rz = 0) => put(g, hex, x, y, z, 0, { rx, rz, lo: 0.82, hi: 1.12 }), zc = (r, len, n = 8) => new THREE.CylinderGeometry(r, r, len, n).rotateX(Math.PI / 2);
    // a length of wood or steel given by its cross-sections along the rifle: [z, half-width, bottom, top, how much the four corners are cut off]
    const loft = st => { const pos = [], R = st.map(([z, w, yb, yt, c = 0.007]) => [[w, yb + c, z], [w - c, yb, z], [c - w, yb, z], [-w, yb + c, z], [-w, yt - c, z], [c - w, yt, z], [w - c, yt, z], [w, yt - c, z]]), tri = (a, b, c) => pos.push(...a, ...b, ...c);
      for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < 8; k++) { const a = R[i][k], b = R[i][(k + 1) % 8], c = R[i + 1][(k + 1) % 8], d = R[i + 1][k]; tri(a, b, c); tri(a, c, d); }
      for (let k = 1; k < 7; k++) { tri(R[0][0], R[0][k + 1], R[0][k]); const e = R[R.length - 1]; tri(e[0], e[k], e[k + 1]); }
      let vol = 0; for (let i = 0; i < pos.length; i += 9) vol += pos[i] * (pos[i + 4] * pos[i + 8] - pos[i + 5] * pos[i + 7]) - pos[i + 1] * (pos[i + 3] * pos[i + 8] - pos[i + 5] * pos[i + 6]) + pos[i + 2] * (pos[i + 3] * pos[i + 7] - pos[i + 4] * pos[i + 6]);
      if (vol < 0) for (let i = 0; i < pos.length; i += 9) for (let k = 0; k < 3; k++) { const t = pos[i + 3 + k]; pos[i + 3 + k] = pos[i + 6 + k]; pos[i + 6 + k] = t; }   // faces outward
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
    // the walnut stock in one piece: fore-end, the swell under the receiver, the slim wrist, the comb and the deep butt
    P(loft([[-0.365, 0.022, -0.034, 0.014, 0.008], [-0.2, 0.0245, -0.037, 0.014, 0.008], [-0.06, 0.026, -0.043, 0.012, 0.008], [0.03, 0.026, -0.05, 0.01, 0.008], [0.075, 0.0225, -0.052, 0.002, 0.009], [0.115, 0.0205, -0.056, -0.004, 0.009], [0.16, 0.0215, -0.068, -0.002, 0.009], [0.21, 0.023, -0.082, 0.004, 0.008], [0.33, 0.0245, -0.108, -0.004, 0.008], [0.438, 0.025, -0.13, -0.012, 0.008]]), WAL, 0, 0, 0);
    P(loft([[0.438, 0.0255, -0.132, -0.011, 0.007], [0.446, 0.0255, -0.132, -0.011, 0.009]]), PARK, 0, 0, 0);   // butt plate
    // the two handguards over the barrel, round on top, and the steel bands that hold them
    P(loft([[-0.352, 0.0205, 0.014, 0.05, 0.011], [-0.25, 0.0215, 0.014, 0.052, 0.011], [-0.14, 0.0215, 0.014, 0.05, 0.011]]), WAL2, 0, 0, 0);
    P(loft([[-0.6, 0.017, 0.016, 0.045, 0.01], [-0.5, 0.019, 0.015, 0.048, 0.01], [-0.385, 0.02, 0.014, 0.049, 0.011]]), WAL2, 0, 0, 0);
    P(loft([[-0.384, 0.0255, -0.037, 0.053, 0.011], [-0.353, 0.0255, -0.037, 0.053, 0.011]]), PARK, 0, 0, 0);   // lower band, with the sling swivel under it
    P(bx(0.012, 0.012, 0.016), PARK, 0, -0.042, -0.368);
    // barrel and gas cylinder, the cylinder's lock, the stacking swivel and the bayonet lug
    P(zc(0.0092, 0.36), PARK, 0, 0.031, -0.53); P(zc(0.0118, 0.115, 8), PARK, 0, 0.006, -0.652); P(zc(0.0085, 0.09), PARK, 0, 0.008, -0.56);
    P(bx(0.03, 0.046, 0.03), PARK, 0, 0.03, -0.668); P(bx(0.026, 0.05, 0.01), PARK, 0, 0.019, -0.703); P(bx(0.01, 0.012, 0.024), PARK, 0, -0.011, -0.632); P(bx(0.016, 0.014, 0.006), PARK, 0, -0.012, -0.69);
    // receiver, bolt, the operating rod along the right side with its handle, the trigger group and its guard
    P(loft([[-0.128, 0.0225, 0.01, 0.05, 0.011], [-0.02, 0.0235, 0.01, 0.056, 0.012], [0.05, 0.0235, 0.008, 0.056, 0.012], [0.105, 0.021, 0.0, 0.04, 0.012], [0.128, 0.0165, -0.002, 0.027, 0.011], [0.147, 0.012, -0.004, 0.008, 0.006]]), PARK, 0, 0, 0);   // (its heel rounds down to the wood behind the sight: what fills the foot of the picture when you aim)
    P(zc(0.0115, 0.095), BR, 0.004, 0.052, -0.045); P(bx(0.011, 0.011, 0.34), PARK, 0.0265, 0.012, -0.28); P(bx(0.02, 0.013, 0.03), PARK, 0.036, 0.044, -0.068); P(bx(0.008, 0.02, 0.012), PARK, 0.029, 0.03, -0.085);
    P(loft([[-0.075, 0.012, -0.066, -0.046, 0.004], [0.06, 0.012, -0.066, -0.048, 0.004]]), PARK, 0, 0, 0);
    P(bx(0.011, 0.004, 0.062), PARK, 0, -0.084, 0.047); P(bx(0.011, 0.02, 0.004), PARK, 0, -0.075, 0.017); P(bx(0.011, 0.022, 0.004), PARK, 0, -0.074, 0.079, -0.35); P(bx(0.005, 0.02, 0.006), PARK, 0, -0.07, 0.046, 0.3);
    // The rear sight, as you see it from behind when you aim (25 Dec; Troy, approving the rifle, with a picture of an M1's sights from the shooter's eye: "As long as when aiming
    // when shooting this is how it looks from behind... The same sight etc."). It had been a box, two slabs, two small drums and a thin ring, all one near-black. It is the M1's own
    // sight: a thick ring on a short stem, standing between two ears with rounded tops; a base across the receiver with the range plate and its marks on the face toward you; and a
    // big knurled knob on each side (windage on the right, elevation on the left). A lighter steel than the receiver, so that each part reads against the next.
    { const ST = 0x585a57, ST2 = 0x696b67, ST3 = 0x3f4242, xc = (r, len, n) => new THREE.CylinderGeometry(r, r, len, n), Z = 0.078;
      P(bx(0.047, 0.017, 0.036), ST, 0, 0.0635, Z);   // the base
      P(bx(0.036, 0.0075, 0.003), ST3, 0, 0.0595, Z + 0.019); for (let k = -4; k <= 4; k++) P(bx(0.0011, k % 2 ? 0.0028 : 0.0046, 0.0012), 0xbdb9aa, k * 0.0036, 0.0597, Z + 0.0208);   // the range plate and its marks
      for (const sd of [-1, 1]) { P(bx(0.0052, 0.03, 0.026), ST, sd * 0.021, 0.07, Z); P(xc(0.013, 0.0052, 14), ST, sd * 0.021, 0.085, Z, 0, Math.PI / 2);   // an ear: upright, with a rounded top
        P(xc(0.0085, 0.006, 10), ST3, sd * 0.0265, 0.069, Z, 0, Math.PI / 2); P(xc(0.0142, 0.0105, 20), ST2, sd * 0.0345, 0.069, Z, 0, Math.PI / 2); P(xc(0.0118, 0.0012, 20), ST3, sd * 0.0403, 0.069, Z, 0, Math.PI / 2); }   // a knob: a knurled drum on a short neck, with a darker face
      P(bx(0.0075, 0.012, 0.005), ST, 0, 0.0765, Z); P(new THREE.TorusGeometry(0.0069, 0.0025, 6, 18), ST2, 0, SIGHT_Y, Z); }   // the aperture: a ring on its stem
    P(bx(0.0044, 0.024, 0.012), 0x2b2e30, 0, SIGHT_Y - 0.012, -0.668);   // front sight blade between its wings (the blade and wings are a little stouter than life and darker than the rest, so that they can be made out through the rear ring)
    for (const sd of [-1, 1]) P(bx(0.0042, 0.03, 0.014), 0x2b2e30, sd * 0.0128, SIGHT_Y - 0.013, -0.668, 0, -sd * 0.32);
    // the leather sling, drawn up close under the wood from the lower band to the butt
    P(bx(0.026, 0.004, 0.365), SLING, 0, -0.049, -0.186, 0.022); P(bx(0.026, 0.004, 0.39), SLING, 0, -0.09, 0.185, 0.19); P(bx(0.012, 0.012, 0.014), PARK, 0, -0.118, 0.372);
  });
  m.castShadow = false; return m;
}
const gunKick = { z: 0, rot: 0 }; let gun = null, flash = null, flashLight = null, rifleProp = null, mflash = null, mflashT = 0, mfireT = 1;
// Lt. Mercer's hands on his rifle, and how he holds it when it is not at the eye (29 Dec; Troy: "you would be able to see Mercers' hands on the gun right now it just floats. We may already
// have code for this so look for the code first"; then, with a picture from a first-person WWII shooter: "Look how the gun is held. The hand position. Look how not much of the arm is showing.
// Look at the angle of the gun. All of it. MATCH THIS EXACTLY"). The hand was there: fpHand (16-wash.js), built for the wash basin and kept for holding things.
// The hold was measured off his picture, point by point. What the measuring showed first is that such games draw the rifle through a NARROWER lens than the world (about 75 degrees across
// against our 100): that is why their rifle looks thick and close and ours, set at the same places, looked long and thin. GUN_HIP.vm is that lens: the rifle and hands are drawn 1.6 times
// larger across and up, which is the same thing as a narrower view for them alone. It eases back to 1 as the rifle comes to the eye, so the sight picture is untouched.
// Through that lens, the picture puts things here:
// - the rear aperture 78% of the way across and 58% down: 30 cm from the eye, 12.6 cm to the right, 2 cm below;
// - the front sight 57% across and 53.5% down: the rifle turned in a little over two degrees and its muzzle down under one, so nearly straight ahead;
// - the left hand under the wood from the left, not out at arm's length: the wrist 24 cm ahead of the rear sight, just below the stock and to its left, the palm turned up under the
//   wood with the fingers gone round the far side, and the thumb laid forward and up the near side with its tip at the top of the handguard. What shows is the thumb, the ball of
//   the thumb and the edge of the wrist;
// - the forearm running almost straight back at the eye, so all that shows of it is the cuff and a short, wide piece of sleeve at the foot of the picture;
// - the right hand not in the picture at all.
const GUN_HIP = { vm: 1.6, x: 0.123, y: -0.1, z: -0.366, yaw: 0.04, up: -0.013, roll: 0 };
const GUN_HANDS = { L: { wrist: [-0.053, -0.06, -0.15], size: 1.15, hand: [0.2, -0.6, -0.8], thumb: { out: 0.38, up: 0.3, bend: 0.08, len: 0.082, at: 0.05, r: 0.017 }, arm: [-0.22, 0, 0.975], cuff: 0.037, sleeve: 0.061 } };
function gunHands(g) { const H = GUN_HANDS.L, o = new THREE.Group(), h = fpHand(-1, 1, H.thumb), arm = new THREE.Group(), cloth = h.children[0].material, seam = cloth.clone(); seam.color.multiplyScalar(0.62);
  if (g.userData.hands) for (const q of g.userData.hands) g.remove(q);
  h.remove(h.children[1]); h.remove(h.children[0]);   /* (the basin's sleeve comes off: this one leaves the wrist its own way, as a forearm does when the hand is turned on it) */
  const tube = (r0, r1, L, z, m) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 14).rotateX(Math.PI / 2), m); q.position.z = z + L / 2; arm.add(q); };   /* r0 at the wrist end */
  tube(H.cuff, H.cuff + 0.003, 0.05, 0.012, cloth); tube(H.cuff + 0.0035, H.cuff + 0.0035, 0.004, 0.06, seam); tube(H.cuff + 0.002, H.sleeve, 0.2, 0.064, cloth); tube(H.sleeve, H.sleeve + 0.012, 0.36, 0.264, cloth);   /* the cuff, its seam, the sleeve widening up the forearm */
  arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...H.arm).normalize()); h.scale.setScalar(H.size); h.rotation.set(H.hand[0], H.hand[1], H.hand[2], 'YXZ'); o.add(h, arm); o.position.set(...H.wrist);
  o.traverse(c => { c.frustumCulled = false; if (c.isMesh) { c.material.flatShading = false; c.material.needsUpdate = true; } }); g.add(o); g.userData.hands = [o]; }
let gunRig = null;
function gunHandsPose() { if (gunRig) { const k = lerp(GUN_HIP.vm, 1, game.ads); gunRig.scale.set(k, k, 1); } }
function buildGuns() {
  gun = garand(); gun.receiveShadow = false; gun.scale.setScalar(0.9); gun.visible = false; gun.frustumCulled = false; gunRig = new THREE.Group(); camera.add(gunRig); gunRig.add(gun); gunHands(gun);
  const ft = glowTex([[0, 'rgba(255,246,214,1)'], [0.3, 'rgba(255,190,90,.75)'], [1, 'rgba(255,120,20,0)']]);
  flash = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: ft, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: new THREE.Color(5, 4, 2.6) })); flash.position.set(0, 0.03, -0.78); flash.visible = false; gun.add(flash);
  if (!LOW) { flashLight = new THREE.PointLight(0xffb060, 0, 14); flashLight.position.set(0, 0.05, -0.85); gun.add(flashLight); }
  rifleProp = new THREE.Group(); { const r = garand(); r.castShadow = true; r.rotation.x = Math.PI / 2; r.position.y = 0.46; rifleProp.add(r); } rifleProp.rotation.z = 0.3; rifleProp.position.set(RXO - 46.72, 0, RZ + 0.6); rifleProp.visible = false; scene.add(rifleProp);
  mflash = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, color: new THREE.Color(5, 4, 2.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); mflash.scale.setScalar(0.55); mflash.visible = false; scene.add(mflash);
  usables.push({ hl: () => { if (!rifleProp.hlBox) { rifleProp.updateWorldMatrix(true, true); const bb = new THREE.Box3().setFromObject(rifleProp), c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3()); rifleProp.hlBox = { c: [c.x, c.y, c.z], s: [s.x, s.y, s.z] }; } return rifleProp.hlBox; }, x: RXO - 46.72, z: RZ + 0.6, reach: 3.2, when: () => (rifleProp.visible && ((game.stage === 'range' && game.cp === 0) || game.stage === 'roam')) || (game.rifle && game.stage === 'roam'),
    label: () => game.rifle ? 'Put the rifle back' : 'Pick up the rifle', act: () => { if (game.rifle) { equip(false); rifleProp.visible = true; } else { rifleProp.visible = false; if (game.stage === 'range') startRange(); else { equip(true); game.clip = 8; game.reserve = 96; updateAmmo(); sfx.bolt(); for (const t of targets) t.up = true; } } } });
}
function equip(on) { game.rifle = on; if (gun) gun.visible = on; $('ammo').classList.toggle('hidden', !on); game.wantAds = false; updateAmmo(); }
function updateAmmo() { $('ammoV').textContent = game.clip; $('ammoR').textContent = '/ ' + game.reserve; }
const ray = new THREE.Raycaster(), rO = new THREE.Vector3(), rD = new THREE.Vector3();
function fire() {
  if (!game.rifle || game.cool > 0 || game.reload > 0 || mode !== 'play' || player.down > 0) return;
  if (game.clip <= 0) { reload(); return; }
  const sm = shotMul(); game.clip--; game.shots++; game.cool = perk('trigger') ? 0.256 : 0.32; game.aimT = 0; updateAmmo(); sfx.shot(); rumble('fire');
  const p = player, spread = (lerp(0.03, 0.0012, game.ads) + (Math.hypot(p.vx, p.vz) > 1 ? 0.02 : 0)) * aimMul() * sm, yaw = p.yaw + (Math.random() - 0.5) * spread, pitch = p.pitch + p.recoil + (Math.random() - 0.5) * spread, cp = Math.cos(pitch);
  rO.set(p.x, p.y + p.eye, p.z); rD.set(-Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp); ray.set(rO, rD); ray.far = 400; arenaShot(rO, rD);   /* in the combat arena the shot can meet a man or a wall (19-arena.js) */
  for (const b of targetBoards) b.updateWorldMatrix(true, false);
  const hit = ray.intersectObjects(targetBoards, false)[0];
  if (hit && hit.object.userData.target.up) { hit.object.userData.target.up = false; game.hits++; sfx.tink(); $('hit').style.opacity = 1; setTimeout(() => $('hit').style.opacity = 0, 140); }
  const jump = perk('grip') ? 0.6 : 1; gunKick.z = 0.07; gunKick.rot = 0.09 * jump; p.recoil += lerp(0.035, 0.022, game.ads) * jump;
  flash.visible = true; flash.rotation.z = Math.random() * 6; if (flashLight) flashLight.intensity = 60; setTimeout(() => { flash.visible = false; if (flashLight) flashLight.intensity = 0; }, 55);
  if (game.clip === 0) { sfx.ping(); after(perk('ready') ? 0.05 : 0.6, reload); }
  if (game.stage === 'range' && !game.rangeDone && (game.hits >= 10 || (game.clip === 0 && game.reserve === 0))) {
    game.rangeDone = true;
    after(0.9, () => {
      if (mode !== 'play' || game.stage !== 'range') return; const h = game.hits; game.results.hits = h; game.results.shots = game.shots; earn(h >= 4 ? 15 + Math.round((h - 4) * 20 / 6) : 5, 'Rifle range \u00B7 ' + h + ' of 10', game.shots + ' rounds fired', 'range'); morale(h >= 8 ? 2 : h >= 4 ? 1 : -1, h >= 8 ? 'You shot well in front of the men' : h >= 4 ? 'You held your own on the range' : 'You shot badly in front of the men', 'range');
      if (h < 7 && !game.retry.range) { punish('range', line('rangeFail', { h })); return; }
      say('Capt. Rourke', h < 7 ? line('rangeSecond', { h }) : line('rangePass', { h }), 4.5); after(3.8, () => { if (mode === 'play' && game.stage === 'range') finishMission(); });
    });
  }
}
function reload() { if (!game.rifle || game.reload > 0 || game.clip === 8 || game.reserve <= 0) return; const rm = reloadMul(); game.reload = game.reloadT = 2.1 * rm; if (!perk('eyes')) game.wantAds = false; after(1.5 * rm, sfx.bolt); }

// ---------- the canteen ----------
const hasCanteen = () => !!save.carry && save.carry.includes('canteen');
function fillCanteen() { if (!hasCanteen()) { toast('Your canteen is in your footlocker'); return; } if (game.water < 3) { game.water = 3; sfx.gulp(); toast('Canteen filled'); } }
function drink() {
  if (mode !== 'play' || game.drinkT > 0 || player.down > 0) return;
  if (!hasCanteen()) { toast('Your canteen is in your footlocker'); return; }
  if (game.water <= 0) { toast('Canteen empty. Find a water point.'); return; }
  const sw = perk('swig') ? 0.5 : 1; game.water--; game.drinkT = 1.3 * sw; game.drinkRate = 38 / sw * (perk('deep') ? 1.3 : 1); sfx.gulp();
}

