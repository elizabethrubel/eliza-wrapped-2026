import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  BlackworkDiamond,
  BlackworkStitchPatternDefs,
  EmbroideredBaseline,
} from '../components/BlackworkChartPrimitives';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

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
  { x: 90, val: '50', title: 'Top 50', date: 'Mar 2026', fill: 'var(--chart-blue)', halo: false, outline: true },
  { x: 225, val: '1%', title: 'Top 1%', date: 'Apr 2026', fill: 'var(--chart-gold)', halo: true, outline: false },
  { x: 365, val: '1%', title: 'Top 1%', date: 'May 2026', fill: 'var(--chart-gold)', halo: true, outline: false },
  { x: 500, val: '10', title: 'Top 10', date: 'Jun 2026', fill: 'var(--chart-orange)', halo: false, outline: false },
  { x: 775, val: '1%', title: 'Top 1%', date: 'Oct 2026', fill: 'var(--chart-gold)', halo: true, outline: false },
];

const CADENCE = [
  { m: 'Jan', v: 9 },
  { m: 'Feb', v: 12 },
  { m: 'Mar', v: 9 },
  { m: 'Apr', v: 10 },
  { m: 'May', v: 15, peak: true },
  { m: 'Jun', v: 4 },
  { m: 'Jul', v: 0, pause: true },
  { m: 'Aug', v: 0, pause: true },
  { m: 'Sep', v: 0, pause: true },
  { m: 'Oct', v: 15, peak: true },
  { m: 'Nov*', v: 8 },
];

const REGIONS = [
  { id: 'uk', name: 'United Kingdom', sub: 'UK-wide', menteePct: 32, mentees: 11, sessPct: 20, sessions: 16 },
  { id: 'in', name: 'India', sub: 'Multi-session', menteePct: 26, mentees: 9, sessPct: 52, sessions: 43 },
  { id: 'eu', name: 'Europe (ex-UK)', sub: 'DK·DE·NL·PL·CH·AZ', menteePct: 18, mentees: 6, sessPct: 8, sessions: 7 },
  { id: 'us', name: 'United States', sub: 'East & West', menteePct: 15, mentees: 5, sessPct: 6, sessions: 5 },
  { id: 'mea', name: 'Middle East & Africa', sub: 'EG · TZ', menteePct: 6, mentees: 2, sessPct: 2, sessions: 2 },
  { id: 'ap', name: 'Asia-Pacific', sub: 'Australia', menteePct: 3, mentees: 1, sessPct: 1, sessions: 1 },
];

