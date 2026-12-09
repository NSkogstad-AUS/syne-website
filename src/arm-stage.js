/* Syne orbit: a pinned scroll scene. The arm turns to a new angle per chapter (drag to spin it yourself),
   a ring of text wraps around it in 3D, the shell turns to x-ray to show nerves, and the dark chapters carry DOM overlays. */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;


/* One keyframe per chapter (yaw 0 = gripper toward camera, ±π/2 side-on; kept front-facing): arm yaw / tilt / scale / x,y offset, ring opacity, heat map and x-ray amounts. */
const K = [
  {yaw: -.7,  tilt: 0,    s: 1,    x: 0,   y: 0,   ring: 0, heat: 0, xray: 0},    // 01 the work
  {yaw: .55,  tilt: .08,  s: 1,    x: 0,   y: 0,   ring: 0, heat: 1, xray: 0},    // 02 the hidden cost: heat map
  {yaw: -1.0, tilt: .14,  s: .86,  x: 0,   y: 0,   ring: .6, heat: 0, xray: 1},  // 03 a sense of self: text ring
  {yaw: .75,  tilt: -.04, s: 1.05, x: 0,   y: 0,   ring: 0, heat: 0, xray: 0},    // 04 predicts (dark)
  {yaw: 1.42, tilt: .04,  s: .9,    x: 0,   y: 0,   ring: 0, heat: 0, xray: 0},    // 05 paces (dark, side-on, load dial behind)
  {yaw: .62,  tilt: .05,  s: .82,  x: 0,   y: -.1, ring: 0, heat: 0, xray: 0},    // 06 operates longer
];
const RING_TEXT = 'SYNE  ·  POWER  ·  SPEED  ·  HEAT  ·  LOAD  ·  ';

