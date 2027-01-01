// Generates the procedural hero .glb assets in public/models (no textures; materials only).
// Run: npm run models
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// GLTFExporter's binary path uses FileReader; Node has Blob but not FileReader.
if (!globalThis.FileReader) {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((b) => {
        this.result = b;
        this.onloadend?.();
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((b) => {
        this.result = `data:${blob.type};base64,${Buffer.from(b).toString("base64")}`;
        this.onloadend?.();
      });
    }
  };
}

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PI = Math.PI;

const S = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const N = (name, color, extra = {}) => {
  const m = S(color, extra);
  m.name = name;
  return m;
};

function mk(geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], name) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.scale.set(...scale);
  if (name) m.name = name;
  return m;
}
const box = (w, h, d, m, pos, rot, scale, name) =>
  mk(new THREE.BoxGeometry(w, h, d), m, pos, rot, scale, name);
const cyl = (rt, rb, h, seg, m, pos, rot, scale, name) =>
  mk(new THREE.CylinderGeometry(rt, rb, h, seg), m, pos, rot, scale, name);
const sphere = (r, m, pos, rot, scale, name, seg = [14, 10]) =>
  mk(new THREE.SphereGeometry(r, seg[0], seg[1]), m, pos, rot, scale, name);
const cone = (r, h, seg, m, pos, rot, scale, name) =>
  mk(new THREE.ConeGeometry(r, h, seg), m, pos, rot, scale, name);
const torus = (r, t, rs, ts, arc, m, pos, rot, scale, name) =>
  mk(new THREE.TorusGeometry(r, t, rs, ts, arc), m, pos, rot, scale, name);

function grp(name, ...children) {
  const g = new THREE.Group();
  if (name) g.name = name;
  for (const c of children.flat(Infinity)) if (c) g.add(c);
  return g;
}

function grpAt(name, pos, rot = [0, 0, 0], ...children) {
  const g = grp(name, ...children);
  g.position.set(...pos);
  g.rotation.set(...rot);
  return g;
}

// ---------------------------------------------------------------------------
// Cyber: interactive hero drone (body local coords; outer group animates bob/spin)
function buildDrone() {
  const shell = S("#33445f", { emissive: "#122a40", emissiveIntensity: 0.8, metalness: 0.6, roughness: 0.35 });
  const eye = S("#7fe9ff", { emissive: "#39d5ff", emissiveIntensity: 2 });
  const arm = S("#242b3a", { metalness: 0.6, roughness: 0.4 });
  const neon = S("#5ee7ff", { emissive: "#30c8ff", emissiveIntensity: 1.6 });
  const root = grp("drone");
  root.add(box(0.55, 0.22, 0.55, shell, [0, 0, 0]));
  root.add(sphere(0.085, eye, [0, 0.02, 0.28]));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * PI * 2 + PI / 4;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const rotor = grp(`rotor-${i}`);
    rotor.position.set(dx * 0.5, 0.06, dz * 0.5);
    rotor.add(box(0.4, 0.04, 0.06, arm, [0, 0, 0], [0, -a, 0]));
    rotor.add(torus(0.16, 0.022, 6, 18, PI * 2, neon, [0, 0, 0], [PI / 2, 0, 0]));
    root.add(rotor);
  }
  return root;
}

// ---------------------------------------------------------------------------
// Cyber: advertising airship hull (banner planes stay in scene with canvas text texture)
function buildAirship() {
  const hull = S("#5a6478", { metalness: 0.45, roughness: 0.55 });
  const neon = S("#3fe0ff", { emissive: "#3fe0ff", emissiveIntensity: 1.4 });
  const dark = S("#2d3648", { metalness: 0.5, roughness: 0.5 });
  const gondola = S("#1a2230", { metalness: 0.6, roughness: 0.4 });
  const strut = S("#8894aa", { metalness: 0.6, roughness: 0.4 });
  const root = grp("airship");
  root.add(sphere(1, hull, [0, 0, 0], [0, 0, 0], [5.2, 2.1, 2.5], "envelope", [24, 16]));
  root.add(torus(2.52, 0.06, 8, 36, PI * 2, neon, [0, 0, 0.02], [PI / 2, 0, 0]));
  for (const s of [-1, 1]) {
    root.add(box(1.4, 0.12, 1.8, dark, [-4.7, 0, s * 0.7], [s * 0.35, 0, 0]));
  }
  root.add(box(1.2, 1.5, 0.12, dark, [-4.8, 0.8, 0]));
  root.add(box(1.8, 0.5, 0.8, gondola, [0, -2.1, 0]));
  for (const x of [-2.8, 2.8]) {
    root.add(cyl(0.025, 0.025, 1.3, 6, strut, [x, -2.65, 0]));
  }
  return root;
}

// ---------------------------------------------------------------------------
// Medieval: armor & helm display (local coords inside its Interactive group)
function buildArmor() {
  const gold = S("#a8853f", { metalness: 0.8, roughness: 0.4 });
  const leather = S("#5a3a22", { roughness: 0.85 });
  const steel = S("#8e959c", { metalness: 0.75, roughness: 0.5 });
  const darkSteel = S("#26282c", { metalness: 0.85, roughness: 0.38 });
  const midSteel = S("#2c2e33", { metalness: 0.85, roughness: 0.4 });
  const trim = S("#3a3c40", { metalness: 0.8, roughness: 0.45 });
  const nasal = S("#565a60", { metalness: 0.8, roughness: 0.4 });
  const root = grp("armor");

  root.add(cyl(0.06, 0.06, 0.7, 8, S("#2a1c12", { roughness: 0.9 }), [0, 0.35, 0], [0, 0, 0], [1, 1, 1], "stand"));
  root.add(box(0.62, 0.78, 0.36, steel, [0, 1.22, 0], [0, 0, 0], [1, 1, 1], "torso"));
  root.add(cone(0.4, 0.62, 12, S("#46632a", { roughness: 0.95, side: THREE.DoubleSide }), [0, 0.52, 0]));
  root.add(box(0.66, 0.11, 0.4, leather, [0, 0.82, 0]));
  root.add(box(0.12, 0.1, 0.03, gold, [0, 0.82, 0.21]));

  for (const s of [-1, 1]) {
    root.add(cyl(0.12, 0.11, 0.62, 10, S("#50702f", { roughness: 0.95 }), [s * 0.44, 1.3, 0], [0, 0, s * 0.12]));
    root.add(cyl(0.105, 0.09, 0.4, 10, steel, [s * 0.5, 0.86, 0.04]));
    root.add(sphere(0.24, leather, [s * 0.42, 1.66, 0], [0, 0, 0], [1, 0.55, 1.1]));
    root.add(box(0.08, 0.86, 0.025, leather, [0, 1.28, 0.185], [0, 0, s * 0.65]));
  }
  root.add(sphere(0.075, S("#b7bcc2", { metalness: 0.8, roughness: 0.35 }), [0, 1.28, 0.2]));

  const helm = grp("helm");
  helm.position.set(0, 1.95, 0);
  helm.add(sphere(0.26, darkSteel, [0, 0, 0], [0, 0, 0], [1, 1.12, 1.05], undefined, [18, 14]));
  helm.add(box(0.4, 0.34, 0.24, midSteel, [0, -0.06, 0.12]));
  helm.add(box(0.34, 0.045, 0.02, S("#020203", { roughness: 1 }), [0, 0, 0.245]));
  helm.add(cone(0.05, 0.28, 6, trim, [0, 0.22, 0.06]));
  helm.add(box(0.05, 0.34, 0.03, nasal, [0, -0.13, 0.25]));
  root.add(helm);
  return root;
}

