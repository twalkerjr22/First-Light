// ---------- the sky and the light of the day ----------
// The sun rises in the south-east, crosses high in the south and sets in the west; the moon takes over at night. Everything that depends on it
// (the light and its colour, the shadows, the haze, the sky itself) is read from the clock each frame. Nothing here is rebuilt or re-rendered:
// it is a handful of numbers and colours moved a little, so it costs a phone nothing.
// Reveille is the photographed dawn the camp was first lit by, held exactly as it was; the painted sky fades in over it as the sun climbs.
const SKY = { t: -1, night: 0, sunK: 1, keys: [], lamp: null, lamps: [], glow: null, cur: null }, LIGHT = SUN.clone();   // LIGHT: the way to whatever is lighting the world now, sun or moon
{ const K = (t, sun, sunI, hSky, hGnd, hI, fog, fogD, env, dome, zen, hor, glow, glowK, cLit, cSh, stars, exp, moon) => SKY.keys.push({ t, sunI, hI, fogD, env, dome, glowK, stars, exp, moon,
    sun: new THREE.Color(sun), hSky: new THREE.Color(hSky), hGnd: new THREE.Color(hGnd), fog: new THREE.Color(fog), zen: new THREE.Color(zen), hor: new THREE.Color(hor), glow: new THREE.Color(glow), cLit: new THREE.Color(cLit), cSh: new THREE.Color(cSh) });
  //  time  sun       power  sky light  ground     power  haze      thick   env   dome  zenith    horizon   glow      power lit cloud shaded    stars exposure moon
  K(0,    0x8ea6ff, 0,    0x4a5c96, 0x232a3c, 0.85, 0x1e2640, 0.0042, 0.3,  1, 0x0b1230, 0x2a3566, 0x6f86c8, 0.3,  0x43507c, 0x171d34, 1,    0.58, 1);   // night
  K(235,  0x8ea6ff, 0,    0x4a5c96, 0x232a3c, 0.85, 0x1e2640, 0.0042, 0.3,  1, 0x0b1230, 0x2a3566, 0x6f86c8, 0.3,  0x43507c, 0x171d34, 1,    0.58, 1);
  K(265,  0xff9a6a, 0,    0x45507e, 0x22242f, 0.52, 0x2a2c4a, 0.0048, 0.36, 1, 0x101530, 0x4a3c66, 0xd07a6a, 0.4,  0x5a4a78, 0x1a1d36, 0.8,  0.42, 0);   // the moon is gone, the east begins to grey
  K(300,  0xffa06c, 5.5,  0x6c6fa6, 0x3c3c40, 0.62, 0x5d5a80, 0.0052, 0.6,  1, 0x2a2f66, 0xb07a8e, 0xff9a6a, 0.8,  0xb88498, 0x34325a, 0.25, 0.7,  0);   // first light
  K(330,  0xffb27c, 7.5,  0x9a9cc0, 0x6b6a44, 0.75, 0x8d8599, 0.0054, 0.95, 0, 0x6a6aa8, 0xe9a58c, 0xffb27c, 1,    0xf0b9a8, 0x6a5a80, 0,    1,    0);   // reveille: the dawn as it has always been
  K(350,  0xffb27c, 7.5,  0x9a9cc0, 0x6b6a44, 0.75, 0x8d8599, 0.0054, 0.95, 0, 0x6a6aa8, 0xe9a58c, 0xffb27c, 1,    0xf0b9a8, 0x6a5a80, 0,    1,    0);
  K(420,  0xffd2a4, 7.0,  0xa8b4d8, 0x70704a, 0.8,  0xa9a4b6, 0.0046, 0.8,  1, 0x5a7cc0, 0xecc6aa, 0xffd9a8, 0.9,  0xfff0dc, 0x9aa0c0, 0,    1,    0);   // morning
  K(540,  0xfff0d8, 6.4,  0xb4c6ea, 0x77784e, 0.9,  0xb4c2d2, 0.0036, 0.55, 1, 0x3f78c8, 0xcfe0ee, 0xfff4d6, 0.7,  0xffffff, 0xa9b6cc, 0,    1,    0);
  K(750,  0xfff6e6, 6.2,  0xbcd0f0, 0x7c7c52, 0.95, 0xb9c9da, 0.0032, 0.45, 1, 0x2f6fc8, 0xc8dcee, 0xffffff, 0.6,  0xffffff, 0xa9b6cc, 0,    1,    0);   // noon
  K(1020, 0xffe6c0, 6.4,  0xb4c2e4, 0x78744c, 0.9,  0xbabec9, 0.0036, 0.55, 1, 0x3a70c0, 0xe4d4c0, 0xffe2b0, 0.8,  0xfff2de, 0xa0a4be, 0,    1,    0);   // late afternoon
  K(1125, 0xffa860, 7.2,  0xa69cc4, 0x6e6446, 0.8,  0xc69c8e, 0.0044, 0.8,  1, 0x4a5aa8, 0xffb07a, 0xff9850, 1.2,  0xffc08a, 0x6a5078, 0,    1,    0);   // the golden hour
  K(1185, 0xff7a48, 5.0,  0x8a7aa8, 0x58503c, 0.7,  0x9c728c, 0.0048, 0.7,  1, 0x353a80, 0xf2925a, 0xff7a3a, 1.0,  0xf4a070, 0x4a3c6a, 0.05, 0.95, 0);   // sunset
  K(1230, 0x8ea6ff, 0,    0x5a5a98, 0x2e2c38, 0.6,  0x4a4672, 0.005,  0.5,  1, 0x161c48, 0x6a4a80, 0xc06a70, 0.6,  0x6a5a90, 0x1e2040, 0.5,  0.6,  0.3);  // the blue hour
  K(1275, 0x8ea6ff, 0,    0x4a5c96, 0x232a3c, 0.85, 0x1e2640, 0.0042, 0.3,  1, 0x0b1230, 0x2a3566, 0x6f86c8, 0.3,  0x43507c, 0x171d34, 1,    0.58, 1);
  K(1440, 0x8ea6ff, 0,    0x4a5c96, 0x232a3c, 0.85, 0x1e2640, 0.0042, 0.3,  1, 0x0b1230, 0x2a3566, 0x6f86c8, 0.3,  0x43507c, 0x171d34, 1,    0.58, 1);
}
const hemiLight = new THREE.HemisphereLight(0x9a9cc0, 0x6b6a44, 0.75); scene.add(hemiLight);   // light from the sky above and bounced up off the ground
const MOON = new THREE.Vector3(Math.cos(-0.9) * Math.cos(0.66), Math.sin(0.66), Math.sin(-0.9) * Math.cos(0.66)).normalize(), MOON_COL = new THREE.Color(0x8ea6ff), EXPOSURE0 = renderer.toneMappingExposure;
const moonDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(255,255,255,1)'], [0.16, 'rgba(240,244,255,1)'], [0.2, 'rgba(200,214,255,.3)'], [0.6, 'rgba(160,180,255,.06)'], [1, 'rgba(160,180,255,0)']]), color: new THREE.Color(1.5, 1.6, 1.9), transparent: true, depthWrite: false, fog: false, opacity: 0 })); moonDisc.scale.setScalar(120); scene.add(moonDisc);
// the painted sky: a wash from horizon to zenith, the sun's glow, drifting clouds lit on their sunward side, stars after dark
function skyNoise() { const P = 256, c = document.createElement('canvas'); c.width = c.height = P; const g = c.getContext('2d'), im = g.createImageData(P, P); let sd = 12345; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const acc = new Float32Array(P * P); for (let o = 0, amp = 0.5; o < 5; o++, amp *= 0.5) { const n = 4 << o, G = new Float32Array(n * n); for (let i = 0; i < n * n; i++) G[i] = r(); for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const fx = x / P * n, fy = y / P * n, x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), a = G[(y0 % n) * n + x0 % n], b = G[(y0 % n) * n + (x0 + 1) % n], cc = G[((y0 + 1) % n) * n + x0 % n], d = G[((y0 + 1) % n) * n + (x0 + 1) % n]; acc[y * P + x] += (a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy) * amp; } }
  for (let i = 0; i < P * P; i++) { const v = clamp(acc[i] / 0.97, 0, 1) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t; }
