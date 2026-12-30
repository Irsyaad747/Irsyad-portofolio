"use client";
/* eslint-disable react-hooks/immutability */
// Imperative camera control (Three.js objects are mutated directly outside React state).

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useStore } from "@/lib/store";
import { VIEW_CAMERA } from "@/lib/views";
import { cameraRef } from "@/lib/cameraRef";
import { cameraCtl, type CamStep, type CameraController } from "@/lib/cameraBus";

const SENS = 0.0042;
const MAX_PITCH = 1.25;
type Cam = import("three").PerspectiveCamera;
type Pose = { x: number; y: number; z: number; yaw: number; pitch: number; fov: number };

function applyPose(cam: Cam, p: Pose) {
  cam.position.set(p.x, p.y, p.z);
  cam.rotation.order = "YXZ";
  cam.rotation.set(p.pitch, p.yaw, 0);
  if (Math.abs(cam.fov - p.fov) > 0.01) {
    cam.fov = p.fov;
    cam.updateProjectionMatrix();
  }
}

/** Stationary first-person camera: drag to look around; scripted moves lock it. */
export function CameraRig() {
  const { camera, gl } = useThree();
  const view = useStore((s) => s.view);
  const pose = useRef<Pose>({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fov: 55 });
  const locked = useRef(false);
  const focused = useRef(false);
  const steps = useRef<CamStep[]>([]);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const viewRef = useRef(view);

  useEffect(() => {
    const cam = camera as Cam;
    cameraRef.current = cam;
    cam.rotation.order = "YXZ";
    return () => {
      if (cameraRef.current === cam) cameraRef.current = null;
    };
  }, [camera]);

  // Snap the camera to the pose of the active view and clear any scripted move.
  useEffect(() => {
    const cam = camera as Cam;
    viewRef.current = view;
    tl.current?.kill();
    tl.current = null;
    locked.current = false;
    focused.current = false;
    steps.current = [];
    const vp = VIEW_CAMERA[view];
    pose.current = {
      x: vp.position[0],
      y: vp.position[1],
      z: vp.position[2],
      yaw: vp.yaw,
      pitch: vp.pitch,
      fov: vp.fov,
    };
    applyPose(cam, pose.current);
    useStore.getState().setHover(null);
  }, [view, camera]);

  // Register the scripted camera controller (focus / release / lock).
  useEffect(() => {
    const cam = camera as Cam;
    const kill = () => {
      tl.current?.kill();
      tl.current = null;
    };
    const run = (list: CamStep[], duration: number | undefined, onComplete?: () => void) => {
      kill();
      const t = gsap.timeline({ onComplete });
      list.forEach((s) => {
        const p = pose.current;
        t.to(p, {
          x: s.position[0],
          y: s.position[1],
          z: s.position[2],
          yaw: s.yaw,
          pitch: s.pitch,
          fov: s.fov ?? p.fov,
          duration: s.duration ?? duration ?? 0.9,
          ease: "power2.inOut",
          onUpdate: () => applyPose(cam, pose.current),
        });
      });
      tl.current = t;
    };
    const ctl: CameraController = {
      focus(list, opts) {
        locked.current = opts?.lock ?? true;
        focused.current = true;
        steps.current = list;
        run(list, opts?.duration, opts?.onComplete);
      },
      release(opts) {
        if (!focused.current) {
          locked.current = false;
          return;
        }
        const vp = VIEW_CAMERA[viewRef.current];
        const base: CamStep = {
          position: vp.position,
          yaw: vp.yaw,
          pitch: vp.pitch,
          fov: vp.fov,
          duration: opts?.duration ?? 0.6,
        };
        const back = [...steps.current.slice(0, -1)]
          .reverse()
          .map((s) => ({ ...s, duration: 0.3 }));
        run([...back, base], undefined, () => {
          locked.current = false;
          focused.current = false;
          steps.current = [];
        });
      },
      lock(v) {
        locked.current = v;
        if (v) kill();
      },
    };
    cameraCtl.current = ctl;
    return () => {
      kill();
      if (cameraCtl.current === ctl) cameraCtl.current = null;
    };
  }, [camera]);

  // Drag / touch look-around on the canvas (ignored while locked or transitioning).
  useEffect(() => {
    const el = gl.domElement;
    let active: number | null = null;
    let lastX = 0;
    let lastY = 0;
    const apply = () => applyPose(camera as Cam, pose.current);

    const down = (e: PointerEvent) => {
      if (locked.current || useStore.getState().transitioning) return;
      tl.current?.kill();
      tl.current = null;
      active = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      useStore.getState().setHover(null);
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* synthetic events may not support capture */
      }
    };
    const move = (e: PointerEvent) => {
      if (active !== e.pointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      pose.current.yaw += dx * SENS;
      pose.current.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pose.current.pitch + dy * SENS));
      apply();
    };
    const up = (e: PointerEvent) => {
      if (active === e.pointerId) active = null;
    };

    el.style.touchAction = "none";
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [camera, gl]);

  return null;
}
