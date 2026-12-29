"use client";

import { woodTex, withRepeat } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { Interactive } from "../Interactive";

const BOOKS = [
  { index: 1, label: "Buka buku ide", x: -0.75, y: 1.47, color: "#7a3b32" },
  { index: 2, label: "Buka buku dokumentasi", x: -0.25, y: 1.47, color: "#31556e" },
  { index: 3, label: "Buka buku mimpi & tujuan", x: -0.45, y: 0.78, color: "#4f6b3a" },
  { index: 4, label: "Buka buku rencana proyek", x: 0.45, y: 0.78, color: "#8a6b2f" },
];

export function DreamWorld() {
  const wood = withRepeat(woodTex(51, "#6a4a2c", "#33210f"), 2, 2);

  return (
    <>
      <color attach="background" args={["#b9d4e6"]} />
      <fog attach="fog" args={["#b9d4e6", 22, 70]} />

      <ambientLight intensity={0.55} color="#dfeaf2" />
      <hemisphereLight args={["#d6e9ff", "#6d8f4c", 0.75]} />
      <directionalLight position={[7, 14, 6]} intensity={1.7} color="#fff2d8" />

      {/* quiet green meadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#6f9a4c" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[7, 32]} />
        <meshStandardMaterial color="#7aa653" roughness={1} />
      </mesh>
      {/* a few flat stones + grass tufts (meadow stays sparse) */}
      {[
        [-2.4, -1.4, 0.45],
        [2.9, 1.2, 0.35],
        [-4.2, 2.2, 0.5],
        [4.6, -3.4, 0.6],
      ].map(([x, z, s], i) => (
        <mesh key={i} position={[x, 0.05, z]} scale={[s, 0.12, s * 0.8]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#8a8b84" roughness={1} />
        </mesh>
      ))}
      {Array.from({ length: 14 }).map((_, i) => {
        const a = i * 2.399;
        const r = 1.4 + (i % 5) * 0.9;
        return (
          <mesh key={i} position={[Math.cos(a) * r, 0.12, Math.sin(a) * r - 1]}>
            <coneGeometry args={[0.05, 0.28, 5]} />
            <meshStandardMaterial color="#4f7c38" roughness={1} />
          </mesh>
        );
      })}

      {/* bookshelf */}
      <group position={[0, 0, -2.65]}>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[2.9, 0.12, 0.55]} />
          <meshStandardMaterial map={wood} roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.3, 0]}>
          <boxGeometry args={[3.0, 0.16, 0.62]} />
          <meshStandardMaterial map={wood} roughness={0.9} />
        </mesh>
        {([-1.36, 1.36] as const).map((x) => (
          <mesh key={x} position={[x, 1.15, 0]}>
            <boxGeometry args={[0.14, 2.3, 0.55]} />
            <meshStandardMaterial map={wood} roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 1.15, -0.26]}>
          <boxGeometry args={[2.7, 2.2, 0.05]} />
          <meshStandardMaterial map={wood} roughness={0.95} />
        </mesh>
        {[0.45, 1.15, 1.8].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <boxGeometry args={[2.66, 0.08, 0.5]} />
            <meshStandardMaterial map={wood} roughness={0.9} />
          </mesh>
        ))}
        {/* static decorative books */}
        {[
          [-1.05, 1.98, "#5b4a3a"],
          [-0.55, 1.98, "#3a4c5a"],
          [0.6, 1.98, "#6a4a3a"],
          [1.05, 1.98, "#4a5a3a"],
          [0.95, 0.78, "#4c3d33"],
          [-0.95, 0.78, "#3d4c55"],
          [0.95, 1.47, "#5a4632"],
          [0.25, 0.78, "#6b5a40"],
        ].map(([x, y, c], i) => (
          <mesh key={i} position={[x as number, y as number, -0.05]} rotation={[0, 0, i % 2 ? 0.06 : 0]}>
            <boxGeometry args={[0.14, 0.5, 0.3]} />
            <meshStandardMaterial color={c as string} roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* interactive books */}
      {BOOKS.map((b) => (
        <Interactive
          key={b.index}
          id={`dream-book-${b.index}`}
          label={b.label}
          contentId={`dream-book-${b.index}`}
          position={[b.x, b.y, -2.42]}
        >
          <mesh rotation={[0, 0, b.index % 2 ? 0.05 : -0.04]}>
            <boxGeometry args={[0.24, 0.56, 0.34]} />
            <meshStandardMaterial color={b.color} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.16, 0.172]}>
            <boxGeometry args={[0.16, 0.06, 0.01]} />
            <meshStandardMaterial color="#e6d8a8" roughness={0.8} />
          </mesh>
        </Interactive>
      ))}

      {/* black door — return to Grand Hall */}
      <Interactive
        id="exit-dream"
        label="Kembali ke Grand Hall (pintu hitam)"
        position={[3.1, 0, -0.6]}
        rotation={[0, -0.55, 0]}
        onActivate={() => startTransition("hall", "return")}
      >
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[1.5, 2.9, 0.18]} />
          <meshStandardMaterial color="#070709" roughness={0.55} metalness={0.1} />
        </mesh>
        {([-0.77, 0.77] as const).map((x) => (
          <mesh key={x} position={[x, 1.45, 0]}>
            <boxGeometry args={[0.14, 3.1, 0.26]} />
            <meshStandardMaterial color="#141418" roughness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 2.98, 0]}>
          <boxGeometry args={[1.72, 0.18, 0.26]} />
          <meshStandardMaterial color="#141418" roughness={0.7} />
        </mesh>
        <mesh position={[0.42, 1.4, 0.11]}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshStandardMaterial color="#c9b46e" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.03, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.1, 0.1]} />
          <meshStandardMaterial color="#ffdca8" emissive="#ffdca8" emissiveIntensity={1} />
        </mesh>
        <pointLight position={[0, 1.5, 0.7]} intensity={3} distance={4} decay={2} color="#ffdca8" />
      </Interactive>
    </>
  );
}
