import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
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
  { x: 90, val: '50', title: 'Top 50 Mentor', date: 'Mar 2026', fill: '#5d6b6d', halo: false, outline: true },
  { x: 225, val: '1%', title: 'Top 1% Mentor', date: 'Apr 2026', fill: '#f47238', halo: true, outline: false },
  { x: 365, val: '1%', title: 'Top 1% Mentor', date: 'May 2026', fill: '#f47238', halo: true, outline: false },
  { x: 500, val: '10', title: 'Top 10 Mentor', date: 'Jun 2026', fill: '#d6a043', halo: false, outline: false },
  { x: 775, val: '1%', title: 'Top 1% Mentor', date: 'Oct 2026', fill: '#f47238', halo: true, outline: false },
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
  { id: 'uk', name: 'United Kingdom', sub: 'London & UK-wide', menteePct: 32, mentees: 11, sessPct: 20, sessions: 16, spot: false },
  { id: 'in', name: 'India', sub: 'Multi-session coaching', menteePct: 26, mentees: 9, sessPct: 52, sessions: 43, spot: true },
  { id: 'eu', name: 'Europe (ex-UK)', sub: 'DK · DE · NL · PL · CH · AZ', menteePct: 18, mentees: 6, sessPct: 8, sessions: 7, spot: false },
  { id: 'us', name: 'United States', sub: 'East & West Coast', menteePct: 15, mentees: 5, sessPct: 6, sessions: 5, spot: false },
  { id: 'mea', name: 'Middle East & Africa', sub: 'Egypt · Tanzania', menteePct: 6, mentees: 2, sessPct: 2, sessions: 2, spot: false },
  { id: 'ap', name: 'Asia-Pacific', sub: 'Australia', menteePct: 3, mentees: 1, sessPct: 1, sessions: 1, spot: false },
];

