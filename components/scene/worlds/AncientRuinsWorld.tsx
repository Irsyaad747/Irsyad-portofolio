"use client";
/* eslint-disable react-hooks/immutability, react-hooks/purity */
// Imperative Three.js particles are mutated in useFrame outside React state.

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { portfolioById } from "@/data/portfolio";
import { crackTex, plaqueTex, portalSwirlTex, stoneTex, withRepeat } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { cameraCtl, lookPose } from "@/lib/cameraBus";
import { useStore } from "@/lib/store";
import { RUINS_PORTAL_POS } from "@/lib/views";
import { Interactive } from "../Interactive";
import { Gltf } from "../Gltf";

const MARBLE = { color: "#d9d5c8", roughness: 0.55, metalness: 0.05 };

type Damage = "headless" | "arm" | "cracked";

function GreekStatue({ damage }: { damage: Damage }) {
  const hasHead = damage !== "headless";
  const hasArm = damage !== "arm";
  const procedural = (
    <group>
      {/* pedestal */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[1.0, 0.5, 1.0]} />
        <meshStandardMaterial color="#a9a294" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[1.15, 0.12, 1.15]} />
        <meshStandardMaterial color="#b5aea0" roughness={0.95} />
      </mesh>
      {/* draped robe */}
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.27, 0.46, 1.45, 16]} />
        <meshStandardMaterial {...MARBLE} />
      </mesh>
      {/* torso */}
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.3, 0.27, 0.55, 14]} />
        <meshStandardMaterial {...MARBLE} />
      </mesh>
      <mesh position={[0, 2.45, 0]} scale={[1.25, 0.6, 0.85]}>
        <sphereGeometry args={[0.3, 16, 12]} />
        <meshStandardMaterial {...MARBLE} />
      </mesh>
      {/* left arm (always present) */}
      <mesh position={[-0.4, 2.12, 0.05]} rotation={[0.35, 0, -0.25]}>
        <cylinderGeometry args={[0.085, 0.09, 0.8, 10]} />
        <meshStandardMaterial {...MARBLE} />
      </mesh>
      {/* right arm — or a snapped stump */}
      {hasArm ? (
        <mesh position={[0.4, 2.05, 0.12]} rotation={[-0.5, 0, 0.3]}>
          <cylinderGeometry args={[0.085, 0.09, 0.8, 10]} />
          <meshStandardMaterial {...MARBLE} />
        </mesh>
      ) : (
        <mesh position={[0.37, 2.34, 0.06]} rotation={[0.1, 0, 0.35]}>
          <cylinderGeometry args={[0.09, 0.075, 0.26, 10]} />
          <meshStandardMaterial {...MARBLE} />
        </mesh>
      )}
      {/* neck + head (or broken neck / fallen head) */}
      {hasHead ? (
        <>
          <mesh position={[0, 2.72, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 0.18, 10]} />
            <meshStandardMaterial {...MARBLE} />
          </mesh>
          <mesh position={[0, 2.95, 0]}>
            <sphereGeometry args={[0.21, 18, 14]} />
            <meshStandardMaterial {...MARBLE} />
          </mesh>
          <mesh position={[0, 3.03, -0.03]} scale={[1.08, 0.85, 1.08]}>
            <sphereGeometry args={[0.215, 16, 12]} />
            <meshStandardMaterial color="#c8c3b4" roughness={0.65} />
          </mesh>
          <mesh position={[0, 2.92, 0.17]}>
            <coneGeometry args={[0.045, 0.14, 6]} />
            <meshStandardMaterial {...MARBLE} />
          </mesh>
        </>
      ) : (
        <>
          {/* jagged broken neck */}
          <mesh position={[0, 2.7, 0]}>
            <cylinderGeometry args={[0.09, 0.12, 0.14, 7]} />
            <meshStandardMaterial {...MARBLE} />
          </mesh>
          <mesh position={[0.03, 2.78, 0.02]} rotation={[0.2, 0, 0.35]}>
            <coneGeometry args={[0.07, 0.14, 5]} />
            <meshStandardMaterial {...MARBLE} />
          </mesh>
          {/* fallen head by the pedestal */}
          <group position={[0.68, 0.21, 0.42]} rotation={[0.5, 0.7, 1.25]}>
            <mesh>
              <sphereGeometry args={[0.21, 16, 12]} />
              <meshStandardMaterial {...MARBLE} />
            </mesh>
            <mesh position={[0, 0.08, -0.03]} scale={[1.08, 0.85, 1.08]}>
              <sphereGeometry args={[0.215, 14, 10]} />
              <meshStandardMaterial color="#c8c3b4" roughness={0.65} />
            </mesh>
          </group>
        </>
      )}
      {/* crack lines across the cracked statue */}
      {damage === "cracked" && (
        <>
          <mesh position={[0.1, 1.85, 0.28]} rotation={[0, 0, 0.55]}>
            <boxGeometry args={[0.035, 0.72, 0.03]} />
            <meshStandardMaterial color="#2a2620" roughness={1} />
          </mesh>
          <mesh position={[-0.17, 1.3, 0.34]} rotation={[0, 0, -0.35]}>
            <boxGeometry args={[0.03, 0.5, 0.03]} />
            <meshStandardMaterial color="#2a2620" roughness={1} />
          </mesh>
          {/* chipped shoulder + rubble */}
          <mesh position={[0.5, 1.66, 0.02]} scale={[0.8, 0.45, 0.8]}>
            <sphereGeometry args={[0.2, 12, 8]} />
            <meshStandardMaterial {...MARBLE} />
          </mesh>
          <mesh position={[0.7, 0.08, 0.5]} rotation={[0.3, 0.6, 0.4]}>
            <boxGeometry args={[0.26, 0.16, 0.2]} />
            <meshStandardMaterial {...MARBLE} />
          </mesh>
        </>
      )}
      {/* fallen forearm for the armless statue */}
      {damage === "arm" && (
        <group position={[0.62, 0.14, 0.5]} rotation={[Math.PI / 2, 0, 0.7]}>
          <mesh>
            <cylinderGeometry args={[0.07, 0.085, 0.62, 10]} />
            <meshStandardMaterial {...MARBLE} />
          </mesh>
          <mesh position={[0, -0.38, 0]}>
            <sphereGeometry args={[0.085, 10, 8]} />
            <meshStandardMaterial {...MARBLE} />
          </mesh>
        </group>
      )}
    </group>
  );
  return (
    <Gltf
      url={`/models/ruins/statue-${damage === "arm" ? "armless" : damage}.glb`}
      fallback={procedural}
    />
  );
}

