// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: LOW, powerPreference: 'high-performance' });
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
// haze warms toward the sunrise and cools away from it
const v3 = c => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
THREE.ShaderChunk.fog_pars_vertex += '\n#ifdef USE_FOG\n varying vec3 vFogDir;\n#endif\n';
THREE.ShaderChunk.fog_vertex += '\n#ifdef USE_FOG\n vFogDir = mvPosition.xyz * mat3(viewMatrix);\n#endif\n';
THREE.ShaderChunk.fog_pars_fragment += '\n#ifdef USE_FOG\n varying vec3 vFogDir;\n#endif\n';
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  vec3 fd = normalize(vFogDir); float sunward = pow(max(dot(fd, vec3(${SUN.x.toFixed(4)},${SUN.y.toFixed(4)},${SUN.z.toFixed(4)})), 0.0), 5.0);
  vec3 fc = mix(fogColor, ${v3(FOG_SUN)}, sunward * 0.7);
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fc, fogFactor );
#endif`;

const sunLight = new THREE.DirectionalLight(0xffb27c, 7.5);
const SH_HALF = LOW ? 46 : 78, SH_MAP = LOW ? 2048 : 4096;
sunLight.castShadow = true; sunLight.shadow.mapSize.set(SH_MAP, SH_MAP);
Object.assign(sunLight.shadow.camera, { left: -SH_HALF, right: SH_HALF, top: SH_HALF, bottom: -SH_HALF, near: 1, far: 520 }); sunLight.shadow.camera.updateProjectionMatrix();
sunLight.shadow.bias = -0.00042; sunLight.shadow.normalBias = 0.07; sunLight.shadow.radius = 2.2;
scene.add(sunLight, sunLight.target);
if (SCULPT) scene.add(new THREE.HemisphereLight(0x9a9cc0, 0x6b6a44, 0.75));   // light bounced up off the ground into the undersides of the crowns
const shR = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), SUN).normalize(), shU = new THREE.Vector3().crossVectors(SUN, shR).normalize();
function followShadow(p) {   // the shadow box follows you in whole texels so shadows never crawl
  const tex = SH_HALF * 2 / SH_MAP, a = Math.round(p.dot(shR) / tex) * tex, b = Math.round(p.dot(shU) / tex) * tex, c = p.dot(SUN);
  sunLight.target.position.copy(shR).multiplyScalar(a).addScaledVector(shU, b).addScaledVector(SUN, c);
  sunLight.position.copy(sunLight.target.position).addScaledVector(SUN, 260); sunLight.target.updateMatrixWorld();
}
// the sun's disc and its glare
function glowTex(stops) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [o, col] of stops) r.addColorStop(o, col); g.fillStyle = r; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(255,250,235,1)'], [0.05, 'rgba(255,238,205,1)'], [0.09, 'rgba(255,200,140,.55)'], [0.3, 'rgba(255,160,110,.16)'], [1, 'rgba(255,140,100,0)']]), color: new THREE.Color(4.2, 3.3, 2.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
sunDisc.scale.setScalar(300); scene.add(sunDisc);

// ---------- post-processing ----------
let composer = null, grade = null;
if (!LOW) {
  const rt = new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt); composer.setPixelRatio(PR); composer.setSize(innerWidth, innerHeight);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.24, 0.8, 0.95));
  composer.addPass(new OutputPass());
  grade = new ShaderPass({   // a lens: vignette, a touch of grain, slightly lifted shadows
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 d = vUv - 0.5;
        c *= 1.0 - dot(d, d) * 0.55; c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
        c *= vec3(1.03, 1.02, 0.93); float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, ${SCULPT ? '1.12' : '1.0'}); c += (h(vUv * 1000.0 + uTime) - 0.5) * ${SCULPT ? '0.008' : '0.022'}; gl_FragColor = vec4(c, 1.0); }` });
  composer.addPass(grade);
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer?.setSize(innerWidth, innerHeight); });

