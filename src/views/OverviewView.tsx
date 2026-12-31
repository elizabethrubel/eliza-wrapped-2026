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

  const mentorshipSessions = 82;
  const mentorshipDelta = mentorshipSessions - data.mentorship.baseline2025.sessions;
  const daysOutDelta = data.travel.daysOutOfUk - data.travel.baseline2025.daysOutOfUk;
  const museumsCount = data.museums?.total ?? 0;
  const offlineCount = data.events.length;
  const dedicatedPct = data.photos.summary.dedicatedSharePct ?? data.photos.summary.digicamSharePct ?? 0;
  const yt = data.media.youtube.takeout;

  const statusLabel = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'yes') return 'Achieved';
    if (s === 'no') return 'Carrying to 2027';
    return 'In Progress';
  };

  const chapters: {
    roman: string;
    view: ViewId;
    title: string;
    color: string;
    story: string;
    stat: string;
  }[] = [
    {
      roman: 'I',
      view: 'moments',
      title: 'Moments',
      color: 'var(--chart-green)',
      story: `Quit social media in Jan; spent ${data.travel.daysOutOfUk} days abroad, visited ${museumsCount} museums & shot ${dedicatedPct}% off my phone.`,
      stat: `${offlineCount} offline`,
    },
    {
      roman: 'II',
      view: 'projects',
      title: 'Projects',
      color: 'var(--chart-orange)',
      story: 'More than half built by hand—Elizabethan blackwork, goldwork, sewing & silly web apps for friends.',
      stat: `${data.projects.length} builds`,
    },
    {
      roman: 'III',
      view: 'mentorship',
      title: 'Mentorship',
      color: 'var(--chart-gold)',
      story: `${mentorshipSessions} conversations across 12+ countries (+24% on 2025), with a quiet summer pause in between.`,
      stat: '3× Top 1%',
    },
    {
      roman: 'IV',
      view: 'books',
      title: 'Books',
      color: 'var(--chart-blue)',
      story: `Hit ${data.books.ytdCount}/${data.books.goal} and ${data.books.totalPages.toLocaleString()} pages—a new personal record anchored by Robin Hobb.`,
      stat: `${data.books.ytdCount} read`,
    },
    {
      roman: 'V',
      view: 'media',
      title: 'Media',
      color: 'var(--chart-ink)',
      story: yt
        ? `Intentional YouTube deep-watches jumped +${yt.summary.yoyIntentionalDeltaPct}% YoY—mostly over 7–9 AM coffee.`
        : 'YouTube deep watches, Spotify listening & Xbox/Switch time.',
      stat: yt ? `${yt.summary.intentionalCount.toLocaleString()} deep` : 'Explore',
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
        On New Year’s Eve 2025, I finished <em>Careless People</em>—and the very next month, I{' '}
        <strong>logged off social media for good</strong>. What followed was a quieter, fuller year:
        more time in museums and on trains, more things stitched and built for friends, a thrifted
        2007 orange point-and-shoot in my bag, and an autumn that brought <strong>Odin</strong>, a
        new flat, and my UK citizenship application.
      </p>

      <section className="kpi-strip" aria-label="2026 Chapters">
        <button
          id="tile-moments"
          className="kpi-cell"
          onMouseEnter={() => setSpotlightView('moments')}
          onMouseLeave={() => setSpotlightView(null)}
          onClick={() => onNavigate('moments')}
        >
          <span className="kpi-label">Moments</span>
          <span className="kpi-value">{data.travel.daysOutOfUk}d</span>
          <span className="kpi-note">
            {daysOutDelta >= 0 ? `+${daysOutDelta}` : daysOutDelta}d abroad · {museumsCount} museums · {offlineCount} offline
          </span>
        </button>

        <button
          id="tile-projects"
          className="kpi-cell"
          onMouseEnter={() => setSpotlightView('projects')}
          onMouseLeave={() => setSpotlightView(null)}
          onClick={() => onNavigate('projects')}
        >
          <span className="kpi-label">Projects</span>
          <span className="kpi-value">{data.projects.length}</span>
          <span className="kpi-note">13 analog · 11 digital builds</span>
        </button>

        <button
          id="tile-mentorship"
          className="kpi-cell"
          onMouseEnter={() => setSpotlightView('mentorship')}
          onMouseLeave={() => setSpotlightView(null)}
          onClick={() => onNavigate('mentorship')}
        >
          <span className="kpi-label">Mentorship</span>
          <span className="kpi-value">{mentorshipSessions}</span>
          <span className="kpi-note">
            {mentorshipDelta >= 0 ? `+${mentorshipDelta}` : mentorshipDelta} vs 2025 · 39 mentees
          </span>
        </button>

        <button
          id="tile-books"
          className="kpi-cell"
          onMouseEnter={() => setSpotlightView('books')}
          onMouseLeave={() => setSpotlightView(null)}
          onClick={() => onNavigate('books')}
        >
          <span className="kpi-label">Books</span>
          <span className="kpi-value">
            {data.books.ytdCount}/{data.books.goal}
          </span>
          <span className="kpi-note">{data.books.totalPages.toLocaleString()} pages</span>
        </button>

        <button
          id="tile-media"
          className="kpi-cell"
          onMouseEnter={() => setSpotlightView('media')}
          onMouseLeave={() => setSpotlightView(null)}
          onClick={() => onNavigate('media')}
        >
          <span className="kpi-label">Media</span>
          <span className="kpi-value">
            {yt ? yt.summary.intentionalCount.toLocaleString() : '—'}
          </span>
          <span className="kpi-note">YouTube deep watches · Spotify · Games</span>
        </button>
      </section>

      <BlackworkDivider variant="floret" />

      {/* DESKTOP SIDE-BY-SIDE HUB: PAGE LINKS LEFT, MONTHLY RHYTHM GRAPH RIGHT */}
      <div className="rhythm-hub">
        <aside className="rhythm-hub-nav" aria-label="Explore 2026 chapters">
          <p className="rhythm-hub-kicker">Jump Into a Chapter</p>
          <p className="rhythm-hub-hint">Hover to trace its thread · Click to open</p>

          <nav className="chapter-index">
            {chapters.map((ch) => {
              const isActive = spotlightView === ch.view;
              const isDimmed = spotlightView !== null && !isActive;
              return (
                <button
                  key={ch.view}
                  type="button"
                  className={`chapter-row ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                  onMouseEnter={() => setSpotlightView(ch.view)}
                  onMouseLeave={() => setSpotlightView(null)}
                  onClick={() => onNavigate(ch.view)}
                >
                  <div className="chapter-row-top">
                    <span className="chapter-title-group">
                      <span className="chapter-num">{ch.roman}</span>
                      <span className="chapter-title">
                        <span
                          style={{
                            width: 6.5,
                            height: 6.5,
                            transform: 'rotate(45deg)',
                            background: ch.color,
                            display: 'inline-block',
                            flexShrink: 0,
                          }}
                        />
                        {ch.title}
                      </span>
                    </span>
                    <span className="chapter-cta">
                      {ch.stat} <ArrowRight size={12} />
                    </span>
                  </div>
                  <span className="chapter-desc">{ch.story}</span>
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
      </div>

      <BlackworkDivider variant="band" />

      {/* CONVERSATIONAL STORY INSIGHTS */}
      <section className="bare-section" aria-label="2026 Highlights">
        <div className="section-bar" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              Three Threads That Defined 2026
            </h2>
            <p className="block-sub">What actually stood out when I stepped back and looked at the data</p>
          </div>
        </div>

        <div className="story-grid">
          <article className="story-item">
            <span className="story-kicker">01 · Attention Reclaimed</span>
            <h3 className="story-heading">Leaving the feed gave the year back</h3>
            <p className="story-body">
              Quitting social media in January didn’t leave a void—it made room. Nearly half my
              camera roll ({dedicatedPct}%) came off dedicated cameras instead of a phone, weekends
              shifted toward {museumsCount} museums and {offlineCount} offline gatherings, and I
              read {data.books.totalPages.toLocaleString()} pages along the way.
            </p>
            <div className="story-action">
              <button
                type="button"
                className="bare-link"
                style={{ background: 'none', border: 'none', padding: 0 }}
                onClick={() => onNavigate('moments')}
              >
                Explore Moments <ArrowRight size={12} />
              </button>
            </div>
          </article>

          <article className="story-item">
            <span className="story-kicker">02 · Needle &amp; Code</span>
            <h3 className="story-heading">Hands-on craft caught up with code</h3>
            <p className="story-body">
              My favourite surprise in the numbers: more than half of my {data.projects.length}{' '}
              projects were tactile—Elizabethan blackwork, a goldwork dragon, upcycled clothes, and
              a Ghent murder mystery—sitting right alongside silly apps and data visualisations
              built for friends.
            </p>
            <div className="story-action">
              <button
                type="button"
                className="bare-link"
                style={{ background: 'none', border: 'none', padding: 0 }}
                onClick={() => onNavigate('projects')}
              >
                See all {data.projects.length} Projects <ArrowRight size={12} />
              </button>
            </div>
          </article>

          <article className="story-item">
            <span className="story-kicker">03 · The Autumn Surge</span>
            <h3 className="story-heading">Everything converged in the final quarter</h3>
            <p className="story-body">
              After taking a deliberate July–September pause from mentorship and spending{' '}
              {data.travel.daysOutOfUk} days abroad, autumn hit full speed: welcoming Odin in
              September, moving into a new flat in October, jumping back to 15 mentorship sessions,
              and submitting UK citizenship in December.
            </p>
            <div className="story-action">
              <button
                type="button"
                className="bare-link"
                style={{ background: 'none', border: 'none', padding: 0 }}
                onClick={() => onNavigate('overview', 'overview-shifts')}
              >
                Read the milestones <ArrowRight size={12} />
              </button>
            </div>
          </article>
        </div>
      </section>

      <BlackworkDivider variant="lattice" />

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
          <table className="data-table">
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

      <BlackworkDivider variant="floret" />

      <section id="overview-shifts" className="bare-section section-anchor">
        <div className="section-bar">
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              Life Shifts
            </h2>
            <p className="block-sub">The six turning points that shaped the rest of the charts</p>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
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
