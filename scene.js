import * as THREE from "./vendor/three.module.min.js";

export function init(onPick, ROUTES, shown, onStep) {
const clock = new THREE.Clock();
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
const Y_LVL = [0.0, 0.92, 3.3, 5.8];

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
  st.position.set(0, 0.12 + s * 0.29, 1.2 - s * 0.28);
  st.castShadow = true;
  stairG.add(st);
  reg(st, "oldStairs");
}
/* 4. FIVE SHAFTS. Care runs beside every stage. */
const SHAFTS_DEF = [
  { key: "sh1", x: -3.4, startLvl: 0, endLvl: 3, color: 0xdb2777, glass: 0xfbcfe8 },
  { key: "sh2", x: -1.1, startLvl: 1, endLvl: 3, color: 0x0284c7, glass: 0xbae6fd },
  { key: "sh3", x: 1.2, startLvl: 1, endLvl: 3, color: 0x7c3aed, glass: 0xddd6fe },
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
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, shaftH + 1.2, 0.075), matBrass);
    post.position.set(cfg.x + rx, yBottom + (shaftH + 1.2) * 0.5, rz);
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
  roofCap.position.set(cfg.x, yTop + 1.24, 0);
  roofCap.castShadow = true;
  g.add(roofCap);

  const sheave = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 22), matGold);
  sheave.rotation.z = Math.PI / 2;
  sheave.position.set(cfg.x, yTop + 1.58, 0);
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
    yTop: yTop + 0.1,
    sheaveY: yTop + 1.56,
    glassMat,
    cabin,
    person,
    sheave,
    cables,
    phase: idx * 1.15
  };
});

/* 5. ILLUMINATED SKY-LOBBY TRANSFER BRIDGES BETWEEN SHAFTS */
function buildTransferBridge(x1, x2, yFloor) {
  const w = Math.abs(x2 - x1) - 1.48;
  const cx = (x1 + x2) * 0.5;
  const bridge = new THREE.Group();
  const corridor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.54, 0.92), matBridgeGlass);
  corridor.position.set(cx, yFloor + 0.36, 0.95);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.07, 0.98), matGold);
  rail.position.set(cx, yFloor + 0.08, 0.95);
  bridge.add(corridor, rail);
  world.add(bridge);
}

[[-3.4, -1.1], [-1.1, 1.2], [1.2, 3.5], [3.5, 6.1]].forEach(([a, b]) => buildTransferBridge(a, b, Y_LVL[2]));
[[-3.4, 1.2], [1.2, 3.5], [3.5, 6.1]].forEach(([a, b]) => buildTransferBridge(a, b, Y_LVL[3]));

// The AI shaft is an accelerator: chevrons run up its front
const chevrons = [0, 1, 2, 3].map((i) => {
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 4), new THREE.MeshBasicMaterial({ color: 0x0f766e, transparent: true, opacity: 0.65 }));
  c.position.set(1.2 + 0.52, 0, 0.92);
  world.add(c);
  return { c, i };
});

