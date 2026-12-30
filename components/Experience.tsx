"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { markVisited, useStore } from "@/lib/store";
import { VIEW_CAMERA } from "@/lib/views";
import { setTransitionHandler, startTransition, type TransitionKind } from "@/lib/transitionBus";
import { cameraCtl, lookPose, type CamStep } from "@/lib/cameraBus";
import { curtainPosition, isWorld, RUINS_PORTAL_POS, type ViewId } from "@/lib/views";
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
  const spiralRef = useRef<HTMLDivElement>(null);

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
      useStore.setState({
        transitioning: true,
        contentId: null,
        contentClose: null,
        hover: null,
      });

      const overlay = overlayRef.current;
      const spiral = spiralRef.current;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const DUR: Record<TransitionKind, number> = {
        enter: 2.3,
        suck: 2.7,
        spiral: 2.5,
        light: 2.7,
        return: 1.35,
      };
      const dur = reduced ? 0.18 : DUR[kind];
      const from = VIEW_CAMERA[st.view];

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

      gsap.killTweensOf(overlay);
      if (spiral) gsap.killTweensOf(spiral);
      const tl = gsap.timeline({
        onComplete: () => useStore.getState().setTransitioning(false),
      });
      tl.set(overlay, {
        opacity: 0,
        backgroundColor: kind === "light" ? "#fffaf0" : "#000000",
      });

      if (reduced) {
        tl.to(overlay, { opacity: 1, duration: 0.09 }, 0)
          .call(mid, undefined, 0.09)
          .to(overlay, { opacity: 0, duration: 0.09 }, 0.09);
        if (spiral) tl.set(spiral, { opacity: 0 }, 0);
        return;
      }

      const ctl = cameraCtl.current;
      const fadeOut = (at: number, d: number) =>
        tl.to(overlay, { opacity: 0, duration: d, ease: "power2.out" }, at);

      if (kind === "suck" && isWorld(target)) {
        const [cx, , cz] = curtainPosition(target);
        if (ctl) {
          const s1 = lookPose(from.position, [cx, 1.95, cz], 58);
          const s2 = lookPose([cx * 0.3, 1.72, cz * 0.3], [cx, 1.9, cz], 48);
          ctl.focus([
            { ...s1, duration: 0.5 },
            { ...s2, duration: 1.25 },
          ]);
        }
        if (spiral) {
          tl.set(spiral, { opacity: 0, rotate: 0, scale: 0.35 }, 0)
            .to(spiral, { opacity: 1, duration: dur * 0.16, ease: "power1.in" }, 0)
            .to(spiral, { rotate: 900, scale: 6, duration: dur * 0.52, ease: "power2.in" }, 0)
            .set(spiral, { opacity: 0 }, dur * 0.62);
        }
        tl.to(overlay, { opacity: 1, duration: dur * 0.28, ease: "power2.in" }, dur * 0.32)
          .call(mid, undefined, dur * 0.6);
        fadeOut(dur * 0.66, dur * 0.34);
        return;
      }

      if (kind === "spiral") {
        const p = RUINS_PORTAL_POS;
        if (ctl) {
          const s1 = lookPose(from.position, [p[0], 1.7, p[2]], 60);
          const dx = p[0] - from.position[0];
          const dz = p[2] - from.position[2];
          const len = Math.hypot(dx, dz) || 1;
          const s2 = lookPose(
            [from.position[0] + (dx / len) * 9.2, 1.7, from.position[2] + (dz / len) * 9.2],
            [p[0], 1.55, p[2]],
            50,
          );
          ctl.focus([
            { ...s1, duration: 0.5 },
            { ...s2, duration: 1.3 },
          ]);
        }
        if (spiral) {
          tl.set(spiral, { opacity: 0, rotate: 0, scale: 0.35 }, 0)
            .to(spiral, { opacity: 1, duration: dur * 0.18, ease: "power1.in" }, 0)
            .to(spiral, { rotate: 820, scale: 5.5, duration: dur * 0.5, ease: "power2.in" }, 0)
            .set(spiral, { opacity: 0 }, dur * 0.64);
        }
        tl.to(overlay, { opacity: 1, duration: dur * 0.3, ease: "power2.in" }, dur * 0.36)
          .call(mid, undefined, dur * 0.62);
        fadeOut(dur * 0.66, dur * 0.34);
        return;
      }

      if (kind === "light") {
        if (ctl) {
          const s1 = lookPose([0, 1.65, 3.35], [0, 2.35, 5.42], 72);
          const s2 = lookPose([0, 2.05, 4.78], [0, 2.35, 5.42], 64);
          ctl.focus([
            { ...s1, duration: 0.55 },
            { ...s2, duration: 1.35 },
          ]);
        }
        if (spiral) tl.set(spiral, { opacity: 0 }, 0);
        tl.to(overlay, { opacity: 1, duration: dur * 0.34, ease: "power2.in" }, dur * 0.3)
          .call(mid, undefined, dur * 0.64);
        fadeOut(dur * 0.64, dur * 0.36);
        return;
      }

      if (kind === "enter") {
        if (ctl) {
          const s1 = lookPose([0, 1.48, 11.3], [0, 1.9, 4.4], 56);
          const s2 = lookPose([0, 1.72, 6.15], [0, 1.8, 4.4], 48);
          ctl.focus([
            { ...s1, duration: 0.6 },
            { ...s2, duration: 1.35 },
          ]);
        }
        if (spiral) tl.set(spiral, { opacity: 0 }, 0);
        tl.to(overlay, { opacity: 1, duration: dur * 0.3, ease: "power2.in" }, dur * 0.42)
          .call(mid, undefined, dur * 0.72);
        fadeOut(dur * 0.72, dur * 0.28);
        return;
      }

      if (kind === "return") {
        if (spiral) tl.set(spiral, { opacity: 0 }, 0);
        // Lock the camera onto the exit first, then push toward it before the cut.
        const exits: Partial<Record<ViewId, CamStep[]>> = {
          medieval: [
            { ...lookPose(from.position, [0.2, 1.45, 3.35], 62), duration: 0.5 },
            { ...lookPose([0.12, 1.52, 2.82], [0.2, 1.45, 3.35], 56), duration: 0.42 },
          ],
          cyber: [
            { ...lookPose(from.position, [0, 0.15, 0.05], 66), duration: 0.5 },
            { ...lookPose([0, 1.2, 1.25], [0, 0.05, 0.05], 58), duration: 0.42 },
          ],
          dream: [
            { ...lookPose(from.position, [4.6, 1.5, -3.0], 62), duration: 0.5 },
            { ...lookPose([1.0, 1.62, 2.6], [4.6, 1.5, -3.0], 56), duration: 0.42 },
          ],
          hall: [
            { ...lookPose(from.position, [0, 1.78, 14.48], 62), duration: 0.5 },
            { ...lookPose([0, 1.7, 5.4], [0, 1.78, 14.48], 56), duration: 0.42 },
          ],
        };
        const exit = exits[st.view];
        if (exit && ctl) ctl.focus(exit);
        tl.to(overlay, { opacity: 1, duration: dur * 0.34, ease: "power2.in" }, dur * 0.36)
          .call(mid, undefined, dur * 0.7)
          .to(overlay, { opacity: 0, duration: dur * 0.3, ease: "power2.out" }, dur * 0.7);
        return;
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
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden bg-black"
            style={{ opacity: 0 }}
          >
            <div
              ref={spiralRef}
              className="absolute -inset-1/2 opacity-0 will-change-transform"
              style={{
                background:
                  "repeating-conic-gradient(from 0deg at 50% 50%, #040302 0deg 9deg, #5d3f1d 9deg 16deg, #c69145 16deg 19deg, #5d3f1d 19deg 24deg, #040302 24deg 36deg)",
                maskImage:
                  "radial-gradient(circle at 50% 50%, transparent 0%, black 22%, black 70%, transparent 100%)",
                WebkitMaskImage:
                  "radial-gradient(circle at 50% 50%, transparent 0%, black 22%, black 70%, transparent 100%)",
              }}
            />
          </div>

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
