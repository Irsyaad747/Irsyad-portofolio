"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { billboardTex, windowsTex } from "@/lib/textures";
import { startTransition } from "@/lib/transitionBus";
import { useStore } from "@/lib/store";
import { Interactive } from "../Interactive";

const BUILDINGS: { pos: [number, number, number]; size: [number, number, number]; hue: number; seed: number }[] = [
  { pos: [-8.5, 9, -10], size: [6, 18, 6], hue: 200, seed: 1 },
  { pos: [-9.5, 12, -2], size: [5, 24, 8], hue: 280, seed: 2 },
  { pos: [-8, 7, 7], size: [6, 14, 6], hue: 190, seed: 3 },
  { pos: [8.5, 10, -11], size: [6, 20, 6], hue: 210, seed: 4 },
  { pos: [9.5, 13, -3], size: [5, 26, 8], hue: 300, seed: 5 },
  { pos: [8, 8, 7], size: [6, 16, 6], hue: 195, seed: 6 },
  { pos: [0, 11, -18], size: [10, 22, 5], hue: 220, seed: 7 },
  { pos: [-18, 12, 0], size: [6, 24, 10], hue: 260, seed: 8 },
  { pos: [18, 11, -2], size: [6, 22, 12], hue: 200, seed: 9 },
];

function Drone({ call }: { call: () => void }) {
  const ref = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const contentId = useStore((s) => s.contentId);
  const home = useMemo<[number, number, number]>(() => [1.9, 2.2, -2.4], []);
  const near = useMemo<[number, number, number]>(() => [0.85, 1.6, 2.15], []);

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
    <Interactive id="cyber-drone" label="Panggil drone" onActivate={call}>
      <group ref={ref} position={home}>
        <group ref={body}>
          <mesh>
            <boxGeometry args={[0.55, 0.22, 0.55]} />
            <meshStandardMaterial color="#1c2230" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.02, 0.28]}>
            <sphereGeometry args={[0.075, 12, 12]} />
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
                  <torusGeometry args={[0.15, 0.02, 6, 18]} />
                  <meshStandardMaterial color="#5ee7ff" emissive="#30c8ff" emissiveIntensity={1.6} />
                </mesh>
              </group>
            );
          })}
        </group>
        <pointLight position={[0, -0.2, 0]} intensity={3} distance={4} decay={2} color="#48d6ff" />
      </group>
    </Interactive>
  );
}

export function CyberWorld() {
  const openContent = useStore((s) => s.openContent);
  const billboards = useMemo(
    () => [
      {
        id: "cyber-project-1",
        tex: billboardTex("PROYEK SATU", "Data proyek dummy", 195, 1),
        pos: [-4.3, 3.6, -6.2] as [number, number, number],
        rot: 0.42,
      },
      {
        id: "cyber-project-2",
        tex: billboardTex("PROYEK DUA", "Data proyek dummy", 315, 2),
        pos: [4.4, 4.2, -6.8] as [number, number, number],
        rot: -0.42,
      },
    ],
    [],
  );

  const callDrone = useCallback(() => {
    openContent("cyber-drone");
  }, [openContent]);

  return (
    <>
      <color attach="background" args={["#05060d"]} />
      <fog attach="fog" args={["#060814", 14, 48]} />

      <ambientLight intensity={0.5} color="#6a7bb8" />
      <directionalLight position={[4, 16, 6]} intensity={0.7} color="#8fa4ff" />
      <pointLight position={[-4.3, 3.2, -4.5]} intensity={26} distance={16} decay={2} color="#35b7ff" />
      <pointLight position={[4.4, 3.6, -5]} intensity={26} distance={16} decay={2} color="#ff4fd8" />
      <pointLight position={[0, 2.5, 2.5]} intensity={9} distance={9} decay={2} color="#a5d8ff" />

      {/* asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#101218" roughness={0.75} metalness={0.15} />
      </mesh>
      {/* sidewalk where the visitor stands */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 5.4]}>
        <planeGeometry args={[9, 3.2]} />
        <meshStandardMaterial color="#2a2e38" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.08, 3.8]}>
        <boxGeometry args={[9, 0.16, 0.25]} />
        <meshStandardMaterial color="#3c4250" roughness={0.9} />
      </mesh>

      {/* zebra crossing — visitor at the intersection */}
      {[2.4, 1.6, 0.8, 0, -0.8, -1.6, -2.4].map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, z]}>
          <planeGeometry args={[4.2, 0.5]} />
          <meshStandardMaterial color="#d9dde4" roughness={0.85} />
        </mesh>
      ))}
      {/* lane markings */}
      {[-14, -10, -6, 6, 10, 14].map((x, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.03, 0]}>
          <planeGeometry args={[2.4, 0.18]} />
          <meshStandardMaterial color="#8c7a2a" roughness={0.9} />
        </mesh>
      ))}
      {/* neon road edges */}
      {([-4.8, 4.8] as const).map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.035, -8]}>
          <planeGeometry args={[0.08, 20]} />
          <meshStandardMaterial color="#2bd9ff" emissive="#2bd9ff" emissiveIntensity={1.4} />
        </mesh>
      ))}

      {/* buildings */}
      {BUILDINGS.map((b, i) => (
        <mesh key={i} position={b.pos}>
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
      ))}

      {/* billboards */}
      {billboards.map((b) => (
        <Interactive
          key={b.id}
          id={b.id}
          label="Baca papan iklan proyek"
          contentId={b.id}
          position={b.pos}
          rotation={[0, b.rot, 0]}
        >
          <mesh>
            <planeGeometry args={[3.1, 3.1]} />
            <meshStandardMaterial
              map={b.tex}
              emissiveMap={b.tex}
              emissive="#ffffff"
              emissiveIntensity={0.9}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[0, 0, -0.06]}>
            <boxGeometry args={[3.3, 3.3, 0.1]} />
            <meshStandardMaterial color="#151a24" metalness={0.5} roughness={0.5} />
          </mesh>
        </Interactive>
      ))}

      <Drone call={callDrone} />

      {/* circular manhole — return to Grand Hall */}
      <Interactive
        id="exit-cyber"
        label="Kembali ke Grand Hall (manhole)"
        position={[0.9, 0.05, 1.9]}
        onActivate={() => startTransition("hall", "return")}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.62, 32]} />
          <meshStandardMaterial color="#252c38" metalness={0.75} roughness={0.4} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[0.46, 0.56, 32]} />
          <meshStandardMaterial color="#5ce6ff" emissive="#2bcfff" emissiveIntensity={1.6} />
        </mesh>
        {[0.28, 0.42].map((r) => (
          <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
            <ringGeometry args={[r, r + 0.025, 32]} />
            <meshStandardMaterial color="#151b24" metalness={0.5} roughness={0.6} />
          </mesh>
        ))}
        <pointLight position={[0, 0.5, 0]} intensity={5} distance={4} decay={2} color="#49d8ff" />
      </Interactive>
    </>
  );
}
