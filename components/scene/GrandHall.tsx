"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { plasterTex, labelTex, withRepeat, woodTex } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { curtainPosition, WORLD_IDS, WORLD_INFO } from "@/lib/views";
import { Interactive } from "./Interactive";

// Deterministic scattered debris (abandoned, messy hall).
const DEBRIS: [number, number, number, number, number][] = [
  [2.6, 0.12, 1.4, 0.5, 0.55],
  [3.5, 0.08, 2.3, -0.9, 0.35],
  [-2.2, 0.1, 2.9, 0.25, 0.5],
  [-3.6, 0.09, 1.8, 1.2, 0.4],
  [1.8, 0.22, -3.1, 0.7, 0.9],
  [-2.9, 0.2, -2.6, -0.4, 0.8],
  [4.3, 0.12, -1.2, 0.15, 0.5],
  [-4.4, 0.14, -0.4, 1.0, 0.55],
  [0.9, 0.06, 3.9, 0.9, 0.3],
];

export function GrandHall() {
  const wallTex = useMemo(() => withRepeat(plasterTex(3), 5, 2), []);
  const floorTex = useMemo(() => withRepeat(woodTex(7, "#3a2a1c", "#1c130b"), 4, 4), []);
  const boardMat = useMemo(
    () => ({
      medieval: labelTex(WORLD_INFO.medieval.board, { bg: "#2b2118", fg: "#d6c69c", seed: 11 }),
      cyber: labelTex(WORLD_INFO.cyber.board, { bg: "#2b2118", fg: "#d6c69c", seed: 12 }),
      ruins: labelTex(WORLD_INFO.ruins.board, { bg: "#2b2118", fg: "#d6c69c", seed: 13 }),
      dream: labelTex(WORLD_INFO.dream.board, { bg: "#2b2118", fg: "#d6c69c", seed: 14 }),
      prehistoric: labelTex(WORLD_INFO.prehistoric.board, { bg: "#2b2118", fg: "#d6c69c", seed: 15 }),
    }),
    [],
  );

  return (
    <>
      <color attach="background" args={["#060504"]} />
      <fog attach="fog" args={["#080706", 9, 26]} />

      <ambientLight intensity={0.5} color="#b8a892" />
      <pointLight position={[0, 5.0, 0]} intensity={95} distance={30} decay={2} color="#ffd8a0" />
      <pointLight position={[0, 2.3, 1.5]} intensity={16} distance={15} decay={2} color="#e6d2b0" />

      {/* main floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[7, 64]} />
        <meshStandardMaterial map={floorTex} roughness={0.9} color="#c2b19c" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[5.75, 5.9, 64]} />
        <meshStandardMaterial color="#8a6f3a" roughness={0.6} metalness={0.3} />
      </mesh>

      {/* lower wall ring (ground level curtains sit in front of it) */}
      <mesh position={[0, 1.65, 0]}>
        <cylinderGeometry args={[6.9, 6.9, 3.3, 64, 1, true]} />
        <meshStandardMaterial map={wallTex} side={THREE.BackSide} roughness={1} color="#b0a696" />
      </mesh>
      {/* upper wall ring above the balcony */}
      <mesh position={[0, 5.35, 0]}>
        <cylinderGeometry args={[7.7, 7.7, 4.3, 64, 1, true]} />
        <meshStandardMaterial map={wallTex} side={THREE.BackSide} roughness={1} color="#847a6c" />
      </mesh>
      {/* dark ceiling */}
      <mesh position={[0, 7.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[7.8, 48]} />
        <meshStandardMaterial color="#16120e" roughness={1} />
      </mesh>

      {/* balcony ring + tiered audience benches (above the curtains) */}
      <mesh position={[0, 3.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.95, 7.75, 64]} />
        <meshStandardMaterial color="#2a1f15" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {[
        [5.95, 6.3, 3.5],
        [6.35, 6.7, 3.82],
        [6.75, 7.1, 4.14],
      ].map(([ri, ro, y], i) => (
        <group key={i}>
          <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ri, ro, 64]} />
            <meshStandardMaterial color="#3d2a18" roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, y + 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ro - 0.35, ro, 64]} />
            <meshStandardMaterial color="#24170d" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {/* railing */}
      <mesh position={[0, 4.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.98, 0.05, 8, 72]} />
        <meshStandardMaterial color="#7d6735" metalness={0.7} roughness={0.45} />
      </mesh>
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * 5.98, 3.72, Math.cos(a) * 5.98]}>
            <cylinderGeometry args={[0.03, 0.03, 0.95, 8]} />
            <meshStandardMaterial color="#6b5528" metalness={0.6} roughness={0.5} />
          </mesh>
        );
      })}

      {/* entrance corridor behind the visitor */}
      <group position={[0, 1.55, 6.86]}>
        <mesh rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.3, 2.9]} />
          <meshStandardMaterial color="#020203" roughness={1} />
        </mesh>
        <mesh position={[-1.3, 0, -0.05]}>
          <boxGeometry args={[0.35, 3.2, 0.35]} />
          <meshStandardMaterial color="#3a332b" roughness={0.95} />
        </mesh>
        <mesh position={[1.3, 0, -0.05]}>
          <boxGeometry args={[0.35, 3.2, 0.35]} />
          <meshStandardMaterial color="#3a332b" roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.55, -0.05]}>
          <boxGeometry args={[2.95, 0.35, 0.35]} />
          <meshStandardMaterial color="#3a332b" roughness={0.95} />
        </mesh>
      </group>

      {/* five world curtains around the lower ring */}
      {WORLD_IDS.map((world) => {
        const pos = curtainPosition(world);
        const rotY = Math.atan2(-pos[0], -pos[2]);
        const info = WORLD_INFO[world];
        return (
          <Interactive
            key={world}
            id={`enter-${world}`}
            label={`Masuk ke dunia ${info.name}`}
            position={pos}
            rotation={[0, rotY, 0]}
            onActivate={() => startTransition(world, "enter")}
          >
            {/* dark recess */}
            <mesh position={[0, 1.75, -0.1]}>
              <planeGeometry args={[2.5, 3.3]} />
              <meshStandardMaterial color="#04050a" roughness={1} />
            </mesh>
            {/* aged velvet drapes (same tone for every world — no per-world glow) */}
            <mesh position={[-0.82, 1.6, 0.06]}>
              <boxGeometry args={[0.55, 3.15, 0.16]} />
              <meshStandardMaterial color="#46638c" roughness={1} />
            </mesh>
            <mesh position={[0.82, 1.6, 0.06]}>
              <boxGeometry args={[0.55, 3.15, 0.16]} />
              <meshStandardMaterial color="#46638c" roughness={1} />
            </mesh>
            <mesh position={[0, 3.05, 0.08]}>
              <boxGeometry args={[2.6, 0.42, 0.18]} />
              <meshStandardMaterial color="#3a5276" roughness={1} />
            </mesh>
            {/* gold curtain rod */}
            <mesh position={[0, 3.32, 0.14]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.05, 0.05, 3, 10]} />
              <meshStandardMaterial color="#a8853f" metalness={0.8} roughness={0.4} />
            </mesh>
            {([-1.5, 1.5] as const).map((x) => (
              <mesh key={x} position={[x, 3.32, 0.14]}>
                <sphereGeometry args={[0.09, 12, 12]} />
                <meshStandardMaterial color="#b8913f" metalness={0.85} roughness={0.35} />
              </mesh>
            ))}
            {/* weathered nameboard */}
            <mesh position={[0, 4.02, 0.02]}>
              <planeGeometry args={[2.7, 0.68]} />
              <meshStandardMaterial map={boardMat[world]} roughness={0.9} />
            </mesh>
            <mesh position={[0, 4.02, -0.03]}>
              <boxGeometry args={[2.86, 0.82, 0.09]} />
              <meshStandardMaterial color="#20160e" roughness={0.95} />
            </mesh>
            {/* small warm floor marker (same for all) */}
            <mesh position={[0, 0.04, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.4, 0.12]} />
              <meshStandardMaterial
                color="#ffdca8"
                emissive="#ffdca8"
                emissiveIntensity={0.8}
              />
            </mesh>
          </Interactive>
        );
      })}

      {/* central chandelier */}
      <group position={[0, 5.6, 0]}>
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 2.2, 6]} />
          <meshStandardMaterial color="#2a241e" metalness={0.5} roughness={0.6} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.15, 0.045, 8, 48]} />
          <meshStandardMaterial color="#6d5827" metalness={0.75} roughness={0.45} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.18, 0]}>
          <torusGeometry args={[0.6, 0.035, 8, 36]} />
          <meshStandardMaterial color="#6d5827" metalness={0.75} roughness={0.45} />
        </mesh>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 1.15, 0.14, Math.cos(a) * 1.15]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial
                color="#ffe6b8"
                emissive="#ffcf8a"
                emissiveIntensity={2.2}
              />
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
