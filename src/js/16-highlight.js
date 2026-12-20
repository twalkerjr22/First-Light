// ---------- the thing you are looking at is outlined ----------
// Whatever the prompt offers to use gets a warm outline, so it is clear what the button will act on. A usable says what to outline with `hl`:
// a box { c: [x, y, z], s: [w, h, d], ry } in the world, or in the space of a moving part { obj } (a door leaf, a lid). It may be a function.
// The outline is drawn with the stencil: the box is marked where it can be seen, then a slightly larger box is painted only outside that mark.
const HL = { a: null, b: null, base: new THREE.Matrix4(), loc: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), k: 0 };
function hlBuild() {
  const g = new THREE.BoxGeometry(1, 1, 1), K = THREE.KeepStencilOp;
  HL.a = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, fog: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: K, stencilZFail: K, stencilZPass: THREE.ReplaceStencilOp }));
  HL.b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffe3a3, depthWrite: false, transparent: true, opacity: 0, fog: false, toneMapped: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: K, stencilZFail: K, stencilZPass: K }));
  for (const m of [HL.a, HL.b]) { m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; m.castShadow = m.receiveShadow = false; scene.add(m); } HL.a.renderOrder = 9990; HL.b.renderOrder = 9991;
}
function hlTick() {
  if (!HL.a) hlBuild(); const now = performance.now(), gap = (now - (HL.t || 0)) / 1000, dt = gap > 0.25 ? 1 : gap; HL.t = now;   // after a long gap (the game was paused) it simply is where it should be
  let h = mode === 'play' && focus ? focus.hl : null; if (typeof h === 'function') h = h();
  HL.k = clamp(HL.k + (h ? dt : -dt) * 7, 0, 1); if (h) HL.last = h; else h = HL.k > 0 ? HL.last : null;   // it fades in and out rather than snapping
  if (!h) { HL.a.visible = HL.b.visible = false; return; }
  if (h.obj) { h.obj.updateWorldMatrix(true, false); HL.base.copy(h.obj.matrixWorld); } else HL.base.identity();
  const t = 0.036, put2 = (m, grow) => { HL.loc.compose(HL.v.set(h.c[0], h.c[1], h.c[2]), HL.q.setFromAxisAngle(HL.up, h.ry || 0), HL.s.set(h.s[0] + grow, h.s[1] + grow, h.s[2] + grow)); m.matrix.multiplyMatrices(HL.base, HL.loc); m.matrixWorld.copy(m.matrix); m.visible = true; };
  put2(HL.a, 0.03); put2(HL.b, 0.03 + 2 * t); HL.b.material.opacity = 0.92 * smooth(0, 1, HL.k);
}