/** Greek temple interior: statues arranged in a ritual ring around the central altar. */
const ALTAR: [number, number, number] = [0, 0, -1.2];
const STATUES: { id: string; x: number; z: number; damage: Damage; seed: number }[] = [
  { id: "ruins-statue-1", x: 2.51, z: 0.25, damage: "headless", seed: 1 },
  { id: "ruins-statue-2", x: -2.51, z: 0.25, damage: "arm", seed: 2 },
  { id: "ruins-statue-3", x: 0, z: -4.1, damage: "cracked", seed: 3 },
];

const COLUMNS_Z = [-6.4, -3.6, -0.8, 2.0, 4.8];
const BEAMS_Z = [-6.4, -4.0, -1.6, 0.8, 3.2, 5.6];
const CAM_X = 0;
const CAM_Z = 5.0;
const CEIL_H = 8.4;

const FLOOR_CRACKS: [number, number, number, number][] = [
  // x, z, rotation, size
  [2.7, 2.4, 0.5, 3.4],
  [-3.3, 1.6, -0.8, 3.0],
  [3.0, -4.4, 1.2, 3.2],
  [-2.9, -4.6, 0.2, 2.8],
  [0.2, 4.1, 2.2, 2.6],
];
const CEILING_CRACKS: [number, number, number, number][] = [
  [-3.2, -5.2, 0.4, 3.6],
  [2.6, -2.8, 1.7, 3.2],
  [-0.8, -0.4, 2.5, 2.8],
  [3.4, 2.0, 0.9, 3.4],
  [-4.2, 4.4, 1.3, 3.0],
];