// ---------------------------------------------------------------------------
// Ancient Ruins: Greek statue variants (local coords; pedestal at origin)
function buildStatue(damage) {
  const marble = S("#d9d5c8", { roughness: 0.55, metalness: 0.05 });
  const hair = S("#c8c3b4", { roughness: 0.65 });
  const base = S("#a9a294", { roughness: 0.95 });
  const cap = S("#b5aea0", { roughness: 0.95 });
  const crack = S("#2a2620", { roughness: 1 });
  const root = grp(`statue-${damage}`);

  root.add(box(1.0, 0.5, 1.0, base, [0, 0.25, 0]));
  root.add(box(1.15, 0.12, 1.15, cap, [0, 0.56, 0]));
  root.add(cyl(0.27, 0.46, 1.45, 16, marble, [0, 1.3, 0]));
  root.add(cyl(0.3, 0.27, 0.55, 14, marble, [0, 2.2, 0]));
  root.add(sphere(0.3, marble, [0, 2.45, 0], [0, 0, 0], [1.25, 0.6, 0.85], undefined, [16, 12]));
  root.add(cyl(0.085, 0.09, 0.8, 10, marble, [-0.4, 2.12, 0.05], [0.35, 0, -0.25]));

  if (damage === "arm") {
    root.add(cyl(0.09, 0.075, 0.26, 10, marble, [0.37, 2.34, 0.06], [0.1, 0, 0.35]));
    const forearm = grp("fallen-forearm");
    forearm.position.set(0.62, 0.14, 0.5);
    forearm.rotation.set(PI / 2, 0, 0.7);
    forearm.add(cyl(0.07, 0.085, 0.62, 10, marble, [0, 0, 0]));
    forearm.add(sphere(0.085, marble, [0, -0.38, 0], [0, 0, 0], [1, 1, 1], undefined, [10, 8]));
    root.add(forearm);
  } else {
    root.add(cyl(0.085, 0.09, 0.8, 10, marble, [0.4, 2.05, 0.12], [-0.5, 0, 0.3]));
  }

  if (damage !== "headless") {
    root.add(cyl(0.1, 0.12, 0.18, 10, marble, [0, 2.72, 0]));
    root.add(sphere(0.21, marble, [0, 2.95, 0], [0, 0, 0], [1, 1, 1], undefined, [18, 14]));
    root.add(sphere(0.215, hair, [0, 3.03, -0.03], [0, 0, 0], [1.08, 0.85, 1.08], undefined, [16, 12]));
    root.add(cone(0.045, 0.14, 6, marble, [0, 2.92, 0.17]));
  } else {
    root.add(cyl(0.09, 0.12, 0.14, 7, marble, [0, 2.7, 0]));
    root.add(cone(0.07, 0.14, 5, marble, [0.03, 2.78, 0.02], [0.2, 0, 0.35]));
    const head = grp("fallen-head");
    head.position.set(0.68, 0.21, 0.42);
    head.rotation.set(0.5, 0.7, 1.25);
    head.add(sphere(0.21, marble, [0, 0, 0], [0, 0, 0], [1, 1, 1], undefined, [16, 12]));
    head.add(sphere(0.215, hair, [0, 0.08, -0.03], [0, 0, 0], [1.08, 0.85, 1.08], undefined, [14, 10]));
    root.add(head);
  }

  if (damage === "cracked") {
    root.add(box(0.035, 0.72, 0.03, crack, [0.1, 1.85, 0.28], [0, 0, 0.55]));
    root.add(box(0.03, 0.5, 0.03, crack, [-0.17, 1.3, 0.34], [0, 0, -0.35]));
    root.add(sphere(0.2, marble, [0.5, 1.66, 0.02], [0, 0, 0], [0.8, 0.45, 0.8], undefined, [12, 8]));
    root.add(box(0.26, 0.16, 0.2, base, [0.7, 0.08, 0.5], [0.3, 0.6, 0.4]));
  }
  return root;
}

