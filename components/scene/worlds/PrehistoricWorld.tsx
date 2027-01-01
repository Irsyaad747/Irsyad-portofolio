"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { cavePaintingTex, rockTex, withRepeat } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { lookPose } from "@/lib/cameraBus";
import { Interactive } from "../Interactive";
import { Gltf } from "../Gltf";

const BONE = { color: "#d8cfb8", roughness: 0.9 };
const seededRock = (n: number) => {
  const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};

function Skull({ scale = 1 }: { scale?: number }) {
  const procedural = (
    <group scale={scale}>
      {/* cranium */}
      <mesh position={[0, 0.34, 0]} scale={[0.9, 1, 1.05]}>
        <sphereGeometry args={[0.27, 18, 14]} />
        <meshStandardMaterial color="#d8cfb8" roughness={0.9} />
      </mesh>
      {/* face / jaw */}
      <mesh position={[0, 0.13, 0.08]}>
        <boxGeometry args={[0.3, 0.26, 0.3]} />
        <meshStandardMaterial color="#cfc5ac" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.02, 0.12]}>
        <boxGeometry args={[0.26, 0.1, 0.26]} />
        <meshStandardMaterial color="#c4b99f" roughness={0.9} />
      </mesh>
      {/* eye sockets, nose */}
      {([-0.11, 0.11] as const).map((x) => (
        <mesh key={x} position={[x, 0.2, 0.23]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#14100b" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 0.11, 0.24]}>
        <coneGeometry args={[0.04, 0.09, 3]} />
        <meshStandardMaterial color="#14100b" roughness={1} />
      </mesh>
      {/* teeth line */}
      <mesh position={[0, 0.03, 0.255]}>
        <boxGeometry args={[0.2, 0.025, 0.01]} />
        <meshStandardMaterial color="#e8e0cc" roughness={0.8} />
      </mesh>
    </group>
  );
  return <Gltf url="/models/prehistoric/skull.glb" scale={scale} fallback={procedural} />;
}

function AnimalSkull({
  position,
  rotation,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.14, 0]} scale={[0.85, 0.75, 1.1]}>
        <sphereGeometry args={[0.27, 14, 10]} />
        <meshStandardMaterial {...BONE} />
      </mesh>
      <mesh position={[0, 0.07, 0.33]} scale={[0.62, 0.52, 1.2]}>
        <sphereGeometry args={[0.19, 12, 8]} />
        <meshStandardMaterial {...BONE} />
      </mesh>
      {([-0.14, 0.14] as const).map((x) => (
        <mesh key={x} position={[x, 0.15, 0.24]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#14100b" roughness={1} />
        </mesh>
      ))}
      {/* curved horns */}
      {([-1, 1] as const).map((s) => (
        <mesh key={s} position={[s * 0.25, 0.3, 0.02]} rotation={[0, 0, s * -0.85]}>
          <coneGeometry args={[0.065, 0.48, 7]} />
          <meshStandardMaterial {...BONE} />
        </mesh>
      ))}
      {/* tusks */}
      {([-1, 1] as const).map((s) => (
        <mesh key={s} position={[s * 0.1, -0.02, 0.45]} rotation={[0.5, 0, s * 0.15]}>
          <coneGeometry args={[0.035, 0.24, 6]} />
          <meshStandardMaterial color="#e6dcc3" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

/** Ribcage half-buried along the right side of the tunnel. */
function Ribcage() {
  const ribsZ = [-5.3, -5.75, -6.2, -6.65, -7.1, -7.55];
  const focus = useMemo(
    () => ({
      ...lookPose([0.1, 1.55, -3.1], [1.65, 0.75, -6.0], 58, 0.45),
      duration: 0.9,
    }),
    [],
  );
  const procedural = (
    <group>
      {ribsZ.map((z, i) => (
        <mesh key={z} position={[1.65, 0.06, z]} scale={[0.72, 1.2 - i * 0.04, 1]}>
          <torusGeometry args={[0.95, 0.065, 8, 20, Math.PI]} />
          <meshStandardMaterial {...BONE} />
        </mesh>
      ))}
      {/* spine ridge along the top of the ribs */}
      <mesh position={[1.65, 1.17, -6.42]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 2.8, 10]} />
        <meshStandardMaterial {...BONE} />
      </mesh>
      {ribsZ.map((z) => (
        <mesh key={`v${z}`} position={[1.65, 1.13, z]}>
          <sphereGeometry args={[0.12, 10, 8]} />
          <meshStandardMaterial {...BONE} />
        </mesh>
      ))}
      <AnimalSkull position={[1.62, 0.16, -4.55]} rotation={[0.1, 0.35, 0.15]} />
    </group>
  );
  return (
    <Interactive
      id="prehistoric-ribcage"
      label="Periksa tulang rusuk & tengkorak hewan"
      contentId="prehistoric-ribcage"
      focus={focus}
    >
      <Gltf url="/models/prehistoric/ribcage.glb" fallback={procedural} />
    </Interactive>
  );
}

export function PrehistoricWorld() {
  const rock = useMemo(() => withRepeat(rockTex(61, "#6b5745"), 4, 2), []);
  const floorTex = useMemo(() => withRepeat(rockTex(62, "#4a3a2a"), 3, 6), []);
  const shell = useMemo(() => {
    const g = new THREE.CylinderGeometry(3.1, 3.1, 17, 36, 10, true);
    const pos = g.attributes.position;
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
    g.computeVertexNormals();
    return g;
  }, []);
  const paint1 = useMemo(() => cavePaintingTex(1), []);
  const paint2 = useMemo(() => cavePaintingTex(2), []);
  const paint3 = useMemo(() => cavePaintingTex(3), []);
  const paintMat = { transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 };
  const caveMaps = useMemo(
    () => [
      { material: "cave-wall", map: rock },
      { material: "cave-floor", map: floorTex },
      { material: "cave-stalactite", map: rock },
      { material: "cave-boulder", map: rock },
      { material: "cave-end-rock", map: rock },
    ],
    [rock, floorTex],
  );
  const slabMaps = useMemo(() => [{ material: "slab-rock", map: rock }], [rock]);

  return (
    <>
      <color attach="background" args={["#070504"]} />
      <fog attach="fog" args={["#070504", 14, 36]} />

      <ambientLight intensity={0.48} color="#b39a80" />
      <hemisphereLight args={["#8f7a63", "#1a130d", 0.4]} />
      <pointLight position={[0, 2.9, 1.4]} intensity={30} distance={16} decay={2} color="#ffb066" />
      <pointLight position={[0, 3.0, -5.5]} intensity={26} distance={15} decay={2} color="#d9a878" />

      {/* uneven cave tunnel shell + floor + rocks (runs along Z from +5.5 to -11.5) */}
      <Gltf
        url="/models/prehistoric/cave-shell.glb"
        maps={caveMaps}
        fallback={
          <>
            <mesh
              position={[0, 2.55, -3.0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[1.2, 1, 0.85]}
              geometry={shell}
            >
              <meshStandardMaterial
                map={rock}
                side={THREE.BackSide}
                roughness={1}
                color="#b7a086"
                flatShading
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -3.0]}>
              <planeGeometry args={[8.2, 19]} />
              <meshStandardMaterial map={floorTex} color="#8b7660" roughness={1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -3.0]}>
              <planeGeometry args={[2.4, 18.5]} />
              <meshStandardMaterial color="#5c4833" roughness={1} />
            </mesh>
            {([
              [-2.4, 4.45, -1.4, 1.1],
              [2.1, 4.45, -4.6, 1.0],
              [-1.0, 4.55, -7.6, 1.15],
              [2.5, 4.55, -8.8, 0.9],
            ] as const).map(([x, y, z, h], i) => (
              <mesh key={i} position={[x, y, z]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.28, h, 7]} />
                <meshStandardMaterial map={rock} color="#8a7562" roughness={1} />
              </mesh>
            ))}
            {([
              [-3.0, 0.38, 0.6, 0.8],
              [2.9, 0.45, 0.4, 0.95],
              [-2.9, 0.4, -3.6, 0.85],
              [-2.6, 0.34, -8.6, 0.7],
            ] as const).map(([x, y, z, s], i) => (
              <mesh key={i} position={[x, y, z]} rotation={[i, i * 0.7, 0]} scale={[s, s * 0.7, s]}>
                <dodecahedronGeometry args={[0.8, 0]} />
                <meshStandardMaterial map={rock} color="#7d6a57" roughness={1} />
              </mesh>
            ))}
            {([
              [-2.2, 1.2, -10.75, 1.85],
              [-0.8, 0.85, -10.55, 1.45],
              [0.9, 1.3, -10.65, 1.75],
              [2.3, 1.05, -10.8, 1.55],
              [-1.65, 2.75, -10.85, 1.55],
              [0.15, 2.65, -10.7, 1.85],
              [1.75, 2.55, -10.9, 1.4],
              [0, 0.45, -10.5, 1.25],
              [0.35, 3.75, -10.75, 1.35],
            ] as const).map(([x, y, z, s], i) => (
              <mesh key={i} position={[x, y, z]} rotation={[i * 0.7, i * 0.5, i * 0.9]}>
                <dodecahedronGeometry args={[s, 0]} />
                <meshStandardMaterial map={rock} color="#7a6755" roughness={1} flatShading />
              </mesh>
            ))}
          </>
        }
      />

      {/* pigment painted straight onto the LEFT rock wall — interactive, "About Me" (dummy) */}
      <Interactive
        id="prehistoric-painting"
        label="Amati lukisan gua"
        contentId="prehistoric-painting"
        focus={{ ...lookPose([-0.7, 2.0, -1.6], [-3.35, 2.1, -2.6], 58, 0.5), duration: 0.9 }}
        position={[-3.35, 2.1, -2.6]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <mesh>
          <planeGeometry args={[2.8, 1.4]} />
          <meshStandardMaterial map={paint1} {...paintMat} />
        </mesh>
      </Interactive>

      {/* more pigment paintings directly on the RIGHT wall */}
      <mesh position={[3.35, 2.15, -4.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.6, 1.3]} />
        <meshStandardMaterial map={paint2} {...paintMat} />
      </mesh>
      <mesh position={[3.3, 2.1, -7.6]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.3, 1.2]} />
        <meshStandardMaterial map={paint3} {...paintMat} />
      </mesh>

      {/* skull & bones on a stone slab — interactive, "About Me" (dummy) */}
      <Interactive
        id="prehistoric-skull"
        label="Periksa tengkorak & tulang"
        contentId="prehistoric-skull"
        focus={{ ...lookPose([0.05, 1.55, 1.75], [1.55, 0.5, -0.7], 56, 0.42), duration: 0.85 }}
        position={[1.55, 0, -0.7]}
        rotation={[0, -0.35, 0]}
      >
        <Gltf
          url="/models/prehistoric/slab.glb"
          maps={slabMaps}
          fallback={
            <mesh position={[0, 0.18, 0]}>
              <boxGeometry args={[1.8, 0.36, 1.1]} />
              <meshStandardMaterial map={rock} color="#7a6a58" roughness={1} />
            </mesh>
          }
        />
        <group position={[0, 0.36, 0]}>
          <Skull scale={1.15} />
        </group>
        {(
          [
            [0.58, 0.42, 0.15, [0.2, 0.4, 1.3], 0.58],
            [-0.58, 0.41, 0.2, [0.1, -0.3, 1.45], 0.48],
            [0.62, 0.41, -0.25, [1.5, 0, 0.3], 0.42],
          ] as [number, number, number, [number, number, number], number][]
        ).map(([x, y, z, r, len], i) => (
          <Gltf
            key={i}
            url="/models/prehistoric/bone.glb"
            position={[x, y, z]}
            rotation={r}
            scale={[0.9, len / 0.72, 0.9]}
            fallback={
              <mesh position={[x, y, z]} rotation={r}>
                <cylinderGeometry args={[0.04, 0.035, len, 8]} />
                <meshStandardMaterial {...BONE} />
              </mesh>
            }
          />
        ))}
      </Interactive>

      {/* large animal ribcage + skull decoration on the right side */}
      <Ribcage />
      {/* loose bones further down the tunnel */}
      {([[-2.1, 0.12, -6.4, 0.7], [-2.35, 0.1, -6.9, -0.4], [0.7, 0.1, -8.9, 0.2]] as const).map(
        ([x, y, z, r], i) => (
          <Gltf
            key={i}
            url="/models/prehistoric/bone.glb"
            position={[x, y, z]}
            rotation={[Math.PI / 2, 0, r]}
            fallback={
              <mesh position={[x, y, z]} rotation={[Math.PI / 2, 0, r]}>
                <cylinderGeometry args={[0.045, 0.03, 0.72, 8]} />
                <meshStandardMaterial {...BONE} />
              </mesh>
            }
          />
        ),
      )}

      {/* glowing cave mouth BEHIND the visitor, shaped to the tunnel opening */}
      <Interactive
        id="exit-prehistoric"
        label="Kembali ke Grand Hall (mulut gua bercahaya)"
        position={[0, 2.45, 5.42]}
        onActivate={() => startTransition("hall", "light")}
      >
        <mesh scale={[3.3, 2.3, 1]}>
          <circleGeometry args={[1, 48]} />
          <meshBasicMaterial color="#ffe8bd" toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 0.02]} scale={[2.5, 1.72, 1]}>
          <circleGeometry args={[1, 40]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.62}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        {/* rough rocks hugging the elliptical opening */}
        {Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const lx = Math.cos(a) * 3.35;
          const ly = Math.sin(a) * 2.35;
          if (ly < -1.95) return null;
          const s = 0.42 + seededRock(i) * 0.28;
          return (
            <mesh
              key={i}
              position={[lx, ly, -0.06]}
              rotation={[i * 0.5, i * 0.7, i]}
              scale={[s * 1.2, s, s]}
            >
              <dodecahedronGeometry args={[1, 0]} />
              <meshStandardMaterial map={rock} color="#87725c" roughness={1} flatShading />
            </mesh>
          );
        })}
        <pointLight position={[0, 0, -0.8]} intensity={30} distance={14} decay={2} color="#ffe2b0" />
      </Interactive>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 4.5]}>
        <planeGeometry args={[4.4, 1.7]} />
        <meshBasicMaterial color="#ffdca8" transparent opacity={0.22} />
      </mesh>
    </>
  );
}
