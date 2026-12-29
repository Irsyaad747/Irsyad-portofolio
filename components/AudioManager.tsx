"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import type { ViewId } from "@/lib/views";

// Dummy procedural ambience per view (no audio files yet). Replace with real tracks later.
const AMB: Record<ViewId, { f: number; f2: number; cutoff: number; noise: number; osc: number }> = {
  exterior: { f: 55, f2: 82.5, cutoff: 320, noise: 0.5, osc: 0.22 },
  hall: { f: 49, f2: 73.4, cutoff: 240, noise: 0.4, osc: 0.22 },
  medieval: { f: 65, f2: 98, cutoff: 200, noise: 0.14, osc: 0.16 },
  cyber: { f: 110, f2: 165, cutoff: 900, noise: 0.5, osc: 0.18 },
  ruins: { f: 58, f2: 87, cutoff: 500, noise: 0.65, osc: 0.18 },
  dream: { f: 82, f2: 123, cutoff: 700, noise: 0.22, osc: 0.16 },
  prehistoric: { f: 41, f2: 61.5, cutoff: 170, noise: 0.32, osc: 0.2 },
};

type Graph = {
  ctx: AudioContext;
  master: GainNode;
  osc1: OscillatorNode;
  osc2: OscillatorNode;
  oscGain: GainNode;
  noiseGain: GainNode;
  filter: BiquadFilterNode;
};

function applyAmbience(g: Graph, immediate: boolean) {
  const { view, muted, volume } = useStore.getState();
  const a = AMB[view];
  const now = g.ctx.currentTime;
  const k = immediate ? 0 : 0.35;
  g.osc1.frequency.setTargetAtTime(a.f, now, k);
  g.osc2.frequency.setTargetAtTime(a.f2, now, k);
  g.filter.frequency.setTargetAtTime(a.cutoff, now, k);
  g.oscGain.gain.setTargetAtTime(a.osc, now, k);
  g.noiseGain.gain.setTargetAtTime(a.noise, now, k);
  g.master.gain.setTargetAtTime(muted ? 0 : volume * 0.16, now, 0.2);
  if (g.ctx.state === "suspended") g.ctx.resume().catch(() => {});
}

export function AudioManager() {
  const view = useStore((s) => s.view);
  const muted = useStore((s) => s.muted);
  const volume = useStore((s) => s.volume);
  const graph = useRef<Graph | null>(null);

  // Audio may only start after a user gesture.
  useEffect(() => {
    let disposed = false;
    const start = () => {
      if (disposed || graph.current) return;
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 240;
      filter.Q.value = 0.7;
      filter.connect(master);

      const oscGain = ctx.createGain();
      oscGain.gain.value = 0;
      oscGain.connect(filter);
      const osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.value = 55;
      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.value = 82.5;
      osc1.connect(oscGain);
      osc2.connect(oscGain);
      osc1.start();
      osc2.start();

      // brown-ish noise buffer
      const len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0;
      noise.connect(noiseGain);
      noiseGain.connect(filter);
      noise.start();

      const g: Graph = { ctx, master, osc1, osc2, oscGain, noiseGain, filter };
      graph.current = g;
      applyAmbience(g, true);
    };
    const onGesture = () => {
      start();
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
    window.addEventListener("pointerdown", onGesture);
    window.addEventListener("keydown", onGesture);
    return () => {
      disposed = true;
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      graph.current?.ctx.close().catch(() => {});
      graph.current = null;
    };
  }, []);

  useEffect(() => {
    if (graph.current) applyAmbience(graph.current, false);
  }, [view, muted, volume]);

  return null;
}
