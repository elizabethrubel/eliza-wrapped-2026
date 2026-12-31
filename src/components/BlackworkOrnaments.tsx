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
 * Dynamic 4-Layer Parallax Elizabethan Blackwork Side Motifs
 *
 * Strictly zero rotation — every stitch stays locked to the authentic
 * orthogonal + 45° Holbein counted-thread linen grid while dynamically
 * changing size and geometry as you scroll:
 *
 *   Layer 1 (0.05× scroll) — Deep Ground Trellis:
 *     Faint large-scale diamond loom lattice resting behind the motifs.
 *   Layer 2 (0.12× scroll) — Outer Dense Blackwork Band:
 *     Heavy shaded edge florets whose inner lozenges & cross-hatches gently
 *     expand and contract in density as you scroll.
 *   Layer 3 (0.22× scroll) — Mid-Band Morphing Florets & Extending Sprigs:
 *     Medium florets whose cardinal petals bloom outward while nested inner
 *     diamonds morph into 8-point stars, plus diagonal X-sprigs that physically
 *     extend/retract and stitch/unstitch along the 45° grid.
 *   Layer 4 (0.34× scroll) — Foreground Solitary Florets & Eyelets:
 *     Detached inner motifs gliding fastest across the 3 slower planes,
 *     morphing cleanly from compact diamond seeds → blooming quatrefoils with
 *     extending eyelet stems and a scaling Burnished Goldwork center jewel.
 * ============================================================================ */

const PITCH = 42;
const TILE_ROWS = 24;
const TILE_H = PITCH * TILE_ROWS; // 1008px seamless vertical repeat
const TILE_W = 310;

type StitchKind = 'dense' | 'medium' | 'light' | 'sprig';
type ArmDir = 'nw' | 'ne' | 'sw' | 'se';

interface MotifNode {
  c: number;
  r: number;
  kind: StitchKind;
  arms?: ArmDir[];
}

// Left edge organic embroidery map (c = 0 is the far left viewport edge)
const LEFT_MOTIF_NODES: MotifNode[] = [
  { c: 0, r: 0, kind: 'dense' },
  { c: 1, r: 1, kind: 'medium' },
  { c: 2, r: 0, kind: 'sprig', arms: ['nw', 'ne', 'sw', 'se'] },
  { c: 3, r: 1, kind: 'sprig', arms: ['nw', 'sw'] },
  { c: 0, r: 2, kind: 'dense' },
  { c: 2, r: 2, kind: 'medium' },

  { c: 1, r: 3, kind: 'dense' },
  { c: 0, r: 4, kind: 'dense' },
  { c: 2, r: 4, kind: 'dense' },
  { c: 3, r: 3, kind: 'light' },
  { c: 1, r: 5, kind: 'dense' },
  { c: 3, r: 5, kind: 'medium' },
  { c: 0, r: 6, kind: 'dense' },
  { c: 2, r: 6, kind: 'dense' },
  { c: 4, r: 6, kind: 'light' },
  { c: 1, r: 7, kind: 'dense' },
  { c: 3, r: 7, kind: 'medium' },
  { c: 0, r: 8, kind: 'dense' },
  { c: 2, r: 8, kind: 'medium' },

  { c: 1, r: 9, kind: 'medium' },
  { c: 3, r: 9, kind: 'sprig', arms: ['nw', 'sw', 'se'] },
  { c: 0, r: 10, kind: 'medium' },
  { c: 2, r: 10, kind: 'sprig', arms: ['nw', 'ne', 'sw', 'se'] },
  { c: 4, r: 10, kind: 'sprig', arms: ['nw', 'ne', 'sw', 'se'] },
  { c: 1, r: 11, kind: 'sprig', arms: ['nw', 'ne', 'sw', 'se'] },
  { c: 3, r: 11, kind: 'sprig', arms: ['nw', 'ne', 'sw', 'se'] },
  { c: 0, r: 12, kind: 'medium' },
  { c: 2, r: 12, kind: 'sprig', arms: ['nw', 'ne', 'sw'] },

  { c: 1, r: 13, kind: 'dense' },
  { c: 0, r: 14, kind: 'dense' },
  { c: 2, r: 14, kind: 'medium' },
  { c: 1, r: 15, kind: 'dense' },
  { c: 3, r: 15, kind: 'light' },
  { c: 0, r: 16, kind: 'dense' },
  { c: 2, r: 16, kind: 'medium' },
  { c: 1, r: 17, kind: 'medium' },
  { c: 0, r: 18, kind: 'dense' },
  { c: 4, r: 18, kind: 'light' },

  { c: 2, r: 18, kind: 'sprig', arms: ['nw', 'sw', 'se'] },
  { c: 1, r: 19, kind: 'sprig', arms: ['nw', 'ne', 'sw', 'se'] },
  { c: 0, r: 20, kind: 'dense' },
  { c: 2, r: 20, kind: 'medium' },
  { c: 5, r: 21, kind: 'light' },
  { c: 1, r: 21, kind: 'dense' },
  { c: 0, r: 22, kind: 'dense' },
  { c: 2, r: 22, kind: 'medium' },
  { c: 1, r: 23, kind: 'dense' },
  { c: 3, r: 23, kind: 'sprig', arms: ['nw', 'sw'] },
];