export function MentorshipView({ data }: Props) {
  const [regionHighlight, setRegionHighlight] = useState<string | null>(null);
  const [reviewIdx, setReviewIdx] = useState(0);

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
  const cxAt = (i: number) => CPL + 28 + (i / (CADENCE.length - 1)) * (ccw - 44);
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
  const h2Path = smoothSeg([9, 10]);
  const spLeft = cxAt(6) - 32;
  const spRight = cxAt(8) + 32;

  return (
    <div>
      <BlackworkPageHeader title="Mentorship" meta="ADPList · 2026" />

      <section className="kpi-strip">
        <div className="kpi-cell">
          <span className="kpi-label">Sessions</span>
          <span className="kpi-value">82</span>
          <span className="kpi-note">+24% vs 66 in 2025</span>
        </div>
        <div className="kpi-cell">
          <span className="kpi-label">Designers</span>
          <span className="kpi-value">39</span>
          <span className="kpi-note">4 returning from 2025</span>
        </div>
        <div className="kpi-cell">
          <span className="kpi-label">Countries</span>
          <span className="kpi-value">12+</span>
          <span className="kpi-note">50% UK &amp; Europe</span>
        </div>
        <div className="kpi-cell">
          <span className="kpi-label">Awards</span>
          <span className="kpi-value">5</span>
          <span className="kpi-note">3× Top 1% Mentor</span>
        </div>
      </section>

      <BlackworkDivider variant="floret" />

      <section className="bare-section">
        <div className="section-bar">
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              Monthly Session Cadence
            </h2>
            <p className="block-sub">H1: 59 sessions · Summer pause Jul–Sep · H2: 23 sessions</p>
          </div>
        </div>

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

            {/* Double-threaded Goldwork glow + crisp thread */}
            <path d={h1Path} fill="none" stroke="var(--chart-gold)" strokeWidth={5.5} strokeOpacity={0.16} strokeLinecap="round" />
            <path d={h2Path} fill="none" stroke="var(--chart-gold)" strokeWidth={5.5} strokeOpacity={0.16} strokeLinecap="round" />
            <path d={h1Path} fill="none" stroke="var(--chart-gold)" strokeWidth={2.1} strokeLinecap="round" />
            <path d={h2Path} fill="none" stroke="var(--chart-gold)" strokeWidth={2.1} strokeLinecap="round" />

            {CADENCE.map((c, i) => {
              const x = cxAt(i);
              const y = cyAt(c.v);
              const r = 13 + c.v * 0.85;
              const fill = c.peak ? 'var(--chart-gold)' : 'var(--chart-ink)';
              return (
                <g key={c.m}>
                  <text x={x} y={CH - 10} textAnchor="middle" fill={c.pause ? 'var(--ink-muted)' : 'var(--ink-primary)'} fontSize={12.5} fontWeight={c.pause ? 500 : 700}>
                    {c.m}
                  </text>
                  {c.pause ? (
                    <BlackworkDiamond cx={x} cy={cyAt(0)} color="var(--ink-muted)" size={4} />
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

      <section className="bare-section">
        <div className="section-bar">
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              Global Reach — Mentees vs. Sessions
            </h2>
            <p className="block-sub">Click a region to spotlight</p>
          </div>
          {regionHighlight && (
            <button className="toggle-btn" onClick={() => setRegionHighlight(null)}>
              Show all
            </button>
          )}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <svg viewBox="0 0 840 284" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <BlackworkStitchPatternDefs prefix="mentor-reach" />
            <text x={300} y={18} textAnchor="end" fill="var(--ink-primary)" fontSize={12} fontWeight={700}>MENTEES (n = 34)</text>
            <text x={420} y={18} textAnchor="middle" fill="var(--ink-muted)" fontSize={11.5} fontWeight={600}>REGION</text>
            <text x={540} y={18} textAnchor="start" fill="var(--ink-primary)" fontSize={12} fontWeight={700}>SESSIONS (n = 82)</text>
            <line x1={300} y1={28} x2={300} y2={266} stroke="var(--axis-line)" strokeWidth={1} />
            <line x1={540} y1={28} x2={540} y2={266} stroke="var(--axis-line)" strokeWidth={1} />

            {REGIONS.map((reg, i) => {
              const y = 38 + i * 38;
              const cy = y + 19;
              const lw = Math.max(10, (reg.menteePct / 58) * 215);
              const rw = Math.max(10, (reg.sessPct / 58) * 215);
              const isHot = regionHighlight === reg.id;
              const dim = regionHighlight !== null && !isHot;
              return (
                <g
                  key={reg.id}
                  style={{ cursor: 'pointer' }}
                  opacity={dim ? 0.25 : 1}
                  onClick={() => setRegionHighlight(isHot ? null : reg.id)}
                >
                  {isHot && <rect x={16} y={y + 2} width={808} height={34} fill="var(--bg-subtle)" />}
                  <rect x={300 - lw} y={cy - 6.5} width={lw} height={13} fill="var(--chart-green)" fillOpacity={0.85} />
                  <rect x={300 - lw} y={cy - 6.5} width={lw} height={13} fill="url(#mentor-reach-lattice)" />
                  <BlackworkDiamond cx={300 - lw} cy={cy} color="var(--chart-green)" size={4.2} filled />
                  <text x={300 - lw - 10} y={cy + 4} textAnchor="end" fill="var(--ink-primary)" fontSize={12.5} fontWeight={700}>
                    {reg.menteePct}% <tspan fill="var(--ink-muted)" fontWeight={500}>({reg.mentees})</tspan>
                  </text>

                  <text x={420} y={cy - 1} textAnchor="middle" fill="var(--ink-primary)" fontSize={13.5} fontWeight={700}>{reg.name}</text>
                  <text x={420} y={cy + 13} textAnchor="middle" fill="var(--ink-muted)" fontSize={11.5} fontStyle="italic">{reg.sub}</text>

                  <rect x={540} y={cy - 6.5} width={rw} height={13} fill="var(--chart-gold)" fillOpacity={0.88} />
                  <rect x={540} y={cy - 6.5} width={rw} height={13} fill="url(#mentor-reach-lattice)" />
                  <BlackworkDiamond cx={540 + rw} cy={cy} color="var(--chart-gold)" size={4.2} filled />
                  <text x={540 + rw + 10} y={cy + 4} textAnchor="start" fill="var(--ink-primary)" fontSize={12.5} fontWeight={700}>
                    {reg.sessPct}% <tspan fill="var(--ink-muted)" fontWeight={500}>({reg.sessions})</tspan>
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      <BlackworkDivider variant="lattice" />

      <section className="bare-section">
        <div className="section-bar">
          <h2 className="block-title">
            <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
            ADPList Recognition Timeline
          </h2>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <svg viewBox="0 0 860 185" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <line x1={48} y1={84} x2={812} y2={84} stroke="var(--border-subtle)" strokeWidth={1.5} />
            <rect x={572} y={24} width={124} height={120} fill="var(--bg-subtle)" />
            <line x1={572} y1={24} x2={572} y2={144} stroke="var(--border-subtle)" strokeDasharray="3 4" />
            <line x1={696} y1={24} x2={696} y2={144} stroke="var(--border-subtle)" strokeDasharray="3 4" />
            <text x={634} y={80} textAnchor="middle" fill="var(--ink-primary)" fontSize={12.5} fontWeight={700}>Summer pause</text>
            <text x={634} y={98} textAnchor="middle" fill="var(--ink-muted)" fontSize={12}>Jul – Sep</text>
            {AWARDS.map((a) => {
              const rOut = a.halo ? 38 : 33;
              const rIn = a.halo ? 33 : 29;
              return (
                <g key={`${a.title}-${a.date}`}>
                  {a.halo && (
                    <circle cx={a.x} cy={84} r={48} fill="none" stroke={a.fill} strokeDasharray="3 4" strokeWidth={1.4} opacity={0.75} />
                  )}
                  <path
                    d={rosettePath(a.x, 84, rOut, rIn, 14)}
                    fill={a.outline ? 'var(--bg-paper)' : a.fill}
                    stroke={a.outline ? a.fill : 'var(--chart-halo)'}
                    strokeWidth={a.outline ? 2.2 : 1.5}
                  />
                  <text x={a.x} y={91} textAnchor="middle" fill={a.outline ? 'var(--ink-primary)' : '#ffffff'} fontSize={a.halo ? 20 : 18} fontWeight={700}>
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
          <BlackworkDivider variant="floret" />
          <section className="bare-section">
            <div className="section-bar">
              <h2 className="block-title">
                <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                Reviews ({m.reviews.length})
              </h2>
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
    </div>
  );
}
