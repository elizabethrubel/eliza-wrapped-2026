import { useState } from 'react';
import { Activity, Compass, Footprints, Heart, Moon } from 'lucide-react';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const PEAK_DAY_LABELS: Record<string, string> = {
  '2026-06-28': 'Ghent Scavenger Hunt & Murder Mystery',
  '2026-03-07': 'Prague Weekend Exploring',
  '2026-04-10': 'Spring Long Walk (Day 1)',
  '2026-04-11': 'Spring Long Walk (Day 2)',
  '2026-11-20': 'Autumn Post-Dublin Trek',
};

function fmtDateShort(iso: string) {
  const [, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[Number(m) - 1] ?? m} ${Number(d)}`;
}

export function HealthView({ data }: Props) {
  const h = data.health;
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);
  const [monthlyMode, setMonthlyMode] = useState<'steps' | 'sleep'>('steps');

  if (!h?.ready || !h.summary) {
    return (
      <section className="card">
        <p className="eyebrow">Google Health (Fitbit) Takeout</p>
        <h1 className="section-title">Movement &amp; Sleep</h1>
        <p className="lead-copy">Run <code>scripts/analyze_google_health.py</code> and <code>npm run sync</code> to load Fitbit Takeout data.</p>
      </section>
    );
  }

  const s = h.summary;
  const b = h.baseline2025;
  const weekly = h.weekly ?? [];
  const monthly = (h.monthly ?? []).filter((m) => m.daysTracked > 0);
  const topDays = h.topDays ?? [];
  const topWorkouts = h.topWorkouts ?? [];

  // Weekly SVG Chart geometry
  const W = 760;
  const H = 265;
  const padL = 48;
  const padR = 24;
  const padT = 26;
  const padB = 36;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const maxWkSteps = Math.max(...weekly.map((w) => w.avgSteps), 12000);
  const yMax = Math.ceil(maxWkSteps / 2000) * 2000;

  const xPos = (i: number) => padL + (weekly.length > 1 ? (i / (weekly.length - 1)) * innerW : 0);
  const yPos = (val: number) => padT + innerH - (val / yMax) * innerH;

  const linePath = weekly
    .map((w, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(w.avgSteps).toFixed(1)}`)
    .join(' ');

  const areaPath =
    weekly.length > 0
      ? `M ${xPos(0).toFixed(1)} ${yPos(0).toFixed(1)} ` +
        weekly.map((w, i) => `L ${xPos(i).toFixed(1)} ${yPos(w.avgSteps).toFixed(1)}`).join(' ') +
        ` L ${xPos(weekly.length - 1).toFixed(1)} ${yPos(0).toFixed(1)} Z`
      : '';

  const activeWeek = hoveredWeek != null ? weekly[hoveredWeek] : null;
  const maxMonthSteps = Math.max(...monthly.map((m) => m.avgSteps), 1);
  const maxWorkoutCount = Math.max(...topWorkouts.map((w) => w.count), 1);
  const stepsDeltaVs2025 = b ? s.avgDailySteps - b.avgDailySteps : 0;

  return (
    <div>
      <div className="section-header">
        <div>
          <p className="eyebrow">Google Health (Fitbit) · {s.daysTracked} Days Tracked YTD</p>
          <h1 className="section-title">Movement &amp; Sleep</h1>
          <p className="lead-copy" style={{ marginTop: '0.3rem' }}>
            {s.totalDistanceKm.toLocaleString()} km walked ({s.totalDistanceMiles.toLocaleString()} miles — roughly London to Rome), averaging <strong>{s.avgDailySteps.toLocaleString()} steps/day</strong> and <strong>{s.avgSleepHrs ?? '—'} hours of sleep</strong>.
          </p>
        </div>
        <span className="status-tag status-yes">Takeout Live</span>
      </div>

      {/* Headline KPI Row */}
      <div className="stat-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-tile" style={{ cursor: 'default' }}>
          <span className="stat-label">
            <Footprints size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            Total 2026 Steps
          </span>
          <div className="stat-value-row">
            <span className="stat-value">{(s.totalSteps / 1_000_000).toFixed(2)}M</span>
            {b && (
              <span className={`delta-pill ${stepsDeltaVs2025 >= 0 ? 'delta-up' : 'delta-neutral'}`}>
                {stepsDeltaVs2025 >= 0 ? `+${stepsDeltaVs2025}` : stepsDeltaVs2025}/day vs 2025
              </span>
            )}
          </div>
          <p className="stat-sub">
            {s.avgDailySteps.toLocaleString()}/day avg · {s.days10kPlus} days over 10,000 steps
          </p>
        </div>

        <div className="stat-tile" style={{ cursor: 'default' }}>
          <span className="stat-label">
            <Compass size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            Distance Walked
          </span>
          <div className="stat-value-row">
            <span className="stat-value" style={{ color: 'var(--accent-forest)' }}>{Math.round(s.totalDistanceKm).toLocaleString()} km</span>
            <span className="delta-pill delta-neutral">{Math.round(s.totalDistanceMiles).toLocaleString()} mi</span>
          </div>
          <p className="stat-sub">
            Roughly London to Rome on foot · Peak day {s.peakSteps.toLocaleString()} steps
          </p>
        </div>

        <div className="stat-tile" style={{ cursor: 'default' }}>
          <span className="stat-label">
            <Moon size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            Nightly Sleep
          </span>
          <div className="stat-value-row">
            <span className="stat-value">{s.avgSleepHrs ?? '—'} hrs</span>
            {s.avgSleepScore != null && (
              <span className="delta-pill delta-up">Score {s.avgSleepScore}</span>
            )}
          </div>
          <p className="stat-sub">
            Peaked Oct–Nov at 8.5 hrs/night · {s.sleepNightsTracked} nights tracked
          </p>
        </div>

        <div className="stat-tile" style={{ cursor: 'default' }}>
          <span className="stat-label">
            <Activity size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            Logged Workouts
          </span>
          <div className="stat-value-row">
            <span className="stat-value">{s.totalWorkouts}</span>
            {s.totalWorkoutHours != null && (
              <span className="delta-pill delta-neutral">{s.totalWorkoutHours} hrs</span>
            )}
          </div>
          <p className="stat-sub">
            273 outdoor walks · 19 swims · 8 dancing · 6 bike rides
          </p>
        </div>
      </div>

      {/* Main Feature Chart: 48-Week Step Trajectory */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>48-Week Trajectory · Fitbit Step Stream</p>
            <h2 style={{ fontSize: '1.35rem', margin: 0 }}>2026 Weekly Daily-Step Average</h2>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', textAlign: 'right' }}>
            {activeWeek ? (
              <span>
                Week of <strong>{fmtDateShort(activeWeek.weekStart)}</strong>:{' '}
                <strong style={{ color: 'var(--accent-forest)' }}>
                  {activeWeek.avgSteps.toLocaleString()} steps/day
                </strong>{' '}
                ({activeWeek.totalSteps.toLocaleString()} total)
              </span>
            ) : (
              <span>Hover any week to inspect daily average</span>
            )}
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', minWidth: 560, display: 'block' }} role="img" aria-label="Weekly average steps across 2026">
            {/* Horizontal gridlines */}
            {[0, 4000, 8000, 12000].filter((v) => v <= yMax).map((val) => (
              <g key={val}>
                <line x1={padL} x2={W - padR} y1={yPos(val)} y2={yPos(val)} stroke="rgba(245,240,230,0.11)" strokeDasharray={val === 0 ? undefined : '3 4'} />
                <text x={padL - 8} y={yPos(val) + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">
                  {val === 0 ? '0' : `${val / 1000}k`}
                </text>
              </g>
            ))}

            {/* Shaded area */}
            {areaPath && <path d={areaPath} fill="rgba(52, 211, 153, 0.14)" />}

            {/* 2026 daily average dashed line */}
            <line
              x1={padL}
              x2={W - padR}
              y1={yPos(s.avgDailySteps)}
              y2={yPos(s.avgDailySteps)}
              stroke="#34d399"
              strokeWidth="1.75"
              strokeDasharray="5 4"
            />
            <text x={W - padR - 4} y={yPos(s.avgDailySteps) - 7} textAnchor="end" fontSize="12" fontWeight="700" fill="#34d399">
              2026 avg: {s.avgDailySteps.toLocaleString()}/day{b ? ` (2025: ${b.avgDailySteps.toLocaleString()})` : ''}
            </text>

            {/* Main weekly trajectory */}
            <path d={linePath} fill="none" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinejoin="round" />

            {/* Interactive weekly points */}
            {weekly.map((w, i) => {
              const cx = xPos(i);
              const cy = yPos(w.avgSteps);
              const isHov = hoveredWeek === i;
              return (
                <g key={w.weekStart} onMouseEnter={() => setHoveredWeek(i)} onMouseLeave={() => setHoveredWeek(null)} style={{ cursor: 'pointer' }}>
                  <circle cx={cx} cy={cy} r={isHov ? 6 : 3.4} fill={w.avgSteps >= 8000 ? '#f47238' : '#34d399'} stroke="var(--bg-card)" strokeWidth="1.5" />
                  <rect x={cx - 7} y={padT} width={14} height={innerH} fill="transparent" />
                </g>
              );
            })}

            {/* Month axis ticks */}
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((label, idx) => {
              const approxIdx = Math.min(weekly.length - 1, Math.round((idx / 10.6) * (weekly.length - 1)));
              return (
                <text key={label} x={xPos(approxIdx)} y={H - 12} textAnchor="middle" fontSize="12" fill="var(--ink-muted)">
                  {label}
                </text>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Two-Column Detail: Monthly Cadence (Steps/Sleep toggle) + Peak Days & Workouts */}
      <div className="two-col" style={{ marginBottom: '1.5rem' }}>
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <div>
              <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>Monthly Breakdown</p>
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>
                {monthlyMode === 'steps' ? 'Daily Average Steps & 10k+ Days' : 'Nightly Sleep Hours & Sleep Score'}
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <button
                className={monthlyMode === 'steps' ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                onClick={() => setMonthlyMode('steps')}
              >
                Steps
              </button>
              <button
                className={monthlyMode === 'sleep' ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                onClick={() => setMonthlyMode('sleep')}
              >
                Sleep
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {monthly.map((m) => {
              if (monthlyMode === 'steps') {
                return (
                  <div key={m.month} className="bar-row">
                    <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{m.month.slice(0, 3)}</span>
                    <div className="bar-track">
                      <div
                        style={{
                          width: `${(m.avgSteps / maxMonthSteps) * 100}%`,
                          height: '100%',
                          background: m.avgSteps >= 8000 ? 'var(--accent-cobalt)' : m.avgSteps >= 7200 ? 'var(--accent-orange)' : 'var(--accent-forest)',
                          borderRadius: 'inherit',
                        }}
                      />
                    </div>
                    <span style={{ textAlign: 'right', fontSize: '0.78rem', fontWeight: 600, minWidth: 88 }}>
                      {m.avgSteps.toLocaleString()}/d · {m.days10k}×10k
                    </span>
                  </div>
                );
              }
              const sleepVal = m.avgSleepHrs ?? 0;
              const pct = Math.max(10, Math.min(100, ((sleepVal - 6.5) / 2.5) * 100));
              return (
                <div key={m.month} className="bar-row">
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{m.month.slice(0, 3)}</span>
                  <div className="bar-track">
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: sleepVal >= 8.4 ? 'var(--accent-plum)' : 'var(--accent-cobalt)',
                        borderRadius: 'inherit',
                      }}
                    />
                  </div>
                  <span style={{ textAlign: 'right', fontSize: '0.78rem', fontWeight: 600, minWidth: 96 }}>
                    {sleepVal.toFixed(2)}h · ★{m.avgSleepScore ?? '—'}
                  </span>
                </div>
              );
            })}
          </div>
          {s.avgRestingHr != null && (
            <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.82rem', color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Heart size={14} color="var(--accent-rose)" />
              <span>
                Average Resting Heart Rate: <strong>{s.avgRestingHr} bpm</strong> (2025 baseline: {b?.avgRestingHr ?? '—'} bpm)
              </span>
            </div>
          )}
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Peak Step Days */}
          <section className="card">
            <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>Biggest Days on Foot</p>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.85rem' }}>Top 5 Step Days of 2026</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {topDays.map((d, idx) => (
                <div
                  key={d.date}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.55rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    background: idx === 0 ? 'var(--accent-orange-soft)' : 'var(--bg-paper)',
                    border: `1px solid ${idx === 0 ? 'rgba(228,87,36,0.3)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                      #{idx + 1} · {fmtDateShort(d.date)}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                      {PEAK_DAY_LABELS[d.date] ?? 'High-activity day'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: idx === 0 ? 'var(--accent-orange)' : 'var(--ink-primary)' }}>
                      {d.steps.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>{d.distanceKm} km</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Workout Mix */}
          <section className="card">
            <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>Exercise Log · {s.totalWorkoutHours ?? 0} Hours Total</p>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.85rem' }}>How 2026 Moved</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {topWorkouts.slice(0, 6).map((w) => (
                <div key={w.activity} className="bar-row">
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, minWidth: 105 }}>{w.activity}</span>
                  <div className="bar-track">
                    <div
                      style={{
                        width: `${Math.max(5, (w.count / maxWorkoutCount) * 100)}%`,
                        height: '100%',
                        background: w.activity.includes('Swim') ? 'var(--accent-cobalt)' : w.activity === 'Dancing' ? 'var(--accent-rose)' : 'var(--accent-forest)',
                        borderRadius: 'inherit',
                      }}
                    />
                  </div>
                  <span style={{ textAlign: 'right', fontSize: '0.78rem', fontWeight: 600, minWidth: 88 }}>
                    {w.count}× · {(w.totalMins / 60).toFixed(1)}h
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
