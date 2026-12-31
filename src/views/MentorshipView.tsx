import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import {
  BlackworkDiamond,
  BlackworkStitchPatternDefs,
  EmbroideredBaseline,
} from '../components/BlackworkChartPrimitives';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import { ChartTooltip, InsightHeader } from '../components/ChartTooltip';
import { useChartTooltip } from '../components/useChartTooltip';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const BLOG_URL = 'https://www.elizabeth-rubel.com/personalprojects/2026-ux-mentorship-insights';

function rosettePath(cx: number, cy: number, rOuter: number, rInner: number, lobes = 14): string {
  const parts: string[] = [];
  const steps = lobes * 4;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const wave = Math.cos((i * Math.PI * 2) / 4);
    const r = rInner + ((wave + 1) / 2) * (rOuter - rInner);
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return `${parts.join(' ')} Z`;
}

const AWARDS = [
  { x: 76, val: '50', title: 'Top 50', date: 'Mar 2026', detail: 'Quarterly Top 50 Mentor in UX Design', fill: 'var(--chart-blue)', halo: false, outline: true },
  { x: 192, val: '1%', title: 'Top 1%', date: 'Apr 2026', detail: 'Monthly Top 1% Mentor in Design', fill: 'var(--chart-gold)', halo: true, outline: false },
  { x: 308, val: '1%', title: 'Top 1%', date: 'May 2026', detail: 'Monthly Top 1% Mentor in Design (15 sessions)', fill: 'var(--chart-gold)', halo: true, outline: false },
  { x: 424, val: '10', title: 'Top 10', date: 'Jun 2026', detail: 'Quarterly Top 10 Mentor in UX Design', fill: 'var(--chart-orange)', halo: false, outline: false },
  { x: 642, val: '1%', title: 'Top 1%', date: 'Oct 2026', detail: 'Returned from pause straight into Top 1% (15 sessions)', fill: 'var(--chart-gold)', halo: true, outline: false },
  { x: 762, val: '1%', title: 'Top 1%', date: 'Nov 2026', detail: 'Back-to-back monthly Top 1% · Top 2% Overall (Gold)', fill: 'var(--chart-gold)', halo: true, outline: false },
];

// Full-year 2026 documented sessions (89 total: 59 H1 + 0 Jul–Sep pause + 30 H2)
const CADENCE = [
  { m: 'Jan', v: 9, note: 'Strong winter start' },
  { m: 'Feb', v: 12, note: 'Early-year portfolio & interview sprint' },
  { m: 'Mar', v: 9, note: 'Quarterly Top 50 Mentor in UX Design' },
  { m: 'Apr', v: 10, note: 'First monthly Top 1% Mentor award' },
  { m: 'May', v: 15, peak: true, note: 'Spring peak · Top 1% Mentor' },
  { m: 'Jun', v: 4, note: 'Wound down before summer pause · Top 10 Quarterly' },
  { m: 'Jul', v: 0, pause: true, note: 'Intentional pause for family & mental health' },
  { m: 'Aug', v: 0, pause: true, note: 'Intentional pause for family & mental health' },
  { m: 'Sep', v: 0, pause: true, note: 'Intentional pause · Welcomed Odin' },
  { m: 'Oct', v: 15, peak: true, note: 'Returned straight to 15 sessions · Top 1% Mentor' },
  { m: 'Nov', v: 8, note: 'Back-to-back Top 1% Mentor award' },
  { m: 'Dec', v: 7, note: 'Closed the year at 89 documented sessions · Top 2% Overall (Gold)' },
];

const SENIORITY_SHIFT = [
  { label: 'Senior & Lead (6+ yrs)', y2025: 27, y2026: 43, color: 'var(--chart-gold)', note: 'Flipped from minority to the largest mentee group in 2026' },
  { label: 'Mid-Level (3–5 yrs)', y2025: 27, y2026: 33, color: 'var(--chart-blue)', note: 'Focused on leveling up to Senior and proving measurable impact' },
  { label: 'Students & Junior (0–2 yrs)', y2025: 46, y2026: 25, color: 'var(--chart-green)', note: 'Dropped from nearly half the cohort in 2025 to a quarter in 2026' },
];

