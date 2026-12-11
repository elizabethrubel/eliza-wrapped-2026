import { useState } from 'react';
import { Camera, Dog, ExternalLink, Info, MapPin, Sparkles, Terminal } from 'lucide-react';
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
      <div className="section-header">
        <div>
          <p className="eyebrow">Google Photos Takeout · Pixel 10 Pro Fold · Sony RX100 VII · 2007 FinePix Z10fd</p>
          <h1 className="section-title">Camera Roll &amp; Intentional Photography</h1>
          <p className="lead-copy" style={{ marginTop: '0.3rem' }}>
            Tracking how carrying dedicated cameras — your Sony RX100 VII and thrifted 2007 Orange Fujifilm FinePix Z10fd — plus adopting Odin reshaped your 2026 camera roll.
          </p>
        </div>
        <span className={`status-tag ${p.ready ? 'status-yes' : 'status-wip'}`}>
          {p.ready ? 'Takeout EXIF Live' : 'Scanning Takeout'}
        </span>
      </div>

      {/* Retro 2007 Viewfinder HUD */}
      <section className="viewfinder">
        <div className="viewfinder-hud">
          <span>● REC · FUJIFILM FINEPIX Z10FD (2007) × SONY RX100 VII × PIXEL</span>
          <span>EXIF ANALYZER: {p.ready ? 'LIVE DATA LOADED' : 'SCANNING TAKEOUT'}</span>
        </div>
        <div className="three-col" style={{ gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#c8bfb2', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Total Media (2026)
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.1rem', fontWeight: 700 }}>
              {p.ready ? p.summary.totalMedia.toLocaleString() : '—'}
            </div>
            {p.ready && (
              <div style={{ fontSize: '0.78rem', color: '#c8bfb2', marginTop: '0.15rem' }}>
                Busiest: <strong style={{ color: '#fffdf8' }}>{p.summary.busiestMonth || '—'}</strong>
                {p.summary.busiestMonthCount ? ` (${p.summary.busiestMonthCount.toLocaleString()})` : ''}
              </div>
            )}
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#c8bfb2', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Dedicated Cameras
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.1rem', fontWeight: 700, color: '#f39c6b' }}>
              {p.ready ? `${((p.summary.sonyPhotos ?? 0) + p.summary.digicamPhotos).toLocaleString()}` : '—'}
            </div>
            {p.ready && (
              <div style={{ fontSize: '0.78rem', color: '#c8bfb2', marginTop: '0.15rem' }}>
                {p.summary.dedicatedSharePct ?? p.summary.digicamSharePct ?? 0}% of roll ·{' '}
                {hasSony ? `Sony ${(p.summary.sonyPhotos ?? 0).toLocaleString()} + ` : ''}
                2007 FinePix {p.summary.digicamPhotos.toLocaleString()}
              </div>
            )}
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#c8bfb2', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              <MapPin size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              Locations &amp; Phone Roll
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.1rem', fontWeight: 700 }}>
              {p.ready ? `${p.summary.uniqueGpsClusters} spots` : '—'}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#c8bfb2', marginTop: '0.15rem' }}>
              Phone (Pixel): {p.ready ? p.summary.phonePhotos.toLocaleString() : '—'}
            </div>
          </div>
        </div>
      </section>

      {p.ready ? (
        <>
          {/* Interactive Monthly Stacked Column Chart */}
          <section className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>Monthly Shutter Cadence · Jan–Dec 2026</p>
                <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Phone vs. Sony Compact vs. 2007 FinePix Z10fd</h2>
              </div>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {(['all', 'phone', ...(hasSony ? (['sony'] as const) : []), 'digicam'] as const).map((mode) => (
                  <button
                    key={mode}
                    className={cameraFilter === mode ? 'btn-primary' : 'btn-secondary'}
                    style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                    onClick={() => setCameraFilter(mode)}
                  >
                    {mode === 'all' ? 'All Media' : mode === 'phone' ? 'Pixel Phone' : mode === 'sony' ? 'Sony Cameras' : '2007 FinePix'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ width: '100%', overflowX: 'auto' }}>
              <svg viewBox="0 0 760 250" style={{ width: '100%', height: 'auto', minWidth: 540, display: 'block' }} role="img" aria-label="Monthly photos split by camera">
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = 205 - frac * 170;
                  const val = Math.round(maxMonth * frac);
                  return (
                    <g key={frac}>
                      <line x1={48} x2={740} y1={y} y2={y} stroke="rgba(245,240,230,0.10)" strokeDasharray={frac === 0 ? undefined : '3 4'} />
                      <text x={40} y={y + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">
                        {val}
                      </text>
                    </g>
                  );
                })}

                {monthly.map((m, i) => {
                  const colW = 38;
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
                      {isHov && (
                        <rect x={x - 5} y={24} width={colW + 10} height={186} rx={6} fill="rgba(245,240,230,0.06)" />
                      )}
                      {phoneH > 0 && (
                        <rect x={x} y={yBase - phoneH} width={colW} height={phoneH} fill="#60a5fa" />
                      )}
                      {sonyH > 0 && (
                        <rect x={x} y={yBase - phoneH - sonyH} width={colW} height={sonyH} fill="#34d399" />
                      )}
                      {otherH > 0 && (
                        <rect x={x} y={yBase - phoneH - sonyH - otherH} width={colW} height={otherH} fill="#c9bfb0" />
                      )}
                      {digiH > 0 && (
                        <rect
                          x={x}
                          y={yBase - phoneH - sonyH - otherH - digiH}
                          width={colW}
                          height={Math.max(3, digiH)}
                          rx={3}
                          fill="#f47238"
                        />
                      )}

                      {v > 0 && (
                        <text
                          x={x + colW / 2}
                          y={yBase - totalBarH - 6}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="700"
                          fill={m.monthIndex === 9 ? 'var(--accent-orange)' : 'var(--ink-secondary)'}
                        >
                          {v}
                        </text>
                      )}

                      <text x={x + colW / 2} y={225} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink-secondary)">
                        {m.month.slice(0, 3)}
                      </text>
                      {m.monthIndex === 9 && (
                        <text x={x + colW / 2} y={242} textAnchor="middle" fontSize="11" fontWeight="700" fill="#34d399">
                          Odin
                        </text>
                      )}
                    </g>
                  );
                })}

                {cameraFilter === 'digicam' && (
                  <g>
                    <line x1={108} y1={52} x2={162} y2={52} stroke="#f47238" strokeWidth="1.6" strokeDasharray="3 3" />
                    <circle cx={108} cy={52} r={3.5} fill="#f47238" />
                    <rect x={166} y={36} width={332} height={32} rx={8} fill="#2a1d17" stroke="#f47238" strokeWidth="1" />
                    <text x={178} y={56} fontSize="12" fontWeight="700" fill="#fdba74">
                      Battery removal resets the 2007 clock to Jan 1!
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#60a5fa', marginRight: 5 }} />Pixel Phone</span>
                {hasSony && (
                  <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#34d399', marginRight: 5 }} />Sony RX100 VII / a6700</span>
                )}
                <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#f47238', marginRight: 5 }} />2007 FinePix Z10fd</span>
                <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#c9bfb0', marginRight: 5 }} />Other / Saved</span>
              </div>
              <div>
                {activeMonth ? (
                  <span>
                    <strong>{activeMonth.month}</strong>: {activeMonth.total.toLocaleString()} total · {activeMonth.phone.toLocaleString()} phone
                    {hasSony ? ` · ${(activeMonth.sony ?? 0).toLocaleString()} Sony` : ''} ·{' '}
                    <strong style={{ color: 'var(--accent-orange)' }}>{activeMonth.digicam.toLocaleString()} FinePix</strong>
                  </span>
                ) : (
                  <span>Hover any month bar to inspect camera breakdown</span>
                )}
              </div>
            </div>

            {/* 2007 FinePix Clock Reset Annotation */}
            <div
              style={{
                marginTop: '0.85rem',
                padding: '0.75rem 0.95rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-orange-soft)',
                borderLeft: '3.5px solid var(--accent-orange)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.75rem',
                flexWrap: 'wrap',
                fontSize: '0.82rem',
                color: 'var(--ink-primary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', flex: '1 1 360px' }}>
                <Info size={15} style={{ color: 'var(--accent-orange)', flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>Data quirk — why are most 2007 FinePix photos stamped January?</strong> Whenever the battery comes out to charge, the camera resets its date back to Jan 1 (and I&apos;m too lazy to update it), so shots taken all year pile up under Jan–Feb.
                </span>
              </div>
              <a
                href="https://www.elizabeth-rubel.com/personalprojects/orange-point-amp-shoot"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontWeight: 700,
                  color: 'var(--accent-orange)',
                  whiteSpace: 'nowrap',
                }}
              >
                Read the Orange Point &amp; Shoot post
                <ExternalLink size={13} />
              </a>
            </div>
          </section>

          <div className="two-col" style={{ marginBottom: '1.5rem' }}>
            <section className="card">
              <p className="eyebrow"><Camera size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />EXIF Camera Models Detected</p>
              <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.85rem' }}>What Shot 2026</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {p.topCameras.slice(0, 8).map((c) => {
                  const isFinePix = /finepix|z10fd/i.test(c.camera);
                  const isSony = /sony|rx100|ilce/i.test(c.camera);
                  return (
                    <div key={c.camera} className="bar-row">
                      <span style={{ fontSize: '0.82rem', fontWeight: 600, minWidth: 165, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.camera}>
                        {c.camera}
                      </span>
                      <div className="bar-track">
                        <div
                          style={{
                            width: `${Math.max(4, (c.count / maxCamCount) * 100)}%`,
                            height: '100%',
                            background: isFinePix
                              ? 'var(--accent-orange)'
                              : isSony
                                ? 'var(--accent-forest)'
                                : c.camera.includes('Unknown') || c.camera.includes('Web')
                                  ? '#c9bfb0'
                                  : 'var(--accent-cobalt)',
                            borderRadius: 'inherit',
                          }}
                        />
                      </div>
                      <span style={{ textAlign: 'right', fontSize: '0.8rem', fontWeight: 700, minWidth: 54 }}>
                        {c.count.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="card">
              <p className="eyebrow"><Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />Camera Roll Story Hooks</p>
              <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.85rem' }}>2026 Visual Milestones</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div className="card-tinted">
                  <div style={{ fontSize: '0.74rem', color: 'var(--accent-forest)', fontWeight: 700 }}>DEDICATED CAMERA ERA</div>
                  <div style={{ fontWeight: 700, marginTop: '0.15rem' }}>Sony RX100 VII + 2007 FinePix Z10fd</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: '0.15rem' }}>
                    {((p.summary.sonyPhotos ?? 0) + p.summary.digicamPhotos).toLocaleString()} photos ({p.summary.dedicatedSharePct ?? p.summary.digicamSharePct ?? 0}% of your 2026 roll) shot on dedicated cameras rather than a phone!
                  </div>
                </div>
                <div className="card-tinted">
                  <div style={{ fontSize: '0.74rem', color: 'var(--accent-orange)', fontWeight: 700 }}>2007 ORANGE POINT &amp; SHOOT</div>
                  <div style={{ fontWeight: 700, marginTop: '0.15rem' }}>FUJIFILM FinePix Z10fd</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: '0.15rem' }}>
                    {p.summary.digicamPhotos.toLocaleString()} retro-flash frames captured on the thrifted tangerine 2007 digicam — dates cluster in Jan–Feb because removing the battery to charge resets the clock.{' '}
                    <a
                      href="https://www.elizabeth-rubel.com/personalprojects/orange-point-amp-shoot"
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--accent-orange)', fontWeight: 700, textDecoration: 'underline' }}
                    >
                      Read the blog post ↗
                    </a>
                  </div>
                </div>
                <div className="card-tinted">
                  <div style={{ fontSize: '0.74rem', color: 'var(--accent-cobalt)', fontWeight: 700 }}>
                    <Dog size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                    ODIN &amp; GEOGRAPHIC FOOTPRINT
                  </div>
                  <div style={{ fontWeight: 700, marginTop: '0.15rem' }}>{p.summary.uniqueGpsClusters} Unique GPS Clusters</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: '0.15rem' }}>
                    Spanning London, New York, Dublin, Prague, Lanzarote, Ghent, Houston, and Martha&apos;s Vineyard.
                  </div>
                </div>
              </div>
            </section>
          </div>
        </>
      ) : (
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
            <Terminal size={17} color="var(--accent-orange)" />
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', margin: 0 }}>
              Run `analyze_google_photos.py` on Your 2026 Google Takeout
            </h2>
          </div>
          <p style={{ margin: '0 0 0.75rem', color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
            The analyzer script reads both Takeout JSON sidecars and native JPEG EXIF camera Make/Model tags, separates your Pixel, Sony RX100 VII, and 2007 FinePix Z10fd, clusters GPS locations, and outputs both a Sheet TSV and web-app JSON.
          </p>
        </section>
      )}
    </div>
  );
}
