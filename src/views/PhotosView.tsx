import { useState } from 'react';
import {
  BlackworkStitchPatternDefs,
  EmbroideredBaseline,
} from '../components/BlackworkChartPrimitives';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

export function PhotosView({ data }: Props) {
  const p = data.photos;
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [cameraFilter, setCameraFilter] = useState<'all' | 'phone' | 'sony' | 'digicam'>('all');

  const monthly = p.monthly ?? [];
  const hasSony = (p.summary.sonyPhotos ?? 0) > 0;
  const valOf = (m: (typeof monthly)[number]) => {
    if (cameraFilter === 'phone') return m.phone;
    if (cameraFilter === 'sony') return m.sony ?? 0;
    if (cameraFilter === 'digicam') return m.digicam;
    return m.total;
  };
  const maxMonth = Math.max(...monthly.map(valOf), 1);
  const activeMonth = hoveredMonth != null ? monthly[hoveredMonth] : null;
  const maxCamCount = Math.max(...(p.topCameras ?? []).map((c) => c.count), 1);

  return (
    <div>
      <BlackworkPageHeader title="Camera Roll" meta="2026 EXIF Breakdown" />

      <section className="kpi-strip">
        <div className="kpi-cell">
          <span className="kpi-label">Total Media</span>
          <span className="kpi-value">{p.ready ? p.summary.totalMedia.toLocaleString() : '—'}</span>
          <span className="kpi-note">
            {p.ready && p.summary.busiestMonth
              ? `Peak: ${p.summary.busiestMonth} (${(p.summary.busiestMonthCount ?? 0).toLocaleString()})`
              : '—'}
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Dedicated Cameras</span>
          <span className="kpi-value">
            {p.ready ? ((p.summary.sonyPhotos ?? 0) + p.summary.digicamPhotos).toLocaleString() : '—'}
          </span>
          <span className="kpi-note">
            {p.ready
              ? `${p.summary.dedicatedSharePct ?? p.summary.digicamSharePct ?? 0}% of roll (${hasSony ? `Sony ${(p.summary.sonyPhotos ?? 0).toLocaleString()} · ` : ''}FinePix ${p.summary.digicamPhotos.toLocaleString()})`
              : '—'}
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Phone Roll</span>
          <span className="kpi-value">{p.ready ? p.summary.phonePhotos.toLocaleString() : '—'}</span>
          <span className="kpi-note">{p.ready ? `${p.summary.uniqueGpsClusters} GPS clusters` : '—'}</span>
        </div>
      </section>

      {p.ready && (
        <>
          <BlackworkDivider variant="floret" />

          <section className="bare-section">
            <div className="section-bar">
              <div>
                <h2 className="block-title">
                  <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                  Monthly Shutter Cadence
                </h2>
                <p className="block-sub">
                  {activeMonth
                    ? `${activeMonth.month}: ${activeMonth.total.toLocaleString()} total · ${activeMonth.phone.toLocaleString()} phone${hasSony ? ` · ${(activeMonth.sony ?? 0).toLocaleString()} Sony` : ''} · ${activeMonth.digicam.toLocaleString()} FinePix`
                    : 'Hover a month bar to inspect breakdown'}
                </p>
              </div>
              <div className="control-group">
                {(['all', 'phone', ...(hasSony ? (['sony'] as const) : []), 'digicam'] as const).map((mode) => (
                  <button
                    key={mode}
                    className={`toggle-btn ${cameraFilter === mode ? 'active' : ''}`}
                    onClick={() => setCameraFilter(mode)}
                  >
                    {mode === 'all' ? 'All' : mode === 'phone' ? 'Pixel' : mode === 'sony' ? 'Sony' : 'FinePix'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ width: '100%', overflowX: 'auto' }}>
              <svg viewBox="0 0 760 248" style={{ width: '100%', height: 'auto', minWidth: 540, display: 'block' }} role="img" aria-label="Monthly photos split by camera">
                <BlackworkStitchPatternDefs prefix="photos-bar" />
                {[0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = 205 - frac * 170;
                  const val = Math.round(maxMonth * frac);
                  return (
                    <g key={frac}>
                      <line x1={48} x2={740} y1={y} y2={y} stroke="var(--grid-line)" strokeDasharray="2 4" />
                      <text x={40} y={y + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">
                        {val}
                      </text>
                    </g>
                  );
                })}
                <text x={40} y={209} textAnchor="end" fontSize="12" fill="var(--ink-muted)">0</text>
                <EmbroideredBaseline x1={48} x2={740} y={205} />

                {monthly.map((m, i) => {
                  const colW = 34;
                  const gap = (740 - 48) / 12;
                  const x = 48 + i * gap + (gap - colW) / 2;
                  const sonyVal = m.sony ?? 0;
                  const other = Math.max(0, m.total - m.phone - sonyVal - m.digicam);

                  const phoneH = cameraFilter === 'all' || cameraFilter === 'phone' ? (m.phone / maxMonth) * 170 : 0;
                  const sonyH = cameraFilter === 'all' || cameraFilter === 'sony' ? (sonyVal / maxMonth) * 170 : 0;
                  const otherH = cameraFilter === 'all' ? (other / maxMonth) * 170 : 0;
                  const digiH = cameraFilter === 'all' || cameraFilter === 'digicam' ? (m.digicam / maxMonth) * 170 : 0;

                  const totalBarH = phoneH + sonyH + otherH + digiH;
                  const yBase = 205;
                  const isHov = hoveredMonth === i;
                  const v = valOf(m);

                  return (
                    <g
                      key={m.month}
                      onMouseEnter={() => setHoveredMonth(i)}
                      onMouseLeave={() => setHoveredMonth(null)}
                      style={{ cursor: 'pointer' }}
                    >
                      {isHov && <rect x={x - 5} y={24} width={colW + 10} height={181} fill="var(--bg-subtle)" />}
                      {phoneH > 0 && <rect x={x} y={yBase - phoneH} width={colW} height={phoneH} fill="var(--chart-blue)" fillOpacity={0.86} />}
                      {sonyH > 0 && <rect x={x} y={yBase - phoneH - sonyH} width={colW} height={sonyH} fill="var(--chart-green)" fillOpacity={0.88} />}
                      {otherH > 0 && <rect x={x} y={yBase - phoneH - sonyH - otherH} width={colW} height={otherH} fill="var(--chart-neutral)" fillOpacity={0.75} />}
                      {digiH > 0 && (
                        <rect
                          x={x}
                          y={yBase - phoneH - sonyH - otherH - digiH}
                          width={colW}
                          height={Math.max(3, digiH)}
                          fill="var(--chart-gold)"
                          fillOpacity={0.92}
                        />
                      )}
                      {totalBarH > 0 && (
                        <rect
                          x={x}
                          y={yBase - totalBarH}
                          width={colW}
                          height={totalBarH}
                          fill="url(#photos-bar-lattice)"
                        />
                      )}

                      {v > 0 && (
                        <text
                          x={x + colW / 2}
                          y={yBase - totalBarH - 6}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="700"
                          fill="var(--ink-primary)"
                        >
                          {v}
                        </text>
                      )}

                      <text x={x + colW / 2} y={225} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--ink-secondary)">
                        {m.month.slice(0, 3)}
                      </text>
                      {m.monthIndex === 9 && (
                        <text x={x + colW / 2} y={242} textAnchor="middle" fontSize="11.5" fontStyle="italic" fontWeight="600" fill="var(--ink-primary)">
                          Odin
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.75rem', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              <div style={{ display: 'flex', gap: '1.1rem', flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-blue)' }} />
                  Pixel Phone
                </span>
                {hasSony && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-green)' }} />
                    Sony RX100 VII / a6700
                  </span>
                )}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-gold)' }} />
                  2007 FinePix Z10fd
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-neutral)' }} />
                  Other
                </span>
              </div>
              <span style={{ color: 'var(--ink-muted)', fontStyle: 'italic' }}>
                Note: 2007 FinePix clock resets to Jan 1 on battery removal.
              </span>
            </div>
          </section>

          <BlackworkDivider variant="lattice" />

          <section className="bare-section">
            <div className="section-bar">
              <h2 className="block-title">
                <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                EXIF Camera Models
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', maxWidth: 680 }}>
              {p.topCameras.slice(0, 8).map((c) => {
                const isFinePix = /finepix|z10fd/i.test(c.camera);
                const isSony = /sony|rx100|ilce/i.test(c.camera);
                return (
                  <div key={c.camera} className="bar-row" style={{ gridTemplateColumns: '190px 1fr 64px' }}>
                    <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.camera}>
                      {c.camera}
                    </span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.max(3, (c.count / maxCamCount) * 100)}%`,
                          background: isFinePix
                            ? 'var(--chart-orange)'
                            : isSony
                              ? 'var(--chart-green)'
                              : c.camera.includes('Unknown') || c.camera.includes('Web')
                                ? 'var(--chart-neutral)'
                                : 'var(--chart-blue)',
                        }}
                      />
                    </div>
                    <span className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                      {c.count.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
