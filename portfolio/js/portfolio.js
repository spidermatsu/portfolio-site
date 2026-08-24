import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


//PROJECT LIST


loadProjects();
async function loadProjects() {
  try {
    const response = await fetch("./data/projects.json");
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const projects = await response.json();
    renderProjects(projects);
    initList();
  } catch (error) {
    console.error("Failed to load projects:", error);
    document.getElementById("project-list").innerHTML =
      "<p>Could not load projects.</p>";
  }
}

function renderProjects(projects) {
  const container = document.getElementById("project-list");

  container.innerHTML = projects.map(project => `
    <article class="project-card">
      <a href="./projects/${project.slug}.html">
        <img src="${project.thumbnail}" alt="${project.title}" loading="lazy">
        <h2 class="title">${project.title}</h2>
      </a>
      <p class="year">${project.year}</p>
      <p class="category">${project.category}</p>
      <p class="summary">${project.summary}</p>
      <p class="tags">${project.tags.join(", ")}</p>
    </article>
  `).join("");
}

function initList() {
  new List("projects", {
    valueNames: ["title", "year", "category", "summary", "tags"]
  });
}

loadProjects();
//THREE.JS
// ── Scene setup ──────────────────────────────────────────────
const container = document.getElementById('scene-container');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);

const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  1000
);
camera.position.set(0, 2, 20);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// ── Controls ─────────────────────────────────────────────────
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // smooth inertia on drag

// ── Lighting ─────────────────────────────────────────────────
const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(5, 5, 5);
scene.add(directionalLight);

// ── Load model ───────────────────────────────────────────────
let model;

new GLTFLoader().load(
  './models/earth.glb',
  (gltf) => {
    model = gltf.scene;

    // Centre the model on its own bounding box
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    model.position.sub(center);
    model.position.y += size.y / 2;

    scene.add(model);
  },
  (progress) => {
    console.log(`Loading: ${(progress.loaded / progress.total * 100).toFixed(1)}%`);
  },
  (error) => {
    console.error('Failed to load model:', error);
  }
);

// ── Resize handler ───────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ── Render loop ──────────────────────────────────────────────
function animate() {
  requestAnimationFrame(animate);
  if (model) model.rotation.y += 0.005; // slow auto-rotate
  controls.update();
  renderer.render(scene, camera);
}

animate();

