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
 * Dynamic Scroll-Driven Elizabethan Blackwork Side Motifs
 *
 * Calm, textile-native scroll choreography (respects prefers-reduced-motion):
 *   1. Dense outer lattice glides smoothly upward at 0.16x scroll (wrapped
 *      seamlessly over 1008px so it never runs out on long pages).
 *   2. Transitional X-sprigs & inner florets progressively stitch & unstitch
 *      along a gentle travelling sine wave (stroke-dashoffset + subtle bloom),
 *      organically reshaping the embroidered silhouette as you scroll.
 *   3. Detached floating quatrefoils drift at a slower depth parallax (0.08x),
 *      gently turn a few degrees, and catch a soft Burnished Goldwork glint at
 *      their center diamond as they bloom.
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

const QUATREFOIL_PETALS = [
  'M 0 -7 L 7 0 L 0 7 L -7 0 Z',
  'M 0 -7 L -13.5 -17.5 L -13.5 -28.5 L 0 -40.5 L 13.5 -28.5 L 13.5 -17.5 Z',
  'M 0 7 L 13.5 17.5 L 13.5 28.5 L 0 40.5 L -13.5 28.5 L -13.5 17.5 Z',
  'M -7 0 L -17.5 -13.5 L -28.5 -13.5 L -40.5 0 L -28.5 13.5 L -17.5 13.5 Z',
  'M 7 0 L 17.5 -13.5 L 28.5 -13.5 L 40.5 0 L 28.5 13.5 L 17.5 13.5 Z',
].join(' ');

const CENTER_DIAMOND = 'M 0 -7 L 7 0 L 0 7 L -7 0 Z';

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

function renderStaticEdgeNode(node: MotifNode, side: 'left' | 'right', tileOffset: number) {
  const cx = side === 'left' ? node.c * PITCH : TILE_W - node.c * PITCH;
  const cy = node.r * PITCH + tileOffset * TILE_H;
  const key = `${side}-base-${node.c}-${node.r}-${tileOffset}`;

  if (node.kind === 'dense') {
    return (
      <g key={key} transform={`translate(${cx} ${cy})`} opacity={0.94}>
        <path d={QUATREFOIL_PETALS} strokeWidth={3.6} opacity={0.14} />
        <path d={QUATREFOIL_PETALS} strokeWidth={1.95} />
        <path d={DENSE_SHADING_PATH} strokeWidth={1.65} stroke="var(--motif-ink-deep)" />
        <path d="M -9 -9 L 9 9 M 9 -9 L -9 9" strokeWidth={2.7} stroke="var(--motif-ink-deep)" />
        <path d={renderArmPaths(['nw', 'ne', 'sw', 'se'], 5)} strokeWidth={1.65} />
      </g>
    );
  }

  // 'medium' node on outer/mid band
  const phase = ((node.r * 0.42 + node.c * 0.9 + (side === 'right' ? 1.7 : 0)) % 6.28).toFixed(2);
  const isInner = node.c >= 2;
  return (
    <g
      key={key}
      transform={`translate(${cx} ${cy})`}
      data-bw-kind={isInner ? 'fringe' : undefined}
      data-bw-phase={isInner ? phase : undefined}
      opacity={0.84}
    >
      <path d={QUATREFOIL_PETALS} strokeWidth={1.7} pathLength={1} />
      <path d={renderArmPaths(['nw', 'ne', 'sw', 'se'], 5)} strokeWidth={1.5} />
    </g>
  );
}