/* 6. ROUTES: ride up, step out, transfer to another shaft */
const X = Object.fromEntries(SHAFTS_DEF.map((d) => [d.key, d.x]));
const runners = {};
Object.entries(ROUTES).forEach(([rk, def]) => {
  const g = new THREE.Group();
  g.visible = false;
  world.add(g);
  const mat = new THREE.MeshStandardMaterial({ color: def.color, emissive: def.color, emissiveIntensity: 0.55, roughness: 0.3 });
  const pts = [];
  const legs = [];
  def.rides.forEach((q, n) => {
    const x = X[q.k];
    if (n) {
      const px = X[def.rides[n - 1].k];
      const y = Y_LVL[q.a] + 0.1;
      legs.push({ type: "walk", step: q.w, dur: 0.9 + Math.abs(x - px) * 0.42, pts: [[px, y, 0], [px, y, 1.2], [x, y, 1.2], [x, y, 0]] });
    }
    pts.push([x, Y_LVL[q.a]]);
    if (q.p) legs.push({ type: "wait", step: q.p, dur: 1.4, key: q.k, pts: [[x, Y_LVL[q.a] + 0.1, 0]] });
    if (q.b !== q.a) {
      // The accelerator covers a floor about three times faster
      const perFloor = q.k === "sh3" ? 1.5 : 2.2;
      legs.push({ type: "ride", key: q.k, step: q.s, dur: (q.b - q.a) * perFloor, pts: [[x, Y_LVL[q.a] + 0.1, 0], [x, Y_LVL[q.b] + 0.1, 0]] });
      pts.push([x, Y_LVL[q.b]]);
    }
  });
  const last = legs[legs.length - 1];
  legs.push({ type: "wait", step: last.step, dur: 2, key: def.rides[def.rides.length - 1].k, pts: [last.pts[last.pts.length - 1]] });

  // Visible path with an arrow on every part
  const v = pts.map(([x, y]) => new THREE.Vector3(x + (rk === "routeAi" ? 0.3 : -0.3), y + (rk === "routeAi" ? 0.85 : 0.45), 1.5));
  v.forEach((p, i) => {
    const joint = new THREE.Mesh(new THREE.SphereGeometry(i ? 0.09 : 0.2, 14, 14), mat);
    joint.position.copy(p);
    g.add(joint);
    if (!i) return;
    const a = v[i - 1];
    const dir = p.clone().sub(a);
    const len = dir.length();
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, len, 10), mat);
    bar.position.copy(a).add(p).multiplyScalar(0.5);
    bar.quaternion.copy(turn);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.46, 16), mat);
    tip.position.copy(a).lerp(p, i === v.length - 1 ? 1 : 0.6);
    tip.quaternion.copy(turn);
    g.add(bar, tip);
  });

  const who = createPerson(def.color, 1.45);
  who.visible = false;
  world.add(who);
  runners[rk] = { g, who, legs, rides: def.rides, total: legs.reduce((n, l) => n + l.dur, 0) };
});

let startAt = 0;
let lastStep = 0;
function pointOn(pts, u) {
  if (pts.length === 1) return pts[0];
  const d = pts.slice(1).map((p, i) => Math.hypot(...p.map((c, j) => c - pts[i][j])));
  let left = u * d.reduce((a, c) => a + c, 0);
  let i = 0;
  while (i < d.length - 1 && left > d[i]) left -= d[i++];
  const f = Math.min(1, left / d[i]);
  return pts[i].map((c, j) => c + (pts[i + 1][j] - c) * f);
}

// Moves the traveller and returns the cabins this route controls
function run(r, t) {
  let left = t % r.total;
  let n = 0;
  while (n < r.legs.length - 1 && left > r.legs[n].dur) left -= r.legs[n++].dur;
  const leg = r.legs[n];
  const u = Math.min(1, left / leg.dur);
  const [x, y, z] = pointOn(leg.pts, leg.type === "ride" ? u * u * (3 - 2 * u) : u);
  r.who.position.set(x, y, z);
  const cabins = {};
  r.rides.forEach((q) => {
    const rideAt = r.legs.findIndex((l) => l.type === "ride" && l.key === q.k);
    cabins[q.k] = rideAt < 0 || n < rideAt ? Y_LVL[q.a] + 0.05 : n > rideAt ? Y_LVL[q.b] + 0.05 : y - 0.05;
  });
  return { cabins, step: leg.step };
}

