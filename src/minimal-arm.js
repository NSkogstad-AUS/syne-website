/* Spinning 3D Syne robot arm in the centre of the Minimal hero ring */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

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
  // centre and normalise size
  const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  model.position.sub(c);
  const pivot = new THREE.Group(); pivot.add(model);
  const s = 2 / Math.max(size.x, size.y, size.z); pivot.scale.setScalar(s);
  scene.add(pivot);
  const r = Math.sqrt(size.x*size.x + size.z*size.z) * s / 2, h = size.y * s / 2;
  const fit = Math.max(r, h) * 1.08;
  camera.position.set(0, fit * .35, fit / Math.tan(THREE.MathUtils.degToRad(14)));
  camera.lookAt(0, 0, 0);

  function resize(){ const w = host.clientWidth, hgt = host.clientHeight; if(!w || !hgt) return; renderer.setSize(w, hgt, false); camera.aspect = w / hgt; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();

  let visible = true, last = performance.now(), angle = -0.6;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if(visible) loop(); }).observe(host);
  function loop(now = performance.now()){
    if(!host.isConnected){ renderer.dispose(); return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if(!reduce.matches) angle += dt * .45;           // one turn every ~14s
    pivot.rotation.y = angle;
    renderer.render(scene, camera);
    host.classList.add('is-loaded');
    if(visible && !reduce.matches) requestAnimationFrame(loop);
  }
  loop();
}

function scan(){ document.querySelectorAll('.minimal-arm:not([data-ready])').forEach(h => mount(h).catch(err => { console.warn('Arm model failed to load', err); h.remove(); })); }
new MutationObserver(scan).observe(document.querySelector('main') || document.body, {childList:true, subtree:true});
scan();
