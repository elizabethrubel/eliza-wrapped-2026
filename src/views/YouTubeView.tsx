import { useState } from 'react';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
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

export function YouTubeView({ data }: Props) {
  const yt = data.media.youtube.takeout;
  const [arcMode, setArcMode] = useState<'yearly' | 'monthly' | 'intentional'>('yearly');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('dogs_odin');
  const [heatMode, setHeatMode] = useState<'all' | 'intentional'>('all');
  const [hoveredCell, setHoveredCell] = useState<{ d: number; h: number; v: number } | null>(null);
  const [quadFilter, setQuadFilter] = useState<string>('all');
  const [hoveredCreator, setHoveredCreator] = useState<string | null>(null);

  if (!yt) {
    return <BlackworkPageHeader title="YouTube" meta="No Takeout data" />;
  }

  const s = yt.summary;
  const topics = yt.topics;
  const selectedTopic = topics.find((t) => t.id === selectedTopicId) ?? topics[0];
  const matchingSearches = yt.searchThemes.find((st) => st.id === selectedTopic?.id);

  const heatGrid = heatMode === 'all' ? yt.heatmap.all : yt.heatmap.intentional;
  const heatMax = Math.max(...heatGrid.flat(), 1);

  const QW = 760;
  const QH = 336;
  const QPL = 50;
  const QPR = 24;
  const QPT = 24;
  const QPB = 44;
  const qInnerW = QW - QPL - QPR;
  const qInnerH = QH - QPT - QPB;
  const maxInt = Math.max(...yt.creatorQuadrant.map((c) => c.intentional), 60);
  const qx = (shortsPct: number) => QPL + (shortsPct / 100) * qInnerW;
  const qy = (intent: number) => QPT + qInnerH - (intent / (maxInt + 6)) * qInnerH;
  const hoveredCreatorObj = yt.creatorQuadrant.find((c) => c.channel === hoveredCreator) ?? null;

  const totalLoyaltyChannels = yt.loyaltySpectrum.reduce((a, b) => a + b.channels, 0);
  const totalLoyaltyPlays = yt.loyaltySpectrum.reduce((a, b) => a + b.plays, 0);

  return (
    <div>
      <BlackworkPageHeader title="YouTube" meta="2022–2026 Takeout" />

      <section className="kpi-strip">
        <div className="kpi-cell">
          <span className="kpi-label">2026 Plays</span>
          <span className="kpi-value">{s.totalVideosWatched.toLocaleString()}</span>
          <span className="kpi-note">+{s.yoyTotalDeltaPct}% vs 2025</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Intentional</span>
          <span className="kpi-value">{s.intentionalCount.toLocaleString()}</span>
          <span className="kpi-note">+{s.yoyIntentionalDeltaPct}% YoY · {s.intentionalChannels.toLocaleString()} ch</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Active Days</span>
          <span className="kpi-value">{s.activeDays}d</span>
          <span className="kpi-note">{s.longestStreakDays}d longest streak</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Searches</span>
          <span className="kpi-value">{s.searches2026}</span>
          <span className="kpi-note">{s.subscriptionsCount} subscriptions</span>
        </div>
      </section>

      <BlackworkDivider variant="floret" />

      {/* PANEL 1: 5-YEAR TRAJECTORY & MONTHLY COMPARISON */}
      <section className="bare-section">
        <div className="section-bar">
          <h2 className="block-title">
            <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
            {arcMode === 'yearly'
              ? '5-Year Watch Trajectory'
              : arcMode === 'monthly'
                ? '2026 vs. 2025 Monthly Plays'
                : 'Intentional Deep-Watches (2022–2026)'}
          </h2>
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
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          {arcMode !== 'monthly' ? (
            <svg viewBox="0 0 760 236" style={{ width: '100%', height: 'auto', minWidth: 520, display: 'block' }} role="img" aria-label="5-year YouTube watch trajectory">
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
                          <line x1={54} x2={736} y1={y} y2={y} stroke={frac === 0 ? 'var(--axis-line)' : 'var(--grid-line)'} strokeDasharray={frac === 0 ? undefined : '2 4'} />
                          <text x={46} y={y + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">
                            {v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v}
                          </text>
                        </g>
                      );
                    })}
                    {yt.yearlyArc.map((yItem, idx) => {
                      const slot = (736 - 54) / yt.yearlyArc.length;
                      const bw = 64;
                      const x = 54 + idx * slot + (slot - bw) / 2;
                      const yBase = 195;
                      if (arcMode === 'intentional') {
                        const h = (yItem.intentional / maxVal) * 160;
                        return (
                          <g key={yItem.year}>
                            <rect x={x} y={yBase - h} width={bw} height={h} fill={yItem.year === 2026 ? 'var(--chart-orange)' : 'var(--chart-blue)'} />
                            <text x={x + bw / 2} y={yBase - h - 7} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                              {yItem.intentional.toLocaleString()}
                            </text>
                            <text x={x + bw / 2} y={214} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                              {yItem.year}{yItem.inProgress ? '*' : ''}
                            </text>
                            <text x={x + bw / 2} y={230} textAnchor="middle" fontSize="11.5" fill="var(--ink-muted)">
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
                          <rect x={x} y={yBase - intH} width={bw} height={Math.max(2, intH)} fill="var(--chart-blue)" />
                          <rect x={x} y={yBase - totH} width={bw} height={rapH} fill="var(--chart-orange)" fillOpacity={yItem.year === 2026 ? 1 : 0.45} />
                          <text x={x + bw / 2} y={yBase - totH - 7} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                            {yItem.total.toLocaleString()}
                          </text>
                          <text x={x + bw / 2} y={214} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                            {yItem.year}{yItem.inProgress ? '*' : ''}
                          </text>
                          <text x={x + bw / 2} y={230} textAnchor="middle" fontSize="11.5" fill="var(--ink-muted)">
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
            <svg viewBox="0 0 760 230" style={{ width: '100%', height: 'auto', minWidth: 520, display: 'block' }} role="img" aria-label="2026 vs 2025 monthly YouTube plays">
              {(() => {
                const maxM = Math.max(...yt.monthly.map((m) => Math.max(m.count, m.prev2025)), 4800);
                return (
                  <>
                    {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                      const y = 195 - frac * 160;
                      const v = Math.round(maxM * frac);
                      return (
                        <g key={frac}>
                          <line x1={54} x2={736} y1={y} y2={y} stroke={frac === 0 ? 'var(--axis-line)' : 'var(--grid-line)'} strokeDasharray={frac === 0 ? undefined : '2 4'} />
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
                          <rect x={cx - 16} y={195 - h25} width={14} height={h25} fill="var(--chart-neutral)" />
                          <rect x={cx + 2} y={195 - h26} width={14} height={h26} fill="var(--chart-orange)" />
                          <text x={cx} y={215} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--ink-secondary)">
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

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.65rem', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
          {arcMode === 'monthly' ? (
            <>
              <span><span style={{ display: 'inline-block', width: 9, height: 9, background: 'var(--chart-neutral)', marginRight: 5 }} />2025</span>
              <span><span style={{ display: 'inline-block', width: 9, height: 9, background: 'var(--chart-orange)', marginRight: 5 }} />2026</span>
            </>
          ) : (
            <>
              <span><span style={{ display: 'inline-block', width: 9, height: 9, background: 'var(--chart-blue)', marginRight: 5 }} />Intentional (&gt;90s / Music)</span>
              {arcMode === 'yearly' && (
                <span><span style={{ display: 'inline-block', width: 9, height: 9, background: 'var(--chart-orange)', marginRight: 5 }} />Shorts Swipes (≤90s)</span>
              )}
            </>
          )}
        </div>
      </section>

      <BlackworkDivider variant="band" />

      {/* PANEL 2: TOPIC SPARKLINES */}
      <section className="bare-section">
        <div className="section-bar">
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              Topic Trends (Jan–Nov)
            </h2>
            <p className="block-sub">Click a topic to inspect top channels and searches</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
          {topics.map((t) => {
            const isSel = selectedTopic?.id === t.id;
            const col = TOPIC_COLORS[t.id] ?? 'var(--chart-blue)';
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
                  padding: '0.75rem',
                  background: isSel ? 'var(--bg-subtle)' : 'transparent',
                  border: `1px solid ${isSel ? 'var(--embroidery)' : 'var(--border-subtle)'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.35rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--ink-primary)' }}>{t.short}</span>
                  <span className="mono" style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--ink-primary)' }}>{t.totalAll.toLocaleString()}</span>
                </div>
                <svg viewBox={`0 0 ${sw} ${sh}`} style={{ width: '100%', height: 42, display: 'block', margin: '0.35rem 0' }}>
                  <path d={areaD} fill={col} fillOpacity="0.16" />
                  <path d={lineD} fill="none" stroke={col} strokeWidth="2" strokeLinejoin="round" />
                  <circle cx={pts[peakIdx][0]} cy={pts[peakIdx][1]} r="3.2" fill={col} stroke="var(--chart-halo)" strokeWidth="1.2" />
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

      {/* PANEL 3: 7x24 CIRCADIAN HEATMAP */}
      <section className="bare-section">
        <div className="section-bar">
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              Day × Hour Heatmap
            </h2>
            <p className="block-sub">
              {hoveredCell
                ? `${yt.heatmap.days[hoveredCell.d]} ${fmtHour(hoveredCell.h)}: ${hoveredCell.v.toLocaleString()} ${heatMode === 'all' ? 'plays' : 'intentional'}`
                : 'Hover any cell to inspect'}
            </p>
          </div>
          <div className="control-group">
            <button className={`toggle-btn ${heatMode === 'all' ? 'active' : ''}`} onClick={() => setHeatMode('all')}>
              All ({s.totalVideosWatched.toLocaleString()})
            </button>
            <button className={`toggle-btn ${heatMode === 'intentional' ? 'active' : ''}`} onClick={() => setHeatMode('intentional')}>
              Intentional ({s.intentionalCount.toLocaleString()})
            </button>
          </div>
        </div>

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
                  return (
                    <rect
                      key={hIdx}
                      x={56 + hIdx * 28.5}
                      y={24 + dIdx * 26}
                      width={24.5}
                      height={21}
                      fill={val === 0 ? 'var(--chart-empty)' : heatMode === 'all' ? 'var(--chart-orange)' : 'var(--chart-blue)'}
                      fillOpacity={val === 0 ? 1 : Number((0.14 + intensity * 0.86).toFixed(2))}
                      stroke={isHov ? 'var(--ink-primary)' : 'transparent'}
                      strokeWidth="1.4"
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
      </section>

      <BlackworkDivider variant="floret" />

      {/* PANEL 4: CREATOR QUADRANT */}
      <section className="bare-section">
        <div className="section-bar">
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              Creator Quadrant (Top 36)
            </h2>
            <p className="block-sub">
              {hoveredCreatorObj
                ? `${hoveredCreatorObj.channel}: ${hoveredCreatorObj.intentional} intentional · ${hoveredCreatorObj.rapid} Shorts (${hoveredCreatorObj.shortsSharePct}%)`
                : 'Bubble size = total plays · Hover bubble to inspect'}
            </p>
          </div>
          <div className="control-group">
            {['all', 'sewing_fashion', 'food_drink', 'history_museums', 'art_diy', 'tech_ux', 'dogs_odin', 'comedy_culture'].map((cat) => (
              <button key={cat} className={`toggle-btn ${quadFilter === cat ? 'active' : ''}`} onClick={() => setQuadFilter(cat)}>
                {cat === 'all' ? 'All' : TOPIC_LABELS_SHORT[cat]}
              </button>
            ))}
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${QW} ${QH}`} style={{ width: '100%', height: 'auto', minWidth: 580, display: 'block' }} role="img" aria-label="Creator quadrant plotting intentional watches vs Shorts share">
            <line x1={QPL + qInnerW / 2} x2={QPL + qInnerW / 2} y1={QPT} y2={QH - QPB} stroke="var(--border-subtle)" strokeDasharray="4 4" />

            <text x={QPL + 8} y={QPT + 14} fontSize="11.5" fontWeight="700" fill="var(--ink-muted)">← DEEP-WATCH</text>
            <text x={QW - QPR - 8} y={QPT + 14} textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--ink-muted)">SHORTS FEED →</text>

            {[0, 15, 30, 45, 60].map((v) => (
              <g key={v}>
                <line x1={QPL} x2={QW - QPR} y1={qy(v)} y2={qy(v)} stroke={v === 0 ? 'var(--axis-line)' : 'var(--grid-line)'} strokeDasharray={v === 0 ? undefined : '2 4'} />
                <text x={QPL - 8} y={qy(v) + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">{v}</text>
              </g>
            ))}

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
              const r = Math.max(5.5, Math.min(20, Math.sqrt(c.total) * 0.92));
              const col = TOPIC_COLORS[c.topic] ?? 'var(--ink-secondary)';
              const isHov = hoveredCreator === c.channel;
              const showLabel = isHov || (match && (quadFilter !== 'all' || LABELLED_CREATORS.has(c.channel)));
              return (
                <g
                  key={c.channel}
                  style={{ cursor: 'pointer', opacity: match ? 1 : 0.12 }}
                  onMouseEnter={() => setHoveredCreator(c.channel)}
                  onMouseLeave={() => setHoveredCreator(null)}
                >
                  <circle cx={cx} cy={cy} r={isHov ? r + 2.5 : r} fill={col} fillOpacity={isHov ? 0.95 : 0.8} stroke="var(--chart-halo)" strokeWidth="1.4" />
                  {showLabel && (
                    <text
                      x={c.shortsSharePct > 78 ? cx - r - 4 : cx + r + 4}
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

      {/* PANEL 5: LOYALTY SPECTRUM + SEARCH THEMES */}
      <section className="bare-section">
        <div className="two-col" style={{ alignItems: 'start' }}>
          <div>
            <div className="section-bar">
              <h2 className="block-title">
                <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                Channel Loyalty Spectrum
              </h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {yt.loyaltySpectrum.map((b, idx) => {
                const chPct = (b.channels / Math.max(1, totalLoyaltyChannels)) * 100;
                const plPct = (b.plays / Math.max(1, totalLoyaltyPlays)) * 100;
                const col = ['var(--chart-neutral)', 'var(--ink-muted)', 'var(--chart-blue)', 'var(--chart-green)', 'var(--chart-orange)'][idx] ?? 'var(--chart-blue)';
                return (
                  <div key={b.tier}>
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
            <div className="section-bar">
              <h2 className="block-title">
                <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                Top Search Themes ({s.searches2026})
              </h2>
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
    </div>
  );
}
