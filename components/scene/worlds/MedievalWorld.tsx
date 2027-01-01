"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { stoneTex, windowViewTex, withRepeat, woodTex } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { lookPose } from "@/lib/cameraBus";
import { Interactive } from "../Interactive";
import { Gltf } from "../Gltf";

const GOLD = { color: "#a8853f", metalness: 0.8, roughness: 0.4 };
const LEATHER = { color: "#5a3a22", roughness: 0.85 };

function Potion({
  position,
  liquid,
  emissive,
}: {
  position: [number, number, number];
  liquid: string;
  emissive: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.13, 0]}>
        <sphereGeometry args={[0.085, 12, 10]} />
        <meshStandardMaterial color={liquid} emissive={emissive} emissiveIntensity={0.35} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.028, 0.038, 0.11, 8]} />
        <meshStandardMaterial color="#b9c7c9" roughness={0.3} metalness={0.1} transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.032, 0.03, 0.04, 8]} />
        <meshStandardMaterial color="#7a5a34" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function MedievalWorld() {
  const stone = useMemo(() => withRepeat(stoneTex(21, "#77726a"), 3, 1.5), []);
  const stoneSide = useMemo(() => withRepeat(stoneTex(22, "#6f6a62"), 3, 1.5), []);
  const floor = useMemo(() => withRepeat(woodTex(23, "#4b3220", "#24160c"), 4, 4), []);
  const plank = useMemo(() => withRepeat(woodTex(24, "#3c2818", "#1b110a"), 1, 2), []);
  const view = useMemo(() => windowViewTex(), []);
  const tableWood = useMemo(() => woodTex(25, "#5a3d24", "#2a1a0d"), []);
  const doorWood = useMemo(() => withRepeat(woodTex(26, "#3c2818", "#1b110a"), 1, 2), []);
  const plankMaps = useMemo(() => [{ material: "wood-plank", map: plank }], [plank]);
  const tableMaps = useMemo(
    () => [
      { material: "wood-table", map: tableWood },
      { material: "wood-plank", map: plank },
    ],
    [tableWood, plank],
  );
  const doorMaps = useMemo(() => [{ material: "wood-door", map: doorWood }], [doorWood]);

  return (
    <>
      <color attach="background" args={["#090807"]} />
      <fog attach="fog" args={["#0b0907", 8, 20]} />

      <ambientLight intensity={0.68} color="#c9bcaa" />
      <pointLight position={[0.2, 2.55, 1.2]} intensity={22} distance={11} decay={2} color="#ffc98a" />
      <pointLight position={[-0.6, 2.1, -2.5]} intensity={10} distance={7} decay={2} color="#cfe2ff" />
      <pointLight position={[1.9, 2.0, -1.5]} intensity={10} distance={6} decay={2} color="#ffd6a0" />

      {/* compact inn room: floor, ceiling, walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.15]}>
        <planeGeometry args={[6.4, 6.7]} />
        <meshStandardMaterial map={floor} roughness={0.9} color="#a59480" />
      </mesh>
      <mesh position={[0, 3.8, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.4, 6.7]} />
        <meshStandardMaterial color="#221a12" roughness={1} />
      </mesh>
      {[-1.8, 0.1, 2.4].map((z) => (
        <mesh key={z} position={[0, 3.64, z]}>
          <boxGeometry args={[6.3, 0.18, 0.22]} />
          <meshStandardMaterial color="#2f2116" roughness={0.95} />
        </mesh>
      ))}
      {/* pitched rafters under the raised roof */}
      {([-1.7, 0.1, 1.9] as const).map((z) => (
        <group key={z} position={[0, 0, z]}>
          {([-1, 1] as const).map((s) => (
            <mesh key={s} position={[s * 1.55, 3.48, 0]} rotation={[0, 0, -s * 0.24]}>
              <boxGeometry args={[3.15, 0.14, 0.18]} />
              <meshStandardMaterial color="#2a1c12" roughness={0.95} />
            </mesh>
          ))}
        </group>
      ))}
      {/* front wall (with window) */}
      <mesh position={[0, 1.9, -3.2]}>
        <planeGeometry args={[6.4, 3.8]} />
        <meshStandardMaterial map={stone} roughness={1} />
      </mesh>
      {/* back wall (exit door behind the visitor) */}
      <mesh position={[0, 1.9, 3.5]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[6.4, 3.8]} />
        <meshStandardMaterial map={stoneSide} roughness={1} />
      </mesh>
      <mesh position={[-3.2, 1.9, 0.15]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[6.7, 3.8]} />
        <meshStandardMaterial map={stoneSide} roughness={1} />
      </mesh>
      <mesh position={[3.2, 1.9, 0.15]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[6.7, 3.8]} />
        <meshStandardMaterial map={stone} roughness={1} />
      </mesh>

      {/* window: distant, high view — castle, curtain wall and grass only */}
      <group position={[-0.65, 2.05, -3.17]}>
        <mesh>
          <planeGeometry args={[1.8, 1.8]} />
          <meshStandardMaterial map={view} roughness={1} />
        </mesh>
        {[
          [0, 0.95, 2.0, 0.13],
          [0, -0.95, 2.0, 0.15],
          [-0.95, 0, 0.13, 2.0],
          [0.95, 0, 0.13, 2.0],
          [0, 0, 0.06, 1.9],
          [0, 0.1, 1.9, 0.06],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.03]}>
            <boxGeometry args={[w, h, 0.12]} />
            <meshStandardMaterial color="#241b13" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, -1.03, 0.12]}>
          <boxGeometry args={[2.15, 0.11, 0.28]} />
          <meshStandardMaterial color="#4a443c" roughness={0.95} />
        </mesh>
      </group>

      {/* bed — display only, not interactive */}
      <group position={[-2.3, 0, -1.75]}>
        <Gltf
          url="/models/medieval/bed.glb"
          maps={plankMaps}
          fallback={
            <>
              <mesh position={[0, 0.28, 0]}>
                <boxGeometry args={[1.5, 0.3, 2.4]} />
                <meshStandardMaterial map={plank} roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.58, 0]}>
                <boxGeometry args={[1.36, 0.3, 2.25]} />
                <meshStandardMaterial color="#b8ab90" roughness={1} />
              </mesh>
              <mesh position={[0, 0.72, 0.32]}>
                <boxGeometry args={[1.38, 0.08, 1.55]} />
                <meshStandardMaterial color="#5c2f28" roughness={1} />
              </mesh>
              <mesh position={[0, 0.83, -0.82]}>
                <boxGeometry args={[0.9, 0.18, 0.45]} />
                <meshStandardMaterial color="#d8cfb8" roughness={1} />
              </mesh>
              <mesh position={[0, 0.95, -1.22]}>
                <boxGeometry args={[1.5, 1.45, 0.12]} />
                <meshStandardMaterial map={plank} roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.45, 1.18]}>
                <boxGeometry args={[1.5, 0.55, 0.12]} />
                <meshStandardMaterial map={plank} roughness={0.9} />
              </mesh>
            </>
          }
        />
      </group>

      {/* armor wardrobe against the right wall, facing the bed */}
      <group position={[2.75, 0, -1.3]} rotation={[0, -Math.PI / 2, 0]}>
        <Gltf
          url="/models/medieval/wardrobe.glb"
          maps={plankMaps}
          fallback={
            <>
              <mesh position={[0, 1.3, -0.34]}>
                <boxGeometry args={[1.8, 2.6, 0.12]} />
                <meshStandardMaterial map={plank} roughness={0.9} />
              </mesh>
              <mesh position={[-0.88, 1.3, 0]}>
                <boxGeometry args={[0.12, 2.6, 0.75]} />
                <meshStandardMaterial map={plank} roughness={0.9} />
              </mesh>
              <mesh position={[0.88, 1.3, 0]}>
                <boxGeometry args={[0.12, 2.6, 0.75]} />
                <meshStandardMaterial map={plank} roughness={0.9} />
              </mesh>
              <mesh position={[0, 2.62, 0]}>
                <boxGeometry args={[1.9, 0.14, 0.8]} />
                <meshStandardMaterial map={plank} roughness={0.9} />
              </mesh>
              {/* open doors folded back beside the frame */}
              <mesh position={[-1.0, 1.3, 0.02]}>
                <boxGeometry args={[0.08, 2.45, 0.7]} />
                <meshStandardMaterial map={plank} roughness={0.9} />
              </mesh>
              <mesh position={[1.0, 1.3, 0.02]}>
                <boxGeometry args={[0.08, 2.45, 0.7]} />
                <meshStandardMaterial map={plank} roughness={0.9} />
              </mesh>
            </>
          }
        />
      </group>

      <Interactive
        id="medieval-armor"
        label="Periksa armor & helm"
        contentId="medieval-armor"
        position={[2.4, 0, -1.3]}
        rotation={[0, -Math.PI / 2, 0]}
        focus={{ ...lookPose([0.55, 1.5, 0.55], [2.35, 1.45, -1.3], 60, 0.5), duration: 0.9 }}
      >
        <Gltf
          url="/models/medieval/armor.glb"
          fallback={
            <>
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
            </>
          }
        />
      </Interactive>

      {/* weapon table against the front wall, next to the armor wardrobe */}
      <Interactive
        id="medieval-weapons"
        label="Periksa meja senjata (pisau, kapak, ramuan)"
        contentId="medieval-weapons"
        position={[1.75, 0, -2.62]}
        focus={{ ...lookPose([0.35, 1.5, -0.35], [1.6, 1.12, -2.6], 58, 0.45), duration: 0.9 }}
      >
        <Gltf
          url="/models/medieval/weapons-table.glb"
          maps={tableMaps}
          fallback={
            <>
              {/* table */}
              <mesh position={[0, 0.9, 0]}>
                <boxGeometry args={[1.9, 0.1, 0.82]} />
                <meshStandardMaterial map={tableWood} roughness={0.9} />
              </mesh>
              {([[-0.82, -0.3], [0.82, -0.3], [-0.82, 0.3], [0.82, 0.3]] as const).map(([x, z], i) => (
                <mesh key={i} position={[x, 0.45, z]}>
                  <boxGeometry args={[0.1, 0.9, 0.1]} />
                  <meshStandardMaterial map={plank} roughness={0.9} />
                </mesh>
              ))}
              <mesh position={[0, 0.28, 0.3]}>
                <boxGeometry args={[1.66, 0.08, 0.07]} />
                <meshStandardMaterial map={plank} roughness={0.9} />
              </mesh>

              {/* sword */}
              <group position={[-0.6, 0.99, 0.12]} rotation={[0, 0.08, 0]}>
                <mesh position={[0.32, 0, 0]}>
                  <boxGeometry args={[0.72, 0.035, 0.09]} />
                  <meshStandardMaterial color="#c8ccd0" metalness={0.85} roughness={0.3} />
                </mesh>
                <mesh position={[0.04, 0, 0]}>
                  <boxGeometry args={[0.06, 0.055, 0.28]} />
                  <meshStandardMaterial {...GOLD} />
                </mesh>
                <mesh position={[-0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.035, 0.035, 0.26, 8]} />
                  <meshStandardMaterial {...LEATHER} />
                </mesh>
                <mesh position={[-0.28, 0, 0]}>
                  <sphereGeometry args={[0.06, 10, 10]} />
                  <meshStandardMaterial {...GOLD} />
                </mesh>
              </group>

              {/* knife */}
              <group position={[-0.28, 0.985, -0.24]} rotation={[0, -0.15, 0]}>
                <mesh position={[0.18, 0, 0]}>
                  <boxGeometry args={[0.34, 0.03, 0.065]} />
                  <meshStandardMaterial color="#cfd3d7" metalness={0.85} roughness={0.3} />
                </mesh>
                <mesh position={[-0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.04, 0.045, 0.18, 8]} />
                  <meshStandardMaterial color="#3f2a1a" roughness={0.9} />
                </mesh>
                <mesh position={[-0.18, 0, 0]}>
                  <sphereGeometry args={[0.045, 8, 8]} />
                  <meshStandardMaterial {...GOLD} />
                </mesh>
              </group>

              {/* axe */}
              <group position={[0.32, 0.99, -0.02]} rotation={[0, 0.12, 0]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.035, 0.042, 0.72, 8]} />
                  <meshStandardMaterial color="#4a3320" roughness={0.9} />
                </mesh>
                <mesh position={[0.09, 0, 0.33]}>
                  <boxGeometry args={[0.32, 0.085, 0.2]} />
                  <meshStandardMaterial color="#8a9096" metalness={0.8} roughness={0.4} />
                </mesh>
                <mesh position={[0.26, 0, 0.33]}>
                  <boxGeometry args={[0.06, 0.1, 0.26]} />
                  <meshStandardMaterial color="#c8ccd0" metalness={0.9} roughness={0.25} />
                </mesh>
                <mesh position={[0, 0, -0.38]}>
                  <sphereGeometry args={[0.05, 8, 8]} />
                  <meshStandardMaterial color="#5a3a22" roughness={0.9} />
                </mesh>
              </group>

              {/* round shield leaning at the back of the table */}
              <group position={[0.66, 1.28, -0.26]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.36, 0.36, 0.07, 24]} />
                  <meshStandardMaterial color="#5b4226" roughness={0.85} />
                </mesh>
                <mesh position={[0, 0, 0.07]}>
                  <sphereGeometry args={[0.1, 12, 12]} />
                  <meshStandardMaterial color="#8d7a4a" metalness={0.6} roughness={0.5} />
                </mesh>
                <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.32, 0.025, 8, 24]} />
                  <meshStandardMaterial color="#3f3a33" metalness={0.7} roughness={0.5} />
                </mesh>
              </group>
            </>
          }
        />

        {/* potions */}
        <Potion position={[-0.78, 0.95, -0.18]} liquid="#9c2b2b" emissive="#ff4d4d" />
        <Potion position={[-0.62, 0.95, 0.24]} liquid="#2f6b3a" emissive="#5cff8a" />
        <Potion position={[0.78, 0.95, 0.2]} liquid="#4a3290" emissive="#9b7bff" />
      </Interactive>

      {/* old wooden door — behind the visitor on arrival, returns to Grand Hall */}
      <Interactive
        id="exit-medieval"
        label="Kembali ke Grand Hall (pintu kayu tua)"
        position={[0.2, 1.42, 3.47]}
        rotation={[0, Math.PI, 0]}
        onActivate={() => startTransition("hall", "return")}
      >
        <Gltf
          url="/models/medieval/door.glb"
          maps={doorMaps}
          fallback={
            <>
              <mesh>
                <boxGeometry args={[1.45, 2.7, 0.14]} />
                <meshStandardMaterial map={doorWood} roughness={0.95} />
              </mesh>
              {([-0.74, 0.74] as const).map((x) => (
                <mesh key={x} position={[x, 0.06, 0]}>
                  <boxGeometry args={[0.2, 2.95, 0.24]} />
                  <meshStandardMaterial color="#3a342c" roughness={0.95} />
                </mesh>
              ))}
              <mesh position={[0, 1.42, 0]}>
                <boxGeometry args={[1.68, 0.24, 0.24]} />
                <meshStandardMaterial color="#3a342c" roughness={0.95} />
              </mesh>
              {/* iron bands + handle */}
              {([-0.85, 0.85] as const).map((y) => (
                <mesh key={y} position={[0, y, 0.08]}>
                  <boxGeometry args={[1.4, 0.09, 0.02]} />
                  <meshStandardMaterial color="#2b2b2d" metalness={0.7} roughness={0.5} />
                </mesh>
              ))}
              <mesh position={[0.46, 0, 0.11]}>
                <sphereGeometry args={[0.07, 10, 10]} />
                <meshStandardMaterial color="#7e6a3d" metalness={0.7} roughness={0.45} />
              </mesh>
              {/* warm strip under the door */}
              <mesh position={[0, -1.33, 0.1]}>
                <boxGeometry args={[1.3, 0.04, 0.04]} />
                <meshStandardMaterial color="#ffd9a0" emissive="#ffd9a0" emissiveIntensity={0.9} />
              </mesh>
            </>
          }
        />
      </Interactive>
    </>
  );
}
