"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import gsap from "gsap";
import { dreamSkyTex, woodTex, withRepeat } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { lookPose } from "@/lib/cameraBus";
import { useStore } from "@/lib/store";
import { Interactive } from "../Interactive";
import { Gltf, ModelBoundary } from "../Gltf";

// bookshelf far to the left, white door far to the right — deliberately separated
const SHELF_POS: [number, number, number] = [-3.6, 0, -1.8];
const SHELF_ROT: [number, number, number] = [0, 0.5, 0];
const DOOR_POS: [number, number, number] = [4.6, 0, -3.0];
const DOOR_ROT: [number, number, number] = [0, -0.57, 0];

const BOOKS = [
  { index: 1, label: "Buka buku ide", x: -0.75, y: 1.47, color: "#7a3b32" },
  { index: 2, label: "Buka buku dokumentasi", x: -0.25, y: 1.47, color: "#31556e" },
  { index: 3, label: "Buka buku mimpi & tujuan", x: -0.45, y: 0.78, color: "#4f6b3a" },
  { index: 4, label: "Buka buku rencana proyek", x: 0.45, y: 0.78, color: "#8a6b2f" },
];

function bookWorld(local: [number, number, number]): [number, number, number] {
  const c = Math.cos(SHELF_ROT[1]);
  const s = Math.sin(SHELF_ROT[1]);
  return [
    SHELF_POS[0] + local[0] * c + local[2] * s,
    SHELF_POS[1] + local[1],
    SHELF_POS[2] - local[0] * s + local[2] * c,
  ];
}

const seeded = (n: number) => {
  const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};

const PALETTE = [
  "#5b4a3a", "#3a4c5a", "#6a4a3a", "#4a5a3a", "#7a3b32", "#31556e",
  "#8a6b2f", "#4f6b3a", "#5a4632", "#3d4c55", "#6b3f52", "#465a6b",
];
type PackedBook = { x: number; y: number; h: number; w: number; d: number; c: string; lean: number };
function packBooks(): PackedBook[] {
  const out: PackedBook[] = [];
  const rows: [number, number, number][] = [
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
          c: PALETTE[Math.floor(seeded(n++) * PALETTE.length)],
          lean: seeded(n++) > 0.86 ? (seeded(n++) > 0.5 ? 0.13 : -0.13) : 0,
        });
      }
      x += w + 0.018 + seeded(n++) * 0.02;
    }
  }
  return out;
}

function animateBook(
  body: THREE.Object3D | null,
  cover: THREE.Object3D | null,
  pages: (THREE.Object3D | null)[],
  active: boolean,
) {
  const tl = gsap.timeline();
  if (body) {
    tl.to(body.position, { z: active ? 0.42 : 0, duration: 0.55, ease: "power2.out" }, 0);
    tl.to(body.rotation, { x: active ? -0.12 : 0, duration: 0.55, ease: "power2.out" }, 0);
  }
  if (cover) {
    tl.to(
      cover.rotation,
      { y: active ? -1.95 : 0, duration: active ? 0.75 : 0.45, ease: "power2.inOut" },
      0,
    );
  }
  pages.forEach((p, i) => {
    if (p) {
      tl.to(
        p.rotation,
        { y: active ? -0.85 - i * 0.55 : 0, duration: active ? 0.55 : 0.35, ease: "power2.inOut" },
        0.12 + i * 0.12,
      );
    }
  });
  return () => {
    tl.kill();
  };
}