// Right edge organic embroidery map (distinct asymmetric composition; c = 0 sits at right viewport edge)
const RIGHT_MOTIF_NODES: MotifNode[] = [
  { c: 0, r: 0, kind: 'dense' },
  { c: 2, r: 0, kind: 'sprig', arms: ['ne', 'se', 'sw'] },
  { c: 1, r: 1, kind: 'dense' },
  { c: 0, r: 2, kind: 'dense' },
  { c: 2, r: 2, kind: 'medium' },
  { c: 1, r: 3, kind: 'dense' },
  { c: 3, r: 3, kind: 'medium' },
  { c: 0, r: 4, kind: 'dense' },
  { c: 2, r: 4, kind: 'medium' },
  { c: 1, r: 5, kind: 'medium' },
  { c: 3, r: 5, kind: 'light' },
  { c: 0, r: 6, kind: 'dense' },
  { c: 2, r: 6, kind: 'sprig', arms: ['ne', 'nw', 'se'] },

  { c: 1, r: 7, kind: 'medium' },
  { c: 0, r: 8, kind: 'medium' },
  { c: 5, r: 8, kind: 'light' },
  { c: 1, r: 9, kind: 'sprig', arms: ['nw', 'ne', 'sw', 'se'] },
  { c: 3, r: 9, kind: 'light' },
  { c: 0, r: 10, kind: 'dense' },
  { c: 2, r: 10, kind: 'medium' },

  { c: 1, r: 11, kind: 'dense' },
  { c: 3, r: 11, kind: 'medium' },
  { c: 0, r: 12, kind: 'dense' },
  { c: 2, r: 12, kind: 'dense' },
  { c: 4, r: 12, kind: 'light' },
  { c: 1, r: 13, kind: 'dense' },
  { c: 3, r: 13, kind: 'medium' },
  { c: 0, r: 14, kind: 'dense' },
  { c: 2, r: 14, kind: 'dense' },
  { c: 4, r: 14, kind: 'medium' },
  { c: 1, r: 15, kind: 'dense' },
  { c: 3, r: 15, kind: 'dense' },
  { c: 0, r: 16, kind: 'dense' },
  { c: 2, r: 16, kind: 'dense' },
  { c: 4, r: 16, kind: 'light' },
  { c: 1, r: 17, kind: 'dense' },
  { c: 3, r: 17, kind: 'medium' },

  { c: 0, r: 18, kind: 'dense' },
  { c: 2, r: 18, kind: 'sprig', arms: ['nw', 'ne', 'sw', 'se'] },
  { c: 4, r: 18, kind: 'sprig', arms: ['ne', 'se', 'nw'] },
  { c: 1, r: 19, kind: 'medium' },
  { c: 3, r: 19, kind: 'sprig', arms: ['nw', 'ne', 'sw', 'se'] },
  { c: 0, r: 20, kind: 'dense' },
  { c: 2, r: 20, kind: 'medium' },
  { c: 1, r: 21, kind: 'dense' },
  { c: 3, r: 21, kind: 'light' },
  { c: 0, r: 22, kind: 'dense' },
  { c: 2, r: 22, kind: 'sprig', arms: ['nw', 'ne', 'sw', 'se'] },
  { c: 1, r: 23, kind: 'dense' },
];

