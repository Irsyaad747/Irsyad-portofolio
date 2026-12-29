"use client";
/* eslint-disable react-hooks/immutability */
// Imperative camera control (Three.js objects are mutated directly outside React state).

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useStore } from "@/lib/store";
import { VIEW_CAMERA } from "@/lib/views";
import { cameraRef } from "@/lib/cameraRef";

const SENS = 0.0042;
const MAX_PITCH = 1.25;

/** Stationary first-person camera: drag mouse / touch to look around 360°. */
export function CameraRig() {
  const { camera, gl } = useThree();
  const view = useStore((s) => s.view);
  const look = useRef({ yaw: 0, pitch: 0 });

  useEffect(() => {
    const cam = camera as import("three").PerspectiveCamera;
    cameraRef.current = cam;
    cam.rotation.order = "YXZ";
    return () => {
      if (cameraRef.current === cam) cameraRef.current = null;
    };
  }, [camera]);

  // Snap the camera to the pose of the active view.
  useEffect(() => {
    const cam = camera as import("three").PerspectiveCamera;
    const pose = VIEW_CAMERA[view];
    gsap.killTweensOf(cam.position);
    cam.position.set(...pose.position);
    cam.fov = pose.fov;
    cam.updateProjectionMatrix();
    look.current.yaw = pose.yaw;
    look.current.pitch = pose.pitch;
    cam.rotation.order = "YXZ";
    cam.rotation.set(pose.pitch, pose.yaw, 0);
    useStore.getState().setHover(null);
  }, [view, camera]);

  // Drag / touch look-around on the canvas.
  useEffect(() => {
    const el = gl.domElement;
    let active: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const apply = () => {
      const cam = camera as import("three").PerspectiveCamera;
      cam.rotation.order = "YXZ";
      cam.rotation.set(look.current.pitch, look.current.yaw, 0);
    };

    const down = (e: PointerEvent) => {
      if (useStore.getState().transitioning) return;
      const cam = cameraRef.current;
      if (cam) gsap.killTweensOf(cam.position);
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
      look.current.yaw += dx * SENS;
      look.current.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, look.current.pitch + dy * SENS));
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
