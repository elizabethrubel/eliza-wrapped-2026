import { useState } from 'react';
import { Clock, Compass, Flame, Repeat, Search, Sparkles, Tv } from 'lucide-react';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const TOPIC_COLORS: Record<string, string> = {
  art_diy: '#f47238',
  sewing_fashion: '#fb7185',
  tech_ux: '#60a5fa',
  history_museums: '#f5b82e',
  food_drink: '#34d399',
  music: '#c084fc',
  finance: '#7c746b',
  dogs_odin: '#d96b27',
  gaming: '#2e6f95',
  home_flat: '#4a7c59',
  comedy_culture: '#8a6b52',
};

const TOPIC_LABELS_SHORT: Record<string, string> = {
  art_diy: 'Art & DIY',
  sewing_fashion: 'Sewing & Vintage',
  tech_ux: 'Tech & UX',
  history_museums: 'History & Museums',
  food_drink: 'Food, Coffee & Wine',
  music: 'Music',
  finance: 'Finance',
  dogs_odin: 'Dogs & Odin',
  gaming: 'Gaming',
  home_flat: 'Home & Flat',
  comedy_culture: 'Comedy & Culture',
};

const LABELLED_CREATORS = new Set([
  'Sandwiches of History',
  'Caleb Hammer',
  'Sophie Silva',
  'Nails by aran',
  'Historic Royal Palaces',
  'The Best In Jest',
  'ambiguousamphibian',
  'withwendy',
  'Tom Gilbey',
  'Victoria and Albert Museum',
  'Bernadette Banner',
  'V. Birchwood',
  'Rachel Maksy',
  'Girl With The Dogs',
  'Uyen Ninh',
  'Mrwhosetheboss',
  'Morgan Eckroth',
  'Dear Modern',
]);

function fmtHour(h: number) {
  if (h === 0) return '12a';
  if (h === 12) return '12p';
  return h < 12 ? `${h}a` : `${h - 12}p`;
}