/* 7. STAIRS BESIDE THE SHAFTS: when an elevator is out, the team helps on foot */
const STAIR = [];
[[Y_LVL[1], Y_LVL[2]], [Y_LVL[2], Y_LVL[3]]].forEach(([y0, y1]) => {
  const mid = (y0 + y1) / 2;
  [[8.1, y0, 10.5, mid, 1.5], [10.5, mid, 8.1, y1, 0.1]].forEach(([xa, ya, xb, yb, z]) => {
    for (let i = 0; i < 8; i++) {
      const f = (i + 0.5) / 8;
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 1.15), matMarble);
      st.position.set(xa + (xb - xa) * f, ya + (yb - ya) * ((i + 1) / 8) - 0.06, z);
      st.castShadow = true;
      world.add(st);
      reg(st, "routeTeam");
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 1.17), matJade);
      edge.position.copy(st.position).y -= 0.08;
      world.add(edge);
    }
    STAIR.push([xa, ya + 0.02, z], [xb, yb + 0.02, z]);
  });
  [[10.95, mid, 0.95], [7.65, y1, 0.95]].forEach(([x, y, w]) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 2.6), matMarble);
    pad.position.set(x, y - 0.06, 0.8);
    pad.castShadow = true;
    world.add(pad);
  });
});
[[11.2, 1.9], [11.2, -0.3]].forEach(([x, z]) => {
  const h = (Y_LVL[2] + Y_LVL[3]) / 2;
  const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, h, 12), matBrass);
  pil.position.set(x, h / 2, z);
  world.add(pil);
});
STAIR.push([7.0, Y_LVL[3] + 0.1, 0.1]);

// One woman climbs, one person ahead and one behind, hand in hand
const TEAM_TIME = 15;
const team = new THREE.Group();
const members = [[-0.035, 0x0d7a68, 1.6], [0, 0xd97706, 1.9], [0.035, 0x0d7a68, 1.6]].map(([off, c, size]) => {
  const m = createPerson(c, size);
  team.add(m);
  return { m, off };
});
const arms = [0, 1].map(() => {
  const a = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), matJade);
  team.add(a);
  return a;
});
world.add(team);
const UP = new THREE.Vector3(0, 1, 0);
function climb(t) {
  const u = Math.min(1, ((t % (TEAM_TIME + 2)) / TEAM_TIME)) * 0.92 + 0.04;
  members.forEach(({ m, off }) => m.position.set(...pointOn(STAIR, u + off)));
  arms.forEach((a, i) => {
    const p = members[i].m.position.clone();
    const q = members[i + 1].m.position.clone();
    p.y += 0.6; q.y += 0.6;
    const d = q.clone().sub(p);
    a.scale.y = Math.max(0.01, d.length());
    a.position.copy(p).add(q).multiplyScalar(0.5);
    a.quaternion.setFromUnitVectors(UP, d.normalize());
  });
  return u < 0.2 ? 1 : u < 0.7 ? 2 : 3;
}

/* ==================== SPATIAL 3D CALLOUTS WITH FLOOR RANGES ==================== */
const PIN_LIST = [
  { key: "oldStairs", cls: "pin-danger", t: "stairs", pos: new THREE.Vector3(-5.4, 2.1, 1.3) },
  { key: "sh1", cls: "", t: "n1", pos: new THREE.Vector3(-3.4, 7.95, 0.6) },
  { key: "sh2", cls: "", t: "n2", pos: new THREE.Vector3(-1.1, 5.35, 0.9) },
  { key: "sh3", cls: "", t: "n3x", pos: new THREE.Vector3(0.9, 8.0, 0.6) },
  { key: "sh4", cls: "", t: "n4", pos: new THREE.Vector3(3.5, 8.0, 0.6) },
  { key: "sh5", cls: "", t: "n5", pos: new THREE.Vector3(6.3, 7.95, 0.6) },
  ...[1, 2, 3].map((i) => ({ key: "bf" + i, floor: i, cls: "pin-step", t: "bf" + i, pos: new THREE.Vector3(4.75, Y_LVL[i] + 0.32, 1.7) })),
  ...[1, 2, 3].map((i) => ({ key: "f" + i, cls: "pin-stage", t: "f" + i, pos: new THREE.Vector3([-7.3, -6.6, -4.9][i - 1], Y_LVL[i] + 0.35, 2.3) })),
  { key: "routeTeam", cls: "", t: "tmPin", pos: new THREE.Vector3(9.5, 7.0, 0.8) },
  { key: "f0", cls: "pin-floor", t: "f0t", pos: new THREE.Vector3(0.5, 0.42, 3.1) }
];

