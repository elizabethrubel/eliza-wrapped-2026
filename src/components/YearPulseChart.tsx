import { useMemo, useState } from 'react';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Verified 2026 monthly ADPList sessions (82 total)
const MENTORSHIP_MONTHLY = [9, 12, 9, 10, 15, 4, 0, 0, 0, 15, 8, 0];

const MILESTONES: { m: number; label: string; sub: string; tier: 0 | 1 }[] = [
  { m: 0, label: 'Off Social Media', sub: 'Right after Careless People (Dec 31)', tier: 0 },
  { m: 4, label: '2007 Digicam', sub: 'Thrifted orange point & shoot', tier: 1 },
  { m: 5, label: 'Ghent Mystery', sub: 'Peak reading (7 books) & 949 photos', tier: 0 },
  { m: 8, label: 'Odin Arrives', sub: 'New dog joins the family!', tier: 1 },
  { m: 9, label: 'New Flat', sub: 'Moved Oct 16–17 · 15 mentorships', tier: 0 },
  { m: 11, label: 'UK Citizenship', sub: 'Application submitted Dec 3', tier: 0 },
];

type LayerKey = 'books' | 'mentorship' | 'travel' | 'events' | 'museums' | 'photos' | 'steps';

interface SeriesDef {
  key: LayerKey;
  label: string;
  data: number[];
  max: number;
  color: string;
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

