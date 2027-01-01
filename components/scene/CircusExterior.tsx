"use client";

import { useMemo, useState } from "react";
import * as THREE from "three";
import { labelTex, stripeTex, withRepeat, woodTex } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { cameraCtl } from "@/lib/cameraBus";
import { useStore } from "@/lib/store";
import { Interactive } from "./Interactive";
import { Gltf } from "./Gltf";
import { CurtainPair } from "./Curtain";

const BLUE = "#1c4d9c";

/** Closed entrance curtains: click opens the drapes, then the walkthrough transition enters. */
function EntranceCurtain() {
  const [opening, setOpening] = useState(false);

  const open = () => {
    const st = useStore.getState();
    if (st.transitioning || opening) return;
    setOpening(true);
    cameraCtl.current?.lock(true);
    startTransition("hall", "enter");
  };

  return (
    <Interactive
      id="enter-circus"
      label="Buka tirai dan masuk ke sirkus"
      onActivate={open}
    >
      <group position={[0, 1.55, 4.28]}>
        <mesh position={[0, -0.14, 0]}>
          <planeGeometry args={[2.1, 2.9]} />
          <meshStandardMaterial color="#030407" roughness={1} />
        </mesh>
        <group position={[0, -1.575, 0.12]}>
          <CurtainPair open={opening} halfWidth={1.05} height={2.95} color={BLUE} accent="#a8853f" />
        </group>
        <mesh position={[0, 1.42, 0.16]}>
          <boxGeometry args={[2.6, 0.22, 0.16]} />
          <meshStandardMaterial color="#7a5c26" metalness={0.5} roughness={0.5} />
        </mesh>
        {/* glowing doorway marker so the entrance is discoverable */}
        <mesh position={[0, -1.28, 0.23]}>
          <planeGeometry args={[0.9, 0.05]} />
          <meshStandardMaterial color="#ffd9a0" emissive="#ffd9a0" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </Interactive>
  );
}

const RUST = { color: "#5a3a2a", metalness: 0.55, roughness: 0.7 };
const FADED_GOLD = { color: "#9a7c42", metalness: 0.55, roughness: 0.6 };
const DARK_IRON = { color: "#1e1d1b", metalness: 0.45, roughness: 0.75 };

/** Broken, completely static ferris wheel. */
function FerrisWheel({ position }: { position: [number, number, number] }) {
  const R = 4.9;
  const spokes = 12;
  const missingSpokes = new Set([3, 7, 10]);
  const gondolas: Record<number, { color: string; tilt: number }> = {
    0: { color: "#7a372f", tilt: 0.08 },
    1: { color: "#9a8246", tilt: -0.14 },
    5: { color: "#2f5560", tilt: 0.22 },
    8: { color: "#6e3d2c", tilt: -0.06 },
    11: { color: "#3f4f63", tilt: 0.1 },
  };
  return (
    <group position={position} rotation={[0, 0, 0.065]}>
      <Gltf
        url="/models/exterior/ferris-wheel.glb"
        fallback={
          <>
      {/* leaning A-frame supports */}
      {([-1, 1] as const).map((s) =>
        ([-0.22, 0.22] as const).map((dz) => (
          <mesh
            key={`${s}-${dz}`}
            position={[s * 1.15, -2.55, dz]}
            rotation={[0, 0, s * 0.42]}
          >
            <cylinderGeometry args={[0.1, 0.15, 5.7, 8]} />
            <meshStandardMaterial {...RUST} />
          </mesh>
        )),
      )}
      <mesh position={[0, -3.9, 0]}>
        <boxGeometry args={[4.6, 0.2, 0.75]} />
        <meshStandardMaterial color="#2a231d" roughness={0.95} />
      </mesh>

      {/* outer rims + hub */}
      <mesh>
        <torusGeometry args={[R, 0.09, 8, 56]} />
        <meshStandardMaterial {...FADED_GOLD} />
      </mesh>
      <mesh>
        <torusGeometry args={[R - 0.45, 0.055, 8, 56]} />
        <meshStandardMaterial {...RUST} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.62, 14]} />
        <meshStandardMaterial {...DARK_IRON} />
      </mesh>

      {/* spokes — some snapped off */}
      {Array.from({ length: spokes }).map((_, i) => {
        if (missingSpokes.has(i)) return null;
        const a = (i / spokes) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.sin(a) * (R / 2 - 0.1), Math.cos(a) * (R / 2 - 0.1), 0]}
            rotation={[0, 0, -a]}
          >
            <cylinderGeometry args={[0.035, 0.035, R - 0.3, 6]} />
            <meshStandardMaterial {...RUST} />
          </mesh>
        );
      })}
      {/* snapped spoke dangling from the rim */}
      <mesh position={[R * 0.5, R * 0.12, 0.05]} rotation={[0, 0, 1.05]}>
        <cylinderGeometry args={[0.03, 0.03, 2.1, 6]} />
        <meshStandardMaterial {...RUST} />
      </mesh>

      {/* remaining gondolas, hanging crooked */}
      {Object.entries(gondolas).map(([idx, g]) => {
        const i = Number(idx);
        const a = (i / spokes) * Math.PI * 2;
        return (
          <group
            key={idx}
            position={[Math.sin(a) * R, Math.cos(a) * R, 0]}
            rotation={[0, 0, g.tilt]}
          >
            <mesh position={[0, -0.32, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.64, 6]} />
              <meshStandardMaterial {...DARK_IRON} />
            </mesh>
            <mesh position={[0, -0.9, 0]}>
              <boxGeometry args={[0.7, 0.62, 0.56]} />
              <meshStandardMaterial color={g.color} roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.56, 0]}>
              <coneGeometry args={[0.5, 0.26, 8]} />
              <meshStandardMaterial {...FADED_GOLD} />
            </mesh>
          </group>
        );
      })}
      {/* fallen gondola at the base */}
      <group position={[2.9, -4.75, 0.6]} rotation={[0.4, 0.5, 1.1]}>
        <mesh>
          <boxGeometry args={[0.7, 0.62, 0.56]} />
          <meshStandardMaterial color="#7a372f" roughness={0.9} />
        </mesh>
      </group>
          </>
        }
      />
    </group>
  );
}

