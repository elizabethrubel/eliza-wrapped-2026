import { useMemo, useState } from 'react';
import {
  BlackworkDiamond,
  EmbroideredBaseline,
  FlorilegiumFloret,
} from './BlackworkChartPrimitives';
import { BlackworkStar } from './BlackworkOrnaments';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Verified 2026 monthly ADPList sessions (82 total)
const MENTORSHIP_MONTHLY = [9, 12, 9, 10, 15, 4, 0, 0, 0, 15, 8, 0];

const MILESTONES: { m: number; label: string; sub: string; tier: 0 | 1 }[] = [
  { m: 0, label: 'Off Social', sub: 'Disabled social media', tier: 0 },
  { m: 4, label: '2007 Digicam', sub: 'Thrifted orange point & shoot', tier: 1 },
  { m: 5, label: 'Ghent', sub: '7 books · 949 photos', tier: 0 },
  { m: 8, label: 'Odin', sub: 'Adopted dog', tier: 1 },
  { m: 9, label: 'New Flat', sub: 'Moved Oct 16–17', tier: 0 },
  { m: 11, label: 'UK Citizenship', sub: 'Submitted Dec 3', tier: 0 },
];

type LayerKey = 'books' | 'mentorship' | 'travel' | 'events' | 'museums' | 'photos' | 'steps';

interface SeriesDef {
  key: LayerKey;
  label: string;
  data: number[];
  max: number;
  color: string;
  dash?: string;
  gilded?: boolean;
  format: (v: number) => string;
}

