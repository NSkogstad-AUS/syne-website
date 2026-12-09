/* Opening screen: a dark surface with the Syne arm as white particles. Scrolling (or pressing the button) dissolves
   the whole screen from the centre outward: the surface crumbles into grain, and the dust and arm particles in the
   path of the opening burst outward and fade, revealing the page. Shown on the Minimal design only. */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js';

const intro = document.querySelector('.syne-intro');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ARM = 38000, DUST = 12000, WHEEL_PER_OPEN = 1600;   // particle counts; wheel distance (px) to fully open
const BG = new THREE.Color('#0c0c0c');


/* All three layers share one notion of the opening: a circle around the screen centre, measured in
   aspect-corrected units (screen height = 1), whose radius uR grows from 0 past the corners as uOpen goes 0 to 1. */
const OPENING = `
  uniform float uR, uAspect;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec2 toScreen(vec2 ndc){ return ndc * .5 * vec2(uAspect, 1.); }   // NDC to aspect-corrected units, centre = 0
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float v = 0., a = .5; for(int i = 0; i < 4; i++){ v += a * vnoise(p); p = p * 2.03 + 17.1; a *= .5; } return v; }
  // when each spot of the screen dissolves: loosely centre-first, but broken up by large noise patches so it never reads as a circle
  float field(vec2 s){ return length(s) * .5 + fbm(s * 2.4 + 3.7) * .75; }
`;