/** Transparent crack decal laid over stone. */
function Crack({
  map,
  position,
  rotation,
  size,
}: {
  map: THREE.Texture;
  position: [number, number, number];
  rotation: [number, number, number];
  size: [number, number];
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshStandardMaterial
        map={map}
        transparent
        depthWrite={false}
        roughness={1}
        polygonOffset
        polygonOffsetFactor={-3}
      />
    </mesh>
  );
}

function Brazier({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Gltf
        url="/models/ruins/brazier.glb"
        fallback={
          <>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.32, 0.4, 0.24, 10]} />
              <meshStandardMaterial color="#4d463d" roughness={0.95} />
            </mesh>
            <mesh position={[0, 0.65, 0]}>
              <cylinderGeometry args={[0.08, 0.12, 1.0, 10]} />
              <meshStandardMaterial color="#5c5348" roughness={0.9} />
            </mesh>
            <mesh position={[0, 1.22, 0]}>
              <cylinderGeometry args={[0.4, 0.24, 0.3, 14]} />
              <meshStandardMaterial color="#6a5f50" metalness={0.4} roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.5, 0]}>
              <coneGeometry args={[0.24, 0.5, 8]} />
              <meshStandardMaterial color="#ffb15c" emissive="#ff8a2e" emissiveIntensity={1.6} />
            </mesh>
          </>
        }
      />
      <pointLight position={[0, 1.55, 0]} intensity={20} distance={10} decay={2} color="#ff9c4a" />
    </group>
  );
}

const seeded = (n: number) => {
  const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/** Stone pedestal with the portal activation button. */
function PortalConsole({ on }: { on: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.72, 1.0, 0.72]} />
        <meshStandardMaterial color="#8a8172" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.06, 0]}>
        <boxGeometry args={[0.86, 0.14, 0.86]} />
        <meshStandardMaterial color="#a39a88" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.2, 0.24, 0.16, 16]} />
        <meshStandardMaterial color="#3c4654" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.08, 16]} />
        <meshStandardMaterial
          color={on ? "#7fe6ff" : "#3a4a5a"}
          emissive={on ? "#39d5ff" : "#000000"}
          emissiveIntensity={on ? 2 : 0}
        />
      </mesh>
      {on && <pointLight position={[0, 1.5, 0]} intensity={5} distance={4} decay={2} color="#5fe2ff" />}
    </group>
  );
}

/** Flickering electric arcs around the portal frame. */
function PortalArcs() {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current?.children.forEach((c, i) => {
      c.visible = Math.sin(t * 42 + i * 2.7) + Math.cos(t * 27 + i * 1.3) > -0.15;
      c.rotation.z = seeded(i + Math.floor(t * 18)) * 2.4 - 1.2;
    });
  });
  const bolts: [number, number, number][] = [
    [-0.95, 1.2, 0.38],
    [0.95, 0.9, 0.38],
    [0.1, 2.55, 0.38],
    [-0.45, 0.55, 0.42],
    [0.5, 1.85, 0.42],
    [-1.25, 2.4, 0.25],
    [1.15, 2.6, 0.25],
  ];
  return (
    <group ref={g}>
      {bolts.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.07, 0.7 + (i % 3) * 0.3, 0.07]} />
          <meshBasicMaterial color="#bdf4ff" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Particles spiralling from around the room into the portal plane. */