export function YearPulseChart({ data }: Props) {
  const [activeLayers, setActiveLayers] = useState<Record<LayerKey, boolean>>({
    books: true,
    mentorship: true,
    travel: true,
    events: true,
    museums: false,
    photos: false,
    steps: false,
  });
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [hoveredSeries, setHoveredSeries] = useState<LayerKey | null>(null);

  const seriesDefs = useMemo<SeriesDef[]>(() => {
    const booksByMonth = Array(12).fill(0) as number[];
    for (const b of data.books.items) {
      const m = Number(b.dateRead.slice(5, 7));
      if (m >= 1 && m <= 12) booksByMonth[m - 1] += 1;
    }

    const travelByMonth = Array(12).fill(0) as number[];
    for (const t of data.travel.trips) {
      const m = Number(t.dateLeft.slice(5, 7));
      if (m >= 1 && m <= 12) travelByMonth[m - 1] += t.daysOut;
    }

    const eventsByMonth = Array(12).fill(0) as number[];
    for (const ev of data.events) {
      const m = Number(ev.date.slice(5, 7));
      if (m >= 1 && m <= 12) eventsByMonth[m - 1] += 1;
    }

    const museumsByMonth =
      data.museums?.monthly?.length === 12
        ? data.museums.monthly
        : (Array(12).fill(0) as number[]);

    const photosByMonth = Array(12).fill(0) as number[];
    for (const pm of data.photos.monthly ?? []) {
      if (pm.monthIndex >= 1 && pm.monthIndex <= 12) {
        photosByMonth[pm.monthIndex - 1] = pm.total;
      }
    }

    const stepsByMonth = Array(12).fill(0) as number[];
    for (const hm of data.health?.monthly ?? []) {
      if (hm.monthIndex >= 1 && hm.monthIndex <= 12) {
        stepsByMonth[hm.monthIndex - 1] = hm.avgSteps;
      }
    }

    const list: SeriesDef[] = [
      {
        key: 'books',
        label: 'Books',
        data: booksByMonth,
        max: Math.max(...booksByMonth, 8),
        color: 'var(--chart-blue)',
        format: (v) => `${v}`,
      },
      {
        key: 'mentorship',
        label: 'Mentorship',
        data: MENTORSHIP_MONTHLY,
        max: Math.max(...MENTORSHIP_MONTHLY, 18),
        color: 'var(--chart-gold)',
        gilded: true,
        format: (v) => `${v}`,
      },
      {
        key: 'travel',
        label: 'Travel Days',
        data: travelByMonth,
        max: Math.max(...travelByMonth, 16),
        color: 'var(--chart-green)',
        format: (v) => `${v}d`,
      },
      {
        key: 'events',
        label: 'Offline',
        data: eventsByMonth,
        max: Math.max(...eventsByMonth, 8),
        color: 'var(--chart-rose)',
        dash: '6 3',
        format: (v) => `${v}`,
      },
    ];

    if (data.museums && data.museums.total > 0) {
      list.push({
        key: 'museums',
        label: 'Museums',
        data: museumsByMonth,
        max: Math.max(...museumsByMonth, 8),
        color: 'var(--chart-violet)',
        dash: '3 3',
        format: (v) => `${v}`,
      });
    }

    if (data.photos.ready) {
      list.push({
        key: 'photos',
        label: 'Photos',
        data: photosByMonth,
        max: Math.max(...photosByMonth, 950),
        color: 'var(--chart-orange)',
        format: (v) => v.toLocaleString(),
      });
    }

    if (data.health?.ready) {
      list.push({
        key: 'steps',
        label: 'Steps/day',
        data: stepsByMonth,
        max: Math.max(...stepsByMonth, 9500),
        color: 'var(--chart-teal)',
        dash: '8 3 2 3',
        format: (v) => (v > 0 ? v.toLocaleString() : '—'),
      });
    }

    return list;
  }, [data]);

  const toggleLayer = (key: LayerKey) => {
    setActiveLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const W = 860;
  const H = 336;
  const PL = 52;
  const PR = 52;
  const PT = 66;
  const PB = 40;
  const cw = W - PL - PR;
  const ch = H - PT - PB;
  const baseY = H - PB;
  const xAt = (i: number) => PL + (i / 11) * cw;
  const colW = cw / 11;

  const activeMilestone = hoveredMonth != null ? MILESTONES.find((ms) => ms.m === hoveredMonth) : null;

  return (
    <section className="bare-section bare-section-first">
      <div className="section-bar">
        <h2 className="block-title">
          <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
          2026 Monthly Rhythm
        </h2>

        <div className="control-group">
          {seriesDefs.map((s) => {
            const on = activeLayers[s.key];
            return (
              <button
                key={s.key}
                type="button"
                className={`toggle-btn ${on ? 'active' : ''}`}
                style={{
                  borderBottomColor: on ? s.color : undefined,
                  opacity: on ? 1 : 0.56,
                }}
                onMouseEnter={() => on && setHoveredSeries(s.key)}
                onMouseLeave={() => setHoveredSeries(null)}
                onClick={() => toggleLayer(s.key)}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    transform: 'rotate(45deg)',
                    background: on ? s.color : 'transparent',
                    border: `1.4px solid ${s.color}`,
                    display: 'inline-block',
                    opacity: on ? 1 : 0.55,
                  }}
                />
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        style={{
          minHeight: 28,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          paddingBottom: '0.6rem',
          marginBottom: '0.5rem',
          borderBottom: '1px solid var(--border-subtle)',
          fontSize: '0.88rem',
          color: 'var(--ink-secondary)',
        }}
      >
        {hoveredMonth != null ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              <strong style={{ color: 'var(--ink-primary)' }}>{MONTHS[hoveredMonth]} 2026</strong>
              {activeMilestone && (
                <span style={{ fontStyle: 'italic' }}>
                  {activeMilestone.label} — {activeMilestone.sub}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
              {seriesDefs
                .filter((s) => activeLayers[s.key])
                .map((s) => (
                  <span key={s.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        transform: 'rotate(45deg)',
                        background: s.color,
                        display: 'inline-block',
                      }}
                    />
                    <span>{s.label}:</span>
                    <strong style={{ color: 'var(--ink-primary)' }}>{s.format(s.data[hoveredMonth])}</strong>
                  </span>
                ))}
            </div>
          </>
        ) : (
          <span style={{ color: 'var(--ink-muted)', fontStyle: 'italic' }}>
            Hover any month to inspect counts · Hover a legend thread to spotlight
          </span>
        )}
      </div>

      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}
          role="img"
          aria-label="2026 Monthly Rhythm overlaying books, mentorship, travel, offline moments, museums, photos, and steps"
          onMouseLeave={() => setHoveredMonth(null)}
        >
          {hoveredMonth != null && (
            <rect
              x={xAt(hoveredMonth) - colW / 2}
              y={PT - 6}
              width={colW}
              height={ch + 10}
              fill="var(--bg-subtle)"
            />
          )}

          {MONTHS.map((m, i) => {
            const x = xAt(i);
            const isHov = hoveredMonth === i;
            return (
              <g key={m}>
                <line
                  x1={x}
                  y1={PT}
                  x2={x}
                  y2={baseY}
                  stroke={isHov ? 'var(--axis-line)' : 'var(--grid-line)'}
                  strokeDasharray={isHov ? undefined : '2 4'}
                />
                <text
                  x={x}
                  y={H - 12}
                  textAnchor="middle"
                  fill={isHov ? 'var(--ink-primary)' : 'var(--ink-muted)'}
                  fontSize="13"
                  fontWeight={isHov ? '700' : '500'}
                >
                  {m}
                </text>
              </g>
            );
          })}

          <EmbroideredBaseline x1={PL - 4} x2={W - PR + 4} y={baseY} />

          {MILESTONES.map((ms) => {
            const x = xAt(ms.m);
            const dotY = ms.tier === 1 ? PT - 32 : PT - 12;
            const textY = dotY - 9;
            return (
              <g key={ms.label} style={{ cursor: 'pointer' }} onMouseEnter={() => setHoveredMonth(ms.m)}>
                <line x1={x} y1={dotY + 4} x2={x} y2={baseY} stroke="var(--embroidery)" strokeWidth="0.9" opacity="0.22" />
                <BlackworkDiamond cx={x} cy={dotY} color="var(--embroidery)" size={3.5} />
                <text
                  x={x}
                  y={textY}
                  textAnchor="middle"
                  fill="var(--ink-primary)"
                  fontSize="12.5"
                  fontStyle="italic"
                  fontWeight="600"
                >
                  {ms.label}
                </text>
              </g>
            );
          })}

          {seriesDefs.map((s) => {
            if (!activeLayers[s.key]) return null;
            const pts = s.data.map((v, i) => [xAt(i), PT + ch - (v / s.max) * ch] as const);
            const peakVal = Math.max(...s.data);
            const isSpotlight = hoveredSeries === s.key;
            const isDimmed = hoveredSeries !== null && hoveredSeries !== s.key;
            const showGild = Boolean(s.gilded || isSpotlight);

            let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
            for (let i = 0; i < pts.length - 1; i++) {
              const [x0, y0] = pts[i];
              const [x1, y1] = pts[i + 1];
              const mx = (x0 + x1) / 2;
              d += ` C ${mx.toFixed(1)} ${y0.toFixed(1)}, ${mx.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
            }

            return (
              <g key={s.key} opacity={isDimmed ? 0.25 : 1} style={{ transition: 'opacity 0.18s ease' }}>
                {/* Delicate botanical stems anchoring peak blooms down to the stitched baseline */}
                {pts.map(([px, py], i) => {
                  if (s.data[i] !== peakVal || peakVal <= 0) return null;
                  return (
                    <line
                      key={`stem-${s.key}-${i}`}
                      x1={px}
                      y1={py}
                      x2={px}
                      y2={baseY}
                      stroke={s.color}
                      strokeWidth="1"
                      strokeDasharray="1.5 3.5"
                      opacity={showGild ? 0.65 : 0.42}
                    />
                  );
                })}

                {/* Soft double-threaded goldwork halo on gilded / spotlighted thread */}
                {showGild && (
                  <path
                    d={d}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="5"
                    strokeOpacity="0.16"
                    strokeLinecap="round"
                  />
                )}

                <path
                  d={d}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={showGild ? '2.25' : '1.7'}
                  strokeDasharray={isSpotlight ? undefined : s.dash}
                  strokeLinecap="round"
                />

                {pts.map(([px, py], i) => {
                  const isHov = hoveredMonth === i;
                  const isPeak = s.data[i] === peakVal && peakVal > 0;
                  if (isPeak) {
                    return (
                      <FlorilegiumFloret
                        key={`${s.key}-${i}`}
                        cx={px}
                        cy={py}
                        color={s.color}
                        size={isHov ? 7.2 : 5.8}
                        gilded={showGild}
                      />
                    );
                  }
                  if (s.data[i] === 0 && !isHov) return null;
                  return (
                    <BlackworkDiamond
                      key={`${s.key}-${i}`}
                      cx={px}
                      cy={py}
                      color={s.color}
                      size={isHov ? 5 : 3.7}
                      filled={isHov}
                    />
                  );
                })}
              </g>
            );
          })}

          {MONTHS.map((m, i) => (
            <rect
              key={`hz-${m}`}
              x={xAt(i) - colW / 2}
              y={PT - 42}
              width={colW}
              height={ch + 52}
              fill="transparent"
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredMonth(i)}
            />
          ))}
        </svg>
      </div>
    </section>
  );
}
