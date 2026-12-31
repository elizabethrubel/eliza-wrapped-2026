import { useState } from 'react';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import { YearPulseChart } from '../components/YearPulseChart';
import type { ViewId, Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
  onNavigate: (view: ViewId, anchorId?: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

function goalTargetView(linkedTab: string): { view: ViewId; label: string; anchor?: string } | null {
  const t = linkedTab.toLowerCase();
  if (t.includes('mentor')) return { view: 'mentorship', label: 'Mentorship' };
  if (t.includes('book')) return { view: 'books', label: 'Books' };
  if (t.includes('project')) return { view: 'projects', label: 'Projects' };
  if (t.includes('travel') || t.includes('event')) return { view: 'moments', label: 'Moments', anchor: 'moments-travel' };
  return null;
}

export function OverviewView({ data, onNavigate, theme, onToggleTheme }: Props) {
  const [spotlightView, setSpotlightView] = useState<ViewId | null>(null);

  const mentorshipSessions = 89;
  const museumsCount = data.museums?.total ?? 0;
  const offlineCount = data.events.length;
  const yt = data.media.youtube.takeout;

  const statusLabel = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'yes') return 'Achieved';
    if (s === 'no') return 'Carrying to 2027';
    return 'In Progress';
  };

  const chapters: {
    id: string;
    view: ViewId;
    heading: string;
    color: string;
    heroMetric: string;
    detail: string;
  }[] = [
    {
      id: 'tile-moments',
      view: 'moments',
      heading: 'Stronger focus on in-person moments',
      color: 'var(--chart-green)',
      heroMetric: `${data.travel.daysOutOfUk}d abroad`,
      detail: `${offlineCount} offline · ${museumsCount} museums`,
    },
    {
      id: 'tile-projects',
      view: 'projects',
      heading: 'Mix of digital and hand-made projects',
      color: 'var(--chart-orange)',
      heroMetric: `${data.projects.length} builds`,
      detail: '13 analog · 11 digital',
    },
    {
      id: 'tile-mentorship',
      view: 'mentorship',
      heading: 'Giving back with mentorship',
      color: 'var(--chart-gold)',
      heroMetric: `${mentorshipSessions} sessions`,
      detail: '43 designers · Top 2% Gold',
    },
    {
      id: 'tile-books',
      view: 'books',
      heading: 'Escapism via reading',
      color: 'var(--chart-blue)',
      heroMetric: `${data.books.ytdCount} books`,
      detail: `${data.books.totalPages.toLocaleString()} pages · 364/365 days`,
    },
    {
      id: 'tile-media',
      view: 'media',
      heading: 'Consuming media',
      color: 'var(--chart-ink)',
      heroMetric: yt ? `${yt.summary.intentionalCount.toLocaleString()} deep watches` : 'Media log',
      detail: data.media.spotify.ready
        ? `YouTube · ${data.media.spotify.rows.find((r) => r.category.toLowerCase().includes('minutes'))?.value2026 ?? '7,660'}m Spotify`
        : 'YouTube · Spotify · Games',
    },
  ];

  return (
    <div>
      <BlackworkPageHeader
        title="ElizaWrapped 2026"
        action={
          <button
            id="theme-toggle"
            type="button"
            className="theme-toggle"
            style={{ marginBottom: 0 }}
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
            <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>
        }
      />

      <p className="overview-intro">
        On New Year’s Eve 2025, I finished <em>Careless People</em>—and in January, I{' '}
        <strong>logged off social media for good</strong>. What followed was a quieter, fuller year:
        more in-person moments, hands-on craft, mentorship, and books, capped by an autumn that
        brought <strong>Odin</strong>, a new flat, and my UK citizenship application.
      </p>

      {/* UNIFIED HERO HUB: MERGED HUMAN-READABLE CHAPTERS LEFT, MONTHLY RHYTHM GRAPH RIGHT */}
      <section className="rhythm-hub" aria-label="2026 Chapters and Monthly Rhythm">
        <aside className="rhythm-hub-nav" aria-label="Explore 2026 chapters">
          <div className="rhythm-hub-header">
            <p className="rhythm-hub-kicker">2026 at a Glance</p>
            <p className="rhythm-hub-hint">Hover to trace · Click to explore</p>
          </div>

          <nav className="chapter-index">
            {chapters.map((ch) => {
              const isActive = spotlightView === ch.view;
              const isDimmed = spotlightView !== null && !isActive;
              return (
                <button
                  key={ch.view}
                  id={ch.id}
                  type="button"
                  className={`chapter-row ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                  onMouseEnter={() => setSpotlightView(ch.view)}
                  onMouseLeave={() => setSpotlightView(null)}
                  onClick={() => onNavigate(ch.view)}
                >
                  <div className="chapter-row-top">
                    <span className="chapter-title">
                      <span
                        className="chapter-diamond"
                        style={{ background: ch.color }}
                      />
                      <span>{ch.heading}</span>
                    </span>
                    <ArrowRight size={14} className="chapter-arrow" />
                  </div>
                  <div className="chapter-stat-line">
                    <strong className="chapter-hero-metric">{ch.heroMetric}</strong>
                    <span className="chapter-detail">· {ch.detail}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        <YearPulseChart
          data={data}
          onNavigate={onNavigate}
          spotlightView={spotlightView}
          onSpotlightChange={setSpotlightView}
        />
      </section>

      <BlackworkDivider variant="floret" />

      <section id="overview-goals" className="bare-section section-anchor">
        <div className="two-col" style={{ alignItems: 'start', gap: '2.75rem' }}>
          <div>
            <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
              <div>
                <h2 className="block-title">
                  <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                  2026 Goals
                </h2>
                <p className="block-sub">What landed, what’s in motion, and what’s carrying into 2027</p>
              </div>
            </div>

            <div className="ledger-list">
              {data.goals.map((g) => {
                const target = goalTargetView(g.linkedTab);
                return (
                  <div key={g.goal} className="ledger-row">
                    <div className="ledger-row-top">
                      <span className="ledger-title">{g.goal}</span>
                      <span className="ledger-status">{statusLabel(g.status)}</span>
                    </div>
                    <div className="ledger-meta">
                      <span>{g.progress}</span>
                      {target && (
                        <button
                          type="button"
                          className="bare-link"
                          style={{ background: 'none', border: 'none', padding: 0, flexShrink: 0 }}
                          onClick={() => onNavigate(target.view, target.anchor)}
                        >
                          {target.label} <ArrowRight size={11} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div id="overview-shifts" className="section-anchor">
            <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
              <div>
                <h2 className="block-title">
                  <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                  Life Shifts
                </h2>
                <p className="block-sub">The six turning points that shaped the year</p>
              </div>
            </div>

            <div className="ledger-list">
              {data.lifeShifts.map((shift) => {
                const cleanNote = shift.note.toLowerCase().startsWith('add ')
                  ? 'A new chapter at work in 2026.'
                  : shift.note;
                return (
                  <div key={shift.milestone} className="ledger-shift-row">
                    <span className="ledger-date">{shift.date || '2026'}</span>
                    <div>
                      <div className="ledger-title">{shift.milestone}</div>
                      <div style={{ fontSize: '0.85rem', lineHeight: 1.4, color: 'var(--ink-secondary)', marginTop: '0.12rem' }}>
                        {cleanNote}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
