import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Authentic counted-thread Holbein-stitch Elizabethan blackwork ornaments.
 * Every stroke snaps cleanly onto an orthogonal + 45-degree embroidery grid.
 */

export function BlackworkFloret({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      {/* Center diamond */}
      <path d="M 12 10 L 14 12 L 12 14 L 10 12 Z" />
      {/* 4 cardinal petals (Holbein quatrefoil) */}
      <path d="M 12 10 L 10 6.5 L 12 3 L 14 6.5 Z" />
      <path d="M 12 14 L 14 17.5 L 12 21 L 10 17.5 Z" />
      <path d="M 10 12 L 6.5 10 L 3 12 L 6.5 14 Z" />
      <path d="M 14 12 L 17.5 10 L 21 12 L 17.5 14 Z" />
      {/* 4 diagonal eyelet stems */}
      <path d="M 9.5 9.5 L 6.5 6.5" />
      <rect x="4.5" y="4.5" width="2" height="2" />
      <path d="M 14.5 9.5 L 17.5 6.5" />
      <rect x="17.5" y="4.5" width="2" height="2" />
      <path d="M 9.5 14.5 L 6.5 17.5" />
      <rect x="4.5" y="17.5" width="2" height="2" />
      <path d="M 14.5 14.5 L 17.5 17.5" />
      <rect x="17.5" y="17.5" width="2" height="2" />
    </svg>
  );
}

export function BlackworkStar({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      {/* 8-pointed Elizabethan Tudor blackwork star */}
      <path d="M 10 2 L 12 6 L 16 4 L 14 8 L 18 10 L 14 12 L 16 16 L 12 14 L 10 18 L 8 14 L 4 16 L 6 12 L 2 10 L 6 8 L 4 4 L 8 6 Z" />
      <path d="M 10 8 L 12 10 L 10 12 L 8 10 Z" />
    </svg>
  );
}

export function BlackworkDivider({ variant = 'floret' }: { variant?: 'floret' | 'band' | 'lattice' }) {
  return (
    <div className="bw-divider" aria-hidden="true">
      <span className="bw-divider-line" />
      {variant === 'floret' && (
        <svg
          width="116"
          height="18"
          viewBox="0 0 116 18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.05"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          {/* Left eyelet sprig */}
          <path d="M 2 9 L 12 9" />
          <path d="M 14 7 L 16 9 L 14 11 L 12 9 Z" />
          <path d="M 16 9 L 26 9" />
          {/* Left diamond */}
          <path d="M 26 9 L 32 3 L 38 9 L 32 15 Z" />
          <path d="M 32 7 L 34 9 L 32 11 L 30 9 Z" />
          <path d="M 38 9 L 47 9" />
          {/* Center Holbein quatrefoil */}
          <path d="M 58 7 L 60 9 L 58 11 L 56 9 Z" />
          <path d="M 58 7 L 56 4 L 58 1.5 L 60 4 Z" />
          <path d="M 58 11 L 60 14 L 58 16.5 L 56 14 Z" />
          <path d="M 56 9 L 52 7 L 48 9 L 52 11 Z" />
          <path d="M 60 9 L 64 7 L 68 9 L 64 11 Z" />
          {/* Right diamond */}
          <path d="M 69 9 L 78 9" />
          <path d="M 78 9 L 84 3 L 90 9 L 84 15 Z" />
          <path d="M 84 7 L 86 9 L 84 11 L 82 9 Z" />
          {/* Right eyelet sprig */}
          <path d="M 90 9 L 100 9" />
          <path d="M 102 7 L 104 9 L 102 11 L 100 9 Z" />
          <path d="M 104 9 L 114 9" />
        </svg>
      )}
      {variant === 'band' && (
        <svg
          width="124"
          height="18"
          viewBox="0 0 124 18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.05"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          {/* Running bead-and-star collar band */}
          <path d="M 2 9 L 12 9" />
          <path d="M 12 9 L 15 6 L 19 6 L 22 9 L 19 12 L 15 12 Z" />
          <path d="M 22 9 L 30 9" />
          <path d="M 38 3 L 40 6.5 L 44 5 L 41.5 9 L 44 13 L 40 11.5 L 38 15 L 36 11.5 L 32 13 L 34.5 9 L 32 5 L 36 6.5 Z" />
          <path d="M 46 9 L 54 9" />
          <path d="M 54 9 L 58 5 L 66 5 L 70 9 L 66 13 L 58 13 Z" />
          <path d="M 62 7.5 L 63.5 9 L 62 10.5 L 60.5 9 Z" />
          <path d="M 70 9 L 78 9" />
          <path d="M 86 3 L 88 6.5 L 92 5 L 89.5 9 L 92 13 L 88 11.5 L 86 15 L 84 11.5 L 80 13 L 82.5 9 L 80 5 L 84 6.5 Z" />
          <path d="M 94 9 L 102 9" />
          <path d="M 102 9 L 105 6 L 109 6 L 112 9 L 109 12 L 105 12 Z" />
          <path d="M 112 9 L 122 9" />
        </svg>
      )}
      {variant === 'lattice' && (
        <svg
          width="96"
          height="16"
          viewBox="0 0 96 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.05"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          {/* Stepped Holbein diamond trellis */}
          <path d="M 2 8 L 12 8 L 20 2 L 28 8 L 36 2 L 44 8 L 52 2 L 60 8 L 68 2 L 76 8 L 84 8" />
          <path d="M 12 8 L 20 14 L 28 8 L 36 14 L 44 8 L 52 14 L 60 8 L 68 14 L 76 8" />
          <path d="M 20 6 L 22 8 L 20 10 L 18 8 Z" />
          <path d="M 36 6 L 38 8 L 36 10 L 34 8 Z" />
          <path d="M 52 6 L 54 8 L 52 10 L 50 8 Z" />
          <path d="M 68 6 L 70 8 L 68 10 L 66 8 Z" />
          <path d="M 86 6 L 88 8 L 86 10 L 84 8 Z" />
          <path d="M 88 8 L 94 8" />
        </svg>
      )}
      <span className="bw-divider-line" />
    </div>
  );
}

