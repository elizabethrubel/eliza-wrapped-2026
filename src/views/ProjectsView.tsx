import { useEffect, useMemo, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Code2, ExternalLink, Images, Scissors, Sparkles, X } from 'lucide-react';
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

function ProjectArtFrame({
  proj,
  onOpenGallery,
}: {
  proj: ProjectItem;
  onOpenGallery: (p: ProjectItem) => void;
}) {
  const analog = isAnalogProject(proj);
  const hasGallery = Boolean(proj.gallery && proj.gallery.photos.length > 0);
  const rawCoverSrc = proj.gallery?.cover || proj.image;
  const coverSrc = rawCoverSrc ? resolveAssetUrl(rawCoverSrc) : undefined;

  if (coverSrc) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenGallery(proj)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenGallery(proj);
          }
        }}
        style={{
          position: 'relative',
          aspectRatio: '1 / 1',
          overflow: 'hidden',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-subtle)',
          background: 'var(--bg-muted)',
          cursor: 'pointer',
        }}
      >
        <img
          src={coverSrc}
          alt={proj.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.25s ease' }}
        />
        {proj.status.toUpperCase() === 'WIP' && (
          <span
            style={{
              position: 'absolute',
              top: 8,
              left: 8,
              fontSize: '0.72rem',
              fontWeight: 800,
              padding: '0.2rem 0.55rem',
              borderRadius: 999,
              background: 'var(--accent-orange)',
              color: '#fffdf8',
            }}
          >
            WIP · In Progress
          </span>
        )}
        {hasGallery && proj.gallery && (
          <span
            style={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              fontSize: '0.74rem',
              fontWeight: 800,
              padding: '0.28rem 0.65rem',
              borderRadius: 999,
              background: 'rgba(26,24,22,0.82)',
              color: '#fffdf8',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              backdropFilter: 'blur(6px)',
            }}
          >
            <Images size={13} />
            {proj.gallery.photoCount} photos
          </span>
        )}
      </div>
    );
  }

  const accent = analog ? '#f47238' : '#60a5fa';
  const bg = analog ? 'linear-gradient(135deg, rgba(245, 184, 46, 0.16) 0%, rgba(244, 114, 56, 0.18) 100%)' : 'linear-gradient(135deg, rgba(96, 165, 250, 0.18) 0%, rgba(192, 132, 252, 0.18) 100%)';

  return (
    <div style={{ position: 'relative', aspectRatio: '1 / 1', overflow: 'hidden', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', background: bg }}>
      <svg viewBox="0 0 280 280" style={{ width: '100%', height: '100%', display: 'block' }}>
        <circle cx="220" cy="54" r="72" fill={accent} fillOpacity="0.1" />
        <rect x="28" y="54" width="126" height="14" rx="7" fill={accent} fillOpacity="0.24" />
        <rect x="28" y="82" width="184" height="10" rx="5" fill={accent} fillOpacity="0.15" />
        <rect x="28" y="120" width="100" height="84" rx="10" fill={accent} fillOpacity="0.2" />
        <rect x="144" y="120" width="100" height="84" rx="10" fill={accent} fillOpacity="0.1" />
      </svg>
      <span
        style={{
          position: 'absolute',
          bottom: 8,
          right: 8,
          fontSize: '0.72rem',
          fontWeight: 700,
          padding: '0.2rem 0.5rem',
          borderRadius: 999,
          background: 'rgba(26,24,22,0.72)',
          color: '#fffdf8',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.3rem',
        }}
      >
        <Camera size={11} />
        Screenshot slot
      </span>
    </div>
  );
}

export function ProjectsView({ data }: Props) {
  const [filter, setFilter] = useState<'all' | 'analog' | 'digital' | 'handmade'>('all');
  const [hoveredTimeline, setHoveredTimeline] = useState<string | null>(null);
  const [activeGalleryProj, setActiveGalleryProj] = useState<ProjectItem | null>(null);
  const [stepIdx, setStepIdx] = useState(0);

  const analogCount = useMemo(() => data.projects.filter(isAnalogProject).length, [data.projects]);
  const digitalCount = data.projects.length - analogCount;
  const handmadeCount = useMemo(() => data.projects.filter(isUpcycledOrHandmade).length, [data.projects]);
  const totalProgressPhotos = useMemo(
    () => data.projects.reduce((acc, p) => acc + (p.gallery?.photoCount ?? 0), 0),
    [data.projects],
  );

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

  const hoveredObj = datedProjects.find((d) => d.proj.name === hoveredTimeline) ?? null;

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
    setStepIdx(0); // Start at earliest photo -> click through to Final Result
  };

  const closeGallery = () => {
    setActiveGalleryProj(null);
  };

  // Keyboard navigation in lightbox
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
      <div className="section-header">
        <div>
          <p className="eyebrow">
            Maker&apos;s Studio · {analogCount} Analog Crafts × {digitalCount} Digital Builds · {totalProgressPhotos} Gallery Photos
          </p>
          <h1 className="section-title">Projects, Crafts &amp; Making Progression</h1>
          <p className="lead-copy" style={{ marginTop: '0.3rem' }}>
            Every card shows the finished result — click any photo to open it full-size and click through its <strong>earliest-to-latest progression</strong>.
          </p>
        </div>
        <span className="status-tag status-yes">{data.projects.length} Made in 2026</span>
      </div>

      {/* Dual-Track Interactive 2026 Making Timeline */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>Two-Track 2026 Making Rhythm · EXIF-Dated</p>
            <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Digital Builds (Top) vs. Analog Craft &amp; Sewing (Bottom)</h2>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
            {hoveredObj ? (
              <span>
                <strong>{hoveredObj.proj.name}</strong> ({hoveredObj.proj.gallery?.dateRangeLabel ?? hoveredObj.proj.date}) — {hoveredObj.proj.notes}
              </span>
            ) : (
              <span>Hover any dot to inspect · Click an analog dot to open its progress gallery</span>
            )}
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox="0 0 760 214" style={{ width: '100%', height: 'auto', minWidth: 540, display: 'block' }} role="img" aria-label="2026 Digital vs Analog making timeline">
            <line x1={82} x2={736} y1={82} y2={82} stroke="rgba(96, 165, 250, 0.30)" strokeWidth="2" />
            <line x1={82} x2={736} y1={154} y2={154} stroke="rgba(244, 114, 56, 0.32)" strokeWidth="2" />
            <text x={72} y={86} textAnchor="end" fontSize="12" fontWeight="700" fill="#60a5fa">Digital ({digitalCount})</text>
            <text x={72} y={158} textAnchor="end" fontSize="12" fontWeight="700" fill="#f47238">Analog ({analogCount})</text>

            {MONTHS.map((m, idx) => {
              const x = 96 + (idx / 11) * 628;
              return (
                <g key={m}>
                  <line x1={x} x2={x} y1={24} y2={182} stroke="rgba(245,240,230,0.08)" strokeDasharray="3 4" />
                  <text x={x} y={200} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink-muted)">{m}</text>
                </g>
              );
            })}

            {datedProjects.map(({ proj, month, analog, stack }) => {
              const x = 96 + (month / 11) * 628;
              const baseY = analog ? 154 : 82;
              const cy = baseY - stack * 18;
              const isHov = hoveredTimeline === proj.name;
              const col = analog ? '#f47238' : '#60a5fa';
              return (
                <g
                  key={proj.name}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredTimeline(proj.name)}
                  onMouseLeave={() => setHoveredTimeline(null)}
                  onClick={() => proj.gallery && openGallery(proj)}
                >
                  <circle cx={x} cy={cy} r={isHov ? 9.5 : 7} fill={col} stroke="var(--bg-card)" strokeWidth="2" />
                </g>
              );
            })}

            <text x={96 + (10 / 11) * 628} y={14} textAnchor="middle" fontSize="12" fontWeight="700" fill="#60a5fa">
              Nov Build Sprint!
            </text>
          </svg>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="filter-bar">
        <button className={`filter-chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          All Studio ({data.projects.length})
        </button>
        <button className={`filter-chip ${filter === 'analog' ? 'active' : ''}`} onClick={() => setFilter('analog')}>
          <Scissors size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
          Analog Craft &amp; Sewing ({analogCount})
        </button>
        <button className={`filter-chip ${filter === 'handmade' ? 'active' : ''}`} onClick={() => setFilter('handmade')}>
          <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
          Upcycled, Sewn &amp; Goldwork ({handmadeCount})
        </button>
        <button className={`filter-chip ${filter === 'digital' ? 'active' : ''}`} onClick={() => setFilter('digital')}>
          <Code2 size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
          Digital &amp; Code ({digitalCount})
        </button>
      </div>

      {/* Editorial Lookbook Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(295px, 1fr))', gap: '1.15rem' }}>
        {filtered.map((proj) => {
          const hasUrl = proj.link.startsWith('http');
          const isBlogPost = proj.link.includes('elizabeth-rubel.com/personalprojects/');
          const isGitHub = proj.link.includes('github.com');
          const analog = isAnalogProject(proj);
          return (
            <article key={proj.name} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.8rem', padding: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <ProjectArtFrame proj={proj} onOpenGallery={openGallery} />
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <span className={`status-tag ${analog ? 'status-yes' : 'status-wait'}`}>{proj.category}</span>
                    <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                      {proj.gallery?.dateRangeLabel ?? proj.date}
                    </span>
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.18rem', margin: '0 0 0.25rem', lineHeight: 1.25 }}>
                    {proj.name}
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{proj.notes}</p>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.65rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                  <strong>Skills:</strong> {proj.skills}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  <span>For: {proj.sharedWith}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                    {proj.gallery && (
                      <button
                        className="btn-secondary"
                        style={{ padding: '0.24rem 0.55rem', fontSize: '0.74rem', fontWeight: 700 }}
                        onClick={() => openGallery(proj)}
                      >
                        Photos ({proj.gallery.photoCount})
                      </button>
                    )}
                    {hasUrl && (
                      <a
                        href={proj.link}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--accent-cobalt)', fontWeight: 700 }}
                      >
                        {isBlogPost ? 'Read Post' : isGitHub ? 'GitHub' : 'Open'} <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Large High-Resolution Click-Through Lightbox */}
      {activeGalleryProj && currentPhoto && (
        <div className="modal-backdrop" onClick={closeGallery} style={{ zIndex: 80, padding: '0.75rem' }}>
          <div
            className="modal-panel"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 'min(1320px, 96vw)', width: '96vw', maxHeight: '96vh', overflowY: 'auto', padding: '1rem 1.25rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '0.7rem' }}>
              <div>
                <p className="eyebrow" style={{ marginBottom: '0.1rem' }}>
                  {activePhotos.length > 1
                    ? `${activeGalleryProj.gallery?.dateRangeLabel ?? activeGalleryProj.date} · Earliest → Final Result · Click photo or use ← → keys`
                    : activeGalleryProj.date}
                </p>
                <h2 style={{ fontSize: '1.35rem', margin: 0 }}>{activeGalleryProj.name}</h2>
              </div>
              <button className="btn-secondary" style={{ padding: '0.45rem 0.65rem' }} onClick={closeGallery} aria-label="Close photo viewer">
                <X size={18} />
              </button>
            </div>

            {/* Large High-Res Photo Stage */}
            <div
              style={{
                position: 'relative',
                background: '#141210',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: activePhotos.length > 1 ? '72vh' : '78vh',
                minHeight: 400,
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
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                  display: 'block',
                  cursor: activePhotos.length > 1 ? 'pointer' : 'default',
                }}
              />
              {activePhotos.length > 1 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 14,
                    left: 14,
                    padding: '0.32rem 0.75rem',
                    borderRadius: 999,
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    background: currentPhoto.isFinal ? 'var(--accent-orange)' : 'rgba(20,18,16,0.84)',
                    color: '#fffdf8',
                  }}
                >
                  {currentPhoto.step === 1
                    ? `Photo 1 / ${activePhotos.length} · Start`
                    : currentPhoto.isFinal
                      ? `Photo ${currentPhoto.step} / ${activePhotos.length} · Final Result`
                      : `Photo ${currentPhoto.step} / ${activePhotos.length}`}
                </span>
              )}
              <span
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 14,
                  padding: '0.32rem 0.75rem',
                  borderRadius: 999,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  background: 'rgba(20,18,16,0.84)',
                  color: '#fffdf8',
                }}
              >
                {currentPhoto.dateLabel}
              </span>

              {stepIdx > 0 && (
                <button
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  aria-label="Previous photo"
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    border: 'none',
                    background: 'rgba(255,253,248,0.92)',
                    color: '#1a1816',
                    display: 'grid',
                    placeItems: 'center',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
                  }}
                >
                  <ChevronLeft size={24} />
                </button>
              )}
              {stepIdx < activePhotos.length - 1 && (
                <button
                  onClick={() => setStepIdx((i) => Math.min(activePhotos.length - 1, i + 1))}
                  aria-label="Next photo"
                  style={{
                    position: 'absolute',
                    right: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    border: 'none',
                    background: 'rgba(255,253,248,0.92)',
                    color: '#1a1816',
                    display: 'grid',
                    placeItems: 'center',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
                  }}
                >
                  <ChevronRight size={24} />
                </button>
              )}
            </div>

            {activePhotos.length > 1 && (
              <>
                {/* Scrubber */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', flexShrink: 0 }}>Start</span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, activePhotos.length - 1)}
                    value={stepIdx}
                    onChange={(e) => setStepIdx(Number(e.target.value))}
                    style={{ flex: 1, accentColor: 'var(--accent-orange)', cursor: 'pointer' }}
                    aria-label="Step through photos chronologically"
                  />
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-orange)', flexShrink: 0 }}>Final</span>
                </div>

                {/* Chronological Filmstrip */}
                <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', marginTop: '0.7rem', paddingBottom: '0.2rem' }}>
                  {activePhotos.map((ph, idx) => {
                    const isCur = idx === stepIdx;
                    return (
                      <button
                        key={ph.step}
                        onClick={() => setStepIdx(idx)}
                        style={{
                          padding: 0,
                          border: `2.5px solid ${isCur ? 'var(--accent-orange)' : 'transparent'}`,
                          borderRadius: 8,
                          overflow: 'hidden',
                          flexShrink: 0,
                          width: 72,
                          height: 72,
                          opacity: isCur ? 1 : 0.65,
                          position: 'relative',
                          background: '#141210',
                        }}
                        title={`${ph.dateLabel}${ph.isFinal ? ' (Final Result)' : ''}`}
                      >
                        <img src={ph.src} alt={`Photo ${ph.step}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        <span
                          style={{
                            position: 'absolute',
                            bottom: 2,
                            right: 3,
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            padding: '0 4px',
                            borderRadius: 4,
                            background: ph.isFinal ? 'var(--accent-orange)' : 'rgba(20,18,16,0.78)',
                            color: '#fffdf8',
                          }}
                        >
                          {ph.isFinal ? '★' : ph.step}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
