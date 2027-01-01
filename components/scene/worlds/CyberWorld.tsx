"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { billboardTex, windowsTex } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { lookPose } from "@/lib/cameraBus";
import { useStore } from "@/lib/store";
import { Interactive } from "../Interactive";
import { Gltf } from "../Gltf";

const BUILDINGS: {
  pos: [number, number];
  size: [number, number, number];
  hue: number;
  seed: number;
}[] = [
  // corner blocks around the scramble crossing (leave a 0.5m sidewalk from the road edge at ±5)
  { pos: [-10, -10.5], size: [9, 20, 9], hue: 200, seed: 1 },
  { pos: [10, -10.5], size: [9, 22, 9], hue: 300, seed: 2 },
  { pos: [-10.5, 11], size: [10, 18, 9], hue: 190, seed: 3 },
  { pos: [10.5, 11], size: [10, 20, 9], hue: 210, seed: 4 },
  // deeper street walls
  { pos: [-17.5, -12], size: [6, 28, 10], hue: 260, seed: 5 },
  { pos: [17.5, -12], size: [6, 28, 10], hue: 200, seed: 6 },
  { pos: [-17.5, 12.5], size: [6, 24, 10], hue: 280, seed: 7 },
  { pos: [17.5, 12.5], size: [6, 24, 10], hue: 195, seed: 8 },
  // far end of the north avenue
  { pos: [-10, -25], size: [9, 30, 8], hue: 220, seed: 9 },
  { pos: [10, -25], size: [9, 30, 8], hue: 310, seed: 10 },
];

// Four spaced zebra stripes per road approach — empty centre, only the manhole.
const CROSS_OFFSETS = [-3.2, -1.07, 1.07, 3.2];
const CROSS_SIDES = [-6.1, 6.1] as const;

function Drone() {
  const ref = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const contentId = useStore((s) => s.contentId);
  const home = useMemo<[number, number, number]>(() => [1.8, 2.7, -2.6], []);
  const near = useMemo<[number, number, number]>(() => [0.55, 1.7, 1.15], []);
  const focus = useMemo(
    () => ({ ...lookPose([-0.35, 2.38, 4.35], [0.55, 1.6, 1.15], 58, 0.45), duration: 0.9 }),
    [],
  );

  useEffect(() => {
    const g = ref.current;
    if (!g) return;
    gsap.killTweensOf(g.position);
    gsap.to(g.position, {
      x: contentId === "cyber-drone" ? near[0] : home[0],
      y: contentId === "cyber-drone" ? near[1] : home[1],
      z: contentId === "cyber-drone" ? near[2] : home[2],
      duration: 0.85,
      ease: "power2.inOut",
    });
  }, [contentId, home, near]);

  useFrame(({ clock }) => {
    if (body.current) {
      body.current.position.y = Math.sin(clock.elapsedTime * 2.2) * 0.07;
      body.current.rotation.y = clock.elapsedTime * 0.5;
    }
  });

  return (
    <Interactive
      id="cyber-drone"
      label="Periksa drone"
      contentId="cyber-drone"
      focus={focus}
    >
      <group ref={ref} position={home} scale={1.3}>
        <group ref={body}>
          <Gltf
            url="/models/cyber/drone.glb"
            fallback={
              <>
                <mesh>
                  <boxGeometry args={[0.55, 0.22, 0.55]} />
                  <meshStandardMaterial
                    color="#33445f"
                    emissive="#122a40"
                    emissiveIntensity={0.8}
                    metalness={0.6}
                    roughness={0.35}
                  />
                </mesh>
                <mesh position={[0, 0.02, 0.28]}>
                  <sphereGeometry args={[0.085, 12, 12]} />
                  <meshStandardMaterial color="#7fe9ff" emissive="#39d5ff" emissiveIntensity={2} />
                </mesh>
                {[0, 1, 2, 3].map((i) => {
                  const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
                  const dx = Math.cos(a);
                  const dz = Math.sin(a);
                  return (
                    <group key={i} position={[dx * 0.5, 0.06, dz * 0.5]}>
                      <mesh rotation={[0, -a, 0]}>
                        <boxGeometry args={[0.4, 0.04, 0.06]} />
                        <meshStandardMaterial color="#242b3a" metalness={0.6} roughness={0.4} />
                      </mesh>
                      <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[0.16, 0.022, 6, 18]} />
                        <meshStandardMaterial color="#5ee7ff" emissive="#30c8ff" emissiveIntensity={1.6} />
                      </mesh>
                    </group>
                  );
                })}
              </>
            }
          />
        </group>
        <pointLight position={[0, -0.2, 0]} intensity={4} distance={5} decay={2} color="#48d6ff" />
      </group>
    </Interactive>
  );
}