/** Static, leaning carousel with missing horses. */
function Carousel({ position, stripes }: { position: [number, number, number]; stripes: THREE.Texture }) {
  const horses = [
    { a: 0.3, color: "#d9cfb8", lean: 0.08 },
    { a: 1.8, color: "#b7a37a", lean: -0.12 },
    { a: 3.5, color: "#c9bfa8", lean: 0.16 },
  ];
  const gold = "#7d6434";
  const maps = useMemo(() => [{ material: "carousel-canopy", map: stripes }], [stripes]);
  return (
    <group position={position} rotation={[0, 0.25, 0.055]}>
      <Gltf
        url="/models/exterior/carousel.glb"
        maps={maps}
        fallback={
          <>
      {/* platform */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[2.65, 2.75, 0.7, 24]} />
        <meshStandardMaterial color="#3b2c20" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[2.48, 2.48, 0.1, 24]} />
        <meshStandardMaterial color="#5b342c" roughness={0.9} />
      </mesh>
      {/* central column */}
      <mesh position={[0, 2.3, 0]}>
        <cylinderGeometry args={[0.18, 0.24, 3.2, 12]} />
        <meshStandardMaterial color={gold} metalness={0.5} roughness={0.6} />
      </mesh>
      {/* striped canopy */}
      <mesh position={[0, 4.05, 0]}>
        <coneGeometry args={[3.2, 1.85, 24, 1, true]} />
        <meshStandardMaterial map={stripes} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 3.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.05, 0.09, 8, 32]} />
        <meshStandardMaterial color={gold} metalness={0.5} roughness={0.6} />
      </mesh>
      {/* torn canopy patch (dark hole) */}
      <mesh position={[1.55, 3.95, 1.5]} rotation={[0.95, 0.78, 0]}>
        <circleGeometry args={[0.62, 8]} />
        <meshStandardMaterial color="#0b0907" roughness={1} side={THREE.DoubleSide} />
      </mesh>

      {/* remaining horses on poles */}
      {horses.map((h, i) => {
        const x = Math.sin(h.a) * 1.75;
        const z = Math.cos(h.a) * 1.75;
        return (
          <group key={i} position={[x, 1.85, z]} rotation={[0, h.a, h.lean]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 2.9, 8]} />
              <meshStandardMaterial color={gold} metalness={0.6} roughness={0.5} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.42, 0.42, 0.95]} />
              <meshStandardMaterial color={h.color} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.34, 0.42]} rotation={[0.55, 0, 0]}>
              <boxGeometry args={[0.22, 0.5, 0.26]} />
              <meshStandardMaterial color={h.color} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.62, 0.62]} rotation={[0.3, 0, 0]}>
              <boxGeometry args={[0.2, 0.22, 0.42]} />
              <meshStandardMaterial color={h.color} roughness={0.9} />
            </mesh>
            {([[-0.14, 0.26], [0.14, 0.26], [-0.14, -0.3], [0.14, -0.3]] as const).map(
              ([lx, lz], j) => (
                <mesh key={j} position={[lx, -0.34, lz]} rotation={[lz > 0 ? -0.25 : 0.25, 0, 0]}>
                  <cylinderGeometry args={[0.045, 0.035, 0.44, 6]} />
                  <meshStandardMaterial color={h.color} roughness={0.9} />
                </mesh>
              ),
            )}
          </group>
        );
      })}
      {/* toppled horse on the platform */}
      <group position={[-0.95, 0.95, 0.75]} rotation={[0.3, 0.9, 1.35]}>
        <mesh>
          <boxGeometry args={[0.42, 0.42, 0.95]} />
          <meshStandardMaterial color="#b7a37a" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.28, 0.46]} rotation={[0.5, 0, 0]}>
          <boxGeometry args={[0.2, 0.3, 0.36]} />
          <meshStandardMaterial color="#b7a37a" roughness={0.9} />
        </mesh>
      </group>
          </>
        }
      />
    </group>
  );
}