const skyU = { uSun: { value: SUN.clone() }, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uGlowK: { value: 1 }, uLit: { value: new THREE.Color() }, uSh: { value: new THREE.Color() }, uStars: { value: 0 }, uOp: { value: 0 }, uTime: { value: 0 }, uNoise: { value: skyNoise() } };
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform vec3 uSun, uZen, uHor, uGlow, uLit, uSh; uniform float uGlowK, uStars, uOp, uTime; uniform sampler2D uNoise; varying vec3 vDir;
    float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    void main(){ vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0), s = max(dot(d, uSun), 0.0);
      vec3 c = mix(uHor, uZen, pow(h, 0.5));
      c += uGlow * uGlowK * (pow(s, 5.0) * 0.3 + pow(s, 48.0) * 0.5) * (0.35 + 0.65 * pow(1.0 - h, 2.0));   // the glow gathers low, round the sun
      vec2 uv = d.xz / (d.y + 0.22) * 0.16 + uTime * vec2(0.0022, 0.0009);
      float n = texture2D(uNoise, uv).r * 0.62 + texture2D(uNoise, uv * 2.6 + 0.37).r * 0.28 + texture2D(uNoise, uv * 6.3).r * 0.1;
      float cover = smoothstep(0.5, 0.6, n) * smoothstep(0.03, 0.2, d.y);   // clouds with a painted edge, thinning to nothing at the horizon
      vec2 toSun = normalize(uSun.xz + 1e-4) * 0.03; float n2 = texture2D(uNoise, uv - toSun).r * 0.62 + texture2D(uNoise, (uv - toSun) * 2.6 + 0.37).r * 0.28;
      vec3 cc = mix(uSh, uLit, clamp((n2 + 0.045 - n) * 9.0 + 0.55, 0.0, 1.0)); cc += uGlow * uGlowK * pow(s, 8.0) * 0.25;
      c = mix(c, cc, cover * 0.92);
      vec3 sp = d * 230.0; vec3 q = floor(sp); vec3 sf = fract(sp) - 0.5; float st = step(0.9972, hash(q)) * (0.45 + 0.55 * hash(q + 3.1)) * smoothstep(0.34, 0.05, length(sf)); c += vec3(0.85, 0.9, 1.0) * st * uStars * smoothstep(0.02, 0.25, d.y) * (1.0 - cover) * 2.8;
      gl_FragColor = vec4(c * 1.35, uOp);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
