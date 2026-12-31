import { useState } from 'react';
import {
  BlackworkDiamond,
  BlackworkStitchPatternDefs,
  EmbroideredBaseline,
  FlorilegiumFloret,
} from '../components/BlackworkChartPrimitives';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import { ChartTooltip, InsightHeader } from '../components/ChartTooltip';
import { useChartTooltip } from '../components/useChartTooltip';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const TOPIC_COLORS: Record<string, string> = {
  art_diy: 'var(--chart-orange)',
  sewing_fashion: 'var(--chart-rose)',
  tech_ux: 'var(--chart-blue)',
  history_museums: 'var(--chart-amber)',
  food_drink: 'var(--chart-green)',
  music: 'var(--chart-violet)',
  finance: 'var(--ink-secondary)',
  dogs_odin: 'var(--chart-orange)',
  gaming: 'var(--chart-teal)',
  home_flat: 'var(--chart-green)',
  comedy_culture: 'var(--chart-violet)',
};

const TOPIC_LABELS_SHORT: Record<string, string> = {
  art_diy: 'Art & DIY',
  sewing_fashion: 'Sewing',
  tech_ux: 'Tech & UX',
  history_museums: 'History',
  food_drink: 'Food & Drink',
  music: 'Music',
  finance: 'Finance',
  dogs_odin: 'Dogs & Odin',
  gaming: 'Gaming',
  home_flat: 'Home',
  comedy_culture: 'Comedy',
};

const LABELLED_CREATORS = new Set([
  'Sandwiches of History',
  'Caleb Hammer',
  'Nails by aran',
  'ambiguousamphibian',
  'Tom Gilbey',
  'Bernadette Banner',
  'Girl With The Dogs',
  'Mrwhosetheboss',
]);

function fmtHour(h: number) {
  if (h === 0) return '12a';
  if (h === 12) return '12p';
  return h < 12 ? `${h}a` : `${h - 12}p`;
}

