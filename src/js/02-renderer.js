// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: LOW, stencil: true, powerPreference: 'high-performance' });   // the stencil is for the outline round whatever you are about to use
$('c').addEventListener('webglcontextrestored', () => { if (typeof SHED === 'number' && SHED) location.reload(); });   // the painted sheets cannot be sent again once their canvases are let go (see shedSheet)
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
  if (!FARSH.set || FARSH.dir.dot(L) < 0.99966) { FARSH.dir.copy(L); FARSH.set = true; FARSH.dirty = true; }   // the far shadows are redrawn when the sun has moved a degree and a half
}
// ---------- the speed test's switches ----------
// Troy, 23 Dec: "from a game like this I would expect it to run 60fps with no problem on a computer or phone". What slows a machine cannot be told from here, only on it.
// So the look test has a Speed button (lookSpeed) that turns one thing off at a time and counts the frames. These are its switches; in play they are all off.
const PACE = { ms: 0 };   // 0: as many pictures a second as the device will give; 33.3: no more than 30
const FRAME_MS = { game: 0, draw: 0 };   // time spent in the game's own work and in handing the picture to the graphics chip, added up for the look test's readout
const SPEEDOFF = { post: false, men: false, trees: false, small: false }; let RENDERS = 0;
// ---------- shadows far from you ----------
// Troy, 23 Dec: walking toward the pines their crowns "got darker around the leaves area" and lighter again as he walked away, and it "looks glitchy": "the shadows
// should be solid and not moving based on the player's position, it should just be based on the sun". The cause: the sun's shadows are drawn in a box that follows
// you (SH_HALF metres each way), sharp enough for a man's fingers, and beyond it there were none at all, so a tree gained its shade as the box reached it.
// Now there is a second, still picture of the shadows of everything that does not move (trees, buildings), seen from the sun and covering the whole map. It is
// redrawn only when the sun has moved a degree, so it costs nothing in an ordinary frame. Past the edge of the near box every lit surface reads its shade from this
// picture instead, and the two are blended across the last stretch of the box. So a tree is in shade or it is not by where the sun is, wherever you stand.
const FARSH = { size: LOW || PHONE ? 2048 : 4096,   /* a phone keeps the smaller picture, for memory, as it keeps the smaller sheets of paint (these are shadows 80 m off and further) */ half: 520, depth: 1500, on: { v: 0 }, mat: new THREE.Matrix4(), bias: new THREE.Vector2(), dir: new THREE.Vector3(), set: false, dirty: true, rt: null, cam: null, caster: null, marked: 0 };
FARSH.cam = new THREE.OrthographicCamera(-FARSH.half, FARSH.half, FARSH.half, -FARSH.half, 1, FARSH.depth); FARSH.cam.layers.set(2);
FARSH.caster = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });   // only how far each thing is from the sun is kept
{ const C = THREE.ShaderChunk, call = 'getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )';
  if (C.lights_fragment_begin.includes(call) && C.shadowmap_vertex.includes('vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;')) {
    C.lights_fragment_begin = C.lights_fragment_begin.replace(call, 'farShadowMix( ' + call + ', vDirectionalShadowCoord[ i ] )');
    C.shadowmap_pars_vertex += '\n#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\n uniform mat4 uFarMat; varying vec3 vFarCoord;\n#endif\n';
    C.shadowmap_vertex += '\n#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\n vFarCoord = ( uFarMat * ( worldPosition + vec4( shadowWorldNormal * 0.32, 0.0 ) ) ).xyz;\n#endif\n';
    C.shadowmap_pars_fragment += `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  uniform sampler2D uFarMap; uniform float uFarOn; uniform vec2 uFarBias; varying vec3 vFarCoord;
  float farShadowMix( float near, vec4 sc ) {
    if ( uFarOn < 0.5 ) return near;
    vec3 c = sc.xyz / sc.w; float w = c.z > 1.0 ? 1.0 : smoothstep( 0.38, 0.49, max( abs( c.x - 0.5 ), abs( c.y - 0.5 ) ) );   // 0 well inside the near box, 1 at its edge and beyond
    if ( w <= 0.0 || vFarCoord.x < 0.0 || vFarCoord.x > 1.0 || vFarCoord.y < 0.0 || vFarCoord.y > 1.0 || vFarCoord.z > 1.0 ) return near;
    float d = vFarCoord.z - uFarBias.x, t = uFarBias.y;
    float lit = 0.2 * ( step( d, texture2D( uFarMap, vFarCoord.xy ).r ) + step( d, texture2D( uFarMap, vFarCoord.xy + vec2( t, t * 0.4 ) ).r ) + step( d, texture2D( uFarMap, vFarCoord.xy + vec2( -t * 0.4, t ) ).r )
      + step( d, texture2D( uFarMap, vFarCoord.xy + vec2( -t, -t * 0.4 ) ).r ) + step( d, texture2D( uFarMap, vFarCoord.xy + vec2( t * 0.4, -t ) ).r ) );
    return mix( near, lit, w );
  }
#endif
`;
    for (const k of ['standard', 'physical', 'lambert', 'phong', 'toon']) Object.assign(THREE.ShaderLib[k].uniforms, { uFarMap: { value: null }, uFarMat: { value: new THREE.Matrix4() }, uFarOn: { value: 0 }, uFarBias: { value: new THREE.Vector2() } });
    // every material reads the same picture: its values are handed over as the material comes up to be drawn
    THREE.Material.prototype.onBeforeRender = function (r, sc) { const u = r.properties.get(this).uniforms; if (u && u.uFarOn) { u.uFarMap.value = FARSH.rt ? FARSH.rt.depthTexture : null; u.uFarMat.value = FARSH.mat; u.uFarBias.value = FARSH.bias; u.uFarOn.value = sc === scene && !SPEEDOFF.far ? FARSH.on.v : 0; } };
    FARSH.ok = true;
  } else console.warn('far shadows: the shadow code of this three.js is not the one expected; far shadows are off');
}
function farShadowMark() {   // everything that casts a shadow and stays where it is: buildings, fences, posts. The men, what they carry and the trees drawn near you are left out (the trees have their own still set, see the forest)
  const skip = new Set(men.map(m => m.o)); skip.add(camera); let n = 0;
  const walk = o => { if (skip.has(o) || o.userData.noFar) return; if (o.isMesh && o.castShadow && !o.isSkinnedMesh && o.visible) { o.layers.enable(2); n++; } for (const c of o.children) walk(c); };
  walk(scene); FARSH.marked = n;
}
function farShadowDraw() {   // called before a frame is drawn; does its work only when the sun has moved on
  if (!FARSH.ok || !FARSH.dirty || !shSet) return; FARSH.dirty = false;
  if (!FARSH.rt) { const S = FARSH.size, dt = new THREE.DepthTexture(S, S, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter; FARSH.rt = new THREE.WebGLRenderTarget(S, S, { depthTexture: dt, format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); }
  farShadowMark(); const cam = FARSH.cam, L = FARSH.dir; cam.position.set(0, 40, 0).addScaledVector(L, FARSH.depth * 0.5); cam.up.set(0, 1, 0); cam.lookAt(0, 40, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  FARSH.mat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse); FARSH.bias.set(0.4 / FARSH.depth, 0.9 / FARSH.size);
  const rt0 = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate, om = scene.overrideMaterial, bg = scene.background, on = FARSH.on.v;
  renderer.shadowMap.autoUpdate = false; scene.overrideMaterial = FARSH.caster; scene.background = null; FARSH.on.v = 0;
  renderer.setRenderTarget(FARSH.rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(rt0);
  renderer.shadowMap.autoUpdate = au; scene.overrideMaterial = om; scene.background = bg; FARSH.on.v = 1; FARSH.draws = (FARSH.draws || 0) + 1;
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
  // The film the painted style is shot on (after the street test Troy approved, 29 Dec): warm lights over clean blue shade, colours a little fuller than life, and each edge of paint drawn a touch crisper.
  // It takes the light as it was worked out and gives the finished colours, so it stands where three's own output pass did.
  composer.film = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uExp: { value: 1 }, uPx: { value: new THREE.Vector2(1 / (innerWidth * PR), 1 / (innerHeight * PR)) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uExp; uniform vec2 uPx; varying vec2 vUv;
      vec3 filmic(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      vec3 at(vec2 o){ return clamp(texture2D(tDiffuse, vUv + o).rgb, 0.0, 6.0); }
      void main(){ vec3 c = max(texture2D(tDiffuse, vUv).rgb, 0.0), s = min(c, 6.0), n = at(vec2(0.0, uPx.y)) + at(vec2(0.0, -uPx.y)) + at(vec2(uPx.x, 0.0)) + at(vec2(-uPx.x, 0.0)); c = max(vec3(0.0), s + (s - n * 0.25) * 0.22);
        c = filmic(c * uExp); float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, 1.16); c = mix(c * vec3(0.93, 0.98, 1.10), c * vec3(1.07, 1.01, 0.90), smoothstep(0.06, 0.60, l)); c = clamp(mix(c, c * c * (3.0 - 2.0 * c), 0.22), 0.0, 1.0);
        gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)), 1.0); }` });
  composer.addPass(composer.film);
  // Edges are smoothed a second time over the finished picture (Troy, 22 Dec, high quality on his phone: "a shimmer look especially edges... pixelated some especially at distance").
  // The first smoothing is done by the graphics chip as it draws, and not every phone does it for this kind of picture; this one is done by the game, so it is there on every device.
  // It only touches edges: the paint inside a surface stays as sharp as it was.
  composer.addPass(new SMAAPass(innerWidth * PR, innerHeight * PR));
  grade = new ShaderPass({   // a lens: vignette, a touch of grain, slightly lifted shadows
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 d = vUv - 0.5;
        c *= 1.0 - 0.34 * smoothstep(0.20, 0.95, dot(d, d) * 2.4);  c += (h(vUv * 1000.0 + uTime) - 0.5) * ${SCULPT ? '0.008' : '0.022'}; gl_FragColor = vec4(c, 1.0); }` });
  composer.addPass(grade);
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer?.setSize(innerWidth, innerHeight); composer?.film.uniforms.uPx.value.set(1 / (innerWidth * PR), 1 / (innerHeight * PR)); });

