import * as THREE from "./vendor/three.module.min.js";

export function init(onPick) {
let activeKey = "all";
let autoSpin = false;

/* ==================== THREE.JS: CASCADED SKY-LOBBY SKYSCRAPER ==================== */
const canvas = document.getElementById("webgl-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 16 / 10, 0.1, 180);

scene.add(new THREE.HemisphereLight(0xffffff, 0xe7dfd0, 1.38));
const sun = new THREE.DirectionalLight(0xfffaf0, 2.2);
sun.position.set(15, 26, 19);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const sd = 17;
sun.shadow.camera.left = -sd;
sun.shadow.camera.right = sd;
sun.shadow.camera.top = sd;
sun.shadow.camera.bottom = -sd;
sun.shadow.bias = -0.0005;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xdbeafe, 0.85);
fill.position.set(-14, 12, -10);
scene.add(fill);

const world = new THREE.Group();
scene.add(world);

const pickables = [];
function reg(mesh, key) {
  mesh.userData.key = key;
  pickables.push(mesh);
}

// Materials
const matMarble = new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: 0.28, metalness: 0.06 });
const matTravertine = new THREE.MeshStandardMaterial({ color: 0xf0ebe0, roughness: 0.36, metalness: 0.08 });
const matPlaza = new THREE.MeshStandardMaterial({ color: 0xe8e2d5, roughness: 0.5 });
const matJade = new THREE.MeshPhysicalMaterial({ color: 0x0f766e, roughness: 0.28, metalness: 0.2, clearcoat: 0.55 });
const matGold = new THREE.MeshStandardMaterial({ color: 0xd4942a, roughness: 0.22, metalness: 0.85 });
const matBrass = new THREE.MeshStandardMaterial({ color: 0xb88635, roughness: 0.3, metalness: 0.78 });
const matSteel = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.32, metalness: 0.8 });
const matCrimson = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
const matBridgeGlass = new THREE.MeshPhysicalMaterial({
  color: 0xfef3c7, emissive: 0xd97706, emissiveIntensity: 0.14, roughness: 0.1, transparent: true, opacity: 0.55
});

function createPerson(colorHex = 0xd4942a, s = 1) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3, metalness: 0.3 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * s, 0.115 * s, 0.42 * s, 12), m);
  b.position.y = 0.22 * s;
  b.castShadow = true;
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.085 * s, 12, 12), m);
  h.position.y = 0.53 * s;
  h.castShadow = true;
  g.add(b, h);
  return g;
}

// Base, then stages 1 to 3
const Y_LVL = [0.0, 0.92, 3.0, 5.2];

/* 1. SUNLIT PLAZA & LEVEL 0 FOUNDATION ("Family as a Team, Team as a Family") */
const plaza = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 16.0, 0.24, 72), matPlaza);
plaza.position.set(0.5, -0.12, 0.3);
plaza.receiveShadow = true;
world.add(plaza);

const stylobate = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.84, 5.6), matJade);
stylobate.position.set(0.5, 0.42, 0);
stylobate.castShadow = true;
stylobate.receiveShadow = true;
world.add(stylobate);

const styloCap = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.1, 5.8), matMarble);
styloCap.position.set(0.5, 0.89, 0);
styloCap.receiveShadow = true;
world.add(styloCap);

// Grand entrance steps at front
for (let s = 0; s < 4; s++) {
  const step = new THREE.Mesh(new THREE.BoxGeometry(11.0 + s * 0.5, 0.18, 0.38), matTravertine);
  step.position.set(1.4, (3 - s) * 0.18 + 0.09, 3.05 + s * 0.34);
  step.receiveShadow = true;
  world.add(step);
}

/* 2. STEPPED CASCADING FLOOR TERRACES (NOT A UNIFORM BOX — TRUE STEPPED SKYSCRAPER!) */
const FLOOR_SLABS = [
  { xMin: -6.8, xMax: 7.3, y: Y_LVL[2] },
  { xMin: -4.6, xMax: 7.3, y: Y_LVL[3] }
];

