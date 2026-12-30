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
  opts: { w?: number; h?: number; bg?: string; fg?: string; seed?: number; clean?: boolean } = {},
): THREE.CanvasTexture {
  const { w = 640, h = 160, bg = "#4a3120", fg = "#d8c9a3", seed = 1, clean = false } = opts;
  return tex(`label-${text}-${bg}-${fg}-${clean ? "c" : "d"}`, w, h, (ctx) => {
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
    // worn scratches over the board (skipped when the name must stay readable)
    if (!clean) {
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
    }
    noise(ctx, w, h, seed + 2, 1500, 0.14);
  });
}

export function plaqueTex(
  seed = 1,
  glyphStr = "0 3 7 2 11 5 1 9 4 12 6 10 8 3 0 11 5 7 2 13 9 1 6 4 12 8",
): THREE.CanvasTexture {
  const indices = parseGlyphs(glyphStr);
  return tex(`plaque-${seed}-${glyphStr}`, 1024, 320, (ctx, w, h) => {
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
    // distant high vantage: low horizon, small fully-visible castle in the right pane
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
    sky.addColorStop(0, "#8fb8de");
    sky.addColorStop(1, "#d5e4f1");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    // distant meadow / hill
    ctx.fillStyle = "#5e8c4a";
    ctx.fillRect(0, h * 0.56, w, h * 0.44);
    ctx.fillStyle = "#6fa257";
    ctx.beginPath();
    ctx.ellipse(w * 0.62, h * 0.72, 260, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    // castle wall across the right side
    ctx.fillStyle = "#8d8a84";
    ctx.fillRect(w * 0.4, h * 0.47, w * 0.52, h * 0.09);
    for (let x = w * 0.4; x < w * 0.92; x += 22) {
      ctx.fillRect(x, h * 0.45, 12, 14);
    }
    // castle keep and towers, fully inside the texture (distant and high)
    const cx = w * 0.64;
    ctx.fillStyle = "#7c7872";
    ctx.fillRect(cx - 55, h * 0.29, 110, h * 0.18);
    ctx.fillRect(cx - 74, h * 0.33, 26, h * 0.14);
    ctx.fillRect(cx + 48, h * 0.33, 26, h * 0.14);
    ctx.fillStyle = "#6b2727";
    for (const tx of [cx - 61, cx + 61]) {
      ctx.beginPath();
      ctx.moveTo(tx - 20, h * 0.33);
      ctx.lineTo(tx, h * 0.27);
      ctx.lineTo(tx + 20, h * 0.33);
      ctx.fill();
    }
    ctx.fillStyle = "#7c7872";
    ctx.fillRect(cx - 10, h * 0.24, 20, h * 0.06);
    ctx.beginPath();
    ctx.moveTo(cx - 16, h * 0.24);
    ctx.lineTo(cx, h * 0.19);
    ctx.lineTo(cx + 16, h * 0.24);
    ctx.fillStyle = "#6b2727";
    ctx.fill();
    ctx.fillStyle = "#2a2622";
    ctx.fillRect(cx - 8, h * 0.39, 16, h * 0.08);
    ctx.fillRect(cx - 36, h * 0.35, 7, 12);
    ctx.fillRect(cx + 29, h * 0.35, 7, 12);
  });
}

/** Blue / cream / gold patterned wall for the Grand Hall (weathered). */
export function hallWallTex(seed = 1): THREE.CanvasTexture {
  return tex(`hallwall-${seed}`, 512, 512, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = "#17336b";
    ctx.fillRect(0, 0, w, h);
    // vertical damask diamonds in cream
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const cx = x * 128 + (y % 2 ? 64 : 0) + 64;
        const cy = y * 128 + 64;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = "rgba(238,230,210,0.55)";
        ctx.lineWidth = 7;
        ctx.strokeRect(-30, -30, 60, 60);
        ctx.fillStyle = "rgba(212,176,106,0.75)";
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    // gold horizontal bands
    for (const y of [0, 128, 256, 384]) {
      ctx.fillStyle = "rgba(212,176,106,0.85)";
      ctx.fillRect(0, y - 4, w, 8);
      ctx.fillStyle = "rgba(238,230,210,0.5)";
      ctx.fillRect(0, y + 5, w, 3);
    }
    // ageing stains
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = `rgba(18,14,10,${0.06 + r() * 0.16})`;
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 12 + r() * 60, 8 + r() * 40, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    noise(ctx, w, h, seed + 7, 4500, 0.14);
  });
}

