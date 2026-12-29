"use client";

import * as THREE from "three";
import { plaqueTex, stoneTex, withRepeat } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { Interactive } from "../Interactive";

const MARBLE = { color: "#d9d5c8", roughness: 0.55, metalness: 0.05 };
const STONE = { color: "#8a8375", roughness: 1 };

function GreekStatue() {
  return (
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
      {/* arms */}
      <mesh position={[-0.4, 2.12, 0.05]} rotation={[0.35, 0, -0.25]}>
        <cylinderGeometry args={[0.085, 0.09, 0.8, 10]} />
        <meshStandardMaterial {...MARBLE} />
      </mesh>
      <mesh position={[0.4, 2.05, 0.12]} rotation={[-0.5, 0, 0.3]}>
        <cylinderGeometry args={[0.085, 0.09, 0.8, 10]} />
        <meshStandardMaterial {...MARBLE} />
      </mesh>
      {/* neck + head + hair */}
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
      {/* broken arm stump on the ground near the base */}
      <mesh position={[0.72, 0.12, 0.5]} rotation={[Math.PI / 2, 0, 0.6]}>
        <cylinderGeometry args={[0.075, 0.085, 0.55, 10]} />
        <meshStandardMaterial {...MARBLE} />
      </mesh>
    </group>
  );
}

const CORE: { x: number; z: number }[] = [
  { x: -2.9, z: -0.3 },
  { x: 2.9, z: -0.8 },
  { x: -2.4, z: -4.9 },
];

export function AncientRuinsWorld() {
  const stone = withRepeat(stoneTex(41, "#857f72"), 2, 2);

  return (
    <>
      <color attach="background" args={["#2b3644"]} />
      <fog attach="fog" args={["#2b3644", 18, 56]} />

      <ambientLight intensity={0.85} color="#c3c9d2" />
      <hemisphereLight args={["#a9bdd6", "#5a5340", 0.75]} />
      <directionalLight position={[-8, 12, 6]} intensity={2.1} color="#ffe1b5" />

      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial color="#5c6b47" roughness={1} />
      </mesh>
      {/* ruined stone plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -1.2]}>
        <circleGeometry args={[5.4, 40]} />
        <meshStandardMaterial map={stone} roughness={0.95} color="#9c9585" />
      </mesh>

      {/* broken columns around the plaza */}
      {[
        [-5.2, -3.2, 2.4, 0.12],
        [5.4, -2.8, 1.9, -0.15],
        [-4.8, 2.2, 1.2, 0.08],
        [5.0, 2.6, 3.1, -0.05],
        [-1.8, -6.4, 3.6, 0.2],
        [2.2, -6.8, 2.2, -0.1],
      ].map(([x, z, h, tilt], i) => (
        <group key={i} position={[x, 0, z]} rotation={[tilt, 0, tilt * 0.6]}>
          <mesh position={[0, h / 2, 0]}>
            <cylinderGeometry args={[0.36, 0.42, h, 14]} />
            <meshStandardMaterial map={stone} color="#aaa392" roughness={1} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[1.0, 0.24, 1.0]} />
            <meshStandardMaterial {...STONE} />
          </mesh>
        </group>
      ))}

      {/* ruined wall segments in the background */}
      {[
        [-7, 2.2, -9, 4.5, 4.4, 0.6],
        [7.5, 1.6, -8, 4.0, 3.2, 0.6],
        [0, 1.2, -11, 6.5, 2.4, 0.6],
      ].map(([x, y, z, w, h, d], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial map={stone} color="#8f8878" roughness={1} />
        </mesh>
      ))}

      {/* Greek-style statues — interactive with dummy content */}
      {CORE.map((p, i) => (
        <Interactive
          key={i}
          id={`ruins-statue-${i + 1}`}
          label={`Periksa patung Yunani ${i + 1}`}
          contentId={`ruins-statue-${i + 1}`}
          position={[p.x, 0, p.z]}
          rotation={[0, Math.atan2(-p.x, 2 - p.z), 0]}
        >
          <GreekStatue />
        </Interactive>
      ))}

      {/* inscribed plaque near the visitor's feet */}
      <Interactive
        id="ruins-inscription"
        label="Baca papan prasasti kuno"
        contentId="ruins-inscription"
        position={[-1.25, 0, 2.35]}
        rotation={[0, 0.35, 0]}
      >
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[1.85, 0.56, 0.55]} />
          <meshStandardMaterial color="#6d675c" roughness={1} />
        </mesh>
        <mesh position={[0, 0.63, 0.03]} rotation={[-0.38, 0, 0]}>
          <planeGeometry args={[1.7, 0.55]} />
          <meshStandardMaterial map={plaqueTex(1)} roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.61, -0.02]} rotation={[-0.38, 0, 0]}>
          <boxGeometry args={[1.78, 0.62, 0.08]} />
          <meshStandardMaterial color="#4f4a41" roughness={1} />
        </mesh>
      </Interactive>

      {/* damaged Π-shaped portal — return to Grand Hall */}
      <Interactive
        id="exit-ruins"
        label="Kembali ke Grand Hall (portal Π rusak)"
        position={[0, 0, -3.2]}
        onActivate={() => startTransition("hall", "return")}
      >
        <mesh position={[-0.95, 1.3, 0]}>
          <boxGeometry args={[0.5, 2.9, 0.55]} />
          <meshStandardMaterial map={stone} color="#9c9586" roughness={1} />
        </mesh>
        <mesh position={[0.95, 1.05, 0]} rotation={[0, 0, 0.02]}>
          <boxGeometry args={[0.5, 2.4, 0.55]} />
          <meshStandardMaterial map={stone} color="#928c7e" roughness={1} />
        </mesh>
        <mesh position={[-0.25, 2.85, 0]} rotation={[0, 0, 0.035]}>
          <boxGeometry args={[1.9, 0.5, 0.55]} />
          <meshStandardMaterial map={stone} color="#9c9586" roughness={1} />
        </mesh>
        {/* broken chunk fallen in front */}
        <mesh position={[0.7, 0.22, 0.6]} rotation={[0.3, 0.5, 0.4]}>
          <boxGeometry args={[0.7, 0.45, 0.5]} />
          <meshStandardMaterial map={stone} color="#8a8375" roughness={1} />
        </mesh>
        {/* carvings on the pillars */}
        {([-0.95, 0.95] as const).map((x) => (
          <mesh
            key={x}
            position={[x, x < 0 ? 1.4 : 1.1, 0.285]}
            rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          >
            <planeGeometry args={[0.42, 1.6]} />
            <meshStandardMaterial map={plaqueTex(2)} roughness={1} />
          </mesh>
        ))}
        {/* faint warm activation glow */}
        <mesh position={[0, 1.35, -0.05]}>
          <planeGeometry args={[1.45, 2.2]} />
          <meshStandardMaterial
            color="#ffe2b0"
            emissive="#ffdca8"
            emissiveIntensity={1.0}
            transparent
            opacity={0.38}
            side={THREE.DoubleSide}
          />
        </mesh>
        <pointLight position={[0, 1.6, 0.7]} intensity={4} distance={5} decay={2} color="#ffdca8" />
      </Interactive>
    </>
  );
}