// Deep Layer 1: sparse architectural Holbein ground diamonds (subtle slow background loom)
const GROUND_LOOM_NODES: { c: number; r: number; size: number }[] = [
  { c: 1.5, r: 1.5, size: 54 },
  { c: 3.5, r: 4.5, size: 42 },
  { c: 1.5, r: 8.5, size: 58 },
  { c: 4.2, r: 11.5, size: 38 },
  { c: 2.0, r: 15.5, size: 56 },
  { c: 4.5, r: 18.5, size: 40 },
  { c: 1.8, r: 21.8, size: 50 },
];

// Foreground Layer 4 extra delicate diamond eyelets to amplify depth motion
const FOREGROUND_EYELETS: { c: number; r: number }[] = [
  { c: 4.5, r: 2.5 },
  { c: 5.2, r: 9.5 },
  { c: 4.8, r: 14.2 },
  { c: 5.4, r: 19.5 },
];

const QUATREFOIL_PETALS = [
  'M 0 -7 L 7 0 L 0 7 L -7 0 Z',
  'M 0 -7 L -13.5 -17.5 L -13.5 -28.5 L 0 -40.5 L 13.5 -28.5 L 13.5 -17.5 Z',
  'M 0 7 L 13.5 17.5 L 13.5 28.5 L 0 40.5 L -13.5 28.5 L -13.5 17.5 Z',
  'M -7 0 L -17.5 -13.5 L -28.5 -13.5 L -40.5 0 L -28.5 13.5 L -17.5 13.5 Z',
  'M 7 0 L 17.5 -13.5 L 28.5 -13.5 L 40.5 0 L 28.5 13.5 L 17.5 13.5 Z',
].join(' ');

// Individual cardinal petals so they can expand/contract radially along N/S/E/W without rotating
const PETAL_N = 'M 0 -7 L -13.5 -17.5 L -13.5 -28.5 L 0 -40.5 L 13.5 -28.5 L 13.5 -17.5 Z';
const PETAL_S = 'M 0 7 L 13.5 17.5 L 13.5 28.5 L 0 40.5 L -13.5 28.5 L -13.5 17.5 Z';
const PETAL_W = 'M -7 0 L -17.5 -13.5 L -28.5 -13.5 L -40.5 0 L -28.5 13.5 L -17.5 13.5 Z';
const PETAL_E = 'M 7 0 L 17.5 -13.5 L 28.5 -13.5 L 40.5 0 L 28.5 13.5 L 17.5 13.5 Z';

const CENTER_DIAMOND = 'M 0 -7 L 7 0 L 0 7 L -7 0 Z';
const OUTER_LOZENGE = 'M 0 -18 L 18 0 L 0 18 L -18 0 Z';

const DENSE_SHADING_PATH = [
  'M 0 -12.5 L 12.5 0 L 0 12.5 L -12.5 0 Z',
  'M 0 -4.5 L 4.5 0 L 0 4.5 L -4.5 0 Z',
  'M -19 -19 L 19 19',
  'M 19 -19 L -19 19',
].join(' ');

const ARM_VECTORS: Record<ArmDir, { dx: number; dy: number }> = {
  nw: { dx: -1, dy: -1 },
  ne: { dx: 1, dy: -1 },
  sw: { dx: -1, dy: 1 },
  se: { dx: 1, dy: 1 },
};

function renderArmPaths(dirs: ArmDir[], startDist: number): string {
  const parts: string[] = [];
  for (const dir of dirs) {
    const { dx, dy } = ARM_VECTORS[dir];
    const ex = dx * (PITCH / 2);
    const ey = dy * (PITCH / 2);
    const sx = dx * startDist;
    const sy = dy * startDist;
    const lx = dx * (PITCH / 2 - 3.2);
    const ly = dy * (PITCH / 2 - 3.2);
    parts.push(`M ${sx} ${sy} L ${lx} ${ly}`);
    parts.push(`M ${ex - 3.2} ${ey - 3.2} h 6.4 v 6.4 h -6.4 Z`);
  }
  return parts.join(' ');
}