FLOOR_SLABS.forEach((fs) => {
  const w = fs.xMax - fs.xMin;
  const cx = (fs.xMin + fs.xMax) * 0.5;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, 4.6), matMarble);
  slab.position.set(cx, fs.y, 0);
  slab.castShadow = true;
  slab.receiveShadow = true;
  world.add(slab);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.05, 4.66), matGold);
  trim.position.set(cx, fs.y - 0.06, 0);
  world.add(trim);
});

/* 3. LEFT WING (x = -5.8): BROKEN 1927 STAIRCASE (Stops at Floor 2!) */
const stairG = new THREE.Group();
stairG.position.set(-5.8, Y_LVL[1], 0);
world.add(stairG);
for (let s = 0; s < 8; s++) {
  const st = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.13, 0.3), matTravertine);
  st.position.set(0, 0.12 + s * 0.25, 1.2 - s * 0.28);
  st.castShadow = true;
  stairG.add(st);
  reg(st, "oldStairs");
}
/* 4. FIVE SHAFTS. Care runs beside every stage. */
const SHAFTS_DEF = [
  { key: "sh1", x: -3.4, startLvl: 0, endLvl: 3, color: 0xdb2777, glass: 0xfbcfe8 },
  { key: "sh2", x: -1.1, startLvl: 1, endLvl: 2, color: 0x0284c7, glass: 0xbae6fd },
  { key: "sh3", x: 1.2, startLvl: 2, endLvl: 3, color: 0x7c3aed, glass: 0xddd6fe },
  { key: "sh4", x: 3.5, startLvl: 1, endLvl: 3, color: 0xd97706, glass: 0xfde68a },
  { key: "sh5", x: 6.1, startLvl: 2, endLvl: 3, color: 0x059669, glass: 0xa7f3d0 }
];

