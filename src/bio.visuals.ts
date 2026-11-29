
import * as THREE from 'three';

// =============================
// GENELENS 3D BIO VISUALS
// =============================

const canvas = document.createElement('canvas');
canvas.className = 'bio-visuals-canvas';
document.body.appendChild(canvas);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.z = 22;

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;

// =============================
// LIGHTING
// =============================

scene.add(new THREE.AmbientLight(0xffffff, 2));

const light1 = new THREE.PointLight(0x70dfff, 40);
light1.position.set(10, 10, 10);
scene.add(light1);

const light2 = new THREE.PointLight(0x739bff, 30);
light2.position.set(-10, -8, 8);
scene.add(light2);

// =============================
// MATERIALS
// =============================

const cyan = new THREE.MeshStandardMaterial({
  color: 0x63d1e5,
  roughness: 0.3,
  metalness: 0.25
});

const blue = new THREE.MeshStandardMaterial({
  color: 0x7ba5f0,
  roughness: 0.3,
  metalness: 0.25
});

const teal = new THREE.MeshStandardMaterial({
  color: 0x63c9b9,
  roughness: 0.35,
  metalness: 0.2
});

const white = new THREE.MeshStandardMaterial({
  color: 0xd9f4fa,
  roughness: 0.3,
  metalness: 0.2
});

const violet = new THREE.MeshStandardMaterial({
  color: 0xb4a1e8,
  roughness: 0.35,
  metalness: 0.2
});

// =============================
// HELPER FUNCTIONS
// =============================

function connectPoints(
  start: THREE.Vector3,
  end: THREE.Vector3,
  material: THREE.Material,
  radius = 0.035,
  parent: THREE.Group = dnaGroup
) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();

  const geometry = new THREE.CylinderGeometry(
    radius,
    radius,
    length,
    8
  );

  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.copy(start).add(end).multiplyScalar(0.5);

  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize()
  );

  parent.add(mesh);
  return mesh;
}

function createSphere(
  position: THREE.Vector3,
  material: THREE.Material,
  radius = 0.1,
  parent: THREE.Group = dnaGroup
) {
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 12),
    material
  );

  sphere.position.copy(position);
  parent.add(sphere);

  return sphere;
}

// =============================
// DNA DOUBLE HELIX
// =============================

const dnaGroup = new THREE.Group();
scene.add(dnaGroup);

const dnaPointsA: THREE.Vector3[] = [];
const dnaPointsB: THREE.Vector3[] = [];

const dnaHeight = 16;
const dnaRadius = 1.8;
const dnaTurns = 5;

for (let i = 0; i <= 240; i++) {
  const t = i / 240;
  const angle = t * Math.PI * 2 * dnaTurns;
  const y = (t - 0.5) * dnaHeight;

  dnaPointsA.push(
    new THREE.Vector3(
      Math.cos(angle) * dnaRadius,
      y,
      Math.sin(angle) * dnaRadius
    )
  );

  dnaPointsB.push(
    new THREE.Vector3(
      Math.cos(angle + Math.PI) * dnaRadius,
      y,
      Math.sin(angle + Math.PI) * dnaRadius
    )
  );
}

const curveA = new THREE.CatmullRomCurve3(dnaPointsA);
const curveB = new THREE.CatmullRomCurve3(dnaPointsB);

const dnaRailA = new THREE.Mesh(
  new THREE.TubeGeometry(curveA, 500, 0.07, 8, false),
  cyan
);

const dnaRailB = new THREE.Mesh(
  new THREE.TubeGeometry(curveB, 500, 0.07, 8, false),
  blue
);

dnaGroup.add(dnaRailA, dnaRailB);

// DNA BASE PAIRS

for (let i = 0; i <= 45; i++) {
  const t = i / 45;
  const angle = t * Math.PI * 2 * dnaTurns;
  const y = (t - 0.5) * dnaHeight;

  const pointA = new THREE.Vector3(
    Math.cos(angle) * dnaRadius,
    y,
    Math.sin(angle) * dnaRadius
  );

  const pointB = new THREE.Vector3(
    Math.cos(angle + Math.PI) * dnaRadius,
    y,
    Math.sin(angle + Math.PI) * dnaRadius
  );

  const rungMaterial =
    i % 4 === 0 ? teal :
    i % 4 === 1 ? violet :
    i % 4 === 2 ? white : cyan;

  connectPoints(pointA, pointB, rungMaterial, 0.025, dnaGroup);

  if (i % 2 === 0) {
    createSphere(pointA, cyan, 0.085);
    createSphere(pointB, blue, 0.085);
  }
}

dnaGroup.position.set(7.5, 0, -5);
dnaGroup.rotation.z = -0.15;
dnaGroup.rotation.x = 0.2;

// =============================
// RNA SINGLE STRAND
// =============================

const rnaGroup = new THREE.Group();
scene.add(rnaGroup);

const rnaPoints: THREE.Vector3[] = [];