/** Non-interactive decorative drone drifting at its own spot. */
function DecorDrone({
  position,
  phase,
  color = "#5ee7ff",
  scale = 1,
}: {
  position: [number, number, number];
  phase: number;
  color?: string;
  scale?: number;
}) {
  const g = useRef<THREE.Group>(null);
  const tint = useMemo(
    () => [
      { material: "drone-neon-eye", color },
      { material: "drone-neon-ring", color },
    ],
    [color],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.6 + phase;
    if (g.current) {
      g.current.position.y = position[1] + Math.sin(t * 1.4) * 0.22;
      g.current.rotation.y = t * 0.5;
    }
  });
  return (
    <group ref={g} position={position} scale={scale}>
      <Gltf
        url="/models/cyber/decor-drone.glb"
        tint={tint}
        fallback={
          <>
            <mesh>
              <boxGeometry args={[0.5, 0.2, 0.5]} />
              <meshStandardMaterial color="#1c2230" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.02, 0.26]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.8} />
            </mesh>
            {[0, 1, 2, 3].map((i) => {
              const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.42, 0.08, Math.sin(a) * 0.42]}>
                  <torusGeometry args={[0.15, 0.02, 6, 16]} />
                  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
                </mesh>
              );
            })}
          </>
        }
      />
    </group>
  );
}

