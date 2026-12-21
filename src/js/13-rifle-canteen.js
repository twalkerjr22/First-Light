// ---------- the M1 rifle: the one in your hands, the one waiting on the sandbags, the ones your men carry ----------
const SIGHT_Y = 0.088;   // height of the sight line above the rifle's own origin
function garand() {
  const m = piece(() => {
    const WAL = 0x4e2f1c, PARK = 0x3d4143, BR = 0x7d8284, P = (g, hex, x, y, z, rx = 0, rz = 0) => put(g, hex, x, y, z, 0, { rx, rz, lo: 0.82, hi: 1.12 }), zc = (r, len, n = 8) => new THREE.CylinderGeometry(r, r, len, n).rotateX(Math.PI / 2);
    P(bx(0.048, 0.118, 0.3), WAL, 0, -0.05, 0.285, -0.1); P(bx(0.05, 0.122, 0.012), PARK, 0, -0.066, 0.437, -0.1);   // walnut stock: butt, wrist, fore-end, handguards
    P(bx(0.044, 0.066, 0.15), WAL, 0, -0.026, 0.085, -0.24); P(bx(0.05, 0.062, 0.5), WAL, 0, -0.012, -0.22);
    P(bx(0.042, 0.03, 0.2), WAL, 0, 0.034, -0.235); P(bx(0.04, 0.034, 0.22), WAL, 0, 0.03, -0.48); P(bx(0.055, 0.072, 0.018), PARK, 0, 0.01, -0.36);
    P(bx(0.046, 0.05, 0.21), PARK, 0, 0.034, -0.01); P(zc(0.0125, 0.1), BR, 0, 0.05, -0.04);   // receiver, bolt, operating rod, trigger group
    P(bx(0.024, 0.012, 0.03), PARK, 0.034, 0.042, -0.07); P(bx(0.012, 0.01, 0.36), PARK, 0.027, 0.012, -0.27);
    P(bx(0.022, 0.01, 0.11), PARK, 0, -0.064, 0.0); P(bx(0.006, 0.026, 0.008), PARK, 0, -0.05, 0.0, 0.3);
    P(bx(0.042, 0.018, 0.036), PARK, 0, 0.066, 0.078);   // rear aperture sight between its two ears
    for (const sd of [-1, 1]) { P(bx(0.005, 0.032, 0.03), PARK, sd * 0.021, 0.086, 0.078); P(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 8), PARK, sd * 0.031, 0.07, 0.078, 0, Math.PI / 2); }
    P(new THREE.TorusGeometry(0.0078, 0.003, 5, 12), PARK, 0, SIGHT_Y, 0.078);
    P(zc(0.0105, 0.24), PARK, 0, 0.03, -0.585); P(zc(0.0118, 0.2), PARK, 0, 0.005, -0.6);   // barrel, gas cylinder, front sight blade between its wings
    P(bx(0.03, 0.046, 0.03), PARK, 0, 0.03, -0.668); P(bx(0.014, 0.02, 0.03), PARK, 0, -0.018, -0.63);
    P(bx(0.0034, 0.024, 0.012), PARK, 0, SIGHT_Y - 0.012, -0.668);
    for (const sd of [-1, 1]) P(bx(0.003, 0.028, 0.014), PARK, sd * 0.0125, SIGHT_Y - 0.014, -0.668, 0, -sd * 0.3);
  });
  m.castShadow = false; return m;
}
const gunKick = { z: 0, rot: 0 }; let gun = null, flash = null, flashLight = null, rifleProp = null, mflash = null, mflashT = 0, mfireT = 1;
function buildGuns() {
  gun = garand(); gun.receiveShadow = false; gun.scale.setScalar(0.9); gun.visible = false; gun.frustumCulled = false; camera.add(gun);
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
  const sm = shotMul(); game.clip--; game.shots++; game.cool = perk('trigger') ? 0.256 : 0.32; game.aimT = 0; updateAmmo(); sfx.shot();
  const p = player, spread = (lerp(0.03, 0.0012, game.ads) + (Math.hypot(p.vx, p.vz) > 1 ? 0.02 : 0)) * aimMul() * sm, yaw = p.yaw + (Math.random() - 0.5) * spread, pitch = p.pitch + p.recoil + (Math.random() - 0.5) * spread, cp = Math.cos(pitch);
  rO.set(p.x, p.y + p.eye, p.z); rD.set(-Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp); ray.set(rO, rD); ray.far = 400;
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

