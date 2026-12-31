/**
 * Shared SVG primitives fusing Tudor Florilegium botanical ink charts
 * with Elizabethan Blackwork & Goldwork counted-thread embroidery.
 */

export function EmbroideredBaseline({
  x1,
  x2,
  y,
}: {
  x1: number;
  x2: number;
  y: number;
}) {
  return (
    <g aria-hidden="true">
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="var(--axis-line)" strokeWidth={1.1} />
      <line
        x1={x1}
        y1={y + 3}
        x2={x2}
        y2={y + 3}
        stroke="var(--axis-line)"
        strokeWidth={0.75}
        strokeDasharray="3 3"
        opacity={0.5}
      />
    </g>
  );
}

export function FlorilegiumFloret({
  cx,
  cy,
  color,
  size = 5.8,
  gilded = false,
}: {
  cx: number;
  cy: number;
  color: string;
  size?: number;
  gilded?: boolean;
}) {
  const m = size * 0.42;
  return (
    <g transform={`translate(${cx} ${cy})`}>
      {gilded && (
        <circle
          cx={0}
          cy={0}
          r={size + 3.2}
          fill="none"
          stroke={color}
          strokeWidth={1}
          strokeDasharray="2 2.5"
          opacity={0.7}
        />
      )}
      <path
        d={`M 0 ${-size} L ${m} ${-m} L ${size} 0 L ${m} ${m} L 0 ${size} L ${-m} ${m} L ${-size} 0 L ${-m} ${-m} Z`}
        fill="var(--chart-halo)"
        stroke={color}
        strokeWidth={1.35}
        strokeLinejoin="miter"
      />
      <circle cx={0} cy={0} r={1.55} fill={color} />
    </g>
  );
}

export function BlackworkDiamond({
  cx,
  cy,
  color,
  size = 4,
  filled = false,
}: {
  cx: number;
  cy: number;
  color: string;
  size?: number;
  filled?: boolean;
}) {
  return (
    <path
      d={`M ${cx} ${cy - size} L ${cx + size} ${cy} L ${cx} ${cy + size} L ${cx - size} ${cy} Z`}
      fill={filled ? color : 'var(--chart-halo)'}
      stroke={filled ? 'var(--chart-halo)' : color}
      strokeWidth={filled ? 1.25 : 1.55}
      strokeLinejoin="miter"
    />
  );
}

export function BlackworkCross({
  cx,
  cy,
  color,
  size = 3.5,
}: {
  cx: number;
  cy: number;
  color: string;
  size?: number;
}) {
  return (
    <g stroke={color} strokeWidth={1.55} strokeLinecap="square">
      <line x1={cx - size} y1={cy - size} x2={cx + size} y2={cy + size} />
      <line x1={cx + size} y1={cy - size} x2={cx - size} y2={cy + size} />
    </g>
  );
}

export function BlackworkStitchPatternDefs({ prefix }: { prefix: string }) {
  return (
    <defs>
      {/* Counted-thread Holbein diamond lattice overlay for embroidered bars */}
      <pattern
        id={`${prefix}-lattice`}
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M 0 4 L 4 0 L 8 4 L 4 8 Z"
          fill="none"
          stroke="var(--bg-paper)"
          strokeWidth="0.95"
          strokeOpacity="0.46"
        />
      </pattern>

      {/* Fine diagonal blackwork thread overlay for vertical bars */}
      <pattern
        id={`${prefix}-stitch`}
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="6"
          stroke="var(--bg-paper)"
          strokeWidth="1.05"
          strokeOpacity="0.34"
        />
      </pattern>

      {/* Tudor Goldwork woven lattice for highlighted / 2026 bars */}
      <pattern
        id={`${prefix}-gold-lattice`}
        width="7"
        height="7"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M 0 3.5 L 3.5 0 L 7 3.5 L 3.5 7 Z"
          fill="none"
          stroke="var(--chart-gold)"
          strokeWidth="1.05"
          strokeOpacity="0.88"
        />
      </pattern>
    </defs>
  );
}
