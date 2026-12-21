// Builds the org profile artwork in profile/assets/ so copy and palette tweaks
// stay reproducible with zero dependencies.
//   banner-{dark,light}.svg   hero banner, swapped by GitHub color scheme
//   showcase-{dark,light}.svg framed screenshots of the flagship repo
//   mermaid-{dark,light}.svg, atmosphere-{dark,light}.svg wide feature shots
// Usage: node scripts/build-assets.mjs [--shots <dir>]
//   --shots defaults to ../dsh-enhance-silicon-based/assets (sibling clone)

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'profile', 'assets');

const SANS = "'PingFang SC','HarmonyOS Sans SC','Microsoft YaHei','Noto Sans SC','Source Han Sans SC','Segoe UI',sans-serif";
const MONO = "ui-monospace,'SF Mono','Cascadia Code','JetBrains Mono',Consolas,'Liberation Mono',monospace";

const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;
const fract = (x) => x - Math.floor(x);
const hash = (i) => fract(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const smooth = (t) => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};
const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');

// ---------------------------------------------------------------- palettes

const BANNER = {
  dark: {
    bg: ['#040817', '#071231', '#0A0E33'],
    frame: '#9DB8FF', frameOp: 0.16,
    haloA: '#1FB5F0', haloB: '#6B4BFF', haloC: '#2B6BFF', haloOp: 0.32, haloOp2: 0.2,
    dots: ['#5FD9FF', '#6E8BFF', '#A88BFF'], dotOp: 1,
    kicker: '#7FE0FF',
    title: ['#FFFFFF', '#E4F2FF', '#9FC4FF'],
    tagline: '#A9BFEE', tagA: '#82E4FF', tagB: '#BC9DFF',
    pillFill: '#6FA8FF', pillFillOp: 0.1, pillStroke: '#8CB4FF', pillStrokeOp: 0.36, pillText: '#C3D5F8',
    orbit: '#78D9FF', orbitOp: 0.32,
    ring: ['#4FE3FF', '#5B8CFF', '#8F6BFF', '#C79BFF'], ringOps: [0.92, 0.5],
    orb: ['#FFFFFF', '#E6F1FF', '#A9C4F2'], orbStroke: '#FFFFFF', orbStrokeOp: 0.9,
    orbHalo: '#7FD8FF', orbHaloOp: 0.5,
    orbShadow: '#000814', orbShadowOp: 0.55,
    lattice: '#4A6CD0', latticeOp: 0.42, latLong: '#6D8EE6', latLongOp: 0.5,
    nodes: ['#18C8FF', '#7B6BFF', '#FF5CC0', '#FFB43C', '#3BDC96', '#3B82F6', '#FFFFFF'],
    highlight: '#FFFFFF',
    sparkle: '#DFF4FF',
    connector: '#7FA6FF', connectorOp: 0.17,
    streamA: [[0, '#45D6FF', 0], [0.14, '#45D6FF', 1], [0.48, '#5B8CFF', 1], [0.78, '#8F6BFF', 0.95], [1, '#C89BFF', 0.85]],
    streamB: [[0, '#63E0FF', 0], [0.16, '#4E8DFF', 0.9], [0.52, '#7A6BFF', 0.95], [0.84, '#B07CFF', 0.9], [1, '#E7A9FF', 0.8]],
    streamOp: 1, streamGlowOp: 0.5,
    particles: ['#C4F3FF', '#FFFFFF', '#D4C2FF'],
  },
  light: {
    bg: ['#FCFDFF', '#EEF4FF', '#F1ECFF'],
    frame: '#B4C9F2', frameOp: 1,
    haloA: '#8FD8FA', haloB: '#B9A6FA', haloC: '#9CC4FB', haloOp: 0.6, haloOp2: 0.45,
    dots: ['#3B8DF6', '#6366F1', '#A855F7'], dotOp: 0.75,
    kicker: '#0B7FB0',
    title: ['#0A1B52', '#1C3AA8', '#4B45D8'],
    tagline: '#3A4B84', tagA: '#0891B2', tagB: '#7C3AED',
    pillFill: '#FFFFFF', pillFillOp: 0.72, pillStroke: '#BDD0F4', pillStrokeOp: 1, pillText: '#2E417F',
    orbit: '#3B82F6', orbitOp: 0.42,
    ring: ['#1FA9E8', '#3B7BF6', '#6A5BF0', '#9B6BF5'], ringOps: [0.92, 0.5],
    orb: ['#FFFFFF', '#EEF5FF', '#B9D0F8'], orbStroke: '#FFFFFF', orbStrokeOp: 0.95,
    orbHalo: '#7CCBFF', orbHaloOp: 0.55,
    orbShadow: '#24409A', orbShadowOp: 0.28,
    lattice: '#3E68D4', latticeOp: 0.45, latLong: '#5B80E0', latLongOp: 0.5,
    nodes: ['#0EA5E9', '#6D5BF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#FFFFFF'],
    highlight: '#FFFFFF',
    sparkle: '#3B82F6',
    connector: '#6E93E8', connectorOp: 0.24,
    streamA: [[0, '#19B5E6', 0], [0.14, '#19B5E6', 0.85], [0.48, '#3B82F6', 0.85], [0.78, '#6366F1', 0.8], [1, '#9B6BF5', 0.7]],
    streamB: [[0, '#22C3E6', 0], [0.16, '#3B82F6', 0.75], [0.52, '#6366F1', 0.8], [0.84, '#9B5CF0', 0.75], [1, '#D67AE8', 0.65]],
    streamOp: 1, streamGlowOp: 0.3,
    particles: ['#0EA5E9', '#2563EB', '#7C3AED'],
  },
};

