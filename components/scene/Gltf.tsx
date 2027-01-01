"use client";

import { Component, Suspense, useMemo, type ReactNode } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

type Props = {
  url: string;
  fallback?: ReactNode;
  /** Recolour named materials per instance (cloned so the cached scene is untouched). */
  tint?: { material: string; color: string }[];
  /** Apply canvas textures/material tweaks to named materials per instance. */
  maps?: {
    material: string;
    map?: THREE.Texture;
    emissiveMap?: THREE.Texture;
    color?: string;
    emissive?: string;
    emissiveIntensity?: number;
  }[];
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
};

export class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Loaded({ url, tint, maps, ...group }: Omit<Props, "fallback">) {
  const { scene } = useGLTF(url);
  const object = useMemo(() => {
    const clone = scene.clone(true);
    const swapped = new Map<THREE.Material, THREE.MeshStandardMaterial>();
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = mesh.receiveShadow = true;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const spec = tint?.find((t) => t.material === mat.name);
      const mapSpec = maps?.find((m) => m.material === mat.name);
      if (!spec && !mapSpec) return;
      let next = swapped.get(mat);
      if (!next) {
        next = mat.clone();
        if (spec) {
          next.color.set(spec.color);
          if (next.emissive && next.emissive.getHex() !== 0) next.emissive.set(spec.color);
        }
        if (mapSpec) {
          if (mapSpec.map) next.map = mapSpec.map;
          if (mapSpec.emissiveMap) next.emissiveMap = mapSpec.emissiveMap;
          if (mapSpec.color) next.color.set(mapSpec.color);
          if (mapSpec.emissive) next.emissive.set(mapSpec.emissive);
          if (mapSpec.emissiveIntensity !== undefined) {
            next.emissiveIntensity = mapSpec.emissiveIntensity;
          }
        }
        next.needsUpdate = true;
        swapped.set(mat, next);
      }
      mesh.material = next;
    });
    return clone;
  }, [scene, tint, maps]);
  return <primitive object={object} {...group} />;
}

/** Loads a .glb from public/models; keeps rendering the procedural fallback while loading/failing. */
export function Gltf({ url, fallback = null, ...group }: Props) {
  return (
    <ModelBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <Loaded url={url} {...group} />
      </Suspense>
    </ModelBoundary>
  );
}
