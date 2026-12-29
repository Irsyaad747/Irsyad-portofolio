import * as THREE from "three";
import { glyphPaths, parseGlyphs } from "./glyphs";

const cache = new Map<string, THREE.CanvasTexture>();

type TexOpts = { repeat?: [number, number]; wrap?: boolean };

export function tex(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  opts: TexOpts = {},
): THREE.CanvasTexture {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (opts.wrap || opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  if (opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1]);
  cache.set(key, t);
  return t;
}

/** Clone a cached texture with its own repeat setting. */
export function withRepeat(t: THREE.Texture, x: number, y: number): THREE.Texture {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(x, y);
  c.needsUpdate = true;
  return c;
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function noise(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number, n = 2500, alpha = 0.08) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const v = Math.floor(r() * 255);
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha * r()})`;
    ctx.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
  }
}

export function woodTex(seed = 1, base = "#5a3a22", dark = "#2f1d10"): THREE.CanvasTexture {
  return tex(`wood-${seed}-${base}`, 512, 512, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = dark;
      ctx.fillRect(0, y, w, 4);
      ctx.strokeStyle = `rgba(0,0,0,${0.08 + r() * 0.1})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 18; i++) {
        const yy = y + 8 + r() * 50;
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.bezierCurveTo(w * 0.3, yy + (r() - 0.5) * 10, w * 0.7, yy + (r() - 0.5) * 10, w, yy);
        ctx.stroke();
      }
      ctx.fillStyle = dark;
      ctx.fillRect(r() * w, y, 2, 64);
    }
  });
}

export function stoneTex(seed = 1, tint = "#7b7670"): THREE.CanvasTexture {
  return tex(`stone-${seed}-${tint}`, 512, 512, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const bh = h / rows;
    for (let row = 0; row < rows; row++) {
      const off = row % 2 ? 48 : 0;
      for (let x = -off; x < w; x += 96) {
        const shade = 20 - r() * 40;
        ctx.fillStyle = `rgba(${shade > 0 ? 255 : 0},${shade > 0 ? 255 : 0},${shade > 0 ? 255 : 0},${Math.abs(shade) / 255})`;
        ctx.fillRect(x + 2, row * bh + 2, 92, bh - 4);
        ctx.strokeStyle = "rgba(30,28,25,0.55)";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 1, row * bh + 1, 94, bh - 2);
      }
    }
    noise(ctx, w, h, seed + 9, 5000, 0.12);
  });
}

export function plasterTex(seed = 1): THREE.CanvasTexture {
  return tex(`plaster-${seed}`, 512, 512, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = "#6b6457";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(35,30,22,${0.08 + r() * 0.18})`;
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 10 + r() * 70, 8 + r() * 50, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    noise(ctx, w, h, seed + 3, 6000, 0.14);
  });
}

export function stripeTex(seed = 1, a = "#1c4d9c", b = "#e7ecf2"): THREE.CanvasTexture {
  return tex(`stripe-${seed}-${a}`, 512, 128, (ctx, w, h) => {
    const n = 16;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 ? b : a;
      ctx.fillRect((i * w) / n, 0, w / n + 1, h);
    }
    noise(ctx, w, h, seed + 5, 1200, 0.06);
  });
}

export function labelTex(
  text: string,
  opts: { w?: number; h?: number; bg?: string; fg?: string; seed?: number } = {},
): THREE.CanvasTexture {
  const { w = 640, h = 160, bg = "#4a3120", fg = "#d8c9a3", seed = 1 } = opts;
  return tex(`label-${text}-${bg}-${fg}`, w, h, (ctx) => {
    const r = rng(seed);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // weathered planks
    for (let y = 0; y < h; y += h / 3) {
      ctx.strokeStyle = "rgba(20,12,6,0.6)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let i = 0; i < 60; i++) {
      ctx.strokeStyle = `rgba(15,8,4,${0.1 + r() * 0.25})`;
      const y = r() * h;
      ctx.beginPath();
      ctx.moveTo(r() * w, y);
      ctx.lineTo(r() * w, y + (r() - 0.5) * 6);
      ctx.stroke();
    }
    let size = Math.floor(h * 0.52);
    ctx.font = `bold ${size}px Georgia, "Times New Roman", serif`;
    const maxW = w * 0.86;
    const measured = ctx.measureText(text).width;
    if (measured > maxW) {
      size = Math.floor((size * maxW) / measured);
      ctx.font = `bold ${size}px Georgia, "Times New Roman", serif`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fg;
    ctx.globalAlpha = 0.82;
    ctx.fillText(text, w / 2, h / 2 + 4);
    // worn scratches over letters
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = bg;
      ctx.lineWidth = 2 + r() * 4;
      const x = r() * w;
      const y = r() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 10 + r() * 30, y + (r() - 0.5) * 20);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    noise(ctx, w, h, seed + 2, 1500, 0.14);
  });
}

export function plaqueTex(seed = 1): THREE.CanvasTexture {
  const indices = parseGlyphs(
    "0 3 7 2 11 5 1 9 4 12 6 10 8 3 0 11 5 7 2 13 9 1 6 4 12 8",
  );
  return tex(`plaque-${seed}`, 1024, 320, (ctx, w, h) => {
    ctx.fillStyle = "#5f5a52";
    ctx.fillRect(0, 0, w, h);
    noise(ctx, w, h, seed + 4, 4000, 0.16);
    ctx.strokeStyle = "rgba(25,22,18,0.8)";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    const cols = 14;
    const cell = (w - 80) / cols;
    ctx.save();
    ctx.translate(40, 40);
    indices.slice(0, 26).forEach((g, i) => {
      const cx = (i % cols) * cell;
      const cy = Math.floor(i / cols) * (cell * 1.05);
      const s = (cell * 0.78) / 24;
      ctx.save();
      ctx.translate(cx + cell * 0.1, cy + cell * 0.08);
      ctx.scale(s, s);
      const p = new Path2D(glyphPaths[g]);
      ctx.fillStyle = "rgba(20,17,13,0.85)";
      ctx.fill(p);
      ctx.translate(1.2, 1.2);
      ctx.fillStyle = "rgba(160,150,130,0.35)";
      ctx.fill(p);
      ctx.restore();
    });
    ctx.restore();
  });
}

export function billboardTex(title: string, sub: string, hue: number, seed = 1): THREE.CanvasTexture {
  const key = `billboard-${title}-${hue}`;
  return tex(key, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#05070f";
    ctx.fillRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, `hsla(${hue},90%,55%,0.28)`);
    grad.addColorStop(1, `hsla(${hue + 50},90%,55%,0.12)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = `hsl(${hue},95%,65%)`;
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = `hsl(${hue},95%,72%)`;
    ctx.font = "bold 64px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const words = title.split(" ");
    words.forEach((word, i) => {
      ctx.fillText(word, w / 2, h * 0.36 + i * 72);
    });
    ctx.fillStyle = "#e8f6ff";
    ctx.font = "34px Arial, sans-serif";
    ctx.fillText(sub, w / 2, h * 0.66);
    ctx.font = "24px monospace";
    ctx.fillStyle = `hsl(${hue},80%,70%)`;
    ctx.fillText("/// DUMMY PROJECT DATA ///", w / 2, h * 0.82);
    noise(ctx, w, h, seed, 900, 0.05);
  });
}

