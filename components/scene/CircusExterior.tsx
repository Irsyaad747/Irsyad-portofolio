"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { labelTex, stripeTex, withRepeat } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { Interactive } from "./Interactive";

export function CircusExterior() {
  const stripe = useMemo(() => withRepeat(stripeTex(1), 2, 1), []);
  const roofStripe = useMemo(() => withRepeat(stripeTex(2), 3, 1), []);
  const sign = useMemo(
    () =>
      labelTex("BEYOND THE CURTAINS", {
        w: 1024,
        h: 160,
        bg: "#132443",
        fg: "#e3c57a",
        seed: 4,
      }),
    [],
  );

  const gold = { color: "#b8913f", metalness: 0.85, roughness: 0.35 };
  const blue = "#1c4d9c";

  return (
    <>
      <color attach="background" args={["#070b13"]} />
      <fog attach="fog" args={["#070b13", 14, 46]} />

      <ambientLight intensity={0.22} color="#8fa6c8" />
      <hemisphereLight args={["#33456b", "#14110c", 0.5]} />
      <directionalLight position={[-9, 14, 8]} intensity={1.15} color="#aebfe0" />
      <pointLight position={[0, 2.6, 7]} intensity={18} distance={14} decay={2} color="#ffd9a6" />

      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[40, 48]} />
        <meshStandardMaterial color="#1b1f1a" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 5.5]}>
        <circleGeometry args={[5, 32]} />
        <meshStandardMaterial color="#2a2620" roughness={1} />
      </mesh>

      {/* tent walls (bottom is at y=0.35) */}
      <group position={[0, 0.35, 0]}>
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[4.2, 4.3, 3.2, 64, 1, true]} />
          <meshStandardMaterial map={stripe} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        {/* conical roof */}
        <mesh position={[0, 5.25, 0]}>
          <coneGeometry args={[4.75, 4.1, 64, 1, true]} />
          <meshStandardMaterial map={roofStripe} roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        {/* gold trims */}
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.3, 0.09, 10, 64]} />
          <meshStandardMaterial {...gold} />
        </mesh>
        <mesh position={[0, 3.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.22, 0.1, 10, 64]} />
          <meshStandardMaterial {...gold} />
        </mesh>
        <mesh position={[0, 3.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.32, 0.06, 8, 64]} />
          <meshStandardMaterial {...gold} />
        </mesh>
        {/* gold medallions along the eave */}
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 4.28, 3.05, Math.cos(a) * 4.28]}>
              <sphereGeometry args={[0.13, 12, 12]} />
              <meshStandardMaterial {...gold} />
            </mesh>
          );
        })}
      </group>

      {/* top pole and flags */}
      <group position={[0, 7.6, 0]}>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.035, 0.045, 1.6, 10]} />
          <meshStandardMaterial {...gold} />
        </mesh>
        <mesh position={[0.5, 1.15, 0]} rotation={[0, 0, -0.05]}>
          <planeGeometry args={[1, 0.55]} />
          <meshStandardMaterial color={blue} side={THREE.DoubleSide} roughness={0.8} />
        </mesh>
        <mesh position={[0.5, 1.15, -0.01]} rotation={[0, 0, -0.05]}>
          <planeGeometry args={[0.5, 0.56]} />
          <meshStandardMaterial color="#eef2f6" side={THREE.DoubleSide} roughness={0.8} />
        </mesh>
      </group>
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 3.3, 5.6, -1.2]}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.02, 0.03, 1.4, 8]} />
            <meshStandardMaterial {...gold} />
          </mesh>
          <mesh position={[side * -0.3, 0.95, 0]} rotation={[0, 0, side * -0.05]}>
            <planeGeometry args={[0.6, 0.36]} />
            <meshStandardMaterial color="#e3c57a" side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* sign above entrance */}
      <mesh position={[0, 3.02, 4.51]}>
        <planeGeometry args={[2.9, 0.48]} />
        <meshStandardMaterial map={sign} roughness={0.7} />
      </mesh>
      <mesh position={[0, 3.02, 4.46]}>
        <boxGeometry args={[3.05, 0.6, 0.06]} />
        <meshStandardMaterial color="#3b2c16" roughness={0.7} />
      </mesh>

      {/* entrance: parted blue curtains + dark opening */}
      <Interactive id="enter-circus" label="Masuk ke sirkus" onActivate={() => startTransition("hall", "enter")}>
        <group position={[0, 1.55, 4.28]}>
          <mesh position={[0, -0.14, 0]}>
            <planeGeometry args={[2.1, 2.9]} />
            <meshStandardMaterial color="#030407" roughness={1} />
          </mesh>
          <mesh position={[-0.92, -0.12, 0.1]}>
            <boxGeometry args={[0.55, 2.95, 0.12]} />
            <meshStandardMaterial color={blue} roughness={0.95} />
          </mesh>
          <mesh position={[0.92, -0.12, 0.1]}>
            <boxGeometry args={[0.55, 2.95, 0.12]} />
            <meshStandardMaterial color={blue} roughness={0.95} />
          </mesh>
          <mesh position={[0, 1.42, 0.16]}>
            <boxGeometry args={[2.6, 0.22, 0.16]} />
            <meshStandardMaterial color="#7a5c26" metalness={0.5} roughness={0.5} />
          </mesh>
          {/* glowing doorway marker so the entrance is discoverable */}
          <mesh position={[0, 1.2, 0.03]}>
            <planeGeometry args={[0.9, 0.05]} />
            <meshStandardMaterial color="#ffd9a0" emissive="#ffd9a0" emissiveIntensity={1.2} />
          </mesh>
        </group>
      </Interactive>

      {/* a few abandoned props */}
      {[
        [-5.2, 0.3, 3.1, 0.4],
        [5.4, 0.35, 2.2, -0.7],
        [4.6, 0.25, 4.9, 0.2],
        [-4.4, 0.2, 5.6, 1.1],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, r, 0]}>
          <boxGeometry args={[0.6, 0.4, 0.6]} />
          <meshStandardMaterial color="#3a2c1e" roughness={0.95} />
        </mesh>
      ))}
    </>
  );
}