function renderGroundLoomNode(
  node: { c: number; r: number; size: number },
  side: 'left' | 'right',
  tileOffset: number,
) {
  const cx = side === 'left' ? node.c * PITCH : TILE_W - node.c * PITCH;
  const cy = node.r * PITCH + tileOffset * TILE_H;
  const s = node.size;
  const h = s * 0.52;
  const phase = ((node.r * 0.31 + node.c * 0.7 + (side === 'right' ? 1.9 : 0)) % 6.28).toFixed(2);
  const key = `${side}-ground-${node.c}-${node.r}-${tileOffset}`;

  return (
    <g key={key} transform={`translate(${cx} ${cy})`}>
      <g data-bw-kind="ground-cell" data-bw-phase={phase} opacity={0.22}>
        {/* Outer architectural Holbein diamond */}
        <path
          d={`M 0 ${-s} L ${s} 0 L 0 ${s} L ${-s} 0 Z`}
          strokeWidth={0.95}
          strokeDasharray="4 4"
        />
        {/* Inner nested lozenge + orthogonal crosshairs */}
        <path
          data-bw-inner="1"
          d={`M 0 ${-h} L ${h} 0 L 0 ${h} L ${-h} 0 Z M 0 ${-s * 0.82} L 0 ${s * 0.82} M ${-s * 0.82} 0 L ${s * 0.82} 0`}
          strokeWidth={0.85}
          opacity={0.7}
        />
      </g>
    </g>
  );
}

function renderDenseNode(node: MotifNode, side: 'left' | 'right', tileOffset: number) {
  const cx = side === 'left' ? node.c * PITCH : TILE_W - node.c * PITCH;
  const cy = node.r * PITCH + tileOffset * TILE_H;
  const key = `${side}-dense-${node.c}-${node.r}-${tileOffset}`;
  const phase = ((node.r * 0.36 + node.c * 0.85 + (side === 'right' ? 1.3 : 0)) % 6.28).toFixed(2);

  return (
    <g key={key} transform={`translate(${cx} ${cy})`} opacity={0.94}>
      <path d={QUATREFOIL_PETALS} strokeWidth={3.4} opacity={0.13} />
      <path d={QUATREFOIL_PETALS} strokeWidth={1.9} />
      {/* Inner shading geometry subtly scales & breathes without rotating */}
      <g data-bw-kind="dense-core" data-bw-phase={phase}>
        <path d={DENSE_SHADING_PATH} strokeWidth={1.6} stroke="var(--motif-ink-deep)" />
        <path d="M -9 -9 L 9 9 M 9 -9 L -9 9" strokeWidth={2.5} stroke="var(--motif-ink-deep)" />
      </g>
      <path d={renderArmPaths(['nw', 'ne', 'sw', 'se'], 5)} strokeWidth={1.6} />
    </g>
  );
}

function renderMediumMorphNode(node: MotifNode, side: 'left' | 'right', tileOffset: number) {
  const cx = side === 'left' ? node.c * PITCH : TILE_W - node.c * PITCH;
  const cy = node.r * PITCH + tileOffset * TILE_H;
  const key = `${side}-mid-${node.c}-${node.r}-${tileOffset}`;
  const phase = ((node.r * 0.44 + node.c * 0.95 + (side === 'right' ? 1.8 : 0)) % 6.28).toFixed(2);

  return (
    <g key={key} transform={`translate(${cx} ${cy})`}>
      <g data-bw-kind="mid-morph" data-bw-phase={phase} opacity={0.82}>
        {/* Outer quatrefoil scales cleanly on-grid */}
        <path data-bw-petals="1" d={QUATREFOIL_PETALS} strokeWidth={1.65} />
        {/* Nested Holbein lozenge & diagonal arms morph independently in size */}
        <g data-bw-inner="1">
          <path d={OUTER_LOZENGE} strokeWidth={1.25} stroke="var(--motif-ink-deep)" opacity={0.75} />
          <path d={renderArmPaths(['nw', 'ne', 'sw', 'se'], 6)} strokeWidth={1.45} />
        </g>
      </g>
    </g>
  );
}

function renderSprigNode(node: MotifNode, side: 'left' | 'right', tileOffset: number) {
  const cx = side === 'left' ? node.c * PITCH : TILE_W - node.c * PITCH;
  const cy = node.r * PITCH + tileOffset * TILE_H;
  const key = `${side}-sprig-${node.c}-${node.r}-${tileOffset}`;
  const dirs = node.arms ?? (['nw', 'ne', 'sw', 'se'] as ArmDir[]);
  const phase = ((node.r * 0.55 + node.c * 1.15 + (side === 'right' ? 2.1 : 0)) % 6.28).toFixed(2);

  return (
    <g key={key} transform={`translate(${cx} ${cy})`}>
      <g data-bw-kind="sprig" data-bw-phase={phase} opacity={0.76}>
        {/* Center seed diamond counter-scales while all arms grow symmetrically outward */}
        <path data-bw-seed="1" d="M 0 -5 L 5 0 L 0 5 L -5 0 Z" strokeWidth={1.35} />
        <path data-bw-arms="1" d={renderArmPaths(dirs, 4)} strokeWidth={1.5} />
      </g>
    </g>
  );
}