function ProceduralBook({ book, active }: { book: (typeof BOOKS)[number]; active: boolean }) {
  const body = useRef<THREE.Group>(null);
  const cover = useRef<THREE.Group>(null);
  const pages = useRef<(THREE.Group | null)[]>([]);
  useEffect(() => animateBook(body.current, cover.current, pages.current, active), [active]);
  return (
    <group ref={body}>
      {/* back cover + spine */}
      <mesh position={[0, 0, -0.035]}>
        <boxGeometry args={[0.35, 0.5, 0.03]} />
        <meshStandardMaterial color={book.color} roughness={0.85} />
      </mesh>
      <mesh position={[-0.155, 0, 0.01]}>
        <boxGeometry args={[0.035, 0.5, 0.1]} />
        <meshStandardMaterial color={book.color} roughness={0.85} />
      </mesh>
      {/* page block */}
      <mesh position={[0.012, 0, 0.005]}>
        <boxGeometry args={[0.3, 0.45, 0.055]} />
        <meshStandardMaterial color="#efe6d0" roughness={0.9} />
      </mesh>
      {/* front cover on a left-edge hinge */}
      <group ref={cover} position={[-0.155, 0, 0.05]}>
        <mesh position={[0.16, 0, 0]}>
          <boxGeometry args={[0.33, 0.49, 0.025]} />
          <meshStandardMaterial color={book.color} roughness={0.8} />
        </mesh>
        <mesh position={[0.16, 0.06, 0.017]}>
          <boxGeometry args={[0.18, 0.075, 0.01]} />
          <meshStandardMaterial color="#e6d8a8" roughness={0.75} />
        </mesh>
      </group>
      {/* flipping pages */}
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          ref={(el) => {
            pages.current[i] = el;
          }}
          position={[-0.155, 0, 0.025 + i * 0.006]}
        >
          <mesh position={[0.145, 0, 0]}>
            <boxGeometry args={[0.29, 0.44, 0.008]} />
            <meshStandardMaterial color="#e8dfc8" roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GlbBook({ book, active }: { book: (typeof BOOKS)[number]; active: boolean }) {
  const { scene } = useGLTF("/models/dream/book.glb");
  const root = useMemo(() => {
    const clone = scene.clone(true);
    let coverMat: THREE.MeshStandardMaterial | undefined;
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = mesh.receiveShadow = true;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat?.name === "book-cover") {
        if (!coverMat) coverMat = mat.clone();
        coverMat.color.set(book.color);
        mesh.material = coverMat;
      }
    });
    return clone;
  }, [scene, book.color]);

  useEffect(() => {
    const body = root.getObjectByName("body") ?? root;
    const cover = root.getObjectByName("cover") ?? null;
    const pages = [0, 1, 2].map((i) => root.getObjectByName(`page${i}`) ?? null);
    return animateBook(body, cover, pages, active);
  }, [root, active]);

  return <primitive object={root} />;
}

/** Interactive book that pulls out and flips its cover/pages when opened. */
function FlipBook({ book }: { book: (typeof BOOKS)[number] }) {
  const id = `dream-book-${book.index}`;
  const active = useStore((s) => s.contentId === id);

  const focus = useMemo(() => {
    const wp = bookWorld([book.x, book.y, 0.2]);
    const nx = Math.sin(SHELF_ROT[1]);
    const nz = Math.cos(SHELF_ROT[1]);
    return {
      ...lookPose([wp[0] + nx * 1.25, book.y + 0.28, wp[2] + nz * 1.25], [wp[0], book.y, wp[2]], 54, 0.33),
      duration: 0.85,
    };
  }, [book.x, book.y]);

  const fallback = <ProceduralBook book={book} active={active} />;
  return (
    <Interactive
      id={id}
      label={book.label}
      contentId={id}
      focus={focus}
      position={[book.x, book.y, 0.2]}
    >
      <ModelBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <GlbBook book={book} active={active} />
        </Suspense>
      </ModelBoundary>
    </Interactive>
  );
}

const CLOUDS: [number, number, number, number][] = [
  // x, y, z, scale
  [-30, 17, -36, 1.5],
  [24, 20, -42, 1.9],
  [40, 14, -18, 1.3],
  [-42, 13, -12, 1.25],
  [-16, 22, -56, 2.1],
  [12, 15, -30, 1.0],
  [48, 21, 8, 1.6],
  [-34, 19, 22, 1.7],
  [6, 24, 30, 1.4],
];

/** Soft floating cloud puffs in the open sky (decorative, non-interactive). */
function Clouds() {
  const g = useRef<THREE.Group>(null);
  const puffs = useMemo(
    () =>
      CLOUDS.map(([, , , sc], ci) =>
        Array.from({ length: 5 }).map((_, i) => ({
          x: (i - 2) * 2.4 * sc,
          y: Math.sin(i * 2.1 + ci) * 0.45 * sc,
          z: Math.cos(i * 1.7 + ci) * 1.1 * sc,
          s: (1.5 + seeded(i * 3 + ci * 7) * 1.2) * sc,
        })),
      ),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current?.children.forEach((c, i) => {
      c.position.x = CLOUDS[i][0] + Math.sin(t * 0.05 + i * 1.4) * 2.2;
    });
  });
  return (
    <group ref={g}>
      {CLOUDS.map(([, y, z, sc], ci) => (
        <group key={ci} position={[CLOUDS[ci][0], y, z]}>
          <Gltf
            url="/models/dream/cloud.glb"
            scale={sc}
            fallback={
              <>
                {puffs[ci].map((p, i) => (
                  <mesh key={i} position={[p.x, p.y, p.z]} scale={[p.s, p.s * 0.5, p.s * 0.78]}>
                    <sphereGeometry args={[1, 14, 10]} />
                    <meshStandardMaterial
                      color="#f8fbfd"
                      emissive="#b9cfe2"
                      emissiveIntensity={0.28}
                      roughness={1}
                    />
                  </mesh>
                ))}
              </>
            }
          />
        </group>
      ))}
    </group>
  );
}