export function MentorshipView({ data }: Props) {
  const [regionHighlight, setRegionHighlight] = useState<string | null>(null);
  const [reviewIdx, setReviewIdx] = useState(0);

  const m = data.mentorship;
  const currentRev = m.reviews[reviewIdx % Math.max(1, m.reviews.length)];

  // Cadence curve coordinates
  const CW = 860, CH = 265, CPL = 44, CPR = 32, CPT = 36, CPB = 42;
  const ccw = CW - CPL - CPR, cch = CH - CPT - CPB;
  const cxAt = (i: number) => CPL + (i / (CADENCE.length - 1)) * ccw;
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
  const spLeft = cxAt(6) - 34;
  const spRight = cxAt(8) + 34;

  return (
    <div>
      <div className="section-header">
        <div>
          <p className="eyebrow">ADPList &amp; UX Community · Through Nov 13, 2026</p>
          <h1 className="section-title">Mentorship in 2026</h1>
          <p className="lead-copy" style={{ marginTop: '0.3rem' }}>
            82 sessions across 39 designers in 12+ countries — earning 5 ADPList Community Recognition awards (including Top 1% three times), even with an intentional summer pause.
          </p>
        </div>
      </div>

      {/* Headline KPI Strip */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="stat-label">2026 Sessions</div>
          <div className="stat-value-row" style={{ marginTop: '0.3rem' }}>
            <span className="stat-value">82</span>
            <span className="delta-pill delta-up">+24% vs 2025</span>
          </div>
          <p className="stat-sub">Up from 66 in all of 2025</p>
        </div>
        <div className="card">
          <div className="stat-label">Unique Designers</div>
          <div className="stat-value-row" style={{ marginTop: '0.3rem' }}>
            <span className="stat-value">39</span>
            <span className="delta-pill delta-neutral">40 in 2025</span>
          </div>
          <p className="stat-sub">4 mentees returned from 2025</p>
        </div>
        <div className="card">
          <div className="stat-label">Global Reach</div>
          <div className="stat-value-row" style={{ marginTop: '0.3rem' }}>
            <span className="stat-value">12+</span>
            <span className="delta-pill delta-up">50% UK &amp; EU</span>
          </div>
          <p className="stat-sub">Up from 27% UK &amp; Europe in 2025</p>
        </div>
        <div className="card">
          <div className="stat-label">ADPList Awards</div>
          <div className="stat-value-row" style={{ marginTop: '0.3rem' }}>
            <span className="stat-value">5</span>
            <span className="delta-pill delta-pending">3× Top 1%</span>
          </div>
          <p className="stat-sub">Mar, Apr, May, Jun &amp; Oct 2026</p>
        </div>
      </div>

      {/* VIZ 1: 5 ADPList Community Recognition Awards */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.25rem' }}>5 ADPList Community Recognition Awards — Top 1% Three Times</h2>
        <p style={{ margin: '0 0 0.75rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
          Top 1% Mentor in April, May, and right upon returning in October after a deliberate summer pause.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <svg viewBox="0 0 860 195" style={{ width: '100%', minWidth: 620, height: 'auto' }}>
            <line x1={48} y1={88} x2={812} y2={88} stroke="rgba(245,240,230,0.18)" strokeWidth={1.5} />
            <rect x={572} y={22} width={124} height={132} rx={12} fill="var(--bg-muted)" stroke="rgba(245,240,230,0.12)" />
            <text x={634} y={82} textAnchor="middle" fill="var(--ink-secondary)" fontSize={13} fontWeight={700}>Summer pause</text>
            <text x={634} y={102} textAnchor="middle" fill="var(--ink-muted)" fontSize={12}>Jul – Sep</text>
            {AWARDS.map((a) => {
              const rOut = a.halo ? 39 : 34;
              const rIn = a.halo ? 34 : 30;
              return (
                <g key={`${a.title}-${a.date}`}>
                  {a.halo && (
                    <circle cx={a.x} cy={88} r={50} fill="none" stroke={a.fill} strokeDasharray="3 4" strokeWidth={1.5} opacity={0.7} />
                  )}
                  <path
                    d={rosettePath(a.x, 88, rOut, rIn, 14)}
                    fill={a.outline ? 'var(--bg-tint)' : a.fill}
                    stroke={a.outline ? a.fill : 'var(--bg-card)'}
                    strokeWidth={a.outline ? 2 : 1.5}
                  />
                  {a.outline && <circle cx={a.x} cy={88} r={25} fill="none" stroke={a.fill} strokeOpacity={0.4} strokeWidth={1} />}
                  <text x={a.x} y={95} textAnchor="middle" fill={a.outline ? 'var(--ink-primary)' : '#141311'} fontSize={a.halo ? 20 : 18} fontWeight={800}>
                    {a.val}
                  </text>
                  <text x={a.x} y={164} textAnchor="middle" fill="var(--ink-primary)" fontSize={12} fontWeight={700}>{a.title}</text>
                  <text x={a.x} y={182} textAnchor="middle" fill="var(--ink-muted)" fontSize={12}>{a.date}</text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* VIZ 2: Connected Bubble Monthly Cadence Curve */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>82 Sessions Across 2026 — Even With an Intentional Summer Pause</h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              H1 (Jan–Jun): 59 sessions · H2 return (Oct–Nov*): 23 sessions in 6 weeks.
            </p>
          </div>
          <span className="status-tag status-yes">Peak: 15 sessions (May &amp; Oct)</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${CW} ${CH}`} style={{ width: '100%', minWidth: 620, height: 'auto' }}>
            {[0, 5, 10, 15].map((tick) => {
              const y = cyAt(tick);
              return (
                <g key={tick}>
                  <line x1={CPL} y1={y} x2={CW - CPR} y2={y} stroke="rgba(245,240,230,0.12)" strokeDasharray="3 4" />
                  <text x={CPL - 10} y={y + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={12} fontWeight={600}>{tick}</text>
                </g>
              );
            })}
            <rect x={spLeft} y={CPT - 12} width={spRight - spLeft} height={cch + 20} rx={12} fill="var(--bg-muted)" stroke="rgba(245,240,230,0.12)" />
            <text x={(spLeft + spRight) / 2} y={CPT + 66} textAnchor="middle" fill="#f47238" fontSize={12} fontWeight={800}>SUMMER PAUSE</text>
            <text x={(spLeft + spRight) / 2} y={CPT + 90} textAnchor="middle" fill="var(--ink-primary)" fontSize={13} fontWeight={700}>Stepped back to focus on</text>
            <text x={(spLeft + spRight) / 2} y={CPT + 109} textAnchor="middle" fill="var(--ink-primary)" fontSize={13} fontWeight={700}>family &amp; mental health</text>
            <text x={(spLeft + spRight) / 2} y={CPT + 132} textAnchor="middle" fill="var(--ink-muted)" fontSize={12}>Mid-June – Early October</text>

            <path d={h1Path} fill="none" stroke="#d6a043" strokeWidth={5} strokeOpacity={0.28} strokeLinecap="round" />
            <path d={h1Path} fill="none" stroke="#d6a043" strokeWidth={2} strokeLinecap="round" />
            <path d={h2Path} fill="none" stroke="#d6a043" strokeWidth={5} strokeOpacity={0.28} strokeLinecap="round" />
            <path d={h2Path} fill="none" stroke="#d6a043" strokeWidth={2} strokeLinecap="round" />

            {CADENCE.map((c, i) => {
              const x = cxAt(i);
              const y = cyAt(c.v);
              const r = 14 + c.v * 0.95;
              const fill = c.peak ? '#f47238' : '#d6a043';
              return (
                <g key={c.m}>
                  <text x={x} y={CH - 12} textAnchor="middle" fill={c.pause ? 'var(--ink-muted)' : 'var(--ink-primary)'} fontSize={12} fontWeight={c.pause ? 500 : 700}>
                    {c.m}
                  </text>
                  {c.pause ? (
                    <circle cx={x} cy={cyAt(0)} r={4.5} fill="var(--bg-card)" stroke="var(--ink-muted)" strokeWidth={1.5} />
                  ) : (
                    <>
                      {c.peak && <circle cx={x} cy={y} r={r + 7} fill="none" stroke={fill} strokeDasharray="3 4" strokeWidth={1.6} />}
                      <circle cx={x} cy={y} r={r} fill={fill} stroke="var(--bg-card)" strokeWidth={2} />
                      <text x={x} y={y + 5} textAnchor="middle" fill="#fff" fontSize={13} fontWeight={800}>{c.v}</text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* VIZ 3: Global Reach Mirrored Butterfly Chart */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Global Reach — UK Led in Unique Mentees, India Drove 52% of Sessions</h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              UK &amp; Europe combined reached 50% of known mentees (up from 27% in 2025). Click any region to spotlight.
            </p>
          </div>
          {regionHighlight && (
            <button className="btn-secondary" style={{ padding: '0.32rem 0.7rem', fontSize: '0.78rem' }} onClick={() => setRegionHighlight(null)}>
              Show all
            </button>
          )}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <svg viewBox="0 0 840 290" style={{ width: '100%', minWidth: 620, height: 'auto' }}>
            <text x={300} y={20} textAnchor="end" fill="#34d399" fontSize={12} fontWeight={800}>SHARE OF MENTEES (n = 34 known)</text>
            <text x={420} y={20} textAnchor="middle" fill="var(--ink-muted)" fontSize={12} fontWeight={700}>REGION · 12+ COUNTRIES</text>
            <text x={540} y={20} textAnchor="start" fill="#f47238" fontSize={12} fontWeight={800}>SHARE OF SESSIONS (n = 82)</text>
            <line x1={300} y1={30} x2={300} y2={268} stroke="rgba(245,240,230,0.16)" />
            <line x1={540} y1={30} x2={540} y2={268} stroke="rgba(245,240,230,0.16)" />

            {REGIONS.map((reg, i) => {
              const y = 40 + i * 38;
              const cy = y + 19;
              const lw = Math.max(8, (reg.menteePct / 58) * 215);
              const rw = Math.max(8, (reg.sessPct / 58) * 215);
              const isHot = regionHighlight === reg.id;
              const dim = regionHighlight !== null && !isHot;
              return (
                <g
                  key={reg.id}
                  style={{ cursor: 'pointer' }}
                  opacity={dim ? 0.35 : 1}
                  onClick={() => setRegionHighlight(isHot ? null : reg.id)}
                >
                  {(reg.spot || isHot) && (
                    <rect x={16} y={y + 2} width={808} height={34} rx={8} fill="var(--bg-muted)" opacity={isHot ? 0.95 : 0.6} />
                  )}
                  <rect x={300 - lw} y={cy - 9} width={lw} height={18} rx={4} fill="#34d399" opacity={reg.spot ? 0.95 : 0.76} />
                  <text x={300 - lw - 8} y={cy + 4} textAnchor="end" fill="var(--ink-primary)" fontSize={12} fontWeight={700}>
                    {reg.menteePct}% <tspan fill="var(--ink-muted)" fontWeight={500}>({reg.mentees})</tspan>
                  </text>

                  <text x={420} y={cy - 1} textAnchor="middle" fill={reg.spot ? 'var(--accent-orange)' : 'var(--ink-primary)'} fontSize={13} fontWeight={800}>{reg.name}</text>
                  <text x={420} y={cy + 13} textAnchor="middle" fill="var(--ink-muted)" fontSize={12}>{reg.sub}</text>

                  <rect x={540} y={cy - 9} width={rw} height={18} rx={4} fill="#f47238" opacity={reg.spot ? 0.96 : 0.72} />
                  <text x={540 + rw + 8} y={cy + 4} textAnchor="start" fill={reg.spot ? 'var(--accent-orange)' : 'var(--ink-primary)'} fontSize={12} fontWeight={700}>
                    {reg.sessPct}% <tspan fill="var(--ink-muted)" fontWeight={500}>({reg.sessions})</tspan>
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Companion Deep-Dive Blog Post Placeholder Banner */}
      <section
        className="card-ink"
        style={{
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ maxWidth: '62ch' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
            <span className="eyebrow" style={{ margin: 0, color: 'var(--accent-orange)' }}>Read More · Companion Blog Post</span>
            <span className="status-tag status-wait">Placeholder link — swap URL once published</span>
          </div>
          <h2 style={{ fontSize: '1.2rem', margin: '0 0 0.25rem' }}>
            Dive into the full 2026 UX Mentorship Insights post
          </h2>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
            Explore the deeper analysis already published in the standalone post: the <strong>10× surge in Agentic UX</strong>, industry breakdown across FinTech &amp; Enterprise B2B, seniority shifts, and what UX designers are navigating right now.
          </p>
        </div>
        <a
          href="https://www.elizabeth-rubel.com/blog/2026-mentorship-insights-placeholder"
          target="_blank"
          rel="noreferrer"
          className="btn-primary"
        >
          Read Full Insights Post
          <ExternalLink size={15} />
        </a>
      </section>

      {/* Compact Review Spotlight Switcher */}
      {currentRev && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Mentee Reviews ({m.reviews.length} Written in 2026)</h2>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                12/12 reviewers awarded "Amazing problem solver" &amp; "Technically competent".
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <button
                className="btn-secondary"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                onClick={() => setReviewIdx((i) => (i - 1 + m.reviews.length) % m.reviews.length)}
              >
                <ChevronLeft size={15} /> Prev
              </button>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                {(reviewIdx % m.reviews.length) + 1} / {m.reviews.length}
              </span>
              <button
                className="btn-secondary"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                onClick={() => setReviewIdx((i) => (i + 1) % m.reviews.length)}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <article className="card-tinted">
            <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.65 }}>“{currentRev.quote}”</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.85rem', paddingTop: '0.7rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.82rem' }}>
              <div>
                <strong>{currentRev.author} {currentRev.flag}</strong>
                {currentRev.role && <span style={{ color: 'var(--ink-secondary)' }}> · {currentRev.role}</span>}
                <span style={{ color: 'var(--ink-muted)' }}> · {currentRev.date}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {currentRev.badges.slice(0, 3).map((b) => (
                  <span key={b} className="status-tag status-wait">{b}</span>
                ))}
              </div>
            </div>
          </article>
        </section>
      )}
    </div>
  );
}