/** Abandoned fairground stall with a sagging, torn awning. */
function Stall({
  position,
  rotation,
  awning,
  title,
  collapsed = false,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  awning: THREE.Texture;
  title: string;
  collapsed?: boolean;
}) {
  const wood = useMemo(() => woodTex(title.length + 71, "#3d2c1e", "#1b120b"), [title]);
  const sign = useMemo(
    () => labelTex(title, { w: 512, h: 128, bg: "#2c2a20", fg: "#c9b880", seed: title.length + 3 }),
    [title],
  );
  const maps = useMemo(() => [{ material: "stall-wood", map: wood }], [wood]);
  return (
    <group position={position} rotation={collapsed ? [rotation[0] + 0.06, rotation[1], 0.16] : rotation}>
      <Gltf
        url="/models/exterior/stall.glb"
        maps={maps}
        fallback={
          <>
            {/* counter */}
            <mesh position={[0, 0.58, 0]}>
              <boxGeometry args={[2.3, 1.16, 1.0]} />
              <meshStandardMaterial map={wood} roughness={0.95} />
            </mesh>
            <mesh position={[0, 1.2, 0.02]}>
              <boxGeometry args={[2.5, 0.1, 1.18]} />
              <meshStandardMaterial color="#4a3524" roughness={0.95} />
            </mesh>
            {/* posts — one snapped / leaning */}
            {([[-1.05, -0.45], [1.05, -0.45], [-1.05, 0.45], [1.05, 0.45]] as const).map(([x, z], i) => {
              const snapped = i === 3;
              return (
                <mesh
                  key={i}
                  position={snapped ? [x + 0.12, 1.55, z] : [x, 1.85, z]}
                  rotation={snapped ? [0, 0, 0.35] : [0, 0, i === 1 ? -0.07 : 0]}
                >
                  <cylinderGeometry args={[0.055, 0.07, 1.5, 8]} />
                  <meshStandardMaterial map={wood} roughness={0.95} />
                </mesh>
              );
            })}
            {/* abandoned goods / crates */}
            <mesh position={[-0.62, 1.42, 0.1]} rotation={[0, 0.4, 0]}>
              <boxGeometry args={[0.4, 0.32, 0.4]} />
              <meshStandardMaterial color="#4a3927" roughness={0.95} />
            </mesh>
            <mesh position={[0.5, 1.4, -0.1]} rotation={[0.1, -0.3, 0.25]}>
              <boxGeometry args={[0.34, 0.26, 0.34]} />
              <meshStandardMaterial color="#5a4430" roughness={0.95} />
            </mesh>
          </>
        }
      />
      {/* awning */}
      <mesh position={[0, 2.48, 0.18]} rotation={[-0.2, 0, collapsed ? 0.1 : -0.03]}>
        <boxGeometry args={[2.75, 0.12, 1.85]} />
        <meshStandardMaterial map={awning} roughness={0.95} />
      </mesh>
      {/* torn hole in the awning */}
      <mesh position={[0.62, 2.585, 0.42]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.34, 7]} />
        <meshStandardMaterial color="#0b0907" roughness={1} />
      </mesh>
      {/* faded sign */}
      <mesh position={[0, 2.12, 0.56]}>
        <planeGeometry args={[1.5, 0.36]} />
        <meshStandardMaterial map={sign} roughness={0.9} />
      </mesh>
    </group>
  );
}