function renderFloatingFloret(node: MotifNode, side: 'left' | 'right', tileOffset: number) {
  const cx = side === 'left' ? node.c * PITCH : TILE_W - node.c * PITCH;
  const cy = node.r * PITCH + tileOffset * TILE_H;
  const key = `${side}-float-${node.c}-${node.r}-${tileOffset}`;
  const phase = ((node.r * 0.48 + node.c * 1.35 + (side === 'right' ? 1.4 : 0)) % 6.28).toFixed(2);

  return (
    <g key={key} transform={`translate(${cx} ${cy})`}>
      <g data-bw-kind="floret" data-bw-phase={phase} opacity={0.76}>
        {/* Cardinal petals expand symmetrically along N/S/E/W axes (zero rotation, intact paths) */}
        <path data-bw-petal="n" d={PETAL_N} strokeWidth={1.45} />
        <path data-bw-petal="s" d={PETAL_S} strokeWidth={1.45} />
        <path data-bw-petal="w" d={PETAL_W} strokeWidth={1.45} />
        <path data-bw-petal="e" d={PETAL_E} strokeWidth={1.45} />
        {/* Diagonal eyelet stems that extend symmetrically as the floret opens */}
        <path
          data-bw-stems="1"
          d={renderArmPaths(['nw', 'ne', 'sw', 'se'], 7)}
          strokeWidth={1.15}
          opacity={0.45}
        />
        {/* Outer diamond frame that counter-scales to morph silhouette geometry */}
        <path data-bw-frame="1" d={OUTER_LOZENGE} strokeWidth={1.15} opacity={0.4} />
        {/* Center jewel + Burnished Goldwork glint */}
        <path d={CENTER_DIAMOND} strokeWidth={1.45} />
        <path
          data-bw-gold="1"
          d={CENTER_DIAMOND}
          stroke="var(--chart-gold)"
          fill="var(--chart-gold)"
          fillOpacity={0.22}
          strokeWidth={1.35}
          opacity={0}
        />
      </g>
    </g>
  );
}

function renderForegroundEyelet(
  node: { c: number; r: number },
  side: 'left' | 'right',
  tileOffset: number,
) {
  const cx = side === 'left' ? node.c * PITCH : TILE_W - node.c * PITCH;
  const cy = node.r * PITCH + tileOffset * TILE_H;
  const key = `${side}-eyelet-${node.c}-${node.r}-${tileOffset}`;
  const phase = ((node.r * 0.62 + node.c * 1.4 + (side === 'right' ? 2.6 : 0)) % 6.28).toFixed(2);

  return (
    <g key={key} transform={`translate(${cx} ${cy})`}>
      <g data-bw-kind="eyelet" data-bw-phase={phase} opacity={0.55}>
        <path data-bw-outer="1" d="M 0 -13 L 13 0 L 0 13 L -13 0 Z" strokeWidth={1.15} />
        <path data-bw-core="1" d="M 0 -5.5 L 5.5 0 L 0 5.5 L -5.5 0 Z" stroke="var(--chart-gold)" strokeWidth={1.25} />
      </g>
    </g>
  );
}