export function BlackworkPageHeader({
  title,
  meta,
  action,
}: {
  title: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="page-header-row">
        <h1 className="page-title">{title}</h1>
        {action ?? (meta && <p className="page-meta">{meta}</p>)}
      </div>
      <div className="bw-header-rule" aria-hidden="true">
        <svg width="26" height="10" viewBox="0 0 26 10" fill="none" stroke="currentColor" strokeWidth="1.05">
          <path d="M 1 5 L 5 1 L 9 5 L 5 9 Z" />
          <path d="M 9 5 L 17 5" />
          <path d="M 19 3 L 21 5 L 19 7 L 17 5 Z" />
          <path d="M 21 5 L 25 5" />
        </svg>
        <span className="bw-header-rule-line" />
        <BlackworkStar size={12} />
        <span className="bw-header-rule-line" />
        <svg
          width="26"
          height="10"
          viewBox="0 0 26 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.05"
          style={{ transform: 'scaleX(-1)' }}
        >
          <path d="M 1 5 L 5 1 L 9 5 L 5 9 Z" />
          <path d="M 9 5 L 17 5" />
          <path d="M 19 3 L 21 5 L 19 7 L 17 5 Z" />
          <path d="M 21 5 L 25 5" />
        </svg>
      </div>
    </header>
  );
}

/* ============================================================================
 * Illuminated Blackwork Sampler — Side Margin Embroidery
 *
 * Merges three craft layers onto a single shared 14px counted-thread weave:
 *   1. Whisper Woven Light Selvedge: slender 1–2 column hairline micro-weave
 *      tucked against the viewport edge with automatic clearance around hero
 *      motifs, responding gently to an oblique scroll-driven focal light wave.
 *   2. Living Needle Spine: continuous double-running Holbein vine stitched
 *      via critically damped spring scroll physics over a faint basting guide,
 *      with a quiet burnished goldwork needle-eye glint at the active frontier.
 *   3. Refined Elizabethan Hero Motifs: curated, non-overlapping Tudor
 *      quatrefoils, 8-point stars, 45° sprigs, and detached eyelets that
 *      stitch sequentially as the needle passes and catch warm goldwork sheen
 *      under the passing light wave (zero balloon scaling or parallax clutter).
 * ============================================================================ */

const WEAVE_PITCH = 14;
const CONTENT_MAX_WIDTH = 1050;
const MIN_SAFE_GUTTER = 48;
const MAX_MARGIN_WIDTH = 148;
const SELVEDGE_WEIGHT = 0.28;

