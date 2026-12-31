// First Light: the small things. Noise made by the graphics chip, and everything that floats, falls, glows or drifts. Each speck works out for itself where it is from its own number and the clock, so nothing here costs the processor anything.
import * as THREE from 'three';

// ---------- noise ----------
// Made as it is drawn, never from a picture, so it never repeats. n3: smooth noise in space. nd: smooth noise on the ground and how steep it is there. fd: a grain finer than the picture can show is left out, so nothing shimmers far away.
export const NOISE = `
 float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
 float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
 vec3 nd(vec2 p){ vec2 i=floor(p), f=p-i, u=f*f*(3.-2.*f), d=6.*f*(1.-f); float a=h21(i), b=h21(i+vec2(1.,0.)), c=h21(i+vec2(0.,1.)), e=h21(i+1.), k=a-b-c+e; return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y, d*(vec2(b-a,c-a)+k*u.yx)); }
 float n3(vec3 p){ vec3 i=floor(p), f=p-i; f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1.,0.,0.)),f.x),mix(h31(i+vec3(0.,1.,0.)),h31(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h31(i+vec3(0.,0.,1.)),h31(i+vec3(1.,0.,1.)),f.x),mix(h31(i+vec3(0.,1.,1.)),h31(i+1.),f.x),f.y),f.z); }
 float fd(float w){ return 1.-smoothstep(.30,.95,w); }
 vec3 grassTone(vec2 w){ float a=nd(w*.085+3.1).x*.62+nd(mat2(.8,.6,-.6,.8)*w*.31).x*.38, b=nd(mat2(.6,.8,-.8,.6)*w*1.15+9.).x; return mix(vec3(.80,.95,.92),vec3(1.20,1.07,.84),smoothstep(.26,.74,a))*(.90+.20*b); }`;

// The ground: dry and damp patches, clods and pebbles in the dirt, drier and greener places in the grass, moss in the woods. c: its colour, gN: its slope. kd: how much of it is dirt, wd: how much of it is forest floor
export const GROUNDNOISE = `{ float px=max(length(dFdx(w)),length(dFdy(w))); vec3 a=nd(w*.23+5.), b=nd(mat2(.8,.6,-.6,.8)*w*1.05), m=nd(mat2(.6,.8,-.8,.6)*w*4.1), e=nd(w*14.); float fm=fd(px*4.1), fe=fd(px*14.), gr=(1.-kd)*(1.-wd);
  vec3 dirt=mix(vec3(.80,.76,.76),vec3(1.14,1.09,1.03),smoothstep(.22,.78,a.x*.6+b.x*.4))*(1.+(m.x-.5)*.30*fm+(e.x-.5)*.30*fe);
  vec3 floorT=mix(vec3(.86,.84,.80),vec3(1.12,1.04,.94),b.x)*(1.+(m.x-.5)*.34*fm+(e.x-.5)*.26*fe); float moss=smoothstep(.56,.72,a.x*.55+b.x*.30+m.x*.15*fm);
  c*=mix(mix(grassTone(w)*(1.+(m.x-.5)*.20*fm+(e.x-.5)*.26*fe),floorT,wd),dirt,kd); c=mix(c,vec3(.085,.125,.028)*(.7+.6*m.x),moss*wd*(1.-kd)*.62);
  vec2 g=b.yz*mat2(.8,.6,-.6,.8)*.028+m.yz*.085*fm+e.yz*.10*fe;
  { vec2 q=w*6.3, i=floor(q), f=q-i-.5; float r=h21(i+7.), z=.10+.20*h21(i+31.); f-=(vec2(h21(i+3.),h21(i+19.))-.5)*.36; float l=length(f*vec2(1.,1.35)), st=step(.80,r)*smoothstep(z,z-.09,l)*fd(px*6.3)*max(kd,wd*.5); c=mix(c,c*mix(vec3(.72,.70,.72),vec3(1.55,1.48,1.42),h21(i+41.))+.012,st*.85); { float l2=length((f+uL.xz*.055)*vec2(1.,1.35)); c*=1.-.42*step(.80,r)*smoothstep(z,z-.09,l2)*(1.-smoothstep(z,z-.09,l))*fd(px*6.3)*max(kd,wd*.5); } g+=-f/max(z,.05)*st*.62; }
  gN.xy+=vec2(-g.x,g.y)*mix(.55,1.,max(kd,wd)); }`;

