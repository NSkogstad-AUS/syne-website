/* Spinning 3D Syne robot arm in the centre of the Minimal hero ring */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let state = null, modelPromise = null;

function loadModel(){
  if(!modelPromise) modelPromise = new GLTFLoader().loadAsync('/assets/syne-arm.glb').then(g => g.scene);
  return modelPromise;
}

async function mount(host){
  if(host.dataset.ready) return; host.dataset.ready = '1';
  const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .9;
  const key = new THREE.DirectionalLight(0xffffff, 1.8); key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, .8); rim.position.set(4, 2, -3); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 100);

  const src = await loadModel();
  const model = src.clone(true);
  model.traverse(o => { if(o.isMesh && o.material){ o.material.roughness = Math.max(o.material.roughness ?? 1, .45); o.material.metalness = Math.min(o.material.metalness ?? 0, .25); }});
  // centre on the arm's own base axis (not its bounding box) so it spins in place instead of orbiting
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const base = new THREE.Vector3(), v = new THREE.Vector3(); let n = 0;
  model.traverse(o => { if(!o.isMesh) return; const p = o.geometry.attributes.position;
    for(let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if(v.y < box.min.y + size.y * .08){ base.x += v.x; base.z += v.z; n++; } } });
  const off = n ? Math.hypot(base.x / n - c.x, base.z / n - c.z) : 0;
  if(n){ c.x = base.x / n; c.z = base.z / n; }
  model.position.sub(c);
  // white outline: inverted hull pushed out along smoothed normals, constant width in view space
  const outlineMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: {width: {value: .022}},
    vertexShader: 'uniform float width; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); mv.xyz += normalize(normalMatrix * normal) * width; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }' });
  const hulls = [];
  model.traverse(o => { if(o.isMesh) hulls.push(o); });
  hulls.forEach(o => { const p = o.geometry.attributes.position, pos = new Float32Array(p.count * 3);   // GLB positions are interleaved: copy to a plain buffer for mergeVertices
    for(let i = 0; i < p.count; i++) pos.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if(o.geometry.index) g.setIndex(o.geometry.index.clone());
    const sg = mergeVertices(g); sg.computeVertexNormals(); const hull = new THREE.Mesh(sg, outlineMat); hull.renderOrder = -1; o.add(hull); });   // hull drawn first without depth: only the silhouette shows
  const pivot = new THREE.Group(); pivot.add(model);
  const s = 2 / Math.max(size.x, size.y, size.z); pivot.scale.setScalar(s);
  scene.add(pivot);
  // soft contact shadow under the base; it sits on the spin axis so it stays put while the arm turns
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d');
  const gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false}));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -size.y * s / 2 - .005; shadow.scale.setScalar(size.y * s * .6); scene.add(shadow);
  const r = (Math.sqrt(size.x*size.x + size.z*size.z) / 2 + off) * s, h = size.y * s / 2;
  const fit = Math.max(r, h) * 1.08;
  camera.position.set(0, fit * .35, fit / Math.tan(THREE.MathUtils.degToRad(14)));
  camera.lookAt(0, 0, 0);

  function resize(){ const w = host.clientWidth, hgt = host.clientHeight; if(!w || !hgt) return; renderer.setSize(w, hgt, false); camera.aspect = w / hgt; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();

  let visible = true, last = performance.now(), angle = -0.6, raf = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if(visible){ last = performance.now(); loop(); } }).observe(host);
  function loop(now = performance.now()){
    cancelAnimationFrame(raf);                       // never run two loops at once (that caused doubled/jittery frames)
    if(!host.isConnected){ renderer.dispose(); return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if(!reduce.matches) angle += dt * .45;           // one turn every ~14s
    pivot.rotation.y = angle;
    renderer.render(scene, camera);
    host.classList.add('is-loaded');
    if(visible && !reduce.matches) raf = requestAnimationFrame(loop);
  }
  loop();
}

function scan(){ document.querySelectorAll('.minimal-arm:not([data-ready])').forEach(h => mount(h).catch(err => { console.warn('Arm model failed to load', err); h.remove(); })); }
new MutationObserver(scan).observe(document.querySelector('main') || document.body, {childList:true, subtree:true});
scan();