const shafts = {};
SHAFTS_DEF.forEach((cfg, idx) => {
  const yBottom = cfg.startLvl === 0 ? 0.15 : Y_LVL[cfg.startLvl];
  const yTop = Y_LVL[cfg.endLvl];
  const shaftH = yTop - yBottom;

  const g = new THREE.Group();
  world.add(g);

  // If shaft starts on an upper Sky Lobby (Shaft 3 starts at Floor 2; Shaft 5 starts at Floor 3),
  // build architectural white-marble support columns beneath its lobby so everyone visually sees
  // there is NO ground-floor elevator entry there!
  if (cfg.startLvl >= 2) {
    const legH = yBottom - Y_LVL[1];
    [[-0.68, -0.68], [0.68, -0.68], [-0.68, 0.68], [0.68, 0.68]].forEach(([lx, lz]) => {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, legH, 14), matMarble);
      pil.position.set(cfg.x + lx, Y_LVL[1] + legH * 0.5, lz);
      pil.castShadow = true;
      g.add(pil);
    });
    // Gold sky-lobby boarding podium under upper shaft
    const pod = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 1.88), matGold);
    pod.position.set(cfg.x, yBottom - 0.05, 0);
    g.add(pod);
  }

  // Glass Shaft Enclosure spanning ONLY [yBottom .. yTop]
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: cfg.glass, roughness: 0.08, transparent: true, opacity: 0.34, clearcoat: 1
  });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.52, shaftH, 1.62), glassMat);
  box.position.set(cfg.x, yBottom + shaftH * 0.5, 0);
  g.add(box);
  reg(box, cfg.key);

  // 4 Brass Corner Rails spanning [yBottom .. yTop + 0.55]
  [[-0.76, -0.82], [0.76, -0.82], [-0.76, 0.82], [0.76, 0.82]].forEach(([rx, rz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, shaftH + 0.55, 0.075), matBrass);
    post.position.set(cfg.x + rx, yBottom + (shaftH + 0.55) * 0.5, rz);
    post.castShadow = true;
    g.add(post);
  });

  // Landing Door Portals ONLY on the floors this shaft actually serves!
  for (let fl = cfg.startLvl; fl <= cfg.endLvl; fl++) {
    const ly = fl === 0 ? 0.15 : Y_LVL[fl];
    const isExitTop = fl === cfg.endLvl;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.1, 0.14), isExitTop ? matGold : matBrass);
    lintel.position.set(cfg.x, ly + 0.96, 0.84);
    g.add(lintel);
  }

  // Rooftop Machine Penthouse & Rotating Sheave at EACH shaft's OWN ceiling (yTop)!
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.2, 1.74), matMarble);
  roofCap.position.set(cfg.x, yTop + 0.52, 0);
  roofCap.castShadow = true;
  g.add(roofCap);

  const sheave = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 22), matGold);
  sheave.rotation.z = Math.PI / 2;
  sheave.position.set(cfg.x, yTop + 0.86, 0);
  sheave.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.05), matSteel));
  g.add(sheave);

  // Golden "Sorokin Merit Sieve" Gate on Shaft 4 (Floor 4) & Shaft 5 (Floor 4 & 5)
  if (cfg.key !== "sh1") {
    const gate = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.2, 1.86), matGold);
    gate.position.set(cfg.x, yTop - 0.12, 0);
    g.add(gate);
  }

  // Passenger Cabin + Human Passenger inside
  const cabin = new THREE.Group();
  const cMat = new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.25, metalness: 0.3 });
  const cFloor = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.1, 1.28), cMat);
  const cRoof = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.09, 1.28), matGold);
  cRoof.position.y = 0.88;
  const cGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.78, 1.22),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, emissive: cfg.color, emissiveIntensity: 0.25, transparent: true, opacity: 0.55 })
  );
  cGlass.position.y = 0.44;
  const person = createPerson(cfg.color, 0.78);
  person.position.y = 0.06;
  cabin.add(cFloor, cRoof, cGlass, person);
  cabin.position.x = cfg.x;
  g.add(cabin);
  reg(cGlass, cfg.key);

  // Steel Hoisting Cables
  const cables = [-0.13, 0.13].map((cx) => {
    const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 8), matSteel);
    cm.position.set(cfg.x + cx, yTop, 0);
    g.add(cm);
    return cm;
  });

  shafts[cfg.key] = {
    x: cfg.x,
    yBottom: yBottom + 0.05,
    yTop: yTop - 0.92,
    sheaveY: yTop + 0.84,
    glassMat,
    cabin,
    sheave,
    cables,
    phase: idx * 1.15
  };
});

/* 5. ILLUMINATED SKY-LOBBY TRANSFER BRIDGES BETWEEN SHAFTS (WITH WALKING FIGURES!) */
function buildTransferBridge(x1, x2, yFloor, colorHex = 0xd4942a) {
  const w = Math.abs(x2 - x1) - 1.48;
  const cx = (x1 + x2) * 0.5;
  const bridge = new THREE.Group();
  const corridor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.54, 0.92), matBridgeGlass);
  corridor.position.set(cx, yFloor + 0.36, 0.95);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.07, 0.98), matGold);
  rail.position.set(cx, yFloor + 0.08, 0.95);
  // Walking person transferring from one shaft to the next!
  const walker = createPerson(colorHex, 0.76);
  walker.position.set(cx, yFloor + 0.1, 0.95);
  bridge.add(corridor, rail, walker);
  world.add(bridge);
}

[[-3.4, -1.1, 0xdb2777], [-1.1, 1.2, 0x0284c7], [1.2, 3.5, 0x0284c7], [3.5, 6.1, 0x059669]].forEach(([a, b, c]) => buildTransferBridge(a, b, Y_LVL[2], c));
[[-3.4, 1.2, 0xdb2777], [1.2, 3.5, 0x7c3aed], [3.5, 6.1, 0x059669]].forEach(([a, b, c]) => buildTransferBridge(a, b, Y_LVL[3], c));

/* 6. ANIMATED 3D TRANSFER ROUTE TUBES (Light up when Route A / B / C is clicked!) */
const P = (x, l) => new THREE.Vector3(x, Y_LVL[l] + 0.35, 1.15);
const ROUTES_3D = {
  routeSpec: [P(-1.1, 1), P(-1.1, 2), P(1.2, 2), P(1.2, 3)],
  routeBiz: [P(-1.1, 1), P(-1.1, 2), P(3.5, 2), P(3.5, 3)],
  routeBrics: [P(-1.1, 1), P(-1.1, 2), P(3.5, 2), P(3.5, 3), P(6.1, 3)]
};

