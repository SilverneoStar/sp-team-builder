// The shot in the pull simulator, drawn frame by frame on a canvas: a bullet,
// glass cracking and breaking, then a star that opens into the best rarity.
// Everything is a function of the time `t` in ms, so any moment can be redrawn.
export const SHOT_MS = 3300;
const HIT = 750;
const BREAK = 1200;
const STARS = 2050;

const TIER = { 3: ['140,180,255', '214,228,255'], 4: ['168,120,255', '232,214,255'], 5: ['255,190,90', '255,240,205'] };
const clamp = (v) => Math.max(0, Math.min(1, v));
const out = (v) => 1 - (1 - v) ** 3;

function rng(seed) {
  let s = seed || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function star8(c, x, y, r, waist = 0.2) {
  c.beginPath();
  for (let i = 0; i < 16; i += 1) {
    const a = (i * Math.PI) / 8;
    const rr = i % 2 ? r * waist : i % 4 ? r * 0.55 : r;
    c.lineTo(x + Math.sin(a) * rr, y - Math.cos(a) * rr);
  }
  c.closePath();
  c.fill();
}

function glow(c, x, y, r, rgb, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, Math.max(r, 1));
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(0.35, `rgba(${rgb},${a * 0.38})`);
  g.addColorStop(0.7, `rgba(${rgb},${a * 0.08})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function bullet(c, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const g = c.createLinearGradient(0, -30, 0, 30);
  g.addColorStop(0, '#7a3a1c');
  g.addColorStop(0.3, '#ffe2b8');
  g.addColorStop(0.55, '#d98548');
  g.addColorStop(1, '#4a1f0e');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-92, 0);
  c.quadraticCurveTo(-60, -29, 10, -30);
  c.lineTo(52, -30);
  c.lineTo(58, -24);
  c.lineTo(58, 24);
  c.lineTo(52, 30);
  c.lineTo(10, 30);
  c.quadraticCurveTo(-60, 29, -92, 0);
  c.fill();
  c.strokeStyle = 'rgba(60,24,10,.55)';
  c.lineWidth = 2.5;
  [26, 34, 42].forEach((k) => {
    c.beginPath();
    c.moveTo(k, -29);
    c.quadraticCurveTo(k - 5, 0, k, 29);
    c.stroke();
  });
  c.restore();
}

export function drawShot(c, w, h, t, tier, seed) {
  const r = rng(seed + 7);
  const u = Math.min(w, h * 1.6) / 1000;
  const cx = w / 2;
  const cy = h / 2;
  const [mid, light] = TIER[tier];
  const span = Math.hypot(w, h) / 2;
  c.globalCompositeOperation = 'source-over';

  const bg = c.createLinearGradient(0, 0, 0, h);
  const dark = clamp((t - BREAK) / 700);
  const shade = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * dark)).join(',')})`;
  bg.addColorStop(0, shade([58, 52, 122], [6, 7, 16]));
  bg.addColorStop(1, shade([22, 22, 62], [4, 4, 10]));
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);

  if (t < HIT) {
    // the flight: streaks, the wake, the bullet
    const p = clamp(t / HIT);
    c.lineCap = 'round';
    for (let i = 0; i < 46; i += 1) {
      const y = r() * h;
      const len = (0.15 + r() * 0.5) * w;
      const x = ((r() * w * 2 + t * (1.6 + r() * 2.4) * u * 2) % (w * 1.8)) - w * 0.4;
      c.strokeStyle = `rgba(196,190,255,${0.05 + r() * 0.18})`;
      c.lineWidth = (0.6 + r() * 2.2) * u;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + len, y);
      c.stroke();
    }
    const bx = cx + w * 0.62 * (1 - out(clamp(p * 1.5))) - p * 40 * u;
    const s = u * 2.1;
    for (let i = -3; i <= 3; i += 1) {
      const g = c.createLinearGradient(bx, 0, bx + w * 0.75, 0);
      g.addColorStop(0, 'rgba(235,232,255,.42)');
      g.addColorStop(1, 'rgba(180,174,255,0)');
      c.strokeStyle = g;
      c.lineWidth = (9 - Math.abs(i) * 1.6) * u;
      c.beginPath();
      c.moveTo(bx + 100 * u, cy + i * 17 * u);
      c.quadraticCurveTo(bx + w * 0.3, cy + i * 24 * u + Math.sin(t / 60 + i) * 6 * u, bx + w * 0.8, cy + i * 40 * u);
      c.stroke();
    }
    glow(c, bx - 150 * u, cy, 190 * u, '255,214,170', 0.35);
    bullet(c, bx, cy, s);
    return;
  }

  // the glass: rays with rings between them, first as cracks, then as pieces
  const RAYS = 18;
  const RINGS = 5;
  const ang = Array.from({ length: RAYS }, (_, i) => ((i + (r() - 0.5) * 0.7) / RAYS) * Math.PI * 2);
  const rad = Array.from({ length: RAYS }, () =>
    Array.from({ length: RINGS + 1 }, (_, k) => (k ? ((k + (r() - 0.5) * 0.6) / RINGS) ** 1.5 * span * 1.15 : 0)),
  );
  const pt = (i, k) => [Math.cos(ang[i % RAYS]) * rad[i % RAYS][k], Math.sin(ang[i % RAYS]) * rad[i % RAYS][k]];

  if (t < BREAK) {
    const p = out(clamp((t - HIT) / (BREAK - HIT)));
    const shake = (1 - p) * 14 * u;
    c.save();
    c.translate(cx + Math.sin(t) * shake, cy + Math.cos(t * 1.3) * shake);
    glow(c, 0, 0, span * (0.35 + p * 0.4), mid, 0.35 + p * 0.45);
    c.strokeStyle = `rgba(${light},.85)`;
    for (let i = 0; i < RAYS; i += 1) {
      c.lineWidth = (1 + (i % 3)) * u;
      c.beginPath();
      c.moveTo(0, 0);
      for (let k = 1; k <= RINGS; k += 1) if (k / RINGS <= p + 0.2) c.lineTo(...pt(i, k));
      c.stroke();
      c.lineWidth = u;
      for (let k = 1; k < RINGS; k += 1)
        if (k / RINGS <= p) {
          c.beginPath();
          c.moveTo(...pt(i, k));
          c.lineTo(...pt(i + 1, k));
          c.stroke();
        }
    }
    glow(c, 0, 0, 150 * u, '255,255,255', 0.9 * (1 - p) + 0.3);
    c.restore();
    const flash = 1 - clamp((t - HIT) / 160);
    if (flash > 0) {
      c.fillStyle = `rgba(255,255,255,${flash * 0.8})`;
      c.fillRect(0, 0, w, h);
    }
    return;
  }

  const q = clamp((t - BREAK) / (STARS + 150 - BREAK));
  if (q < 1) {
    const p = out(q);
    c.save();
    c.translate(cx, cy);
    glow(c, 0, 0, span * (0.8 - q * 0.3), mid, 0.95 * (1 - q));
    glow(c, 0, 0, span * 0.35, light, (1 - q) ** 1.5);
    for (let i = 0; i < RAYS; i += 1)
      for (let k = 0; k < RINGS; k += 1) {
        const P = [pt(i, k), pt(i, k + 1), pt(i + 1, k + 1), pt(i + 1, k)];
        const mx = P.reduce((s, v) => s + v[0], 0) / 4;
        const my = P.reduce((s, v) => s + v[1], 0) / 4;
        const far = 0.5 + r() * 1.7;
        const spin = (r() - 0.5) * 5 * p;
        const flip = Math.cos(p * (1 + r() * 5));
        const tint = r();
        c.save();
        c.translate(mx * (1 + p * far), my * (1 + p * far) + q * q * 90 * u);
        c.rotate(spin);
        c.scale((1 - p * 0.45) * flip, 1 - p * 0.45);
        c.beginPath();
        P.forEach((v) => c.lineTo((v[0] - mx) * 0.96, (v[1] - my) * 0.96));
        c.closePath();
        c.fillStyle = `rgba(${tint > 0.55 ? light : mid},${(0.12 + tint * 0.5) * (1 - q)})`;
        c.fill();
        c.strokeStyle = `rgba(255,255,255,${0.7 * (1 - q)})`;
        c.lineWidth = 1.2 * u;
        c.stroke();
        c.restore();
      }
    c.fillStyle = `rgba(${light},${1 - q})`;
    for (let i = 0; i < 90; i += 1) {
      const a = r() * Math.PI * 2;
      const d = (0.1 + r()) * span * p;
      const s = (1 + r() * 4) * u;
      c.fillRect(Math.cos(a) * d, Math.sin(a) * d + q * q * 60 * u, s, s);
    }
    c.restore();
  }

  if (t >= STARS) {
    // one star flares, slides open into a row, and the row settles
    const a = clamp((t - STARS) / 350);
    const open = out(clamp((t - STARS - 250) / 450));
    const settle = out(clamp((t - STARS - 550) / 350));
    const end = 1 - clamp((t - SHOT_MS + 180) / 180);
    c.globalAlpha = end;
    glow(c, cx, cy, span * 0.95, mid, 0.34 * a);
    const line = c.createLinearGradient(0, 0, w, 0);
    line.addColorStop(0, `rgba(${mid},0)`);
    line.addColorStop(0.5, `rgba(${light},.95)`);
    line.addColorStop(1, `rgba(${mid},0)`);
    c.fillStyle = line;
    c.fillRect(cx - (w / 2) * out(a), cy - u, w * out(a), 2 * u);
    const gap = Math.min(86 * u, w / (tier + 1.5)) * (1 + (1 - settle) * 0.55);
    for (let i = 0; i < tier; i += 1) {
      const x = cx + (i - (tier - 1) / 2) * gap * open;
      const s = (30 + (1 - settle) * 46) * u * a;
      glow(c, x, cy, s * 2.4, light, 0.6 * (1 - settle * 0.4));
      c.fillStyle = '#fff';
      star8(c, x, cy, s);
    }
    c.globalAlpha = 1;
  }
}

