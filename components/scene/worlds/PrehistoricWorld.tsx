"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { paintingTex, stoneTex, withRepeat } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { Interactive } from "../Interactive";

function Skull() {
  return (
    <group>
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
}

export function PrehistoricWorld() {
  const rock = withRepeat(stoneTex(61, "#5a4a3a"), 4, 2);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (glow.current) {
      glow.current.emissiveIntensity = 1.5 + Math.sin(clock.elapsedTime * 2) * 0.45;
    }
  });

  return (
    <>
      <color attach="background" args={["#070504"]} />
      <fog attach="fog" args={["#070504", 7, 24]} />

      <ambientLight intensity={0.45} color="#b39a80" />
      <pointLight position={[0.2, 1.6, 1.0]} intensity={22} distance={16} decay={2} color="#ffb066" />
      <pointLight position={[0, 3.2, -1.8]} intensity={14} distance={12} decay={2} color="#c99b6d" />

      {/* cave shell */}
      <mesh position={[0, 1.4, 0]} scale={[1, 0.78, 1]}>
        <sphereGeometry args={[7.2, 36, 24]} />
        <meshStandardMaterial map={rock} side={THREE.BackSide} roughness={1} color="#b29a82" />
      </mesh>
      {/* dirt floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[7.2, 40]} />
        <meshStandardMaterial color="#4a3a29" roughness={1} />
      </mesh>

      {/* stalagmites and rock piles */}
      {[
        [-3.6, -2.8, 1.5],
        [3.9, -3.3, 1.1],
        [-4.8, 1.2, 0.9],
        [4.6, 1.8, 1.3],
      ].map(([x, z, h], i) => (
        <mesh key={i} position={[x, h / 2, z]}>
          <coneGeometry args={[0.5, h, 8]} />
          <meshStandardMaterial map={rock} color="#7d6a57" roughness={1} />
        </mesh>
      ))}

      {/* cave paintings — interactive, "About Me" (dummy) */}
      <Interactive
        id="prehistoric-painting"
        label="Amati lukisan gua"
        contentId="prehistoric-painting"
        position={[0, 2.15, -6.45]}
      >
        <mesh>
          <planeGeometry args={[4.6, 2.3]} />
          <meshStandardMaterial map={paintingTex(1)} roughness={1} />
        </mesh>
      </Interactive>
      <mesh position={[-3.7, 1.9, -5.25]} rotation={[0, 0.72, 0]}>
        <planeGeometry args={[2.2, 1.2]} />
        <meshStandardMaterial map={paintingTex(2)} roughness={1} />
      </mesh>

      {/* skull & bones on a stone slab — interactive, "About Me" (dummy) */}
      <Interactive
        id="prehistoric-skull"
        label="Periksa tengkorak & tulang"
        contentId="prehistoric-skull"
        position={[1.85, 0.62, -2.3]}
        rotation={[0, -0.35, 0]}
      >
        <mesh position={[0, -0.18, 0]}>
          <boxGeometry args={[1.9, 0.36, 1.2]} />
          <meshStandardMaterial map={rock} color="#7a6a58" roughness={1} />
        </mesh>
        <Skull />
        <mesh position={[0.55, 0.06, 0.15]} rotation={[0.2, 0.4, 1.3]}>
          <cylinderGeometry args={[0.035, 0.03, 0.55, 8]} />
          <meshStandardMaterial color="#d3c9b1" roughness={0.9} />
        </mesh>
        <mesh position={[-0.55, 0.05, 0.22]} rotation={[0.1, -0.3, 1.45]}>
          <cylinderGeometry args={[0.03, 0.025, 0.45, 8]} />
          <meshStandardMaterial color="#cfc5ac" roughness={0.9} />
        </mesh>
        <mesh position={[0.62, 0.05, -0.25]} rotation={[1.5, 0, 0.3]}>
          <cylinderGeometry args={[0.025, 0.025, 0.4, 8]} />
          <meshStandardMaterial color="#cfc5ac" roughness={0.9} />
        </mesh>
      </Interactive>

      {/* glowing hole — return to Grand Hall */}
      <Interactive
        id="exit-prehistoric"
        label="Kembali ke Grand Hall (lubang bercahaya)"
        position={[-1.75, 0.03, -0.3]}
        onActivate={() => startTransition("hall", "return")}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.82, 36]} />
          <meshStandardMaterial color="#020304" roughness={1} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[0.68, 0.84, 36]} />
          <meshStandardMaterial
            ref={glow}
            color="#c9f2ff"
            emissive="#9be4ff"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
          <circleGeometry args={[0.6, 36]} />
          <meshBasicMaterial color="#c9f2ff" transparent opacity={0.55} />
        </mesh>
        <pointLight position={[0, 0.9, 0]} intensity={9} distance={7} decay={2} color="#b6ecff" />
      </Interactive>
    </>
  );
}