export function MediaView({ data }: Props) {
  const { spotify, youtube, games } = data.media;
  const yt = youtube.takeout;

  const [arcMode, setArcMode] = useState<'yearly' | 'monthly' | 'intentional'>('yearly');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('dogs_odin');
  const [heatMode, setHeatMode] = useState<'all' | 'intentional'>('all');
  const [hoveredCell, setHoveredCell] = useState<{ d: number; h: number; v: number } | null>(null);
  const [quadFilter, setQuadFilter] = useState<string>('all');
  const [hoveredCreator, setHoveredCreator] = useState<string | null>(null);
  const { tip, showTip, moveTip, hideTip } = useChartTooltip();

  const ytHourly = yt?.hourly ?? [];
  const morningCount = ytHourly
    .filter((h) => h.hour >= 7 && h.hour <= 9)
    .reduce((acc, h) => acc + h.count, 0);
  const morningPct =
    yt && yt.summary.totalVideosWatched > 0
      ? Math.round((morningCount / yt.summary.totalVideosWatched) * 100)
      : 0;

  const s = yt?.summary;
  const topics = yt?.topics ?? [];
  const selectedTopic = topics.find((t) => t.id === selectedTopicId) ?? topics[0];
  const matchingSearches = yt?.searchThemes.find((st) => st.id === selectedTopic?.id);

  const heatGrid = yt ? (heatMode === 'all' ? yt.heatmap.all : yt.heatmap.intentional) : [];
  const heatMax = Math.max(...heatGrid.flat(), 1);

  const QW = 760;
  const QH = 336;
  const QPL = 50;
  const QPR = 24;
  const QPT = 24;
  const QPB = 44;
  const qInnerW = QW - QPL - QPR;
  const qInnerH = QH - QPT - QPB;
  const maxInt = yt ? Math.max(...yt.creatorQuadrant.map((c) => c.intentional), 60) : 60;
  const qx = (shortsPct: number) => QPL + (shortsPct / 100) * qInnerW;
  const qy = (intent: number) => QPT + qInnerH - (intent / (maxInt + 6)) * qInnerH;

  const totalLoyaltyChannels = yt ? yt.loyaltySpectrum.reduce((a, b) => a + b.channels, 0) : 0;
  const totalLoyaltyPlays = yt ? yt.loyaltySpectrum.reduce((a, b) => a + b.plays, 0) : 0;

  return (
    <div>
      <BlackworkPageHeader title="Media" meta="YouTube · Spotify · Xbox & Switch" />

      <section className="kpi-strip">
        <div className="kpi-cell">
          <span className="kpi-label">YouTube Plays</span>
          <span className="kpi-value">
            {s ? s.totalVideosWatched.toLocaleString() : `${youtube.baseline2025.uniqueChannels.toLocaleString()} ch`}
          </span>
          <span className="kpi-note">
            {s
              ? `+${s.yoyTotalDeltaPct}% vs 2025 · ${s.intentionalCount.toLocaleString()} intentional`
              : `2025 #1: ${youtube.baseline2025.topChannels[0]}`}
          </span>
        </div>

        {s && (
          <div className="kpi-cell">
            <span className="kpi-label">Watch Cadence</span>
            <span className="kpi-value">{s.activeDays}d</span>
            <span className="kpi-note">
              {s.longestStreakDays}d streak · {morningPct}% 7–9 AM · {s.searches2026} searches
            </span>
          </div>
        )}

        <div className="kpi-cell">
          <span className="kpi-label">Spotify</span>
          <span className="kpi-value">
            {spotify.ready
              ? spotify.rows.find((r) => r.category.includes('minutes'))?.value2026 || 'Synced'
              : `${spotify.baseline2025.minutes.toLocaleString()} min`}
          </span>
          <span className="kpi-note">
            {spotify.ready ? '2026 total' : `2025 baseline · ${spotify.baseline2025.topArtist}`}
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Xbox &amp; Switch</span>
          <span className="kpi-value">
            {games.totalHours > 0 ? `${games.totalHours}h` : `${games.baseline2025.totalHours}h`}
          </span>
          <span className="kpi-note">
            {games.totalHours > 0
              ? `${games.gamesCount} games in 2026`
              : `2025 baseline (${games.baseline2025.xboxHours}h Xbox · ${games.baseline2025.switchHours}h Switch)`}
          </span>
        </div>
      </section>

      {yt && s && (
        <>
          <BlackworkDivider variant="floret" />

          {/* INSIGHT 1: 5-YEAR TRAJECTORY */}
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 1 of 5 · Long-Term Watch Arc"
              headline={`Intentional deep-watches climbed +${s.yoyIntentionalDeltaPct}% YoY—reaching ${s.intentionalCount.toLocaleString()} across 2026.`}
              summary={
                <>
                  While Shorts inflated total plays to <strong>{s.totalVideosWatched.toLocaleString()}</strong>, long-form intentional watching grew steadily for a fifth straight year. Hover any bar to inspect exact plays and channels.
                </>
              }
              accentColor="var(--chart-gold)"
              controls={
                <div className="control-group">
                  {(
                    [
                      ['yearly', '5-Year'],
                      ['intentional', 'Intentional'],
                      ['monthly', '2026 vs 2025'],
                    ] as const
                  ).map(([k, lbl]) => (
                    <button key={k} className={`toggle-btn ${arcMode === k ? 'active' : ''}`} onClick={() => setArcMode(k)}>
                      {lbl}
                    </button>
                  ))}
                </div>
              }
            />

            <div style={{ width: '100%', overflowX: 'auto' }}>
              {arcMode !== 'monthly' ? (
                <svg viewBox="0 0 760 240" style={{ width: '100%', height: 'auto', minWidth: 520, display: 'block' }} role="img" aria-label="5-year YouTube watch trajectory">
                  <BlackworkStitchPatternDefs prefix="yt-arc" />
                  {(() => {
                    const maxVal =
                      arcMode === 'intentional'
                        ? Math.max(...yt.yearlyArc.map((y) => y.intentional), 4000)
                        : Math.max(...yt.yearlyArc.map((y) => y.total), 36000);
                    return (
                      <>
                        {[0.25, 0.5, 0.75, 1].map((frac) => {
                          const y = 195 - frac * 160;
                          const v = Math.round(maxVal * frac);
                          return (
                            <g key={frac}>
                              <line x1={54} x2={736} y1={y} y2={y} stroke="var(--grid-line)" strokeDasharray="2 4" />
                              <text x={46} y={y + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">
                                {v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v}
                              </text>
                            </g>
                          );
                        })}
                        <text x={46} y={199} textAnchor="end" fontSize="12" fill="var(--ink-muted)">0</text>
                        <EmbroideredBaseline x1={54} x2={736} y={195} />
                        {yt.yearlyArc.map((yItem, idx) => {
                          const slot = (736 - 54) / yt.yearlyArc.length;
                          const bw = 62;
                          const x = 54 + idx * slot + (slot - bw) / 2;
                          const yBase = 195;
                          const payload = {
                            kicker: 'YouTube Archive',
                            title: `${yItem.year}${yItem.inProgress ? ' (YTD)' : ''}`,
                            color: yItem.year === 2026 ? 'var(--chart-gold)' : 'var(--chart-blue)',
                            lines: [
                              { label: 'Total plays', value: yItem.total.toLocaleString() },
                              { label: 'Intentional deep-watches', value: yItem.intentional.toLocaleString(), color: 'var(--chart-blue)' },
                              { label: 'Shorts swipes', value: `${yItem.rapid.toLocaleString()} (${yItem.rapidPct}%)`, color: 'var(--chart-gold)' },
                              { label: 'Intentional channels', value: yItem.intentionalChannels.toLocaleString() },
                            ],
                          };
                          if (arcMode === 'intentional') {
                            const h = (yItem.intentional / maxVal) * 160;
                            return (
                              <g
                                key={yItem.year}
                                style={{ cursor: 'pointer' }}
                                onMouseEnter={(e) => showTip(e, payload)}
                                onMouseMove={(e) => moveTip(e, payload)}
                                onMouseLeave={hideTip}
                              >
                                <rect x={x} y={yBase - h} width={bw} height={h} fill={yItem.year === 2026 ? 'var(--chart-gold)' : 'var(--chart-blue)'} fillOpacity={0.9} />
                                <rect x={x} y={yBase - h} width={bw} height={h} fill="url(#yt-arc-lattice)" />
                                <text x={x + bw / 2} y={yBase - h - 7} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                                  {yItem.intentional.toLocaleString()}
                                </text>
                                <text x={x + bw / 2} y={216} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                                  {yItem.year}{yItem.inProgress ? '*' : ''}
                                </text>
                                <text x={x + bw / 2} y={232} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill="var(--ink-muted)">
                                  {yItem.intentionalChannels.toLocaleString()} ch
                                </text>
                              </g>
                            );
                          }
                          const intH = (yItem.intentional / maxVal) * 160;
                          const rapH = (yItem.rapid / maxVal) * 160;
                          const totH = intH + rapH;
                          return (
                            <g
                              key={yItem.year}
                              style={{ cursor: 'pointer' }}
                              onMouseEnter={(e) => showTip(e, payload)}
                              onMouseMove={(e) => moveTip(e, payload)}
                              onMouseLeave={hideTip}
                            >
                              <rect x={x} y={yBase - intH} width={bw} height={Math.max(2, intH)} fill="var(--chart-blue)" fillOpacity={0.9} />
                              <rect x={x} y={yBase - totH} width={bw} height={rapH} fill={yItem.year === 2026 ? 'var(--chart-gold)' : 'var(--chart-orange)'} fillOpacity={yItem.year === 2026 ? 0.92 : 0.45} />
                              <rect x={x} y={yBase - totH} width={bw} height={totH} fill="url(#yt-arc-lattice)" />
                              <text x={x + bw / 2} y={yBase - totH - 7} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                                {yItem.total.toLocaleString()}
                              </text>
                              <text x={x + bw / 2} y={216} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                                {yItem.year}{yItem.inProgress ? '*' : ''}
                              </text>
                              <text x={x + bw / 2} y={232} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill="var(--ink-muted)">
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
                <svg viewBox="0 0 760 234" style={{ width: '100%', height: 'auto', minWidth: 520, display: 'block' }} role="img" aria-label="2026 vs 2025 monthly YouTube plays">
                  <BlackworkStitchPatternDefs prefix="yt-mo" />
                  {(() => {
                    const maxM = Math.max(...yt.monthly.map((m) => Math.max(m.count, m.prev2025)), 4800);
                    return (
                      <>
                        {[0.25, 0.5, 0.75, 1].map((frac) => {
                          const y = 195 - frac * 160;
                          const v = Math.round(maxM * frac);
                          return (
                            <g key={frac}>
                              <line x1={54} x2={736} y1={y} y2={y} stroke="var(--grid-line)" strokeDasharray="2 4" />
                              <text x={46} y={y + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">
                                {v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}
                              </text>
                            </g>
                          );
                        })}
                        <text x={46} y={199} textAnchor="end" fontSize="12" fill="var(--ink-muted)">0</text>
                        <EmbroideredBaseline x1={54} x2={736} y={195} />
                        {yt.monthly.map((m, i) => {
                          const slot = (736 - 54) / 12;
                          const cx = 54 + i * slot + slot / 2;
                          const h25 = (m.prev2025 / maxM) * 160;
                          const h26 = (m.count / maxM) * 160;
                          const diff = m.count - m.prev2025;
                          const payload = {
                            kicker: 'Year-over-Year Monthly Plays',
                            title: m.month,
                            color: 'var(--chart-gold)',
                            lines: [
                              { label: '2026 plays', value: m.count.toLocaleString(), color: 'var(--chart-gold)' },
                              { label: '2025 plays', value: m.prev2025.toLocaleString(), color: 'var(--chart-neutral)' },
                              { label: 'Intentional (2026)', value: m.intentional.toLocaleString(), color: 'var(--chart-blue)' },
                              { label: 'YoY delta', value: `${diff >= 0 ? '+' : ''}${diff.toLocaleString()}` },
                            ],
                          };
                          return (
                            <g
                              key={m.month}
                              style={{ cursor: 'pointer' }}
                              onMouseEnter={(e) => showTip(e, payload)}
                              onMouseMove={(e) => moveTip(e, payload)}
                              onMouseLeave={hideTip}
                            >
                              <rect x={cx - 18} y={30} width={36} height={165} fill="transparent" />
                              <rect x={cx - 16} y={195 - h25} width={14} height={h25} fill="var(--chart-neutral)" fillOpacity={0.78} />
                              <rect x={cx + 2} y={195 - h26} width={14} height={h26} fill="var(--chart-gold)" fillOpacity={0.92} />
                              <rect x={cx + 2} y={195 - h26} width={14} height={h26} fill="url(#yt-mo-stitch)" />
                              <text x={cx} y={217} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--ink-secondary)">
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

            <div style={{ display: 'flex', gap: '1.1rem', flexWrap: 'wrap', marginTop: '0.65rem', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              {arcMode === 'monthly' ? (
                <>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-neutral)' }} />
                    2025
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-gold)' }} />
                    2026
                  </span>
                </>
              ) : (
                <>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-blue)' }} />
                    Intentional (&gt;90s / Music)
                  </span>
                  {arcMode === 'yearly' && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-gold)' }} />
                      Shorts Swipes (≤90s)
                    </span>
                  )}
                </>
              )}
            </div>
          </section>

          <BlackworkDivider variant="band" />

          {/* INSIGHT 2: TOPIC SPARKLINES */}
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 2 of 5 · Topic Trends"
              headline="What I watched mirrored real life—craft & sewing in spring, then Odin & flat setup in autumn."
              summary={
                <>
                  Hover any sparkline for top channels and peak volume, or click to pin its full channel &amp; search breakdown below.
                </>
              }
              accentColor="var(--chart-rose)"
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: '1.35rem 1.75rem', marginBottom: '1.25rem' }}>
              {topics.map((t) => {
                const isSel = selectedTopic?.id === t.id;
                const col = isSel ? 'var(--chart-gold)' : (TOPIC_COLORS[t.id] ?? 'var(--chart-blue)');
                const vals = t.monthlyAll.slice(0, 11);
                const mx = Math.max(...vals, 1);
                const sw = 160;
                const sh = 48;
                const pts = vals.map((v, i) => [6 + (i / 10) * (sw - 12), sh - 6 - (v / mx) * (sh - 16)]);
                const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
                const areaD = `${lineD} L ${pts[pts.length - 1][0].toFixed(1)} ${sh - 5} L ${pts[0][0].toFixed(1)} ${sh - 5} Z`;
                const peakIdx = vals.indexOf(mx);
                const payload = {
                  kicker: 'YouTube Topic Trend',
                  title: t.label,
                  subtitle: t.topChannels[0] ? `Top channel: ${t.topChannels[0].channel} (${t.topChannels[0].count})` : undefined,
                  color: col,
                  lines: [
                    { label: 'Total plays', value: t.totalAll.toLocaleString() },
                    { label: 'Intentional', value: t.totalIntentional.toLocaleString() },
                    { label: 'Peak month', value: `${t.peakMonth} (${t.peakMonthCount})` },
                  ],
                  footer: 'Click to inspect searches & channels',
                };
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTopicId(t.id)}
                    onMouseEnter={(e) => showTip(e, payload)}
                    onMouseMove={(e) => moveTip(e, payload)}
                    onMouseLeave={hideTip}
                    style={{
                      textAlign: 'left',
                      padding: '0.2rem 0 0.65rem',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: isSel ? `2px solid ${col}` : '1px solid var(--border-subtle)',
                      opacity: isSel ? 1 : 0.88,
                      transition: 'opacity 0.15s ease, border-color 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.35rem' }}>
                      <span style={{ fontWeight: isSel ? 700 : 600, fontSize: '0.94rem', color: 'var(--ink-primary)' }}>{t.short}</span>
                      <span className="mono" style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--ink-primary)' }}>{t.totalAll.toLocaleString()}</span>
                    </div>
                    <svg viewBox={`0 0 ${sw} ${sh}`} style={{ width: '100%', height: 44, display: 'block', margin: '0.35rem 0' }}>
                      <path d={areaD} fill={col} fillOpacity={isSel ? '0.18' : '0.1'} />
                      <line x1={pts[peakIdx][0]} y1={pts[peakIdx][1]} x2={pts[peakIdx][0]} y2={sh - 5} stroke={col} strokeWidth="0.85" strokeDasharray="1.5 2.5" opacity="0.55" />
                      <path d={lineD} fill="none" stroke={col} strokeWidth={isSel ? '1.9' : '1.5'} strokeLinejoin="round" />
                      {isSel ? (
                        <FlorilegiumFloret cx={pts[peakIdx][0]} cy={pts[peakIdx][1]} color={col} size={4.8} />
                      ) : (
                        <BlackworkDiamond cx={pts[peakIdx][0]} cy={pts[peakIdx][1]} color={col} size={3.2} filled />
                      )}
                    </svg>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      <span>Peak {t.peakMonth}</span>
                      <span className="mono">{t.peakMonthCount}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedTopic && (
              <div style={{ paddingTop: '0.85rem', borderTop: '1px solid var(--border-subtle)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', fontSize: '0.92rem' }}>
                <div>
                  <strong>{selectedTopic.label}</strong>
                  <p style={{ margin: '0.2rem 0 0', color: 'var(--ink-secondary)' }}>
                    {selectedTopic.totalAll.toLocaleString()} plays ({selectedTopic.totalIntentional.toLocaleString()} intentional) · Peak {selectedTopic.peakMonth} ({selectedTopic.peakMonthCount})
                  </p>
                </div>
                <div>
                  <span style={{ color: 'var(--ink-muted)', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.09em', display: 'block', marginBottom: '0.25rem' }}>
                    Top Channels
                  </span>
                  <span style={{ color: 'var(--ink-secondary)' }}>
                    {selectedTopic.topChannels.map((c) => `${c.channel} (${c.count})`).join(' · ')}
                  </span>
                </div>
                {matchingSearches && matchingSearches.examples.length > 0 && (
                  <div>
                    <span style={{ color: 'var(--ink-muted)', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.09em', display: 'block', marginBottom: '0.25rem' }}>
                      Searches
                    </span>
                    <span style={{ color: 'var(--ink-secondary)' }}>
                      {matchingSearches.examples.slice(0, 5).join(' · ')}
                    </span>
                  </div>
                )}
              </div>
            )}
          </section>

          <BlackworkDivider variant="lattice" />

          {/* INSIGHT 3: 7x24 CIRCADIAN HEATMAP */}
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 3 of 5 · Daily Rhythm"
              headline={`${morningPct}% of my YouTube watching happens over morning coffee between 7 and 9 AM.`}
              summary={
                <>
                  A remarkably consistent morning ritual—with a smaller secondary pocket around 6–7 PM and near-silence overnight. Hover any cell to inspect exact play counts by day and hour.
                </>
              }
              accentColor="var(--chart-gold)"
              controls={
                <div className="control-group">
                  <button className={`toggle-btn ${heatMode === 'all' ? 'active' : ''}`} onClick={() => setHeatMode('all')}>
                    All ({s.totalVideosWatched.toLocaleString()})
                  </button>
                  <button className={`toggle-btn ${heatMode === 'intentional' ? 'active' : ''}`} onClick={() => setHeatMode('intentional')}>
                    Intentional ({s.intentionalCount.toLocaleString()})
                  </button>
                </div>
              }
            />

            <div style={{ width: '100%', overflowX: 'auto' }}>
              <svg viewBox="0 0 760 214" style={{ width: '100%', height: 'auto', minWidth: 580, display: 'block' }} role="img" aria-label="7 by 24 YouTube watch heatmap">
                {Array.from({ length: 24 }, (_, h) => (
                  <text key={h} x={56 + h * 28.5 + 12} y={16} textAnchor="middle" fontSize="12" fontWeight={h === 7 || h === 8 || h === 18 ? '700' : '500'} fill={h === 7 || h === 8 ? 'var(--ink-primary)' : 'var(--ink-muted)'}>
                    {h % 2 === 0 || h === 7 ? fmtHour(h) : ''}
                  </text>
                ))}
                {yt.heatmap.days.map((day, dIdx) => (
                  <g key={day}>
                    <text x={46} y={26 + dIdx * 26 + 14} textAnchor="end" fontSize="12.5" fontWeight="600" fill="var(--ink-secondary)">
                      {day}
                    </text>
                    {heatGrid[dIdx].map((val, hIdx) => {
                      const intensity = val / heatMax;
                      const isHov = hoveredCell?.d === dIdx && hoveredCell?.h === hIdx;
                      const payload = {
                        kicker: heatMode === 'all' ? 'All Plays' : 'Intentional Watches',
                        title: `${day} · ${fmtHour(hIdx)}`,
                        color: heatMode === 'all' ? 'var(--chart-gold)' : 'var(--chart-blue)',
                        lines: [{ label: 'Plays logged', value: val.toLocaleString() }],
                      };
                      return (
                        <rect
                          key={hIdx}
                          x={56 + hIdx * 28.5}
                          y={24 + dIdx * 26}
                          width={24.5}
                          height={21}
                          fill={val === 0 ? 'var(--chart-empty)' : heatMode === 'all' ? 'var(--chart-gold)' : 'var(--chart-blue)'}
                          fillOpacity={val === 0 ? 1 : Number((0.14 + intensity * 0.86).toFixed(2))}
                          stroke={isHov ? 'var(--ink-primary)' : 'transparent'}
                          strokeWidth="1.4"
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={(e) => {
                            setHoveredCell({ d: dIdx, h: hIdx, v: val });
                            showTip(e, payload);
                          }}
                          onMouseMove={(e) => moveTip(e, payload)}
                          onMouseLeave={() => {
                            setHoveredCell(null);
                            hideTip();
                          }}
                        />
                      );
                    })}
                  </g>
                ))}
              </svg>
            </div>
          </section>

          <BlackworkDivider variant="floret" />

          {/* INSIGHT 4: CREATOR QUADRANT */}
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 4 of 5 · Creator Map"
              headline="Two distinct YouTube habits: long-form craft & history versus quick-hit Shorts."
              summary={
                <>
                  Top 36 creators mapped by intentional deep-watches (vertical) against Shorts share (horizontal). Diamond size reflects total plays—hover any marker to inspect the creator.
                </>
              }
              accentColor="var(--chart-blue)"
              controls={
                <div className="control-group">
                  {['all', 'sewing_fashion', 'food_drink', 'history_museums', 'art_diy', 'tech_ux', 'dogs_odin', 'comedy_culture'].map((cat) => (
                    <button key={cat} className={`toggle-btn ${quadFilter === cat ? 'active' : ''}`} onClick={() => setQuadFilter(cat)}>
                      {cat === 'all' ? 'All' : TOPIC_LABELS_SHORT[cat]}
                    </button>
                  ))}
                </div>
              }
            />

            <div style={{ width: '100%', overflowX: 'auto' }}>
              <svg viewBox={`0 0 ${QW} ${QH}`} style={{ width: '100%', height: 'auto', minWidth: 580, display: 'block' }} role="img" aria-label="Creator quadrant plotting intentional watches vs Shorts share">
                <line x1={QPL + qInnerW / 2} x2={QPL + qInnerW / 2} y1={QPT} y2={QH - QPB} stroke="var(--border-subtle)" strokeDasharray="3 4" />

                <text x={QPL + 8} y={QPT + 14} fontSize="11.5" fontStyle="italic" fontWeight="700" fill="var(--ink-muted)">← DEEP-WATCH</text>
                <text x={QW - QPR - 8} y={QPT + 14} textAnchor="end" fontSize="11.5" fontStyle="italic" fontWeight="700" fill="var(--ink-muted)">SHORTS FEED →</text>

                {[15, 30, 45, 60].map((v) => (
                  <g key={v}>
                    <line x1={QPL} x2={QW - QPR} y1={qy(v)} y2={qy(v)} stroke="var(--grid-line)" strokeDasharray="2 4" />
                    <text x={QPL - 8} y={qy(v) + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">{v}</text>
                  </g>
                ))}
                <text x={QPL - 8} y={qy(0) + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">0</text>
                <EmbroideredBaseline x1={QPL} x2={QW - QPR} y={qy(0)} />

                {[0, 25, 50, 75, 100].map((pct) => (
                  <text key={pct} x={qx(pct)} y={QH - 22} textAnchor="middle" fontSize="12" fill="var(--ink-muted)">{pct}%</text>
                ))}
                <text x={QPL + qInnerW / 2} y={QH - 5} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink-secondary)">
                  Shorts Share (%)
                </text>
                <text x={14} y={QPT + qInnerH / 2} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink-secondary)" transform={`rotate(-90 14 ${QPT + qInnerH / 2})`}>
                  Intentional Watches
                </text>

                {yt.creatorQuadrant.map((c) => {
                  const match = quadFilter === 'all' || c.topic === quadFilter;
                  const cx = qx(c.shortsSharePct);
                  const cy = qy(c.intentional);
                  const r = Math.max(5.5, Math.min(18, Math.sqrt(c.total) * 0.88));
                  const col = TOPIC_COLORS[c.topic] ?? 'var(--ink-secondary)';
                  const isHov = hoveredCreator === c.channel;
                  const showLabel = isHov || (match && (quadFilter !== 'all' || LABELLED_CREATORS.has(c.channel)));
                  const payload = {
                    kicker: TOPIC_LABELS_SHORT[c.topic] ?? 'Creator',
                    title: c.channel,
                    color: col,
                    lines: [
                      { label: 'Total plays', value: c.total.toLocaleString() },
                      { label: 'Intentional watches', value: c.intentional.toLocaleString() },
                      { label: 'Shorts swipes', value: `${c.rapid.toLocaleString()} (${c.shortsSharePct}%)` },
                    ],
                  };
                  return (
                    <g
                      key={c.channel}
                      style={{ cursor: 'pointer', opacity: match ? 1 : 0.12 }}
                      onMouseEnter={(e) => {
                        setHoveredCreator(c.channel);
                        showTip(e, payload);
                      }}
                      onMouseMove={(e) => moveTip(e, payload)}
                      onMouseLeave={() => {
                        setHoveredCreator(null);
                        hideTip();
                      }}
                    >
                      {isHov ? (
                        <FlorilegiumFloret cx={cx} cy={cy} color="var(--chart-gold)" size={Math.max(8, r * 0.85)} gilded />
                      ) : (
                        <BlackworkDiamond cx={cx} cy={cy} color={col} size={r} filled />
                      )}
                      {showLabel && (
                        <text
                          x={c.shortsSharePct > 78 ? cx - r - 6 : cx + r + 6}
                          y={cy + 4}
                          textAnchor={c.shortsSharePct > 78 ? 'end' : 'start'}
                          fontSize="12"
                          fontWeight={isHov ? '700' : '600'}
                          fill="var(--ink-primary)"
                          paintOrder="stroke"
                          stroke="var(--chart-halo)"
                          strokeWidth="3"
                        >
                          {c.channel}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          <BlackworkDivider variant="band" />

          {/* INSIGHT 5: LOYALTY SPECTRUM + SEARCH THEMES */}
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 5 of 5 · Loyalty & Curiosities"
              headline={`A tiny circle of favourite creators drove the bulk of plays—alongside ${s.searches2026} deliberate searches.`}
              summary={
                <>
                  Hover any loyalty tier stem to compare its share of channels against its share of total plays.
                </>
              }
              accentColor="var(--chart-green)"
            />

            <div className="two-col" style={{ alignItems: 'start' }}>
              <div>
                <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
                  <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                    <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                    Channel Loyalty Spectrum
                  </h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {yt.loyaltySpectrum.map((b, idx) => {
                    const chPct = (b.channels / Math.max(1, totalLoyaltyChannels)) * 100;
                    const plPct = (b.plays / Math.max(1, totalLoyaltyPlays)) * 100;
                    const col = ['var(--chart-neutral)', 'var(--ink-muted)', 'var(--chart-blue)', 'var(--chart-green)', 'var(--chart-gold)'][idx] ?? 'var(--chart-blue)';
                    const payload = {
                      kicker: 'Channel Loyalty Tier',
                      title: b.tier,
                      color: col,
                      lines: [
                        { label: 'Channels', value: `${b.channels.toLocaleString()} (${chPct.toFixed(1)}%)` },
                        { label: 'Plays driven', value: `${b.plays.toLocaleString()} (${plPct.toFixed(1)}%)` },
                      ],
                    };
                    return (
                      <div
                        key={b.tier}
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={(e) => showTip(e, payload)}
                        onMouseMove={(e) => moveTip(e, payload)}
                        onMouseLeave={hideTip}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.28rem' }}>
                          <strong>{b.tier}</strong>
                          <span className="mono" style={{ color: 'var(--ink-secondary)' }}>
                            {b.channels.toLocaleString()} ch ({chPct.toFixed(1)}%) → {b.plays.toLocaleString()} ({plPct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${Math.max(2, plPct)}%`, background: col }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
                  <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                    <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                    Top Search Themes ({s.searches2026})
                  </h3>
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Theme</th>
                      <th style={{ textAlign: 'right' }}>Count</th>
                      <th>Examples</th>
                    </tr>
                  </thead>
                  <tbody>
                    {yt.searchThemes.slice(0, 6).map((st) => (
                      <tr key={st.id}>
                        <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{st.label}</td>
                        <td className="mono" style={{ textAlign: 'right', color: 'var(--ink-muted)' }}>{st.count}</td>
                        <td style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>{st.examples.slice(0, 4).join(' · ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      )}

      <ChartTooltip tip={tip} />
    </div>
  );
}
