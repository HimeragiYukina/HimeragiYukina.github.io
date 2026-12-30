import { mulberry32 } from './rng';

const TAU = Math.PI * 2;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const spread = (t: number) => 1 - (1 - clamp(t)) ** 3;
// Vary each landing, but keep the same bends throughout that strike.
function strike() {
  const rng = mulberry32(Math.floor(Math.random() * 0x100000000));
  const heading = rng() * TAU;
  const fins = [-2.88, -2.15, -1.26, -0.64, -0.16, 0.48, 1.17, 1.91, 2.74].map((angle, i) => ({
    angle: heading + angle + (rng() - 0.5) * 0.32,
    reach: 48 + rng() * 17,
    bend: (i % 2 ? -1 : 1) * (7 + rng() * 8),
    width: i % 3 === 1 ? 2.6 : 4.3 + rng() * 1.7,
    delay: rng() * 0.026,
    phase: rng() * TAU,
    ink: Array.from({ length: 4 }, () => ({
      u: 0.82 + rng() * 0.18, drift: rng() * 7, offset: (rng() - 0.5) * 7,
    })),
  }));
  const fragments = Array.from({ length: 36 }, (_, i) => ({
    angle: (i + rng()) * TAU / 36,
    reach: 22 + rng() * 44,
    lift: 5 + rng() * 22,
    lifetime: 0.19 + rng() * 0.29,
    delay: 0.02 + rng() * 0.055,
  }));
  return { fins, fragments };
}

function unfurl(ctx: CanvasRenderingContext2D, glow: CanvasRenderingContext2D,
  fin: ReturnType<typeof strike>['fins'][number], age: number) {
  const t = age - fin.delay;
  if (t <= 0) return;
  const release = clamp((t - 0.24) / 0.29);
  const fade = 1 - release * release * (3 - 2 * release);
  if (fade <= 0) return;
  const reach = spread(t / 0.155) * (0.3 + 0.7 * fade);
  const length = fin.reach * reach;
  const crest = Math.exp(-(((t - 0.074) / 0.062) ** 2));
  const angle = fin.angle + 0.13 * Math.sin(fin.phase + t * 9);
  const curve = (u: number) => fin.bend * reach * u *
    (Math.sin(u * 6.3 - t * 8.5 + fin.phase) + 0.36 * Math.sin(12 * u - t * 12));
  ctx.save();
  ctx.rotate(angle);
  ctx.globalAlpha = fade;
  // Use stepped colour bands at the world's native resolution. The lit
  // fold narrows towards the tip, exposing a darker translucent underside.
  const ribbon = (offset: number, scale: number, paint: CanvasGradient | string) => {
    ctx.fillStyle = paint;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = 1 - Math.abs(1 - i / 24);
      const w = fin.width * reach * (1 - u ** 1.45) *
        (0.86 + 0.18 * Math.sin(u * 13 + fin.phase - t * 9));
      ctx.lineTo(u * length, curve(u) + w * (offset + (i < 24 ? scale : -scale)));
    }
    ctx.fill();
  };
  ribbon(0.16, 1.14, '#131944ba');
  const pearl = ctx.createLinearGradient(0, 0, length, 0);
  pearl.addColorStop(0, '#718fc5');
  pearl.addColorStop(0.22, '#f1f6ff');
  pearl.addColorStop(0.48, '#cbdff8');
  pearl.addColorStop(0.68, '#79a7db');
  pearl.addColorStop(0.82, '#162139');
  pearl.addColorStop(0.91, '#070817');
  pearl.addColorStop(1, '#030615');
  ribbon(-0.04, 0.94, pearl);
  ctx.fillStyle = '#070b1e';
  for (const u of [0.42, 0.61, 0.78]) {
    ctx.fillRect(Math.round(length * u), Math.round(curve(u)), 1, 1);
  }
  const drift = clamp((t - 0.08) / 0.32);
  for (const dot of fin.ink) {
    const x = length * dot.u + dot.drift * drift;
    const y = curve(dot.u) + dot.offset * (0.35 + drift);
    ctx.fillRect(Math.round(x), Math.round(y), dot.u > 0.94 ? 2 : 1, 1);
  }
  ctx.restore();

  // Keep bloom on the moving crest, not on the entire silhouette.
  if (crest < 0.015) return;
  glow.save();
  glow.rotate(angle);
  for (let i = 0; i < 8; i++) {
    const u = 0.32 + i * 0.067;
    const edge = curve(u) + fin.width * Math.sin(i * 2 + fin.phase);
    glow.globalAlpha = crest * (0.24 + 0.24 * Math.sin(Math.PI * i / 8));
    glow.fillStyle = i === 4 ? '#72eaff' : '#226dff';
    glow.fillRect(length * u - 3, edge - 2, 7, 5);
  }
  glow.restore();
}