/** Dead string lights sagging between two crooked poles. */
function StringLights() {
  const pts = useMemo(
    () =>
      Array.from({ length: 21 }, (_, i) => {
        const t = i / 20;
        return new THREE.Vector3(
          -3.0 + 6.0 * t,
          4.15 - Math.sin(Math.PI * t) * 0.85,
          8.8 + Math.sin(Math.PI * t) * 0.3,
        );
      }),
    [],
  );
  const line = useMemo(
    () =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: "#0c0b0a" }),
      ),
    [pts],
  );
  return (
    <group>
      {([-3.0, 3.0] as const).map((x) => (
        <group key={x} position={[x, 0, 8.8]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.22, 0.28, 0.5, 8]} />
            <meshStandardMaterial color="#2a2622" roughness={0.95} />
          </mesh>
          <mesh position={[0, 2.35, 0]} rotation={[0, 0, x < 0 ? 0.05 : -0.07]}>
            <cylinderGeometry args={[0.04, 0.06, 4.3, 8]} />
            <meshStandardMaterial {...DARK_IRON} />
          </mesh>
        </group>
      ))}
      <primitive object={line} />
      {pts.map((p, i) => {
        const dim = i === 4 || i === 15;
        return (
          <mesh key={i} position={[p.x, p.y - 0.1, p.z]}>
            <sphereGeometry args={[0.075, 8, 8]} />
            <meshStandardMaterial
              color={dim ? "#d9a85f" : "#2a2620"}
              emissive={dim ? "#ffb35c" : "#000000"}
              emissiveIntensity={dim ? 0.5 : 0}
              roughness={0.7}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function BrokenFence({ position, rotation }: { position: [number, number, number]; rotation: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <Gltf
        url="/models/exterior/fence.glb"
        fallback={
          <>
      {[-2.4, -1.2, 0, 1.2, 2.4].map((x, i) => (
        <mesh
          key={x}
          position={[x, i === 1 ? 0.82 : 0.72, 0]}
          rotation={[0, 0, i === 1 ? 0.28 : i === 3 ? -0.14 : 0]}
        >
          <cylinderGeometry args={[0.045, 0.055, 1.5, 6]} />
          <meshStandardMaterial {...DARK_IRON} />
        </mesh>
      ))}
      <mesh position={[0, 1.12, 0]} rotation={[0, 0, 0.03]}>
        <boxGeometry args={[5.0, 0.07, 0.06]} />
        <meshStandardMaterial {...DARK_IRON} />
      </mesh>
      <mesh position={[0.2, 0.55, 0]} rotation={[0, 0, -0.06]}>
        <boxGeometry args={[4.7, 0.07, 0.06]} />
        <meshStandardMaterial {...DARK_IRON} />
      </mesh>
          </>
        }
      />
    </group>
  );
}

/** Weathered old fairground billboard with a torn poster corner. */
function OldBillboard({
  position,
  rotation,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const wood = useMemo(() => woodTex(82, "#3a2a1b", "#1a1109"), []);
  const poster = useMemo(
    () =>
      labelTex("SIRKUS MISTERI", {
        w: 768,
        h: 384,
        bg: "#1c2f47",
        fg: "#d8b46a",
        seed: 81,
      }),
    [],
  );
  const maps = useMemo(() => [{ material: "billboard-wood", map: wood }], [wood]);
  return (
    <group position={position} rotation={rotation}>
      <Gltf
        url="/models/exterior/billboard.glb"
        maps={maps}
        fallback={
          <>
            <mesh position={[-1.35, 1.9, -0.08]} rotation={[0, 0, 0.05]}>
              <boxGeometry args={[0.2, 4.2, 0.2]} />
              <meshStandardMaterial map={wood} roughness={0.95} />
            </mesh>
            <mesh position={[1.35, 1.72, -0.08]} rotation={[0, 0, -0.12]}>
              <boxGeometry args={[0.2, 3.75, 0.2]} />
              <meshStandardMaterial map={wood} roughness={0.95} />
            </mesh>
            <group position={[0, 3.05, 0]} rotation={[0.04, 0, 0.045]}>
              <mesh>
                <boxGeometry args={[3.8, 2.1, 0.16]} />
                <meshStandardMaterial map={wood} roughness={0.95} />
              </mesh>
              {/* torn-away corner + peeling strip */}
              <mesh position={[1.48, 0.66, 0.105]} rotation={[0, 0, 0.62]}>
                <planeGeometry args={[0.66, 0.66]} />
                <meshStandardMaterial color="#15110c" roughness={1} />
              </mesh>
              <mesh position={[-0.9, -0.66, 0.115]} rotation={[0, 0, 0.38]}>
                <planeGeometry args={[0.95, 0.3]} />
                <meshStandardMaterial color="#cbb58f" roughness={0.95} />
              </mesh>
            </group>
            {/* snapped lamp arm on top */}
            <mesh position={[0.85, 4.25, 0.04]} rotation={[0, 0, -0.55]}>
              <cylinderGeometry args={[0.035, 0.045, 0.9, 6]} />
              <meshStandardMaterial {...DARK_IRON} />
            </mesh>
          </>
        }
      />
      <group position={[0, 3.05, 0]} rotation={[0.04, 0, 0.045]}>
        <mesh position={[0, 0.02, 0.1]}>
          <planeGeometry args={[3.5, 1.8]} />
          <meshStandardMaterial map={poster} roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

/** Abandoned, broken push-cart. */
function BrokenCart({
  position,
  rotation,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const wood = useMemo(() => woodTex(91, "#4a3524", "#22150c"), []);
  const maps = useMemo(() => [{ material: "cart-wood", map: wood }], [wood]);
  return (
    <group position={position} rotation={rotation}>
      <Gltf
        url="/models/exterior/cart.glb"
        maps={maps}
        fallback={
          <>
      <mesh position={[0, 0.84, 0]}>
        <boxGeometry args={[1.65, 0.72, 0.95]} />
        <meshStandardMaterial map={wood} roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.24, 0]} rotation={[0, 0, 0.02]}>
        <boxGeometry args={[1.78, 0.08, 1.06]} />
        <meshStandardMaterial color="#2e2117" roughness={0.95} />
      </mesh>
      {/* four wheels, one skewed */}
      {([[-0.56, 0.56], [0.56, 0.56], [-0.56, -0.56], [0.56, -0.56]] as const).map(([x, z], i) => (
        <mesh
          key={i}
          position={[x, 0.38, z]}
          rotation={[i === 2 ? 0.22 : 0, Math.PI / 2, 0]}
        >
          <cylinderGeometry args={[0.38, 0.38, 0.09, 14]} />
          <meshStandardMaterial color="#28221c" roughness={0.9} />
        </mesh>
      ))}
      {/* handles */}
      {([-0.34, 0.34] as const).map((z) => (
        <mesh key={z} position={[1.05, 1.12, z]} rotation={[0, 0, -0.38]}>
          <cylinderGeometry args={[0.035, 0.04, 0.95, 6]} />
          <meshStandardMaterial map={wood} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[1.22, 1.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.84, 6]} />
        <meshStandardMaterial map={wood} roughness={0.95} />
      </mesh>
      {/* leftover crates */}
      <mesh position={[-0.36, 1.46, 0.1]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.44, 0.36, 0.44]} />
        <meshStandardMaterial color="#5a4430" roughness={0.95} />
      </mesh>
      <mesh position={[0.3, 1.42, -0.08]} rotation={[0.15, -0.25, 0.1]}>
        <boxGeometry args={[0.34, 0.28, 0.34]} />
        <meshStandardMaterial color="#4a3927" roughness={0.95} />
      </mesh>
          </>
        }
      />
    </group>
  );
}

export function CircusExterior() {
  const stripe = useMemo(() => withRepeat(stripeTex(1), 2, 1), []);
  const roofStripe = useMemo(() => withRepeat(stripeTex(2), 3, 1), []);
  const carouselStripe = useMemo(() => withRepeat(stripeTex(5, "#7a3d34", "#d6c9a6"), 3, 1), []);
  const stallAwning = useMemo(() => withRepeat(stripeTex(6, "#6b332c", "#cdbf9a"), 2, 1), []);
  const ticketAwning = useMemo(() => withRepeat(stripeTex(7, "#2f4a55", "#c9c0a2"), 2, 1), []);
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
      <fog attach="fog" args={["#070b13", 16, 58]} />

      <ambientLight intensity={0.24} color="#8fa6c8" />
      <hemisphereLight args={["#33456b", "#14110c", 0.55]} />
      <directionalLight position={[-9, 14, 8]} intensity={1.2} color="#aebfe0" />
      <pointLight position={[0, 2.6, 7]} intensity={20} distance={14} decay={2} color="#ffd9a6" />
      <pointLight position={[7.2, 3.2, 3.2]} intensity={14} distance={11} decay={2} color="#ffb066" />
      <pointLight position={[-6.6, 6.2, 4.0]} intensity={15} distance={14} decay={2} color="#8fa6c8" />

      {/* ground + worn path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[52, 48]} />
        <meshStandardMaterial color="#1b1f1a" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 5.9]}>
        <circleGeometry args={[5.2, 32]} />
        <meshStandardMaterial color="#2a2620" roughness={1} />
      </mesh>
      {/* cracked paving slabs along the approach */}
      {[[-1.6, 9.4, 0.12], [1.5, 9.6, -0.08], [-1.2, 7.2, 0.2], [1.3, 6.9, 0.05]].map(([x, z, r], i) => (
        <mesh key={i} position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, r]}>
          <planeGeometry args={[1.7, 1.1]} />
          <meshStandardMaterial color="#26221d" roughness={1} />
        </mesh>
      ))}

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

      {/* sign above entrance — mounted in front of the entrance lintel */}
      <mesh position={[0, 3.08, 4.65]}>
        <planeGeometry args={[2.9, 0.48]} />
        <meshStandardMaterial map={sign} roughness={0.7} />
      </mesh>
      <mesh position={[0, 3.08, 4.6]}>
        <boxGeometry args={[3.05, 0.6, 0.06]} />
        <meshStandardMaterial color="#3b2c16" roughness={0.7} />
      </mesh>

      {/* entrance: closed blue curtains + dark opening */}
      <EntranceCurtain />

      {/* abandoned fairground around the tent — all static & broken */}
      <FerrisWheel position={[-9.0, 5.2, -0.4]} />
      <Carousel position={[8.6, 0, 0.8]} stripes={carouselStripe} />
      <Stall
        position={[-5.3, 0, 4.9]}
        rotation={[0, 0.55, 0]}
        awning={stallAwning}
        title="TIKET"
      />
      <Stall
        position={[5.4, 0, 4.7]}
        rotation={[0, -0.5, 0]}
        awning={ticketAwning}
        title="JAGUNG BAKAR"
        collapsed
      />
      <Stall
        position={[6.9, 0, -5.2]}
        rotation={[0, -2.4, 0]}
        awning={stallAwning}
        title="PERMEN"
        collapsed
      />
      <OldBillboard position={[-6.4, 0, 7.3]} rotation={[0, 0.86, 0]} />
      <BrokenCart position={[-3.35, 0, 6.35]} rotation={[0, 0.45, 0]} />
      <BrokenCart position={[3.45, 0, 6.15]} rotation={[0, -0.55, 0]} />
      <StringLights />
      <BrokenFence position={[-7.8, 0, 2.2]} rotation={[0, 0.95, 0]} />
      <BrokenFence position={[7.8, 0, 2.4]} rotation={[0, -0.95, 0]} />
      <BrokenFence position={[-8.6, 0, 8.8]} rotation={[0, 0.45, 0]} />

      {/* scattered debris */}
      {[
        [-4.6, 0.3, 7.5, 0.4],
        [4.8, 0.35, 7.2, -0.7],
        [4.0, 0.25, 9.4, 0.2],
        [-3.6, 0.2, 9.8, 1.1],
        [2.2, 0.16, 6.2, 0.6],
        [-2.4, 0.2, 6.0, -0.3],
        [6.2, 0.28, -2.6, 0.9],
        [-5.8, 0.24, -2.2, -0.8],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0.15, r, i % 2 ? 0.2 : -0.15]}>
          <boxGeometry args={[0.6, 0.4, 0.6]} />
          <meshStandardMaterial color="#3a2c1e" roughness={0.95} />
        </mesh>
      ))}
    </>
  );
}
