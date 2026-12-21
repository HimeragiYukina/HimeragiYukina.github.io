import { mulberry32 } from './rng';

const TAU = Math.PI * 2;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const open = (t: number) => 1 - (1 - clamp(t)) ** 3;
const random = mulberry32(2026);
const arms = Array.from({ length: 10 }, (_, i) => ({
  angle: (i + 0.35 + random() * 0.38) * TAU / 10,
  length: 48 + random() * 21,
  phase: random() * TAU,
  width: 3 + random() * 2,
  delay: random() * 0.07,
}));
const flecks = Array.from({ length: 48 }, (_, i) => ({
  angle: i * TAU / 48,
  speed: 52 + random() * 82,
  lift: 42 + random() * 92,
  delay: random() * 0.13,
  ink: i % 3 !== 0,
}));

// The bend travels towards the tip while the base stays on the ground.
function tendril(ctx: CanvasRenderingContext2D, arm: typeof arms[number], age: number) {
  const t = age - arm.delay;
  if (t <= 0 || t >= 0.85) return;
  const reach = open(t / 0.24) * (1 - open((t - 0.44) / 0.64));
  const length = arm.length * reach;
  ctx.save();
  ctx.rotate(arm.angle);
  ctx.globalAlpha = clamp((0.85 - t) / 0.32);
  const silk = ctx.createLinearGradient(0, 0, length, 0);
  silk.addColorStop(0, '#89d7ff');
  silk.addColorStop(0.38, '#f4faff');
  silk.addColorStop(0.77, '#a9c4ff');
  silk.addColorStop(1, '#394eac');
  ctx.fillStyle = silk;
  ctx.strokeStyle = '#0a133c';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const u = 1 - Math.abs(1 - i / 24);
    const wave = Math.sin(arm.phase + u * 9 - t * 11);
    const width = arm.width * (1 - u ** 2) * (1 + 0.18 * wave);
    ctx.lineTo(u * length, reach * (wave * u * 8 + (i < 24 ? width : -width)));
  }
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

/** 镜花水月 — a single strike anchored to the landing tile. */
export class MoonBloom {
  age = 0;
  readonly x: number;
  readonly y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  get finished() { return this.age >= 0.94; }

  draw(ctx: CanvasRenderingContext2D, glow: CanvasRenderingContext2D, cx: number, cy: number) {
    const t = this.age;
    const flash = clamp(1 - t / 0.25);
    const r = 9 + 56 * open(t / 0.32);
    const x = Math.round(this.x - cx);
    const y = Math.round(this.y - cy);
    ctx.save();
    ctx.translate(x, y);
    ctx.save();
    ctx.scale(1, 0.59);
    ctx.globalAlpha = clamp((0.8 - t) / 0.55);
    const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    pool.addColorStop(0, '#aaffff');
    pool.addColorStop(0.35, '#359ada');
    pool.addColorStop(0.72, '#1645abc0');
    pool.addColorStop(1, '#226eff00');
    ctx.fillStyle = pool;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.globalAlpha = 1;
    for (const arm of arms) tendril(ctx, arm, t);
    ctx.restore();

    for (const d of flecks) {
      const u = t - d.delay;
      const height = u * (d.lift - 170 * u);
      if (height <= 0 || u <= 0) continue;
      const dx = Math.cos(d.angle) * d.speed;
      const dy = Math.sin(d.angle) * d.speed * 0.59;
      const px = Math.round(dx * u);
      const py = Math.round(dy * u - height);
      ctx.globalAlpha = clamp(height / 5);
      ctx.strokeStyle = d.ink ? '#101333' : '#a9ffff';
      ctx.lineWidth = d.ink ? 1.3 : 1;
      const streak = 0.012 + flash * 0.09;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - dx * streak, py - (dy - d.lift + 340 * u) * streak);
      ctx.stroke();
    }
    ctx.restore();

    if (!flash) return;
    glow.save();
    glow.translate(x, y);
    glow.scale(1, 0.59);
    glow.fillStyle = '#26eeff';
    for (const arm of arms) {
      glow.save();
      // Dim the upward rays that would otherwise wash out the hero's face.
      glow.globalAlpha = flash * (Math.sin(arm.angle) < -0.7 ? 0.16 : 0.85);
      glow.rotate(arm.angle);
      glow.beginPath();
      glow.moveTo(9, -5);
      glow.lineTo(r * arm.length / 60, 0);
      glow.lineTo(9, 5);
      glow.fill();
      glow.restore();
    }
    glow.restore();
  }
}
