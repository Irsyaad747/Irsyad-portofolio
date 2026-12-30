"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ViewId } from "./views";
import { cameraCtl } from "./cameraBus";

export type InteractiveItem = { id: string; label: string; run: () => void };

type Store = {
  view: ViewId;
  contentId: string | null;
  contentClose: (() => void) | null;
  hover: string | null;
  transitioning: boolean;
  muted: boolean;
  volume: number;
  hasEntered: boolean;
  visited: ViewId[];
  discovered: string[];
  interactives: Record<string, InteractiveItem>;

  setView: (view: ViewId) => void;
  openContent: (id: string, onClose?: () => void) => void;
  closeContent: () => void;
  setHover: (label: string | null) => void;
  setTransitioning: (v: boolean) => void;
  enterHall: () => void;
  setVolume: (v: number) => void;
  toggleMuted: () => void;
  register: (item: InteractiveItem) => void;
  unregister: (id: string) => void;
  resetProgress: () => void;
};

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      view: "exterior",
      contentId: null,
      contentClose: null,
      hover: null,
      transitioning: false,
      muted: false,
      volume: 0.6,
      hasEntered: false,
      visited: [],
      discovered: [],
      interactives: {},

      setView: (view) => set({ view, hover: null }),
      openContent: (contentId, onClose) =>
        set((s) => ({
          contentId,
          contentClose: onClose ?? null,
          hover: null,
          discovered: s.discovered.includes(contentId)
            ? s.discovered
            : [...s.discovered, contentId],
        })),
      closeContent: () => {
        const hook = get().contentClose;
        set({ contentId: null, contentClose: null });
        hook?.();
        cameraCtl.current?.release();
      },
      setHover: (hover) => set({ hover }),
      setTransitioning: (transitioning) => set({ transitioning }),
      enterHall: () =>
        set((s) => ({
          hasEntered: true,
          visited: s.visited.includes("hall") ? s.visited : [...s.visited, "hall"],
        })),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
      register: (item) =>
        set((s) => ({ interactives: { ...s.interactives, [item.id]: item } })),
      unregister: (id) =>
        set((s) => {
          if (!(id in s.interactives)) return s;
          const next = { ...s.interactives };
          delete next[id];
          return { interactives: next };
        }),
      resetProgress: () =>
        set({
          view: "exterior",
          contentId: null,
          contentClose: null,
          hover: null,
          hasEntered: false,
          visited: [],
          discovered: [],
        }),
    }),
    {
      name: "beyond-the-curtains-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({
        muted: s.muted,
        volume: s.volume,
        hasEntered: s.hasEntered,
        visited: s.visited,
        discovered: s.discovered,
      }),
    },
  ),
);

export function markVisited(view: ViewId) {
  const s = useStore.getState();
  if (!s.visited.includes(view)) {
    useStore.setState({ visited: [...s.visited, view] });
  }
}
