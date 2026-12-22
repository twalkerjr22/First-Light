// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: LOW, stencil: true, powerPreference: 'high-performance' });   // the stencil is for the outline round whatever you are about to use
const PR = Math.min(devicePixelRatio || 1, LOW ? 1.3 : 2);
renderer.setPixelRatio(PR); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = SCULPT ? 0.8 : 0.7;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 1400); camera.rotation.order = 'YXZ'; scene.add(camera);

// the sun sits in the glow of the photographed dawn sky, a little above the ridge line
const SUN_AZ = 0.785, SUN_EL = THREE.MathUtils.degToRad(13);
const SUN = new THREE.Vector3(Math.cos(SUN_AZ) * Math.cos(SUN_EL), Math.sin(SUN_EL), Math.sin(SUN_AZ) * Math.cos(SUN_EL)).normalize();
const FOG = new THREE.Color(0x8d8599), FOG_SUN = new THREE.Color(0xe7b08e);
scene.fog = new THREE.FogExp2(FOG, 0.0054);
const v3 = c => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
// haze takes the colour of the light toward the sun (or moon) and cools away from it; it reads the light itself, so it follows the day
THREE.ShaderChunk.fog_pars_vertex += '\n#ifdef USE_FOG\n varying float vFogH;\n#endif\n';
THREE.ShaderChunk.fog_pars_fragment += '\n#ifdef USE_FOG\n varying float vFogH;\n#endif\n';
THREE.ShaderChunk.fog_vertex += '\n#ifdef USE_FOG\n vFogH = cameraPosition.y + dot(vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), mvPosition.xyz);   /* height above the ground of the camp */\n#endif\n';
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  /* one rule of haze for everything, so nothing nearer is ever paler than what stands behind it. Two parts: the day's own haze, which gathers within the camp's length and then levels off,
     and the air itself, which goes on thickening with distance at every hour, so the woods and each range behind them step back in layers. Mist lies low: far off, the foot of a wood is paler than its tops. */
  float mist = 1.0 + 0.34 * (1.0 - smoothstep(3.0, 44.0, vFogH)) * smoothstep(50.0, 240.0, vFogDepth);
  float fx = (fogDensity * 80.0 * (1.0 - exp(-vFogDepth / 80.0)) + 0.0014 * vFogDepth) * mist;
  float fogFactor = 1.0 - exp( - fx * fx );
  vec3 fc = fogColor;
  #if ( defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG ) ) && NUM_DIR_LIGHTS > 0
    float sunward = pow(max(dot(normalize(-vViewPosition), directionalLights[0].direction), 0.0), 5.0);
    vec3 sc = directionalLights[0].color; float sm = max(max(sc.r, sc.g), max(sc.b, 0.0001)); sc /= sm;
    fc = mix(fc, mix(sc, vec3(dot(sc, vec3(0.3, 0.6, 0.1))), 0.2) * (0.3 + 0.55 * clamp(sm / 4.0, 0.0, 1.0)) + fogColor * 0.25, sunward * 0.7);
  #endif
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fc, fogFactor );
#endif`;