export function YouTubeView({ data }: Props) {
  const yt = data.media.youtube.takeout;
  const [arcMode, setArcMode] = useState<'yearly' | 'monthly' | 'intentional'>('yearly');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('dogs_odin');
  const [heatMode, setHeatMode] = useState<'all' | 'intentional'>('all');
  const [hoveredCell, setHoveredCell] = useState<{ d: number; h: number; v: number } | null>(null);
  const [quadFilter, setQuadFilter] = useState<string>('all');
  const [hoveredCreator, setHoveredCreator] = useState<string | null>(null);

  if (!yt) {
    return (
      <section className="card">
        <p className="eyebrow">YouTube Takeout Lab</p>
        <h1 className="section-title">YouTube Watch &amp; Search Universe</h1>
        <p className="lead-copy">Run <code>scripts/analyze_youtube_takeout.py</code> and <code>npm run sync</code> to load YouTube Takeout data.</p>
      </section>
    );
  }

  const s = yt.summary;
  const topics = yt.topics;
  const selectedTopic = topics.find((t) => t.id === selectedTopicId) ?? topics[0];
  const matchingSearches = yt.searchThemes.find((st) => st.id === selectedTopic?.id);

  // Heatmap matrix
  const heatGrid = heatMode === 'all' ? yt.heatmap.all : yt.heatmap.intentional;
  const heatMax = Math.max(...heatGrid.flat(), 1);

  // Quadrant geometry
  const QW = 760;
  const QH = 340;
  const QPL = 54;
  const QPR = 26;
  const QPT = 24;
  const QPB = 44;
  const qInnerW = QW - QPL - QPR;
  const qInnerH = QH - QPT - QPB;
  const maxInt = Math.max(...yt.creatorQuadrant.map((c) => c.intentional), 60);
  const qx = (shortsPct: number) => QPL + (shortsPct / 100) * qInnerW;
  const qy = (intent: number) => QPT + qInnerH - (intent / (maxInt + 6)) * qInnerH;
  const hoveredCreatorObj = yt.creatorQuadrant.find((c) => c.channel === hoveredCreator) ?? null;

  // Loyalty totals
  const totalLoyaltyChannels = yt.loyaltySpectrum.reduce((a, b) => a + b.channels, 0);
  const totalLoyaltyPlays = yt.loyaltySpectrum.reduce((a, b) => a + b.plays, 0);

  return (
    <div>
      <div className="section-header">
        <div>
          <p className="eyebrow">YouTube Takeout Deep Dive · Watch History + Search History + Subscriptions</p>
          <h1 className="section-title">YouTube Lab: Life After Social Media</h1>
          <p className="lead-copy" style={{ marginTop: '0.3rem' }}>
            After disabling social media in January, YouTube became your #1 digital hangout — surging <strong>+{s.yoyTotalDeltaPct}%</strong> overall and <strong>+{s.yoyIntentionalDeltaPct}%</strong> in intentional deep-watches across <strong>{s.activeDays} active days</strong>.
          </p>
        </div>
        <span className="status-tag status-yes">Takeout Live · 5 Years</span>
      </div>

      {/* Headline KPI Row */}
      <div className="stat-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-tile" style={{ cursor: 'default' }}>
          <span className="stat-label"><Tv size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />2026 Total Plays</span>
          <div className="stat-value-row">
            <span className="stat-value">{s.totalVideosWatched.toLocaleString()}</span>
            <span className="delta-pill delta-up">+{s.yoyTotalDeltaPct}% vs 2025</span>
          </div>
          <p className="stat-sub">
            {s.intentionalCount.toLocaleString()} intentional ({(100 - s.rapidSharePct).toFixed(1)}%) · {s.rapidShortsCount.toLocaleString()} Shorts swipes
          </p>
        </div>

        <div className="stat-tile" style={{ cursor: 'default' }}>
          <span className="stat-label"><Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Intentional Deep-Watches</span>
          <div className="stat-value-row">
            <span className="stat-value" style={{ color: 'var(--accent-cobalt)' }}>{s.intentionalCount.toLocaleString()}</span>
            <span className="delta-pill delta-up">+{s.yoyIntentionalDeltaPct}% YoY</span>
          </div>
          <p className="stat-sub">
            Across {s.intentionalChannels.toLocaleString()} channels ({s.subscriptionsCount} subscriptions)
          </p>
        </div>

        <div className="stat-tile" style={{ cursor: 'default' }}>
          <span className="stat-label"><Flame size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Daily Habit &amp; Streak</span>
          <div className="stat-value-row">
            <span className="stat-value">{s.activeDays}d</span>
            <span className="delta-pill delta-neutral">{s.longestStreakDays}d streak</span>
          </div>
          <p className="stat-sub">
            Active 96% of 2026 · Peak day: {s.peakDayAll} ({s.peakDayAllCount} plays)
          </p>
        </div>

        <div className="stat-tile" style={{ cursor: 'default' }}>
          <span className="stat-label"><Search size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Intentional Searches</span>
          <div className="stat-value-row">
            <span className="stat-value" style={{ color: 'var(--accent-orange)' }}>{s.searches2026}</span>
            <span className="delta-pill delta-neutral">Curiosities</span>
          </div>
          <p className="stat-sub">
            Led by historical sewing, Genshin Impact, goldwork &amp; espresso
          </p>
        </div>
      </div>

      {/* PANEL 1: 5-YEAR "OFF SOCIAL MEDIA" SURGE & MONTHLY COMPARISON */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>The Post-Social-Media Plot Twist · 2022–2026</p>
            <h2 style={{ fontSize: '1.35rem', margin: 0 }}>
              {arcMode === 'yearly'
                ? '5-Year Watch Trajectory: Shorts vs. Intentional Deep-Watches'
                : arcMode === 'monthly'
                  ? '2026 vs. 2025 Monthly Cadence (Off-Social Surge)'
                  : 'Intentional Deep-Watch Growth (2022 → 2026)'}
            </h2>
          </div>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {(
              [
                ['yearly', '5-Year Surge'],
                ['intentional', 'Intentional Only'],
                ['monthly', '2026 vs 2025'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                className={arcMode === k ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                onClick={() => setArcMode(k)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          {arcMode !== 'monthly' ? (
            <svg viewBox="0 0 760 240" style={{ width: '100%', height: 'auto', minWidth: 520, display: 'block' }} role="img" aria-label="5-year YouTube watch trajectory">
              {(() => {
                const maxVal =
                  arcMode === 'intentional'
                    ? Math.max(...yt.yearlyArc.map((y) => y.intentional), 4000)
                    : Math.max(...yt.yearlyArc.map((y) => y.total), 36000);
                return (
                  <>
                    {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                      const y = 195 - frac * 160;
                      const v = Math.round(maxVal * frac);
                      return (
                        <g key={frac}>
                          <line x1={54} x2={736} y1={y} y2={y} stroke="rgba(245,240,230,0.10)" strokeDasharray={frac === 0 ? undefined : '3 4'} />
                          <text x={46} y={y + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">
                            {v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v}
                          </text>
                        </g>
                      );
                    })}
                    {yt.yearlyArc.map((yItem, idx) => {
                      const slot = (736 - 54) / yt.yearlyArc.length;
                      const bw = 68;
                      const x = 54 + idx * slot + (slot - bw) / 2;
                      const yBase = 195;
                      if (arcMode === 'intentional') {
                        const h = (yItem.intentional / maxVal) * 160;
                        return (
                          <g key={yItem.year}>
                            <rect x={x} y={yBase - h} width={bw} height={h} rx={6} fill={yItem.year === 2026 ? '#f47238' : '#60a5fa'} />
                            <text x={x + bw / 2} y={yBase - h - 7} textAnchor="middle" fontSize="12" fontWeight="800" fill={yItem.year === 2026 ? 'var(--accent-orange)' : 'var(--ink-primary)'}>
                              {yItem.intentional.toLocaleString()}
                            </text>
                            <text x={x + bw / 2} y={216} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
                              {yItem.year}{yItem.inProgress ? '*' : ''}
                            </text>
                            <text x={x + bw / 2} y={232} textAnchor="middle" fontSize="12" fill="var(--ink-muted)">
                              {yItem.intentionalChannels.toLocaleString()} ch
                            </text>
                          </g>
                        );
                      }
                      const intH = (yItem.intentional / maxVal) * 160;
                      const rapH = (yItem.rapid / maxVal) * 160;
                      const totH = intH + rapH;
                      return (
                        <g key={yItem.year}>
                          <rect x={x} y={yBase - intH} width={bw} height={Math.max(2, intH)} fill="#60a5fa" />
                          <rect x={x} y={yBase - totH} width={bw} height={rapH} rx={6} fill={yItem.year === 2026 ? '#f47238' : '#d69f7e'} />
                          <text x={x + bw / 2} y={yBase - totH - 7} textAnchor="middle" fontSize="12" fontWeight="800" fill={yItem.year === 2026 ? 'var(--accent-orange)' : 'var(--ink-primary)'}>
                            {yItem.total.toLocaleString()}
                          </text>
                          <text x={x + bw / 2} y={216} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
                            {yItem.year}{yItem.inProgress ? ' YTD' : ''}
                          </text>
                          <text x={x + bw / 2} y={232} textAnchor="middle" fontSize="12" fill="var(--ink-muted)">
                            {yItem.intentional.toLocaleString()} deep
                          </text>
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>
          ) : (
            <svg viewBox="0 0 760 240" style={{ width: '100%', height: 'auto', minWidth: 520, display: 'block' }} role="img" aria-label="2026 vs 2025 monthly YouTube plays">
              {(() => {
                const maxM = Math.max(...yt.monthly.map((m) => Math.max(m.count, m.prev2025)), 4800);
                return (
                  <>
                    {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                      const y = 195 - frac * 160;
                      const v = Math.round(maxM * frac);
                      return (
                        <g key={frac}>
                          <line x1={54} x2={736} y1={y} y2={y} stroke="rgba(245,240,230,0.10)" strokeDasharray={frac === 0 ? undefined : '3 4'} />
                          <text x={46} y={y + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">
                            {v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}
                          </text>
                        </g>
                      );
                    })}
                    {yt.monthly.map((m, i) => {
                      const slot = (736 - 54) / 12;
                      const cx = 54 + i * slot + slot / 2;
                      const h25 = (m.prev2025 / maxM) * 160;
                      const h26 = (m.count / maxM) * 160;
                      return (
                        <g key={m.month}>
                          <rect x={cx - 17} y={195 - h25} width={15} height={h25} rx={3} fill="#c9bfb0" />
                          <rect x={cx + 2} y={195 - h26} width={15} height={h26} rx={3} fill="#f47238" />
                          <text x={cx} y={216} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink-secondary)">
                            {MONTHS_SHORT[i]}
                          </text>
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
          {arcMode === 'monthly' ? (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#c9bfb0', marginRight: 5 }} />2025 Monthly</span>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#f47238', marginRight: 5 }} />2026 Monthly (Off Social Media)</span>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#60a5fa', marginRight: 5 }} />Intentional Deep-Watches (&gt;90s gaps / Music)</span>
              {arcMode === 'yearly' && (
                <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#f47238', marginRight: 5 }} />Rapid Shorts Feed Swipes (≤90s gaps)</span>
              )}
            </div>
          )}
          <span>Every single month in 2026 beat 2025 — peaking in Aug (4,611) &amp; Sep (4,101)</span>
        </div>
      </section>

      {/* PANEL 2: LIFE MILESTONES IN YOUR FEED (10-TOPIC SPARKLINE WALL) */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>
            <Compass size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            Topic Stream · Click Any Interest Cluster to Inspect Channels &amp; Searches
          </p>
          <h2 style={{ fontSize: '1.35rem', margin: 0 }}>How Your YouTube Feed Mirrored Real Life in 2026</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
          {topics.map((t) => {
            const isSel = selectedTopic?.id === t.id;
            const col = TOPIC_COLORS[t.id] ?? '#60a5fa';
            const vals = t.monthlyAll.slice(0, 11);
            const mx = Math.max(...vals, 1);
            const sw = 160;
            const sh = 46;
            const pts = vals.map((v, i) => [4 + (i / 10) * (sw - 8), sh - 5 - (v / mx) * (sh - 12)]);
            const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
            const areaD = `${lineD} L ${pts[pts.length - 1][0].toFixed(1)} ${sh - 4} L ${pts[0][0].toFixed(1)} ${sh - 4} Z`;
            const peakIdx = vals.indexOf(mx);
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTopicId(t.id)}
                style={{
                  textAlign: 'left',
                  padding: '0.8rem',
                  borderRadius: 'var(--radius-md)',
                  background: isSel ? 'var(--bg-tint)' : 'var(--bg-paper)',
                  border: `1.5px solid ${isSel ? col : 'var(--border-subtle)'}`,
                  transition: 'transform 0.14s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.35rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--ink-primary)' }}>{t.short}</span>
                  <span style={{ fontWeight: 800, fontSize: '0.82rem', color: col }}>{t.totalAll.toLocaleString()}</span>
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', marginTop: '0.1rem', marginBottom: '0.35rem' }}>
                  {t.milestone}
                </div>
                <svg viewBox={`0 0 ${sw} ${sh}`} style={{ width: '100%', height: 42, display: 'block' }}>
                  <path d={areaD} fill={col} fillOpacity="0.16" />
                  <path d={lineD} fill="none" stroke={col} strokeWidth="2" strokeLinejoin="round" />
                  <circle cx={pts[peakIdx][0]} cy={pts[peakIdx][1]} r="3.5" fill={col} stroke="var(--bg-card)" strokeWidth="1.2" />
                </svg>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                  <span>Jan</span>
                  <span style={{ color: col, fontWeight: 700 }}>Peak: {t.peakMonth} ({t.peakMonthCount})</span>
                  <span>Nov</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Topic Deep-Dive Drawer */}
        {selectedTopic && (
          <div className="card-tinted" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', alignItems: 'start' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: TOPIC_COLORS[selectedTopic.id] ?? 'var(--accent-cobalt)' }}>
                Selected Cluster · {selectedTopic.milestone}
              </div>
              <h3 style={{ margin: '0.2rem 0 0.35rem', fontSize: '1.1rem' }}>{selectedTopic.label}</h3>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                <strong>{selectedTopic.totalAll.toLocaleString()}</strong> total plays ({selectedTopic.totalIntentional.toLocaleString()} intentional deep-watches) · peaked in <strong>{selectedTopic.peakMonth} 2026</strong> ({selectedTopic.peakMonthCount} videos).
              </p>
            </div>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ink-muted)', marginBottom: '0.4rem' }}>
                Top Channels in Cluster
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {selectedTopic.topChannels.map((c) => (
                  <span key={c.channel} style={{ fontSize: '0.78rem', padding: '0.25rem 0.55rem', borderRadius: 999, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', fontWeight: 600 }}>
                    {c.channel} <strong style={{ color: TOPIC_COLORS[selectedTopic.id] }}>({c.count})</strong>
                  </span>
                ))}
              </div>
            </div>
            {matchingSearches && matchingSearches.examples.length > 0 && (
              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ink-muted)', marginBottom: '0.4rem' }}>
                  Real 2026 Searches in Cluster
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {matchingSearches.examples.slice(0, 5).map((q) => (
                    <span key={q} style={{ fontSize: '0.76rem', padding: '0.22rem 0.5rem', borderRadius: 6, background: 'var(--bg-card)', border: '1px dashed var(--border-subtle)', color: 'var(--ink-secondary)' }}>
                      “{q}”
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* PANEL 3: 7x24 CIRCADIAN HEATMAP */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>
              <Clock size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
              168-Hour Circadian Matrix · Day of Week × Hour of Day
            </p>
            <h2 style={{ fontSize: '1.3rem', margin: 0 }}>When You Watch YouTube (Morning Coffee vs. Evening Wind-Down)</h2>
          </div>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <button
              className={heatMode === 'all' ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
              onClick={() => setHeatMode('all')}
            >
              All Plays ({s.totalVideosWatched.toLocaleString()})
            </button>
            <button
              className={heatMode === 'intentional' ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
              onClick={() => setHeatMode('intentional')}
            >
              Intentional Only ({s.intentionalCount.toLocaleString()})
            </button>
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox="0 0 760 218" style={{ width: '100%', height: 'auto', minWidth: 580, display: 'block' }} role="img" aria-label="7 by 24 YouTube watch heatmap">
            {Array.from({ length: 24 }, (_, h) => (
              <text key={h} x={56 + h * 28.5 + 12} y={16} textAnchor="middle" fontSize="12" fontWeight={h === 7 || h === 8 || h === 18 ? '800' : '600'} fill={h === 7 || h === 8 ? '#f47238' : 'var(--ink-muted)'}>
                {h % 2 === 0 || h === 7 ? fmtHour(h) : ''}
              </text>
            ))}
            {yt.heatmap.days.map((day, dIdx) => (
              <g key={day}>
                <text x={46} y={26 + dIdx * 26 + 15} textAnchor="end" fontSize="12" fontWeight="700" fill="var(--ink-secondary)">
                  {day}
                </text>
                {heatGrid[dIdx].map((val, hIdx) => {
                  const intensity = val / heatMax;
                  const fill =
                    val === 0
                      ? 'rgba(245,240,230,0.06)'
                      : heatMode === 'all'
                        ? `rgba(228, 87, 36, ${(0.12 + intensity * 0.88).toFixed(2)})`
                        : `rgba(33, 78, 138, ${(0.14 + intensity * 0.86).toFixed(2)})`;
                  const isHov = hoveredCell?.d === dIdx && hoveredCell?.h === hIdx;
                  return (
                    <rect
                      key={hIdx}
                      x={56 + hIdx * 28.5}
                      y={24 + dIdx * 26}
                      width={24.5}
                      height={21}
                      rx={4}
                      fill={fill}
                      stroke={isHov ? 'var(--ink-primary)' : 'transparent'}
                      strokeWidth="1.5"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredCell({ d: dIdx, h: hIdx, v: val })}
                      onMouseLeave={() => setHoveredCell(null)}
                    />
                  );
                })}
              </g>
            ))}
          </svg>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.65rem', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
          {hoveredCell ? (
            <span>
              <strong>{yt.heatmap.days[hoveredCell.d]} at {fmtHour(hoveredCell.h)}</strong>:{' '}
              <strong style={{ color: heatMode === 'all' ? 'var(--accent-orange)' : 'var(--accent-cobalt)' }}>
                {hoveredCell.v.toLocaleString()} {heatMode === 'all' ? 'plays' : 'intentional watches'}
              </strong>
            </span>
          ) : (
            <span>Hover any cell to inspect exact day &amp; hour volume</span>
          )}
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            Weekday 7–8 AM coffee ritual stands out sharply vs. relaxed weekend mornings
          </span>
        </div>
      </section>

      {/* PANEL 4: CREATOR QUADRANT — DEEP-WATCH STAPLES VS SHORTS FEED */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>Creator Personality Map · Top 36 Channels</p>
            <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Deep-Watch Staples vs. Rapid Shorts Feed</h2>
          </div>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {['all', 'sewing_fashion', 'food_drink', 'history_museums', 'art_diy', 'tech_ux', 'dogs_odin', 'comedy_culture'].map((cat) => (
              <button
                key={cat}
                className={quadFilter === cat ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '0.3rem 0.6rem', fontSize: '0.76rem' }}
                onClick={() => setQuadFilter(cat)}
              >
                {cat === 'all' ? 'All 36' : TOPIC_LABELS_SHORT[cat]}
              </button>
            ))}
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${QW} ${QH}`} style={{ width: '100%', height: 'auto', minWidth: 580, display: 'block' }} role="img" aria-label="Creator quadrant plotting intentional watches vs Shorts share">
            {/* Quadrant background tint */}
            <rect x={QPL} y={QPT} width={qInnerW / 2} height={qInnerH} fill="rgba(33, 78, 138, 0.04)" />
            <rect x={QPL + qInnerW / 2} y={QPT} width={qInnerW / 2} height={qInnerH} fill="rgba(228, 87, 36, 0.04)" />
            <line x1={QPL + qInnerW / 2} x2={QPL + qInnerW / 2} y1={QPT} y2={QH - QPB} stroke="rgba(245,240,230,0.20)" strokeDasharray="4 4" />

            {/* Quadrant corner tags */}
            <text x={QPL + 10} y={QPT + 16} fontSize="12" fontWeight="700" fill="#60a5fa">← PURE DEEP-WATCH STAPLES</text>
            <text x={QW - QPR - 10} y={QPT + 16} textAnchor="end" fontSize="12" fontWeight="700" fill="#f47238">SHORTS FEED FAVORITES →</text>

            {/* Horizontal grid */}
            {[0, 15, 30, 45, 60].map((v) => (
              <g key={v}>
                <line x1={QPL} x2={QW - QPR} y1={qy(v)} y2={qy(v)} stroke="rgba(245,240,230,0.10)" strokeDasharray={v === 0 ? undefined : '3 4'} />
                <text x={QPL - 8} y={qy(v) + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">{v}</text>
              </g>
            ))}

            {/* X axis ticks */}
            {[0, 25, 50, 75, 100].map((pct) => (
              <text key={pct} x={qx(pct)} y={QH - 22} textAnchor="middle" fontSize="12" fill="var(--ink-muted)">{pct}%</text>
            ))}
            <text x={QPL + qInnerW / 2} y={QH - 5} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-secondary)">
              Share of Plays in Rapid Shorts Swipes (%)
            </text>
            <text x={14} y={QPT + qInnerH / 2} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-secondary)" transform={`rotate(-90 14 ${QPT + qInnerH / 2})`}>
              Intentional Watches
            </text>

            {/* Creator Bubbles */}
            {yt.creatorQuadrant.map((c) => {
              const match = quadFilter === 'all' || c.topic === quadFilter;
              const cx = qx(c.shortsSharePct);
              const cy = qy(c.intentional);
              const r = Math.max(5.5, Math.min(20, Math.sqrt(c.total) * 0.92));
              const col = TOPIC_COLORS[c.topic] ?? '#beb5a8';
              const isHov = hoveredCreator === c.channel;
              const showLabel = isHov || (match && (quadFilter !== 'all' || LABELLED_CREATORS.has(c.channel)));
              return (
                <g
                  key={c.channel}
                  style={{ cursor: 'pointer', opacity: match ? 1 : 0.14 }}
                  onMouseEnter={() => setHoveredCreator(c.channel)}
                  onMouseLeave={() => setHoveredCreator(null)}
                >
                  <circle cx={cx} cy={cy} r={isHov ? r + 2.5 : r} fill={col} fillOpacity={isHov ? 0.95 : 0.72} stroke="var(--bg-card)" strokeWidth="1.5" />
                  {showLabel && (
                    <text
                      x={c.shortsSharePct > 78 ? cx - r - 4 : cx + r + 4}
                      y={cy + 4}
                      textAnchor={c.shortsSharePct > 78 ? 'end' : 'start'}
                      fontSize="12"
                      fontWeight={isHov ? '800' : '600'}
                      fill="var(--ink-primary)"
                    >
                      {c.channel}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div style={{ marginTop: '0.65rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
          {hoveredCreatorObj ? (
            <span>
              <strong>{hoveredCreatorObj.channel}</strong> ({TOPIC_LABELS_SHORT[hoveredCreatorObj.topic] ?? hoveredCreatorObj.topic}):{' '}
              <strong>{hoveredCreatorObj.intentional}</strong> intentional deep-watches · <strong>{hoveredCreatorObj.rapid}</strong> rapid Shorts ({hoveredCreatorObj.shortsSharePct}% Shorts share · {hoveredCreatorObj.total} total)
            </span>
          ) : (
            <span>Bubble size = total 2026 plays. Hover any creator bubble to compare their Intentional vs. Shorts split!</span>
          )}
        </div>
      </section>

      {/* PANEL 5: CREATOR LOYALTY SPECTRUM + SEARCH CURIOSITIES & MOST REWATCHED */}
      <div className="two-col">
        <section className="card">
          <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>Discovery vs. Loyalty · {s.uniqueChannels.toLocaleString()} Channels</p>
          <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.75rem' }}>The Creator Loyalty Spectrum</h2>
          <p style={{ margin: '0 0 0.9rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            <strong>70.5%</strong> of channels you encountered were 1-video Shorts discoveries — while just <strong>122 regulars (0.8% of channels)</strong> drove <strong>5,698 plays</strong>.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {yt.loyaltySpectrum.map((b, idx) => {
              const chPct = (b.channels / Math.max(1, totalLoyaltyChannels)) * 100;
              const plPct = (b.plays / Math.max(1, totalLoyaltyPlays)) * 100;
              const col = ['#c9bfb0', '#94a3b8', '#60a5fa', '#34d399', '#f47238'][idx] ?? '#60a5fa';
              return (
                <div key={b.tier} style={{ padding: '0.55rem 0.7rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-paper)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                    <span>{b.tier}</span>
                    <span>{b.channels.toLocaleString()} ch ({chPct.toFixed(1)}%) → {b.plays.toLocaleString()} plays ({plPct.toFixed(1)}%)</span>
                  </div>
                  <div className="bar-track" style={{ height: 8 }}>
                    <div style={{ width: `${Math.max(2, plPct)}%`, height: '100%', background: col, borderRadius: 'inherit' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card">
          <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>
            <Repeat size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            Rewatches &amp; 292 Intentional Searches
          </p>
          <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.8rem' }}>What You Actively Sought Out</h2>

          {yt.mostRewatched.videos[0] && (
            <div className="card-tinted" style={{ marginBottom: '0.9rem', borderLeft: '3px solid var(--accent-orange)' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--accent-orange)', textTransform: 'uppercase' }}>
                Most Rewatched Non-Music Video · {yt.mostRewatched.videos[0].count}×
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', marginTop: '0.15rem' }}>
                “{yt.mostRewatched.videos[0].title}”
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: '0.1rem' }}>
                {yt.mostRewatched.videos[0].channel}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {yt.searchThemes.slice(0, 6).map((st) => (
              <div key={st.id} style={{ fontSize: '0.82rem' }}>
                <div style={{ fontWeight: 700, color: TOPIC_COLORS[st.id] ?? 'var(--ink-primary)', marginBottom: '0.2rem' }}>
                  {st.label} ({st.count} searches)
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {st.examples.slice(0, 4).map((q) => (
                    <span key={q} style={{ fontSize: '0.76rem', padding: '0.18rem 0.5rem', borderRadius: 999, background: 'var(--bg-paper)', border: '1px solid var(--border-subtle)', color: 'var(--ink-secondary)' }}>
                      {q}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
