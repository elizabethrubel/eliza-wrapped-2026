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
      detail: 'YouTube · Spotify · Games',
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
        <div className="section-bar">
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              2026 Goals
            </h2>
            <p className="block-sub">An honest tally—what landed, what’s in motion, and what’s carrying into 2027</p>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table overview-table">
            <thead>
              <tr>
                <th>Goal</th>
                <th>Status</th>
                <th>Progress</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.goals.map((g) => {
                const target = goalTargetView(g.linkedTab);
                return (
                  <tr key={g.goal}>
                    <td style={{ fontWeight: 600, width: '30%' }}>{g.goal}</td>
                    <td style={{ whiteSpace: 'nowrap', fontStyle: 'italic', color: 'var(--ink-secondary)' }}>
                      {statusLabel(g.status)}
                    </td>
                    <td style={{ color: 'var(--ink-secondary)' }}>{g.progress}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {target && (
                        <button
                          type="button"
                          className="bare-link"
                          style={{ background: 'none', border: 'none', padding: 0 }}
                          onClick={() => onNavigate(target.view, target.anchor)}
                        >
                          {target.label} <ArrowRight size={12} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <BlackworkDivider variant="band" />

      <section id="overview-shifts" className="bare-section section-anchor">
        <div className="section-bar">
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              Life Shifts
            </h2>
            <p className="block-sub">The six turning points that shaped the rest of the year</p>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table overview-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Milestone</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {data.lifeShifts.map((shift) => {
                const cleanNote = shift.note.toLowerCase().startsWith('add ')
                  ? 'A new chapter at work in 2026.'
                  : shift.note;
                return (
                  <tr key={shift.milestone}>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--ink-muted)' }}>
                      {shift.date || '2026'}
                    </td>
                    <td style={{ fontWeight: 600, width: '30%' }}>{shift.milestone}</td>
                    <td style={{ color: 'var(--ink-secondary)' }}>{cleanNote}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
