import type { ReactNode } from 'react';

/**
 * Authentic counted-thread Holbein-stitch Elizabethan blackwork ornaments.
 * Every stroke snaps cleanly onto an orthogonal + 45-degree embroidery grid.
 */

export function BlackworkCorner({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.05"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      {/* Outer L-frame running stitch border */}
      <path d="M 1 42 L 1 1 L 42 1" />
      {/* Inner stepped corner diamond */}
      <path d="M 1 9 L 9 1" />
      <path d="M 5 5 L 11 11" />
      {/* Counted-thread quatrefoil floret nestled in the corner (from ref 1) */}
      <path d="M 13 11 L 15 13 L 13 15 L 11 13 Z" />
      <path d="M 13 11 L 11 8 L 13 5 L 15 8 Z" />
      <path d="M 13 15 L 15 18 L 13 21 L 11 18 Z" />
      <path d="M 11 13 L 8 11 L 5 13 L 8 15 Z" />
      <path d="M 15 13 L 18 11 L 21 13 L 18 15 Z" />
      {/* Extending top edge diamond & eyelet finial */}
      <path d="M 21 5 L 25 1 L 29 5 L 25 9 Z" />
      <path d="M 29 5 L 35 5" />
      <path d="M 37 3 L 39 5 L 37 7 L 35 5 Z" />
      {/* Extending left edge diamond & eyelet finial */}
      <path d="M 5 21 L 9 25 L 5 29 L 1 25 Z" />
      <path d="M 5 29 L 5 35" />
      <path d="M 5 35 L 7 37 L 5 39 L 3 37 Z" />
      {/* Inner diagonal eyelet sprig */}
      <path d="M 16 16 L 22 22" />
      <path d="M 22 22 L 24 22 L 24 24 L 22 24 Z" />
    </svg>
  );
}

export function BlackworkFrameCorners() {
  return (
    <>
      <BlackworkCorner className="bw-corner bw-corner-tl" />
      <BlackworkCorner className="bw-corner bw-corner-tr" />
      <BlackworkCorner className="bw-corner bw-corner-bl" />
      <BlackworkCorner className="bw-corner bw-corner-br" />
    </>
  );
}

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
      {/* 4 cardinal petals (Holbein quatrefoil from ref 1) */}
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
      {/* 8-pointed Elizabethan Tudor blackwork star (from ref 3 & 4) */}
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
          {/* Running bead-and-star collar band inspired by ref 4 */}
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
          {/* Stepped Holbein diamond trellis inspired by ref 2 */}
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
}: {
  title: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="page-header-row">
        <div className="page-title-wrap">
          <span className="bw-inline-mark">
            <BlackworkFloret size={20} />
          </span>
          <h1 className="page-title">{title}</h1>
        </div>
        {meta && <p className="page-meta">{meta}</p>}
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
        <svg width="26" height="10" viewBox="0 0 26 10" fill="none" stroke="currentColor" strokeWidth="1.05" style={{ transform: 'scaleX(-1)' }}>
          <path d="M 1 5 L 5 1 L 9 5 L 5 9 Z" />
          <path d="M 9 5 L 17 5" />
          <path d="M 19 3 L 21 5 L 19 7 L 17 5 Z" />
          <path d="M 21 5 L 25 5" />
        </svg>
      </div>
    </header>
  );
}
