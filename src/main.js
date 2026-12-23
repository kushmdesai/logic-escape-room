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
const roofMaterial = new THREE.MeshStandardMaterial({color:0xffffff, side: THREE.DoubleSide, roughness: 0.85, metalness: 0.1, envMapIntensity: 0.4})
const roof = new THREE.Mesh(roofGeometry, roofMaterial);
roof.rotation.x = -Math.PI/2;
roof.position.y = roomHeight
scene.add(roof);


function createWall(width, height, x, y, z, rotationY=0, wallColor=0x999999) {
  const wallGeometry = new THREE.PlaneGeometry(width, height);
  const wallMaterial = new THREE.MeshStandardMaterial({color:wallColor, side:THREE.DoubleSide, roughness:0.85, metalness:0.1, envMapIntensity:0.4});
  const wall = new THREE.Mesh(wallGeometry, wallMaterial);
  wall.rotation.y = rotationY
  wall.position.set(x,y,z)
  scene.add(wall)
}

renderer.domElement.addEventListener('pointermove', (e) => {
  if (isDragging) {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) closeCover();
    camera.rotation.y += e.movementX * sensitivity;
    camera.rotation.x += e.movementY * sensitivity;
    camera.rotation.x = Math.max(-maxPitch, Math.min(maxPitch, camera.rotation.x));
  } else {
    renderer.domElement.style.cursor = getCliked(e) ? 'pointer' : 'default';
  }
});

createWall(roomWidth, roomHeight, 0, roomHeight/2,-roomDepth/2)
createWall(roomWidth, roomHeight, 0, roomHeight/2, roomDepth/2)
createWall(roomDepth, roomHeight, roomWidth/2, roomHeight/2, 0, -Math.PI/2)
createWall(roomDepth, roomHeight, -roomWidth/2, roomHeight/2, 0, -Math.PI/2)

scene.add(new THREE.AxesHelper(1))

RectAreaLightUniformsLib.init();
const light = new THREE.RectAreaLight(0xe6fff0, 100, 0.15, 2);
light.position.set(1,7,1)
light.rotation.x = -Math.PI/2
scene.add(light);

const near = 3;
const far = 7;
const fog = new THREE.Fog(0x000000, near, far);
scene.fog = fog;