skyDome.renderOrder = -10; skyDome.frustumCulled = false; scene.add(skyDome);
// the one lamp near you that is lit after dark
SKY.lamp = new THREE.PointLight(0xffc48a, 0, 13, 1.5); scene.add(SKY.lamp);
SKY.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(255,244,214,1)'], [0.12, 'rgba(255,214,150,.7)'], [0.4, 'rgba(255,170,90,.14)'], [1, 'rgba(255,150,70,0)']]), color: new THREE.Color(2.2, 1.8, 1.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); SKY.glow.scale.setScalar(0.9); scene.add(SKY.glow);
const skyC = new THREE.Color(), skyL = (a, b, k) => a + (b - a) * k;
function skyTick(t, dt, cam) {
  const Ks = SKY.keys; let i = 1; while (i < Ks.length - 1 && t > Ks[i].t) i++; const a = Ks[i - 1], b = Ks[i], k = clamp((t - a.t) / (b.t - a.t), 0, 1);
  // where the sun is: up at 0430, high in the south just after noon, down a little before 2000
  const el = THREE.MathUtils.degToRad(-6 + 68 * Math.sin(Math.PI * (t - 240) / 980)), az = 0.785 + (t - 330) / 862 * 1.97, up = t > 240 && t < 1220;
  if (up) SUN.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize(); else SUN.set(Math.cos(az), -0.2, Math.sin(az)).normalize();
  const sunK = up ? clamp(el / 0.09, 0, 1) : 0, moon = skyL(a.moon, b.moon, k); SKY.sunK = sunK; SKY.night = clamp(1 - skyL(a.exp, b.exp, k), 0, 0.42) / 0.42;
  if (sunK > 0.001) { LIGHT.copy(SUN); if (LIGHT.y < 0.06) { LIGHT.y = 0.06; LIGHT.normalize(); } sunLight.color.lerpColors(a.sun, b.sun, k); sunLight.intensity = skyL(a.sunI, b.sunI, k) * sunK; }
  else { LIGHT.copy(MOON); sunLight.color.copy(MOON_COL); sunLight.intensity = 3.4 * moon; }
  hemiLight.color.lerpColors(a.hSky, b.hSky, k); hemiLight.groundColor.lerpColors(a.hGnd, b.hGnd, k); hemiLight.intensity = skyL(a.hI, b.hI, k);
  scene.fog.color.lerpColors(a.fog, b.fog, k); scene.fog.density = skyL(a.fogD, b.fogD, k); scene.environmentIntensity = skyL(a.env, b.env, k); renderer.toneMappingExposure = EXPOSURE0 * skyL(a.exp, b.exp, k);
  if (SKY.paint) { const K = SKY.paint * (1 - SKY.night); hemiLight.intensity *= 1 + 0.85 * K; hemiLight.groundColor.lerp(hemiLight.color, 0.45 * K); sunLight.intensity *= 1 - 0.2 * K; scene.environmentIntensity *= 1 + 0.25 * K; }   // the painted-light trial: more of the sky's own light in the shade, a little less sun, so shadow sides are a cooler colour and never dark
  skyU.uSun.value.copy(SUN); skyU.uZen.value.lerpColors(a.zen, b.zen, k); skyU.uHor.value.lerpColors(a.hor, b.hor, k); skyU.uGlow.value.lerpColors(a.glow, b.glow, k); skyU.uGlowK.value = skyL(a.glowK, b.glowK, k) * (0.3 + 0.7 * sunK);
  skyU.uLit.value.lerpColors(a.cLit, b.cLit, k); skyU.uSh.value.lerpColors(a.cSh, b.cSh, k); skyU.uStars.value = skyL(a.stars, b.stars, k); skyU.uOp.value = skyL(a.dome, b.dome, k); skyU.uTime.value += dt; skyDome.visible = skyU.uOp.value > 0.003; skyDome.position.copy(cam);
  sunDisc.position.copy(cam).addScaledVector(SUN, 1100); sunDisc.material.opacity = clamp((SUN.y + 0.03) / 0.06, 0, 1); sunDisc.scale.setScalar(skyL(300, 170, clamp(SUN.y / 0.6, 0, 1))); skyC.lerpColors(a.sun, b.sun, k); sunDisc.material.color.setRGB(2.2 + skyC.r * 2, 1.6 + skyC.g * 2, 1.0 + skyC.b * 2);
  moonDisc.position.copy(cam).addScaledVector(MOON, 1100); moonDisc.material.opacity = moon; moonDisc.visible = moon > 0.01;
  // after dark the lamp nearest you is lit, and its light slides to the next as you walk
  const L = SKY.lamp, on = SKY.night; let best = null, bd = 196; const indoors = on > 0.02 && floorAt(cam.x, cam.z) > 0.33;   /* a lamp out of doors (marked with a fourth number) is never the one that lights a room you are standing in */
  if (on > 0.02) for (const p of SKY.lamps) { if (p[3] && indoors) continue; const d = (p[0] - cam.x) ** 2 + (p[2] - cam.z) ** 2; if (d < bd) { bd = d; best = p; } }
  const c = SKY.cur; if (best && c && c !== best && !(c[3] && indoors)) { const dc = (c[0] - cam.x) ** 2 + (c[2] - cam.z) ** 2; if (dc < 196 && Math.sqrt(dc) < Math.sqrt(bd) + 1.5) { best = c; bd = dc; } }   // it stays with the lamp it has until another is plainly nearer, so it does not dither between two
  const hop = !!(best && c && best !== c && (best[3] || c[3]) && L.intensity > 0.3);   // to or from a lamp out of doors the light never slides across open ground: it dies down, moves, and comes up again
  if (best && !hop) { if (L.intensity < 0.05 || best[3] || (c && c[3])) L.position.set(best[0], best[1], best[2]); else L.position.lerp(skyV.set(best[0], best[1], best[2]), 1 - Math.exp(-dt * 6)); SKY.cur = best; }
  L.intensity = skyL(L.intensity, best && !hop ? on * 20 * clamp((14 - Math.sqrt(bd)) / 5, 0, 1) : 0, 1 - Math.exp(-dt * (hop ? 12 : 4))); SKY.glow.position.copy(L.position); SKY.glow.material.opacity = clamp(L.intensity / 8, 0, 1);
}
const skyV = new THREE.Vector3();