/** Compressed moonlight gathers on the landing tile, then releases at impact. */
export function plungeLight(ctx: CanvasRenderingContext2D, x: number, y: number, height: number) {
  const k = clamp(height / 19);
  ctx.save();
  ctx.translate(x, y);
  const trail = ctx.createLinearGradient(0, -height - 30, 0, 0);
  trail.addColorStop(0, '#92ccff00');
  trail.addColorStop(0.68, '#8bceee65');
  trail.addColorStop(1, '#e3ffffd9');
  ctx.fillStyle = trail;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 6, 0);
    ctx.quadraticCurveTo(side * 12, -height - 8, side * 7, -height - 30);
    ctx.quadraticCurveTo(side * 8, -height - 8, 0, 0);
    ctx.fill();
  }
  ctx.scale(1, 0.46);
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 10 + k * 8);
  light.addColorStop(0, '#87ecff');
  light.addColorStop(0.6, '#265bc7a0');
  light.addColorStop(1, '#121c5e00');
  ctx.globalAlpha = 0.86 - k * 0.45;
  ctx.fillStyle = light;
  ctx.fillRect(-18, -18, 36, 36);
  ctx.restore();
}

// Rasterize the gradient paths on a small software-backed surface. This
// avoids a cold GPU path on impact while keeping the world GPU accelerated.
// The longest reach plus ink drift fits within 80 world pixels of the foot.
const extent = 80;
let scratch: CanvasRenderingContext2D | undefined;
function impactLayer() {
  if (!scratch) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = extent * 2;
    scratch = canvas.getContext('2d', { willReadFrequently: true })!;
  }
  scratch.clearRect(0, 0, extent * 2, extent * 2);
  return scratch;
}

/** 镜花水月 — a single strike anchored to the landing tile. */
export class MoonBloom {
  age = 0;
  private readonly pattern = strike();
  constructor(readonly x: number, readonly y: number) {}
  get finished() { return this.age >= 0.56; }

  draw(scene: CanvasRenderingContext2D, glow: CanvasRenderingContext2D, cx: number, cy: number) {
    const ctx = impactLayer();
    const t = this.age;
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    const flash = (1 - clamp(t / 0.09)) ** 2;
    const mist = (1 - clamp(t / 0.54)) ** 1.6;
    ctx.save();
    glow.save();
    ctx.translate(extent, extent);
    glow.translate(x, y);
    ctx.save();
    ctx.scale(1, 0.64);
    glow.scale(1, 0.64);

    // A low ink shadow keeps the luminous folds legible on warm stone.
    const radius = 12 + 57 * spread(t / 0.15);
    const pool = ctx.createRadialGradient(0, 0, 1, 0, 0, radius);
    pool.addColorStop(0, '#306dc8');
    pool.addColorStop(0.55, '#152562cd');
    pool.addColorStop(1, '#10183c00');
    ctx.globalAlpha = Math.min(1, mist * 1.4);
    ctx.fillStyle = pool;
    ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    ctx.globalAlpha = 1;
    for (const fin of this.pattern.fins) unfurl(ctx, glow, fin, t);
    ctx.restore();

    // Short ink chips and occasional glints follow ballistic paths.
    for (const [i, d] of this.pattern.fragments.entries()) {
      const u = (t - d.delay) / d.lifetime;
      if (u <= 0 || u >= 1) continue;
      const r = d.reach * (1 - (1 - u) ** 3);
      const px = Math.round(Math.cos(d.angle) * r);
      const py = Math.round(Math.sin(d.angle) * r * 0.64 - d.lift * 4 * u * (1 - u));
      ctx.globalAlpha = clamp((1 - u) * 2.4);
      ctx.fillStyle = i % 4 ? '#131937' : '#85eaff';
      ctx.fillRect(px, py, 1 + Number(u < 0.4), 1);
      if (u < 0.22) ctx.fillRect(px - Math.sign(px), py + 1, 1, 2);
    }
    ctx.restore();
    scene.drawImage(ctx.canvas, x - extent, y - extent);
    glow.globalAlpha = flash * 0.82 + 0.14 * mist;
    glow.fillStyle = '#63dfff';
    glow.beginPath();
    glow.ellipse(0, 0, 16, 10, 0, 0, TAU);
    glow.fill();
    glow.globalAlpha = flash;
    glow.fillStyle = '#e4ffff';
    glow.fillRect(-19, -2, 38, 4);
    glow.restore();
  }
}