type Side = 'left' | 'right';
type HeroKind = 'quatrefoil' | 'star' | 'sprig' | 'eyelet';

interface HeroSpec {
  frac: number;
  kind: HeroKind;
  colOff: number;
  size: number;
}

interface ResolvedHero extends HeroSpec {
  cx: number;
  y: number;
  r: number;
  spinePt: [number, number] | undefined;
}

interface ZornPalette {
  motif: string;
  motifDeep: string;
  gold: string;
  alphaBoost: number;
}

const LEFT_HERO_PLAN: HeroSpec[] = [
  { frac: 0.13, kind: 'quatrefoil', colOff: 1.5, size: 18 },
  { frac: 0.29, kind: 'sprig', colOff: 2.3, size: 10 },
  { frac: 0.45, kind: 'star', colOff: 1.1, size: 12.5 },
  { frac: 0.62, kind: 'quatrefoil', colOff: 1.6, size: 19.5 },
  { frac: 0.78, kind: 'eyelet', colOff: 2.8, size: 6.5 },
  { frac: 0.9, kind: 'quatrefoil', colOff: 1.3, size: 17 },
];

const RIGHT_HERO_PLAN: HeroSpec[] = [
  { frac: 0.18, kind: 'star', colOff: 1.2, size: 12.5 },
  { frac: 0.34, kind: 'quatrefoil', colOff: 1.5, size: 19 },
  { frac: 0.5, kind: 'eyelet', colOff: 2.8, size: 6.5 },
  { frac: 0.65, kind: 'sprig', colOff: 2.2, size: 10 },
  { frac: 0.79, kind: 'quatrefoil', colOff: 1.4, size: 18 },
  { frac: 0.92, kind: 'star', colOff: 1.2, size: 12 },
];

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - (1 - c) ** 3;
}

function readZornPalette(): ZornPalette {
  const root = document.documentElement;
  const isDark = root.getAttribute('data-theme') === 'dark';
  const cs = window.getComputedStyle(root);
  const motif = cs.getPropertyValue('--motif-ink').trim() || (isDark ? '#8f8474' : '#6e5e4d');
  const motifDeep =
    cs.getPropertyValue('--motif-ink-deep').trim() || (isDark ? '#b8ad9b' : '#463a2e');
  const gold = cs.getPropertyValue('--chart-gold').trim() || (isDark ? '#d9a952' : '#b58534');
  return {
    motif,
    motifDeep,
    gold,
    alphaBoost: isDark ? 0.74 : 1.0,
  };
}

function diamondPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
}

function drawPolyProgress(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  progress: number,
): [number, number] | null {
  if (progress <= 0 || pts.length < 2) return null;
  let total = 0;
  const segs: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(len);
    total += len;
  }
  let rem = total * Math.min(1, progress);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  let tip: [number, number] = pts[0];
  for (let i = 0; i < segs.length; i++) {
    if (rem <= 0) break;
    const p0 = pts[i];
    const p1 = pts[i + 1];
    if (rem >= segs[i]) {
      ctx.lineTo(p1[0], p1[1]);
      tip = p1;
      rem -= segs[i];
    } else {
      const ratio = rem / segs[i];
      const nx = p0[0] + (p1[0] - p0[0]) * ratio;
      const ny = p0[1] + (p1[1] - p0[1]) * ratio;
      ctx.lineTo(nx, ny);
      tip = [nx, ny];
      rem = 0;
    }
  }
  ctx.stroke();
  return tip;
}