// ---------------------------------------------------------------------------
// Dream: bookshelf frame + packed dummy books (same packing as DreamWorld)
const seeded = (n) => {
  const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const BOOK_PALETTE = [
  "#5b4a3a", "#3a4c5a", "#6a4a3a", "#4a5a3a", "#7a3b32", "#31556e",
  "#8a6b2f", "#4f6b3a", "#5a4632", "#3d4c55", "#6b3f52", "#465a6b",
];
function packBooks() {
  const out = [];
  const rows = [
    [0.79, 0.56, 0],
    [1.46, 0.5, 1],
    [2.03, 0.33, 2],
  ];
  let n = 1;
  for (const [cy, maxH, row] of rows) {
    let x = -1.25;
    while (x < 1.25) {
      const w = 0.11 + seeded(n++) * 0.07;
      const cx = x + w / 2;
      const blocked =
        (row === 0 && (Math.abs(cx + 0.45) < 0.27 || Math.abs(cx - 0.45) < 0.27)) ||
        (row === 1 && (Math.abs(cx + 0.75) < 0.25 || Math.abs(cx + 0.25) < 0.25));
      if (!blocked) {
        const h = maxH * (0.74 + seeded(n++) * 0.24);
        out.push({
          x: cx,
          y: cy - (maxH - h) / 2 - 0.02,
          h,
          w,
          d: 0.28 + seeded(n++) * 0.1,
          c: BOOK_PALETTE[Math.floor(seeded(n++) * BOOK_PALETTE.length)],
          lean: seeded(n++) > 0.86 ? (seeded(n++) > 0.5 ? 0.13 : -0.13) : 0,
        });
      }
      x += w + 0.018 + seeded(n++) * 0.02;
    }
  }
  return out;
}
function buildBookshelf() {
  const wood = S("#5a3f26", { roughness: 0.9 });
  const root = grp("bookshelf");
  root.add(box(3.0, 0.14, 0.58, wood, [0, 0.22, 0]));
  root.add(box(3.0, 0.16, 0.62, wood, [0, 2.3, 0]));
  for (const x of [-1.36, 1.36]) root.add(box(0.14, 2.1, 0.55, wood, [x, 1.25, 0]));
  root.add(box(2.7, 2.0, 0.05, S("#4a3420", { roughness: 0.95 }), [0, 1.25, -0.26]));
  for (const y of [0.45, 1.15, 1.8]) root.add(box(2.66, 0.08, 0.5, wood, [0, y, 0]));

  const mats = new Map(BOOK_PALETTE.map((c) => [c, S(c, { roughness: 0.9 })]));
  const packed = grp("packed-books");
  for (const p of packBooks()) {
    packed.add(box(p.w, p.h, p.d, mats.get(p.c), [p.x, p.y, -0.04], [0, 0, p.lean]));
  }
  root.add(packed);
  return root;
}

// Dream: interactive flip-book rig (cover/pages are animated by node name in FlipBook)
function buildBook() {
  const cover = S("#ffffff", { roughness: 0.85 });
  cover.name = "book-cover";
  const pages = S("#e8dfc8", { roughness: 0.95 });
  const plate = S("#e6d8a8", { roughness: 0.75 });

  const body = grp("body");
  body.add(box(0.35, 0.5, 0.03, cover, [0, 0, -0.035]));
  body.add(box(0.035, 0.5, 0.1, cover, [-0.155, 0, 0.01]));
  body.add(box(0.3, 0.45, 0.055, pages, [0.012, 0, 0.005]));

  const front = grp("cover");
  front.position.set(-0.155, 0, 0.05);
  front.add(box(0.33, 0.49, 0.025, cover, [0.16, 0, 0]));
  front.add(box(0.18, 0.075, 0.01, plate, [0.16, 0.06, 0.017]));
  body.add(front);

  for (let i = 0; i < 3; i++) {
    const page = grp(`page${i}`);
    page.position.set(-0.155, 0, 0.025 + i * 0.006);
    page.add(box(0.29, 0.44, 0.008, pages, [0.145, 0, 0]));
    body.add(page);
  }
  return grp("book", body);
}

// ---------------------------------------------------------------------------
// Prehistoric: skull + ribcage with animal skull
const BONE_COLOR = "#d8cfb8";
function buildSkull() {
  const bone = S(BONE_COLOR, { roughness: 0.9 });
  const face = S("#cfc5ac", { roughness: 0.9 });
  const jaw = S("#c4b99f", { roughness: 0.9 });
  const dark = S("#14100b", { roughness: 1 });
  const root = grp("skull");
  root.add(sphere(0.27, bone, [0, 0.34, 0], [0, 0, 0], [0.9, 1, 1.05], undefined, [18, 14]));
  root.add(box(0.3, 0.26, 0.3, face, [0, 0.13, 0.08]));
  root.add(box(0.26, 0.1, 0.26, jaw, [0, 0.02, 0.12]));
  for (const x of [-0.11, 0.11]) {
    root.add(sphere(0.065, dark, [x, 0.2, 0.23], [0, 0, 0], [1, 1, 1], undefined, [10, 10]));
  }
  root.add(cone(0.04, 0.09, 3, dark, [0, 0.11, 0.24]));
  root.add(box(0.2, 0.025, 0.01, S("#e8e0cc", { roughness: 0.8 }), [0, 0.03, 0.255]));
  return root;
}

function buildRibcage() {
  const bone = S(BONE_COLOR, { roughness: 0.9 });
  const tusk = S("#e6dcc3", { roughness: 0.85 });
  const dark = S("#14100b", { roughness: 1 });
  const root = grp("ribcage");
  const ribsZ = [-5.3, -5.75, -6.2, -6.65, -7.1, -7.55];

  ribsZ.forEach((z, i) => {
    root.add(
      torus(0.95, 0.065, 8, 20, PI, bone, [1.65, 0.06, z], [0, 0, 0], [0.72, 1.2 - i * 0.04, 1]),
    );
  });
  root.add(cyl(0.085, 0.085, 2.8, 10, bone, [1.65, 1.17, -6.42], [PI / 2, 0, 0]));
  for (const z of ribsZ) {
    root.add(sphere(0.12, bone, [1.65, 1.13, z], [0, 0, 0], [1, 1, 1], undefined, [10, 8]));
  }

  const animal = grp("animal-skull");
  animal.position.set(1.62, 0.16, -4.55);
  animal.rotation.set(0.1, 0.35, 0.15);
  animal.add(sphere(0.27, bone, [0, 0.14, 0], [0, 0, 0], [0.85, 0.75, 1.1], undefined, [14, 10]));
  animal.add(sphere(0.19, bone, [0, 0.07, 0.33], [0, 0, 0], [0.62, 0.52, 1.2], undefined, [12, 8]));
  for (const x of [-0.14, 0.14]) {
    animal.add(sphere(0.05, dark, [x, 0.15, 0.24], [0, 0, 0], [1, 1, 1], undefined, [8, 8]));
  }
  for (const s of [-1, 1]) {
    animal.add(cone(0.065, 0.48, 7, bone, [s * 0.25, 0.3, 0.02], [0, 0, s * -0.85]));
    animal.add(cone(0.035, 0.24, 6, tusk, [s * 0.1, -0.02, 0.45], [0.5, 0, s * 0.15]));
  }
  root.add(animal);
  return root;
}

// ---------------------------------------------------------------------------
// Medieval: inn room props (local coords inside their scene groups)
function buildBed() {
  const plank = N("wood-plank", "#ffffff", { roughness: 0.9 });
  const root = grp("bed");
  root.add(box(1.5, 0.3, 2.4, plank, [0, 0.28, 0]));
  root.add(box(1.36, 0.3, 2.25, S("#b8ab90", { roughness: 1 }), [0, 0.58, 0]));
  root.add(box(1.38, 0.08, 1.55, S("#5c2f28", { roughness: 1 }), [0, 0.72, 0.32]));
  root.add(box(0.9, 0.18, 0.45, S("#d8cfb8", { roughness: 1 }), [0, 0.83, -0.82]));
  root.add(box(1.5, 1.45, 0.12, plank, [0, 0.95, -1.22]));
  root.add(box(1.5, 0.55, 0.12, plank, [0, 0.45, 1.18]));
  return root;
}

function buildWardrobe() {
  const plank = N("wood-plank", "#ffffff", { roughness: 0.9 });
  const root = grp("wardrobe");
  root.add(box(1.8, 2.6, 0.12, plank, [0, 1.3, -0.34]));
  for (const x of [-0.88, 0.88]) root.add(box(0.12, 2.6, 0.75, plank, [x, 1.3, 0]));
  root.add(box(1.9, 0.14, 0.8, plank, [0, 2.62, 0]));
  for (const x of [-1.0, 1.0]) root.add(box(0.08, 2.45, 0.7, plank, [x, 1.3, 0.02]));
  return root;
}

function buildWeaponsTable() {
  const tableWood = N("wood-table", "#ffffff", { roughness: 0.9 });
  const plank = N("wood-plank", "#ffffff", { roughness: 0.9 });
  const gold = S("#a8853f", { metalness: 0.8, roughness: 0.4 });
  const leather = S("#5a3a22", { roughness: 0.85 });
  const root = grp("weapons-table");

  root.add(box(1.9, 0.1, 0.82, tableWood, [0, 0.9, 0]));
  for (const [x, z] of [[-0.82, -0.3], [0.82, -0.3], [-0.82, 0.3], [0.82, 0.3]]) {
    root.add(box(0.1, 0.9, 0.1, plank, [x, 0.45, z]));
  }
  root.add(box(1.66, 0.08, 0.07, plank, [0, 0.28, 0.3]));

  root.add(
    grpAt(
      "sword",
      [-0.6, 0.99, 0.12],
      [0, 0.08, 0],
      box(0.72, 0.035, 0.09, S("#c8ccd0", { metalness: 0.85, roughness: 0.3 }), [0.32, 0, 0]),
      box(0.06, 0.055, 0.28, gold, [0.04, 0, 0]),
      cyl(0.035, 0.035, 0.26, 8, leather, [-0.12, 0, 0], [0, 0, PI / 2]),
      sphere(0.06, gold, [-0.28, 0, 0]),
    ),
  );
  root.add(
    grpAt(
      "knife",
      [-0.28, 0.985, -0.24],
      [0, -0.15, 0],
      box(0.34, 0.03, 0.065, S("#cfd3d7", { metalness: 0.85, roughness: 0.3 }), [0.18, 0, 0]),
      cyl(0.04, 0.045, 0.18, 8, S("#3f2a1a", { roughness: 0.9 }), [-0.08, 0, 0], [0, 0, PI / 2]),
      sphere(0.045, gold, [-0.18, 0, 0], [0, 0, 0], [1, 1, 1], undefined, [8, 8]),
    ),
  );
  root.add(
    grpAt(
      "axe",
      [0.32, 0.99, -0.02],
      [0, 0.12, 0],
      cyl(0.035, 0.042, 0.72, 8, S("#4a3320", { roughness: 0.9 }), [0, 0, 0], [PI / 2, 0, 0]),
      box(0.32, 0.085, 0.2, S("#8a9096", { metalness: 0.8, roughness: 0.4 }), [0.09, 0, 0.33]),
      box(0.06, 0.1, 0.26, S("#c8ccd0", { metalness: 0.9, roughness: 0.25 }), [0.26, 0, 0.33]),
      sphere(0.05, S("#5a3a22", { roughness: 0.9 }), [0, 0, -0.38], [0, 0, 0], [1, 1, 1], undefined, [8, 8]),
    ),
  );
  root.add(
    grpAt(
      "shield",
      [0.66, 1.28, -0.26],
      [0, 0, 0],
      cyl(0.36, 0.36, 0.07, 24, S("#5b4226", { roughness: 0.85 }), [0, 0, 0], [PI / 2, 0, 0]),
      sphere(0.1, S("#8d7a4a", { metalness: 0.6, roughness: 0.5 }), [0, 0, 0.07], [0, 0, 0], [1, 1, 1], undefined, [12, 12]),
      torus(0.32, 0.025, 8, 24, PI * 2, S("#3f3a33", { metalness: 0.7, roughness: 0.5 }), [0, 0, 0.05], [PI / 2, 0, 0]),
    ),
  );
  return root;
}

function buildMedievalDoor() {
  const doorWood = N("wood-door", "#ffffff", { roughness: 0.95 });
  const frame = S("#3a342c", { roughness: 0.95 });
  const root = grp("medieval-door");
  root.add(box(1.45, 2.7, 0.14, doorWood, [0, 0, 0]));
  for (const x of [-0.74, 0.74]) root.add(box(0.2, 2.95, 0.24, frame, [x, 0.06, 0]));
  root.add(box(1.68, 0.24, 0.24, frame, [0, 1.42, 0]));
  for (const y of [-0.85, 0.85]) {
    root.add(box(1.4, 0.09, 0.02, S("#2b2b2d", { metalness: 0.7, roughness: 0.5 }), [0, y, 0.08]));
  }
  root.add(sphere(0.07, S("#7e6a3d", { metalness: 0.7, roughness: 0.45 }), [0.46, 0, 0.11]));
  root.add(
    box(
      1.3,
      0.04,
      0.04,
      S("#ffd9a0", { emissive: "#ffd9a0", emissiveIntensity: 0.9 }),
      [0, -1.33, 0.1],
    ),
  );
  return root;
}

// ---------------------------------------------------------------------------
// Ancient Ruins: brazier, altar, column, portal frame (textures applied at runtime)
function buildBrazier() {
  const root = grp("brazier");
  root.add(cyl(0.32, 0.4, 0.24, 10, S("#4d463d", { roughness: 0.95 }), [0, 0.12, 0]));
  root.add(cyl(0.08, 0.12, 1.0, 10, S("#5c5348", { roughness: 0.9 }), [0, 0.65, 0]));
  root.add(cyl(0.4, 0.24, 0.3, 14, S("#6a5f50", { metalness: 0.4, roughness: 0.7 }), [0, 1.22, 0]));
  root.add(
    cone(0.24, 0.5, 8, S("#ffb15c", { emissive: "#ff8a2e", emissiveIntensity: 1.6 }), [0, 1.5, 0]),
  );
  return root;
}

function buildAltar() {
  const root = grp("altar");
  root.add(box(2.5, 0.28, 1.8, N("altar-step1", "#aaa08d", { roughness: 0.95 }), [0, 0.14, 0]));
  root.add(box(2.1, 0.3, 1.4, N("altar-step2", "#b8ae9b", { roughness: 0.95 }), [0, 0.42, 0]));
  root.add(box(1.7, 0.6, 1.05, N("altar-step3", "#b2a895", { roughness: 0.95 }), [0, 0.86, 0]));
  root.add(box(1.98, 0.16, 1.3, S("#a59b88", { roughness: 0.95 }), [0, 1.22, 0]));
  root.add(box(1.5, 0.08, 0.03, S("#c2a262", { metalness: 0.55, roughness: 0.45 }), [0, 0.88, 0.53]));
  root.add(cyl(0.42, 0.24, 0.3, 14, S("#6a5f50", { metalness: 0.4, roughness: 0.7 }), [0, 1.44, 0]));
  root.add(
    cone(0.25, 0.52, 8, S("#ffb15c", { emissive: "#ff8a2e", emissiveIntensity: 1.7 }), [0, 1.72, 0]),
  );
  return root;
}

function buildColumn() {
  const root = grp("column");
  root.add(box(1.0, 0.32, 1.0, S("#8f8778", { roughness: 1 }), [0, 0.16, 0]));
  root.add(
    cyl(0.36, 0.43, 7.3, 14, N("stone-column", "#b8ae9c", { roughness: 0.95 }), [0, 3.97, 0]),
  );
  root.add(box(0.98, 0.28, 0.98, S("#a79d8b", { roughness: 0.95 }), [0, 7.72, 0]));
  return root;
}

function buildPortalFrame() {
  const root = grp("portal-frame");
  root.add(box(0.5, 2.9, 0.55, N("portal-pillar-left", "#9c9586", { roughness: 1 }), [-0.95, 1.3, 0]));
  root.add(
    box(0.5, 2.4, 0.55, N("portal-pillar-right", "#928c7e", { roughness: 1 }), [0.95, 1.05, 0], [0, 0, 0.02]),
  );
  root.add(
    box(1.9, 0.5, 0.55, N("portal-lintel", "#9c9586", { roughness: 1 }), [-0.25, 2.85, 0], [0, 0, 0.035]),
  );
  root.add(
    box(
      0.7,
      0.45,
      0.5,
      N("portal-chunk", "#8a8375", { roughness: 1 }),
      [0.72, 0.22, 0.55],
      [0.3, 0.5, 0.4],
    ),
  );
  return root;
}

// ---------------------------------------------------------------------------
// Cyber: decorative drones (shared model, tinted per instance) + static cars + exit manhole
function buildDecorDrone() {
  const shell = N("drone-shell", "#1c2230", { metalness: 0.7, roughness: 0.35 });
  const eye = N("drone-neon-eye", "#5ee7ff", { emissive: "#5ee7ff", emissiveIntensity: 1.8 });
  const ring = N("drone-neon-ring", "#5ee7ff", { emissive: "#5ee7ff", emissiveIntensity: 1.2 });
  const root = grp("decor-drone");
  root.add(box(0.5, 0.2, 0.5, shell, [0, 0, 0]));
  root.add(sphere(0.075, eye, [0, 0.02, 0.26], [0, 0, 0], [1, 1, 1], undefined, [10, 10]));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * PI * 2 + PI / 4;
    root.add(torus(0.15, 0.02, 6, 16, PI * 2, ring, [Math.cos(a) * 0.42, 0.08, Math.sin(a) * 0.42]));
  }
  return root;
}

