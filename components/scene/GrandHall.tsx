"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import {
  crumpleTex,
  exitSignTex,
  floorPatternTex,
  hallPlainWallTex,
  hallWallTex,
  labelTex,
  tentRoofTex,
  withRepeat,
  woodTex,
} from "@/lib/textures";
import { useStore } from "@/lib/store";
import { startTransition } from "@/lib/transitionBus";
import { curtainPosition, WORLD_IDS, WORLD_INFO, type WorldId } from "@/lib/views";
import { Interactive } from "./Interactive";

const WALL_R = 9.9;
const WALL_H = 4.0;
const GAP = 0.15; // half-angle of the doorway gap behind the visitor (+Z)
const UPPER_R = 11.4;
const CEIL_Y = 9.2;
const ROOF_H = 4.6;
const ROOF_R = 11.55;

// Deterministic scattered debris (abandoned, messy hall).
const DEBRIS: [number, number, number, number, number][] = [
  [3.4, 0.12, 1.8, 0.5, 0.55],
  [5.2, 0.08, 3.4, -0.9, 0.35],
  [-3.1, 0.1, 3.3, 0.25, 0.5],
  [-5.1, 0.09, 2.2, 1.2, 0.4],
  [2.6, 0.22, -4.4, 0.7, 0.9],
  [-4.2, 0.2, -3.6, -0.4, 0.8],
  [6.1, 0.12, -2.0, 0.15, 0.5],
  [-6.4, 0.14, -0.6, 1.0, 0.55],
  [1.3, 0.06, 5.4, 0.9, 0.3],
];

const BOARD_THEME: Record<
  WorldId,
  { bg: string; fg: string; frame: string; accent: string; seed: number; glow: boolean; tilt: number }
> = {
  medieval: { bg: "#3a2415", fg: "#efd9a6", frame: "#25170c", accent: "#8a6a3a", seed: 11, glow: false, tilt: -0.045 },
  cyber: { bg: "#0b1626", fg: "#8ff3ff", frame: "#1a2434", accent: "#2bd9ff", seed: 12, glow: true, tilt: 0.05 },
  ruins: { bg: "#6c675b", fg: "#f6ead0", frame: "#48443b", accent: "#c2a262", seed: 13, glow: false, tilt: -0.03 },
  dream: { bg: "#dfeaf2", fg: "#40566f", frame: "#aebfcd", accent: "#ffffff", seed: 14, glow: false, tilt: 0.04 },
  prehistoric: { bg: "#463222", fg: "#f3ddb0", frame: "#2a1c12", accent: "#d3bd93", seed: 15, glow: false, tilt: -0.055 },
};