for (let i = 0; i <= 120; i++) {
  const t = i / 120;

  rnaPoints.push(
    new THREE.Vector3(
      Math.sin(t * 18) * 1.2 + Math.cos(t * 7) * 0.4,
      (t - 0.5) * 9,
      Math.cos(t * 15) * 1.1
    )
  );
}

const rnaCurve = new THREE.CatmullRomCurve3(rnaPoints);

const rnaTube = new THREE.Mesh(
  new THREE.TubeGeometry(rnaCurve, 300, 0.065, 8, false),
  teal
);

rnaGroup.add(rnaTube);

for (let i = 0; i < rnaPoints.length; i += 6) {
  createSphere(
    rnaPoints[i],
    i % 2 === 0 ? cyan : violet,
    0.09,
    rnaGroup
  );
}

rnaGroup.position.set(-8, -3, -5);
rnaGroup.rotation.z = 0.4;

// =============================
// PROTEIN FOLDING
// =============================

const proteinGroup = new THREE.Group();
scene.add(proteinGroup);

const proteinPoints: THREE.Vector3[] = [];

for (let i = 0; i <= 150; i++) {
  const t = i / 150;

  proteinPoints.push(
    new THREE.Vector3(
      Math.sin(t * 19) * 1.5 + Math.cos(t * 8) * 0.8,
      Math.cos(t * 15) * 1.3 + (t - 0.5) * 4,
      Math.sin(t * 22) * 1.2
    )
  );
}

const proteinCurve = new THREE.CatmullRomCurve3(proteinPoints);

const proteinTube = new THREE.Mesh(
  new THREE.TubeGeometry(proteinCurve, 400, 0.11, 10, false),
  violet
);

proteinGroup.add(proteinTube);

for (let i = 0; i < proteinPoints.length; i += 8) {
  createSphere(
    proteinPoints[i],
    i % 2 === 0 ? blue : teal,
    0.12,
    proteinGroup
  );
}

proteinGroup.position.set(-7, 5, -8);
proteinGroup.rotation.x = 0.6;

// =============================
// MOLECULES
// =============================

const moleculeGroup = new THREE.Group();
scene.add(moleculeGroup);

function createMolecule(
  x: number,
  y: number,
  z: number,
  scale = 1
) {
  const group = new THREE.Group();

  const positions = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(1, 1, 0),
    new THREE.Vector3(-1, 1, 0),
    new THREE.Vector3(0, -1, 1),
    new THREE.Vector3(0, -1, -1)
  ];

  const materials = [cyan, blue, teal, white, violet];

  positions.forEach((position, index) => {
    createSphere(
      position,
      materials[index],
      index === 0 ? 0.22 : 0.14,
      group
    );

    if (index !== 0) {
      connectPoints(
        new THREE.Vector3(0, 0, 0),
        position,
        white,
        0.025,
        group
      );
    }
  });

  group.scale.setScalar(scale);
  group.position.set(x, y, z);

  moleculeGroup.add(group);
  return group;
}

createMolecule(5, 6, -8, 1);
createMolecule(-5, -7, -8, 0.8);
createMolecule(2, -6, -10, 0.65);
createMolecule(-2, 7, -9, 0.7);

// =============================
// FLOATING PARTICLES
// =============================

const particleGroup = new THREE.Group();
scene.add(particleGroup);

for (let i = 0; i < 110; i++) {
  const particle = new THREE.Mesh(
    new THREE.SphereGeometry(
      Math.random() * 0.05 + 0.02,
      8,
      8
    ),
    i % 3 === 0 ? cyan : white
  );

  particle.position.set(
    (Math.random() - 0.5) * 30,
    (Math.random() - 0.5) * 22,
    (Math.random() - 0.5) * 12
  );

  particleGroup.add(particle);
}

// =============================
// MOUSE MOVEMENT
// =============================

let mouseX = 0;
let mouseY = 0;

window.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
});

// =============================
// ANIMATION
// =============================

const clock = new THREE.Clock();

const reduceMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

const originalRNA_Y = rnaGroup.position.y;

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  if (!reduceMotion) {
    dnaGroup.rotation.y = Math.sin(time * 0.3) * 0.2;
    dnaGroup.rotation.x += 0.0005;

    rnaGroup.rotation.y = Math.sin(time * 0.3) * 0.2;
    rnaGroup.position.y =
      originalRNA_Y + Math.sin(time * 0.5) * 0.15;

    proteinGroup.rotation.y = Math.sin(time * 0.25) * 0.25;
    proteinGroup.rotation.z = Math.sin(time * 0.2) * 0.1;

    moleculeGroup.rotation.y = time * 0.06;
    particleGroup.rotation.y = time * 0.015;

    camera.position.x += (mouseX * 0.6 - camera.position.x) * 0.015;
    camera.position.y += (-mouseY * 0.5 - camera.position.y) * 0.015;
  }

  renderer.render(scene, camera);
}

animate();

// =============================
// RESPONSIVE RESIZE
// =============================

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