function buildCar() {
  const paint = N("car-paint", "#8f2c3a", { metalness: 0.5, roughness: 0.4 });
  const glass = S("#0c1220", { metalness: 0.4, roughness: 0.25 });
  const tire = S("#0d0f14", { roughness: 0.8 });
  const head = S("#fff3cf", { emissive: "#ffe7a8", emissiveIntensity: 1.5 });
  const tail = S("#ff3a5e", { emissive: "#ff2d55", emissiveIntensity: 1.4 });
  const root = grp("car");
  root.add(box(1.85, 0.55, 4.1, paint, [0, 0.5, 0]));
  root.add(box(1.6, 0.5, 2.1, glass, [0, 0.95, -0.15]));
  for (const [x, z] of [[-0.92, 1.3], [0.92, 1.3], [-0.92, -1.3], [0.92, -1.3]]) {
    root.add(cyl(0.32, 0.32, 0.18, 14, tire, [x, 0.32, z], [0, 0, PI / 2]));
  }
  for (const x of [-0.55, 0.55]) {
    root.add(box(0.35, 0.14, 0.04, head, [x, 0.52, -2.07]));
    root.add(box(0.35, 0.12, 0.04, tail, [x, 0.52, 2.07]));
  }
  return root;
}

function buildManhole() {
  const plate = S("#232a36", { metalness: 0.8, roughness: 0.38 });
  const rim = S("#3c4658", { metalness: 0.85, roughness: 0.35 });
  const cyan = S("#5ce6ff", { emissive: "#2bcfff", emissiveIntensity: 1.5 });
  const spoke = S("#4a5568", { metalness: 0.7, roughness: 0.4 });
  const bolt = S("#7a879c", { metalness: 0.8, roughness: 0.35 });
  const core = S("#5ce6ff", { emissive: "#2bcfff", emissiveIntensity: 2 });
  const root = grp("manhole");
  root.add(mk(new THREE.CircleGeometry(0.88, 40), plate, [0, 0, 0], [-PI / 2, 0, 0]));
  root.add(mk(new THREE.RingGeometry(0.78, 0.88, 40), rim, [0, 0.012, 0], [-PI / 2, 0, 0]));
  for (const r of [0.68, 0.44, 0.2]) {
    root.add(mk(new THREE.RingGeometry(r, r + 0.045, 40), cyan, [0, 0.015, 0], [-PI / 2, 0, 0]));
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2;
    root.add(
      box(0.035, 0.008, 0.19, spoke, [Math.sin(a) * 0.56, 0.014, Math.cos(a) * 0.56], [0, a, 0]),
    );
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2 + PI / 8;
    root.add(cyl(0.035, 0.035, 0.02, 6, bolt, [Math.sin(a) * 0.73, 0.018, Math.cos(a) * 0.73]));
  }
  root.add(mk(new THREE.CircleGeometry(0.16, 20), core, [0, 0.02, 0], [-PI / 2, 0, 0]));
  return root;
}