function SideTapestry({
  side,
  nodes,
  svgRef,
}: {
  side: 'left' | 'right';
  nodes: MotifNode[];
  svgRef: React.RefObject<SVGSVGElement | null>;
}) {
  const denseNodes = nodes.filter((n) => n.kind === 'dense');
  const mediumNodes = nodes.filter((n) => n.kind === 'medium');
  const sprigNodes = nodes.filter((n) => n.kind === 'sprig');
  const floatNodes = nodes.filter((n) => n.kind === 'light');
  // Three vertical tiles ensure seamless wrap even on tall 1440p/4K viewports
  const tileOffsets = [0, 1, 2];

  return (
    <svg
      ref={svgRef}
      className="bw-side-svg"
      viewBox={`0 0 ${TILE_W} ${TILE_H}`}
      preserveAspectRatio={side === 'left' ? 'xMinYMin slice' : 'xMaxYMin slice'}
    >
      <g fill="none" stroke="var(--motif-ink)" strokeLinecap="round" strokeLinejoin="round">
        {/* Layer 1 (0.05×): Deep architectural ground loom */}
        <g data-bw-layer="ground" className="bw-scroll-layer">
          {tileOffsets.flatMap((t) => GROUND_LOOM_NODES.map((n) => renderGroundLoomNode(n, side, t)))}
        </g>

        {/* Layer 2 (0.12×): Dense edge blackwork lattice */}
        <g data-bw-layer="dense" className="bw-scroll-layer">
          {tileOffsets.flatMap((t) => denseNodes.map((n) => renderDenseNode(n, side, t)))}
        </g>

        {/* Layer 3 (0.22×): Mid-band morphing florets & extending sprigs */}
        <g data-bw-layer="mid" className="bw-scroll-layer">
          {tileOffsets.flatMap((t) => mediumNodes.map((n) => renderMediumMorphNode(n, side, t)))}
          {tileOffsets.flatMap((t) => sprigNodes.map((n) => renderSprigNode(n, side, t)))}
        </g>

        {/* Layer 4 (0.34×): Foreground blooming florets & diamond eyelets */}
        <g data-bw-layer="front" className="bw-scroll-layer">
          {tileOffsets.flatMap((t) => floatNodes.map((n) => renderFloatingFloret(n, side, t)))}
          {tileOffsets.flatMap((t) => FOREGROUND_EYELETS.map((n) => renderForegroundEyelet(n, side, t)))}
        </g>
      </g>
    </svg>
  );
}

interface CachedTapestry {
  groundLayer: SVGGElement | null;
  denseLayer: SVGGElement | null;
  midLayer: SVGGElement | null;
  frontLayer: SVGGElement | null;
  groundCells: { el: SVGGElement; inner: SVGPathElement | null; phase: number }[];
  denseCores: { el: SVGGElement; phase: number }[];
  midMorphs: { el: SVGGElement; petals: SVGPathElement | null; inner: SVGGElement | null; phase: number }[];
  sprigs: { el: SVGGElement; seed: SVGPathElement | null; arms: SVGPathElement | null; phase: number }[];
  florets: {
    el: SVGGElement;
    pN: SVGPathElement | null;
    pS: SVGPathElement | null;
    pW: SVGPathElement | null;
    pE: SVGPathElement | null;
    stems: SVGPathElement | null;
    frame: SVGPathElement | null;
    gold: SVGPathElement | null;
    phase: number;
  }[];
  eyelets: { el: SVGGElement; outer: SVGPathElement | null; core: SVGPathElement | null; phase: number }[];
}