const THEMATIC_SHIFTS = [
  { label: 'Substantive AI Discussion (H2)', before: 25, after: 96, unit: '%', color: 'var(--chart-gold)', detail: '26 of 27 late-2026 recorded calls touched AI (70% full-year notes)' },
  { label: 'Burnout & Career Anxiety (H2)', before: 18, after: 56, unit: '%', color: 'var(--chart-rose)', detail: 'Surfaced in 56% of late-2026 transcripts (28% full-year notes)' },
  { label: 'Side Projects & Weekend Builds', before: 18, after: 42, unit: '%', color: 'var(--chart-green)', detail: 'More than doubled as designers worked around workplace AI bans & NDAs' },
  { label: 'Designing for AI Agents', before: 3, after: 30, unit: '%', color: 'var(--chart-blue)', detail: 'Jumped 10–12× in session notes (and 48% of late-2026 calls)' },
];

const REGIONS = [
  { id: 'uk', name: 'United Kingdom', sub: 'UK-wide', menteePct: 30, sessPct: 22, note: 'Largest single mentee cohort (30% of designers)' },
  { id: 'in', name: 'India', sub: 'Multi-session coaching', menteePct: 27, sessPct: 51, note: 'Drove 51% of all session volume through deep multi-session arcs' },
  { id: 'us', name: 'United States', sub: 'East & West Coast', menteePct: 19, sessPct: 11, note: 'Senior & mid-level product designers navigating layoffs & leveling' },
  { id: 'eu', name: 'Europe (ex-UK)', sub: 'DK·DE·NL·PL·CH·AZ', menteePct: 16, sessPct: 11, note: 'UK + Europe combined nearly doubled to almost half the cohort' },
  { id: 'row', name: 'MEA & Asia-Pacific', sub: 'EG · TZ · AU', menteePct: 8, sessPct: 5, note: 'Global sessions spanning 12+ confirmed countries' },
];