// Dream: cloud (base size; scene scales/reuses it) + white exit door
function buildCloud() {
  const puff = S("#f8fbfd", { emissive: "#b9cfe2", emissiveIntensity: 0.28, roughness: 1 });
  const root = grp("cloud");
  for (let i = 0; i < 5; i++) {
    const s = 1.5 + seeded(i * 3) * 1.2;
    root.add(
      sphere(1, puff, [(i - 2) * 2.4, Math.sin(i * 2.1) * 0.45, Math.cos(i * 1.7) * 1.1], [0, 0, 0], [s, s * 0.5, s * 0.78], undefined, [14, 10]),
    );
  }
  return root;
}

function buildDoor() {
  const white = S("#f2f0e9", { roughness: 0.65 });
  const panel = S("#e2dfd5", { roughness: 0.8 });
  const trim = S("#dcd8cc", { roughness: 0.7 });
  const knob = S("#c9b46e", { metalness: 0.7, roughness: 0.4 });
  const glow = S("#fff3d8", { emissive: "#fff3d8", emissiveIntensity: 0.9 });
  const root = grp("door");
  root.add(box(1.5, 2.9, 0.18, white, [0, 1.45, 0]));
  for (const [x, y] of [[-0.33, 1.88], [0.33, 1.88], [-0.33, 1.0], [0.33, 1.0]]) {
    root.add(box(0.52, 0.66, 0.03, panel, [x, y, 0.1]));
  }
  for (const x of [-0.77, 0.77]) root.add(box(0.14, 3.1, 0.26, trim, [x, 1.45, 0]));
  root.add(box(1.72, 0.18, 0.26, trim, [0, 2.98, 0]));
  root.add(sphere(0.06, knob, [0.42, 1.4, 0.11], [0, 0, 0], [1, 1, 1], undefined, [10, 10]));
  root.add(mk(new THREE.PlaneGeometry(1.1, 0.1), glow, [0, 0.03, 0.35], [-PI / 2, 0, 0]));
  return root;
}

// Prehistoric: cave shell (tunnel, floor, rocks) + stone slab + loose bone
function buildCaveShell() {
  const shellGeo = new THREE.CylinderGeometry(3.1, 3.1, 17, 36, 10, true);
  const pos = shellGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const f =
      1 +
      0.035 * Math.sin(ang * 5 + y * 1.9) +
      0.025 * Math.sin(ang * 9 - y * 2.7) +
      0.02 * Math.sin(y * 4.1 + ang * 2);
    pos.setX(i, x * f);
    pos.setZ(i, z * f);
  }
  shellGeo.computeVertexNormals();
  const flat = shellGeo.toNonIndexed();
  flat.computeVertexNormals();

  const root = grp("cave-shell");
  root.add(
    mk(flat, N("cave-wall", "#b7a086", { roughness: 1, side: THREE.DoubleSide }), [0, 2.55, -3], [PI / 2, 0, 0], [1.2, 1, 0.85]),
  );
  root.add(mk(new THREE.PlaneGeometry(8.2, 19), N("cave-floor", "#8b7660", { roughness: 1 }), [0, 0.01, -3], [-PI / 2, 0, 0]));
  root.add(mk(new THREE.PlaneGeometry(2.4, 18.5), S("#5c4833", { roughness: 1 }), [0, 0.02, -3], [-PI / 2, 0, 0]));

  const stalactite = N("cave-stalactite", "#8a7562", { roughness: 1 });
  for (const [x, y, z, h] of [
    [-2.4, 4.45, -1.4, 1.1],
    [2.1, 4.45, -4.6, 1.0],
    [-1.0, 4.55, -7.6, 1.15],
    [2.5, 4.55, -8.8, 0.9],
  ]) {
    root.add(cone(0.28, h, 7, stalactite, [x, y, z], [PI, 0, 0]));
  }
  const boulder = N("cave-boulder", "#7d6a57", { roughness: 1 });
  const floorRocks = [
    [-3.0, 0.38, 0.6, 0.8],
    [2.9, 0.45, 0.4, 0.95],
    [-2.9, 0.4, -3.6, 0.85],
    [-2.6, 0.34, -8.6, 0.7],
  ];
  floorRocks.forEach(([x, y, z, s], i) => {
    root.add(mk(new THREE.DodecahedronGeometry(0.8, 0), boulder, [x, y, z], [i, i * 0.7, 0], [s, s * 0.7, s]));
  });
  const endRock = N("cave-end-rock", "#7a6755", { roughness: 1 });
  const endRocks = [
    [-2.2, 1.2, -10.75, 1.85],
    [-0.8, 0.85, -10.55, 1.45],
    [0.9, 1.3, -10.65, 1.75],
    [2.3, 1.05, -10.8, 1.55],
    [-1.65, 2.75, -10.85, 1.55],
    [0.15, 2.65, -10.7, 1.85],
    [1.75, 2.55, -10.9, 1.4],
    [0, 0.45, -10.5, 1.25],
    [0.35, 3.75, -10.75, 1.35],
  ];
  endRocks.forEach(([x, y, z, s], i) => {
    root.add(
      mk(new THREE.DodecahedronGeometry(s, 0), endRock, [x, y, z], [i * 0.7, i * 0.5, i * 0.9]),
    );
  });
  return root;
}

function buildSlab() {
  return grp("slab", box(1.8, 0.36, 1.1, N("slab-rock", "#7a6a58", { roughness: 1 }), [0, 0.18, 0]));
}

function buildBone() {
  return grp("bone", cyl(0.045, 0.03, 0.72, 8, N("bone", BONE_COLOR, { roughness: 0.9 })));
}