function PortalParticles({ target }: { target: [number, number, number] }) {
  const COUNT = 130;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    return g;
  }, []);
  const data = useMemo(() => {
    const start = new Float32Array(COUNT * 3);
    const end = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      start[i * 3] = (seeded(i * 3 + 1) - 0.5) * 9;
      start[i * 3 + 1] = 0.3 + seeded(i * 3 + 2) * 4.2;
      start[i * 3 + 2] = (seeded(i * 3 + 3) - 0.5) * 1.4;
      end[i * 3] = (seeded(i * 5 + 11) - 0.5) * 1.3;
      end[i * 3 + 1] = 0.35 + seeded(i * 5 + 12) * 2.1;
      end[i * 3 + 2] = 0.08 + seeded(i * 5 + 13) * 0.2;
    }
    return { start, end };
  }, []);
  const t0 = useRef(performance.now());
  useFrame(() => {
    const p = Math.min(1, (performance.now() - t0.current) / 1150);
    const e = 1 - Math.pow(1 - p, 2.2);
    const attr = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < COUNT; i++) {
      const sx = data.start[i * 3];
      const sy = data.start[i * 3 + 1];
      const sz = data.start[i * 3 + 2];
      const tx = target[0] + data.end[i * 3];
      const ty = target[1] + data.end[i * 3 + 1];
      const tz = target[2] + data.end[i * 3 + 2];
      const swirl = (1 - e) * (1 - e) * 1.4;
      attr.setXYZ(
        i,
        sx + (tx - sx) * e + Math.sin(p * 12 + i) * swirl,
        sy + (ty - sy) * e + Math.cos(p * 9 + i) * swirl * 0.4,
        sz + (tz - sz) * e,
      );
    }
    attr.needsUpdate = true;
  });
  return (
    <points geometry={geo}>
      <pointsMaterial
        color="#a8ecff"
        size={0.11}
        sizeAttenuation
        transparent
        opacity={0.95}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

/** Powered portal surface: clickable spiral return to the Grand Hall. */
function PoweredPortal({ position }: { position: [number, number, number] }) {
  const mesh = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => portalSwirlTex(), []);
  useFrame((_, d) => {
    if (mesh.current) mesh.current.rotation.z -= d * 1.6;
  });
  return (
    <Interactive
      id="exit-ruins"
      label="Masuk ke portal (kembali ke Grand Hall)"
      position={position}
      onActivate={() => startTransition("hall", "spiral")}
    >
      <mesh ref={mesh} position={[0, 1.35, 0.02]}>
        <planeGeometry args={[1.42, 2.2]} />
        <meshBasicMaterial
          map={tex}
          toneMapped={false}
          transparent
          opacity={0.96}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight position={[0, 1.5, 0.8]} intensity={28} distance={12} decay={2} color="#8fd8ff" />
    </Interactive>
  );
}