const routeMeshes = {};
const routeTraveler = new THREE.Mesh(
  new THREE.SphereGeometry(0.24, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xd97706 })
);
routeTraveler.visible = false;
world.add(routeTraveler);

Object.entries(ROUTES_3D).forEach(([rk, pts]) => {
  const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.08);
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 90, 0.09, 12, false),
    new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xf59e0b, emissiveIntensity: 0.65, roughness: 0.2 })
  );
  tube.visible = false;
  world.add(tube);
  routeMeshes[rk] = { tube, curve };
});

/* ==================== SPATIAL 3D CALLOUTS WITH FLOOR RANGES ==================== */
const PIN_LIST = [
  { key: "oldStairs", cls: "pin-danger", t: "stairs", pos: new THREE.Vector3(-5.8, 3.5, 1.1) },
  { key: "sh1", cls: "", t: "n1", pos: new THREE.Vector3(-3.4, 6.5, 1.1) },
  { key: "sh2", cls: "", t: "n2", pos: new THREE.Vector3(-1.1, 4.3, 1.1) },
  { key: "sh3", cls: "", t: "n3", pos: new THREE.Vector3(1.2, 6.5, 1.1) },
  { key: "sh4", cls: "", t: "n4", pos: new THREE.Vector3(3.5, 7.0, 1.1) },
  { key: "sh5", cls: "", t: "n5", pos: new THREE.Vector3(6.1, 6.5, 1.1) },
  { key: "f0", cls: "pin-floor", t: "f0t", pos: new THREE.Vector3(0.5, 0.42, 3.1) }
];

const pinsLayer = document.getElementById("pins-layer");
const pinEls = [];
PIN_LIST.forEach((p) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `pin-3d ${p.cls}`.trim();
  if (!p.cls.includes("pin-floor")) {
    b.addEventListener("click", () => onPick(p.key));
  }
  pinsLayer.appendChild(b);
  pinEls.push({ def: p, el: b });
});

/* ==================== CAMERA & INTERACTION ==================== */
let theta = 0.09;
let phi = 1.24;
let radius = 23.5;
const target = new THREE.Vector3(0.5, 3.4, 0.2);

let gTheta = theta, gPhi = phi, gRadius = radius;
const gTarget = target.clone();

function focus(key) {
  activeKey = key;
  // Toggle 3D Transfer Route Tubes
  Object.entries(routeMeshes).forEach(([rk, obj]) => {
    obj.tube.visible = rk === key;
  });
  routeTraveler.visible = Boolean(routeMeshes[key]);

  if (key === "all" || routeMeshes[key]) {
    gTarget.set(0.7, 3.4, 0.2);
    gRadius = routeMeshes[key] ? 23.5 : 23.5;
    gPhi = 1.23;
    gTheta = 0.1;
  } else if (key === "oldStairs") {
    gTarget.set(-5.5, 2.5, 0.2);
    gRadius = 12.5;
    gTheta = -0.2;
  } else if (shafts[key]) {
    const sh = shafts[key];
    gTarget.set(sh.x, (sh.yBottom + sh.yTop) * 0.5 + 0.6, 0.3);
    gRadius = 12.8;
    gTheta = 0.14;
  }

  Object.entries(shafts).forEach(([k, sh]) => {
    sh.glassMat.opacity = (key === "all" || routeMeshes[key] || k === key) ? 0.38 : 0.14;
  });

  pinEls.forEach(({ def, el }) => el.classList.toggle("active", def.key === key));
}

canvas.addEventListener("wheel", (e) => {
  if (!e.ctrlKey && !e.metaKey) return;
  e.preventDefault();
  gRadius = Math.max(8, Math.min(36, gRadius + e.deltaY * 0.015));
}, { passive: false });