// ---------------------------------------------------------------------------
// Circus Exterior: abandoned fairground props (local coords inside their scene groups)
const RUST = { metalness: 0.55, roughness: 0.7 };
const FADED_GOLD = { metalness: 0.55, roughness: 0.6 };
const DARK_IRON = { metalness: 0.45, roughness: 0.75 };

function buildFerrisWheel() {
  const R = 4.9;
  const spokes = 12;
  const rust = S("#5a3a2a", RUST);
  const gold = S("#9a7c42", FADED_GOLD);
  const iron = S("#1e1d1b", DARK_IRON);
  const root = grp("ferris-wheel");
  for (const s of [-1, 1]) {
    for (const dz of [-0.22, 0.22]) {
      root.add(cyl(0.1, 0.15, 5.7, 8, rust, [s * 1.15, -2.55, dz], [0, 0, s * 0.42]));
    }
  }
  root.add(box(4.6, 0.2, 0.75, S("#2a231d", { roughness: 0.95 }), [0, -3.9, 0]));
  root.add(torus(R, 0.09, 8, 56, PI * 2, gold));
  root.add(torus(R - 0.45, 0.055, 8, 56, PI * 2, rust));
  root.add(cyl(0.42, 0.42, 0.62, 14, iron, [0, 0, 0], [PI / 2, 0, 0]));
  const missing = new Set([3, 7, 10]);
  for (let i = 0; i < spokes; i++) {
    if (missing.has(i)) continue;
    const a = (i / spokes) * PI * 2;
    root.add(
      cyl(0.035, 0.035, R - 0.3, 6, rust, [Math.sin(a) * (R / 2 - 0.1), Math.cos(a) * (R / 2 - 0.1), 0], [0, 0, -a]),
    );
  }
  root.add(cyl(0.03, 0.03, 2.1, 6, rust, [R * 0.5, R * 0.12, 0.05], [0, 0, 1.05]));
  const gondolas = [
    [0, "#7a372f", 0.08],
    [1, "#9a8246", -0.14],
    [5, "#2f5560", 0.22],
    [8, "#6e3d2c", -0.06],
    [11, "#3f4f63", 0.1],
  ];
  for (const [idx, color, tilt] of gondolas) {
    const a = (idx / spokes) * PI * 2;
    root.add(
      grpAt(
        `gondola-${idx}`,
        [Math.sin(a) * R, Math.cos(a) * R, 0],
        [0, 0, tilt],
        cyl(0.025, 0.025, 0.64, 6, iron, [0, -0.32, 0]),
        box(0.7, 0.62, 0.56, S(color, { roughness: 0.9 }), [0, -0.9, 0]),
        cone(0.5, 0.26, 8, gold, [0, -0.56, 0]),
      ),
    );
  }
  root.add(
    grpAt(
      "fallen-gondola",
      [2.9, -4.75, 0.6],
      [0.4, 0.5, 1.1],
      box(0.7, 0.62, 0.56, S("#7a372f", { roughness: 0.9 }), [0, 0, 0]),
    ),
  );
  return root;
}

function buildCarousel() {
  const gold = S("#7d6434", { metalness: 0.5, roughness: 0.6 });
  const poleGold = S("#7d6434", { metalness: 0.6, roughness: 0.5 });
  const root = grp("carousel");
  root.add(cyl(2.65, 2.75, 0.7, 24, S("#3b2c20", { roughness: 0.95 }), [0, 0.35, 0]));
  root.add(cyl(2.48, 2.48, 0.1, 24, S("#5b342c", { roughness: 0.9 }), [0, 0.74, 0]));
  root.add(cyl(0.18, 0.24, 3.2, 12, gold, [0, 2.3, 0]));
  root.add(
    mk(
      new THREE.ConeGeometry(3.2, 1.85, 24, 1, true),
      N("carousel-canopy", "#ffffff", { roughness: 0.9, side: THREE.DoubleSide }),
      [0, 4.05, 0],
    ),
  );
  root.add(torus(3.05, 0.09, 8, 32, PI * 2, gold, [0, 3.08, 0], [PI / 2, 0, 0]));
  root.add(
    mk(
      new THREE.CircleGeometry(0.62, 8),
      S("#0b0907", { roughness: 1, side: THREE.DoubleSide }),
      [1.55, 3.95, 1.5],
      [0.95, 0.78, 0],
    ),
  );
  const horses = [
    { a: 0.3, color: "#d9cfb8", lean: 0.08 },
    { a: 1.8, color: "#b7a37a", lean: -0.12 },
    { a: 3.5, color: "#c9bfa8", lean: 0.16 },
  ];
  for (const h of horses) {
    const mat = S(h.color, { roughness: 0.9 });
    const x = Math.sin(h.a) * 1.75;
    const z = Math.cos(h.a) * 1.75;
    const g = grpAt(`horse-${h.a}`, [x, 1.85, z], [0, h.a, h.lean]);
    g.add(cyl(0.045, 0.045, 2.9, 8, poleGold, [0, 0.45, 0]));
    g.add(box(0.42, 0.42, 0.95, mat));
    g.add(box(0.22, 0.5, 0.26, mat, [0, 0.34, 0.42], [0.55, 0, 0]));
    g.add(box(0.2, 0.22, 0.42, mat, [0, 0.62, 0.62], [0.3, 0, 0]));
    for (const [lx, lz] of [[-0.14, 0.26], [0.14, 0.26], [-0.14, -0.3], [0.14, -0.3]]) {
      g.add(cyl(0.045, 0.035, 0.44, 6, mat, [lx, -0.34, lz], [lz > 0 ? -0.25 : 0.25, 0, 0]));
    }
    root.add(g);
  }
  const fallen = S("#b7a37a", { roughness: 0.9 });
  root.add(
    grpAt(
      "toppled-horse",
      [-0.95, 0.95, 0.75],
      [0.3, 0.9, 1.35],
      box(0.42, 0.42, 0.95, fallen),
      box(0.2, 0.3, 0.36, fallen, [0, 0.28, 0.46], [0.5, 0, 0]),
    ),
  );
  return root;
}

function buildStall() {
  const wood = N("stall-wood", "#ffffff", { roughness: 0.95 });
  const root = grp("stall");
  root.add(box(2.3, 1.16, 1.0, wood, [0, 0.58, 0]));
  root.add(box(2.5, 0.1, 1.18, S("#4a3524", { roughness: 0.95 }), [0, 1.2, 0.02]));
  const posts = [[-1.05, -0.45], [1.05, -0.45], [-1.05, 0.45], [1.05, 0.45]];
  posts.forEach(([x, z], i) => {
    const snapped = i === 3;
    root.add(
      cyl(
        0.055,
        0.07,
        1.5,
        8,
        wood,
        snapped ? [x + 0.12, 1.55, z] : [x, 1.85, z],
        snapped ? [0, 0, 0.35] : [0, 0, i === 1 ? -0.07 : 0],
      ),
    );
  });
  root.add(box(0.4, 0.32, 0.4, S("#4a3927", { roughness: 0.95 }), [-0.62, 1.42, 0.1], [0, 0.4, 0]));
  root.add(box(0.34, 0.26, 0.34, S("#5a4430", { roughness: 0.95 }), [0.5, 1.4, -0.1], [0.1, -0.3, 0.25]));
  return root;
}