/** Themed, physically damaged nameboard — the world name itself stays intact. */
function HallBoard({ world }: { world: WorldId }) {
  const t = BOARD_THEME[world];
  // hangs directly beneath the gold curtain rod, in front of the valance
  const [x, , z] = curtainPosition(world);
  const rotY = Math.atan2(-x, -z);
  const tex = useMemo(
    () =>
      labelTex(WORLD_INFO[world].board, {
        w: 1024,
        h: 256,
        bg: t.bg,
        fg: t.fg,
        seed: t.seed,
        clean: true,
      }),
    [world, t],
  );

  return (
    <group position={[x, 2.52, z]} rotation={[0, rotY, 0]}>
      <group position={[0, 0, 0.36]} scale={0.78}>
      <group rotation={[0, 0, t.tilt]}>
        {/* backing board, slightly off-square and chipped at the corners */}
        <mesh position={[0.05, -0.02, -0.06]} rotation={[0, 0, 0.018]}>
          <boxGeometry args={[3.62, 1.0, 0.1]} />
          <meshStandardMaterial
            color={t.frame}
            roughness={0.85}
            metalness={world === "cyber" ? 0.65 : world === "ruins" ? 0.05 : 0.15}
          />
        </mesh>
        <mesh position={[0, 0, 0.002]}>
          <planeGeometry args={[3.4, 0.86]} />
          <meshStandardMaterial
            map={tex}
            emissiveMap={tex}
            emissive="#ffffff"
            emissiveIntensity={t.glow ? 0.5 : 0.2}
            roughness={0.9}
          />
        </mesh>

        {/* world-themed hardware */}
        {world === "medieval" && (
          <>
            {([-1.72, 1.72] as const).map((bx) => (
              <mesh key={bx} position={[bx, 0, 0.02]}>
                <boxGeometry args={[0.09, 0.92, 0.1]} />
                <meshStandardMaterial color="#3b3a38" metalness={0.6} roughness={0.6} />
              </mesh>
            ))}
            {([[-1.5, 0.36], [1.5, 0.36], [-1.5, -0.36], [1.5, -0.36]] as const).map(([hx, hy], i) => (
              <mesh key={i} position={[hx, hy, 0.045]}>
                <sphereGeometry args={[0.035, 8, 8]} />
                <meshStandardMaterial color="#4b4742" metalness={0.7} roughness={0.5} />
              </mesh>
            ))}
          </>
        )}
        {world === "cyber" && (
          <>
            {([-0.5, 0.5] as const).map((by) => (
              <mesh key={by} position={[0, by, 0.035]}>
                <boxGeometry args={[3.5, 0.045, 0.03]} />
                <meshStandardMaterial
                  color={t.accent}
                  emissive={t.accent}
                  emissiveIntensity={0.9}
                  metalness={0.4}
                  roughness={0.35}
                />
              </mesh>
            ))}
            {([-1.76, 1.76] as const).map((bx) => (
              <mesh key={bx} position={[bx, 0, 0.01]}>
                <boxGeometry args={[0.08, 1.04, 0.14]} />
                <meshStandardMaterial color="#303b4d" metalness={0.8} roughness={0.35} />
              </mesh>
            ))}
          </>
        )}
        {world === "ruins" && (
          <>
            {([-0.52, 0.52] as const).map((by) => (
              <mesh key={by} position={[0, by, -0.01]}>
                <boxGeometry args={[3.72, 0.13, 0.16]} />
                <meshStandardMaterial color="#9a9282" roughness={0.95} />
              </mesh>
            ))}
            <mesh position={[0, 0.4, 0.03]}>
              <boxGeometry args={[3.42, 0.035, 0.02]} />
              <meshStandardMaterial color={t.accent} metalness={0.65} roughness={0.4} />
            </mesh>
            <mesh position={[-1.62, -0.52, 0.05]} rotation={[0.2, 0.3, 0.5]}>
              <boxGeometry args={[0.36, 0.24, 0.2]} />
              <meshStandardMaterial color="#8f8878" roughness={1} />
            </mesh>
          </>
        )}
        {world === "dream" && (
          <>
            {([[-1.72, 0.38, 0.3], [-1.35, 0.45, 0.22], [-1.86, -0.34, 0.26], [1.7, 0.4, 0.28], [1.32, 0.46, 0.2], [1.82, -0.36, 0.24]] as const).map(
              ([cx, cy, cs], i) => (
                <mesh key={i} position={[cx, cy, -0.02]} scale={[1, 0.62, 0.5]}>
                  <sphereGeometry args={[cs, 10, 8]} />
                  <meshStandardMaterial color={t.accent} roughness={1} />
                </mesh>
              ),
            )}
          </>
        )}
        {world === "prehistoric" && (
          <>
            {([[-1.7, 0.42, 0.2], [1.66, 0.43, -0.16]] as const).map(([bx, by, rot], i) => (
              <mesh key={i} position={[bx, by, 0.03]} rotation={[0, 0, rot]}>
                <cylinderGeometry args={[0.055, 0.07, 0.72, 8]} />
                <meshStandardMaterial color={t.accent} roughness={0.9} />
              </mesh>
            ))}
            {([[-1.86, 0.5], [-1.55, 0.56], [1.82, 0.5], [1.52, 0.58]] as const).map(([hx, hy], i) => (
              <mesh key={i} position={[hx, hy, 0.04]} rotation={[0, 0, i % 2 ? 0.3 : -0.25]}>
                <coneGeometry args={[0.045, 0.24, 6]} />
                <meshStandardMaterial color="#e2d2ad" roughness={0.9} />
              </mesh>
            ))}
          </>
        )}

        {/* broken-away corners (dark cuts) */}
        <mesh position={[1.7, -0.41, 0.05]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.36, 0.36, 0.012]} />
          <meshStandardMaterial color="#060504" roughness={1} />
        </mesh>
        <mesh position={[-1.7, 0.42, 0.05]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.24, 0.24, 0.012]} />
          <meshStandardMaterial color="#060504" roughness={1} />
        </mesh>
        {/* cracks — kept near the edges so the name stays readable */}
        <mesh position={[1.12, -0.28, 0.022]} rotation={[0, 0, 0.75]}>
          <boxGeometry args={[0.42, 0.018, 0.01]} />
          <meshStandardMaterial color="#0a0806" roughness={1} />
        </mesh>
        <mesh position={[1.34, -0.14, 0.022]} rotation={[0, 0, -0.2]}>
          <boxGeometry args={[0.26, 0.014, 0.01]} />
          <meshStandardMaterial color="#0a0806" roughness={1} />
        </mesh>
        <mesh position={[-1.3, 0.3, 0.022]} rotation={[0, 0, -0.62]}>
          <boxGeometry args={[0.34, 0.016, 0.01]} />
          <meshStandardMaterial color="#0a0806" roughness={1} />
        </mesh>
        {/* splinter hanging off the bottom edge */}
        <mesh position={[-0.95, -0.5, 0.02]} rotation={[0.1, 0, 0.35]}>
          <boxGeometry args={[0.42, 0.12, 0.06]} />
          <meshStandardMaterial color={t.frame} roughness={0.95} />
        </mesh>
      </group>
      {/* broken wall brackets — one side has snapped */}
      <mesh position={[1.25, 0.55, -0.12]}>
        <boxGeometry args={[0.1, 0.3, 0.16]} />
        <meshStandardMaterial color="#2c241b" roughness={0.95} />
      </mesh>
      <mesh position={[-1.3, 0.32, -0.12]} rotation={[0, 0, 0.55]}>
        <boxGeometry args={[0.1, 0.5, 0.16]} />
        <meshStandardMaterial color="#2c241b" roughness={0.95} />
      </mesh>
      </group>
    </group>
  );
}