document.getElementById("zoom-in-btn").addEventListener("click", () => { gRadius = Math.max(8, gRadius - 3.4); });
document.getElementById("zoom-out-btn").addEventListener("click", () => { gRadius = Math.min(36, gRadius + 3.4); });

let isDown = false, sx = 0, sy = 0, lx = 0, ly = 0;
canvas.addEventListener("pointerdown", (e) => {
  isDown = true; sx = lx = e.clientX; sy = ly = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (!isDown) return;
  gTheta -= (e.clientX - lx) * 0.0065;
  gPhi = Math.max(0.58, Math.min(1.46, gPhi - (e.clientY - ly) * 0.0055));
  lx = e.clientX; ly = e.clientY;
});
canvas.addEventListener("pointerup", (e) => {
  isDown = false;
  if (Math.hypot(e.clientX - sx, e.clientY - sy) < 6) {
    const r = canvas.getBoundingClientRect();
    const m = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster();
    rc.setFromCamera(m, camera);
    const hits = rc.intersectObjects(pickables, false);
    if (hits.length && hits[0].object.userData.key) onPick(hits[0].object.userData.key);
  }
});

document.getElementById("auto-spin-btn").addEventListener("click", (e) => {
  autoSpin = !autoSpin;
  e.currentTarget.setAttribute("aria-pressed", String(autoSpin));
});

function onResize() {
  const r = canvas.parentElement.getBoundingClientRect();
  const w = Math.max(300, r.width);
  const h = Math.max(620, r.height);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", onResize);
onResize();

/* ==================== ANIMATION LOOP ==================== */
const clock = new THREE.Clock();

function tick() {
  requestAnimationFrame(tick);
  const t = clock.getElapsedTime();

  if (autoSpin && !isDown) gTheta += 0.0022;
  theta += (gTheta - theta) * 0.08;
  phi += (gPhi - phi) * 0.08;
  radius += (gRadius - radius) * 0.08;
  target.lerp(gTarget, 0.08);

  // Each cabin travels ONLY within its own shaft's floor range [yBottom .. yTop]!
  Object.entries(shafts).forEach(([k, sh]) => {
    const u = (Math.sin(t * 0.85 + sh.phase) + 1) * 0.5;
    const cy = sh.yBottom + u * Math.max(0.2, sh.yTop - sh.yBottom);
    sh.cabin.position.y = cy;
    sh.sheave.rotation.x = cy * 1.6;

    const cabTop = cy + 0.92;
    const len = Math.max(0.12, sh.sheaveY - cabTop);
    sh.cables.forEach((cm) => {
      cm.scale.y = len;
      cm.position.y = cabTop + len * 0.5;
    });
  });

  // Animate golden traveler sphere along selected multi-elevator transfer route!
  if (routeMeshes[activeKey]) {
    const u = (t * 0.18) % 1;
    routeTraveler.position.copy(routeMeshes[activeKey].curve.getPointAt(u));
  }

  camera.position.set(
    target.x + radius * Math.sin(phi) * Math.sin(theta),
    target.y + radius * Math.cos(phi),
    target.z + radius * Math.sin(phi) * Math.cos(theta)
  );
  camera.lookAt(target);

  renderer.render(scene, camera);

  const rect = canvas.getBoundingClientRect();
  pinEls.forEach(({ def, el }) => {
    const v = def.pos.clone().project(camera);
    if (v.z > 1) { el.style.display = "none"; return; }
    const rx = (v.x * 0.5 + 0.5) * rect.width;
    const ry = (-v.y * 0.5 + 0.5) * rect.height;
    const vis = rx > 18 && rx < rect.width - 18 && ry > 86 && ry < rect.height - 46;
    el.style.display = vis ? "block" : "none";
    const cx = Math.max(120, Math.min(rect.width - 115, rx));
    el.style.left = `${cx.toFixed(1)}px`;
    el.style.top = `${ry.toFixed(1)}px`;
  });
}
tick();

return {
  focus,
  setLabels(t) { pinEls.forEach(({ def, el }) => { el.textContent = t[def.t]; }); }
};
}
