import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import { YearPulseChart } from '../components/YearPulseChart';
import type { ViewId, Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
  onNavigate: (view: ViewId, anchorId?: string) => void;
}

function goalTargetView(linkedTab: string): { view: ViewId; label: string; anchor?: string } | null {
  const t = linkedTab.toLowerCase();
  if (t.includes('mentor')) return { view: 'mentorship', label: 'Mentorship' };
  if (t.includes('book')) return { view: 'books', label: 'Books' };
  if (t.includes('project')) return { view: 'projects', label: 'Projects' };
  if (t.includes('travel') || t.includes('event')) return { view: 'moments', label: 'Moments', anchor: 'moments-travel' };
  return null;
}

export function OverviewView({ data, onNavigate }: Props) {
  const [spotlightView, setSpotlightView] = useState<ViewId | null>(null);

  const mentorshipSessions = 82;
  const mentorshipDelta = mentorshipSessions - data.mentorship.baseline2025.sessions;
  const daysOutDelta = data.travel.daysOutOfUk - data.travel.baseline2025.daysOutOfUk;
  const museumsCount = data.museums?.total ?? 0;
  const offlineCount = data.events.length;
  const photosTotal = data.photos.ready ? data.photos.summary.totalMedia : 0;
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
    desc: string;
    stat: string;
  }[] = [
    {
      roman: 'I',
      view: 'moments',
      title: 'Moments',
      color: 'var(--chart-green)',
      desc: `Life off screens — ${offlineCount} offline gatherings, ${museumsCount} museums, ${data.travel.daysOutOfUk} days abroad & ${photosTotal.toLocaleString()} camera captures (${dedicatedPct}% off-phone)`,
      stat: `${data.travel.countriesCount} countries`,
    },
    {
      roman: 'II',
      view: 'projects',
      title: 'Projects',
      color: 'var(--chart-orange)',
      desc: 'Embroidery, goldwork, upcycled garments, web apps & data visualizations built across the year',
      stat: `${data.projects.length} builds`,
    },
    {
      roman: 'III',
      view: 'mentorship',
      title: 'Mentorship',
      color: 'var(--chart-gold)',
      desc: 'ADPList cadence, global reach across 12+ countries, 3× Top 1% Mentor awards & mentee reflections',
      stat: `${mentorshipSessions} sessions`,
    },
    {
      roman: 'IV',
      view: 'books',
      title: 'Books',
      color: 'var(--chart-blue)',
      desc: `${data.books.totalPages.toLocaleString()} pages across ${data.books.ytdCount} books — interactive bookshelf, genre breakdown & Goodreads divergence`,
      stat: `${data.books.ytdCount}/${data.books.goal} goal`,
    },
    {
      roman: 'V',
      view: 'media',
      title: 'Media',
      color: 'var(--chart-ink)',
      desc: '5-year YouTube trajectory, topic sparklines, circadian watch heatmap, creator quadrant, Spotify & gaming',
      stat: yt ? `${yt.summary.intentionalCount.toLocaleString()} deep watches` : 'Audio & video',
    },
  ];

  return (
    <div>
      <BlackworkPageHeader title="ElizaWrapped 2026" />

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
          <span className="kpi-note">Digital &amp; analog builds</span>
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

      <YearPulseChart data={data} onNavigate={onNavigate} spotlightView={spotlightView} />

      <div style={{ marginTop: '1.75rem' }}>
        <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
          <h2 className="block-title">
            <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
            Explore the Year
          </h2>
          <p className="block-sub" style={{ margin: 0 }}>
            Hover a chapter to illuminate its thread above · Click to open
          </p>
        </div>

        <nav className="chapter-index" aria-label="Explore 2026 chapters">
          {chapters.map((ch) => (
            <button
              key={ch.view}
              type="button"
              className="chapter-row"
              onMouseEnter={() => setSpotlightView(ch.view)}
              onMouseLeave={() => setSpotlightView(null)}
              onClick={() => onNavigate(ch.view)}
            >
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
              <span className="chapter-desc">{ch.desc}</span>
              <span className="chapter-cta">
                {ch.stat} <ArrowRight size={13} />
              </span>
            </button>
          ))}
        </nav>
      </div>

      <BlackworkDivider variant="band" />

      <section id="overview-goals" className="bare-section section-anchor">
        <div className="section-bar">
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              2026 Goals
            </h2>
            <p className="block-sub">{data.goals.length} commitments tracked across the year</p>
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

      <BlackworkDivider variant="lattice" />

      <section id="overview-shifts" className="bare-section section-anchor">
        <div className="section-bar">
          <div>
            <h2 className="block-title">
              <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
              Life Shifts
            </h2>
            <p className="block-sub">{data.lifeShifts.length} defining milestones of 2026</p>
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
              {data.lifeShifts.map((shift) => (
                <tr key={shift.milestone}>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--ink-muted)' }}>
                    {shift.date || '2026'}
                  </td>
                  <td style={{ fontWeight: 600, width: '30%' }}>{shift.milestone}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{shift.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