/** Non-interactive advertising airship drifting high above the avenue. */
function Airship() {
  const g = useRef<THREE.Group>(null);
  const banner = useMemo(
    () => billboardTex("DUMMY ADS", "Portofolio segera hadir", 190, 9),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (g.current) {
      g.current.position.y = 8.8 + Math.sin(t * 0.5) * 0.3;
      g.current.rotation.z = Math.sin(t * 0.4) * 0.035;
      g.current.position.x = 1.5 + Math.sin(t * 0.22) * 0.8;
    }
  });
  return (
    <group ref={g} position={[1.5, 8.8, -21]}>
      <Gltf
        url="/models/cyber/airship.glb"
        fallback={
          <>
            <mesh scale={[5.2, 2.1, 2.5]}>
              <sphereGeometry args={[1, 24, 16]} />
              <meshStandardMaterial color="#5a6478" metalness={0.45} roughness={0.55} />
            </mesh>
            {/* neon band */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]}>
              <torusGeometry args={[2.52, 0.06, 8, 36]} />
              <meshStandardMaterial color="#3fe0ff" emissive="#3fe0ff" emissiveIntensity={1.4} />
            </mesh>
            {/* tail fins */}
            {([-1, 1] as const).map((s) => (
              <mesh key={s} position={[-4.7, 0, s * 0.7]} rotation={[s * 0.35, 0, 0]}>
                <boxGeometry args={[1.4, 0.12, 1.8]} />
                <meshStandardMaterial color="#2d3648" metalness={0.5} roughness={0.5} />
              </mesh>
            ))}
            <mesh position={[-4.8, 0.8, 0]}>
              <boxGeometry args={[1.2, 1.5, 0.12]} />
              <meshStandardMaterial color="#2d3648" metalness={0.5} roughness={0.5} />
            </mesh>
            {/* gondola */}
            <mesh position={[0, -2.1, 0]}>
              <boxGeometry args={[1.8, 0.5, 0.8]} />
              <meshStandardMaterial color="#1a2230" metalness={0.6} roughness={0.4} />
            </mesh>
            {([-2.8, 2.8] as const).map((x) => (
              <mesh key={x} position={[x, -2.65, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 1.3, 6]} />
                <meshStandardMaterial color="#8894aa" metalness={0.6} roughness={0.4} />
              </mesh>
            ))}
          </>
        }
      />
      {/* hanging advertising banner */}
      {([-0.09, 0.09] as const).map((z) => (
        <mesh key={z} position={[0, -4.25, z]} rotation={[0, z > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[6.4, 2.2]} />
          <meshStandardMaterial
            map={banner}
            emissiveMap={banner}
            emissive="#ffffff"
            emissiveIntensity={0.75}
            side={THREE.DoubleSide}
            roughness={0.7}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Parked / slow-looking static car on one of the approach roads. */
function Car({
  position,
  rotation,
  color,
}: {
  position: [number, number, number];
  rotation: number;
  color: string;
}) {
  const tint = useMemo(() => [{ material: "car-paint", color }], [color]);
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Gltf
        url="/models/cyber/car.glb"
        tint={tint}
        fallback={
          <>
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[1.85, 0.55, 4.1]} />
              <meshStandardMaterial color={color} metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.95, -0.15]}>
              <boxGeometry args={[1.6, 0.5, 2.1]} />
              <meshStandardMaterial color="#0c1220" metalness={0.4} roughness={0.25} />
            </mesh>
            {([[-0.92, 1.3], [0.92, 1.3], [-0.92, -1.3], [0.92, -1.3]] as const).map(([x, z], i) => (
              <mesh key={i} position={[x, 0.32, z]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.32, 0.32, 0.18, 14]} />
                <meshStandardMaterial color="#0d0f14" roughness={0.8} />
              </mesh>
            ))}
            {([-0.55, 0.55] as const).map((x) => (
              <mesh key={x} position={[x, 0.52, -2.07]}>
                <boxGeometry args={[0.35, 0.14, 0.04]} />
                <meshStandardMaterial color="#fff3cf" emissive="#ffe7a8" emissiveIntensity={1.5} />
              </mesh>
            ))}
            {([-0.55, 0.55] as const).map((x) => (
              <mesh key={x} position={[x, 0.52, 2.07]}>
                <boxGeometry args={[0.35, 0.12, 0.04]} />
                <meshStandardMaterial color="#ff3a5e" emissive="#ff2d55" emissiveIntensity={1.4} />
              </mesh>
            ))}
          </>
        }
      />
    </group>
  );
}

