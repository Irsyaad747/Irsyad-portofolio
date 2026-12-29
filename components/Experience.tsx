"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { markVisited, useStore } from "@/lib/store";
import { setTransitionHandler, startTransition, type TransitionKind } from "@/lib/transitionBus";
import { cameraRef } from "@/lib/cameraRef";
import type { ViewId } from "@/lib/views";
import { portfolioEntries } from "@/data/portfolio";
import { CameraRig } from "./scene/CameraRig";
import { CircusExterior } from "./scene/CircusExterior";
import { GrandHall } from "./scene/GrandHall";
import { MedievalWorld } from "./scene/worlds/MedievalWorld";
import { CyberWorld } from "./scene/worlds/CyberWorld";
import { AncientRuinsWorld } from "./scene/worlds/AncientRuinsWorld";
import { DreamWorld } from "./scene/worlds/DreamWorld";
import { PrehistoricWorld } from "./scene/worlds/PrehistoricWorld";
import { Hud } from "./Hud";
import { InfoPanel } from "./InfoPanel";
import { AudioManager } from "./AudioManager";

function detectWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    return !!gl;
  } catch {
    return false;
  }
}

function Scene({ view }: { view: ViewId }) {
  switch (view) {
    case "exterior":
      return <CircusExterior />;
    case "hall":
      return <GrandHall />;
    case "medieval":
      return <MedievalWorld />;
    case "cyber":
      return <CyberWorld />;
    case "ruins":
      return <AncientRuinsWorld />;
    case "dream":
      return <DreamWorld />;
    case "prehistoric":
      return <PrehistoricWorld />;
  }
}

export function Experience() {
  const view = useStore((s) => s.view);
  const [hydrated, setHydrated] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  // load persisted progress, then decide start view (skip opening on repeat visits)
  useEffect(() => {
    let alive = true;
    Promise.resolve(useStore.persist.rehydrate())
      .then(() => new Promise((r) => setTimeout(r, 0)))
      .then(() => {
        if (!alive) return;
        setWebgl(detectWebGL());
        const s = useStore.getState();
        s.setView(s.hasEntered ? "hall" : "exterior");
        setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  // shared transition controller
  useEffect(() => {
    const go = (target: ViewId, kind: TransitionKind) => {
      const st = useStore.getState();
      if (st.transitioning || st.view === target) return;
      useStore.setState({ transitioning: true, contentId: null, hover: null });

      const overlay = overlayRef.current;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const dur = reduced ? 0.18 : kind === "enter" ? 1.9 : 1.35;

      const mid = () => {
        const s = useStore.getState();
        s.setView(target);
        if (target === "hall") s.enterHall();
        else markVisited(target);
      };

      if (!overlay) {
        mid();
        useStore.getState().setTransitioning(false);
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => useStore.getState().setTransitioning(false),
      });
      tl.set(overlay, { opacity: 0 })
        .to(overlay, { opacity: 1, duration: dur * 0.55, ease: "power2.in" }, 0)
        .call(mid)
        .to(overlay, { opacity: 0, duration: dur * 0.45, ease: "power2.out" }, dur * 0.55);

      const cam = cameraRef.current;
      if (cam && !reduced) {
        const dir = new THREE.Vector3();
        cam.getWorldDirection(dir);
        const dist = kind === "enter" ? 3.4 : 1.2;
        gsap.fromTo(
          cam.position,
          { x: cam.position.x, y: cam.position.y, z: cam.position.z },
          {
            x: cam.position.x + dir.x * dist,
            y: cam.position.y + dir.y * dist * 0.35,
            z: cam.position.z + dir.z * dist,
            duration: dur * 0.55,
            ease: kind === "enter" ? "power3.in" : "power1.out",
          },
        );
      }
    };
    setTransitionHandler(go);
    return () => setTransitionHandler(null);
  }, []);

  const replayOpening = useCallback(() => {
    startTransition("exterior", "return");
  }, []);

  if (webgl === false) {
    return (
      <main className="min-h-screen bg-[#0d0b09] p-6 text-amber-50">
        <h1 className="font-serif text-2xl">Beyond the Curtains</h1>
        <p className="mt-2 max-w-xl text-sm text-white/70">
          Perangkat atau browser ini tidak mendukung WebGL, jadi pengalaman 3D tidak bisa
          dimuat. Berikut daftar konten portofolio dalam tampilan sederhana:
        </p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {portfolioEntries.map((e) => (
            <li key={e.id} className="rounded-lg border border-amber-200/20 bg-white/5 p-4">
              <p className="text-[11px] uppercase tracking-widest text-amber-200/70">
                {e.category}
              </p>
              <h2 className="mt-1 font-medium">{e.title}</h2>
              <p className="mt-1 text-sm text-white/70">{e.body}</p>
            </li>
          ))}
        </ul>
      </main>
    );
  }

  return (
    <main className="fixed inset-0 overflow-hidden bg-black">
      {hydrated && webgl && (
        <>
          <Canvas
            dpr={[1, 1.75]}
            camera={{ fov: 55, near: 0.05, far: 300 }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
            style={{ position: "fixed", inset: 0, touchAction: "none" }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.05;
              setReady(true);
            }}
          >
            <CameraRig />
            <Suspense fallback={null}>
              <Scene view={view} />
            </Suspense>
          </Canvas>

          <div
            ref={overlayRef}
            aria-hidden
            className="pointer-events-none fixed inset-0 z-50 bg-black"
            style={{ opacity: 0 }}
          />

          <AudioManager />
          <Hud onReplayOpening={replayOpening} />
          <InfoPanel />
        </>
      )}

      {(!hydrated || !ready) && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#080706] text-amber-50">
          <p className="text-[11px] uppercase tracking-[0.35em] text-amber-200/50">
            Beyond the Curtains
          </p>
          <h1 className="mt-2 font-serif text-3xl text-amber-100">Menyiapkan panggung…</h1>
          <div className="mt-6 h-1 w-40 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-amber-300/70" />
          </div>
        </div>
      )}
    </main>
  );
}