    const museumsByMonth = data.museums?.monthly?.length === 12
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
        label: 'Books Finished',
        data: booksByMonth,
        max: Math.max(...booksByMonth, 8),
        color: '#60a5fa',
        format: (v) => `${v}`,
      },
      {
        key: 'mentorship',
        label: 'Mentorship Sessions',
        data: MENTORSHIP_MONTHLY,
        max: Math.max(...MENTORSHIP_MONTHLY, 18),
        color: '#f5b82e',
        format: (v) => `${v}`,
      },
      {
        key: 'travel',
        label: 'Travel Days',
        data: travelByMonth,
        max: Math.max(...travelByMonth, 16),
        color: '#34d399',
        format: (v) => `${v}d`,
      },
      {
        key: 'events',
        label: 'Offline Moments',
        data: eventsByMonth,
        max: Math.max(...eventsByMonth, 8),
        color: '#c084fc',
        format: (v) => `${v}`,
      },
    ];

    if (data.museums && data.museums.total > 0) {
      list.push({
        key: 'museums',
        label: 'Museum Visits',
        data: museumsByMonth,
        max: Math.max(...museumsByMonth, 8),
        color: '#fb7185',
        format: (v) => `${v}`,
      });
    }

    if (data.photos.ready) {
      list.push({
        key: 'photos',
        label: 'Photos Taken',
        data: photosByMonth,
        max: Math.max(...photosByMonth, 950),
        color: '#f97316',
        format: (v) => v.toLocaleString(),
      });
    }

    if (data.health?.ready) {
      list.push({
        key: 'steps',
        label: 'Daily Steps Avg',
        data: stepsByMonth,
        max: Math.max(...stepsByMonth, 9500),
        color: '#2dd4bf',
        format: (v) => (v > 0 ? `${v.toLocaleString()}/d` : '—'),
      });
    }

    return list;
  }, [data]);

  const toggleLayer = (key: LayerKey) => {
    setActiveLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const W = 860;
  const H = 336;
  const PL = 64;
  const PR = 66;
  const PT = 66;
  const PB = 42;
  const cw = W - PL - PR;
  const ch = H - PT - PB;
  const xAt = (i: number) => PL + (i / 11) * cw;
  const colW = cw / 11;

  const activeMilestone = hoveredMonth != null ? MILESTONES.find((ms) => ms.m === hoveredMonth) : null;

  return (
    <section
      style={{
        background: 'var(--bg-card)',
        color: '#f6f1e7',
        borderRadius: 'var(--radius-md)',
        padding: '1.45rem 1.5rem',
        border: '1px solid var(--border-subtle)',
        marginBottom: '2rem',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.85rem', marginBottom: '0.85rem' }}>
        <div>
          <p className="eyebrow" style={{ color: '#f3a683', marginBottom: '0.2rem' }}>
            Multi-Stream Year Pulse · Normalized Monthly Overlay
          </p>
          <h2 style={{ fontSize: '1.35rem', margin: 0, color: '#fffdf8', fontWeight: 800 }}>
            2026 Monthly Rhythm — All Data Streams Overlaid
          </h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: '#bdb5a8' }}>
            Toggle streams on/off and hover any month to compare books, mentorship, travel, offline life, museums, photos &amp; steps against 2026 milestones.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {seriesDefs.map((s) => {
            const on = activeLayers[s.key];
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleLayer(s.key)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.32rem 0.7rem',
                  borderRadius: 999,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  border: `1px solid ${on ? 'rgba(246,241,231,0.28)' : 'rgba(246,241,231,0.12)'}`,
                  background: on ? 'rgba(255,253,248,0.1)' : 'transparent',
                  color: on ? '#fffdf8' : '#8d8579',
                  opacity: on ? 1 : 0.55,
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: s.color, display: 'inline-block' }} />
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Month Readout Strip */}
      <div
        style={{
          minHeight: 38,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.6rem',
          padding: '0.48rem 0.85rem',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(255,253,248,0.06)',
          border: '1px solid rgba(255,253,248,0.09)',
          marginBottom: '0.85rem',
          fontSize: '0.8rem',
        }}
      >
        {hoveredMonth != null ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <strong style={{ color: '#fffdf8' }}>{MONTHS[hoveredMonth]} 2026</strong>
              {activeMilestone && (
                <span style={{ color: '#f5b82e', fontWeight: 700 }}>
                  ★ {activeMilestone.label} — {activeMilestone.sub}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
              {seriesDefs
                .filter((s) => activeLayers[s.key])
                .map((s) => (
                  <span key={s.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem', color: '#e8e0d2' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
                    <span>{s.label.split(' ')[0]}:</span>
                    <strong style={{ color: '#fffdf8' }}>{s.format(s.data[hoveredMonth])}</strong>
                  </span>
                ))}
            </div>
          </>
        ) : (
          <span style={{ color: '#a89f92' }}>
            Hover any month column below to inspect exact counts across all enabled data streams — try enabling <strong>Museum Visits</strong>, <strong>Photos Taken</strong>, or <strong>Daily Steps</strong> too!
          </span>
        )}
      </div>

      {/* Smooth Multi-Layer Spline SVG */}
      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}
          role="img"
          aria-label="2026 Monthly Rhythm overlaying books, mentorship, travel, offline moments, museums, photos, and steps"
          onMouseLeave={() => setHoveredMonth(null)}
        >
          {/* Hovered month spotlight column */}
          {hoveredMonth != null && (
            <rect
              x={xAt(hoveredMonth) - colW / 2}
              y={PT - 6}
              width={colW}
              height={ch + 12}
              rx={8}
              fill="rgba(255,253,248,0.07)"
            />
          )}

          {/* Month vertical gridlines + labels */}
          {MONTHS.map((m, i) => {
            const x = xAt(i);
            const isHov = hoveredMonth === i;
            return (
              <g key={m}>
                <line
                  x1={x}
                  y1={PT}
                  x2={x}
                  y2={H - PB}
                  stroke={isHov ? 'rgba(255,253,248,0.28)' : 'rgba(255,253,248,0.1)'}
                  strokeDasharray="3 4"
                />
                <text
                  x={x}
                  y={H - 14}
                  textAnchor="middle"
                  fill={isHov ? '#fffdf8' : '#a89f92'}
                  fontSize="12"
                  fontWeight={isHov ? '800' : '600'}
                >
                  {m}
                </text>
              </g>
            );
          })}

          {/* Staggered 2026 Milestone Pins (zero overlap / clipping) */}
          {MILESTONES.map((ms) => {
            const x = xAt(ms.m);
            const dotY = ms.tier === 1 ? PT - 32 : PT - 12;
            const textY = dotY - 11;
            return (
              <g key={ms.label} style={{ cursor: 'pointer' }} onMouseEnter={() => setHoveredMonth(ms.m)}>
                <line x1={x} y1={dotY + 5} x2={x} y2={H - PB} stroke="#f5b82e" strokeWidth="1.25" opacity="0.45" />
                <circle cx={x} cy={dotY} r="4.8" fill="#f5b82e" />
                <text x={x} y={textY} textAnchor="middle" fill="#fffdf8" fontSize="12" fontWeight="700">
                  {ms.label}
                </text>
              </g>
            );
          })}

          {/* Smooth Cubic Bezier Wave Paths */}
          {seriesDefs.map((s) => {
            if (!activeLayers[s.key]) return null;
            const pts = s.data.map((v, i) => [xAt(i), PT + ch - (v / s.max) * ch] as const);
            let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
            for (let i = 0; i < pts.length - 1; i++) {
              const [x0, y0] = pts[i];
              const [x1, y1] = pts[i + 1];
              const mx = (x0 + x1) / 2;
              d += ` C ${mx.toFixed(1)} ${y0.toFixed(1)}, ${mx.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
            }
            return (
              <g key={s.key}>
                <path d={d} fill="none" stroke={s.color} strokeWidth="2.8" strokeLinecap="round" opacity="0.95" />
                {pts.map(([px, py], i) => (
                  <circle
                    key={`${s.key}-${i}`}
                    cx={px}
                    cy={py}
                    r={hoveredMonth === i ? 6 : 4.2}
                    fill={s.color}
                    stroke="#1d1b19"
                    strokeWidth="2"
                  />
                ))}
              </g>
            );
          })}

          {/* Full-column invisible hover targets */}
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

      <p style={{ margin: '0.6rem 0 0', fontSize: '0.78rem', color: '#a89f92' }}>
        Clear year arc: heavy reading &amp; mentorship in H1 → March culture burst (8 museums) → summer travel &amp; Ghent mystery peak (949 photos) → Odin &amp; flat move (Sep–Oct) → October mentorship comeback &amp; November vibe-coding sprint.
      </p>
    </section>
  );
}