// Boards, block, tar paper, canvas: patches where the sun has bleached them, the streaks that rain leaves down a wall, and a fine grain
export const WALLNOISE = `{ float px=max(length(dFdx(vW)),length(dFdy(vW))); float a=n3(vW*vec3(.42,.70,.42)+3.), b=n3(vW*vec3(3.1,.38,3.1)+11.), g=n3(vW*vec3(16.,13.,16.)); diffuseColor.rgb*=mix(vec3(.88,.90,.93),vec3(1.10,1.08,1.02),smoothstep(.2,.8,a))*(1.+(b-.5)*.24*fd(px*3.1)+(g-.5)*.17*fd(px*16.)); }`;

// ---------- particles ----------
const HEAD = 'uniform float uT,uH,uK; uniform vec3 uE,uL,uSunK,uAmb;', DIM = m => { m.fog = false; return m; };
const points = (n, attr, u, vs, fs, o = {}) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); for (const k in attr) g.setAttribute(k, attr[k]);
  const m = DIM(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: u, vertexShader: HEAD + vs, fragmentShader: HEAD + fs })), p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = o.order ?? 5; return p; };
const PUFF = `varying vec4 vB; varying vec2 vQ; void main(){ vec2 p=gl_PointCoord-.5; float r=length(p)*2.; if(r>1.) discard; float n=nd(p*4.2+vQ).x*.6+nd(p*9.+vQ*1.7).x*.4; float a=smoothstep(1.,.25,r+(n-.5)*.85); gl_FragColor=vec4(vB.rgb*(.86+.30*n-.22*p.y),vB.a*a); }`;

