"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { isWorld, WORLD_INFO } from "@/lib/views";

const VIEW_TITLE: Record<string, string> = {
  exterior: "Di Luar Sirkus",
  hall: "Grand Hall",
};

export function Hud({ onReplayOpening }: { onReplayOpening: () => void }) {
  const view = useStore((s) => s.view);
  const hover = useStore((s) => s.hover);
  const muted = useStore((s) => s.muted);
  const volume = useStore((s) => s.volume);
  const transitioning = useStore((s) => s.transitioning);
  const contentId = useStore((s) => s.contentId);
  const interactives = useStore((s) => s.interactives);
  const toggleMuted = useStore((s) => s.toggleMuted);
  const setVolume = useStore((s) => s.setVolume);
  const [listOpen, setListOpen] = useState(false);

  const title = isWorld(view) ? WORLD_INFO[view].name : VIEW_TITLE[view];
  const items = Object.values(interactives);
  const swapItems = Object.values(interactives).filter((i) => i.id.startsWith("exit-"));

  if (contentId) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 select-none">
      {/* top bar */}
      <div className="flex items-start justify-between p-3 sm:p-5">
        <div className="rounded-lg bg-black/35 px-3 py-2 backdrop-blur-sm">
          <p className="text-[10px] uppercase tracking-[0.25em] text-amber-200/60">
            Beyond the Curtains
          </p>
          <h1 className="font-serif text-lg leading-tight text-amber-50 sm:text-xl">{title}</h1>
        </div>
        <div className="pointer-events-auto flex items-center gap-2 rounded-lg bg-black/35 p-2 backdrop-blur-sm">
          <button
            type="button"
            onClick={toggleMuted}
            aria-label={muted ? "Nyalakan suara" : "Bisukan suara"}
            className="rounded-md border border-white/15 px-2.5 py-1 text-sm text-white/85 hover:bg-white/10"
          >
            {muted ? "🔇" : "🔊"}
          </button>
          <input
            type="range"
            aria-label="Volume"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-16 accent-amber-300 sm:w-24"
          />
          <button
            type="button"
            onClick={() => setListOpen((v) => !v)}
            aria-expanded={listOpen}
            className="rounded-md border border-white/15 px-2.5 py-1 text-xs text-white/85 hover:bg-white/10"
          >
            Objek ({items.length})
          </button>
        </div>
      </div>

      {listOpen && (
        <div className="pointer-events-auto absolute right-3 top-20 z-40 w-64 max-w-[80vw] rounded-lg border border-white/15 bg-[#12100d]/95 p-2 text-sm shadow-xl sm:right-5">
          <p className="px-2 py-1 text-[11px] uppercase tracking-widest text-white/45">
            Objek interaktif
          </p>
          {items.length === 0 ? (
            <p className="px-2 py-1 text-white/60">Tidak ada objek interaktif di sini.</p>
          ) : (
            <ul className="max-h-64 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      item.run();
                      setListOpen(false);
                    }}
                    className="w-full rounded-md px-2 py-1.5 text-left text-white/85 hover:bg-white/10"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* reticle */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div
          className={`rounded-full border transition-all ${
            hover
              ? "h-5 w-5 border-amber-200/90 bg-amber-200/10"
              : "h-1.5 w-1.5 border-white/45 bg-white/30"
          }`}
        />
      </div>

      {/* prompt */}
      {!transitioning && (
        <div className="absolute bottom-5 left-1/2 w-full max-w-md -translate-x-1/2 px-4 text-center sm:bottom-7">
          {hover ? (
            <p className="inline-block rounded-full border border-amber-200/30 bg-black/65 px-4 py-1.5 text-sm text-amber-50 shadow-lg">
              Klik / ketuk: <span className="font-medium text-amber-200">{hover}</span>
            </p>
          ) : (
            <p className="inline-block rounded-full bg-black/45 px-3 py-1 text-xs text-white/70 backdrop-blur-sm">
              Seret atau geser layar untuk melihat sekeliling 360°
            </p>
          )}
        </div>
      )}

      {(view === "hall" || isWorld(view)) && !transitioning && swapItems.length > 0 && (
        <p className="absolute bottom-16 left-1/2 -translate-x-1/2 text-[11px] text-white/40">
          Objek bercahaya / pintu = jalan pulang
        </p>
      )}

      {view === "hall" && !transitioning && (
        <button
          type="button"
          onClick={onReplayOpening}
          className="pointer-events-auto absolute bottom-4 left-4 rounded-md border border-white/15 bg-black/35 px-2.5 py-1 text-[11px] text-white/55 backdrop-blur-sm hover:bg-white/10 sm:bottom-5 sm:left-5"
        >
          Putar ulang pembukaan
        </button>
      )}
    </div>
  );
}