export function AncientRuinsWorld() {
  const stone = useMemo(() => withRepeat(stoneTex(41, "#8f8778"), 4, 4), []);
  const stoneWall = useMemo(() => withRepeat(stoneTex(42, "#90887a"), 3, 2), []);
  const cracks = useMemo(() => [crackTex(1), crackTex(2), crackTex(3), crackTex(4)], []);
  const portalCarving = useMemo(
    () =>
      plaqueTex(
        9,
        portfolioById["ruins-statue-1"]?.inscription?.glyphs ??
          "0 3 7 2 11 5 1 9 4 12 6 10 8 3 0 11 5 7 2 13 9 1 6 4 12 8",
      ),
    [],
  );
  const stoneMaps = useMemo(
    () =>
      [
        "altar-step1",
        "altar-step2",
        "altar-step3",
        "stone-column",
        "portal-pillar-left",
        "portal-pillar-right",
        "portal-lintel",
        "portal-chunk",
      ].map((material) => ({ material, map: stoneWall })),
    [stoneWall],
  );
  const [portal, setPortal] = useState<"off" | "arc" | "gather" | "on">("off");
  const portalTl = useRef<gsap.core.Timeline | null>(null);
  useEffect(() => {
    return () => {
      portalTl.current?.kill();
    };
  }, []);

  const activatePortal = () => {
    const st = useStore.getState();
    if (portal !== "off" || st.transitioning) return;
    st.setTransitioning(true);
    const pose = lookPose([0.6, 1.7, 0.2], [2.7, 1.45, -6.9], 62);
    cameraCtl.current?.focus([{ ...pose, duration: 0.55 }]);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPortal("on");
      st.setTransitioning(false);
      cameraCtl.current?.release();
      return;
    }
    portalTl.current?.kill();
    const tl = gsap.timeline({
      onComplete: () => {
        setPortal("on");
        useStore.getState().setTransitioning(false);
        cameraCtl.current?.release();
      },
    });
    tl.call(() => setPortal("arc"), undefined, 0);
    tl.call(() => setPortal("gather"), undefined, 0.75);
    tl.to({}, { duration: 2.45 }, 0);
    portalTl.current = tl;
  };

  return (
    <>
      <color attach="background" args={["#16130f"]} />
      <fog attach="fog" args={["#16130f", 14, 40]} />

      <ambientLight intensity={0.8} color="#d0c6b6" />
      <hemisphereLight args={["#e8dcc4", "#453f33", 0.55]} />
      <directionalLight position={[-4, 12, 8]} intensity={1.7} color="#ffe7c2" />
      <pointLight position={[0, 6.4, -0.5]} intensity={70} distance={30} decay={2} color="#ffd9a8" />

      {/* temple floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]}>
        <planeGeometry args={[13.8, 15.2]} />
        <meshStandardMaterial map={stone} roughness={0.95} color="#c0b39d" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1.2]}>
        <ringGeometry args={[4.5, 4.72, 64]} />
        <meshStandardMaterial color="#a58f5f" metalness={0.5} roughness={0.55} />
      </mesh>
      {/* cracks spreading across the floor */}
      {FLOOR_CRACKS.map(([x, z, rot, s], i) => (
        <Crack
          key={`fc-${i}`}
          map={cracks[i % cracks.length]}
          position={[x, 0.027, z]}
          rotation={[-Math.PI / 2, 0, rot]}
          size={[s, s]}
        />
      ))}

      {/* walls + ceiling: clearly inside the temple */}
      <mesh position={[-6.9, CEIL_H / 2, -0.5]}>
        <boxGeometry args={[0.45, CEIL_H, 15.2]} />
        <meshStandardMaterial map={stoneWall} color="#a69c8c" roughness={1} />
      </mesh>
      <mesh position={[6.9, CEIL_H / 2, -0.5]}>
        <boxGeometry args={[0.45, CEIL_H, 15.2]} />
        <meshStandardMaterial map={stoneWall} color="#a69c8c" roughness={1} />
      </mesh>
      <mesh position={[0, CEIL_H / 2, -8.0]}>
        <boxGeometry args={[14.3, CEIL_H, 0.45]} />
        <meshStandardMaterial map={stoneWall} color="#9f9585" roughness={1} />
      </mesh>
      <mesh position={[0, CEIL_H / 2, 7.1]}>
        <boxGeometry args={[14.3, CEIL_H, 0.45]} />
        <meshStandardMaterial map={stoneWall} color="#8f8677" roughness={1} />
      </mesh>
      {/* cracks on the side walls */}
      <Crack
        map={cracks[3]}
        position={[-6.672, 3.6, -2.2]}
        rotation={[0, Math.PI / 2, 0]}
        size={[3.4, 3.4]}
      />
      <Crack
        map={cracks[0]}
        position={[6.672, 2.8, 1.6]}
        rotation={[0, -Math.PI / 2, 0]}
        size={[3.0, 3.0]}
      />
      {/* dark entrance doorway behind the visitor */}
      <group position={[0, 1.9, 6.84]} rotation={[0, Math.PI, 0]}>
        <mesh>
          <planeGeometry args={[2.6, 3.8]} />
          <meshStandardMaterial color="#050505" roughness={1} />
        </mesh>
        {([-1.55, 1.55] as const).map((x) => (
          <mesh key={x} position={[x, 0, 0.12]}>
            <boxGeometry args={[0.5, 4.2, 0.35]} />
            <meshStandardMaterial map={stoneWall} color="#b5ab98" roughness={1} />
          </mesh>
        ))}
        <mesh position={[0, 2.05, 0.12]}>
          <boxGeometry args={[3.6, 0.5, 0.35]} />
          <meshStandardMaterial map={stoneWall} color="#b5ab98" roughness={1} />
        </mesh>
      </group>
      {/* coffered ceiling + cross beams (raised) */}
      <mesh position={[0, CEIL_H - 0.05, -0.5]}>
        <boxGeometry args={[14.3, 0.35, 15.2]} />
        <meshStandardMaterial color="#2e2821" roughness={1} />
      </mesh>
      {CEILING_CRACKS.map(([x, z, rot, s], i) => (
        <Crack
          key={`cc-${i}`}
          map={cracks[(i + 1) % cracks.length]}
          position={[x, CEIL_H - 0.23, z]}
          rotation={[Math.PI / 2, 0, rot]}
          size={[s, s]}
        />
      ))}
      {BEAMS_Z.map((z) => (
        <mesh key={z} position={[0, CEIL_H - 0.42, z]}>
          <boxGeometry args={[13.6, 0.36, 0.38]} />
          <meshStandardMaterial color="#40372d" roughness={0.95} />
        </mesh>
      ))}

      {/* interior colonnades + entablature */}
      {([-5.95, 5.95] as const).map((x) => (
        <group key={x}>
          <mesh position={[x, CEIL_H - 0.42, -0.5]}>
            <boxGeometry args={[0.9, 0.5, 14.8]} />
            <meshStandardMaterial map={stoneWall} color="#9c9282" roughness={1} />
          </mesh>
          {COLUMNS_Z.map((z) => (
            <group key={z} position={[x, 0, z]}>
              <Gltf
                url="/models/ruins/column.glb"
                maps={stoneMaps}
                fallback={
                  <>
                    <mesh position={[0, 0.16, 0]}>
                      <boxGeometry args={[1.0, 0.32, 1.0]} />
                      <meshStandardMaterial color="#8f8778" roughness={1} />
                    </mesh>
                    <mesh position={[0, 3.97, 0]}>
                      <cylinderGeometry args={[0.36, 0.43, 7.3, 14]} />
                      <meshStandardMaterial map={stoneWall} color="#b8ae9c" roughness={0.95} />
                    </mesh>
                    <mesh position={[0, 7.72, 0]}>
                      <boxGeometry args={[0.98, 0.28, 0.98]} />
                      <meshStandardMaterial color="#a79d8b" roughness={0.95} />
                    </mesh>
                  </>
                }
              />
            </group>
          ))}
        </group>
      ))}

      {/* braziers + central ritual altar (statues ring it) */}
      <Brazier position={[-4.4, 0, 0.9]} />
      <Brazier position={[4.4, 0, 0.9]} />
      <group position={ALTAR}>
        <Gltf
          url="/models/ruins/altar.glb"
          maps={stoneMaps}
          fallback={
            <>
              {/* stepped base */}
              <mesh position={[0, 0.14, 0]}>
                <boxGeometry args={[2.5, 0.28, 1.8]} />
                <meshStandardMaterial map={stoneWall} color="#aaa08d" roughness={0.95} />
              </mesh>
              <mesh position={[0, 0.42, 0]}>
                <boxGeometry args={[2.1, 0.3, 1.4]} />
                <meshStandardMaterial map={stoneWall} color="#b8ae9b" roughness={0.95} />
              </mesh>
              <mesh position={[0, 0.86, 0]}>
                <boxGeometry args={[1.7, 0.6, 1.05]} />
                <meshStandardMaterial map={stoneWall} color="#b2a895" roughness={0.95} />
              </mesh>
              <mesh position={[0, 1.22, 0]}>
                <boxGeometry args={[1.98, 0.16, 1.3]} />
                <meshStandardMaterial color="#a59b88" roughness={0.95} />
              </mesh>
              {/* carved gold trim on the front */}
              <mesh position={[0, 0.88, 0.53]}>
                <boxGeometry args={[1.5, 0.08, 0.03]} />
                <meshStandardMaterial color="#c2a262" metalness={0.55} roughness={0.45} />
              </mesh>
              <mesh position={[0, 1.44, 0]}>
                <cylinderGeometry args={[0.42, 0.24, 0.3, 14]} />
                <meshStandardMaterial color="#6a5f50" metalness={0.4} roughness={0.7} />
              </mesh>
              <mesh position={[0, 1.72, 0]}>
                <coneGeometry args={[0.25, 0.52, 8]} />
                <meshStandardMaterial color="#ffb15c" emissive="#ff8a2e" emissiveIntensity={1.7} />
              </mesh>
            </>
          }
        />
        <pointLight position={[0, 1.8, 0]} intensity={24} distance={10} decay={2} color="#ff9c4a" />
      </group>

      {/* Greek statues — each with its own inscribed plaque at the foot */}
      {STATUES.map((s) => {
        const glyphs =
          portfolioById[s.id]?.inscription?.glyphs ??
          "0 3 7 2 11 5 1 9 4 12 6 10 8 3 0 11 5 7 2 13 9 1 6 4 12 8";
        const dx = CAM_X - s.x;
        const dz = CAM_Z - s.z;
        const len = Math.hypot(dx, dz) || 1;
        const ux = dx / len;
        const uz = dz / len;
        // The rear statue's direct approach passes through the central altar, so
        // the visitor steps around its right side before crouching at the plaque.
        const approach =
          s.seed === 3
            ? {
                ...lookPose([1.85, 1.55, -0.45], [0, 1.3, -3.2], 60, 0.35),
                duration: 0.7,
              }
            : {
                ...lookPose([s.x + ux * 3.5, 1.55, s.z + uz * 3.5], [s.x, 1.4, s.z], 60, 0.35),
                duration: 0.6,
              };
        const crouch =
          s.seed === 3
            ? {
                ...lookPose([1.2, 0.95, -1.65], [0, 0.5, -3.18], 60, 0.5),
                duration: 0.6,
              }
            : {
                ...lookPose(
                  [s.x + ux * 2.8, 0.9, s.z + uz * 2.8],
                  [s.x + ux * 0.92, 0.5, s.z + uz * 0.92],
                  60,
                  0.52,
                ),
                duration: 0.6,
              };
        return (
          <Interactive
            key={s.id}
            id={s.id}
            label={`Baca prasasti patung Yunani ${s.seed}`}
            contentId={s.id}
            focus={[approach, crouch]}
            position={[s.x, 0, s.z]}
            rotation={[0, Math.atan2(CAM_X - s.x, CAM_Z - s.z), 0]}
          >
            <GreekStatue damage={s.damage} />
            {/* plaque at the foot of this statue */}
            <group position={[0, 0, 0.92]}>
              <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[1.42, 0.4, 0.5]} />
                <meshStandardMaterial color="#5b564d" roughness={1} />
              </mesh>
              <mesh position={[0, 0.47, 0.03]} rotation={[-0.42, 0, 0]}>
                <boxGeometry args={[1.32, 0.5, 0.08]} />
                <meshStandardMaterial color="#4a463f" roughness={1} />
              </mesh>
              <mesh position={[0, 0.5, 0.075]} rotation={[-0.42, 0, 0]}>
                <planeGeometry args={[1.2, 0.4]} />
                <meshStandardMaterial
                  map={plaqueTex(s.seed, glyphs)}
                  emissiveMap={plaqueTex(s.seed, glyphs)}
                  emissive="#ffffff"
                  emissiveIntensity={0.15}
                  roughness={0.95}
                />
              </mesh>
            </group>
          </Interactive>
        );
      })}

      {/* damaged Π-shaped portal — inactive until the console powers it */}
      <group position={RUINS_PORTAL_POS}>
        <Gltf
          url="/models/ruins/portal-frame.glb"
          maps={stoneMaps}
          fallback={
            <>
              <mesh position={[-0.95, 1.3, 0]}>
                <boxGeometry args={[0.5, 2.9, 0.55]} />
                <meshStandardMaterial map={stoneWall} color="#9c9586" roughness={1} />
              </mesh>
              <mesh position={[0.95, 1.05, 0]} rotation={[0, 0, 0.02]}>
                <boxGeometry args={[0.5, 2.4, 0.55]} />
                <meshStandardMaterial map={stoneWall} color="#928c7e" roughness={1} />
              </mesh>
              <mesh position={[-0.25, 2.85, 0]} rotation={[0, 0, 0.035]}>
                <boxGeometry args={[1.9, 0.5, 0.55]} />
                <meshStandardMaterial map={stoneWall} color="#9c9586" roughness={1} />
              </mesh>
              {/* broken chunk fallen in front */}
              <mesh position={[0.72, 0.22, 0.55]} rotation={[0.3, 0.5, 0.4]}>
                <boxGeometry args={[0.7, 0.45, 0.5]} />
                <meshStandardMaterial map={stoneWall} color="#8a8375" roughness={1} />
              </mesh>
            </>
          }
        />
        {/* carvings on the pillars */}
        {([-0.95, 0.95] as const).map((x) => (
          <mesh
            key={x}
            position={[x, x < 0 ? 1.4 : 1.1, 0.285]}
            rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          >
            <planeGeometry args={[0.42, 1.6]} />
            <meshStandardMaterial map={portalCarving} roughness={1} />
          </mesh>
        ))}
        {/* cracks running through the portal pillars and lintel */}
        <Crack map={cracks[0]} position={[0.95, 1.05, 0.3]} rotation={[0, 0, 0.06]} size={[0.48, 1.9]} />
        <Crack map={cracks[1]} position={[-0.95, 1.45, 0.3]} rotation={[0, 0, -0.04]} size={[0.46, 2.1]} />
        <Crack map={cracks[2]} position={[-0.2, 2.82, 0.3]} rotation={[0, 0, 0.05]} size={[1.75, 0.55]} />
        {/* dormant portal surface */}
        <mesh position={[0, 1.35, 0.0]}>
          <planeGeometry args={[1.42, 2.2]} />
          <meshStandardMaterial
            color="#0b1018"
            emissive="#203252"
            emissiveIntensity={portal === "off" ? 0.12 : 0.45}
            roughness={0.5}
            metalness={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
        {portal === "arc" && <PortalArcs />}
        {portal === "arc" && (
          <pointLight position={[0, 1.5, 0.9]} intensity={18} distance={10} decay={2} color="#8fe6ff" />
        )}
        {portal === "gather" && <PortalParticles target={[0, 1.35, 0.25]} />}
      </group>
      {portal === "on" && <PoweredPortal position={RUINS_PORTAL_POS} />}

      {/* portal activation console beside the portal */}
      {portal === "off" ? (
        <Interactive
          id="ruins-activate-portal"
          label="Aktifkan portal"
          position={[1.7, 0, -6.5]}
          onActivate={activatePortal}
        >
          <PortalConsole on />
        </Interactive>
      ) : (
        <group position={[1.7, 0, -6.5]}>
          <PortalConsole on={false} />
        </group>
      )}
    </>
  );
}