function renderSprigNode(node: MotifNode, side: 'left' | 'right', tileOffset: number) {
  const cx = side === 'left' ? node.c * PITCH : TILE_W - node.c * PITCH;
  const cy = node.r * PITCH + tileOffset * TILE_H;
  const key = `${side}-sprig-${node.c}-${node.r}-${tileOffset}`;
  const dirs = node.arms ?? (['nw', 'ne', 'sw', 'se'] as ArmDir[]);
  const phase = ((node.r * 0.55 + node.c * 1.1 + (side === 'right' ? 2.1 : 0)) % 6.28).toFixed(2);

  return (
    <g
      key={key}
      transform={`translate(${cx} ${cy})`}
      data-bw-kind="sprig"
      data-bw-phase={phase}
      opacity={0.76}
    >
      <path
        d={renderArmPaths(dirs, 0)}
        strokeWidth={1.55}
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="0"
      />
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
      <g
        data-bw-kind="floret"
        data-bw-phase={phase}
        opacity={0.72}
      >
        <path
          data-bw-petals="1"
          d={QUATREFOIL_PETALS}
          strokeWidth={1.55}
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="0"
        />
        <path
          data-bw-gold="1"
          d={CENTER_DIAMOND}
          stroke="var(--chart-gold)"
          fill="var(--chart-gold)"
          fillOpacity={0.18}
          strokeWidth={1.35}
          opacity={0}
        />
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
  const baseNodes = nodes.filter((n) => n.kind === 'dense' || n.kind === 'medium');
  const sprigNodes = nodes.filter((n) => n.kind === 'sprig');
  const floatNodes = nodes.filter((n) => n.kind === 'light');
  const tileOffsets = [0, 1];

  return (
    <svg
      ref={svgRef}
      className="bw-side-svg"
      viewBox={`0 0 ${TILE_W} ${TILE_H}`}
      preserveAspectRatio={side === 'left' ? 'xMinYMin slice' : 'xMaxYMin slice'}
    >
      <g fill="none" stroke="var(--motif-ink)" strokeLinecap="round" strokeLinejoin="round">
        {/* Layer 1: Dense & medium lattice gliding at calm 0.16x scroll */}
        <g data-bw-layer="base" className="bw-scroll-layer">
          {tileOffsets.flatMap((t) => baseNodes.map((n) => renderStaticEdgeNode(n, side, t)))}
          {tileOffsets.flatMap((t) => sprigNodes.map((n) => renderSprigNode(n, side, t)))}
        </g>

        {/* Layer 2: Floating solitary florets drifting at slower 0.09x depth parallax */}
        <g data-bw-layer="float" className="bw-scroll-layer">
          {tileOffsets.flatMap((t) => floatNodes.map((n) => renderFloatingFloret(n, side, t)))}
        </g>
      </g>
    </svg>
  );
}

export function BlackworkSideMotifs() {
  const leftSvgRef = useRef<SVGSVGElement | null>(null);
  const rightSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId: number | null = null;

    const updateMotifs = () => {
      rafId = null;
      const y = window.scrollY || 0;
      const wave = y * 0.0042;
      const baseShift = -((y * 0.16) % TILE_H);
      const floatShift = -((y * 0.09) % TILE_H);

      const svgs = [leftSvgRef.current, rightSvgRef.current];
      for (const svg of svgs) {
        if (!svg) continue;

        const baseLayer = svg.querySelector<SVGGElement>('[data-bw-layer="base"]');
        const floatLayer = svg.querySelector<SVGGElement>('[data-bw-layer="float"]');
        if (baseLayer) baseLayer.setAttribute('transform', `translate(0 ${baseShift.toFixed(1)})`);
        if (floatLayer) floatLayer.setAttribute('transform', `translate(0 ${floatShift.toFixed(1)})`);

        // Gently breathe inner medium florets so the border silhouette undulates organically
        const fringes = svg.querySelectorAll<SVGGElement>('[data-bw-kind="fringe"]');
        fringes.forEach((el) => {
          const ph = Number(el.dataset.bwPhase || 0);
          const s = (Math.sin(wave * 0.85 + ph) + 1) * 0.5; // 0..1
          el.setAttribute('opacity', (0.58 + s * 0.34).toFixed(2));
        });

        // Progressively stitch & unstitch diagonal X-sprigs as you scroll
        const sprigs = svg.querySelectorAll<SVGGElement>('[data-bw-kind="sprig"]');
        sprigs.forEach((el) => {
          const ph = Number(el.dataset.bwPhase || 0);
          const s = (Math.sin(wave * 1.15 + ph) + 1) * 0.5; // 0..1
          const draw = 0.25 + s * 0.75; // always at least 25% stitched, blooming to 100%
          const path = el.querySelector<SVGPathElement>('path');
          if (path) {
            path.style.strokeDashoffset = (1 - draw).toFixed(3);
          }
          el.setAttribute('opacity', (0.38 + s * 0.46).toFixed(2));
        });

        // Floating florets: subtle bloom, slow 7° micro-turn, and Burnished Goldwork glint at peak
        const florets = svg.querySelectorAll<SVGGElement>('[data-bw-kind="floret"]');
        florets.forEach((el) => {
          const ph = Number(el.dataset.bwPhase || 0);
          const raw = Math.sin(wave * 0.95 + ph); // -1..1
          const s = (raw + 1) * 0.5; // 0..1
          const rot = raw * 7.5;
          const scale = 0.9 + s * 0.14;
          el.setAttribute('transform', `rotate(${rot.toFixed(2)}) scale(${scale.toFixed(3)})`);
          el.setAttribute('opacity', (0.42 + s * 0.44).toFixed(2));

          const petals = el.querySelector<SVGPathElement>('[data-bw-petals="1"]');
          if (petals) {
            const draw = 0.38 + s * 0.62;
            petals.style.strokeDashoffset = (1 - draw).toFixed(3);
          }

          const gold = el.querySelector<SVGPathElement>('[data-bw-gold="1"]');
          if (gold) {
            const glint = Math.max(0, (s - 0.62) / 0.38);
            gold.setAttribute('opacity', (glint * 0.85).toFixed(2));
          }
        });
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