export function BlackworkSideMotifs() {
  const leftSvgRef = useRef<SVGSVGElement | null>(null);
  const rightSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    // Cache DOM references once so scroll rAF stays silky 60fps with zero per-frame queries
    const cached: CachedTapestry[] = [leftSvgRef.current, rightSvgRef.current]
      .filter((svg): svg is SVGSVGElement => Boolean(svg))
      .map((svg) => ({
        groundLayer: svg.querySelector<SVGGElement>('[data-bw-layer="ground"]'),
        denseLayer: svg.querySelector<SVGGElement>('[data-bw-layer="dense"]'),
        midLayer: svg.querySelector<SVGGElement>('[data-bw-layer="mid"]'),
        frontLayer: svg.querySelector<SVGGElement>('[data-bw-layer="front"]'),
        groundCells: Array.from(svg.querySelectorAll<SVGGElement>('[data-bw-kind="ground-cell"]')).map((el) => ({
          el,
          inner: el.querySelector<SVGPathElement>('[data-bw-inner="1"]'),
          phase: Number(el.dataset.bwPhase || 0),
        })),
        denseCores: Array.from(svg.querySelectorAll<SVGGElement>('[data-bw-kind="dense-core"]')).map((el) => ({
          el,
          phase: Number(el.dataset.bwPhase || 0),
        })),
        midMorphs: Array.from(svg.querySelectorAll<SVGGElement>('[data-bw-kind="mid-morph"]')).map((el) => ({
          el,
          petals: el.querySelector<SVGPathElement>('[data-bw-petals="1"]'),
          inner: el.querySelector<SVGGElement>('[data-bw-inner="1"]'),
          phase: Number(el.dataset.bwPhase || 0),
        })),
        sprigs: Array.from(svg.querySelectorAll<SVGGElement>('[data-bw-kind="sprig"]')).map((el) => ({
          el,
          seed: el.querySelector<SVGPathElement>('[data-bw-seed="1"]'),
          arms: el.querySelector<SVGPathElement>('[data-bw-arms="1"]'),
          phase: Number(el.dataset.bwPhase || 0),
        })),
        florets: Array.from(svg.querySelectorAll<SVGGElement>('[data-bw-kind="floret"]')).map((el) => ({
          el,
          pN: el.querySelector<SVGPathElement>('[data-bw-petal="n"]'),
          pS: el.querySelector<SVGPathElement>('[data-bw-petal="s"]'),
          pW: el.querySelector<SVGPathElement>('[data-bw-petal="w"]'),
          pE: el.querySelector<SVGPathElement>('[data-bw-petal="e"]'),
          stems: el.querySelector<SVGPathElement>('[data-bw-stems="1"]'),
          frame: el.querySelector<SVGPathElement>('[data-bw-frame="1"]'),
          gold: el.querySelector<SVGPathElement>('[data-bw-gold="1"]'),
          phase: Number(el.dataset.bwPhase || 0),
        })),
        eyelets: Array.from(svg.querySelectorAll<SVGGElement>('[data-bw-kind="eyelet"]')).map((el) => ({
          el,
          outer: el.querySelector<SVGPathElement>('[data-bw-outer="1"]'),
          core: el.querySelector<SVGPathElement>('[data-bw-core="1"]'),
          phase: Number(el.dataset.bwPhase || 0),
        })),
      }));

    let rafId: number | null = null;

    const updateMotifs = () => {
      rafId = null;
      const y = window.scrollY || 0;
      const wave = y * 0.0048;

      // Four distinct parallax speeds for genuine multi-plane silk depth
      const groundShift = -((y * 0.05) % TILE_H);
      const denseShift = -((y * 0.12) % TILE_H);
      const midShift = -((y * 0.22) % TILE_H);
      const frontShift = -((y * 0.34) % TILE_H);

      for (const tap of cached) {
        if (tap.groundLayer) tap.groundLayer.setAttribute('transform', `translate(0 ${groundShift.toFixed(1)})`);
        if (tap.denseLayer) tap.denseLayer.setAttribute('transform', `translate(0 ${denseShift.toFixed(1)})`);
        if (tap.midLayer) tap.midLayer.setAttribute('transform', `translate(0 ${midShift.toFixed(1)})`);
        if (tap.frontLayer) tap.frontLayer.setAttribute('transform', `translate(0 ${frontShift.toFixed(1)})`);

        // Layer 1: Deep ground diamonds slowly expand/contract in scale
        for (const c of tap.groundCells) {
          const s = (Math.sin(wave * 0.65 + c.phase) + 1) * 0.5;
          const sc = 0.88 + s * 0.24;
          c.el.setAttribute('transform', `scale(${sc.toFixed(3)})`);
          c.el.setAttribute('opacity', (0.14 + s * 0.14).toFixed(2));
          if (c.inner) {
            const innerSc = 1.14 - s * 0.38;
            c.inner.setAttribute('transform', `scale(${innerSc.toFixed(3)})`);
          }
        }

        // Layer 2: Dense edge core shading breathes geometrically
        for (const d of tap.denseCores) {
          const s = (Math.sin(wave * 0.85 + d.phase) + 1) * 0.5;
          const sc = 0.84 + s * 0.24;
          d.el.setAttribute('transform', `scale(${sc.toFixed(3)})`);
        }

        // Layer 3a: Mid-band florets morph between open diamond & full-bloom quatrefoil
        for (const m of tap.midMorphs) {
          const s = (Math.sin(wave * 1.05 + m.phase) + 1) * 0.5;
          const outerSc = 0.78 + s * 0.3;
          const innerSc = 0.55 + (1 - s) * 0.62;
          if (m.petals) m.petals.setAttribute('transform', `scale(${outerSc.toFixed(3)})`);
          if (m.inner) m.inner.setAttribute('transform', `scale(${innerSc.toFixed(3)})`);
          m.el.setAttribute('opacity', (0.56 + s * 0.34).toFixed(2));
        }

        // Layer 3b: Diagonal X-sprigs grow & retract symmetrically (zero rotation, intact arms)
        for (const sp of tap.sprigs) {
          const s = (Math.sin(wave * 1.2 + sp.phase) + 1) * 0.5;
          const reach = 0.45 + s * 0.68;
          const seedSc = 1.3 - s * 0.45;
          if (sp.arms) {
            sp.arms.setAttribute('transform', `scale(${reach.toFixed(3)})`);
            sp.arms.setAttribute('opacity', (0.35 + s * 0.65).toFixed(2));
          }
          if (sp.seed) {
            sp.seed.setAttribute('transform', `scale(${seedSc.toFixed(3)})`);
          }
          sp.el.setAttribute('opacity', (0.42 + s * 0.46).toFixed(2));
        }

        // Layer 4a: Foreground florets — pure symmetrical radial bloom & geometric morph (0° rotation!)
        for (const fl of tap.florets) {
          const s = (Math.sin(wave * 1.1 + fl.phase) + 1) * 0.5;
          const wholeScale = 0.76 + s * 0.38;
          fl.el.setAttribute('transform', `scale(${wholeScale.toFixed(3)})`);
          fl.el.setAttribute('opacity', (0.46 + s * 0.44).toFixed(2));

          // Cardinal petals expand radially outward & scale smoothly while remaining 100% intact
          const spread = (s - 0.35) * 6.5;
          const pSc = 0.65 + s * 0.42;
          const pOp = (0.42 + s * 0.58).toFixed(2);
          if (fl.pN) {
            fl.pN.setAttribute('transform', `translate(0 ${(-spread).toFixed(2)}) scale(${pSc.toFixed(3)})`);
            fl.pN.setAttribute('opacity', pOp);
          }
          if (fl.pS) {
            fl.pS.setAttribute('transform', `translate(0 ${spread.toFixed(2)}) scale(${pSc.toFixed(3)})`);
            fl.pS.setAttribute('opacity', pOp);
          }
          if (fl.pW) {
            fl.pW.setAttribute('transform', `translate(${(-spread).toFixed(2)} 0) scale(${pSc.toFixed(3)})`);
            fl.pW.setAttribute('opacity', pOp);
          }
          if (fl.pE) {
            fl.pE.setAttribute('transform', `translate(${spread.toFixed(2)} 0) scale(${pSc.toFixed(3)})`);
            fl.pE.setAttribute('opacity', pOp);
          }

          if (fl.stems) {
            const stemSc = 0.38 + s * 0.76;
            fl.stems.setAttribute('transform', `scale(${stemSc.toFixed(3)})`);
            fl.stems.setAttribute('opacity', (0.18 + s * 0.62).toFixed(2));
          }

          if (fl.frame) {
            const frameSc = 1.28 - s * 0.62;
            fl.frame.setAttribute('transform', `scale(${frameSc.toFixed(3)})`);
            fl.frame.setAttribute('opacity', (0.22 + (1 - s) * 0.48).toFixed(2));
          }

          if (fl.gold) {
            const glint = Math.max(0, (s - 0.48) / 0.52);
            const gSc = 0.65 + glint * 0.55;
            fl.gold.setAttribute('transform', `scale(${gSc.toFixed(3)})`);
            fl.gold.setAttribute('opacity', (glint * 0.9).toFixed(2));
          }
        }

        // Layer 4b: Foreground diamond eyelets pulse cleanly between nested diamond & cross-star
        for (const ey of tap.eyelets) {
          const s = (Math.sin(wave * 1.35 + ey.phase) + 1) * 0.5;
          const outerSc = 0.55 + s * 0.75;
          const coreSc = 1.25 - s * 0.55;
          if (ey.outer) ey.outer.setAttribute('transform', `scale(${outerSc.toFixed(3)})`);
          if (ey.core) ey.core.setAttribute('transform', `scale(${coreSc.toFixed(3)})`);
          ey.el.setAttribute('opacity', (0.28 + s * 0.44).toFixed(2));
        }
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateMotifs);
      }
    };

    updateMotifs();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="bw-side-motifs" aria-hidden="true">
      <div className="bw-side-motif bw-side-left">
        <SideTapestry side="left" nodes={LEFT_MOTIF_NODES} svgRef={leftSvgRef} />
      </div>

      <div className="bw-side-motif bw-side-right">
        <SideTapestry side="right" nodes={RIGHT_MOTIF_NODES} svgRef={rightSvgRef} />
      </div>
    </div>
  );
}
