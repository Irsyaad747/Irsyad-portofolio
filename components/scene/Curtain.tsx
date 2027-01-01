"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";

type Row = { y: number; w: number };

/** Local coords: outer edge at x=0, fabric extends toward -x; folds push along z. */
function clothGeometry(rows: Row[], cols: number, folds: number, amp: number, fullW: number) {
  const positions: number[] = [];
  const indices: number[] = [];
  rows.forEach((row, r) => {
    const a = amp * (0.35 + 0.65 * (row.w / fullW));
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      positions.push(-row.w * (1 - u), row.y, a * Math.sin(u * Math.PI * folds));
    }
    if (r === 0) return;
    for (let c = 0; c < cols; c++) {
      const p = (r - 1) * (cols + 1) + c;
      const q = r * (cols + 1) + c;
      indices.push(p, q, p + 1, p + 1, q, q + 1);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function closedGeometry(W: number, H: number) {
  const rows: Row[] = Array.from({ length: 13 }, (_, i) => ({ y: (i / 12) * H, w: W }));
  return clothGeometry(rows, 20, 5, 0.055, W);
}

/** Tied-back side drape: swag sweeping from top centre down to the tieback, narrow column to the floor. */
function swagGeometry(W: number, H: number) {
  const tieY = H * 0.46;
  const wTie = W * 0.3;
  const wFloor = W * 0.42;
  const rows: Row[] = [];
  const bRows = 8;
  for (let i = 0; i <= bRows; i++) {
    const y = (i / bRows) * tieY;
    const k = 1 - y / tieY;
    rows.push({ y, w: wTie + (wFloor - wTie) * Math.pow(k, 1.4) });
  }
  const sRows = 12;
  const p1y = tieY + 0.1 * (H - tieY);
  const span = W - wTie;
  for (let j = 1; j <= sRows; j++) {
    const t = j / sRows;
    const mt = 1 - t;
    const y = mt * mt * tieY + 2 * mt * t * p1y + t * t * H;
    const inner = mt * mt * span + 0.4 * mt * t * span;
    rows.push({ y, w: W - inner });
  }
  return clothGeometry(rows, 14, 3, 0.035, W);
}

type Props = {
  open: boolean;
  halfWidth: number;
  height: number;
  color: string;
  accent: string;
};

/**
 * Classic tied-back velvet curtain pair. Closed panels fill the opening; on open they
 * squash toward their outer pivot (the posts) and stay inside the frame. The static swag
 * layer in front hides the retracted panels and gives the reference tied-back silhouette.
 */
export function CurtainPair({ open, halfWidth: W, height: H, color, accent }: Props) {
  const closed = useMemo(() => closedGeometry(W, H), [W, H]);
  const swag = useMemo(() => swagGeometry(W, H), [W, H]);
  const rightRef = useRef<THREE.Mesh>(null);
  const leftRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (!open) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduced ? 0.05 : 0.7;
    const meshes = [leftRef.current, rightRef.current].filter((m): m is THREE.Mesh => !!m);
    const tweens = meshes.map((m) =>
      gsap.to(m.scale, { x: 0.25, duration: d, ease: "power2.in" }),
    );
    return () => {
      tweens.forEach((t) => t.kill());
    };
  }, [open]);

  const tieY = H * 0.46;
  const wTie = W * 0.3;

  return (
    <>
      {([1, -1] as const).map((side) => (
        <group key={side} position={[side * W, 0, 0]} scale={[side, 1, 1]}>
          <mesh
            ref={side === 1 ? rightRef : leftRef}
            geometry={closed}
            position={[0, 0, -0.03]}
          >
            <meshStandardMaterial color={color} roughness={0.92} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={swag} position={[0, 0, 0.065]}>
            <meshStandardMaterial color={color} roughness={0.88} side={THREE.DoubleSide} />
          </mesh>
          {/* tieback band, knot and tassel */}
          <group position={[-wTie / 2, tieY, 0.12]}>
            <mesh>
              <boxGeometry args={[wTie * 1.3, 0.085, 0.06]} />
              <meshStandardMaterial color={accent} metalness={0.45} roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.02, 0.05]}>
              <sphereGeometry args={[0.05, 10, 10]} />
              <meshStandardMaterial color={accent} metalness={0.5} roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.16, 0.05]}>
              <cylinderGeometry args={[0.022, 0.034, 0.2, 8]} />
              <meshStandardMaterial color={accent} metalness={0.45} roughness={0.55} />
            </mesh>
          </group>
        </group>
      ))}
    </>
  );
}