export function MentorshipView({ data }: Props) {
  const [regionHighlight, setRegionHighlight] = useState<string | null>(null);
  const [reviewIdx, setReviewIdx] = useState(0);
  const { tip, showTip, moveTip, hideTip } = useChartTooltip();

  const m = data.mentorship;
  const currentRev = m.reviews[reviewIdx % Math.max(1, m.reviews.length)];

  const CW = 860;
  const CH = 264;
  const CPL = 48;
  const CPR = 32;
  const CPT = 36;
  const CPB = 40;
  const ccw = CW - CPL - CPR;
  const cch = CH - CPT - CPB;
  const cxAt = (i: number) => CPL + 26 + (i / (CADENCE.length - 1)) * (ccw - 42);
  const cyAt = (v: number) => CPT + cch - (v / 17.5) * cch;

  const smoothSeg = (indices: number[]) => {
    const pts = indices.map((i) => [cxAt(i), cyAt(CADENCE[i].v)] as [number, number]);
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const mx = (x0 + x1) / 2;
      d += ` C ${mx.toFixed(1)} ${y0.toFixed(1)}, ${mx.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }
    return d;
  };

  const h1Path = smoothSeg([0, 1, 2, 3, 4, 5]);
  const h2Path = smoothSeg([9, 10, 11]);
  const spLeft = cxAt(6) - 28;
  const spRight = cxAt(8) + 28;

  return (
    <div>
      <BlackworkPageHeader
        title="Mentorship"
        action={
          <a href={BLOG_URL} target="_blank" rel="noreferrer" className="bare-link">
            Read the full 2026 Mentorship Insights post <ExternalLink size={12} />
          </a>
        }
      />

      <section className="kpi-strip">
        <div className="kpi-cell">
          <span className="kpi-label">Sessions</span>
          <span className="kpi-value">89</span>
          <span className="kpi-note">+35% vs 66 in 2025</span>
        </div>
        <div className="kpi-cell">
          <span className="kpi-label">Designers</span>
          <span className="kpi-value">43</span>
          <span className="kpi-note">16 repeat mentees · 70% of sessions</span>
        </div>
        <div className="kpi-cell">
          <span className="kpi-label">Countries</span>
          <span className="kpi-value">12+</span>
          <span className="kpi-note">46% UK &amp; Europe · 51% sessions India</span>
        </div>
        <div className="kpi-cell">
          <span className="kpi-label">Recognition</span>
          <span className="kpi-value">6 awards</span>
          <span className="kpi-note">4× Top 1% · Top 2% Overall (Gold)</span>
        </div>
      </section>

      <BlackworkDivider variant="floret" />

      {/* INSIGHT 1: CADENCE & SUMMER PAUSE */}
      <section className="bare-section">
        <InsightHeader
          kicker="Insight 1 of 4 · Session Cadence"
          headline="89 sessions across intense sprints—even with an intentional three-month pause."
          summary={
            <>
              Surpassed 2025’s 66 sessions by <strong>+35%</strong> while stepping away from July to September for family and mental health. Momentum peaked at <strong>15 sessions in May</strong> and snapped straight back to <strong>15 in October</strong>.
            </>
          }
          accentColor="var(--chart-gold)"
        />

        <div style={{ overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${CW} ${CH}`} style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            {[5, 10, 15].map((tick) => {
              const y = cyAt(tick);
              return (
                <g key={tick}>
                  <line x1={CPL} y1={y} x2={CW - CPR} y2={y} stroke="var(--grid-line)" strokeDasharray="2 4" />
                  <text x={CPL - 10} y={y + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={12.5} fontWeight={600}>{tick}</text>
                </g>
              );
            })}
            <text x={CPL - 10} y={cyAt(0) + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={12.5} fontWeight={600}>0</text>
            <EmbroideredBaseline x1={CPL} x2={CW - CPR} y={cyAt(0)} />

            <rect x={spLeft} y={CPT - 8} width={spRight - spLeft} height={cch + 8} fill="var(--bg-subtle)" />
            <line x1={spLeft} y1={CPT - 8} x2={spLeft} y2={CPT + cch} stroke="var(--border-subtle)" strokeDasharray="3 4" />
            <line x1={spRight} y1={CPT - 8} x2={spRight} y2={CPT + cch} stroke="var(--border-subtle)" strokeDasharray="3 4" />
            <text x={(spLeft + spRight) / 2} y={CPT + 78} textAnchor="middle" fill="var(--ink-primary)" fontSize={12} fontWeight={700}>SUMMER PAUSE</text>
            <text x={(spLeft + spRight) / 2} y={CPT + 96} textAnchor="middle" fill="var(--ink-muted)" fontSize={12} fontStyle="italic">Jul – Sep</text>

            <path d={h1Path} fill="none" stroke="var(--chart-gold)" strokeWidth={5.5} strokeOpacity={0.16} strokeLinecap="round" />
            <path d={h2Path} fill="none" stroke="var(--chart-gold)" strokeWidth={5.5} strokeOpacity={0.16} strokeLinecap="round" />
            <path d={h1Path} fill="none" stroke="var(--chart-gold)" strokeWidth={2.1} strokeLinecap="round" />
            <path d={h2Path} fill="none" stroke="var(--chart-gold)" strokeWidth={2.1} strokeLinecap="round" />

            {CADENCE.map((c, i) => {
              const x = cxAt(i);
              const y = cyAt(c.v);
              const r = 12.5 + c.v * 0.8;
              const fill = c.peak ? 'var(--chart-gold)' : 'var(--chart-ink)';
              const payload = {
                kicker: c.pause ? 'Summer Pause' : c.peak ? 'Peak Sprint Month' : '2026 Mentorship',
                title: `${c.m} 2026`,
                subtitle: c.note,
                color: c.peak ? 'var(--chart-gold)' : 'var(--chart-ink)',
                lines: [
                  { label: 'Sessions', value: c.pause ? '0 (paused)' : `${c.v} sessions` },
                  { label: 'Share of year', value: c.pause ? '—' : `${Math.round((c.v / 89) * 100)}%` },
                ],
              };
              return (
                <g
                  key={c.m}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={(e) => showTip(e, payload)}
                  onMouseMove={(e) => moveTip(e, payload)}
                  onMouseLeave={hideTip}
                >
                  <text x={x} y={CH - 10} textAnchor="middle" fill={c.pause ? 'var(--ink-muted)' : 'var(--ink-primary)'} fontSize={12.5} fontWeight={c.pause ? 500 : 700}>
                    {c.m}
                  </text>
                  {c.pause ? (
                    <g>
                      <circle cx={x} cy={cyAt(0)} r={12} fill="transparent" />
                      <BlackworkDiamond cx={x} cy={cyAt(0)} color="var(--ink-muted)" size={4.5} />
                    </g>
                  ) : (
                    <>
                      {c.peak && (
                        <>
                          <line x1={x} y1={y + r} x2={x} y2={cyAt(0)} stroke="var(--chart-gold)" strokeWidth={1} strokeDasharray="1.5 3.5" opacity={0.55} />
                          <circle cx={x} cy={y} r={r + 6} fill="none" stroke={fill} strokeDasharray="2.5 3" strokeWidth={1.3} />
                        </>
                      )}
                      <circle cx={x} cy={y} r={r} fill={fill} stroke="var(--chart-halo)" strokeWidth={2} />
                      <text x={x} y={y + 4.5} textAnchor="middle" fill="var(--bg-paper)" fontSize={13} fontWeight={700}>{c.v}</text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      <BlackworkDivider variant="band" />

      {/* INSIGHT 2: SENIORITY FLIP & AI/BURNOUT THEMATIC SHIFTS (FROM DEC 18 BLOG) */}
      <section className="bare-section">
        <InsightHeader
          kicker="Insight 2 of 4 · How Conversations Shifted (2025 → 2026)"
          headline="Senior designers flipped to the majority—and 96% of late-year calls touched AI."
          summary={
            <>
              In 2025, nearly half of mentees (<strong>46%</strong>) were students or juniors breaking in. In 2026, <strong>Senior &amp; Lead designers jumped to 43%</strong>, agentic AI workflows surged <strong>10×</strong>, and burnout surfaced in <strong>56%</strong> of late-year transcripts.
            </>
          }
          accentColor="var(--chart-rose)"
        />

        <div className="two-col" style={{ alignItems: 'start' }}>
          {/* Left: 2025 vs 2026 Seniority Shift */}
          <div>
            <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
              <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                Mentee Seniority Flip (2025 → 2026)
              </h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.05rem' }}>
              {SENIORITY_SHIFT.map((row) => {
                const delta = row.y2026 - row.y2025;
                const payload = {
                  kicker: 'Seniority Shift',
                  title: row.label,
                  subtitle: row.note,
                  color: row.color,
                  lines: [
                    { label: '2025 cohort', value: `${row.y2025}%` },
                    { label: '2026 cohort', value: `${row.y2026}%` },
                    { label: 'YoY shift', value: `${delta >= 0 ? '+' : ''}${delta} pts` },
                  ],
                };
                return (
                  <div
                    key={row.label}
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={(e) => showTip(e, payload)}
                    onMouseMove={(e) => moveTip(e, payload)}
                    onMouseLeave={hideTip}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.92rem', marginBottom: '0.3rem' }}>
                      <strong>{row.label}</strong>
                      <span className="mono" style={{ color: 'var(--ink-secondary)' }}>
                        {row.y2025}% → <strong style={{ color: 'var(--ink-primary)' }}>{row.y2026}%</strong>{' '}
                        <span style={{ color: delta >= 0 ? 'var(--chart-gold)' : 'var(--ink-muted)' }}>
                          ({delta >= 0 ? `+${delta}` : delta})
                        </span>
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <div className="bar-track" style={{ height: 10 }}>
                        <div className="bar-fill" style={{ width: `${row.y2025 * 1.9}%`, background: 'var(--chart-neutral)' }} />
                      </div>
                      <div className="bar-track" style={{ height: 14 }}>
                        <div className="bar-fill" style={{ width: `${row.y2026 * 1.9}%`, background: row.color }} />
                      </div>
                    </div>
                  </div>
                );
              })}
              <p style={{ margin: '0.15rem 0 0', fontSize: '0.82rem', fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                Top stem = 2025 · Bottom colored stem = 2026 · 47% of 2026 mentees pivoted from non-UX backgrounds.
              </p>
            </div>
          </div>

          {/* Right: 2025 -> 2026 Thematic Surge */}
          <div>
            <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
              <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                What Took Over 2026 Calls
              </h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              {THEMATIC_SHIFTS.map((th) => {
                const payload = {
                  kicker: '2025 → 2026 Theme Shift',
                  title: th.label,
                  subtitle: th.detail,
                  color: th.color,
                  lines: [
                    { label: '2025 baseline', value: `${th.before}${th.unit}` },
                    { label: '2026 share', value: `${th.after}${th.unit}` },
                    { label: 'Change', value: `+${th.after - th.before} pts` },
                  ],
                };
                return (
                  <div
                    key={th.label}
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={(e) => showTip(e, payload)}
                    onMouseMove={(e) => moveTip(e, payload)}
                    onMouseLeave={hideTip}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.28rem' }}>
                      <strong>{th.label}</strong>
                      <span className="mono" style={{ color: 'var(--ink-secondary)' }}>
                        {th.before}% → <strong style={{ color: 'var(--ink-primary)' }}>{th.after}%</strong>
                      </span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${th.after}%`, background: th.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <BlackworkDivider variant="lattice" />

      {/* INSIGHT 3: GLOBAL REACH */}
      <section className="bare-section">
        <InsightHeader
          kicker="Insight 3 of 4 · Global Reach"
          headline="UK &amp; Europe nearly doubled in mentees—while Indian designers drove 51% of sessions."
          summary={
            <>
              Designers joined from <strong>12+ confirmed countries</strong>. While 63% of mentees booked a single focused review, the <strong>37% who returned</strong> accounted for <strong>70% of all sessions (62 of 89)</strong>.
            </>
          }
          accentColor="var(--chart-green)"
          controls={
            regionHighlight ? (
              <button className="toggle-btn" onClick={() => setRegionHighlight(null)}>
                Show all
              </button>
            ) : undefined
          }
        />

        <div style={{ overflowX: 'auto' }}>
          <svg viewBox="0 0 840 250" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <BlackworkStitchPatternDefs prefix="mentor-reach" />
            <text x={300} y={18} textAnchor="end" fill="var(--ink-primary)" fontSize={12} fontWeight={700}>MENTEES (n = 43)</text>
            <text x={420} y={18} textAnchor="middle" fill="var(--ink-muted)" fontSize={11.5} fontWeight={600}>REGION</text>
            <text x={540} y={18} textAnchor="start" fill="var(--ink-primary)" fontSize={12} fontWeight={700}>SESSIONS (n = 89)</text>
            <line x1={300} y1={28} x2={300} y2={232} stroke="var(--axis-line)" strokeWidth={1} />
            <line x1={540} y1={28} x2={540} y2={232} stroke="var(--axis-line)" strokeWidth={1} />

            {REGIONS.map((reg, i) => {
              const y = 38 + i * 38;
              const cy = y + 19;
              const lw = Math.max(10, (reg.menteePct / 58) * 215);
              const rw = Math.max(10, (reg.sessPct / 58) * 215);
              const isHot = regionHighlight === reg.id;
              const dim = regionHighlight !== null && !isHot;
              const payload = {
                kicker: 'Global Mentorship Reach',
                title: reg.name,
                subtitle: reg.note,
                color: 'var(--chart-gold)',
                lines: [
                  { label: 'Share of mentees', value: `${reg.menteePct}%`, color: 'var(--chart-green)' },
                  { label: 'Share of sessions', value: `${reg.sessPct}%`, color: 'var(--chart-gold)' },
                ],
                footer: 'Click row to spotlight',
              };
              return (
                <g
                  key={reg.id}
                  style={{ cursor: 'pointer' }}
                  opacity={dim ? 0.25 : 1}
                  onClick={() => setRegionHighlight(isHot ? null : reg.id)}
                  onMouseEnter={(e) => showTip(e, payload)}
                  onMouseMove={(e) => moveTip(e, payload)}
                  onMouseLeave={hideTip}
                >
                  {isHot && <rect x={16} y={y + 2} width={808} height={34} fill="var(--bg-subtle)" />}
                  <rect x={300 - lw} y={cy - 6.5} width={lw} height={13} fill="var(--chart-green)" fillOpacity={0.85} />
                  <rect x={300 - lw} y={cy - 6.5} width={lw} height={13} fill="url(#mentor-reach-lattice)" />
                  <BlackworkDiamond cx={300 - lw} cy={cy} color="var(--chart-green)" size={4.2} filled />
                  <text x={300 - lw - 10} y={cy + 4} textAnchor="end" fill="var(--ink-primary)" fontSize={12.5} fontWeight={700}>
                    {reg.menteePct}%
                  </text>

                  <text x={420} y={cy - 1} textAnchor="middle" fill="var(--ink-primary)" fontSize={13.5} fontWeight={700}>{reg.name}</text>
                  <text x={420} y={cy + 13} textAnchor="middle" fill="var(--ink-muted)" fontSize={11.5} fontStyle="italic">{reg.sub}</text>

                  <rect x={540} y={cy - 6.5} width={rw} height={13} fill="var(--chart-gold)" fillOpacity={0.88} />
                  <rect x={540} y={cy - 6.5} width={rw} height={13} fill="url(#mentor-reach-lattice)" />
                  <BlackworkDiamond cx={540 + rw} cy={cy} color="var(--chart-gold)" size={4.2} filled />
                  <text x={540 + rw + 10} y={cy + 4} textAnchor="start" fill="var(--ink-primary)" fontSize={12.5} fontWeight={700}>
                    {reg.sessPct}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      <BlackworkDivider variant="floret" />

      {/* INSIGHT 4: RECOGNITION TIMELINE */}
      <section className="bare-section">
        <InsightHeader
          kicker="Insight 4 of 4 · ADPList Recognition"
          headline="Six community awards—culminating in Top 2% Overall (Gold) for the full year."
          summary={
            <>
              Earned monthly <strong>Top 1% Mentor</strong> recognition in April, May, October, and November, plus quarterly Top 50 (March) and Top 10 (June) awards.
            </>
          }
          accentColor="var(--chart-gold)"
        />

        <div style={{ overflowX: 'auto' }}>
          <svg viewBox="0 0 860 185" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <line x1={38} y1={84} x2={822} y2={84} stroke="var(--border-subtle)" strokeWidth={1.5} />
            <rect x={486} y={24} width={94} height={120} fill="var(--bg-subtle)" />
            <line x1={486} y1={24} x2={486} y2={144} stroke="var(--border-subtle)" strokeDasharray="3 4" />
            <line x1={580} y1={24} x2={580} y2={144} stroke="var(--border-subtle)" strokeDasharray="3 4" />
            <text x={533} y={80} textAnchor="middle" fill="var(--ink-primary)" fontSize={12} fontWeight={700}>Pause</text>
            <text x={533} y={96} textAnchor="middle" fill="var(--ink-muted)" fontSize={11.5} fontStyle="italic">Jul–Sep</text>
            {AWARDS.map((a) => {
              const rOut = a.halo ? 36 : 31;
              const rIn = a.halo ? 31 : 27;
              const payload = {
                kicker: a.date,
                title: `ADPList ${a.title} Mentor`,
                subtitle: a.detail,
                color: a.fill,
              };
              return (
                <g
                  key={`${a.title}-${a.date}`}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={(e) => showTip(e, payload)}
                  onMouseMove={(e) => moveTip(e, payload)}
                  onMouseLeave={hideTip}
                >
                  {a.halo && (
                    <circle cx={a.x} cy={84} r={45} fill="none" stroke={a.fill} strokeDasharray="3 4" strokeWidth={1.4} opacity={0.75} />
                  )}
                  <path
                    d={rosettePath(a.x, 84, rOut, rIn, 14)}
                    fill={a.outline ? 'var(--bg-paper)' : a.fill}
                    stroke={a.outline ? a.fill : 'var(--chart-halo)'}
                    strokeWidth={a.outline ? 2.2 : 1.5}
                  />
                  <text x={a.x} y={90} textAnchor="middle" fill={a.outline ? 'var(--ink-primary)' : 'var(--bg-paper)'} fontSize={a.halo ? 19 : 17} fontWeight={700}>
                    {a.val}
                  </text>
                  <text x={a.x} y={156} textAnchor="middle" fill="var(--ink-primary)" fontSize={12.5} fontWeight={700}>{a.title}</text>
                  <text x={a.x} y={173} textAnchor="middle" fill="var(--ink-muted)" fontSize={12}>{a.date}</text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {currentRev && (
        <>
          <BlackworkDivider variant="band" />
          <section className="bare-section">
            <div className="section-bar">
              <div>
                <h2 className="block-title">
                  <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                  What Mentees Said ({m.reviews.length} reviews)
                </h2>
                <p className="block-sub">
                  100% tagged “Amazing problem solver” &amp; “Technically competent” ·{' '}
                  <a href={BLOG_URL} target="_blank" rel="noreferrer" className="bare-link">
                    Full Q&amp;A playbook on my blog <ExternalLink size={11} />
                  </a>
                </p>
              </div>
              <div className="control-group" style={{ alignItems: 'center' }}>
                <button
                  className="toggle-btn"
                  onClick={() => setReviewIdx((i) => (i - 1 + m.reviews.length) % m.reviews.length)}
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <span style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', padding: '0 0.25rem' }}>
                  {(reviewIdx % m.reviews.length) + 1} / {m.reviews.length}
                </span>
                <button
                  className="toggle-btn"
                  onClick={() => setReviewIdx((i) => (i + 1) % m.reviews.length)}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <blockquote style={{ margin: 0, maxWidth: '72ch', fontSize: '1.12rem', fontStyle: 'italic', lineHeight: 1.65, color: 'var(--ink-primary)' }}>
              “{currentRev.quote}”
            </blockquote>
            <p style={{ margin: '0.75rem 0 0', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
              <strong style={{ color: 'var(--ink-primary)' }}>{currentRev.author}</strong>
              {currentRev.role ? ` · ${currentRev.role}` : ''} · {currentRev.date}
            </p>
          </section>
        </>
      )}

      <ChartTooltip tip={tip} />
    </div>
  );
}