/** Deep blue ceiling with gold star motifs. */
export function ceilingTex(): THREE.CanvasTexture {
  return tex("hall-ceiling", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#0f2147";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const cx = x * 64 + (y % 2 ? 32 : 0) + 32;
        const cy = y * 64 + 32;
        ctx.fillStyle = "rgba(212,176,106,0.75)";
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const rad = i % 2 ? 5 : 13;
          ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(238,230,210,0.25)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x * 64 + 7, y * 64 + 7, 50, 50);
      }
    }
    noise(ctx, w, h, 12, 2500, 0.1);
  });
}

/** Plain weathered blue lower wall for the Grand Hall (no pattern), with gold trim bands. */
export function hallPlainWallTex(seed = 2): THREE.CanvasTexture {
  return tex(`hallplain-${seed}`, 512, 512, (ctx, w, h) => {
    const r = rng(seed);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#24437c");
    g.addColorStop(0.55, "#1b3668");
    g.addColorStop(1, "#142a52");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) {
      ctx.fillStyle = `rgba(${r() > 0.5 ? "10,18,34" : "120,150,200"},${0.04 + r() * 0.1})`;
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 14 + r() * 70, 10 + r() * 46, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = `rgba(8,14,28,${0.08 + r() * 0.12})`;
      ctx.fillRect(r() * w, 22, 2 + r() * 5, 20 + r() * 90);
    }
    // gold cornice at the top + skirting at the bottom (canvas top = wall top)
    for (const [y, hh] of [[0, 22], [h - 34, 34]] as const) {
      ctx.fillStyle = "#b2904a";
      ctx.fillRect(0, y, w, hh);
      ctx.fillStyle = "rgba(40,28,10,0.45)";
      ctx.fillRect(0, y + hh - 5, w, 5);
      ctx.fillStyle = "rgba(255,235,180,0.35)";
      ctx.fillRect(0, y + 3, w, 3);
    }
    noise(ctx, w, h, seed + 13, 6000, 0.16);
  });
}