const pinsLayer = document.getElementById("pins-layer");
const pinEls = [];
PIN_LIST.forEach((p) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `pin-3d ${p.cls}`.trim();
  if (!/floor|step|stage/.test(p.cls)) {
    b.addEventListener("click", () => onPick(p.key));
  }
  pinsLayer.appendChild(b);
  pinEls.push({ def: p, el: b });
});

/* ==================== CAMERA & INTERACTION ==================== */
let theta = 0.09;
let phi = 1.24;
let radius = 26.5;
const target = new THREE.Vector3(1.9, 3.9, 0.2);

let gTheta = theta, gPhi = phi, gRadius = radius;
const gTarget = target.clone();

function focus(key) {
  activeKey = key;
  const on = shown(key);
  Object.entries(runners).forEach(([rk, q]) => { q.g.visible = q.who.visible = on.includes(rk); });
  team.visible = key === "all" || key === "routeTeam";
  startAt = clock.getElapsedTime();
  lastStep = 0;

  if (key === "all" || runners[key]) {
    gTarget.set(1.9, 3.9, 0.2);
    gRadius = 26.5;
    gPhi = 1.23;
    gTheta = 0.1;
  } else if (key === "routeTeam") {
    gTarget.set(7.4, 3.5, 0.2);
    gRadius = 17.5;
    gTheta = 0.16;
    gPhi = 1.25;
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
    sh.glassMat.opacity = (key === "all" || runners[key] || k === key) ? 0.38 : 0.14;
  });

  pinEls.forEach(({ def, el }) => {
    el.classList.toggle("active", def.key === key);
    el.classList.toggle("skip", Boolean(def.floor && ROUTES[key]?.floors && !ROUTES[key].floors.includes(def.floor)));
  });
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

function tick() {
  requestAnimationFrame(tick);
  const t = clock.getElapsedTime();

  if (autoSpin && !isDown) gTheta += 0.0022;
  theta += (gTheta - theta) * 0.08;
  phi += (gPhi - phi) * 0.08;
  radius += (gRadius - radius) * 0.08;
  target.lerp(gTarget, 0.08);

  const led = {};
  shown(activeKey).forEach((rk) => {
    const { cabins, step } = run(runners[rk], t - startAt);
    Object.assign(led, cabins);
    if (rk === activeKey && step !== lastStep) onStep(lastStep = step);
  });
  if (team.visible) {
    const step = climb(t - startAt);
    if (activeKey === "routeTeam" && step !== lastStep) onStep(lastStep = step);
  }
  chevrons.forEach(({ c, i }) => {
    const u = (t * 0.45 + i / 4) % 1;
    c.position.y = Y_LVL[1] + 0.4 + u * (Y_LVL[3] - Y_LVL[1]);
    c.material.opacity = 0.8 * Math.sin(Math.PI * u);
  });

  // Each cabin travels ONLY within its own shaft's floor range [yBottom .. yTop]!
  Object.entries(shafts).forEach(([k, sh]) => {
    const u = (Math.sin(t * 0.85 + sh.phase) + 1) * 0.5;
    const cy = led[k] ?? sh.yBottom + u * Math.max(0.2, sh.yTop - sh.yBottom);
    sh.cabin.position.y = cy;
    sh.person.visible = !(k in led);
    sh.sheave.rotation.x = cy * 1.6;

    const cabTop = cy + 0.92;
    const len = Math.max(0.12, sh.sheaveY - cabTop);
    sh.cables.forEach((cm) => {
      cm.scale.y = len;
      cm.position.y = cabTop + len * 0.5;
    });
  });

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
