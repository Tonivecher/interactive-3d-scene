import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

const stage = document.querySelector('main');
const viewport = document.getElementById('viewport');
const pause = document.getElementById('pause');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches;
let angle = 0;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x122d47);
scene.fog = new THREE.FogExp2(0x224357, 0.028);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(6.7, 4.8, 8.2);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.13;
viewport.append(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.8, 0);
controls.enableDamping = true;
controls.minDistance = 5;
controls.maxDistance = 22;
controls.maxPolarAngle = Math.PI * 0.485;
controls.update();
controls.saveState();

const light = new THREE.DirectionalLight(0xffcb86, 2.7);
light.position.set(-5, 6, 4);
scene.add(light, new THREE.HemisphereLight(0x8db6ed, 0x60513e, 1.75));
const object = new THREE.Group();
scene.add(object);
const materials = {
  orange: new THREE.MeshStandardMaterial({ color: 0xc13e23, metalness: 0.42, roughness: 0.36 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x253241, metalness: 0.64, roughness: 0.32 }),
  glass: new THREE.MeshStandardMaterial({ color: 0xf6d187, emissive: 0xf39846, emissiveIntensity: 1.4, roughness: 0.28 }),
};
function add(parent, shape, material, x, y, z) {
  const mesh = new THREE.Mesh(shape, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
add(object, new THREE.CylinderGeometry(0.94, 1.16, 0.38, 48), materials.orange, 0, 0.34, 0);
add(object, new THREE.CylinderGeometry(0.91, 0.93, 0.12, 48), materials.steel, 0, 0.57, 0);
add(object, new THREE.CylinderGeometry(0.36, 0.54, 1.63, 24), materials.orange, 0, 1.42, 0);
add(object, new THREE.CylinderGeometry(0.43, 0.38, 0.41, 32), materials.glass, 0, 2.4, 0);
add(object, new THREE.CylinderGeometry(0.13, 0.57, 0.28, 32), materials.steel, 0, 2.74, 0);
add(object, new THREE.CylinderGeometry(0.04, 0.04, 0.45, 16), materials.steel, 0, 3.04, 0);
for (let i = 0; i < 8; i++) {
  const t = i * Math.PI / 4;
  add(object, new THREE.CylinderGeometry(0.026, 0.026, 0.45, 12), materials.steel, 0.42 * Math.cos(t), 2.42, 0.42 * Math.sin(t));
}
for (const y of [0.83, 1.28, 1.73, 2.08]) {
  const ring = add(object, new THREE.TorusGeometry(0.55 - (y - 0.6) * 0.105, 0.028, 10, 48), materials.steel, 0, y, 0);
  ring.rotation.x = Math.PI / 2;
}

const waterMaterial = new THREE.MeshStandardMaterial({ color: 0x23505b, roughness: 0.39, metalness: 0.17 });
const waterGeometry = new THREE.PlaneGeometry(66, 66, 80, 80);
const water = add(scene, waterGeometry, waterMaterial, 0, 0, 0);
water.rotation.x = -Math.PI / 2;
const points = waterGeometry.attributes.position;
for (let i = 0; i < points.count; i++) {
  const x = points.getX(i);
  const y = points.getY(i);
  points.setZ(i, 0.065 * Math.sin(2.6 * x + 1.8 * y) + 0.033 * Math.cos(5.2 * y - 0.55 * x));
}
waterGeometry.computeVertexNormals();

function sync() {
  pause.textContent = paused ? 'Resume' : 'Pause';
  pause.setAttribute('aria-pressed', String(paused));
}
pause.addEventListener('click', () => { paused = !paused; sync(); });
motion.addEventListener('change', event => { paused = event.matches; sync(); });
document.getElementById('reset').addEventListener('click', () => {
  controls.enableDamping = false;
  controls.update();
  controls.reset();
  controls.enableDamping = true;
});
sync();

function resize() {
  const { clientWidth: width, clientHeight: height } = viewport;
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
new ResizeObserver(resize).observe(viewport);
resize();
let lastTime = performance.now();
renderer.setAnimationLoop(time => {
  const dt = Math.min(0.05, Math.max(0, (time - lastTime) * 0.001));
  lastTime = time;
  if (!paused) angle += dt * 0.55;
  object.rotation.y = angle;
  object.position.y = Math.sin(angle * 2.5) * 0.09;
  object.rotation.z = Math.sin(angle * 1.83) * 0.055;
  controls.update();
  renderer.render(scene, camera);
  stage.dataset.sceneReady = '';
  stage.dataset.angle = angle.toFixed(5);
  stage.dataset.cameraX = camera.position.x.toFixed(4);
  stage.dataset.zoom = camera.position.distanceTo(controls.target).toFixed(4);
});