/** Circus-tent conical roof: alternating blue / ivory wedges with gold seams and stars. */
export function tentRoofTex(): THREE.CanvasTexture {
  return tex("hall-tent-roof", 1024, 512, (ctx, w, h) => {
    const r = rng(77);
    const wedges = 16;
    const sw = w / wedges;
    for (let i = 0; i < wedges; i++) {
      const x0 = i * sw;
      ctx.fillStyle = i % 2 ? "#e4dcc6" : "#1a3874";
      ctx.fillRect(x0, 0, sw + 1, h);
      const gr = ctx.createLinearGradient(x0, 0, x0 + sw, 0);
      gr.addColorStop(0, "rgba(0,0,0,0.2)");
      gr.addColorStop(0.5, "rgba(255,255,255,0.07)");
      gr.addColorStop(1, "rgba(0,0,0,0.22)");
      ctx.fillStyle = gr;
      ctx.fillRect(x0, 0, sw, h);
      ctx.fillStyle = "#c9a55a";
      ctx.fillRect(x0 - 3, 0, 6, h);
    }
    for (const y of [h * 0.14, h * 0.86]) {
      ctx.fillStyle = "rgba(201,165,90,0.9)";
      ctx.fillRect(0, y, w, 8);
    }
    for (let i = 0; i < 64; i++) {
      const x = r() * w;
      const y = h * 0.2 + r() * h * 0.62;
      const rad = 5 + r() * 8;
      ctx.fillStyle = `rgba(233,196,110,${0.55 + r() * 0.35})`;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const rr = k % 2 ? rad * 0.4 : rad;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = `rgba(14,10,6,${0.05 + r() * 0.12})`;
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 16 + r() * 60, 10 + r() * 34, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    noise(ctx, w, h, 5, 4000, 0.1);
  });
}

/** Transparent branching crack decal (floor / ceiling / portal / walls of the ruins). */
export function crackTex(seed = 1): THREE.CanvasTexture {
  return tex(`crack-${seed}`, 512, 512, (ctx, w, h) => {
    const r = rng(seed * 17 + 3);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    const drawBranch = (x: number, y: number, ang: number, len: number, width: number, depth: number) => {
      const pts: [number, number][] = [[x, y]];
      const forks: [number, number, number, number][] = [];
      let cx = x;
      let cy = y;
      let a = ang;
      const steps = 5 + Math.floor(r() * 4);
      for (let i = 0; i < steps; i++) {
        a += (r() - 0.5) * 0.9;
        const sl = len / steps;
        cx += Math.cos(a) * sl;
        cy += Math.sin(a) * sl;
        pts.push([cx, cy]);
        if (depth > 0 && r() > 0.45) {
          forks.push([cx, cy, a + (r() > 0.5 ? 1 : -1) * (0.5 + r() * 0.8), len * 0.45]);
        }
      }
      const stroke = (style: string, lw: number) => {
        ctx.strokeStyle = style;
        ctx.lineWidth = lw;
        ctx.beginPath();
        pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.stroke();
      };
      if (depth > 1) stroke("rgba(225,215,195,0.16)", width + 2);
      stroke(`rgba(12,10,8,${0.78 + r() * 0.18})`, width);
      forks.forEach(([fx, fy, fa, fl]) =>
        drawBranch(fx, fy, fa, fl, Math.max(1.2, width * 0.62), depth - 1),
      );
    };
    drawBranch(w * 0.5, h * 0.02, Math.PI / 2 + (r() - 0.5) * 0.4, h * 0.5, 6, 2);
    drawBranch(w * 0.08, h * 0.45, 0.2 + (r() - 0.5) * 0.5, w * 0.42, 5, 2);
    drawBranch(w * 0.92, h * 0.72, Math.PI - 0.2, w * 0.38, 4, 1);
  });
}

/** Soft vertical sky gradient for the Dream world. */
export function dreamSkyTex(): THREE.CanvasTexture {
  return tex("dream-sky", 16, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#6ea6d6");
    g.addColorStop(0.55, "#a9cbe6");
    g.addColorStop(1, "#dcebf4");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Transparent compass-star overlay for the wooden hall floor (pattern only, no recolor). */
export function floorPatternTex(): THREE.CanvasTexture {
  return tex("hall-floor-pattern", 1024, 1024, (ctx, w, h) => {
    const c = w / 2;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(218,184,116,0.85)";
    ctx.fillStyle = "rgba(218,184,116,0.8)";
    for (const [r, lw] of [[470, 10], [430, 4], [285, 8], [250, 3], [70, 5]] as const) {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // 8-point compass star
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const len = i % 2 ? 250 : 420;
      const wid = i % 2 ? 26 : 44;
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -len);
      ctx.lineTo(wid, -68);
      ctx.lineTo(0, -40);
      ctx.lineTo(-wid, -68);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // radial diamonds between rings
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.PI / 16;
      const x = c + Math.cos(a) * 357;
      const y = c + Math.sin(a) * 357;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a + Math.PI / 4);
      ctx.fillRect(-14, -14, 28, 28);
      ctx.restore();
    }
    ctx.strokeStyle = "rgba(238,230,210,0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c, c, 180, 0, Math.PI * 2);
    ctx.stroke();
  });
}

/** Slightly crumpled red fabric for hall seats. */
export function crumpleTex(seed = 1, base = "#9c2226", dark = "#5e1216"): THREE.CanvasTexture {
  return tex(`crumple-${seed}-${base}`, 256, 256, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = r() * w;
      const y = r() * h;
      ctx.strokeStyle = `rgba(${r() > 0.5 ? "255,170,160" : "30,4,6"},${0.1 + r() * 0.28})`;
      ctx.lineWidth = 1 + r() * 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 90);
      ctx.stroke();
    }
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = `rgba(20,5,6,${0.1 + r() * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 8 + r() * 34, 5 + r() * 20, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = dark;
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 9; i++) ctx.fillRect(r() * w, r() * h, 30 + r() * 60, 2 + r() * 3);
    ctx.globalAlpha = 1;
    noise(ctx, w, h, seed + 3, 1400, 0.14);
  });
}

/** Random, uneven cave rock — no brick rows. */
export function rockTex(seed = 1, tint = "#7a6753"): THREE.CanvasTexture {
  return tex(`rock-${seed}-${tint}`, 512, 512, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = r() * w;
      const y = r() * h;
      const rad = 10 + r() * 58;
      const shade = r() > 0.5 ? "255,235,210" : "20,14,10";
      ctx.fillStyle = `rgba(${shade},${0.04 + r() * 0.14})`;
      ctx.beginPath();
      const sides = 5 + Math.floor(r() * 4);
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * Math.PI * 2 + r() * 0.5;
        const rr = rad * (0.55 + r() * 0.55);
        const px = x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
    // cracks
    for (let i = 0; i < 26; i++) {
      let x = r() * w;
      let y = r() * h;
      ctx.strokeStyle = `rgba(15,10,7,${0.25 + r() * 0.35})`;
      ctx.lineWidth = 1 + r() * 2.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += (r() - 0.5) * 90;
        y += (r() - 0.5) * 90;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    noise(ctx, w, h, seed + 11, 6000, 0.16);
  });
}

/** Transparent cave painting (pigment only, applied straight onto the rock wall). */
export function cavePaintingTex(seed = 1): THREE.CanvasTexture {
  return tex(`cavepainting-${seed}`, 1024, 512, (ctx, w, h) => {
    const r = rng(seed);
    ctx.clearRect(0, 0, w, h);
    // hand stencils
    ctx.fillStyle = "rgba(168,62,32,0.88)";
    ctx.strokeStyle = "rgba(168,62,32,0.88)";
    for (let i = 0; i < 5; i++) {
      const x = 100 + i * 195 + (r() - 0.5) * 22;
      const y = 120 + (r() - 0.5) * 20;
      ctx.beginPath();
      ctx.ellipse(x, y, 26, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let f = 0; f < 5; f++) {
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(x - 22 + f * 11, y - 24);
        ctx.lineTo(x - 28 + f * 14, y - 62);
        ctx.stroke();
      }
    }
    // running beast
    ctx.strokeStyle = "rgba(34,20,10,0.9)";
    ctx.fillStyle = "rgba(34,20,10,0.9)";
    ctx.lineWidth = 15;
    ctx.lineCap = "round";
    const bx = 300 + (r() - 0.5) * 40;
    const by = 330;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.bezierCurveTo(bx + 120, by - 60, bx + 250, by + 40, bx + 360, by - 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 54, by + 72);
    ctx.moveTo(bx + 100, by + 5);
    ctx.lineTo(bx + 78, by + 86);
    ctx.moveTo(bx + 260, by + 10);
    ctx.lineTo(bx + 302, by + 82);
    ctx.moveTo(bx + 360, by - 10);
    ctx.lineTo(bx + 432, by - 72);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(bx + 448, by - 86, 34, 26, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // tally marks
    ctx.strokeStyle = "rgba(222,190,128,0.85)";
    ctx.lineWidth = 8;
    for (let i = 0; i < 12; i++) {
      const x = 820 + (i % 4) * 32;
      const y = 62 + Math.floor(i / 4) * 110;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 8, y + 78);
      ctx.stroke();
    }
  });
}

/** Swirling vortex used when the Greek portal is powered. */
export function portalSwirlTex(): THREE.CanvasTexture {
  return tex("portal-swirl", 512, 512, (ctx, w, h) => {
    const c = w / 2;
    const g = ctx.createRadialGradient(c, c, 8, c, c, c);
    g.addColorStop(0, "#f4fbff");
    g.addColorStop(0.28, "#66d7ff");
    g.addColorStop(0.62, "#3c56b8");
    g.addColorStop(1, "#0b1030");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      ctx.strokeStyle = i % 2 ? "rgba(255,240,200,0.85)" : "rgba(160,235,255,0.8)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (let t = 0; t <= 1; t += 0.04) {
        const r = 20 + t * 230;
        const ang = a + t * 3.4;
        const x = c + Math.cos(ang) * r;
        const y = c + Math.sin(ang) * r;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });
}

/** Glowing night view of the abandoned fairground seen through the hall's exit gate. */
export function exitSignTex(): THREE.CanvasTexture {
  return tex("exit-fairground", 256, 384, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#0a1222");
    sky.addColorStop(0.55, "#3a5a86");
    sky.addColorStop(1, "#d9b77c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    // distant ferris wheel silhouette
    ctx.strokeStyle = "rgba(10,14,24,0.8)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(w * 0.3, h * 0.42, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.3 - 26, h * 0.74);
    ctx.lineTo(w * 0.3, h * 0.42);
    ctx.lineTo(w * 0.3 + 26, h * 0.74);
    ctx.stroke();
    // tent silhouette
    ctx.fillStyle = "rgba(12,16,26,0.85)";
    ctx.beginPath();
    ctx.moveTo(w * 0.55, h * 0.72);
    ctx.lineTo(w * 0.74, h * 0.48);
    ctx.lineTo(w * 0.93, h * 0.72);
    ctx.fill();
    ctx.fillRect(w * 0.58, h * 0.72, w * 0.32, h * 0.12);
    // warm ground glow
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.86, 6, w * 0.5, h * 0.86, w * 0.7);
    glow.addColorStop(0, "rgba(255,220,160,0.65)");
    glow.addColorStop(1, "rgba(255,220,160,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, h * 0.6, w, h * 0.4);
  });
}