export function CyberWorld() {
  const billboards = useMemo(
    () => [
      {
        id: "cyber-project-1",
        label: "Baca papan iklan proyek 1",
        tex: billboardTex("PROYEK SATU", "Data proyek dummy", 195, 1),
        // flush on the east-facing wall of the back-left corner building (wall at x = -5.5)
        pos: [-5.42, 4.9, -8.6] as [number, number, number],
        rot: Math.PI / 2,
        focus: { ...lookPose([-1.2, 2.3, -8.1], [-5.4, 4.7, -8.6], 58, 0.5), duration: 0.9 },
      },
      {
        id: "cyber-project-2",
        label: "Baca papan iklan proyek 2",
        tex: billboardTex("PROYEK DUA", "Data proyek dummy", 315, 2),
        // flush on the west-facing wall of the back-right corner building (wall at x = +5.5)
        pos: [5.42, 4.9, -8.6] as [number, number, number],
        rot: -Math.PI / 2,
        focus: { ...lookPose([1.2, 2.3, -8.1], [5.4, 4.7, -8.6], 58, 0.5), duration: 0.9 },
      },
      {
        id: "cyber-project-3",
        label: "Baca panel dummy 1",
        tex: billboardTex("PANEL DUMMY", "Satu", 155, 3),
        // front wall of the back-left building (wall at z = -6)
        pos: [-8.0, 5.0, -5.9] as [number, number, number],
        rot: 0,
        focus: { ...lookPose([-1.5, 2.4, 0.5], [-8.0, 4.8, -5.9], 58, 0.55), duration: 0.9 },
      },
      {
        id: "cyber-project-4",
        label: "Baca panel dummy 2",
        tex: billboardTex("PANEL DUMMY", "Dua", 40, 4),
        pos: [8.0, 5.0, -5.9] as [number, number, number],
        rot: 0,
        focus: { ...lookPose([1.5, 2.4, 0.5], [8.0, 4.8, -5.9], 58, 0.55), duration: 0.9 },
      },
    ],
    [],
  );
  const buildingMaps = useMemo(
    () =>
      BUILDINGS.map((b) => {
        const tex = windowsTex(b.seed, b.hue);
        return [
          {
            material: "building-facade",
            map: tex,
            emissiveMap: tex,
            color: "#26304a",
            emissive: "#ffffff",
            emissiveIntensity: 0.85,
          },
        ];
      }),
    [],
  );
  const screenMaps = useMemo(
    () =>
      billboards.map((b) => [
        {
          material: "billboard-screen",
          map: b.tex,
          emissiveMap: b.tex,
          emissive: "#ffffff",
          emissiveIntensity: 0.9,
        },
      ]),
    [billboards],
  );

  return (
    <>
      <color attach="background" args={["#05060d"]} />
      <fog attach="fog" args={["#070a16", 26, 86]} />

      <ambientLight intensity={0.62} color="#8292cc" />
      <hemisphereLight args={["#6d7fc0", "#1a1d28", 0.45]} />
      <directionalLight position={[4, 18, 8]} intensity={0.85} color="#9fb2ff" />
      <pointLight position={[-4.2, 4.4, -8.0]} intensity={48} distance={20} decay={2} color="#35b7ff" />
      <pointLight position={[4.2, 4.4, -8.0]} intensity={48} distance={20} decay={2} color="#ff4fd8" />
      <pointLight position={[0, 3.2, 1.0]} intensity={16} distance={14} decay={2} color="#a5d8ff" />
      <pointLight position={[-7.4, 5.0, -5.0]} intensity={26} distance={15} decay={2} color="#7dffb0" />
      <pointLight position={[7.4, 5.0, -5.0]} intensity={26} distance={15} decay={2} color="#ffc46b" />

      {/* asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#11131a" roughness={0.72} metalness={0.18} />
      </mesh>

      {/* raised corner sidewalks + curb glow strips under the billboard buildings */}
      <Gltf
        url="/models/cyber/sidewalk.glb"
        fallback={
          <>
            {(
              [
                [-20.6, -20.6],
                [20.6, -20.6],
                [-20.6, 20.6],
                [20.6, 20.6],
              ] as const
            ).map(([x, z]) => (
              <mesh key={`${x}-${z}`} position={[x, 0.06, z]}>
                <boxGeometry args={[30.8, 0.12, 30.8]} />
                <meshStandardMaterial color="#2a2e38" roughness={0.9} />
              </mesh>
            ))}
            {([-5.12, 5.12] as const).map((x) => (
              <mesh key={x} position={[x, 0.05, -10.5]}>
                <boxGeometry args={[0.06, 0.04, 11]} />
                <meshStandardMaterial
                  color={x < 0 ? "#2bd9ff" : "#ff4fd8"}
                  emissive={x < 0 ? "#2bd9ff" : "#ff4fd8"}
                  emissiveIntensity={1.3}
                />
              </mesh>
            ))}
          </>
        }
      />

      {/* four zebra stripes per road approach; centre stays empty (manhole only) + lane markings */}
      <Gltf
        url="/models/cyber/markings.glb"
        fallback={
          <>
            {CROSS_SIDES.map((z) =>
              CROSS_OFFSETS.map((x) => (
                <mesh key={`z${z}-${x}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.03, z]}>
                  <planeGeometry args={[0.62, 2.2]} />
                  <meshStandardMaterial color="#d9dde4" roughness={0.85} />
                </mesh>
              )),
            )}
            {CROSS_SIDES.map((x) =>
              CROSS_OFFSETS.map((z) => (
                <mesh key={`x${x}-${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.032, z]}>
                  <planeGeometry args={[2.2, 0.62]} />
                  <meshStandardMaterial color="#d9dde4" roughness={0.85} />
                </mesh>
              )),
            )}
            {[-32, -29, -26, -23, -20, -17, -14, -11, -8].map((z) => (
              <mesh key={`n${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z]}>
                <planeGeometry args={[0.16, 1.8]} />
                <meshStandardMaterial color="#8c7a2a" roughness={0.9} />
              </mesh>
            ))}
            {[8, 11, 14, 17, 20, 23, 26].map((x) => (
              <mesh key={`x${x}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, 0]}>
                <planeGeometry args={[1.8, 0.16]} />
                <meshStandardMaterial color="#8c7a2a" roughness={0.9} />
              </mesh>
            ))}
            {[8, 11, 14, 17, 20, 23, 26].map((x) => (
              <mesh key={`x-${x}`} rotation={[-Math.PI / 2, 0, 0]} position={[-x, 0.02, 0]}>
                <planeGeometry args={[1.8, 0.16]} />
                <meshStandardMaterial color="#8c7a2a" roughness={0.9} />
              </mesh>
            ))}
            {[8, 11, 14, 17, 20].map((z) => (
              <mesh key={`s${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z]}>
                <planeGeometry args={[0.16, 1.8]} />
                <meshStandardMaterial color="#8c7a2a" roughness={0.9} />
              </mesh>
            ))}
          </>
        }
      />

      {/* buildings */}
      {BUILDINGS.map((b, i) => (
        <Gltf
          key={i}
          url="/models/cyber/building.glb"
          maps={buildingMaps[i]}
          position={[b.pos[0], b.size[1] / 2 + 0.12, b.pos[1]]}
          scale={b.size}
          fallback={
            <mesh position={[b.pos[0], b.size[1] / 2 + 0.12, b.pos[1]]}>
              <boxGeometry args={b.size} />
              <meshStandardMaterial
                map={windowsTex(b.seed, b.hue)}
                emissiveMap={windowsTex(b.seed, b.hue)}
                emissive="#ffffff"
                emissiveIntensity={0.85}
                roughness={0.7}
                color="#26304a"
              />
            </mesh>
          }
        />
      ))}

      {/* billboards mounted flush on the building facades */}
      {billboards.map((b) => (
        <Interactive
          key={b.id}
          id={b.id}
          label={b.label}
          contentId={b.id}
          focus={b.focus}
          position={b.pos}
          rotation={[0, b.rot, 0]}
        >
          <Gltf
            url="/models/cyber/billboard-screen.glb"
            maps={screenMaps[billboards.indexOf(b)]}
            fallback={
              <mesh>
                <planeGeometry args={[3.2, 3.2]} />
                <meshStandardMaterial
                  map={b.tex}
                  emissiveMap={b.tex}
                  emissive="#ffffff"
                  emissiveIntensity={0.9}
                  roughness={0.4}
                />
              </mesh>
            }
          />
          <Gltf
            url="/models/cyber/billboard-frame.glb"
            fallback={
              <>
                <mesh position={[0, 0, -0.06]}>
                  <boxGeometry args={[3.38, 3.38, 0.12]} />
                  <meshStandardMaterial color="#151a24" metalness={0.5} roughness={0.5} />
                </mesh>
                {/* mounting brackets bolted to the wall */}
                {([-1.25, 1.25] as const).map((y) => (
                  <mesh key={y} position={[0, y, -0.14]}>
                    <boxGeometry args={[2.9, 0.08, 0.12]} />
                    <meshStandardMaterial color="#2a3140" metalness={0.7} roughness={0.4} />
                  </mesh>
                ))}
              </>
            }
          />
        </Interactive>
      ))}

      <Drone />
      {/* spaced decorative drones */}
      <DecorDrone position={[-4.9, 3.7, -1.6]} phase={0} color="#5ee7ff" />
      <DecorDrone position={[5.2, 4.6, -5.8]} phase={2.1} color="#ff7be2" />
      <DecorDrone position={[-6.4, 5.8, -11.5]} phase={4.2} color="#9dffb0" scale={1.15} />
      <DecorDrone position={[4.2, 6.4, -15.5]} phase={1.2} color="#ffd27a" scale={0.9} />

      {/* non-interactive advertising airship */}
      <Airship />

      {/* several static vehicles on the approach roads */}
      <Car position={[-2.6, 0, -12.5]} rotation={Math.PI} color="#8f2c3a" />
      <Car position={[2.5, 0, -18.5]} rotation={0} color="#2f4f7a" />
      <Car position={[2.5, 0, 11.8]} rotation={Math.PI} color="#6a6f78" />
      <Car position={[13.2, 0, 2.5]} rotation={Math.PI / 2} color="#7a5a2c" />
      <Car position={[-13.8, 0, -2.5]} rotation={-Math.PI / 2} color="#2c6a64" />

      {/* patterned circular manhole at the centre of the intersection — return to Grand Hall */}
      <Interactive
        id="exit-cyber"
        label="Kembali ke Grand Hall (manhole berpola)"
        position={[0, 0.06, 0]}
        onActivate={() => startTransition("hall", "return")}
      >
        <Gltf
          url="/models/cyber/manhole.glb"
          fallback={
            <>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.88, 40]} />
                <meshStandardMaterial color="#232a36" metalness={0.8} roughness={0.38} />
              </mesh>
              {/* raised rim */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
                <ringGeometry args={[0.78, 0.88, 40]} />
                <meshStandardMaterial color="#3c4658" metalness={0.85} roughness={0.35} />
              </mesh>
              {/* cyan pattern rings */}
              {[0.68, 0.44, 0.2].map((r) => (
                <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
                  <ringGeometry args={[r, r + 0.045, 40]} />
                  <meshStandardMaterial color="#5ce6ff" emissive="#2bcfff" emissiveIntensity={1.5} />
                </mesh>
              ))}
              {/* radial spokes between the rings */}
              {Array.from({ length: 12 }).map((_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return (
                  <mesh
                    key={i}
                    position={[Math.sin(a) * 0.56, 0.014, Math.cos(a) * 0.56]}
                    rotation={[0, a, 0]}
                  >
                    <boxGeometry args={[0.035, 0.008, 0.19]} />
                    <meshStandardMaterial color="#4a5568" metalness={0.7} roughness={0.4} />
                  </mesh>
                );
              })}
              {/* outer bolts */}
              {Array.from({ length: 8 }).map((_, i) => {
                const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
                return (
                  <mesh key={i} position={[Math.sin(a) * 0.73, 0.018, Math.cos(a) * 0.73]}>
                    <cylinderGeometry args={[0.035, 0.035, 0.02, 6]} />
                    <meshStandardMaterial color="#7a879c" metalness={0.8} roughness={0.35} />
                  </mesh>
                );
              })}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <circleGeometry args={[0.16, 20]} />
                <meshStandardMaterial color="#5ce6ff" emissive="#2bcfff" emissiveIntensity={2} />
              </mesh>
            </>
          }
        />
        <pointLight position={[0, 0.9, 0]} intensity={8} distance={6} decay={2} color="#49d8ff" />
      </Interactive>
    </>
  );
}