function buildBillboard() {
  const wood = N("billboard-wood", "#ffffff", { roughness: 0.95 });
  const root = grp("billboard");
  root.add(box(0.2, 4.2, 0.2, wood, [-1.35, 1.9, -0.08], [0, 0, 0.05]));
  root.add(box(0.2, 3.75, 0.2, wood, [1.35, 1.72, -0.08], [0, 0, -0.12]));
  root.add(
    grpAt(
      "board",
      [0, 3.05, 0],
      [0.04, 0, 0.045],
      box(3.8, 2.1, 0.16, wood),
      mk(new THREE.PlaneGeometry(0.66, 0.66), S("#15110c", { roughness: 1 }), [1.48, 0.66, 0.105], [0, 0, 0.62]),
      mk(new THREE.PlaneGeometry(0.95, 0.3), S("#cbb58f", { roughness: 0.95 }), [-0.9, -0.66, 0.115], [0, 0, 0.38]),
    ),
  );
  root.add(cyl(0.035, 0.045, 0.9, 6, S("#1e1d1b", DARK_IRON), [0.85, 4.25, 0.04], [0, 0, -0.55]));
  return root;
}

function buildCart() {
  const wood = N("cart-wood", "#ffffff", { roughness: 0.95 });
  const root = grp("cart");
  root.add(box(1.65, 0.72, 0.95, wood, [0, 0.84, 0]));
  root.add(box(1.78, 0.08, 1.06, S("#2e2117", { roughness: 0.95 }), [0, 1.24, 0], [0, 0, 0.02]));
  [[-0.56, 0.56], [0.56, 0.56], [-0.56, -0.56], [0.56, -0.56]].forEach(([x, z], i) => {
    root.add(
      cyl(0.38, 0.38, 0.09, 14, S("#28221c", { roughness: 0.9 }), [x, 0.38, z], [i === 2 ? 0.22 : 0, PI / 2, 0]),
    );
  });
  for (const z of [-0.34, 0.34]) {
    root.add(cyl(0.035, 0.04, 0.95, 6, wood, [1.05, 1.12, z], [0, 0, -0.38]));
  }
  root.add(cyl(0.04, 0.04, 0.84, 6, wood, [1.22, 1.56, 0], [PI / 2, 0, 0]));
  root.add(box(0.44, 0.36, 0.44, S("#5a4430", { roughness: 0.95 }), [-0.36, 1.46, 0.1], [0, 0.3, 0]));
  root.add(box(0.34, 0.28, 0.34, S("#4a3927", { roughness: 0.95 }), [0.3, 1.42, -0.08], [0.15, -0.25, 0.1]));
  return root;
}

function buildFence() {
  const iron = S("#1e1d1b", DARK_IRON);
  const root = grp("fence");
  [-2.4, -1.2, 0, 1.2, 2.4].forEach((x, i) => {
    root.add(
      cyl(
        0.045,
        0.055,
        1.5,
        6,
        iron,
        [x, i === 1 ? 0.82 : 0.72, 0],
        [0, 0, i === 1 ? 0.28 : i === 3 ? -0.14 : 0],
      ),
    );
  });
  root.add(box(5.0, 0.07, 0.06, iron, [0, 1.12, 0], [0, 0, 0.03]));
  root.add(box(4.7, 0.07, 0.06, iron, [0.2, 0.55, 0], [0, 0, -0.06]));
  return root;
}

// ---------------------------------------------------------------------------
// Cyber: street dressing (sidewalks, road markings) + billboard frame
function buildCyberSidewalk() {
  const slab = S("#2a2e38", { roughness: 0.9 });
  const root = grp("cyber-sidewalk");
  for (const [x, z] of [[-20.6, -20.6], [20.6, -20.6], [-20.6, 20.6], [20.6, 20.6]]) {
    root.add(box(30.8, 0.12, 30.8, slab, [x, 0.06, z]));
  }
  for (const x of [-5.12, 5.12]) {
    const c = x < 0 ? "#2bd9ff" : "#ff4fd8";
    root.add(
      box(0.06, 0.04, 11, S(c, { emissive: c, emissiveIntensity: 1.3 }), [x, 0.05, -10.5]),
    );
  }
  return root;
}

function buildCyberMarkings() {
  const white = S("#d9dde4", { roughness: 0.85 });
  const yellow = S("#8c7a2a", { roughness: 0.9 });
  const root = grp("cyber-markings");
  const crossOffsets = [-3.2, -1.07, 1.07, 3.2];
  const crossSides = [-6.1, 6.1];
  for (const z of crossSides) {
    for (const x of crossOffsets) {
      root.add(mk(new THREE.PlaneGeometry(0.62, 2.2), white, [x, 0.03, z], [-PI / 2, 0, 0]));
    }
  }
  for (const x of crossSides) {
    for (const z of crossOffsets) {
      root.add(mk(new THREE.PlaneGeometry(2.2, 0.62), white, [x, 0.032, z], [-PI / 2, 0, 0]));
    }
  }
  for (const z of [-32, -29, -26, -23, -20, -17, -14, -11, -8]) {
    root.add(mk(new THREE.PlaneGeometry(0.16, 1.8), yellow, [0, 0.02, z], [-PI / 2, 0, 0]));
  }
  for (const x of [8, 11, 14, 17, 20, 23, 26]) {
    root.add(mk(new THREE.PlaneGeometry(1.8, 0.16), yellow, [x, 0.02, 0], [-PI / 2, 0, 0]));
    root.add(mk(new THREE.PlaneGeometry(1.8, 0.16), yellow, [-x, 0.02, 0], [-PI / 2, 0, 0]));
  }
  for (const z of [8, 11, 14, 17, 20]) {
    root.add(mk(new THREE.PlaneGeometry(0.16, 1.8), yellow, [0, 0.02, z], [-PI / 2, 0, 0]));
  }
  return root;
}

function buildCyberBillboardFrame() {
  const root = grp("cyber-billboard-frame");
  root.add(box(3.38, 3.38, 0.12, S("#151a24", { metalness: 0.5, roughness: 0.5 }), [0, 0, -0.06]));
  const bracket = S("#2a3140", { metalness: 0.7, roughness: 0.4 });
  for (const y of [-1.25, 1.25]) {
    root.add(box(2.9, 0.08, 0.12, bracket, [0, y, -0.14]));
  }
  return root;
}

function buildCyberBuilding() {
  const root = grp("cyber-building");
  root.add(box(1, 1, 1, N("building-facade", "#26304a", { roughness: 0.7 })));
  return root;
}

function buildCyberBillboardScreen() {
  const root = grp("cyber-billboard-screen");
  root.add(
    mk(
      new THREE.PlaneGeometry(3.2, 3.2),
      N("billboard-screen", "#ffffff", { roughness: 0.4, emissive: "#ffffff", emissiveIntensity: 0.9 }),
    ),
  );
  return root;
}

// ---------------------------------------------------------------------------
// Ruins: static portal console pedestal (button + light stay procedural)
function buildPortalConsole() {
  const root = grp("portal-console");
  root.add(box(0.72, 1.0, 0.72, S("#8a8172", { roughness: 0.95 }), [0, 0.5, 0]));
  root.add(box(0.86, 0.14, 0.86, S("#a39a88", { roughness: 0.9 }), [0, 1.06, 0]));
  root.add(cyl(0.2, 0.24, 0.16, 16, S("#3c4654", { metalness: 0.5, roughness: 0.5 }), [0, 1.2, 0]));
  return root;
}