export function windowsTex(seed = 1, hue = 200): THREE.CanvasTexture {
  return tex(`windows-${seed}-${hue}`, 256, 512, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = "#0b0e16";
    ctx.fillRect(0, 0, w, h);
    const cols = 6;
    const rows = 14;
    const cw = w / cols;
    const ch = h / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const lit = r() > 0.55;
        ctx.fillStyle = lit
          ? `hsla(${hue + r() * 60 - 30},85%,${45 + r() * 25}%,${0.55 + r() * 0.4})`
          : "rgba(15,20,30,0.9)";
        ctx.fillRect(x * cw + cw * 0.2, y * ch + ch * 0.22, cw * 0.6, ch * 0.5);
      }
    }
  });
}

export function paintingTex(seed = 1): THREE.CanvasTexture {
  return tex(`painting-${seed}`, 1024, 512, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = "#6d5335";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = `rgba(${40 + r() * 80},${30 + r() * 55},${15 + r() * 30},${0.1 + r() * 0.25})`;
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 20 + r() * 90, 10 + r() * 50, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    const paint = (color: string) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
    };
    // hand stencils
    paint("rgba(170,60,30,0.8)");
    for (let i = 0; i < 5; i++) {
      const x = 110 + i * 190;
      ctx.beginPath();
      ctx.ellipse(x, 130, 28, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let f = 0; f < 5; f++) {
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(x - 24 + f * 12, 100);
        ctx.lineTo(x - 30 + f * 15, 55);
        ctx.stroke();
      }
    }
    // running beast figure
    paint("rgba(30,18,10,0.8)");
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    const bx = 330;
    const by = 320;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.bezierCurveTo(bx + 120, by - 60, bx + 250, by + 40, bx + 360, by - 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 50, by + 70);
    ctx.moveTo(bx + 100, by + 5);
    ctx.lineTo(bx + 80, by + 85);
    ctx.moveTo(bx + 260, by + 10);
    ctx.lineTo(bx + 300, by + 80);
    ctx.moveTo(bx + 360, by - 10);
    ctx.lineTo(bx + 430, by - 70);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(bx + 445, by - 85, 34, 26, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // tally marks
    paint("rgba(220,190,130,0.75)");
    ctx.lineWidth = 8;
    for (let i = 0; i < 12; i++) {
      const x = 820 + (i % 4) * 32;
      const y = 60 + Math.floor(i / 4) * 110;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 8, y + 80);
      ctx.stroke();
    }
  });
}

export function windowViewTex(): THREE.CanvasTexture {
  return tex("window-view", 512, 512, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, "#9fc4e8");
    sky.addColorStop(1, "#d8e6f2");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#5f8f4a";
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    ctx.fillStyle = "#6ea556";
    ctx.beginPath();
    ctx.ellipse(w * 0.3, h * 0.78, 240, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    // castle wall
    ctx.fillStyle = "#8d8a84";
    ctx.fillRect(w * 0.18, h * 0.44, w * 0.64, h * 0.2);
    for (let x = w * 0.18; x < w * 0.82; x += 34) {
      ctx.fillRect(x, h * 0.41, 18, 20);
    }
    // castle keep and towers
    ctx.fillStyle = "#7c7872";
    ctx.fillRect(w * 0.34, h * 0.2, w * 0.32, h * 0.28);
    ctx.fillRect(w * 0.25, h * 0.26, w * 0.1, h * 0.22);
    ctx.fillRect(w * 0.65, h * 0.26, w * 0.1, h * 0.22);
    ctx.fillStyle = "#6b2727";
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.26);
    ctx.lineTo(w * 0.3, h * 0.18);
    ctx.lineTo(w * 0.35, h * 0.26);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.65, h * 0.26);
    ctx.lineTo(w * 0.7, h * 0.18);
    ctx.lineTo(w * 0.75, h * 0.26);
    ctx.fill();
    ctx.fillStyle = "#2a2622";
    ctx.fillRect(w * 0.47, h * 0.36, w * 0.06, h * 0.12);
  });
}