async function ringTexture(){
  await document.fonts.load('400 150px Manrope').catch(() => {});
  const c = document.createElement('canvas'); c.width = 4096; c.height = 256;
  const g = c.getContext('2d'); g.font = '400 150px Manrope, Arial, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#1a1a1a';
  const chars = RING_TEXT.split(''), step = c.width / chars.length;
  chars.forEach((ch, i) => g.fillText(ch, (i + .5) * step, c.height / 2));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

async function mount(host){
  if(host.dataset.ready) return; host.dataset.ready = '1';
  const section = host.closest('.syne-orbit'), stage = section.querySelector('.syne-orbit-stage');
  const chapterEls = section.querySelectorAll('[data-ch]'), ticks = section.querySelectorAll('.so-ticks li');
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .85;
  const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.2); rim.position.set(4, 3, -4); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(24, 1, .1, 50);

  const [gltf, tex] = await Promise.all([new GLTFLoader().loadAsync('/assets/syne-arm-crimson.glb'), ringTexture()]);
  const model = gltf.scene, rig = new THREE.Group(), spin = new THREE.Group();
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model), c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), H = size.y;
  // pivot on the base (mean of the lowest vertices) so the arm spins in place rather than orbiting
  const base = new THREE.Vector3(), v = new THREE.Vector3(); let n = 0;
  model.traverse(o => { if(!o.isMesh) return; const pos = o.geometry.attributes.position;
    for(let k = 0; k < pos.count; k++){ v.fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld); if(v.y < box.min.y + size.y * .05){ base.add(v); n++; } } });
  if(n) base.divideScalar(n); else base.copy(c);
  model.position.set(-base.x, -c.y, -base.z);
  spin.add(model); rig.add(spin); scene.add(rig);

  // heat map: blends the arm's surface into a thermal palette (cool base, hot upper joints, drifting hot spots)
  const heat = {uHeat: {value: 0}, uXray: {value: 0}, uTime: {value: 0}, uMin: {value: box.min.clone()}, uSize: {value: size.clone()}};
  model.traverse(o => { if(!o.isMesh) return; o.material.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, heat);
    sh.vertexShader = 'varying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = `uniform float uHeat, uXray, uTime; uniform vec3 uMin, uSize; varying vec3 vObj;
      vec3 thermal(float t){ t = clamp(t, 0., 1.);
        vec3 c = mix(vec3(.05,.07,.35), vec3(.0,.55,.85), smoothstep(0., .25, t));
        c = mix(c, vec3(.2,.85,.35), smoothstep(.25, .45, t)); c = mix(c, vec3(1.,.85,.1), smoothstep(.45, .65, t));
        c = mix(c, vec3(1.,.3,.05), smoothstep(.65, .85, t)); return mix(c, vec3(1.,.95,.85), smoothstep(.9, 1., t)); }
      ` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 nq = (vObj - uMin) / uSize;
        float h = .1 + .85 * pow(nq.y, 1.3) + .16 * sin(nq.x * 9. + uTime) * sin(nq.z * 7. + nq.y * 11. - uTime * .7);
        vec3 heatCol = thermal(h);
        diffuseColor.rgb = mix(diffuseColor.rgb, heatCol * .55, uHeat);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += heatCol * uHeat * .55;')
      // x-ray: the shell turns to glass, edges stay bright (fresnel) so the outline still reads
      .replace('#include <opaque_fragment>', `float fr = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2);
        outgoingLight = mix(outgoingLight, vec3(.82, .86, .9), uXray * .6);
        diffuseColor.a = mix(diffuseColor.a, .05 + fr * .55, uXray);
        #include <opaque_fragment>`);
  }; o.material.needsUpdate = true; });
  const shell = []; model.traverse(o => { if(o.isMesh) shell.push(o.material); });

  // nerves: cluster the surface into centres (they sit on each segment's axis), join them into a tree, run tubes along it
  const pts = []; model.traverse(o => { if(!o.isMesh) return; const pa = o.geometry.attributes.position;
    for(let k = 0; k < pa.count; k += 9) pts.push(new THREE.Vector3().fromBufferAttribute(pa, k).applyMatrix4(o.matrix)); });
  const NC = 40, cen = Array.from({length: NC}, (_, k) => pts[Math.floor((k + .5) * pts.length / NC)].clone());
  for(let it = 0; it < 12; it++){   // k-means
    const sum = cen.map(() => new THREE.Vector3()), cnt = new Array(NC).fill(0);
    for(const q of pts){ let bi = 0, bd = Infinity; cen.forEach((cc, k) => { const d = cc.distanceToSquared(q); if(d < bd){ bd = d; bi = k; } }); sum[bi].add(q); cnt[bi]++; }
    cen.forEach((cc, k) => cnt[k] && cc.copy(sum[k].divideScalar(cnt[k])));
  }
  const inTree = [cen.reduce((m, cc, k) => cc.y < cen[m].y ? k : m, 0)], edges = [];   // Prim's MST from the lowest centre (the base)
  while(inTree.length < NC){ let best = null;
    for(const a of inTree) cen.forEach((cc, k) => { if(inTree.includes(k)) return; const d = cen[a].distanceTo(cc); if(!best || d < best[2]) best = [a, k, d]; });
    inTree.push(best[1]); edges.push(best); }
  const depth = {[inTree[0]]: 0}; edges.forEach(([a, b]) => depth[b] = depth[a] + 1);   // edges come out root-first
  const maxD = Math.max(...Object.values(depth));
  const nerveMat = new THREE.ShaderMaterial({transparent: true, depthWrite: false,
    uniforms: {uTime: heat.uTime, uOn: {value: 0}},
    vertexShader: 'attribute float aD; varying float vD; varying vec2 vUv; void main(){ vD = aD; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uTime, uOn; varying float vD; varying vec2 vUv;
      void main(){ float d = vD + vUv.x;   // distance from the base, in tree steps
        float pulse = smoothstep(.85, 1., fract(d * .5 - uTime * .45)), core = 1. - abs(vUv.y - .5) * 1.6;
        vec3 col = mix(vec3(.62, .05, .02), vec3(1., .3, .16), pulse);
        gl_FragColor = vec4(col, uOn * (.6 + .4 * pulse) * clamp(core * 1.4, 0., 1.)); }`});
  const glowMat = nerveMat.clone(); glowMat.uniforms = nerveMat.uniforms; glowMat.fragmentShader = nerveMat.fragmentShader.replace('uOn * (.6 + .4 * pulse)', 'uOn * (.06 + .22 * pulse)');
  const jit = (a, b, k) => new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(a.distanceTo(b) * k);
  const nerves = new THREE.Group(), tube = (a, b, r, d0, glow) => {
    const curve = new THREE.CubicBezierCurve3(a, a.clone().lerp(b, .33).add(jit(a, b, .3)), a.clone().lerp(b, .66).add(jit(a, b, .3)), b);
    const add = (rad, mat) => { const g = new THREE.TubeGeometry(curve, 28, rad, 5, false);
      g.setAttribute('aD', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(d0), 1)); nerves.add(new THREE.Mesh(g, mat)); };
    add(r, nerveMat); if(glow) add(r * 3.5, glowMat); };
  edges.forEach(([a, b]) => tube(cen[a], cen[b], H * .0032, depth[a], true));
  cen.forEach((cc, k) => {   // dendrites: fine curling branches out toward the shell
    for(let j = 0; j < 6; j++){ const q = pts[Math.floor(Math.random() * pts.length)]; if(q.distanceTo(cc) > H * .2) continue;
      const tip = cc.clone().lerp(q, .85); tube(cc, tip, H * .0013, depth[k], false);
      if(Math.random() < .5) tube(tip, tip.clone().add(jit(cc, q, .5)), H * .0008, depth[k] + .6, false); } });
  nerves.renderOrder = 2; nerves.visible = false; model.add(nerves);
  camera.position.set(0, 0, H * 4.4); camera.lookAt(0, 0, 0);

  // ring of text: an open cylinder, so the far side reads mirrored through the arm
  // two passes: the far half (inner faces) draws before the arm, the near half (outer faces) after it, so the arm sits inside the ring
  const ringGeo = new THREE.CylinderGeometry(H * .62, H * .62, H * .1, 160, 1, true);
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({map: tex, transparent: true, side: THREE.BackSide, depthWrite: false, opacity: 0}));
  const ringFront = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({map: tex, transparent: true, side: THREE.FrontSide, depthWrite: false, depthTest: false, opacity: 0}));
  ring.renderOrder = -1; ringFront.renderOrder = 5; ring.add(ringFront);
  ring.rotation.set(.18, 0, -.1); scene.add(ring);


  // drag to spin, with momentum
  let extra = 0, vel = 0, drag = null, visible = false, raf = 0, top = 0, span = 1, f = 0, shown = -1, last = performance.now();
  host.addEventListener('pointerdown', ev => { drag = {x: ev.clientX, t: performance.now()}; host.setPointerCapture(ev.pointerId); host.classList.add('is-drag'); kick(); });
  host.addEventListener('pointermove', ev => { if(!drag) return; const dx = ev.clientX - drag.x, now = performance.now();
    extra += dx * .008; vel = dx * .008 / Math.max(1, now - drag.t) * 16; drag = {x: ev.clientX, t: now}; kick(); });
  const end = () => { drag = null; host.classList.remove('is-drag'); kick(); };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);

  function layout(){ const r = section.getBoundingClientRect(); top = r.top + scrollY; span = Math.max(1, r.height - innerHeight);
    const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.zoom = Math.min(1, camera.aspect / .75); camera.updateProjectionMatrix(); kick(); }

  function frame(now){
    raf = 0; const dt = Math.min(50, now - last); last = now;
    const p = clamp((scrollY - top) / span), target = p * (K.length - 1);
    f += (target - f) * .16; if(Math.abs(target - f) < .0005) f = target;
    // hold on each chapter, move between them
    const i = Math.min(Math.floor(f), K.length - 2), u = smooth(clamp((f - i - .2) / .6)), a = K[i], b = K[i + 1];
    const ch = Math.round(f);
    if(ch !== shown){ shown = ch; chapterEls.forEach(el => el.classList.toggle('is-on', +el.dataset.ch === ch));
      ticks.forEach((t, k) => t.classList.toggle('is-on', k === ch)); stage.classList.toggle('is-dark', ch === 3 || ch === 4); }
    if(!drag){ extra += vel; vel *= .94; if(Math.abs(vel) < .0002) vel = 0; }
    spin.rotation.y = lerp(a.yaw, b.yaw, u) + extra;
    rig.rotation.x = lerp(a.tilt, b.tilt, u);
    rig.scale.setScalar(lerp(a.s, b.s, u));
    rig.position.set(lerp(a.x, b.x, u) * H, lerp(a.y, b.y, u) * H, 0);
    const rg = lerp(a.ring, b.ring, u); ring.material.opacity = ringFront.material.opacity = rg * .85; ring.visible = ring.material.opacity > .01;
    ring.rotation.y = -f * .9 - (reduce.matches ? 0 : now * .00035);   // the halo drifts on its own
    heat.uHeat.value = lerp(a.heat, b.heat, u);
    const xr = lerp(a.xray, b.xray, u); heat.uXray.value = xr; nerveMat.uniforms.uOn.value = xr; nerves.visible = xr > .01;
    shell.forEach(m => { m.transparent = xr > .01; m.depthWrite = xr < .5; }); heat.uTime.value = reduce.matches ? 0 : now * .0012;
    renderer.render(scene, camera);
    if(visible && (drag || vel || f !== target || ((xr > .01 || rg > .01) && !reduce.matches))) kick();   // only scroll/drag move the arm; nerve pulses run while the x-ray is up
  }
  function kick(){ if(visible && !raf) raf = requestAnimationFrame(frame); }

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(section);
  addEventListener('scroll', kick, {passive: true});
  addEventListener('resize', layout, {passive: true}); new ResizeObserver(layout).observe(host);
  layout();
}

function scan(){ document.querySelectorAll('.so-canvas:not([data-ready])').forEach(mount); }
new MutationObserver(scan).observe(document.querySelector('main') || document.body, {childList: true, subtree: true});
scan();