const sunLight = new THREE.DirectionalLight(0xffb27c, 7.5);
const SH_HALF = LOW ? 46 : 78, SH_MAP = LOW ? 2048 : 4096;
sunLight.castShadow = true; sunLight.shadow.mapSize.set(SH_MAP, SH_MAP);
Object.assign(sunLight.shadow.camera, { left: -SH_HALF, right: SH_HALF, top: SH_HALF, bottom: -SH_HALF, near: 1, far: 520 }); sunLight.shadow.camera.updateProjectionMatrix();
sunLight.shadow.bias = -0.00042; sunLight.shadow.normalBias = 0.07; sunLight.shadow.radius = 2.2;
scene.add(sunLight, sunLight.target);
const shR = new THREE.Vector3(), shU = new THREE.Vector3(), shUp = new THREE.Vector3(0, 1, 0);
const shL = new THREE.Vector3(), shPrev = new THREE.Vector3(); let shSet = false;
function followShadow(p, L0) {   // the shadow box follows you in whole texels of the light's own view, so shadows do not crawl as you move
  // The sun moves all day, and a shadow redrawn from a new angle every frame shimmers along every thin edge (fence rails most of all). So the angle the shadows are
  // drawn from is held: while you stand still it moves on only once the sun has gone 1.7 degrees, and while you walk, in steps of a quarter of a degree.
  const walking = shPrev.distanceToSquared(p) > 2.5e-5; shPrev.copy(p); const dt0 = shSet ? shL.dot(L0) : -1; if (dt0 < 0.99956 || (walking && dt0 < 0.999992)) { shL.copy(L0); shSet = true; } const L = shL;
  shR.crossVectors(shUp, L).normalize(); shU.crossVectors(L, shR).normalize();
  const tex = SH_HALF * 2 / SH_MAP, a = Math.round(p.dot(shR) / tex) * tex, b = Math.round(p.dot(shU) / tex) * tex, c = p.dot(L);
  sunLight.target.position.copy(shR).multiplyScalar(a).addScaledVector(shU, b).addScaledVector(L, c);
  sunLight.position.copy(sunLight.target.position).addScaledVector(L, 260); sunLight.target.updateMatrixWorld();
}
// the sun's disc and its glare
function glowTex(stops) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [o, col] of stops) r.addColorStop(o, col); g.fillStyle = r; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(255,250,235,1)'], [0.05, 'rgba(255,238,205,1)'], [0.09, 'rgba(255,200,140,.55)'], [0.3, 'rgba(255,160,110,.16)'], [1, 'rgba(255,140,100,0)']]), color: new THREE.Color(4.2, 3.3, 2.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
sunDisc.scale.setScalar(300); scene.add(sunDisc);

// ---------- post-processing ----------
let composer = null, grade = null;
if (!LOW) {
  const rt = new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true });
  composer = new EffectComposer(renderer, rt); composer.setPixelRatio(PR); composer.setSize(innerWidth, innerHeight);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.24, 0.8, 0.95));
  composer.addPass(new OutputPass());
  grade = new ShaderPass({   // a lens: vignette, a touch of grain, slightly lifted shadows
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uPaint: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uPaint; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 d = vUv - 0.5;
        c *= 1.0 - dot(d, d) * 0.55; c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
        c *= vec3(1.03, 1.02, 0.93); float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, ${SCULPT ? '1.12' : '1.0'});
        if (uPaint > 0.0) {   // a trial of a quieter, painted light (the look test's Light button): the greens and blues are drawn toward one family, olive and khaki, cool in the shade and cream in the light; what is warm (wood, earth, skin) keeps its colour, what is plainly red is the one accent; nothing goes black
          float warm = (c.r - c.g) / max(c.r, 0.05), keep = smoothstep(0.08, 0.26, warm), red = smoothstep(0.42, 0.7, (c.r - max(c.g, c.b)) / max(c.r, 0.05));
          vec3 ramp = mix(mix(vec3(0.52, 0.57, 0.70), vec3(0.66, 0.66, 0.46), smoothstep(0.06, 0.34, l)), vec3(1.0, 0.95, 0.82), smoothstep(0.42, 0.92, l));
          vec3 p = ramp * (l / max(dot(ramp, vec3(0.3, 0.59, 0.11)), 0.001)), q = mix(c, p, 0.66 * (1.0 - keep));
          q += (1.0 - q) * 0.11 * (1.0 - smoothstep(0.0, 0.4, l)) * vec3(0.62, 0.7, 0.92); q = mix(q, mix(vec3(l), c, 1.22), red);
          c = mix(c, q, uPaint); } c += (h(vUv * 1000.0 + uTime) - 0.5) * ${SCULPT ? '0.008' : '0.022'}; gl_FragColor = vec4(c, 1.0); }` });
  composer.addPass(grade);
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer?.setSize(innerWidth, innerHeight); });