function drawElizabethanQuatrefoil(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  stitchProg: number,
  lightE: number,
  pal: ZornPalette,
) {
  if (stitchProg <= 0) return;

  const petals: [number, number][][] = [
    [
      [0, -r * 0.24],
      [-r * 0.36, -r * 0.54],
      [-r * 0.36, -r * 0.78],
      [0, -r],
      [r * 0.36, -r * 0.78],
      [r * 0.36, -r * 0.54],
      [0, -r * 0.24],
    ],
    [
      [0, r * 0.24],
      [r * 0.36, r * 0.54],
      [r * 0.36, r * 0.78],
      [0, r],
      [-r * 0.36, r * 0.78],
      [-r * 0.36, r * 0.54],
      [0, r * 0.24],
    ],
    [
      [-r * 0.24, 0],
      [-r * 0.54, -r * 0.36],
      [-r * 0.78, -r * 0.36],
      [-r, 0],
      [-r * 0.78, r * 0.36],
      [-r * 0.54, r * 0.36],
      [-r * 0.24, 0],
    ],
    [
      [r * 0.24, 0],
      [r * 0.54, -r * 0.36],
      [r * 0.78, -r * 0.36],
      [r, 0],
      [r * 0.78, r * 0.36],
      [r * 0.54, r * 0.36],
      [r * 0.24, 0],
    ],
  ];

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  // 1. Center diamond
  ctx.strokeStyle = pal.motifDeep;
  ctx.lineWidth = 1.05;
  ctx.globalAlpha = Math.min(0.92, (0.56 + lightE * 0.34) * pal.alphaBoost);
  const cR = r * 0.24;
  drawPolyProgress(
    ctx,
    [
      [0, -cR],
      [cR, 0],
      [0, cR],
      [-cR, 0],
      [0, -cR],
    ],
    Math.min(1, stitchProg * 2.5),
  );

  // 2. Stepped cardinal Tudor petals
  const petalP = Math.max(0, (stitchProg - 0.14) / 0.62);
  if (petalP > 0) {
    ctx.strokeStyle = lightE > 0.65 ? pal.motifDeep : pal.motif;
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = Math.min(0.9, (0.5 + lightE * 0.38) * pal.alphaBoost);
    petals.forEach((pts, idx) => {
      const lp = Math.max(0, Math.min(1, (petalP - idx * 0.08) / 0.75));
      drawPolyProgress(ctx, pts, lp);
    });
  }

  // 3. Inner Holbein diaper ticks & 45-degree diagonal eyelet sprigs
  const shadeP = Math.max(0, (stitchProg - 0.55) / 0.45);
  if (shadeP > 0) {
    const se = easeOutCubic(shadeP);
    ctx.strokeStyle = lightE > 0.5 ? pal.gold : pal.motif;
    ctx.lineWidth = 0.85;
    ctx.globalAlpha = Math.min(0.85, (0.28 + lightE * 0.5) * se * pal.alphaBoost);
    const d = r * 0.64;
    const t = r * 0.14 * se;
    const petalCenters: [number, number][] = [
      [0, -d],
      [0, d],
      [-d, 0],
      [d, 0],
    ];
    for (const [px, py] of petalCenters) {
      diamondPath(ctx, px, py, t);
      ctx.stroke();
    }

    const stemStart = r * 0.32;
    const stemEnd = r * 0.76;
    const dirs: [number, number][] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    ctx.strokeStyle = pal.motifDeep;
    ctx.globalAlpha = Math.min(0.82, (0.35 + lightE * 0.35) * se * pal.alphaBoost);
    for (const [dx, dy] of dirs) {
      drawPolyProgress(
        ctx,
        [
          [dx * stemStart, dy * stemStart],
          [dx * stemEnd, dy * stemEnd],
        ],
        se,
      );
      if (se > 0.7) {
        const ks = 2.1;
        ctx.strokeRect(
          dx * (stemEnd + 1.5) - ks * 0.5,
          dy * (stemEnd + 1.5) - ks * 0.5,
          ks,
          ks,
        );
      }
    }
  }

  // 4. Burnished Goldwork center jewel catching the passing light wave
  if (stitchProg > 0.62) {
    const gProg = easeOutCubic((stitchProg - 0.62) / 0.38);
    const sheen = 0.35 + lightE * 0.65;
    ctx.fillStyle = pal.gold;
    ctx.strokeStyle = pal.gold;
    ctx.globalAlpha = gProg * sheen;
    diamondPath(ctx, 0, 0, (2.2 + lightE * 1.4) * gProg);
    ctx.fill();
    if (lightE > 0.42) {
      ctx.globalAlpha = gProg * ((lightE - 0.42) / 0.58) * 0.72;
      ctx.lineWidth = 0.9;
      diamondPath(ctx, 0, 0, r * 0.36);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawTudorStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  stitchProg: number,
  lightE: number,
  pal: ZornPalette,
) {
  if (stitchProg <= 0) return;
  const e = easeOutCubic(stitchProg);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  const m = r * 0.4;
  const starPts: [number, number][] = [
    [0, -r],
    [m * 0.6, -m],
    [r * 0.75, -r * 0.75],
    [m, -m * 0.6],
    [r, 0],
    [m, m * 0.6],
    [r * 0.75, r * 0.75],
    [m * 0.6, m],
    [0, r],
    [-m * 0.6, m],
    [-r * 0.75, r * 0.75],
    [-m, m * 0.6],
    [-r, 0],
    [-m, -m * 0.6],
    [-r * 0.75, -r * 0.75],
    [-m * 0.6, -m],
    [0, -r],
  ];
  ctx.strokeStyle = lightE > 0.55 ? pal.motifDeep : pal.motif;
  ctx.lineWidth = 1.02;
  ctx.globalAlpha = Math.min(0.9, (0.48 + lightE * 0.4) * pal.alphaBoost);
  drawPolyProgress(ctx, starPts, e);

  if (stitchProg > 0.55) {
    const g = easeOutCubic((stitchProg - 0.55) / 0.45);
    ctx.fillStyle = pal.gold;
    ctx.globalAlpha = g * (0.35 + lightE * 0.65);
    diamondPath(ctx, 0, 0, (1.8 + lightE * 1.2) * g);
    ctx.fill();
  }
  ctx.restore();
}

function drawDiagonalSprig(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  stitchProg: number,
  lightE: number,
  pal: ZornPalette,
) {
  if (stitchProg <= 0) return;
  const e = easeOutCubic(stitchProg);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'square';

  ctx.strokeStyle = lightE > 0.6 ? pal.gold : pal.motifDeep;
  ctx.lineWidth = 0.96;
  ctx.globalAlpha = Math.min(0.84, (0.4 + lightE * 0.44) * pal.alphaBoost);

  diamondPath(ctx, 0, 0, 3.2 * e);
  ctx.stroke();

  const dirs: [number, number][] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (const [dx, dy] of dirs) {
    drawPolyProgress(
      ctx,
      [
        [dx * 3.5, dy * 3.5],
        [dx * r, dy * r],
      ],
      e,
    );
    if (e > 0.75) {
      const ks = 2.6;
      ctx.strokeRect(dx * (r + 1.5) - ks * 0.5, dy * (r + 1.5) - ks * 0.5, ks, ks);
    }
  }
  ctx.restore();
}

function drawDetachedEyelet(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  stitchProg: number,
  lightE: number,
  pal: ZornPalette,
) {
  if (stitchProg <= 0) return;
  const e = easeOutCubic(stitchProg);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'square';
  ctx.strokeStyle = lightE > 0.55 ? pal.gold : pal.motif;
  ctx.lineWidth = 0.95;
  ctx.globalAlpha = Math.min(0.85, (0.34 + lightE * 0.5) * e * pal.alphaBoost);
  diamondPath(ctx, 0, 0, 6.5 * e);
  ctx.stroke();
  ctx.fillStyle = pal.gold;
  ctx.globalAlpha = (0.3 + lightE * 0.7) * e;
  diamondPath(ctx, 0, 0, 2.0 * e);
  ctx.fill();
  ctx.restore();
}

function renderSamplerMargin(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  side: Side,
  p: number,
  vel: number,
  pointerSide: Side | null,
  pointerY: number,
  pal: ZornPalette,
) {
  ctx.clearRect(0, 0, w, h);
  if (w < MIN_SAFE_GUTTER || h < 120) return;

  const isLeft = side === 'left';
  const dir = isLeft ? 1 : -1;
  const topPad = 18;
  const botPad = 18;
  const stitchP = 0.14 + p * 0.86;
  const needleY = topPad + stitchP * (h - topPad - botPad);
  const focalY = (0.14 + p * 0.74) * h;
  const velBoost = Math.min(0.36, Math.abs(vel) * 0.012);

  const cols = Math.min(8, Math.max(3, Math.floor((w - 8) / WEAVE_PITCH)));
  const rows = Math.floor((h - topPad - botPad) / WEAVE_PITCH);
  const baseCol = Math.min(cols - 1.6, w < 78 ? 1.25 : 1.85);
  const compactScale = w < 86 ? 0.78 : 1.0;

  const computeLightEnergy = (y: number, colDist: number) => {
    const oblique = y - focalY + colDist * 11 * dir;
    const scrollWave = Math.exp(-(oblique * oblique) / (2 * 84 * 84));
    let hoverGlow = 0;
    if (pointerSide === side && pointerY >= 0) {
      const dy = y - pointerY;
      hoverGlow = Math.exp(-(dy * dy) / (2 * 60 * 60)) * 0.7;
    }
    return Math.min(1, scrollWave * (0.86 + velBoost) + hoverGlow);
  };

  // Precompute continuous Holbein spine locked to the 14px counted-thread weave
  const spinePts: [number, number][] = [];
  const phaseShift = isLeft ? 0 : 3;
  for (let r = 0; r <= rows; r++) {
    const y = topPad + r * WEAVE_PITCH;
    const mod = (r + phaseShift) % 10;
    let dc = 0;
    if (mod === 2 || mod === 3) dc = 0.85;
    else if (mod === 7 || mod === 8) dc = -0.45;
    const c = Math.max(0.7, baseCol + dc);
    const x = isLeft ? 10 + c * WEAVE_PITCH : w - 10 - c * WEAVE_PITCH;
    spinePts.push([x, y]);
  }

  // Precompute curated Elizabethan hero motifs so selvedge clears cleanly around them
  const rawPlan = isLeft ? LEFT_HERO_PLAN : RIGHT_HERO_PLAN;
  const heroItems: ResolvedHero[] = rawPlan
    .filter((item) => !(item.kind === 'eyelet' && w < 86))
    .map((item) => {
      const rowIdx = Math.round(item.frac * rows);
      const y = topPad + rowIdx * WEAVE_PITCH;
      const spinePt = spinePts[Math.min(spinePts.length - 1, Math.max(0, rowIdx))];
      const maxReachX = isLeft ? w - 22 : 22;
      let cx = isLeft
        ? Math.min(maxReachX, 10 + (baseCol + item.colOff) * WEAVE_PITCH)
        : Math.max(maxReachX, w - 10 - (baseCol + item.colOff) * WEAVE_PITCH);
      cx = Math.round(cx / 7) * 7;
      const r = item.size * compactScale;
      return { ...item, y, cx, r, spinePt };
    });

  // 1. Whisper Woven Light Selvedge — slender 1–2 columns along far outer edge
  ctx.save();
  ctx.lineCap = 'square';
  const maxSelvedgeCols = Math.min(cols - 2, 1.0 + SELVEDGE_WEIGHT * 1.45);
  const selvedgeGain = 0.35 + SELVEDGE_WEIGHT * 0.95;

  for (let r = 0; r <= rows; r++) {
    const y = topPad + r * WEAVE_PITCH;
    const scallop =
      maxSelvedgeCols * 0.62 +
      Math.sin(r * 0.32 + (isLeft ? 0 : 2.1)) * (maxSelvedgeCols * 0.34);
    const isWorked = y <= needleY + 14;

    for (let c = 0; c <= Math.ceil(maxSelvedgeCols); c++) {
      if (c > scallop) continue;
      const x = isLeft ? 8 + c * WEAVE_PITCH : w - 8 - c * WEAVE_PITCH;

      let clearFactor = 1.0;
      for (const hm of heroItems) {
        const dist = Math.hypot(x - hm.cx, y - hm.y);
        const excl = hm.r + 13;
        if (dist < excl) {
          clearFactor = Math.min(clearFactor, Math.max(0, (dist - hm.r * 0.75) / 14));
        }
      }
      if (clearFactor <= 0.06) continue;

      const edgeFade = Math.max(0, 1 - c / (scallop + 0.65)) ** 1.5;
      const lightE = computeLightEnergy(y, c);
      const half = WEAVE_PITCH * 0.25;

      if (!isWorked) {
        ctx.strokeStyle = pal.motif;
        ctx.globalAlpha = (0.03 + edgeFade * 0.03) * selvedgeGain * clearFactor * pal.alphaBoost;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(x - 1.5, y);
        ctx.lineTo(x + 1.5, y);
        ctx.stroke();
        continue;
      }

      const baseA = 0.055 + edgeFade * 0.085 + lightE * 0.22;
      const alpha = Math.min(0.46, baseA * selvedgeGain * clearFactor * pal.alphaBoost);
      const warmHint = c === 0 && lightE > 0.78;
      ctx.strokeStyle = warmHint ? pal.gold : lightE > 0.5 ? pal.motifDeep : pal.motif;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lightE > 0.58 ? 0.8 : 0.65;

      if (lightE < 0.38) {
        ctx.beginPath();
        if ((r + c) % 2 === 0) {
          ctx.moveTo(x - half * 0.7, y);
          ctx.lineTo(x + half * 0.7, y);
        } else {
          ctx.moveTo(x, y - half * 0.7);
          ctx.lineTo(x, y + half * 0.7);
        }
        ctx.stroke();
      } else if (lightE < 0.72) {
        const s = half * 0.72;
        ctx.beginPath();
        ctx.moveTo(x - s, y - s);
        ctx.lineTo(x + s, y + s);
        ctx.moveTo(x + s, y - s);
        ctx.lineTo(x - s, y + s);
        ctx.stroke();
      } else {
        diamondPath(ctx, x, y, half * 0.92);
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // 2. Living Needle Spine (double-running Holbein vine + quiet basting guide)
  ctx.save();
  ctx.strokeStyle = pal.motif;
  ctx.globalAlpha = 0.095 * pal.alphaBoost;
  ctx.lineWidth = 0.8;
  ctx.setLineDash([2, 5]);
  ctx.beginPath();
  spinePts.forEach((pt, idx) =>
    idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]),
  );
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = pal.motifDeep;
  ctx.globalAlpha = Math.min(0.9, 0.72 * pal.alphaBoost);
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  const tip = drawPolyProgress(ctx, spinePts, stitchP);

  ctx.strokeStyle = pal.motif;
  ctx.globalAlpha = Math.min(0.52, 0.28 * pal.alphaBoost);
  ctx.lineWidth = 0.75;
  ctx.setLineDash([2.5, 4]);
  drawPolyProgress(
    ctx,
    spinePts.map(([x, y]) => [x - dir * 3.2, y]),
    Math.max(0, stitchP - 0.025),
  );
  ctx.setLineDash([]);

  // Burnished Goldwork needle-eye glint at the active frontier
  if (tip && stitchP < 0.992) {
    const activeGlow = Math.min(1, 0.74 + Math.abs(vel) * 0.014);
    ctx.strokeStyle = pal.gold;
    ctx.fillStyle = pal.gold;
    ctx.globalAlpha = activeGlow;
    ctx.lineWidth = 1.0;
    diamondPath(ctx, tip[0], tip[1], 3.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tip[0], tip[1], 1.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Curated Elizabethan Hero Motifs
  for (const item of heroItems) {
    const { cx, y, r, spinePt } = item;
    const lightE = computeLightEnergy(y, item.colOff + 1);
    const localStitch = (stitchP - item.frac + 0.03) / 0.14;

    if (localStitch <= 0.15) {
      ctx.save();
      ctx.strokeStyle = pal.motif;
      ctx.globalAlpha = 0.075 * pal.alphaBoost;
      ctx.lineWidth = 0.75;
      ctx.setLineDash([2, 4]);
      diamondPath(ctx, cx, y, r * 0.65);
      ctx.stroke();
      ctx.restore();
    }

    if (localStitch <= 0) continue;

    if (item.kind !== 'eyelet' && spinePt) {
      ctx.save();
      ctx.strokeStyle = pal.motifDeep;
      ctx.globalAlpha = Math.min(0.82, (0.42 + lightE * 0.34) * pal.alphaBoost);
      ctx.lineWidth = 0.95;
      drawPolyProgress(ctx, [spinePt, [cx, y]], Math.min(1, localStitch * 2.2));
      ctx.restore();
    }

    const motifP = Math.max(0, Math.min(1, (localStitch - 0.12) / 0.88));
    if (item.kind === 'quatrefoil') {
      drawElizabethanQuatrefoil(ctx, cx, y, r, motifP, lightE, pal);
    } else if (item.kind === 'star') {
      drawTudorStar(ctx, cx, y, r, motifP, lightE, pal);
    } else if (item.kind === 'sprig') {
      drawDiagonalSprig(ctx, cx, y, r, motifP, lightE, pal);
    } else {
      drawDetachedEyelet(ctx, cx, y, motifP, lightE, pal);
    }
  }
}

export function BlackworkSideMotifs() {
  const leftCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const leftCanvas = leftCanvasRef.current;
    const rightCanvas = rightCanvasRef.current;
    if (!leftCanvas || !rightCanvas) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const readScrollProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 100) return 0.88;
      return Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    let palette = readZornPalette();
    let marginW = 0;
    let viewH = window.innerHeight;
    let targetP = reducedMotion ? 1 : readScrollProgress();
    let smoothP = reducedMotion ? 1 : Math.min(targetP, 0.16);
    let smoothV = 0;
    let rawVel = 0;
    let pointerSide: Side | null = null;
    let pointerY = -1;
    let rafId: number | null = null;
    let lastTs = performance.now();

    const sizeCanvases = () => {
      viewH = window.innerHeight;
      const gutter = Math.floor((window.innerWidth - CONTENT_MAX_WIDTH) / 2) - 8;
      marginW = gutter >= MIN_SAFE_GUTTER ? Math.min(MAX_MARGIN_WIDTH, gutter) : 0;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const canvas of [leftCanvas, rightCanvas]) {
        canvas.style.width = `${marginW}px`;
        canvas.style.height = `${viewH}px`;
        const bw = Math.max(1, Math.round(marginW * dpr));
        const bh = Math.max(1, Math.round(viewH * dpr));
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    const drawFrame = () => {
      const ctxL = leftCanvas.getContext('2d');
      const ctxR = rightCanvas.getContext('2d');
      if (ctxL) {
        renderSamplerMargin(ctxL, marginW, viewH, 'left', smoothP, rawVel, pointerSide, pointerY, palette);
      }
      if (ctxR) {
        renderSamplerMargin(ctxR, marginW, viewH, 'right', smoothP, rawVel, pointerSide, pointerY, palette);
      }
    };

    const step = (now: number) => {
      rafId = null;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (reducedMotion) {
        smoothP = 1;
        smoothV = 0;
        rawVel = 0;
        drawFrame();
        return;
      }

      // Critically damped spring follower for smooth needle progression
      const kP = 92;
      const dP = 19.2;
      const acc = (targetP - smoothP) * kP - smoothV * dP;
      smoothV += acc * dt;
      smoothP += smoothV * dt;
      rawVel *= 0.04 ** dt;

      drawFrame();

      // Continue running only until spring + velocity settle cleanly (0% idle CPU)
      const unsettled =
        Math.abs(targetP - smoothP) > 0.0004 ||
        Math.abs(smoothV) > 0.001 ||
        Math.abs(rawVel) > 0.08;
      if (unsettled) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const schedule = () => {
      if (rafId === null) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(step);
      }
    };

    const onScroll = () => {
      if (reducedMotion) return;
      const next = readScrollProgress();
      rawVel = (next - targetP) * 210;
      targetP = next;
      schedule();
    };

    const onResize = () => {
      sizeCanvases();
      if (!reducedMotion) {
        targetP = readScrollProgress();
      }
      schedule();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || marginW < MIN_SAFE_GUTTER) return;
      const hitZone = marginW + 40;
      const nextSide: Side | null =
        e.clientX <= hitZone
          ? 'left'
          : e.clientX >= window.innerWidth - hitZone
            ? 'right'
            : null;
      if (nextSide !== null) {
        pointerSide = nextSide;
        pointerY = e.clientY;
        schedule();
      } else if (pointerSide !== null) {
        pointerSide = null;
        pointerY = -1;
        schedule();
      }
    };

    const onPointerLeave = () => {
      if (pointerSide !== null) {
        pointerSide = null;
        pointerY = -1;
        schedule();
      }
    };

    // Sync live palette whenever Light/Dark theme toggles
    const themeObserver = new MutationObserver(() => {
      palette = readZornPalette();
      schedule();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    // Recalculate scroll progress when switching between views of different heights
    const bodyResizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (!reducedMotion) {
              targetP = readScrollProgress();
            }
            schedule();
          })
        : null;
    bodyResizeObserver?.observe(document.body);

    sizeCanvases();
    schedule();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      themeObserver.disconnect();
      bodyResizeObserver?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="bw-side-motifs" aria-hidden="true">
      <canvas ref={leftCanvasRef} className="bw-side-motif bw-side-left" />
      <canvas ref={rightCanvasRef} className="bw-side-motif bw-side-right" />
    </div>
  );
}
