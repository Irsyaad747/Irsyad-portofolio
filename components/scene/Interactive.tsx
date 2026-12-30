"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { useStore } from "@/lib/store";
import { cameraCtl, type CamStep } from "@/lib/cameraBus";

type Props = {
  id: string;
  label: string;
  contentId?: string;
  /** Scripted camera move(s) played when activated; reversed when the dialog closes. */
  focus?: CamStep | CamStep[];
  onActivate?: () => void;
  onClose?: () => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  children: ReactNode;
};

/** Wraps 3D props so they can be clicked/tapped (or triggered from the accessible object list). */
export function Interactive({
  id,
  label,
  contentId,
  focus,
  onActivate,
  onClose,
  children,
  ...group
}: Props) {
  const register = useStore((s) => s.register);
  const unregister = useStore((s) => s.unregister);
  const setHover = useStore((s) => s.setHover);
  const down = useRef<{ x: number; y: number } | null>(null);

  const activate = () => {
    const st = useStore.getState();
    if (st.transitioning || st.contentId) return;
    if (focus) {
      cameraCtl.current?.focus(Array.isArray(focus) ? focus : [focus]);
    }
    if (contentId) st.openContent(contentId, onClose);
    else onActivate?.();
  };

  useEffect(() => {
    register({ id, label, run: activate });
    return () => unregister(id);
  });

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    down.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: ThreeEvent<PointerEvent>) => {
    const d = down.current;
    down.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (dx * dx + dy * dy > 36) return; // it was a look-around drag
    e.stopPropagation();
    activate();
  };
  const onPointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (useStore.getState().transitioning) return;
    e.stopPropagation();
    setHover(label);
  };
  const onPointerOut = () => {
    if (useStore.getState().hover === label) setHover(null);
  };

  return (
    <group
      {...group}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    >
      {children}
    </group>
  );
}