function createLabel(text, parent, width, height, x, y, z, rotationY=0, background='#ffffff',textColor='#000000', fontScale = 0.25) {
  const pixelsPerUnit = 512;
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = width * pixelsPerUnit;
  labelCanvas.height = height * pixelsPerUnit;
  const ctx = labelCanvas.getContext('2d');
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0,0, labelCanvas.width, labelCanvas.height);
  }
  ctx.font = `bold ${labelCanvas.height * fontScale}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.fillText(text, labelCanvas.width/2,labelCanvas.height/2);

  const labelTexture = new THREE.CanvasTexture(labelCanvas);
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  const labelGeometry = new THREE.PlaneGeometry(width, height);
  const labelMaterial = new THREE.MeshStandardMaterial({map:labelTexture, transparent: true});
  const label = new THREE.Mesh(labelGeometry, labelMaterial);
  label.position.set(x, y, z);
  label.rotation.y = rotationY;
  parent.add(label);
  return label
}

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

const exitGeometry = new THREE.BoxGeometry(0.1,0.5,0.8);
const exitMaterial = new THREE.MeshStandardMaterial({color:0xffffff});
const exitSign = new THREE.Mesh(exitGeometry, exitMaterial);
exitSign.position.set(-roomWidth/2+0.1,2.4,1)
scene.add(exitSign);

createLabel("Exit", exitSign, 0.7, 0.35, 0.06, 0, 0, Math.PI/2, '#ffffff', '#ff0000', 0.5)

const switchGeometry = new THREE.BoxGeometry(1,1,1.5);
const sideMaterial = new THREE.MeshStandardMaterial({color:0x333333, side: THREE.DoubleSide})
const frontMaterial = new THREE.MeshStandardMaterial({color:0xffffff, side: THREE.DoubleSide, transparent:true, opacity:1});
const Killswitch = new THREE.Mesh(switchGeometry, [sideMaterial, sideMaterial, sideMaterial, sideMaterial, sideMaterial, frontMaterial]);
Killswitch.position.set(0,2,roomDepth/2-0.1)
scene.add(Killswitch);

const killLabel = createLabel("Kill Switch", Killswitch, 0.9, 0.45, 0,0, -0.76, Math.PI);

const lever = new THREE.Mesh(
  new THREE.BoxGeometry(0.15, 0.6, 0.15),
  new THREE.MeshStandardMaterial({color:0xff0000, emissive:0x550000})
);
Killswitch.add(lever)

const offLabel = createLabel('OFF', Killswitch, 0.3, 0.15,  0.3, 0.1, 0.09, Math.PI, null, '#ff4444', 0.6);
const onLabel  = createLabel('ON',  Killswitch, 0.3, 0.15, -0.3, 0.1, 0.09, Math.PI, null, '#44ff44', 0.6);

function enableGlow(label) {
  label.material.emissive.set(0xffffff);
  label.material.emissiveMap = label.material.map;
  label.material.needsUpdate = true;
}
enableGlow(offLabel);
enableGlow(onLabel);

offLabel.material.emissiveIntensity = 1.5;
onLabel.material.emissiveIntensity = 0.3;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downX = 0;
let downY = 0;
let killswitchActive = false;
let isDragging = false;
const sensitivity = 0.003;
const maxPitch = 1.5;
renderer.domElement.style.touchAction = 'none'

door.userData.name = 'door';
Killswitch.userData.name = 'killswitch';
const interactables = [door, Killswitch];

function getCliked(e) {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactables, true);
  if (hits.length == 0) return null;
  let obj = hits[0].object;
  while (obj && !obj.userData.name) obj = obj.parent;
  return obj ? obj.userData.name : null;
}

function handleClick(name) {
  if (name !== 'killswitch') closeCover();

  if (name === 'door') {
    if (doorUnlocked) console.log('door opens');
    else console.log('door is locked');
  } else if (name === 'killswitch') {
    if (!coverOpen) openCover();
    else pullLever();
  }
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  isDragging = true;
  downX = e.clientX;
  downY = e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});

renderer.domElement.addEventListener('pointerup', (e) => {
  isDragging = false;
  renderer.domElement.releasePointerCapture(e.pointerId);
  if (Math.hypot(e.clientX - downX, e.clientY - downY) < 5) {
    handleClick(getCliked(e))
  }
});


let pulseCenter = 1
let pulseSwing = 1
let pulseSpeed = 1000
let coverOpen = false;
let prevTime = 0;
let coverTarget = 1;
let leverPulled = false;
let doorUnlocked = false;
const leverOffAngle = -0.6;
const leverOnAngle = 0.6;
let leverTarget = leverOffAngle;
lever.rotation.z = leverOffAngle;

function pullLever() {
  if (leverPulled) return;
  leverPulled = true;
  doorUnlocked = true;
  leverTarget = leverOnAngle;
  offLabel.material.emissiveIntensity = 0.3;
  onLabel.material.emissiveIntensity = 1.5;
}

function openCover() {
  coverOpen = true;
  coverTarget = 0;
}

function closeCover() {
  if (!coverOpen || leverPulled) return;
  coverOpen = false;
  coverTarget = 1;
}
function animate( time ) {
  const delta = (time - prevTime) / 1000;
  prevTime = time;
  const step = delta * 1.5;
  if (frontMaterial.opacity < coverTarget) {
    frontMaterial.opacity = Math.min(coverTarget, frontMaterial.opacity + step);
  } else if (frontMaterial.opacity > coverTarget) {
    frontMaterial.opacity = Math.max(coverTarget, frontMaterial.opacity - step)
  }
  const leverStep = delta * 3;
  if (lever.rotation.z < leverTarget) {
    lever.rotation.z = Math.min(leverTarget, lever.rotation.z + leverStep);
  } else if (lever.rotation.z > leverTarget) {
    lever.rotation.z = Math.max(leverTarget, lever.rotation.z - leverStep);
  }
  killLabel.material.opacity = frontMaterial.opacity;
  killLabel.visible = frontMaterial.opacity > 0;
  cube.rotation.x = time / 2000;
  cube.rotation.y = time / 1000;
  const pulse = pulseCenter + pulseSwing * Math.sin(time /pulseSpeed)
  material.emissiveIntensity = 0.2 + pulse *1.8
  renderer.render(scene,camera);
}
renderer.setAnimationLoop(animate);