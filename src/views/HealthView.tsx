import { useState } from 'react';
import {
  BlackworkDiamond,
  EmbroideredBaseline,
  FlorilegiumFloret,
} from '../components/BlackworkChartPrimitives';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const PEAK_DAY_LABELS: Record<string, string> = {
  '2026-06-28': 'Ghent Scavenger Hunt',
  '2026-03-07': 'Prague Weekend',
  '2026-04-10': 'Spring Long Walk (Day 1)',
  '2026-04-11': 'Spring Long Walk (Day 2)',
  '2026-11-20': 'Post-Dublin Trek',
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
    return <BlackworkPageHeader title="Movement & Sleep" meta="No data loaded" />;
  }

  const s = h.summary;
  const b = h.baseline2025;
  const weekly = h.weekly ?? [];
  const monthly = (h.monthly ?? []).filter((m) => m.daysTracked > 0);
  const topDays = h.topDays ?? [];
  const topWorkouts = h.topWorkouts ?? [];

  const W = 760;
  const H = 264;
  const padL = 46;
  const padR = 20;
  const padT = 26;
  const padB = 34;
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
  const stepsDeltaVs2025 = b ? s.avgDailySteps - b.avgDailySteps : null;

  return (
    <div>
      <BlackworkPageHeader title="Movement & Sleep" meta={`${s.daysTracked} days tracked`} />

      <section className="kpi-strip">
        <div className="kpi-cell">
          <span className="kpi-label">Total Steps</span>
          <span className="kpi-value">{(s.totalSteps / 1_000_000).toFixed(2)}M</span>
          <span className="kpi-note">
            {s.avgDailySteps.toLocaleString()}/d
            {stepsDeltaVs2025 != null ? ` (${stepsDeltaVs2025 >= 0 ? `+${stepsDeltaVs2025}` : stepsDeltaVs2025} vs 2025)` : ''}
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Distance</span>
          <span className="kpi-value">{Math.round(s.totalDistanceKm).toLocaleString()} km</span>
          <span className="kpi-note">{Math.round(s.totalDistanceMiles).toLocaleString()} mi · {s.days10kPlus} days 10k+</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Avg Sleep</span>
          <span className="kpi-value">{s.avgSleepHrs ?? '—'} hrs</span>
          <span className="kpi-note">
            {s.avgSleepScore != null ? `Score ${s.avgSleepScore} · ` : ''}
            {s.sleepNightsTracked} nights
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Workouts</span>
          <span className="kpi-value">{s.totalWorkouts}</span>
          <span className="kpi-note">
            {s.totalWorkoutHours ?? 0} hrs{s.avgRestingHr != null ? ` · ${s.avgRestingHr} bpm RHR` : ''}
          </span>
        </div>
      </section>

      <BlackworkDivider variant="floret" />

      <section className="bare-section">
        <div className="section-bar">
          <h2 className="block-title">
            <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
            Weekly Daily-Step Average
          </h2>
          <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
            {activeWeek ? (
              <span>
                Week of <strong style={{ color: 'var(--ink-primary)' }}>{fmtDateShort(activeWeek.weekStart)}</strong>:{' '}
                <strong style={{ color: 'var(--ink-primary)' }}>{activeWeek.avgSteps.toLocaleString()}/d</strong> ({activeWeek.totalSteps.toLocaleString()} total)
              </span>
            ) : (
              <span style={{ color: 'var(--ink-muted)', fontStyle: 'italic' }}>Hover week to inspect</span>
            )}
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', minWidth: 560, display: 'block' }} role="img" aria-label="Weekly average steps across 2026">
            {[4000, 8000, 12000].filter((v) => v <= yMax).map((val) => (
              <g key={val}>
                <line x1={padL} x2={W - padR} y1={yPos(val)} y2={yPos(val)} stroke="var(--grid-line)" strokeDasharray="2 4" />
                <text x={padL - 8} y={yPos(val) + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">
                  {`${val / 1000}k`}
                </text>
              </g>
            ))}
            <text x={padL - 8} y={yPos(0) + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">0</text>
            <EmbroideredBaseline x1={padL} x2={W - padR} y={yPos(0)} />

            {areaPath && <path d={areaPath} fill="var(--chart-green)" fillOpacity="0.1" />}

            <line
              x1={padL}
              x2={W - padR}
              y1={yPos(s.avgDailySteps)}
              y2={yPos(s.avgDailySteps)}
              stroke="var(--chart-gold)"
              strokeWidth="1.35"
              strokeDasharray="4 3"
            />
            <text x={W - padR} y={14} textAnchor="end" fontSize="12" fontStyle="italic" fontWeight="600" fill="var(--ink-primary)">
              --- 2026 avg: {s.avgDailySteps.toLocaleString()}/d{b ? ` (2025: ${b.avgDailySteps.toLocaleString()})` : ''}
            </text>

            <path d={linePath} fill="none" stroke="var(--chart-green)" strokeWidth="1.85" strokeLinejoin="round" />

            {weekly.map((w, i) => {
              const cx = xPos(i);
              const cy = yPos(w.avgSteps);
              const isHov = hoveredWeek === i;
              const isPeak = w.avgSteps >= 8500;
              return (
                <g key={w.weekStart} onMouseEnter={() => setHoveredWeek(i)} onMouseLeave={() => setHoveredWeek(null)} style={{ cursor: 'pointer' }}>
                  {isPeak ? (
                    <>
                      <line x1={cx} y1={cy} x2={cx} y2={yPos(0)} stroke="var(--chart-gold)" strokeWidth="0.9" strokeDasharray="1.5 3.5" opacity="0.5" />
                      <FlorilegiumFloret cx={cx} cy={cy} color="var(--chart-gold)" size={isHov ? 6.5 : 5} gilded={isHov} />
                    </>
                  ) : (
                    <BlackworkDiamond cx={cx} cy={cy} color="var(--chart-green)" size={isHov ? 4.8 : 3.2} filled={isHov} />
                  )}
                  <rect x={cx - 7} y={padT} width={14} height={innerH} fill="transparent" />
                </g>
              );
            })}

            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((label, idx) => {
              const approxIdx = Math.min(weekly.length - 1, Math.round((idx / 10.6) * (weekly.length - 1)));
              return (
                <text key={label} x={xPos(approxIdx)} y={H - 10} textAnchor="middle" fontSize="12" fill="var(--ink-muted)">
                  {label}
                </text>
              );
            })}
          </svg>
        </div>
      </section>

      <BlackworkDivider variant="lattice" />

      <section className="bare-section">
        <div className="two-col">
          <div>
            <div className="section-bar">
              <h2 className="block-title">
                <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                {monthlyMode === 'steps' ? 'Monthly Steps' : 'Monthly Sleep'}
              </h2>
              <div className="control-group">
                <button className={`toggle-btn ${monthlyMode === 'steps' ? 'active' : ''}`} onClick={() => setMonthlyMode('steps')}>
                  Steps
                </button>
                <button className={`toggle-btn ${monthlyMode === 'sleep' ? 'active' : ''}`} onClick={() => setMonthlyMode('sleep')}>
                  Sleep
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {monthly.map((m) => {
                if (monthlyMode === 'steps') {
                  return (
                    <div key={m.month} className="bar-row" style={{ gridTemplateColumns: '48px 1fr 115px' }}>
                      <span style={{ fontWeight: 600 }}>{m.month.slice(0, 3)}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${(m.avgSteps / maxMonthSteps) * 100}%`,
                            background: m.avgSteps >= 8000 ? 'var(--chart-blue)' : m.avgSteps >= 7200 ? 'var(--chart-orange)' : 'var(--chart-green)',
                          }}
                        />
                      </div>
                      <span className="mono" style={{ textAlign: 'right', color: 'var(--ink-secondary)', fontSize: '0.86rem' }}>
                        {m.avgSteps.toLocaleString()}/d · {m.days10k}×
                      </span>
                    </div>
                  );
                }
                const sleepVal = m.avgSleepHrs ?? 0;
                const pct = Math.max(10, Math.min(100, ((sleepVal - 6.5) / 2.5) * 100));
                return (
                  <div key={m.month} className="bar-row" style={{ gridTemplateColumns: '48px 1fr 100px' }}>
                    <span style={{ fontWeight: 600 }}>{m.month.slice(0, 3)}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${pct}%`,
                          background: sleepVal >= 8.4 ? 'var(--chart-violet)' : 'var(--chart-blue)',
                        }}
                      />
                    </div>
                    <span className="mono" style={{ textAlign: 'right', color: 'var(--ink-secondary)', fontSize: '0.86rem' }}>
                      {sleepVal.toFixed(2)}h · {m.avgSleepScore ?? '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <div className="section-bar">
                <h2 className="block-title">
                  <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                  Workouts ({s.totalWorkoutHours ?? 0}h)
                </h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {topWorkouts.slice(0, 6).map((w) => (
                  <div key={w.activity} className="bar-row" style={{ gridTemplateColumns: '115px 1fr 94px' }}>
                    <span style={{ fontWeight: 600 }}>{w.activity}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.max(4, (w.count / maxWorkoutCount) * 100)}%`,
                          background: w.activity.includes('Swim') ? 'var(--chart-blue)' : w.activity === 'Dancing' ? 'var(--chart-rose)' : 'var(--chart-green)',
                        }}
                      />
                    </div>
                    <span className="mono" style={{ textAlign: 'right', color: 'var(--ink-secondary)', fontSize: '0.86rem' }}>
                      {w.count}× · {(w.totalMins / 60).toFixed(1)}h
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="section-bar">
                <h2 className="block-title">
                  <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                  Top 5 Step Days
                </h2>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Day</th>
                    <th style={{ textAlign: 'right' }}>Steps</th>
                    <th style={{ textAlign: 'right' }}>km</th>
                  </tr>
                </thead>
                <tbody>
                  {topDays.map((d) => (
                    <tr key={d.date}>
                      <td className="mono" style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{fmtDateShort(d.date)}</td>
                      <td style={{ color: 'var(--ink-secondary)' }}>{PEAK_DAY_LABELS[d.date] ?? '—'}</td>
                      <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{d.steps.toLocaleString()}</td>
                      <td className="mono" style={{ textAlign: 'right', color: 'var(--ink-muted)' }}>{d.distanceKm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