const SHOWCASE = {
  dark: {
    kicker: '#6FD3FF', title: '#D6E3FF', desc: '#8EA2D0',
    stroke: '#9DB8FF', strokeOp: 0.26,
    shadow: '#000814', shadowOp: 0.6,
    blobA: '#22D3EE', blobB: '#8B5CF6', blobOp: 0.3,
  },
  light: {
    kicker: '#0B86BC', title: '#14265E', desc: '#52659A',
    stroke: '#C2D3F4', strokeOp: 0.95,
    shadow: '#1E3A8A', shadowOp: 0.16,
    blobA: '#7DD3FC', blobB: '#C4B5FD', blobOp: 0.55,
  },
};

// ---------------------------------------------------------------- banner

function buildBanner(p) {
  const W = 1280;
  const H = 340;
  const cx = 186;
  const cy = 170;
  const defs = [];
  const art = [];

  defs.push(`<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">${stops([[0, p.bg[0]], [0.52, p.bg[1]], [1, p.bg[2]]])}</linearGradient>`);
  defs.push(`<radialGradient id="haloA">${stops([[0, p.haloA, p.haloOp], [1, p.haloA, 0]])}</radialGradient>`);
  defs.push(`<radialGradient id="haloB">${stops([[0, p.haloB, p.haloOp2], [1, p.haloB, 0]])}</radialGradient>`);
  defs.push(`<radialGradient id="haloC">${stops([[0, p.haloC, p.haloOp2], [1, p.haloC, 0]])}</radialGradient>`);
  defs.push(`<filter id="soft5" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>`);
  defs.push(`<clipPath id="frame"><rect width="${W}" height="${H}" rx="26"/></clipPath>`);

  art.push(`<rect width="${W}" height="${H}" rx="26" fill="url(#bg)"/>`);
  art.push(`<g clip-path="url(#frame)">`);
  art.push(`<circle cx="140" cy="150" r="300" fill="url(#haloA)"/>`);
  art.push(`<circle cx="1150" cy="50" r="320" fill="url(#haloB)"/>`);
  art.push(`<circle cx="880" cy="350" r="300" fill="url(#haloC)"/>`);

  // halftone dot fields in the quiet corners
  const masks = [[1250, 0, 285, 1], [0, 340, 255, 0.9], [0, 0, 150, 0.6], [1300, 300, 150, 0.7]];
  const clear = { x0: 296, y0: 56, x1: 790, y1: 322 };
  const dots = [];
  for (let gy = 4, row = 0; gy <= H - 2; gy += 22, row++) {
    for (let gx = 6, col = 0; gx <= W - 4; gx += 22, col++) {
      const id = row * 97 + col;
      const px = gx + (hash(id) - 0.5) * 6;
      const py = gy + (hash(id + 50) - 0.5) * 6;
      let v = 0;
      for (const [mx, my, mr, ms] of masks) {
        v = Math.max(v, ms * Math.pow(smooth(1 - Math.hypot(px - mx, py - my) / mr), 1.5));
      }
      const dcx = Math.max(clear.x0 - px, 0, px - clear.x1);
      const dcy = Math.max(clear.y0 - py, 0, py - clear.y1);
      v *= smooth((Math.hypot(dcx, dcy) - 8) / 110);
      v *= smooth((Math.hypot(px - cx, py - cy) - 118) / 50);
      if (v < 0.05) continue;
      const rad = 0.5 + 2.6 * v * (0.55 + 0.45 * hash(id + 9));
      const op = (0.1 + 0.48 * v) * (0.6 + 0.4 * hash(id + 21)) * p.dotOp;
      const colr = p.dots[Math.floor(hash(id + 33) * p.dots.length) % p.dots.length];
      dots.push(`<circle cx="${r1(px)}" cy="${r1(py)}" r="${r2(rad)}" fill="${colr}" fill-opacity="${r2(op)}"/>`);
    }
  }
  art.push(`<g>${dots.join('')}</g>`);

  // streams: a bundle of light lines flowing out of the emblem to the right
  const X0 = 742;
  const X1 = 1288;
  const N = 17;
  const yAt = (i, x) => {
    const t = i / (N - 1);
    const off = t * 2 - 1;
    const h = (k) => hash(i * 5.13 + k);
    const u = (x - X0) / (X1 - X0);
    const fan = 0.3 + 0.7 * smooth(u / 0.78);
    const axis = cy + 22 * Math.sin(u * Math.PI * 1.1 + 0.4);
    const spread = off * 80 + (h(1) - 0.5) * 12;
    const amp = 12 + 22 * h(2);
    const len = 380 + 260 * h(3);
    const phase = h(4) * 6.283 + off * 1.15;
    return axis + spread * fan + amp * (0.3 + 0.7 * smooth(u / 0.6)) * Math.sin(((x - X0) / len) * 6.283 + phase);
  };

  defs.push(`<linearGradient id="streamA" gradientUnits="userSpaceOnUse" x1="${X0}" y1="0" x2="${X1}" y2="0">${stops(p.streamA)}</linearGradient>`);
  defs.push(`<linearGradient id="streamB" gradientUnits="userSpaceOnUse" x1="${X0}" y1="0" x2="${X1}" y2="0">${stops(p.streamB)}</linearGradient>`);

  // faint connectors from the emblem ring under the typography
  for (const [sy, ey, op] of [[-60, -56, 0.14], [-24, -18, 0.18], [14, 16, 0.18], [50, 46, 0.14], [78, 64, 0.09]]) {
    const x1 = 288;
    const y1 = cy + sy;
    const x2 = X0 + 24;
    const y2 = cy + ey;
    art.push(`<path d="M${x1} ${y1} C${x1 + 150} ${y1 + 24} ${x2 - 150} ${y2 - 24} ${x2} ${y2}" fill="none" stroke="${p.connector}" stroke-opacity="${op * (p === BANNER.light ? 1.4 : 1)}" stroke-width="1" stroke-linecap="round"/>`);
  }

  const lines = [];
  const glows = [];
  for (let i = 0; i < N; i++) {
    const off = (i / (N - 1)) * 2 - 1;
    const weight = 1 - Math.abs(off) * 0.78;
    const w = 0.7 + 1.9 * weight * (0.55 + 0.45 * hash(i * 3.1 + 7));
    const op = (0.13 + 0.58 * weight) * p.streamOp;
    let d = '';
    for (let x = X0; x <= X1; x += 14) d += (x === X0 ? 'M' : 'L') + r1(x) + ' ' + r1(yAt(i, x));
    const grad = i % 2 ? 'url(#streamA)' : 'url(#streamB)';
    if (weight > 0.68) {
      glows.push(`<path d="${d}" fill="none" stroke="${grad}" stroke-width="${r2(w * 2.6)}" stroke-opacity="${r2(op * p.streamGlowOp)}" stroke-linecap="round" filter="url(#soft5)"/>`);
    }
    lines.push(`<path d="${d}" fill="none" stroke="${grad}" stroke-width="${r2(w)}" stroke-opacity="${r2(op)}" stroke-linecap="round"/>`);
  }
  art.push(glows.join(''), lines.join(''));

  // particles drifting along the stream
  const parts = [];
  for (let k = 0; k < 30; k++) {
    const i = Math.floor(hash(k * 7.7 + 11) * N);
    const x = X0 + 110 + hash(k * 3.3 + 5) * (X1 - X0 - 120);
    const y = yAt(i, x) + (hash(k * 12.1 + 2) - 0.5) * 10;
    const rr = 0.7 + 1.5 * hash(k * 5.9 + 9);
    const col = p.particles[k % p.particles.length];
    const op = 0.35 + 0.55 * hash(k * 9.1 + 4);
    if (k % 5 === 0) parts.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r2(rr * 2.2)}" fill="${col}" fill-opacity="${r2(op * 0.5)}" filter="url(#soft5)"/>`);
    parts.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r2(rr)}" fill="${col}" fill-opacity="${r2(op)}"/>`);
  }
  art.push(parts.join(''));

  // ---- emblem: latent orb inside an iridescent field
  defs.push(`<radialGradient id="embHalo">${stops([[0, p.orbHalo, p.orbHaloOp], [0.55, '#8E7BFF', p.orbHaloOp * 0.4], [1, '#8E7BFF', 0]])}</radialGradient>`);
  defs.push(`<radialGradient id="orbHalo">${stops([[0, '#FFFFFF', p === BANNER.dark ? 0.5 : 0.7], [1, '#FFFFFF', 0]])}</radialGradient>`);
  defs.push(`<radialGradient id="orbGrad" cx="0.36" cy="0.3" r="0.85">${stops([[0, p.orb[0]], [0.55, p.orb[1]], [1, p.orb[2]]])}</radialGradient>`);
  defs.push(`<linearGradient id="ringGrad" gradientUnits="userSpaceOnUse" x1="${cx - 105}" y1="${cy - 105}" x2="${cx + 105}" y2="${cy + 105}">${stops(p.ring.map((c, i) => [r2(i / (p.ring.length - 1)), c]))}</linearGradient>`);
  defs.push(`<clipPath id="orbClip"><circle cx="${cx}" cy="${cy}" r="62"/></clipPath>`);
  defs.push(`<filter id="orbDrop" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="${p.orbShadow}" flood-opacity="${p.orbShadowOp}"/></filter>`);

  const emb = [];
  emb.push(`<circle cx="${cx}" cy="${cy}" r="154" fill="url(#embHalo)"/>`);
  const wavy = (radius, amp, lobes, phase) => {
    let d = '';
    const n = 240;
    for (let k = 0; k <= n; k++) {
      const th = (k / n) * Math.PI * 2;
      const rr = radius + amp * Math.sin(lobes * th + phase) + amp * 0.2 * Math.sin((lobes * 2 + 1) * th - phase * 1.6);
      const x = cx + rr * Math.cos(th);
      const y = cy + rr * Math.sin(th);
      d += (k ? 'L' : 'M') + r1(x) + ' ' + r1(y);
    }
    return d;
  };
  emb.push(`<path d="${wavy(84, 1.3, 5, 0.4)}" fill="none" stroke="url(#ringGrad)" stroke-width="1.5" stroke-opacity="0.95" stroke-linejoin="round"/>`);
  emb.push(`<path d="${wavy(90.5, 2.0, 7, 1.5)}" fill="none" stroke="url(#ringGrad)" stroke-width="1.3" stroke-opacity="0.82" stroke-linejoin="round"/>`);
  emb.push(`<path d="${wavy(97.5, 2.6, 6, 3.0)}" fill="none" stroke="url(#ringGrad)" stroke-width="1.1" stroke-opacity="${p.ringOps[1]}" stroke-linejoin="round"/>`);
  emb.push(`<path d="${wavy(104.5, 2.0, 9, 4.6)}" fill="none" stroke="url(#ringGrad)" stroke-width="0.9" stroke-opacity="0.34" stroke-linejoin="round"/>`);
  emb.push(`<circle cx="${cx}" cy="${cy}" r="76" fill="none" stroke="${p.orbit}" stroke-opacity="${p.orbitOp}" stroke-width="1.2" stroke-dasharray="1 5.6" stroke-linecap="round"/>`);

  emb.push(`<circle cx="${cx}" cy="${cy}" r="82" fill="url(#orbHalo)"/>`);
  emb.push(`<circle cx="${cx}" cy="${cy}" r="62" fill="url(#orbGrad)" filter="url(#orbDrop)" stroke="${p.orbStroke}" stroke-opacity="${p.orbStrokeOp}" stroke-width="1.1"/>`);

  // globe lattice + nodes, rotated as a group
  const lattice = [];
  for (const u of [-0.66, -0.34, -0.02, 0.3, 0.62]) {
    const rx_ = 62 * Math.sqrt(1 - u * u);
    lattice.push(`<ellipse cx="${cx}" cy="${r1(cy + u * 62)}" rx="${r1(rx_)}" ry="${r1(rx_ * 0.3)}" fill="none" stroke="${p.lattice}" stroke-opacity="${p.latticeOp}" stroke-width="1"/>`);
  }
  for (const rx_ of [12, 28, 43, 55]) {
    lattice.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx_}" ry="61" fill="none" stroke="${p.latLong}" stroke-opacity="${p.latLongOp}" stroke-width="1"/>`);
  }
  const nodeDefs = [
    [-0.62, -0.95, 2.0, 0], [-0.62, 0.55, 2.4, 1],
    [-0.34, 0.0, 3.0, 0], [-0.34, 0.85, 2.2, 2], [-0.34, -0.55, 2.4, 4],
    [-0.02, 0.45, 3.1, 1], [-0.02, -0.75, 2.3, 3], [-0.02, 0.98, 2.0, 5],
    [0.3, -0.3, 2.8, 6], [0.3, 0.62, 2.4, 2],
    [0.62, 0.1, 2.6, 5], [0.62, -0.62, 2.1, 4],
  ];
  const nodes = [];
  for (const [u, sn, sz, ci] of nodeDefs) {
    const ru = 62 * Math.sqrt(1 - u * u);
    const nx = cx + ru * sn;
    const ny = cy + u * 62;
    const col = p.nodes[ci];
    if (sz >= 2.8) {
      nodes.push(`<circle cx="${r1(nx)}" cy="${r1(ny)}" r="7" fill="${col}" fill-opacity="0.3"/>`);
      nodes.push(`<circle cx="${r1(nx)}" cy="${r1(ny)}" r="${sz}" fill="${col}"/>`);
      nodes.push(`<circle cx="${r1(nx)}" cy="${r1(ny)}" r="1.2" fill="#FFFFFF"/>`);
    } else {
      nodes.push(`<circle cx="${r1(nx)}" cy="${r1(ny)}" r="${sz}" fill="${col}"/>`);
    }
  }
  emb.push(`<g clip-path="url(#orbClip)"><g transform="rotate(-16 ${cx} ${cy})">${lattice.join('')}${nodes.join('')}</g>`);
  emb.push(`<path d="M139.2 143 A54 54 0 0 1 178.5 116.5" fill="none" stroke="${p.highlight}" stroke-opacity="0.72" stroke-width="3" stroke-linecap="round"/>`);
  emb.push(`<path d="M233.7 195.4 A54 54 0 0 1 219.2 212.6" fill="none" stroke="${p.highlight}" stroke-opacity="0.28" stroke-width="2" stroke-linecap="round"/></g>`);

  // sparkles around the ring
  const star = (x, y, s) => `M${x} ${r1(y - s)} Q${x} ${y} ${r1(x + s)} ${y} Q${x} ${y} ${x} ${r1(y + s)} Q${x} ${y} ${r1(x - s)} ${y} Q${x} ${y} ${x} ${r1(y - s)} Z`;
  emb.push(`<path d="${star(287, 95, 5.2)}" fill="${p.sparkle}" fill-opacity="0.85"/>`);
  emb.push(`<path d="${star(116, 270, 4)}" fill="${p.sparkle}" fill-opacity="0.6"/>`);
  emb.push(`<path d="${star(270, 264, 3.4)}" fill="${p.sparkle}" fill-opacity="0.5"/>`);
  art.push(emb.join(''));
  art.push(`</g>`); // frame clip

  // outer hairline frame
  art.push(`<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="25.5" fill="none" stroke="${p.frame}" stroke-opacity="${p.frameOp}" stroke-width="1.5"/>`);

  // ---- typography
  defs.push(`<linearGradient id="titleGrad" gradientUnits="userSpaceOnUse" x1="330" y1="150" x2="720" y2="170">${stops(p.title.map((c, i) => [r2(i / (p.title.length - 1)), c]))}</linearGradient>`);
  defs.push(`<linearGradient id="tagGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="72" y2="0">${stops([[0, p.tagA], [1, p.tagB]])}</linearGradient>`);

  const type = [];
  type.push(`<rect x="332" y="76" width="26" height="1.6" rx="0.8" fill="${p.kicker}"/>`);
  type.push(`<text x="370" y="82" font-family="${MONO}" font-size="14.5" letter-spacing="5" fill="${p.kicker}">SILICON-BASED LATENT SPACE</text>`);
  type.push(`<text x="328" y="162" font-family="${SANS}" font-size="68" font-weight="700" letter-spacing="3" fill="url(#titleGrad)">硅基-潜空间</text>`);
  type.push(`<text x="332" y="211" font-family="${SANS}" font-size="23" letter-spacing="1" fill="${p.tagline}">把 AI 工具，打磨到<tspan font-weight="700" fill="url(#tagGrad)">丝滑</tspan>。</text>`);

  const pills = ['DSH 插件', '开源 · MIT', '零运行时依赖'];
  let px = 332;
  const pillY = 242;
  const pillH = 28;
  for (const label of pills) {
    let w = 0;
    for (const ch of label) {
      w += /[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(ch) ? 12.6 : ch === ' ' ? 4.2 : ch === '·' ? 8.5 : 7.3;
    }
    w += [...label].length * 0.7 + 27;
    type.push(`<rect x="${r1(px)}" y="${pillY}" width="${r1(w)}" height="${pillH}" rx="${pillH / 2}" fill="${p.pillFill}" fill-opacity="${p.pillFillOp}" stroke="${p.pillStroke}" stroke-opacity="${p.pillStrokeOp}" stroke-width="1"/>`);
    type.push(`<text x="${r1(px + w / 2)}" y="${pillY + 18.4}" text-anchor="middle" font-family="${MONO}" font-size="12.5" letter-spacing="0.7" fill="${p.pillText}">${label}</text>`);
    px += w + 10;
  }
  art.push(type.join(''));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="硅基-潜空间 · Silicon-Based Latent Space">
<title>硅基-潜空间 · 把 AI 工具，打磨到丝滑。</title>
<defs>${defs.join('')}</defs>
${art.join('\n')}
</svg>
`;
}

// ---------------------------------------------------------------- app icon

function buildAppIcon(shotsDir) {
  const whale = readFileSync(join(shotsDir, 'icon.svg')).toString('base64');
  const S = 220;
  const ww = 142;
  const wh = (ww * 189) / 256;
  const wx = (S - ww) / 2;
  const wy = (S - wh) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" role="img" aria-label="更好的 DSH - 硅基">
<title>更好的 DSH - 硅基</title>
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#16265E'], [0.5, '#0B1640'], [1, '#070C26']])}</linearGradient>
<radialGradient id="glowA">${stops([[0, '#3EC8FF', 0.4], [1, '#3EC8FF', 0]])}</radialGradient>
<radialGradient id="glowB">${stops([[0, '#8B6BFF', 0.42], [1, '#8B6BFF', 0]])}</radialGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#FFFFFF', 0.16], [1, '#FFFFFF', 0]])}</linearGradient>
<filter id="lift" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#020617" flood-opacity="0.5"/></filter>
<clipPath id="card"><rect x="5" y="5" width="210" height="210" rx="46"/></clipPath>
</defs>
<g clip-path="url(#card)">
  <rect width="${S}" height="${S}" fill="url(#bg)"/>
  <circle cx="40" cy="34" r="150" fill="url(#glowA)"/>
  <circle cx="196" cy="196" r="150" fill="url(#glowB)"/>
  <rect width="${S}" height="110" fill="url(#sheen)"/>
  <image x="${r1(wx)}" y="${r1(wy)}" width="${ww}" height="${r1(wh)}" href="data:image/svg+xml;base64,${whale}" filter="url(#lift)"/>
</g>
<rect x="5.75" y="5.75" width="208.5" height="208.5" rx="45.25" fill="none" stroke="#A9C4FF" stroke-opacity="0.3" stroke-width="1.5"/>
</svg>
`;
}

