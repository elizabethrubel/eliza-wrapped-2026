import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import {
  BlackworkDiamond,
  FlorilegiumFloret,
} from '../components/BlackworkChartPrimitives';
import {
  BlackworkDivider,
  BlackworkPageHeader,
  BlackworkStar,
} from '../components/BlackworkOrnaments';
import { ChartTooltip, InsightHeader } from '../components/ChartTooltip';
import { useChartTooltip } from '../components/useChartTooltip';
import type { ProjectItem, Wrapped2026Data } from '../types';
import { resolveAssetUrl } from '../utils/assetUrl';

interface Props {
  data: Wrapped2026Data;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function isAnalogProject(p: ProjectItem): boolean {
  const c = p.category.toLowerCase();
  return (
    c.includes('sewing') ||
    c.includes('embroidery') ||
    c.includes('goldwork') ||
    c.includes('upcycling') ||
    c.includes('costume') ||
    c.includes('analog') ||
    c.includes('in-person') ||
    c.includes('photo')
  );
}

function isUpcycledOrHandmade(p: ProjectItem): boolean {
  const c = p.category.toLowerCase();
  const n = p.name.toLowerCase();
  return (
    c.includes('upcycling') ||
    c.includes('costume') ||
    c.includes('mending') ||
    c.includes('goldwork') ||
    n.includes('wedding bag') ||
    n.includes('denim') ||
    n.includes('cape') ||
    n.includes('powerpuff') ||
    n.includes('sweatshirt') ||
    n.includes('dice pouch') ||
    n.includes('dragon')
  );
}

function parseMonthIndex(p: ProjectItem): number | null {
  if (p.gallery?.endDate) {
    const m = p.gallery.endDate.match(/2026-(\d{2})/);
    if (m) return Number(m[1]) - 1;
  }
  const iso = p.date.match(/2026-(\d{2})/);
  if (iso) return Number(iso[1]) - 1;
  const idx = MONTHS.findIndex((m) => p.date.toLowerCase().includes(m.toLowerCase()));
  return idx >= 0 ? idx : null;
}

export function ProjectsView({ data }: Props) {
  const [filter, setFilter] = useState<'all' | 'analog' | 'digital' | 'handmade'>('all');
  const [hoveredTimeline, setHoveredTimeline] = useState<string | null>(null);
  const [activeGalleryProj, setActiveGalleryProj] = useState<ProjectItem | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const { tip, showTip, moveTip, hideTip } = useChartTooltip();

  const analogCount = useMemo(() => data.projects.filter(isAnalogProject).length, [data.projects]);
  const digitalCount = data.projects.length - analogCount;
  const handmadeCount = useMemo(() => data.projects.filter(isUpcycledOrHandmade).length, [data.projects]);

  const filtered = useMemo(() => {
    if (filter === 'analog') return data.projects.filter(isAnalogProject);
    if (filter === 'digital') return data.projects.filter((p) => !isAnalogProject(p));
    if (filter === 'handmade') return data.projects.filter(isUpcycledOrHandmade);
    return data.projects;
  }, [data.projects, filter]);

  const datedProjects = useMemo(() => {
    const byBucket: Record<string, number> = {};
    return data.projects
      .map((p) => {
        const m = parseMonthIndex(p);
        if (m === null) return null;
        const analog = isAnalogProject(p);
        const key = `${analog ? 'A' : 'D'}-${m}`;
        const stack = byBucket[key] ?? 0;
        byBucket[key] = stack + 1;
        return { proj: p, month: m, analog, stack };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [data.projects]);

  const activePhotos = useMemo(() => {
    if (!activeGalleryProj) return [];
    if (activeGalleryProj.gallery?.photos?.length) {
      return activeGalleryProj.gallery.photos.map((photo) => ({
        ...photo,
        src: resolveAssetUrl(photo.src),
      }));
    }
    if (activeGalleryProj.image) {
      return [
        {
          step: 1,
          src: resolveAssetUrl(activeGalleryProj.image),
          takenAt: '',
          dateShort: activeGalleryProj.date,
          dateLabel: activeGalleryProj.date,
          isFinal: true,
        },
      ];
    }
    return [];
  }, [activeGalleryProj]);

  const openGallery = (p: ProjectItem) => {
    if (!p.gallery?.photos?.length && !p.image) return;
    setActiveGalleryProj(p);
    setStepIdx(0);
  };

  const closeGallery = () => setActiveGalleryProj(null);

  useEffect(() => {
    if (!activeGalleryProj || activePhotos.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeGallery();
      else if (e.key === 'ArrowRight') setStepIdx((i) => Math.min(activePhotos.length - 1, i + 1));
      else if (e.key === 'ArrowLeft') setStepIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeGalleryProj, activePhotos.length]);

  const currentPhoto = activePhotos[stepIdx];

  return (
    <div>
      <BlackworkPageHeader
        title="Projects & Crafts"
        meta={`${data.projects.length} total · ${analogCount} analog · ${digitalCount} digital`}
      />

      <section className="bare-section bare-section-first">
        <InsightHeader
          kicker="Insight · Needle & Code"
          headline={`More than half of my ${data.projects.length} builds were made by hand—right alongside silly web apps.`}
          summary={
            <>
              From <strong>{analogCount} analog &amp; textile pieces</strong> (Elizabethan blackwork, a goldwork dragon, upcycled clothes, and a Ghent murder mystery) to <strong>{digitalCount} digital builds</strong>. Hover any diamond or goldwork floret for details, or click to open its photo gallery.
            </>
          }
          accentColor="var(--chart-gold)"
          controls={
            <div style={{ display: 'flex', gap: '1.1rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-blue)' }} />
                Digital ({digitalCount})
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-gold)' }} />
                Analog ({analogCount})
              </span>
            </div>
          }
        />

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox="0 0 760 206" style={{ width: '100%', height: 'auto', minWidth: 540, display: 'block' }} role="img" aria-label="2026 Digital vs Analog making timeline">
            <line x1={82} x2={736} y1={78} y2={78} stroke="var(--chart-blue)" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="4 3" />
            <line x1={82} x2={736} y1={148} y2={148} stroke="var(--chart-gold)" strokeOpacity="0.5" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x={72} y={82} textAnchor="end" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">Digital</text>
            <text x={72} y={152} textAnchor="end" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">Analog</text>

            {MONTHS.map((m, idx) => {
              const x = 96 + (idx / 11) * 628;
              return (
                <g key={m}>
                  <line x1={x} x2={x} y1={22} y2={176} stroke="var(--grid-line)" strokeDasharray="2 4" />
                  <text x={x} y={194} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--ink-muted)">{m}</text>
                </g>
              );
            })}

            {datedProjects.map(({ proj, month, analog, stack }) => {
              const x = 96 + (month / 11) * 628;
              const baseY = analog ? 148 : 78;
              const cy = baseY - stack * 18;
              const isHov = hoveredTimeline === proj.name;
              const hasGallery = Boolean(proj.gallery || proj.image);
              const payload = {
                kicker: `${analog ? 'Analog' : 'Digital'} · ${proj.category}`,
                title: proj.name,
                subtitle: proj.notes,
                color: analog ? 'var(--chart-gold)' : 'var(--chart-blue)',
                lines: [
                  { label: 'When', value: proj.gallery?.dateRangeLabel ?? proj.date },
                  ...(proj.gallery ? [{ label: 'Photos', value: `${proj.gallery.photoCount} progress shots` }] : []),
                ],
                footer: hasGallery ? 'Click marker to open gallery' : undefined,
              };
              return (
                <g
                  key={proj.name}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={(e) => {
                    setHoveredTimeline(proj.name);
                    showTip(e, payload);
                  }}
                  onMouseMove={(e) => moveTip(e, payload)}
                  onMouseLeave={() => {
                    setHoveredTimeline(null);
                    hideTip();
                  }}
                  onClick={() => hasGallery && openGallery(proj)}
                >
                  <circle cx={x} cy={cy} r={11} fill="transparent" />
                  {analog ? (
                    <FlorilegiumFloret
                      cx={x}
                      cy={cy}
                      color="var(--chart-gold)"
                      size={isHov ? 8.2 : 6.4}
                      gilded={isHov}
                    />
                  ) : (
                    <BlackworkDiamond
                      cx={x}
                      cy={cy}
                      color="var(--chart-blue)"
                      size={isHov ? 7.5 : 5.6}
                      filled={isHov}
                    />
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
          <h2 className="block-title">
            <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
            Index ({filtered.length})
          </h2>
          <div className="control-group">
            <button className={`toggle-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              All ({data.projects.length})
            </button>
            <button className={`toggle-btn ${filter === 'analog' ? 'active' : ''}`} onClick={() => setFilter('analog')}>
              Analog ({analogCount})
            </button>
            <button className={`toggle-btn ${filter === 'handmade' ? 'active' : ''}`} onClick={() => setFilter('handmade')}>
              Handmade ({handmadeCount})
            </button>
            <button className={`toggle-btn ${filter === 'digital' ? 'active' : ''}`} onClick={() => setFilter('digital')}>
              Digital ({digitalCount})
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '2rem 1.5rem' }}>
          {filtered.map((proj) => {
            const hasUrl = proj.link.startsWith('http');
            const isBlogPost = proj.link.includes('elizabeth-rubel.com/personalprojects/');
            const isGitHub = proj.link.includes('github.com');
            const rawCoverSrc = proj.gallery?.cover || proj.image;
            const coverSrc = rawCoverSrc ? resolveAssetUrl(rawCoverSrc) : undefined;
            return (
              <article key={proj.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-subtle)' }}>
                {coverSrc && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openGallery(proj)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openGallery(proj);
                      }
                    }}
                    style={{
                      aspectRatio: '1 / 1',
                      overflow: 'hidden',
                      background: 'var(--bg-subtle)',
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={coverSrc}
                      alt={proj.name}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  <span style={{ fontStyle: 'italic' }}>{proj.category}{proj.status.toUpperCase() === 'WIP' ? ' · WIP' : ''}</span>
                  <span className="mono">{proj.gallery?.dateRangeLabel ?? proj.date}</span>
                </div>

                <h3 style={{ fontSize: '1.12rem', fontWeight: 700, margin: 0, lineHeight: 1.2 }}>{proj.name}</h3>
                <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>{proj.notes}</p>

                <div style={{ marginTop: 'auto', paddingTop: '0.35rem', display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                  {proj.gallery && (
                    <button
                      onClick={() => openGallery(proj)}
                      className="bare-link"
                      style={{ background: 'none', border: 'none', padding: 0 }}
                    >
                      Photos ({proj.gallery.photoCount})
                    </button>
                  )}
                  {hasUrl && (
                    <a href={proj.link} target="_blank" rel="noreferrer" className="bare-link">
                      {isBlogPost ? 'Post' : isGitHub ? 'GitHub' : 'Open'} <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {activeGalleryProj && currentPhoto && (
        <div className="modal-backdrop" onClick={closeGallery} style={{ zIndex: 80 }}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '0.85rem' }}>
              <div>
                <h2 style={{ fontSize: '1.3rem', margin: 0 }}>{activeGalleryProj.name}</h2>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.86rem', fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                  {currentPhoto.dateLabel} · {stepIdx + 1} / {activePhotos.length}
                </p>
              </div>
              <button className="toggle-btn" onClick={closeGallery} aria-label="Close photo viewer">
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                position: 'relative',
                background: 'var(--bg-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: activePhotos.length > 1 ? '68vh' : '74vh',
                minHeight: 360,
              }}
            >
              <img
                src={currentPhoto.src}
                alt={`${activeGalleryProj.name} photo ${currentPhoto.step}`}
                onClick={() => {
                  if (activePhotos.length > 1) {
                    setStepIdx((i) => (i < activePhotos.length - 1 ? i + 1 : 0));
                  }
                }}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  display: 'block',
                  cursor: activePhotos.length > 1 ? 'pointer' : 'default',
                }}
              />

              {stepIdx > 0 && (
                <button
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  aria-label="Previous photo"
                  className="lightbox-nav-btn"
                  style={{ left: 12 }}
                >
                  <ChevronLeft size={18} />
                </button>
              )}
              {stepIdx < activePhotos.length - 1 && (
                <button
                  onClick={() => setStepIdx((i) => Math.min(activePhotos.length - 1, i + 1))}
                  aria-label="Next photo"
                  className="lightbox-nav-btn"
                  style={{ right: 12 }}
                >
                  <ChevronRight size={18} />
                </button>
              )}
            </div>

            {activePhotos.length > 1 && (
              <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', marginTop: '0.75rem' }}>
                {activePhotos.map((ph, idx) => {
                  const isCur = idx === stepIdx;
                  return (
                    <button
                      key={ph.step}
                      onClick={() => setStepIdx(idx)}
                      style={{
                        padding: 0,
                        border: isCur ? '2px solid var(--embroidery)' : '1px solid var(--border-subtle)',
                        flexShrink: 0,
                        width: 60,
                        height: 60,
                        opacity: isCur ? 1 : 0.55,
                        background: 'var(--bg-subtle)',
                      }}
                      title={ph.dateLabel}
                    >
                      <img src={ph.src} alt={`Photo ${ph.step}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
      <ChartTooltip tip={tip} />
    </div>
  );
}
