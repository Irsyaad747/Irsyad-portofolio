"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { stoneTex, windowViewTex, withRepeat, woodTex } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { Interactive } from "../Interactive";

const GOLD = { color: "#a8853f", metalness: 0.8, roughness: 0.4 };
const LEATHER = { color: "#5a3a22", roughness: 0.85 };

export function MedievalWorld() {
  const stone = useMemo(() => withRepeat(stoneTex(21, "#77726a"), 3, 1.5), []);
  const stoneSide = useMemo(() => withRepeat(stoneTex(22, "#6f6a62"), 3, 1.5), []);
  const floor = useMemo(() => withRepeat(woodTex(23, "#4b3220", "#24160c"), 4, 4), []);
  const plank = useMemo(() => withRepeat(woodTex(24, "#3c2818", "#1b110a"), 1, 2), []);
  const view = useMemo(() => windowViewTex(), []);

  return (
    <>
      <color attach="background" args={["#090807"]} />
      <fog attach="fog" args={["#0b0907", 10, 26]} />

      <ambientLight intensity={0.62} color="#c4b7a6" />
      <pointLight position={[0.5, 3.1, 1.4]} intensity={30} distance={16} decay={2} color="#ffc98a" />
      <pointLight position={[2.4, 2.6, -0.8]} intensity={12} distance={9} decay={2} color="#ffd6a0" />
      <pointLight position={[-1.6, 2.3, -3.4]} intensity={9} distance={9} decay={2} color="#cfe2ff" />

      {/* shell: floor, ceiling, walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial map={floor} roughness={0.9} color="#a59480" />
      </mesh>
      <mesh position={[0, 4.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial color="#221a12" roughness={1} />
      </mesh>
      <mesh position={[0, 2.1, -4.5]}>
        <planeGeometry args={[9, 4.2]} />
        <meshStandardMaterial map={stone} roughness={1} />
      </mesh>
      <mesh position={[0, 2.1, 4.5]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[9, 4.2]} />
        <meshStandardMaterial map={stoneSide} roughness={1} />
      </mesh>
      <mesh position={[-4.5, 2.1, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[9, 4.2]} />
        <meshStandardMaterial map={stoneSide} roughness={1} />
      </mesh>
      <mesh position={[4.5, 2.1, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[9, 4.2]} />
        <meshStandardMaterial map={stone} roughness={1} />
      </mesh>

      {/* window: static view of castle, castle wall and green grass only */}
      <group position={[-1.6, 2.15, -4.47]}>
        <mesh>
          <planeGeometry args={[1.9, 1.9]} />
          <meshStandardMaterial map={view} roughness={1} />
        </mesh>
        {/* silhouette window frame */}
        {[
          [0, 1.0, 2.1, 0.14],
          [0, -1.0, 2.1, 0.16],
          [-1.0, 0, 0.14, 2.1],
          [1.0, 0, 0.14, 2.1],
          [0, 0, 0.07, 2.0],
          [0, 0.1, 2.0, 0.07],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.03]}>
            <boxGeometry args={[w, h, 0.12]} />
            <meshStandardMaterial color="#241b13" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, -1.08, 0.12]}>
          <boxGeometry args={[2.3, 0.12, 0.3]} />
          <meshStandardMaterial color="#4a443c" roughness={0.95} />
        </mesh>
      </group>

      {/* bed — display only, not interactive */}
      <group position={[-3.55, 0, -2.35]}>
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[1.55, 0.3, 2.7]} />
          <meshStandardMaterial map={plank} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[1.4, 0.32, 2.5]} />
          <meshStandardMaterial color="#b8ab90" roughness={1} />
        </mesh>
        <mesh position={[0, 0.72, 0.35]}>
          <boxGeometry args={[1.42, 0.08, 1.75]} />
          <meshStandardMaterial color="#5c2f28" roughness={1} />
        </mesh>
        <mesh position={[0, 0.85, -0.95]}>
          <boxGeometry args={[0.95, 0.18, 0.5]} />
          <meshStandardMaterial color="#d8cfb8" roughness={1} />
        </mesh>
        <mesh position={[0, 1.0, -1.35]}>
          <boxGeometry args={[1.55, 1.6, 0.14]} />
          <meshStandardMaterial map={plank} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.55, 1.33]}>
          <boxGeometry args={[1.55, 0.7, 0.12]} />
          <meshStandardMaterial map={plank} roughness={0.9} />
        </mesh>
      </group>

      {/* wardrobe with armor and helm (reference: chainmail, green cloth, brown leather, dark ornate helm) */}
      <group position={[2.55, 0, -4.05]}>
        <mesh position={[0, 1.3, -0.34]}>
          <boxGeometry args={[2.0, 2.6, 0.12]} />
          <meshStandardMaterial map={plank} roughness={0.9} />
        </mesh>
        <mesh position={[-0.98, 1.3, 0]}>
          <boxGeometry args={[0.12, 2.6, 0.75]} />
          <meshStandardMaterial map={plank} roughness={0.9} />
        </mesh>
        <mesh position={[0.98, 1.3, 0]}>
          <boxGeometry args={[0.12, 2.6, 0.75]} />
          <meshStandardMaterial map={plank} roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.62, 0]}>
          <boxGeometry args={[2.1, 0.14, 0.8]} />
          <meshStandardMaterial map={plank} roughness={0.9} />
        </mesh>
        {/* open doors */}
        <mesh position={[-1.15, 1.3, 0.38]} rotation={[0, -0.9, 0]}>
          <boxGeometry args={[0.08, 2.45, 0.85]} />
          <meshStandardMaterial map={plank} roughness={0.9} />
        </mesh>
        <mesh position={[1.15, 1.3, 0.38]} rotation={[0, 0.9, 0]}>
          <boxGeometry args={[0.08, 2.45, 0.85]} />
          <meshStandardMaterial map={plank} roughness={0.9} />
        </mesh>
      </group>

      <Interactive
        id="medieval-armor"
        label="Periksa armor & helm"
        contentId="medieval-armor"
        position={[2.55, 0, -3.72]}
      >
        {/* stand */}
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.7, 8]} />
          <meshStandardMaterial color="#2a1c12" roughness={0.9} />
        </mesh>
        {/* chainmail torso */}
        <mesh position={[0, 1.22, 0]}>
          <boxGeometry args={[0.62, 0.78, 0.36]} />
          <meshStandardMaterial color="#8e959c" metalness={0.75} roughness={0.5} />
        </mesh>
        {/* green skirt */}
        <mesh position={[0, 0.52, 0]}>
          <coneGeometry args={[0.4, 0.62, 12, 1, true]} />
          <meshStandardMaterial color="#46632a" roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
        {/* brown leather belt + buckle */}
        <mesh position={[0, 0.82, 0]}>
          <boxGeometry args={[0.66, 0.11, 0.4]} />
          <meshStandardMaterial {...LEATHER} />
        </mesh>
        <mesh position={[0, 0.82, 0.21]}>
          <boxGeometry args={[0.12, 0.1, 0.03]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        {/* arms: green sleeves + grey gauntlets */}
        {([-1, 1] as const).map((s) => (
          <group key={s}>
            <mesh position={[s * 0.44, 1.3, 0]} rotation={[0, 0, s * 0.12]}>
              <cylinderGeometry args={[0.12, 0.11, 0.62, 10]} />
              <meshStandardMaterial color="#50702f" roughness={0.95} />
            </mesh>
            <mesh position={[s * 0.5, 0.86, 0.04]}>
              <cylinderGeometry args={[0.105, 0.09, 0.4, 10]} />
              <meshStandardMaterial color="#8e959c" metalness={0.7} roughness={0.5} />
            </mesh>
            {/* leather pauldron */}
            <mesh position={[s * 0.42, 1.66, 0]} scale={[1, 0.55, 1.1]}>
              <sphereGeometry args={[0.24, 14, 10]} />
              <meshStandardMaterial {...LEATHER} />
            </mesh>
          </group>
        ))}
        {/* crossed leather straps */}
        {([-1, 1] as const).map((s) => (
          <mesh key={s} position={[0, 1.28, 0.185]} rotation={[0, 0, s * 0.65]}>
            <boxGeometry args={[0.08, 0.86, 0.025]} />
            <meshStandardMaterial {...LEATHER} />
          </mesh>
        ))}
        <mesh position={[0, 1.28, 0.2]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#b7bcc2" metalness={0.8} roughness={0.35} />
        </mesh>
        {/* dark ornate helm */}
        <group position={[0, 1.95, 0]}>
          <mesh scale={[1, 1.12, 1.05]}>
            <sphereGeometry args={[0.26, 18, 14]} />
            <meshStandardMaterial color="#26282c" metalness={0.85} roughness={0.38} />
          </mesh>
          <mesh position={[0, -0.06, 0.12]}>
            <boxGeometry args={[0.4, 0.34, 0.24]} />
            <meshStandardMaterial color="#2c2e33" metalness={0.85} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.0, 0.245]}>
            <boxGeometry args={[0.34, 0.045, 0.02]} />
            <meshStandardMaterial color="#020203" roughness={1} />
          </mesh>
          <mesh position={[0, 0.22, 0.06]}>
            <coneGeometry args={[0.05, 0.28, 6]} />
            <meshStandardMaterial color="#3a3c40" metalness={0.8} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.13, 0.25]}>
            <boxGeometry args={[0.05, 0.34, 0.03]} />
            <meshStandardMaterial color="#565a60" metalness={0.8} roughness={0.4} />
          </mesh>
        </group>
      </Interactive>

      {/* weapons on the right wall */}
      <Interactive
        id="medieval-weapons"
        label="Periksa senjata"
        contentId="medieval-weapons"
        position={[4.38, 1.45, 0.3]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[-0.35, 0, 0.06]}>
          <cylinderGeometry args={[0.44, 0.44, 0.07, 24]} />
          <meshStandardMaterial color="#5b4226" roughness={0.85} />
        </mesh>
        <mesh position={[-0.35, 0, 0.14]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshStandardMaterial color="#8d7a4a" metalness={0.6} roughness={0.5} />
        </mesh>
        <group position={[0.45, 0, 0.12]} rotation={[0, 0, 0.28]}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[0.09, 1.25, 0.03]} />
            <meshStandardMaterial color="#c8ccd0" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.42, 0]}>
            <boxGeometry args={[0.34, 0.07, 0.06]} />
            <meshStandardMaterial {...GOLD} />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.26, 8]} />
            <meshStandardMaterial {...LEATHER} />
          </mesh>
          <mesh position={[0, -0.74, 0]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial {...GOLD} />
          </mesh>
        </group>
      </Interactive>

      {/* old wooden door — return to Grand Hall */}
      <Interactive
        id="exit-medieval"
        label="Kembali ke Grand Hall (pintu kayu tua)"
        position={[-4.44, 1.45, 0.6]}
        rotation={[0, Math.PI / 2, 0]}
        onActivate={() => startTransition("hall", "return")}
      >
        <mesh>
          <boxGeometry args={[1.5, 2.7, 0.16]} />
          <meshStandardMaterial map={plank} roughness={0.95} />
        </mesh>
        {([-0.68, 0.68] as const).map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <boxGeometry args={[0.22, 2.95, 0.24]} />
            <meshStandardMaterial color="#3a342c" roughness={0.95} />
          </mesh>
        ))}
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[1.7, 0.25, 0.24]} />
          <meshStandardMaterial color="#3a342c" roughness={0.95} />
        </mesh>
        {/* iron bands + handle */}
        {([-0.85, 0.85] as const).map((y) => (
          <mesh key={y} position={[0, y, 0.09]}>
            <boxGeometry args={[1.45, 0.09, 0.02]} />
            <meshStandardMaterial color="#2b2b2d" metalness={0.7} roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0.48, 0, 0.12]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color="#7e6a3d" metalness={0.7} roughness={0.45} />
        </mesh>
      </Interactive>
    </>
  );
}