/** Closed curtain. Click → drapes slide open while the shared "suck" transition pulls the visitor in. */
function HallCurtain({ world }: { world: WorldId }) {
  const pos = curtainPosition(world);
  const rotY = Math.atan2(-pos[0], -pos[2]);
  const info = WORLD_INFO[world];
  const [opening, setOpening] = useState(false);
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);

  const activate = () => {
    const st = useStore.getState();
    if (st.transitioning || opening) return;
    setOpening(true);
    startTransition(world, "suck");
  };

  useEffect(() => {
    if (!opening) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduced ? 0.05 : 0.7;
    const l = leftRef.current;
    const r = rightRef.current;
    if (l) {
      gsap.to(l.position, { x: -1.58, duration: d, ease: "power2.in" });
      gsap.to(l.scale, { x: 0.4, duration: d, ease: "power2.in" });
    }
    if (r) {
      gsap.to(r.position, { x: 1.58, duration: d, ease: "power2.in" });
      gsap.to(r.scale, { x: 0.4, duration: d, ease: "power2.in" });
    }
    return () => {
      if (l) {
        gsap.killTweensOf(l.position);
        gsap.killTweensOf(l.scale);
      }
      if (r) {
        gsap.killTweensOf(r.position);
        gsap.killTweensOf(r.scale);
      }
    };
  }, [opening]);

  return (
    <Interactive
      id={`enter-${world}`}
      label={`Buka tirai dunia ${info.name}`}
      position={pos}
      rotation={[0, rotY, 0]}
      onActivate={activate}
    >
      {/* dark recess behind the closed drapes */}
      <mesh position={[0, 1.72, -0.12]}>
        <planeGeometry args={[2.6, 3.4]} />
        <meshStandardMaterial color="#030407" roughness={1} />
      </mesh>
      {/* side posts + lintel framing the recess */}
      {([-1.42, 1.42] as const).map((x) => (
        <mesh key={x} position={[x, 1.75, 0.02]}>
          <boxGeometry args={[0.26, 3.5, 0.32]} />
          <meshStandardMaterial color="#2c2319" roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 3.42, 0.02]}>
        <boxGeometry args={[3.1, 0.24, 0.34]} />
        <meshStandardMaterial color="#2c2319" roughness={0.95} />
      </mesh>

      {/* left drape (closed, meets at centre) */}
      <group ref={leftRef} position={[-0.66, 1.72, 0.12]}>
        <mesh>
          <boxGeometry args={[1.3, 3.3, 0.16]} />
          <meshStandardMaterial color="#46638c" roughness={1} />
        </mesh>
        {([-0.36, 0, 0.36] as const).map((fx) => (
          <mesh key={fx} position={[fx, 0, 0.085]}>
            <boxGeometry args={[0.055, 3.28, 0.04]} />
            <meshStandardMaterial color="#35507a" roughness={1} />
          </mesh>
        ))}
      </group>
      {/* right drape */}
      <group ref={rightRef} position={[0.66, 1.72, 0.12]}>
        <mesh>
          <boxGeometry args={[1.3, 3.3, 0.16]} />
          <meshStandardMaterial color="#46638c" roughness={1} />
        </mesh>
        {([-0.36, 0, 0.36] as const).map((fx) => (
          <mesh key={fx} position={[fx, 0, 0.085]}>
            <boxGeometry args={[0.055, 3.28, 0.04]} />
            <meshStandardMaterial color="#35507a" roughness={1} />
          </mesh>
        ))}
      </group>
      {/* valance + gold rod */}
      <mesh position={[0, 3.16, 0.14]}>
        <boxGeometry args={[2.72, 0.48, 0.2]} />
        <meshStandardMaterial color="#3a5276" roughness={1} />
      </mesh>
      <mesh position={[0, 3.46, 0.16]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 3.15, 10]} />
        <meshStandardMaterial color="#a8853f" metalness={0.8} roughness={0.4} />
      </mesh>
      {([-1.58, 1.58] as const).map((x) => (
        <mesh key={x} position={[x, 3.46, 0.16]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#b8913f" metalness={0.85} roughness={0.35} />
        </mesh>
      ))}
      {/* warm floor marker (same for every curtain — no per-world glow) */}
      <mesh position={[0, 0.04, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.6, 0.12]} />
        <meshStandardMaterial color="#ffdca8" emissive="#ffdca8" emissiveIntensity={0.8} />
      </mesh>
    </Interactive>
  );
}

