"use client";

import { useEffect, useState } from "react";
import { portfolioById, type PortfolioEntry } from "@/data/portfolio";
import { glyphPaths, parseGlyphs } from "@/lib/glyphs";
import { useStore } from "@/lib/store";

function GlyphRow({ glyphs }: { glyphs: number[] }) {
  return (
    <div className="flex flex-wrap gap-2" aria-hidden>
      {glyphs.map((g, i) => (
        <svg key={i} viewBox="0 0 24 24" className="h-7 w-7 text-amber-200/90">
          <path d={glyphPaths[g]} fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}

function PanelContent({ entry, onClose }: { entry: PortfolioEntry; onClose: () => void }) {
  const [decoding, setDecoding] = useState(false);
  const [translated, setTranslated] = useState(false);

  useEffect(() => {
    if (!decoding) return;
    const t = setTimeout(() => {
      setDecoding(false);
      setTranslated(true);
    }, 1100);
    return () => clearTimeout(t);
  }, [decoding]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Backspace") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const glyphs = entry.inscription ? parseGlyphs(entry.inscription.glyphs) : [];

  return (
    <aside className="pointer-events-none fixed inset-0 z-40">
      <section
        role="dialog"
        aria-label={entry.title}
        className="pointer-events-auto absolute bottom-0 right-0 flex max-h-[58vh] w-full flex-col overflow-y-auto rounded-t-2xl border-t border-amber-200/25 bg-[#14110e]/92 p-5 text-amber-50 shadow-2xl backdrop-blur-md sm:bottom-auto sm:top-0 sm:h-full sm:max-h-none sm:w-[380px] sm:max-w-[42vw] sm:rounded-none sm:border-l sm:border-t-0 sm:p-6"
      >
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-0.5 text-[11px] uppercase tracking-widest text-amber-200/80">
            {entry.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md border border-white/15 px-3 py-1 text-sm text-white/80 hover:bg-white/10"
          >
            Tutup ✕
          </button>
        </div>
        <h2 className="font-serif text-2xl text-amber-100">{entry.title}</h2>
        <p className="mt-1 text-sm text-white/60">{entry.summary}</p>

        {entry.inscription ? (
          <div className="mt-4">
            <div className="rounded-lg border border-amber-200/15 bg-black/40 p-4">
              <GlyphRow glyphs={glyphs} />
            </div>
            {!translated && !decoding && (
              <button
                type="button"
                onClick={() => setDecoding(true)}
                className="mt-4 rounded-md border border-amber-300/40 bg-amber-300/15 px-4 py-2 text-sm font-medium text-amber-100 hover:bg-amber-300/25"
              >
                Terjemahkan prasasti
              </button>
            )}
            {decoding && (
              <p className="mt-4 animate-pulse font-mono text-sm text-amber-200/80">
                Menerjemahkan glyph…
              </p>
            )}
            {translated && (
              <div className="mt-4 rounded-lg border border-amber-300/25 bg-amber-100/5 p-4">
                <p className="mb-1 text-xs uppercase tracking-widest text-amber-200/70">
                  Terjemahan
                </p>
                <p className="leading-relaxed text-amber-50/90">{entry.inscription.translation}</p>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-4 leading-relaxed text-amber-50/85">{entry.body}</p>
        )}

        {entry.dummy && (
          <p className="mt-5 border-t border-white/10 pt-3 text-xs text-white/40">
            Konten placeholder (dummy) — akan diganti dengan isi asli.
          </p>
        )}
        <p className="mt-2 text-[11px] text-white/35">Tekan Esc / Tutup untuk kembali.</p>
      </section>
    </aside>
  );
}

export function InfoPanel() {
  const contentId = useStore((s) => s.contentId);
  const close = useStore((s) => s.closeContent);
  const entry = contentId ? portfolioById[contentId] : undefined;
  if (!entry) return null;
  return <PanelContent key={entry.id} entry={entry} onClose={close} />;
}