export function DreamWorld() {
  const wood = useMemo(() => withRepeat(woodTex(51, "#6a4a2c", "#33210f"), 2, 2), []);
  const packed = useMemo(() => packBooks(), []);
  const sky = useMemo(() => dreamSkyTex(), []);

  return (
    <>
      <color attach="background" args={["#c9deec"]} />
      <fog attach="fog" args={["#c9deec", 30, 110]} />

      <ambientLight intensity={0.62} color="#dfeaf2" />
      <hemisphereLight args={["#d6e9ff", "#6d8f4c", 0.8]} />
      <directionalLight position={[7, 14, 6]} intensity={1.7} color="#fff2d8" />

      {/* soft gradient sky dome + floating clouds */}
      <mesh>
        <sphereGeometry args={[150, 24, 16]} />
        <meshBasicMaterial map={sky} side={THREE.BackSide} fog={false} />
      </mesh>
      <Clouds />

      {/* only a flat, open green world */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial color="#6f9a4c" roughness={1} />
      </mesh>

      {/* bookshelf */}
      <group position={SHELF_POS} rotation={SHELF_ROT}>
        <Gltf
          url="/models/dream/bookshelf.glb"
          fallback={
            <>
              <mesh position={[0, 0.22, 0]}>
                <boxGeometry args={[3.0, 0.14, 0.58]} />
                <meshStandardMaterial map={wood} roughness={0.9} />
              </mesh>
              <mesh position={[0, 2.3, 0]}>
                <boxGeometry args={[3.0, 0.16, 0.62]} />
                <meshStandardMaterial map={wood} roughness={0.9} />
              </mesh>
              {([-1.36, 1.36] as const).map((x) => (
                <mesh key={x} position={[x, 1.25, 0]}>
                  <boxGeometry args={[0.14, 2.1, 0.55]} />
                  <meshStandardMaterial map={wood} roughness={0.9} />
                </mesh>
              ))}
              <mesh position={[0, 1.25, -0.26]}>
                <boxGeometry args={[2.7, 2.0, 0.05]} />
                <meshStandardMaterial map={wood} roughness={0.95} />
              </mesh>
              {[0.45, 1.15, 1.8].map((y) => (
                <mesh key={y} position={[0, y, 0]}>
                  <boxGeometry args={[2.66, 0.08, 0.5]} />
                  <meshStandardMaterial map={wood} roughness={0.9} />
                </mesh>
              ))}
              {/* packed dummy books filling every shelf */}
              {packed.map((p, i) => (
                <mesh
                  key={i}
                  position={[p.x, p.y, -0.04]}
                  rotation={[0, 0, p.lean]}
                >
                  <boxGeometry args={[p.w, p.h, p.d]} />
                  <meshStandardMaterial color={p.c} roughness={0.9} />
                </mesh>
              ))}
            </>
          }
        />

        {/* interactive flip books */}
        {BOOKS.map((b) => (
          <FlipBook key={b.index} book={b} />
        ))}
      </group>

      {/* white door — far from the bookshelf, return to Grand Hall */}
      <Interactive
        id="exit-dream"
        label="Kembali ke Grand Hall (pintu putih)"
        position={DOOR_POS}
        rotation={DOOR_ROT}
        onActivate={() => startTransition("hall", "return")}
      >
        <Gltf
          url="/models/dream/door.glb"
          fallback={
            <>
              <mesh position={[0, 1.45, 0]}>
                <boxGeometry args={[1.5, 2.9, 0.18]} />
                <meshStandardMaterial color="#f2f0e9" roughness={0.65} />
              </mesh>
              {/* recessed panels */}
              {([[-0.33, 1.88], [0.33, 1.88], [-0.33, 1.0], [0.33, 1.0]] as const).map(([x, y], i) => (
                <mesh key={i} position={[x, y, 0.1]}>
                  <boxGeometry args={[0.52, 0.66, 0.03]} />
                  <meshStandardMaterial color="#e2dfd5" roughness={0.8} />
                </mesh>
              ))}
              {([-0.77, 0.77] as const).map((x) => (
                <mesh key={x} position={[x, 1.45, 0]}>
                  <boxGeometry args={[0.14, 3.1, 0.26]} />
                  <meshStandardMaterial color="#dcd8cc" roughness={0.7} />
                </mesh>
              ))}
              <mesh position={[0, 2.98, 0]}>
                <boxGeometry args={[1.72, 0.18, 0.26]} />
                <meshStandardMaterial color="#dcd8cc" roughness={0.7} />
              </mesh>
              <mesh position={[0.42, 1.4, 0.11]}>
                <sphereGeometry args={[0.06, 10, 10]} />
                <meshStandardMaterial color="#c9b46e" metalness={0.7} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.03, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.1, 0.1]} />
                <meshStandardMaterial color="#fff3d8" emissive="#fff3d8" emissiveIntensity={0.9} />
              </mesh>
            </>
          }
        />
        <pointLight position={[0, 1.5, 0.7]} intensity={3} distance={4} decay={2} color="#fff3d8" />
      </Interactive>
    </>
  );
}