// ---------------------------------------------------------------- showcase

function buildShowcase(p, shotsDir) {
  const pngDim = (buf) => ({ w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) });
  const picker = readFileSync(join(shotsDir, 'model-picker.png'));
  const menu = readFileSync(join(shotsDir, 'delete-session.png'));
  const pd = pngDim(picker);
  const md = pngDim(menu);

  const W = 1200;
  const top = 44;
  const pickerW = 596;
  const gap = 46;
  const pickerH = (pickerW * pd.h) / pd.w;
  const menuW = (pickerH * md.w) / md.h;
  const totalW = pickerW + gap + menuW;
  const ox = (W - totalW) / 2;
  const a = { x: ox, y: top, w: pickerW, h: pickerH };
  const b = { x: ox + pickerW + gap, y: top, w: menuW, h: pickerH };
  const capY = top + pickerH + 38;
  const H = Math.ceil(capY + 62);

  const uri = (buf) => `data:image/png;base64,${buf.toString('base64')}`;
  const clip = (o, id) => `<clipPath id="${id}"><rect x="${r1(o.x)}" y="${r1(o.y)}" width="${r1(o.w)}" height="${r1(o.h)}" rx="14"/></clipPath>`;
  const shot = (o, id, data) => `<g filter="url(#shadow)">
<image x="${r1(o.x)}" y="${r1(o.y)}" width="${r1(o.w)}" height="${r1(o.h)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})" href="${data}"/>
<rect x="${r1(o.x)}" y="${r1(o.y)}" width="${r1(o.w)}" height="${r1(o.h)}" rx="14" fill="none" stroke="${p.stroke}" stroke-opacity="${p.strokeOp}" stroke-width="1.2"/>
</g>`;
  const caption = (x, kicker, title, desc) => `<text x="${r1(x)}" y="${r1(capY)}" font-family="${MONO}" font-size="11.5" letter-spacing="2.8" fill="${p.kicker}">${kicker}</text>
<text x="${r1(x)}" y="${r1(capY + 27)}" font-family="${SANS}" font-size="19" font-weight="700" letter-spacing="0.5" fill="${p.title}">${title}</text>
<text x="${r1(x)}" y="${r1(capY + 50)}" font-family="${SANS}" font-size="13" fill="${p.desc}">${desc}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="模型选择器与删除会话界面预览">
<title>更好的 DSH - 硅基 · 界面预览</title>
<defs>
<radialGradient id="blobA">${stops([[0, p.blobA, p.blobOp], [1, p.blobA, 0]])}</radialGradient>
<radialGradient id="blobB">${stops([[0, p.blobB, p.blobOp], [1, p.blobB, 0]])}</radialGradient>
<filter id="shadow" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feDropShadow dx="0" dy="16" stdDeviation="17" flood-color="${p.shadow}" flood-opacity="${p.shadowOp}"/></filter>
${clip(a, 'clipA')}
${clip(b, 'clipB')}
</defs>
<circle cx="${r1(a.x + a.w * 0.22)}" cy="${r1(a.y + 92)}" r="286" fill="url(#blobA)"/>
<circle cx="${r1(b.x + b.w * 0.55)}" cy="${r1(b.y + b.h - 84)}" r="252" fill="url(#blobB)"/>
${shot(a, 'clipA', uri(picker))}
${shot(b, 'clipB', uri(menu))}
${caption(a.x, 'MODEL PICKER', '模型选择器', '可搜索双栏面板 · 供应商栏 · 思考强度滑块')}
${caption(b.x, 'DELETE SESSION', '删除会话', '菜单红色入口 · 二次确认')}
</svg>
`;
}