const num = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const SEAT_TIERS: [number, number][] = [
  [9.55, 4.3],
  [10.25, 4.58],
  [10.97, 4.86],
];

/** Red, slightly crumpled cinema-style seats packed along the three balcony tiers. */
function Seats() {
  const fabric = useMemo(() => crumpleTex(5), []);
  const base = useRef<THREE.InstancedMesh>(null);
  const cushion = useRef<THREE.InstancedMesh>(null);
  const back = useRef<THREE.InstancedMesh>(null);
  const head = useRef<THREE.InstancedMesh>(null);
  const arm = useRef<THREE.InstancedMesh>(null);

  const row = useMemo(() => {
    const out: { a: number; r: number; y: number; k: number }[] = [];
    SEAT_TIERS.forEach(([r, y], t) => {
      const count = Math.floor((Math.PI * 2 * r) / 0.64);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        if (Math.abs(a - Math.PI) < 0.24) continue; // corridor gap behind the visitor
        out.push({ a, r, y, k: t * 100 + i });
      }
    });
    return out;
  }, []);

  useLayoutEffect(() => {
    const meshes = [base.current, cushion.current, back.current, head.current, arm.current];
    if (meshes.some((m) => !m)) return;
    const [b, cu, bk, hd, am] = meshes as THREE.InstancedMesh[];
    const mat = new THREE.Matrix4();
    const seat = new THREE.Matrix4();
    const local = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const scl = new THREE.Vector3(1, 1, 1);
    const color = new THREE.Color();
    const put = (
      mesh: THREE.InstancedMesh,
      i: number,
      p: [number, number, number],
      rx = 0,
      ry = 0,
      rz = 0,
    ) => {
      pos.set(...p);
      euler.set(rx, ry, rz);
      quat.setFromEuler(euler);
      local.compose(pos, quat, scl);
      mat.multiplyMatrices(seat, local);
      mesh.setMatrixAt(i, mat);
    };
    row.forEach(({ a, r, y, k }, i) => {
      pos.set(Math.sin(a) * r, y + 0.005, -Math.cos(a) * r);
      euler.set(
        (num(k + 9) - 0.5) * 0.1,
        -a + (num(k + 3) - 0.5) * 0.06,
        (num(k + 5) - 0.5) * 0.08,
        "YXZ",
      );
      quat.setFromEuler(euler);
      seat.compose(pos, quat, scl);
      put(b, i, [0, 0.15, -0.04]);
      put(cu, i, [0, 0.36, 0.02]);
      put(bk, i, [0, 0.82, -0.24], -0.13);
      put(hd, i, [0, 1.27, -0.3], -0.13);
      put(am, i * 2, [-0.29, 0.6, -0.02]);
      put(am, i * 2 + 1, [0.29, 0.6, -0.02]);
      // worn / faded red fabric (multiplies the crumple texture)
      const f = num(k + 11);
      color.setScalar(f > 0.62 ? 0.72 : 0.86 + (f - 0.3) * 0.2);
      cu.setColorAt(i, color);
      bk.setColorAt(i, color);
      hd.setColorAt(i, color);
    });
    for (const m of meshes as THREE.InstancedMesh[]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }, [row]);

  const n = row.length;
  return (
    <group>
      <instancedMesh ref={base} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[0.36, 0.3, 0.34]} />
        <meshStandardMaterial color="#24170d" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={cushion} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[0.5, 0.13, 0.46]} />
        <meshStandardMaterial map={fabric} color="#ffffff" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={back} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[0.5, 0.8, 0.13]} />
        <meshStandardMaterial map={fabric} color="#ffffff" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={head} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[0.42, 0.18, 0.16]} />
        <meshStandardMaterial map={fabric} color="#ffffff" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={arm} args={[undefined, undefined, n * 2]} frustumCulled={false}>
        <boxGeometry args={[0.075, 0.09, 0.48]} />
        <meshStandardMaterial color="#8a6a32" metalness={0.55} roughness={0.5} />
      </instancedMesh>
    </group>
  );
}