// ---------------------------------------------------------------------------
// Prehistoric: rocks hugging the glowing cave mouth (rock texture mapped at runtime)
function buildCaveMouth() {
  const rock = N("cave-mouth-rock", "#87725c", { roughness: 1 });
  const root = grp("cave-mouth");
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * PI * 2;
    const lx = Math.cos(a) * 3.35;
    const ly = Math.sin(a) * 2.35;
    if (ly < -1.95) continue;
    const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const s = 0.42 + (v - Math.floor(v)) * 0.28;
    root.add(
      mk(
        new THREE.DodecahedronGeometry(1, 0),
        rock,
        [lx, ly, -0.06],
        [i * 0.5, i * 0.7, i],
        [s * 1.2, s, s],
      ),
    );
  }
  return root;
}

// ---------------------------------------------------------------------------
// Grand Hall: chandelier, balcony railing, exit corridor shell and exit gate
const ROOF_H = 4.6;

function buildChandelier() {
  const dark = S("#2a241e", { metalness: 0.5, roughness: 0.6 });
  const goldRing = S("#6d5827", { metalness: 0.75, roughness: 0.45 });
  const bulb = S("#ffe6b8", { emissive: "#ffcf8a", emissiveIntensity: 2.2 });
  const root = grp("chandelier");
  root.add(cyl(0.025, 0.025, ROOF_H - 0.1, 6, dark, [0, ROOF_H / 2 - 0.05, 0]));
  root.add(torus(1.5, 0.05, 8, 56, PI * 2, goldRing, [0, 0, 0], [PI / 2, 0, 0]));
  root.add(torus(0.8, 0.04, 8, 40, PI * 2, goldRing, [0, -0.24, 0], [PI / 2, 0, 0]));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2;
    root.add(sphere(0.085, bulb, [Math.sin(a) * 1.5, 0.16, Math.cos(a) * 1.5], undefined, undefined, undefined, [10, 10]));
  }
  return root;
}

function buildRailing() {
  const gold = S("#7d6735", { metalness: 0.7, roughness: 0.45 });
  const ivory = S("#e2dccb", { metalness: 0.2, roughness: 0.6 });
  const root = grp("railing");
  root.add(torus(9.22, 0.055, 8, 84, PI * 2, gold, [0, 4.98, 0], [PI / 2, 0, 0]));
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * PI * 2;
    root.add(cyl(0.032, 0.032, 1.0, 8, ivory, [Math.sin(a) * 9.22, 4.5, Math.cos(a) * 9.22]));
  }
  return root;
}

function buildExitCorridor() {
  const floor = N("corridor-floor", "#ffffff", { roughness: 0.9 });
  const wall = N("corridor-wall", "#ffffff", { roughness: 1 });
  const root = grp("exit-corridor");
  root.add(mk(new THREE.PlaneGeometry(3.15, 6.2), floor, [0, 0.012, 11.6], [-PI / 2, 0, 0]));
  for (const x of [-1.62, 1.62]) {
    root.add(box(0.36, 3.7, 5.7, wall, [x, 1.85, 11.7]));
  }
  root.add(box(3.7, 0.3, 5.7, S("#172a52", { roughness: 0.95 }), [0, 3.78, 11.7]));
  root.add(box(3.9, 0.4, 0.5, S("#d8b46a", { metalness: 0.45, roughness: 0.5 }), [0, 3.62, 8.85]));
  for (const x of [-1.55, 1.55]) {
    root.add(box(0.4, 3.6, 0.5, S("#22386a", { roughness: 0.95 }), [x, 1.8, 8.85]));
  }
  return root;
}

function buildExitGate() {
  const left = N("gate-left", "#ffffff", { roughness: 0.9 });
  const right = N("gate-right", "#ffffff", { roughness: 0.9 });
  const frame = S("#2c251d", { roughness: 0.95 });
  const root = grp("exit-gate");
  root.add(box(1.02, 2.9, 0.12, left, [-0.86, 0, 0.08], [0, 0.7, 0]));
  root.add(box(1.02, 2.9, 0.12, right, [0.94, 0, 0.08], [0, -0.5, 0]));
  for (const x of [-1.3, 1.3]) {
    root.add(box(0.26, 3.5, 0.34, frame, [x, 0, 0.12]));
  }
  root.add(box(3.0, 0.34, 0.36, frame, [0, 1.82, 0.12]));
  return root;
}

// ---------------------------------------------------------------------------
const MODELS = [
  ["cyber/drone.glb", buildDrone],
  ["cyber/airship.glb", buildAirship],
  ["medieval/armor.glb", buildArmor],
  ["ruins/statue-headless.glb", () => buildStatue("headless")],
  ["ruins/statue-armless.glb", () => buildStatue("arm")],
  ["ruins/statue-cracked.glb", () => buildStatue("cracked")],
  ["dream/bookshelf.glb", buildBookshelf],
  ["dream/book.glb", buildBook],
  ["prehistoric/skull.glb", buildSkull],
  ["prehistoric/ribcage.glb", buildRibcage],
  ["cyber/decor-drone.glb", buildDecorDrone],
  ["cyber/car.glb", buildCar],
  ["cyber/manhole.glb", buildManhole],
  ["dream/cloud.glb", buildCloud],
  ["dream/door.glb", buildDoor],
  ["prehistoric/cave-shell.glb", buildCaveShell],
  ["prehistoric/slab.glb", buildSlab],
  ["prehistoric/bone.glb", buildBone],
  ["medieval/bed.glb", buildBed],
  ["medieval/wardrobe.glb", buildWardrobe],
  ["medieval/weapons-table.glb", buildWeaponsTable],
  ["medieval/door.glb", buildMedievalDoor],
  ["ruins/brazier.glb", buildBrazier],
  ["ruins/altar.glb", buildAltar],
  ["ruins/column.glb", buildColumn],
  ["ruins/portal-frame.glb", buildPortalFrame],
  ["exterior/ferris-wheel.glb", buildFerrisWheel],
  ["exterior/carousel.glb", buildCarousel],
  ["exterior/stall.glb", buildStall],
  ["exterior/billboard.glb", buildBillboard],
  ["exterior/cart.glb", buildCart],
  ["exterior/fence.glb", buildFence],
  ["hall/chandelier.glb", buildChandelier],
  ["hall/railing.glb", buildRailing],
  ["hall/exit-corridor.glb", buildExitCorridor],
  ["hall/exit-gate.glb", buildExitGate],
  ["cyber/sidewalk.glb", buildCyberSidewalk],
  ["cyber/markings.glb", buildCyberMarkings],
  ["cyber/billboard-frame.glb", buildCyberBillboardFrame],
  ["cyber/building.glb", buildCyberBuilding],
  ["cyber/billboard-screen.glb", buildCyberBillboardScreen],
  ["ruins/portal-console.glb", buildPortalConsole],
  ["prehistoric/cave-mouth.glb", buildCaveMouth],
];

const exporter = new GLTFExporter();
for (const [rel, build] of MODELS) {
  const root = build();
  root.updateMatrixWorld(true);
  const buffer = await exporter.parseAsync(root, { binary: true });
  const out = resolve(ROOT, "public/models", rel);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(buffer));

  // Self-check: verify the GLB header, declared length, and JSON chunk.
  const bytes = readFileSync(out);
  const magic = bytes.toString("ascii", 0, 4);
  const declared = bytes.readUInt32LE(8);
  if (magic !== "glTF" || declared !== bytes.length) {
    throw new Error(`Invalid GLB written: ${rel}`);
  }
  const jsonLen = bytes.readUInt32LE(12);
  const json = JSON.parse(bytes.toString("utf8", 20, 20 + jsonLen));
  const meshCount = json.meshes?.length ?? 0;
  if (meshCount === 0) throw new Error(`GLB has no meshes: ${rel}`);
  console.log(`${rel}  ${(bytes.length / 1024).toFixed(1)} KB  ${meshCount} meshes`);
}