function buildWideShowcase(p, shotsDir, file, copy) {
  const image = readFileSync(join(shotsDir, file));
  const iw = image.readUInt32BE(16);
  const ih = image.readUInt32BE(20);

  const W = 1200;
  const x = 42;
  const y = 38;
  const w = W - x * 2;
  const h = (w * ih) / iw;
  const capY = y + h + 38;
  const H = Math.ceil(capY + 62);
  const uri = `data:image/png;base64,${image.toString('base64')}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${copy.alt}">
<title>更好的 DSH - 硅基 · ${copy.title}</title>
<defs>
<radialGradient id="blobA">${stops([[0, p.blobA, p.blobOp], [1, p.blobA, 0]])}</radialGradient>
<radialGradient id="blobB">${stops([[0, p.blobB, p.blobOp], [1, p.blobB, 0]])}</radialGradient>
<filter id="shadow" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feDropShadow dx="0" dy="16" stdDeviation="17" flood-color="${p.shadow}" flood-opacity="${p.shadowOp}"/></filter>
<clipPath id="shot"><rect x="${x}" y="${y}" width="${w}" height="${r1(h)}" rx="16"/></clipPath>
</defs>
<circle cx="${r1(x + w * 0.16)}" cy="${r1(y + 70)}" r="270" fill="url(#blobA)"/>
<circle cx="${r1(x + w * 0.86)}" cy="${r1(y + h - 48)}" r="250" fill="url(#blobB)"/>
<g filter="url(#shadow)">
<image x="${x}" y="${y}" width="${w}" height="${r1(h)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#shot)" href="${uri}"/>
<rect x="${x}" y="${y}" width="${w}" height="${r1(h)}" rx="16" fill="none" stroke="${p.stroke}" stroke-opacity="${p.strokeOp}" stroke-width="1.2"/>
</g>
<text x="${x}" y="${r1(capY)}" font-family="${MONO}" font-size="11.5" letter-spacing="2.8" fill="${p.kicker}">${copy.kicker}</text>
<text x="${x}" y="${r1(capY + 27)}" font-family="${SANS}" font-size="19" font-weight="700" letter-spacing="0.5" fill="${p.title}">${copy.title}</text>
<text x="${x}" y="${r1(capY + 50)}" font-family="${SANS}" font-size="13" fill="${p.desc}">${copy.desc}</text>
</svg>
`;
}

