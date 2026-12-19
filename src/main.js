console.log("its working")
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer();
renderer.setSize( window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const geometry = new THREE.BoxGeometry(1,1,1);
const material = new THREE.MeshStandardMaterial({color:0x00ff00, emissive: 0x00ff00, emissiveIntensity: 1});
const cube = new THREE.Mesh(geometry,material);
cube.position.set(0,2,-4)
scene.add(cube);
camera.position.set(0, 1.6, 0);
camera.rotation.order = 'YXZ';

const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(0,1.6,4)
controls.enableZoom = false;
controls.enablePan = false;
controls.enableDamping = true;
controls.rotateSpeed = -0.5

const roomWidth = 10;
const roomDepth = 10;
const roomHeight = 10;


const floorGeometry = new THREE.PlaneGeometry(roomWidth, roomDepth); 
const florMaterial = new THREE.MeshStandardMaterial({color:0xffffff, side: THREE.DoubleSide, roughness: 0.85, metalness: 0.1, envMapIntensity: 0.4})
const floor = new THREE.Mesh(floorGeometry, florMaterial);
floor.rotation.x = -Math.PI/2;
scene.add(floor);

function createWall(width, height, x, y, z, rotationY=0, wallColor=0xffffff) {
  const wallGeometry = new THREE.PlaneGeometry(width, height);
  const wallMaterial = new THREE.MeshStandardMaterial({color:wallColor, side:THREE.DoubleSide, roughness:0.85, metalness:0.1, envMapIntensity:0.4});
  const wall = new THREE.Mesh(wallGeometry, wallMaterial);
  wall.rotation.y = rotationY
  wall.position.set(x,y,z)
  scene.add(wall)
}

const sensitivity = 0.003;
const maxPitch = 1.5;
let isDragging = false;

renderer.domElement.style.touchAction = 'none';

renderer.domElement.addEventListener('pointerdown', (e) => {
  isDragging = true;
  renderer.domElement.setPointerCapture(e.pointerId);
});

renderer.domElement.addEventListener('pointerup', (e) => {
  isDragging = false;
  renderer.domElement.releasePointerCapture(e.pointerId);
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  camera.rotation.y += e.movementX * sensitivity;
  camera.rotation.x += e.movementY * sensitivity;
  camera.rotation.x = Math.max(-maxPitch, Math.min(maxPitch, camera.rotation.x));
});

createWall(roomWidth, roomHeight, 0, roomHeight/2,-roomDepth/2)
createWall(roomWidth, roomHeight, 0, roomHeight/2, roomDepth/2)
createWall(roomDepth, roomHeight, roomWidth/2, roomHeight/2, 0, -Math.PI/2)
createWall(roomDepth, roomHeight, -roomWidth/2, roomHeight/2, 0, -Math.PI/2)

scene.add(new THREE.AxesHelper(1))
const ambient = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambient);

let pulseCenter = 1
let pulseSwing = 1
let pulseSpeed = 1000
function animate( time ) {
  cube.rotation.x = time / 2000;
  cube.rotation.y = time / 1000;
  const pulse = pulseCenter + pulseSwing * Math.sin(time /pulseSpeed)
  material.emissiveIntensity = 0.2 + pulse *1.8
  renderer.render(scene,camera);
}
renderer.setAnimationLoop(animate);