// The way into the results: a sheet of violet glass with a hole in the middle
// that opens past the edges of the picture.
export const RIFT_MS = 850;
export function drawRift(c, w, h, t, seed) {
  const r = rng(seed + 3);
  const p = clamp(t / RIFT_MS);
  c.clearRect(0, 0, w, h);
  if (p >= 1) return;
  const N = 34;
  const open = 0.72 + 0.1 * clamp(p / 0.4) + 0.75 * clamp((p - 0.4) / 0.6) ** 2;
  const fade = clamp(p / 0.12) * (1 - clamp((p - 0.75) / 0.25));
  const u = Math.min(w, h * 1.8) / 1000;
  const at = (a, k) => [w / 2 + Math.cos(a) * k * w * 0.5, h / 2 + Math.sin(a) * k * h * 0.5];
  const rays = Array.from({ length: N }, (_, i) => ({
    a: ((i + (r() - 0.5) * 0.8) / N) * Math.PI * 2,
    k: open * (0.86 + r() * 0.4),
    m: 1.12 + r() * 0.35,
    tint: r(),
  }));
  c.globalAlpha = fade;
  for (let i = 0; i < N; i += 1) {
    const A = rays[i];
    const B = rays[(i + 1) % N];
    const inner = [
      at(A.a, A.k),
      at((A.a + (i === N - 1 ? B.a + Math.PI * 2 : B.a)) / 2, Math.min(A.k, B.k) * (0.82 + A.tint * 0.12)),
      at(B.a, B.k),
    ];
    const far = [at(B.a, 3), at(A.a, 3)];
    const [x0, y0] = at(A.a, A.k * 0.85);
    const [x1, y1] = at(A.a, A.k * 1.7);
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgba(150,140,255,${0.5 + A.tint * 0.4})`);
    g.addColorStop(0.35, `rgba(70,62,150,${0.55 + A.tint * 0.3})`);
    g.addColorStop(1, 'rgba(20,18,60,.9)');
    c.beginPath();
    [...inner, ...far].forEach((v) => c.lineTo(...v));
    c.closePath();
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = `rgba(206,200,255,${0.35 + A.tint * 0.6})`;
    c.lineWidth = (0.8 + A.tint * 2.2) * u;
    c.beginPath();
    inner.forEach((v) => c.lineTo(...v));
    c.stroke();
    c.beginPath();
    c.moveTo(...at(A.a, A.k));
    c.lineTo(...at(A.a + (A.tint - 0.5) * 0.12, A.k * A.m * 1.3));
    c.stroke();
  }
  c.globalAlpha = 1;
}