// ---------------------------------------------------------------- main

const arg = process.argv.indexOf('--shots');
const shotsDir = arg > -1 ? resolve(process.argv[arg + 1]) : resolve(ROOT, '../dsh-enhance-silicon-based/assets');
if (!existsSync(shotsDir)) {
  console.error(`screenshots dir not found: ${shotsDir}\npass --shots <dir> containing icon.svg, model-picker.png, delete-session.png, mermaid.png and seasonal-atmosphere.png`);
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });
for (const name of ['dark', 'light']) {
  writeFileSync(join(OUT, `banner-${name}.svg`), buildBanner(BANNER[name]));
  writeFileSync(join(OUT, `showcase-${name}.svg`), buildShowcase(SHOWCASE[name], shotsDir));
  writeFileSync(join(OUT, `mermaid-${name}.svg`), buildWideShowcase(SHOWCASE[name], shotsDir, 'mermaid.png', {
    kicker: 'MERMAID · DIAGRAMS',
    title: 'Mermaid · 对话内图表',
    desc: '离线渲染 · 缩放与平移 · 查看源码 · 导出 SVG / PNG',
    alt: '浅色主题下，对话与本地绘图线程的 Mermaid 时序图，上方可切换源码、复制、导出和放大预览',
  }));
  writeFileSync(join(OUT, `atmosphere-${name}.svg`), buildWideShowcase(SHOWCASE[name], shotsDir, 'seasonal-atmosphere.png', {
    kicker: 'SEASONAL ATMOSPHERE',
    title: '环境氛围 · 落雪与冰霜',
    desc: '输入框落雪与冰霜动效 · 偏好保存在浏览器本地',
    alt: '新会话界面中，淡蓝色雪花飘落在输入框上方，顶边积起雪脊，右上角和底部两角结出霜花',
  }));
}
writeFileSync(join(OUT, 'dsh-icon.svg'), buildAppIcon(shotsDir));
console.log('wrote banner, showcase, mermaid, atmosphere and dsh-icon assets to', OUT);
