console.log("its working")
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'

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
camera.rotation.x = 0.1
camera.rotation.order = 'YXZ';

const roomWidth = 10;
const roomDepth = 10;
const roomHeight = 10;


const floorGeometry = new THREE.PlaneGeometry(roomWidth, roomDepth); 
const florMaterial = new THREE.MeshStandardMaterial({color:0x555555, side: THREE.DoubleSide, roughness: 0.85, metalness: 0.1, envMapIntensity: 0.4})
const floor = new THREE.Mesh(floorGeometry, florMaterial);
floor.rotation.x = -Math.PI/2;
scene.add(floor);

const roofGeometry = new THREE.PlaneGeometry(roomWidth, roomDepth); 
const roofMaterial = new THREE.MeshStandardMaterial({color:0xfffffff, side: THREE.DoubleSide, roughness: 0.85, metalness: 0.1, envMapIntensity: 0.4})
const roof = new THREE.Mesh(roofGeometry, roofMaterial);
roof.rotation.x = -Math.PI/2;
roof.position.y = roomHeight
scene.add(roof);

const near = 5;
const far = 8;
const fog = new THREE.Fog(0x000000, near, far);
scene.fog = fog;

function createWall(width, height, x, y, z, rotationY=0, wallColor=0x999999) {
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
const ambient = new THREE.AmbientLight(0xffffff, 0.05);
scene.add(ambient);

RectAreaLightUniformsLib.init();
const light = new THREE.RectAreaLight(0xe6fff0, 80, 0.15, 2);
light.position.set(1,4,1)
light.rotation.x = -Math.PI/2
scene.add(light);

const doorHeight = 2;
const doorWidth = 1;
const doorGeometry = new THREE.PlaneGeometry(doorWidth, doorHeight);
const doorMaterial = new THREE.MeshStandardMaterial({color:0xff0000, side:THREE.DoubleSide, roughness:0.85, metalness:0.1, envMapIntensity:0.4});
const door = new THREE.Mesh(doorGeometry, doorMaterial);
door.rotation.y = Math.PI/2
door.position.set(-roomWidth/2+0.1,1,1)
scene.add(door)

const knobGeometry = new THREE.SphereGeometry(0.06,16,16);
const knobMaterial = new THREE.MeshStandardMaterial({color:0xc9a227, metalness:0.45})
const knob = new THREE.Mesh(knobGeometry, knobMaterial);
knob.position.set(doorWidth/2-0.15, 1-doorHeight/2-0.1, 0.6/2);
door.add(knob);

const switchGeometry = new THREE.BoxGeometry(1,1,1.5);
const switchMaterial = new THREE.MeshStandardMaterial({color:0xffffff});
const Killswitch = new THREE.Mesh(switchGeometry, switchMaterial);
Killswitch.position.set(0,2,roomDepth/2-0.1)
scene.add(Killswitch);

const labelCanvas = document.createElement('canvas');
labelCanvas.width = 512;
labelCanvas.height = 256;
const ctx = labelCanvas.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.fillRect(0,0, labelCanvas.width, labelCanvas.height);
ctx.font = 'bold 64px sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillStyle = ('#000000');
ctx.fillText("Kill Switch", labelCanvas.width/2,labelCanvas.height/2);

const labelTexture = new THREE.CanvasTexture(labelCanvas);
labelTexture.colorSpace = THREE.SRGBColorSpace;
const labelGeometry = new THREE.PlaneGeometry(0.9, 0.45);
const labelMaterial = new THREE.MeshStandardMaterial({map:labelTexture});
const label = new THREE.Mesh(labelGeometry, labelMaterial);
label.position.set(0,0,-(0.75 + 0.01));
label.rotation.y = Math.PI;
Killswitch.add(label)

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