function start(){
  history.scrollRestoration = 'manual'; scrollTo(0, 0);
  document.documentElement.classList.add('intro-active');
  let target = 0, shown = 0, done = false, uniforms = null, raf = 0, armPoints = null;
  const t0 = performance.now();

  // --- input: wheel / touch / keys drive progress; captured before the page's own smooth-scroll handler sees them
  const push = d => { if(!done) target = Math.min(1, Math.max(0, target + d)); kick(); };
  const swallow = e => { e.preventDefault(); e.stopPropagation(); };
  const onWheel = e => { swallow(e); push(e.deltaY * (e.deltaMode === 1 ? 16 : 1) / WHEEL_PER_OPEN); };
  let ty = null, tx = null;
  const onTouchStart = e => { ty = e.touches[0].clientY; tx = e.touches[0].clientX; };
  const onTouchMove = e => { swallow(e); const y = e.touches[0].clientY, x = e.touches[0].clientX;
    if(Math.abs(ty - y) > Math.abs(tx - x)) push((ty - y) / (innerHeight * .9)); ty = y; tx = x; };   // sideways swipes spin instead

  // drag to spin the arm; it carries on with momentum after release
  let spin = 0, spinVel = 0, dragX = null;
  intro.addEventListener('pointerdown', e => { if(e.target.closest('button')) return; dragX = e.clientX; spinVel = 0; intro.classList.add('is-dragging'); intro.setPointerCapture(e.pointerId); });
  intro.addEventListener('pointermove', e => { if(dragX === null) return; const v = (e.clientX - dragX) * .006; spin += v; spinVel = v; dragX = e.clientX; kick(); });
  const release = () => { dragX = null; intro.classList.remove('is-dragging'); };
  intro.addEventListener('pointerup', release); intro.addEventListener('pointercancel', release);
  const onKey = e => { if(['ArrowDown','PageDown',' ','Enter'].includes(e.key)){ swallow(e); push(.34); } };
  document.addEventListener('wheel', onWheel, {capture:true, passive:false});
  document.addEventListener('touchstart', onTouchStart, {capture:true, passive:true});
  document.addEventListener('touchmove', onTouchMove, {capture:true, passive:false});
  document.addEventListener('keydown', onKey, {capture:true});
  intro.querySelector('.syne-intro-open').addEventListener('click', () => { target = 1; kick(); });

  let renderer = null;
  function finish(){
    done = true;
    document.removeEventListener('wheel', onWheel, {capture:true});
    document.removeEventListener('touchstart', onTouchStart, {capture:true});
    document.removeEventListener('touchmove', onTouchMove, {capture:true});
    document.removeEventListener('keydown', onKey, {capture:true});
    document.documentElement.classList.remove('intro-active');
    intro.remove(); renderer?.dispose();
    document.querySelector('#main')?.focus({preventScroll:true});
  }

  // --- renderer: a flat 2D scene (surface + dust) drawn first, then the 3D arm on top
  try{ renderer = new THREE.WebGLRenderer({antialias:false, alpha:true, premultipliedAlpha:false}); }catch{ renderer = null; }   // no WebGL: CSS fade fallback
  let flat, flatCam, scene, camera;
  if(renderer){
    renderer.autoClear = false; renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(1);   // perf: 1x is visually near-identical for grain and particles, 4x fewer pixels on retina
    intro.querySelector('.syne-intro-stage').appendChild(renderer.domElement);
    intro.classList.add('has-gl');
    flat = new THREE.Scene(); flatCam = new THREE.Camera();
    scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
    camera.position.set(0, .15, 7.4); camera.lookAt(0, 0, 0);
    uniforms = {uTime:{value:0}, uR:{value:0}, uAspect:{value:1}, uPx:{value:renderer.getPixelRatio()}, uAppear:{value:0}};

    // the dark surface: opaque outside the opening, crumbling into grain at its edge
    flat.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms:{...uniforms, uBg:{value:BG}}, transparent:true, depthTest:false, depthWrite:false,
      vertexShader:`varying vec2 vNdc; void main(){ vNdc = position.xy; gl_Position = vec4(position.xy, 0., 1.); }`,
      fragmentShader:OPENING + `
        uniform vec3 uBg; uniform float uPx; varying vec2 vNdc;
        void main(){
          if(uR <= 0.){ gl_FragColor = vec4(uBg, 1.); return; }        // perf: nothing to dissolve yet
          float f = field(toScreen(vNdc));
          float grain = hash(floor(gl_FragCoord.xy / (2. * uPx)));       // 2px cells crumble away one by one at the edge
          float a = step(uR, f + grain * .09);
          gl_FragColor = vec4(uBg, a);
        }`
    })));

    // dust over the whole surface: faint at rest, flares and bursts outward as the opening reaches it
    const dpos = new Float32Array(DUST * 3), dseed = new Float32Array(DUST * 2);
    for(let i = 0; i < DUST; i++){ dpos[i*3] = Math.random()*2 - 1; dpos[i*3+1] = Math.random()*2 - 1; dseed[i*2] = Math.random(); dseed[i*2+1] = Math.random(); }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3)); dg.setAttribute('seed', new THREE.BufferAttribute(dseed, 2));
    flat.add(new THREE.Points(dg, new THREE.ShaderMaterial({
      uniforms, transparent:true, depthTest:false, depthWrite:false, blending:THREE.AdditiveBlending,
      vertexShader:OPENING + `
        uniform float uPx, uTime; attribute vec2 seed; varying float vA;
        void main(){
          vec2 s = toScreen(position.xy); float f = uR > 0. ? field(s) : 9.;   // perf: skip noise until opening
          float t = clamp((uR - f) / (.22 + seed.x * .2), 0., 1.);
          vec2 out2 = normalize(s + 1e-4) * t * (.25 + seed.y * .6);
          vec2 ndc = position.xy + out2 / (.5 * vec2(uAspect, 1.));
          ndc += .002 * vec2(sin(uTime * .7 + seed.x * 50.), cos(uTime * .6 + seed.y * 50.));
          gl_Position = vec4(ndc, 0., 1.);
          gl_PointSize = uPx * (1. + seed.y * 1.4);
          vA = (.05 + seed.x * .07 + sin(t * 3.1416) * .32) * (1. - t);
        }`,
      fragmentShader:`varying float vA; void main(){ if(length(gl_PointCoord - .5) > .5) discard; gl_FragColor = vec4(1., 1., 1., vA); }`
    })));

    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = uniforms.uAspect.value = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
    addEventListener('resize', resize); resize();
    new GLTFLoader().loadAsync('/assets/syne-arm-crimson.glb').then(g => { if(!done) buildArm(g.scene); }).catch(err => console.warn('Intro model failed to load', err));
    intro.classList.add('is-ready');
  }

  function buildArm(model){
    model.updateMatrixWorld(true);
    let mesh = null; model.traverse(o => { if(o.isMesh && !mesh) mesh = o; });
    if(!mesh) return;
    const geo = mesh.geometry.clone(); geo.applyMatrix4(mesh.matrixWorld);   // world-space copy: real proportions for sampling
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();
    const box = new THREE.Box3().setFromBufferAttribute(geo.attributes.position);
    const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    const scale = 2.3 / Math.max(size.x, size.y, size.z);
    const pos = new Float32Array(ARM * 3), seed = new Float32Array(ARM * 4), p = new THREE.Vector3();
    for(let i = 0; i < ARM; i++){
      sampler.sample(p); p.sub(c).multiplyScalar(scale);
      const fuzz = Math.random() < .82 ? .018 : .16 * Math.random();   // most on the surface, some drifting off: grainy halo
      pos[i*3] = p.x + (Math.random() - .5) * fuzz; pos[i*3+1] = p.y + (Math.random() - .5) * fuzz; pos[i*3+2] = p.z + (Math.random() - .5) * fuzz;
      seed[i*4] = Math.random(); seed[i*4+1] = Math.random(); seed[i*4+2] = Math.random(); seed[i*4+3] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
    armPoints = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms, transparent:true, depthWrite:false,   // normal blending: additive here cut holes in the canvas alpha, showing the page through
      vertexShader:OPENING + `
        uniform float uTime, uPx, uAppear; attribute vec4 seed; varying float vA;
        void main(){
          vec3 p = position + .006 * vec3(sin(uTime*1.3 + seed.x*40.), cos(uTime*1.1 + seed.y*40.), sin(uTime*.9 + seed.z*40.));
          vec4 c0 = projectionMatrix * modelViewMatrix * vec4(p, 1.);
          float f = uR > 0. ? field(toScreen(c0.xy / c0.w)) : 9.;   // perf: skip noise until opening
          // leaves a little ahead of the opening, so it scatters over the dark surface rather than the page
          float t = smoothstep(0., 1., clamp((uR - f + .12 * min(uR * 8., 1.)) / (.26 + seed.w * .2), 0., 1.));   // head start only once opening
          vec3 dir = normalize(vec3(p.xy + (seed.xy - .5) * .6, seed.z - .5));
          p += dir * t * (1.8 + seed.y * 2.6);
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uPx * 1.05 * (.55 + seed.z * .9) * (7.4 / -mv.z);
          vA = uAppear * (1. - t) * (.45 + seed.w * .55);
        }`,
      fragmentShader:`varying float vA; void main(){ float d = length(gl_PointCoord - .5); if(d > .5) discard; gl_FragColor = vec4(1., 1., 1., vA * smoothstep(.5, .2, d)); }`
    }));
    armPoints.rotation.set(.08, -.55, 0);
    scene.add(armPoints);
    kick();
  }

  // --- loop
  function kick(){ if(!raf && !done) raf = requestAnimationFrame(loop); }
  let frame = 0;
  function loop(now){
    raf = 0;
    // perf: half rate only when nothing moves; the arm turns continuously unless reduced motion is on
    const idle = reduce && target === shown && shown === 0 && dragX === null && Math.abs(spinVel) < 1e-4;
    if(idle && (frame++ & 1)){ raf = requestAnimationFrame(loop); return; }
    shown += (target - shown) * (reduce ? 1 : .06);
    if(Math.abs(target - shown) < .0005) shown = target;
    intro.style.setProperty('--open', shown.toFixed(4));
    intro.style.pointerEvents = shown > .6 ? 'none' : '';   // page underneath is clickable while the tail of the opening plays
    if(renderer){
      const s = (now - t0) / 1000, a = uniforms.uAspect.value;
      uniforms.uTime.value = reduce ? 0 : s;
      uniforms.uR.value = shown * (.25 * Math.hypot(a, 1) + .9);   // field max = corner distance x .5 + noise .75; past it at shown = 1
      if(armPoints){ uniforms.uAppear.value = Math.min(1, uniforms.uAppear.value + .02); if(dragX === null){ spin += spinVel; spinVel *= .95; } armPoints.rotation.y = -.55 + spin + (reduce ? 0 : s * .35); }   // continuous turn, ~18 s per revolution
      renderer.clear(); renderer.render(flat, flatCam); renderer.render(scene, camera);
    }
    if(shown >= .985){ finish(); return; }
    raf = requestAnimationFrame(loop);   // keeps idling (shimmer) until opened
  }
  kick();
}

// run last: start() uses the shader chunk defined above
if(intro && document.body.dataset.design !== 'minimal') intro.remove();
else if(intro) start();