export function GrandHall() {
  const wallTex = useMemo(() => withRepeat(hallWallTex(3), 8, 2), []);
  const lowerWallTex = useMemo(() => withRepeat(hallPlainWallTex(2), 6, 1), []);
  const roofTex = useMemo(() => tentRoofTex(), []);
  const floorTex = useMemo(() => withRepeat(woodTex(7, "#3a2a1c", "#1c130b"), 5, 5), []);
  const floorPattern = useMemo(() => floorPatternTex(), []);
  const exitSign = useMemo(
    () =>
      labelTex("KELUAR", {
        w: 512,
        h: 128,
        bg: "#1b2c46",
        fg: "#e3c57a",
        seed: 31,
        clean: true,
      }),
    [],
  );
  const exitGlow = useMemo(() => exitSignTex(), []);

  return (
    <>
      <color attach="background" args={["#060504"]} />
      <fog attach="fog" args={["#080706", 16, 42]} />

      <ambientLight intensity={0.7} color="#c6d0e4" />
      <pointLight position={[0, 6.6, 0]} intensity={230} distance={42} decay={2} color="#ffd8a0" />
      <pointLight position={[0, 2.6, 2.0]} intensity={24} distance={20} decay={2} color="#e6d2b0" />
      <pointLight position={[0, 2.7, 11.4]} intensity={22} distance={11} decay={2} color="#ffd9a6" />

      {/* main floor + gold inlays */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[10.3, 72]} />
        <meshStandardMaterial map={floorTex} roughness={0.9} color="#c2b19c" />
      </mesh>
      {/* pattern-only overlay on the wooden floor (no recolour) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]}>
        <circleGeometry args={[10.15, 72]} />
        <meshStandardMaterial
          map={floorPattern}
          transparent
          depthWrite={false}
          roughness={0.7}
          metalness={0.25}
        />
      </mesh>

      {/* lower wall ring, with a gap behind the visitor for the exit corridor (+Z) */}
      <mesh position={[0, WALL_H / 2, 0]}>
        <cylinderGeometry args={[WALL_R, WALL_R, WALL_H, 72, 1, true, GAP, Math.PI * 2 - GAP * 2]} />
        <meshStandardMaterial map={lowerWallTex} side={THREE.BackSide} roughness={1} />
      </mesh>
      {/* upper wall ring above the balcony */}
      <mesh position={[0, WALL_H + (CEIL_Y - WALL_H) / 2, 0]}>
        <cylinderGeometry args={[UPPER_R, UPPER_R, CEIL_Y - WALL_H, 72, 1, true]} />
        <meshStandardMaterial map={wallTex} side={THREE.BackSide} roughness={1} color="#9fb0cf" />
      </mesh>
      {/* blue/ivory patterned circus tent roof rising to a peak */}
      <mesh position={[0, CEIL_Y + ROOF_H / 2, 0]}>
        <coneGeometry args={[ROOF_R, ROOF_H, 64, 1, true]} />
        <meshStandardMaterial map={roofTex} side={THREE.DoubleSide} roughness={1} />
      </mesh>
      {/* gold ribs running up every roof seam to the peak */}
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const len = Math.hypot(ROOF_H, ROOF_R);
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh
              position={[0, CEIL_Y + ROOF_H / 2, ROOF_R / 2]}
              rotation={[-Math.atan2(ROOF_R, ROOF_H), 0, 0]}
            >
              <cylinderGeometry args={[0.05, 0.085, len, 6]} />
              <meshStandardMaterial color="#6d5827" metalness={0.4} roughness={0.6} />
            </mesh>
          </group>
        );
      })}

      {/* balcony ring + tiered audience benches (above the curtains) */}
      <mesh position={[0, WALL_H, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[9.2, 11.55, 72]} />
        <meshStandardMaterial color="#1d3058" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, WALL_H + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[9.15, 9.3, 72]} />
        <meshStandardMaterial color="#e6dfcc" roughness={0.7} />
      </mesh>
      {[
        [9.25, 9.85, 4.28],
        [9.95, 10.55, 4.56],
        [10.65, 11.3, 4.84],
      ].map(([ri, ro, y], i) => (
        <group key={i}>
          <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ri, ro, 72]} />
            <meshStandardMaterial color="#263c69" roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, y + 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ro - 0.35, ro, 72]} />
            <meshStandardMaterial color="#16264a" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, y + 0.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ro - 0.36, ro - 0.31, 72]} />
            <meshStandardMaterial color="#d8b46a" metalness={0.5} roughness={0.45} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {/* railing */}
      <mesh position={[0, 4.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[9.22, 0.055, 8, 84]} />
        <meshStandardMaterial color="#7d6735" metalness={0.7} roughness={0.45} />
      </mesh>
      {Array.from({ length: 28 }).map((_, i) => {
        const a = (i / 28) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * 9.22, 4.5, Math.cos(a) * 9.22]}>
            <cylinderGeometry args={[0.032, 0.032, 1.0, 8]} />
            <meshStandardMaterial color="#e2dccb" metalness={0.2} roughness={0.6} />
          </mesh>
        );
      })}

      {/* red, slightly crumpled spectator seats on the balcony tiers */}
      <Seats />

      {/* exit corridor behind the visitor, leading back out to the fairground */}
      <group>
        <mesh position={[0, 0.012, 11.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.15, 6.2]} />
          <meshStandardMaterial map={floorTex} roughness={0.9} color="#b09e88" />
        </mesh>
        {([-1.62, 1.62] as const).map((x) => (
          <mesh key={x} position={[x, 1.85, 11.7]}>
            <boxGeometry args={[0.36, 3.7, 5.7]} />
            <meshStandardMaterial map={wallTex} roughness={1} color="#b8c6e0" />
          </mesh>
        ))}
        <mesh position={[0, 3.78, 11.7]}>
          <boxGeometry args={[3.7, 0.3, 5.7]} />
          <meshStandardMaterial color="#172a52" roughness={0.95} />
        </mesh>
        {/* corridor archway where it meets the hall */}
        <mesh position={[0, 3.62, 8.85]}>
          <boxGeometry args={[3.9, 0.4, 0.5]} />
          <meshStandardMaterial color="#d8b46a" metalness={0.45} roughness={0.5} />
        </mesh>
        {([-1.55, 1.55] as const).map((x) => (
          <mesh key={x} position={[x, 1.8, 8.85]}>
            <boxGeometry args={[0.4, 3.6, 0.5]} />
            <meshStandardMaterial color="#22386a" roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* corridor end: exit back to the abandoned fairground */}
      <Interactive
        id="exit-fairground"
        label="Keluar ke pasar malam terbengkalai"
        position={[0, 1.78, 14.48]}
        rotation={[0, Math.PI, 0]}
        onActivate={() => startTransition("exterior", "return")}
      >
        <mesh position={[0, -0.02, 0]}>
          <planeGeometry args={[2.25, 3.3]} />
          <meshStandardMaterial map={exitGlow} color="#b6d4ff" roughness={0.5} />
        </mesh>
        {/* half-open old fairground gate */}
        <mesh position={[-0.86, 0, 0.08]} rotation={[0, 0.7, 0]}>
          <boxGeometry args={[1.02, 2.9, 0.12]} />
          <meshStandardMaterial map={woodTex(33, "#3d4a5c", "#1a222c")} roughness={0.9} />
        </mesh>
        <mesh position={[0.94, 0, 0.08]} rotation={[0, -0.5, 0]}>
          <boxGeometry args={[1.02, 2.9, 0.12]} />
          <meshStandardMaterial map={woodTex(34, "#3d4a5c", "#1a222c")} roughness={0.9} />
        </mesh>
        {([-1.3, 1.3] as const).map((x) => (
          <mesh key={x} position={[x, 0, 0.12]}>
            <boxGeometry args={[0.26, 3.5, 0.34]} />
            <meshStandardMaterial color="#2c251d" roughness={0.95} />
          </mesh>
        ))}
        <mesh position={[0, 1.82, 0.12]}>
          <boxGeometry args={[3.0, 0.34, 0.36]} />
          <meshStandardMaterial color="#2c251d" roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.45, 0.22]}>
          <planeGeometry args={[1.5, 0.38]} />
          <meshStandardMaterial map={exitSign} emissiveMap={exitSign} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.03, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.9, 0.12]} />
          <meshStandardMaterial color="#ffdca8" emissive="#ffdca8" emissiveIntensity={1} />
        </mesh>
        <pointLight position={[0, 0.6, 0.9]} intensity={10} distance={7} decay={2} color="#b6d4ff" />
      </Interactive>

      {/* five world curtains around the lower ring */}
      {WORLD_IDS.map((world) => (
        <HallCurtain key={world} world={world} />
      ))}
      {/* themed, damaged nameboards above each curtain */}
      {WORLD_IDS.map((world) => (
        <HallBoard key={world} world={world} />
      ))}

      {/* central chandelier hanging from the roof peak */}
      <group position={[0, 9.3, 0]}>
        <mesh position={[0, ROOF_H / 2 - 0.05, 0]}>
          <cylinderGeometry args={[0.025, 0.025, ROOF_H - 0.1, 6]} />
          <meshStandardMaterial color="#2a241e" metalness={0.5} roughness={0.6} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.5, 0.05, 8, 56]} />
          <meshStandardMaterial color="#6d5827" metalness={0.75} roughness={0.45} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.24, 0]}>
          <torusGeometry args={[0.8, 0.04, 8, 40]} />
          <meshStandardMaterial color="#6d5827" metalness={0.75} roughness={0.45} />
        </mesh>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 1.5, 0.16, Math.cos(a) * 1.5]}>
              <sphereGeometry args={[0.085, 10, 10]} />
              <meshStandardMaterial color="#ffe6b8" emissive="#ffcf8a" emissiveIntensity={2.2} />
            </mesh>
          );
        })}
      </group>

      {/* abandoned debris */}
      {DEBRIS.map(([x, y, z, rot, size], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, rot, i % 2 ? 0.2 : -0.15]}>
          <boxGeometry args={[size, size * 0.25, size * 0.7]} />
          <meshStandardMaterial color="#33241a" roughness={0.95} />
        </mesh>
      ))}
    </>
  );
}
