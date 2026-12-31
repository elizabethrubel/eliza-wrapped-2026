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

function fmtHour(h: number) {
  if (h === 0) return '12a';
  if (h === 12) return '12p';
  return h < 12 ? `${h}a` : `${h - 12}p`;
}

function parseIntCell(raw?: string): number {
  if (!raw) return 0;
  const n = Number(raw.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export function MediaView({ data }: Props) {
  const { spotify, youtube, games } = data.media;
  const yt = youtube.takeout;

  const [arcMode, setArcMode] = useState<'yearly' | 'monthly' | 'intentional'>('yearly');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('dogs_odin');
  const [heatMode, setHeatMode] = useState<'all' | 'intentional'>('all');
  const [hoveredCell, setHoveredCell] = useState<{ d: number; h: number; v: number } | null>(null);
  const [spotifyTab, setSpotifyTab] = useState<'artists' | 'songs' | 'genres' | 'albums'>('artists');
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

  // Parsed Spotify 2026 Wrapped metrics
  const spFind = (prefix: string) =>
    spotify.rows.find((r) => r.category.toLowerCase().startsWith(prefix.toLowerCase()));
  const spList = (prefix: string) =>
    spotify.rows
      .filter((r) => r.category.toLowerCase().startsWith(prefix.toLowerCase()) && r.value2026)
      .map((r) => ({ label: r.value2026, note: r.baseline2025 }));

  const spMinutes26 = parseIntCell(spFind('Total # of minutes')?.value2026);
  const spGenres26 = parseIntCell(spFind('Total # of genres')?.value2026);
  const spAge26 = parseIntCell(spFind('Listening age')?.value2026);
  const spSongs26 = parseIntCell(spFind('Total # of songs')?.value2026);
  const spAlbums26 = parseIntCell(spFind('Total # of albums')?.value2026);
  const spArtists26 = parseIntCell(spFind('Total # of artists')?.value2026);
  const spTopArtists = spList('Top Artist #');
  const spTopSongs = spList('Top Song #');
  const spTopGenres = spList('Top Genre #');
  const spTopAlbums = spList('Top Album #');
  const spMinDeltaPct = spotify.baseline2025.minutes
    ? Math.round(((spMinutes26 - spotify.baseline2025.minutes) / spotify.baseline2025.minutes) * 100)
    : 0;
  const totalInsights = spotify.ready ? 4 : 3;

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
            {spotify.ready && spMinutes26 > 0
              ? `${spMinutes26.toLocaleString()} min`
              : `${spotify.baseline2025.minutes.toLocaleString()} min`}
          </span>
          <span className="kpi-note">
            {spotify.ready && spMinutes26 > 0
              ? `${spMinDeltaPct}% vs 2025 · ${spGenres26} genres · #1 ${spTopArtists[0]?.label ?? ''}`
              : `2025 baseline · ${spotify.baseline2025.topArtist}`}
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
              kicker={`Insight 1 of ${totalInsights} · Long-Term Watch Arc`}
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
              kicker={`Insight 2 of ${totalInsights} · Topic Trends`}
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
              kicker={`Insight 3 of ${totalInsights} · Daily Rhythm`}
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
        </>
      )}

      {spotify.ready && spMinutes26 > 0 && (
        <>
          <BlackworkDivider variant="floret" />

          {/* INSIGHT 4: SPOTIFY WRAPPED 2026 */}
          <section className="bare-section">
            <InsightHeader
              kicker={`Insight ${totalInsights} of ${totalInsights} · Spotify Wrapped 2026`}
              headline={`${spMinutes26.toLocaleString()} minutes across ${spGenres26} genres—listening age ${spAge26}, split between pop punk and orchestral strings.`}
              summary={
                <>
                  Total listening dropped <strong>{spMinDeltaPct}% vs. 2025</strong> ({spotify.baseline2025.minutes.toLocaleString()} → {spMinutes26.toLocaleString()} min), yet genre breadth surged <strong>{(spGenres26 / Math.max(1, spotify.baseline2025.genres)).toFixed(1)}×</strong> ({spotify.baseline2025.genres} → {spGenres26}). Top artist shifted from Turnstile to <strong>{spTopArtists[0]?.label}</strong>—with <strong>Antonín Dvořák</strong> landing in both Top 5 Artists and Songs the same year I visited his museum in Prague.
                </>
              }
              accentColor="var(--chart-orange)"
              controls={
                <div className="control-group">
                  {(
                    [
                      ['artists', 'Top Artists'],
                      ['songs', 'Top Songs'],
                      ['genres', 'Genres'],
                      ['albums', 'Albums'],
                    ] as const
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      className={`toggle-btn ${spotifyTab === id ? 'active' : ''}`}
                      onClick={() => setSpotifyTab(id)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              }
            />

            <div className="two-col" style={{ alignItems: 'start', gap: '2.5rem' }}>
              {/* Left: 2025 -> 2026 Spotify Shift Stems */}
              <div>
                <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
                  <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                    <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                    2026 vs. 2025 Listening Shift
                  </h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {[
                    {
                      label: 'Minutes Listened',
                      v25: spotify.baseline2025.minutes,
                      v26: spMinutes26,
                      fmt: (v: number) => `${v.toLocaleString()} min`,
                      color: 'var(--chart-orange)',
                      delta: `${spMinDeltaPct}%`,
                    },
                    {
                      label: 'Genres Explored',
                      v25: spotify.baseline2025.genres,
                      v26: spGenres26,
                      fmt: (v: number) => `${v.toLocaleString()}`,
                      color: 'var(--chart-gold)',
                      delta: `${(spGenres26 / Math.max(1, spotify.baseline2025.genres)).toFixed(1)}×`,
                    },
                    {
                      label: 'Unique Songs',
                      v25: spotify.baseline2025.songs,
                      v26: spSongs26,
                      fmt: (v: number) => v.toLocaleString(),
                      color: 'var(--chart-blue)',
                      delta: `${Math.round(((spSongs26 - spotify.baseline2025.songs) / spotify.baseline2025.songs) * 100)}%`,
                    },
                    {
                      label: 'Unique Artists',
                      v25: spotify.baseline2025.artists,
                      v26: spArtists26,
                      fmt: (v: number) => v.toLocaleString(),
                      color: 'var(--chart-green)',
                      delta: `${Math.round(((spArtists26 - spotify.baseline2025.artists) / spotify.baseline2025.artists) * 100)}%`,
                    },
                    {
                      label: 'Albums Played',
                      v25: spotify.baseline2025.albums,
                      v26: spAlbums26,
                      fmt: (v: number) => `${v}`,
                      color: 'var(--chart-rose)',
                      delta: `${spAlbums26 - spotify.baseline2025.albums}`,
                    },
                    {
                      label: 'Listening Age',
                      v25: spotify.baseline2025.listeningAge,
                      v26: spAge26,
                      fmt: (v: number) => `${v} yrs`,
                      color: 'var(--chart-violet)',
                      delta: `+${spAge26 - spotify.baseline2025.listeningAge}`,
                    },
                  ].map((m) => {
                    const maxV = Math.max(m.v25, m.v26, 1);
                    const p25 = (m.v25 / maxV) * 100;
                    const p26 = (m.v26 / maxV) * 100;
                    const payload = {
                      kicker: 'Spotify Wrapped YoY',
                      title: m.label,
                      color: m.color,
                      lines: [
                        { label: '2026', value: m.fmt(m.v26), color: m.color },
                        { label: '2025', value: m.fmt(m.v25), color: 'var(--chart-neutral)' },
                        { label: 'Change', value: m.delta },
                      ],
                    };
                    return (
                      <div
                        key={m.label}
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={(e) => showTip(e, payload)}
                        onMouseMove={(e) => moveTip(e, payload)}
                        onMouseLeave={hideTip}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.9rem', marginBottom: 4 }}>
                          <span style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>{m.label}</span>
                          <span className="mono" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                            <span style={{ color: 'var(--ink-muted)' }}>{m.fmt(m.v25)}</span> →{' '}
                            <strong style={{ color: 'var(--ink-primary)' }}>{m.fmt(m.v26)}</strong>{' '}
                            <span style={{ color: m.color, fontWeight: 700 }}>({m.delta})</span>
                          </span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                          <div style={{ position: 'relative', height: 6, display: 'flex', alignItems: 'center' }}>
                            <div style={{ position: 'absolute', left: 0, right: 0, height: 1, background: 'var(--border-subtle)' }} />
                            <div style={{ width: `${p25}%`, height: 1.8, background: 'var(--chart-neutral)', position: 'relative' }}>
                              <span style={{ position: 'absolute', right: -3, top: -2.2, width: 6, height: 6, transform: 'rotate(45deg)', background: 'var(--chart-neutral)', display: 'block' }} />
                            </div>
                          </div>
                          <div style={{ position: 'relative', height: 6, display: 'flex', alignItems: 'center' }}>
                            <div style={{ position: 'absolute', left: 0, right: 0, height: 1, background: 'var(--border-subtle)' }} />
                            <div style={{ width: `${p26}%`, height: 2.2, background: m.color, position: 'relative' }}>
                              <span style={{ position: 'absolute', right: -3.5, top: -2.4, width: 7, height: 7, transform: 'rotate(45deg)', background: m.color, display: 'block' }} />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--ink-muted)', marginTop: '0.15rem' }}>
                    Top stem = 2025 · Bottom colored stem = 2026
                  </div>
                </div>
              </div>

              {/* Right: Top Artists / Songs / Genres / Albums ranked editorial list */}
              <div>
                <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
                  <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                    <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                    {spotifyTab === 'artists'
                      ? '2026 Top Artists'
                      : spotifyTab === 'songs'
                        ? '2026 Top Songs'
                        : spotifyTab === 'genres'
                          ? '2026 Top Genres (vs. 2025)'
                          : '2026 Top Albums'}
                  </h3>
                </div>

                <div className="ledger-list">
                  {(spotifyTab === 'artists'
                    ? spTopArtists
                    : spotifyTab === 'songs'
                      ? spTopSongs
                      : spotifyTab === 'genres'
                        ? spTopGenres
                        : spTopAlbums
                  ).map((item, idx) => {
                    const byParts = item.label.split(' by ');
                    const primary = byParts[0];
                    const secondary = byParts[1] ?? item.note;
                    return (
                      <div
                        key={`${spotifyTab}-${idx}`}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '28px minmax(0, 1fr)',
                          gap: '0.65rem',
                          alignItems: 'baseline',
                          padding: '0.72rem 0',
                          borderBottom: '1px solid var(--border-subtle)',
                        }}
                      >
                        <span
                          className="mono"
                          style={{
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            color: idx === 0 ? 'var(--chart-gold)' : 'var(--ink-muted)',
                          }}
                        >
                          0{idx + 1}
                        </span>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '1.02rem', fontWeight: idx === 0 ? 700 : 600, color: 'var(--ink-primary)' }}>
                            {primary}
                          </span>
                          {secondary && (
                            <span style={{ fontSize: '0.86rem', fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                              {secondary}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      <ChartTooltip tip={tip} />
    </div>
  );
}