export function makeFX(o) {   // o: scene, U, T, LOW, eye uniforms, the shape of the land in GLSL, chimneys, lamps
  const { scene, U, LOW } = o, R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(9091), uE = { value: new THREE.Vector3() }, uH = { value: 600 }, all = {};
  const base = () => ({ uT: U.uT, uL: U.uL, uSunK: U.uSunK, uAmb: U.uAmb, uE, uH, uK: { value: 0 } }), seeds = (n, k = 4) => { const a = new Float32Array(n * k); for (let i = 0; i < a.length; i++) a[i] = R(); return new THREE.BufferAttribute(a, k); }, add = (k, p) => { all[k] = p; scene.add(p); return p; };

  // specks in the air: dust, pollen and a few seeds on their down. They catch the light when you look toward the sun
  add('motes', points(LOW ? 260 : 620, { aS: seeds(LOW ? 260 : 620) }, base(), `attribute vec4 aS; varying float vA; ${o.WIND}
   void main(){ vec3 B=vec3(17.,6.,17.); vec3 p=aS.xyz*B; float big=step(.93,aS.w); p+=vec3(uT*(.16+.22*aS.w),sin(uT*(.35+aS.x*.4)+aS.z*40.)*.35-uT*.02,uT*.05)+.30*vec3(sin(uT*.7*aS.y+aS.x*30.),0.,cos(uT*.6*aS.x+aS.y*30.)); vec3 c=vec3(uE.x,uE.y+1.2,uE.z); p=mod(p-c+B*.5,B)-B*.5; float ed=min(min(1.-abs(p.x)/8.5,1.-abs(p.z)/8.5),1.-abs(p.y)/3.); p+=c; vec4 q=viewMatrix*vec4(p,1.); float d=-q.z; vec3 v=normalize(p-uE); float f=pow(max(dot(v,uL),0.),6.);
    float s=mix(.007+.010*fract(aS.w*7.),.024,big); float px=uH*s/max(d,.2); vA=(.10+.13*big+1.15*f)*smoothstep(0.,.25,ed)*smoothstep(.5,1.4,d)*min(px,1.5)*uK; gl_PointSize=max(px*2.2,2.2); gl_Position=projectionMatrix*q; if(vA<.004) gl_Position=vec4(2.,2.,2.,1.); }`,
    'varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(1.,.90,.66)*uSunK*vA*smoothstep(1.,.15,r),1.); }', { add: 1 }));

  // leaves coming down in the woods and at their edge, turning as they fall, more of them when the wind gets up
  { const n = LOW ? 100 : 220, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = seeds(n); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a.array, 4)); g.instanceCount = n;
    const m = DIM(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...base(), fogColor: { value: scene.fog.color } }, vertexShader: `${HEAD} attribute vec4 aS; varying vec2 vU; varying vec3 vC; ${o.ROAD} ${o.WIND}
     void main(){ vec3 B=vec3(34.,13.,34.); float ph=aS.w*6.283; vec3 p=aS.xyz*B+vec3(uT*.55+sin(uT*.9+ph)*.8,-uT*(.55+.35*aS.w)+sin(uT*1.8+ph)*.10,uT*.16+cos(uT*.8+ph*2.)*.7); vec3 c=vec3(uE.x,uE.y+4.6,uE.z); p=mod(p-c+B*.5,B)-B*.5+c; float w=smoothstep(-13.,-3.,woodD(p.xz))*step(aS.w,.35+.65*gust(p.xz)); float ed=1.-smoothstep(13.,17.,max(abs(p.x-c.x),abs(p.z-c.z)));
      float t=uT*(1.6+1.6*aS.x)+ph, r=sin(t)*1.1+aS.z*6.; vec3 X=normalize(vec3(cos(r),sin(t*.9)*.55,sin(r))), Z=normalize(vec3(-sin(r)*.5,cos(t*.7),cos(r)*.6)), Y=normalize(Z-X*dot(X,Z)), N=cross(X,Y); float s=(.075+.060*aS.y)*w*ed; vec3 P=p+(X*position.x*.72+Y*position.y)*s; vU=position.xy*2.; float l=abs(dot(N,uL)); vec3 al=mix(mix(vec3(.30,.36,.05),vec3(.55,.36,.05),smoothstep(.2,.7,aS.x)),vec3(.40,.15,.04),step(.82,aS.x)); vC=al*(uAmb*.45+uSunK*(.25+.95*l)); gl_Position=s<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(P,1.); }`,
      fragmentShader: 'varying vec2 vU; varying vec3 vC; void main(){ float w=(1.-vU.y*vU.y)*(.62+.25*vU.y)+.02; if(abs(vU.x)>w) discard; gl_FragColor=vec4(vC*(.80+.35*smoothstep(.0,.5,abs(vU.x))),1.); }' })), p = new THREE.Mesh(g, m); p.frustumCulled = false; add('leaves', p); }

  // the last fireflies of the year, low over the grass once the sun is gone. Each has its own slow blink, and draws a little upward hook while it is lit
  add('flies', points(LOW ? 150 : 280, { aS: seeds(LOW ? 150 : 280) }, { ...base(), tM: { value: o.mask } }, `attribute vec4 aS; varying float vA; uniform sampler2D tM; ${o.ROAD} ${o.LAND}
   void main(){ float W=56.; vec2 w=aS.xy*W; w=w+floor((uE.xz-w)/W+.5)*W; float P=3.4+3.*aS.w, t=uT/P+aS.z, f=fract(t), id=floor(t); w+=2.2*vec2(sin(id*2.4+aS.x*50.),cos(id*1.9+aS.y*50.))+vec2(cos(aS.z*40.),sin(aS.z*40.))*f*1.6; float on=smoothstep(0.,.04,f)*smoothstep(.30,.14,f); vec2 uv=(w-vec2(${o.X0}.,${o.Z0}.))/${o.GW}.; uv.y=1.-uv.y; float gr=1.-smoothstep(.25,.55,texture2D(tM,clamp(uv,0.,1.)).r); float u=f/.30; if(abs(uv.x-.5)>.5||abs(uv.y-.5)>.5) gr=1.; vec3 p=vec3(w.x,land(w)+.45+1.5*aS.w*aS.w+(u*u*.55-u*.18),w.y); vec4 q=viewMatrix*vec4(p,1.); float d=-q.z; vA=on*gr*uK*smoothstep(28.,20.,distance(p.xz,uE.xz)); gl_PointSize=clamp(uH*.17/max(d,.4),5.,60.); gl_Position=vA<.01?vec4(2.,2.,2.,1.):projectionMatrix*q; }`,
    'varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(.80,1.,.24)*vA*(smoothstep(.22,.06,r)*2.4+pow(max(0.,1.-r),2.6)*.42),1.); }', { add: 1, order: 6 }));

  // moths round the lamps over the doors
  { const L = o.lamps, k = 4, n = L * k, a = seeds(n), b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = (i / k) | 0;
    add('moths', points(n, { aS: a, aL: new THREE.BufferAttribute(b, 1) }, { ...base(), uLp: U.uLp }, `attribute vec4 aS; attribute float aL; uniform vec4 uLp[${L}]; varying float vA; void main(){ vec4 l=uLp[int(aL+.5)]; float t=uT*(2.2+2.4*aS.x)+aS.y*40.; vec3 p=l.xyz+vec3(sin(t)*(.22+.35*aS.z),-.10+sin(t*1.7+aS.w*9.)*.20+.06*sin(t*7.),cos(t*.83+aS.z*7.)*(.22+.35*aS.w)); vec4 q=viewMatrix*vec4(p,1.); float d=-q.z; vA=l.w>1.5?uK*(.45+.55*abs(sin(uT*21.+aS.x*30.)))*smoothstep(26.,14.,d):0.; gl_PointSize=max(uH*.030/max(d,.4),1.6); gl_Position=vA<.02?vec4(2.,2.,2.,1.):projectionMatrix*q; }`,
      'varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(1.,.80,.52)*vA*smoothstep(1.,.4,r)*.9,1.); }', { add: 1, order: 6 })); }

  // smoke from the cook stoves of the mess halls, leaning with the wind
  { const C = o.chimneys, k = LOW ? 22 : 34, n = C.length * k, a = seeds(n), b = new Float32Array(n * 3); for (let i = 0; i < n; i++) { b.set(C[(i / k) | 0], i * 3); a.array[i * 4] = (i % k) / k + R() * .02; }
    add('stoves', points(n, { aS: a, aP: new THREE.BufferAttribute(b, 3) }, base(), `attribute vec4 aS; attribute vec3 aP; varying vec4 vB; varying vec2 vQ; ${o.WIND} void main(){ float t=fract(uT/9.5+aS.x), g=gust(aP.xz); vec3 p=aP+vec3((.35+.9*g)*t*t*6.5+t*.5,5.4*t-1.9*t*t,.9*t*t)+(aS.yzw-.5)*vec3(1.2,.5,1.2)*t; vec4 q=viewMatrix*vec4(p,1.); float d=-q.z, s=.30+2.5*t; vec3 c=vec3(.62,.62,.64)*(uAmb*.42+uSunK*.52); vB=vec4(c,.52*smoothstep(0.,.05,t)*pow(1.-t,1.5)*uK*smoothstep(190.,120.,d)); vQ=aS.yz*50.+t*1.4; gl_PointSize=min(uH*s*2./max(d,1.),420.); gl_Position=projectionMatrix*q; }`,
      NOISE + PUFF)); }

  // dust off a boot on the dirt road. The only ones the game itself sets going: it writes down where and when, the rest is theirs
  { const K = 3, N = LOW ? 40 : 72, n = N * K, a = seeds(n), b = new THREE.BufferAttribute(new Float32Array(n * 4).fill(-99), 4); b.setUsage(THREE.DynamicDrawUsage); let at = 0;
    const p = add('steps', points(n, { aS: a, aB: b }, base(), `attribute vec4 aS, aB; varying vec4 vB; varying vec2 vQ; void main(){ float A=uT-aB.w, t=A/(.75+.55*aS.x); vec3 p=aB.xyz+vec3((aS.x-.5)*.55,.03+.20*aS.y,(aS.z-.5)*.55)*sqrt(max(t,0.))+vec3(.12*t,0.,.03*t); vec4 q=viewMatrix*vec4(p,1.); float d=-q.z, s=.05+.20*sqrt(max(t,0.)); vB=vec4(vec3(.60,.36,.21)*(uAmb*.42+uSunK*.60),.30*smoothstep(0.,.08,t)*pow(max(0.,1.-t),1.6)*smoothstep(.35,.9,d)); vQ=aS.zw*50.; gl_PointSize=min(uH*s*2./max(d,.3),300.); gl_Position=(t<0.||t>1.)?vec4(2.,2.,2.,1.):projectionMatrix*q; }`, NOISE + PUFF)); p.material.uniforms.uK.value = 1;
    all.kick = (x, y, z) => { for (let i = 0; i < K; i++) b.setXYZW(at * K + i, x, y, z, U.uT.value); b.addUpdateRange(at * K * 4, K * 4); b.needsUpdate = true; at = (at + 1) % N; }; }

  const on = (k, v) => { all[k].material.uniforms.uK.value = v; all[k].visible = v > .003; };
  all.step = (eye, L, h, H) => { uE.value.copy(eye); uH.value = H; const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, eve = h > 12 || h < 3;
    on('motes', L.sv * sm(.5, 6, L.el)); on('flies', eve ? sm(1, -5, L.el) * (h > 12 ? 1 : .4) : 0); on('moths', L.lamp); on('stoves', sm(4.2, 5.2, h) * (1 - sm(19.5, 21, h))); };
  return all;
}
