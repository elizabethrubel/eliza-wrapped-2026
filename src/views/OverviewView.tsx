import { ArrowRight, BookOpen, Camera, Compass, Footprints, Hammer, Users } from 'lucide-react';
import { YearPulseChart } from '../components/YearPulseChart';
import type { ViewId, Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
  onNavigate: (view: ViewId) => void;
}

export function OverviewView({ data, onNavigate }: Props) {
  const mentorshipSessions = 82;
  const mentorshipDelta = mentorshipSessions - data.mentorship.baseline2025.sessions;
  const daysOutDelta = data.travel.daysOutOfUk - data.travel.baseline2025.daysOutOfUk;
  const healthSummary = data.health?.summary;
  const stepsDeltaVs2025 =
    healthSummary && data.health?.baseline2025
      ? healthSummary.avgDailySteps - data.health.baseline2025.avgDailySteps
      : null;

  const readiness = [
    { label: 'Travel & Citizenship Days', state: 'Synced YTD', tone: 'status-yes', detail: `${data.travel.trips.length} trips · ${data.travel.daysOutOfUk} days` },
    {
      label: 'Museum & Exhibition Visits',
      state: data.museums ? `${data.museums.total} Visits` : 'Pending',
      tone: data.museums ? 'status-yes' : 'status-wip',
      detail: data.museums
        ? `${data.museums.specialExhibitsCount} special exhibitions · ${data.museums.cities.map((c) => `${c.city} ${c.count}`).join(' · ')}`
        : 'Sync Museum Visits tab',
    },
    { label: 'Projects, GitHub & Embroidery', state: 'Synced YTD', tone: 'status-yes', detail: `${data.projects.length} builds & classes` },
    { label: 'Offline Moments Mix', state: 'Synced YTD', tone: 'status-yes', detail: `${data.events.length} moments (privacy-safe)` },
    { label: 'Mentorship & Reviews', state: '82 Sessions', tone: 'status-yes', detail: `39 mentees · 12+ countries · 5 ADPList awards` },
    { label: 'Books (Goodreads)', state: `${data.books.ytdCount}/${data.books.goal}`, tone: 'status-yes', detail: `${data.books.totalPages.toLocaleString()} pages (3-yr record)` },
    {
      label: 'Google Health (Fitbit Takeout)',
      state: data.health?.ready ? 'Synced YTD' : 'Pending',
      tone: data.health?.ready ? 'status-yes' : 'status-wip',
      detail: healthSummary
        ? `${(healthSummary.totalSteps / 1_000_000).toFixed(2)}M steps · ${healthSummary.totalDistanceKm.toLocaleString()} km`
        : 'Run analyze_google_health.py',
    },
    {
      label: 'Google Photos (Takeout)',
      state: data.photos.ready ? 'Synced YTD' : 'Scanning',
      tone: data.photos.ready ? 'status-yes' : 'status-wip',
      detail: data.photos.ready
        ? `${data.photos.summary.totalMedia.toLocaleString()} items · ${data.photos.summary.digicamPhotos.toLocaleString()} digicam`
        : 'Scanning Takeout ZIPs',
    },
    {
      label: 'Spotify · YouTube · Games',
      state: data.media.spotify.ready ? 'Synced' : data.media.youtube.takeout ? 'YT Takeout Live' : 'Wait for Dec',
      tone: data.media.spotify.ready ? 'status-yes' : data.media.youtube.takeout ? 'status-wip' : 'status-wait',
      detail: 'Year-end recaps drop mid-Dec',
    },
  ];

  return (
    <div>
      <section className="hero-spread">
        <div className="hero-left">
          <div>
            <p className="eyebrow">Annual Data Zine · Edition III</p>
            <h1 className="display-title">{data.meta.theme}</h1>
            <p className="hand-note" style={{ marginTop: '0.65rem', marginBottom: 0, fontWeight: 600, fontSize: '1.15rem' }}>
              Life after disabling social media — more making, more travel, more Odin.
            </p>
            <p className="lead-copy">
              A personal data zine built from Google Sheets, Calendar, GitHub, Goodreads, ADPList, Google Takeout (Fitbit, Photos, YouTube), and a thrifted 2007 Orange Point &amp; Shoot. Everything below is live YTD through{' '}
              <span className="mono">{data.meta.lastSynced}</span> and ready for a one-command Dec 31 refresh.
            </p>
          </div>

          <div className="hero-cta-row">
            <button id="cta-view-goals" className="btn-primary" onClick={() => onNavigate('goals')}>
              2026 Goals &amp; Big Shifts
              <ArrowRight size={16} />
            </button>
            <button id="cta-view-books" className="btn-secondary" onClick={() => onNavigate('books')}>
              <BookOpen size={16} />
              Explore {data.books.ytdCount} Books
            </button>
          </div>
        </div>

        <aside className="bridge-card">
          <div>
            <p className="eyebrow">The Dec 31 → Jan 1 Pivot</p>
            <blockquote className="bridge-quote">
              “Finished <em>Careless People</em> on December 31, 2025 — disabled social media in January and replaced scrolling with books, embroidery, silly builds, and real-world nights out.”
            </blockquote>
          </div>
          <p className="bridge-meta">
            {data.books.carelessPeopleBridge.author} · {data.books.carelessPeopleBridge.dateRead}
          </p>
        </aside>
      </section>

      <section aria-label="2026 Headline Numbers">
        <div className="stat-grid">
          <button id="tile-mentorship" className="stat-tile" onClick={() => onNavigate('mentorship')}>
            <span className="stat-label"><Users size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Mentorship Sessions</span>
            <div className="stat-value-row">
              <span className="stat-value">{mentorshipSessions}</span>
              <span className={`delta-pill ${mentorshipDelta >= 0 ? 'delta-up' : 'delta-neutral'}`}>
                {mentorshipDelta >= 0 ? `+${mentorshipDelta}` : mentorshipDelta} vs 2025
              </span>
            </div>
            <p className="stat-sub">
              39 designers · 12+ countries · 5 ADPList awards
            </p>
          </button>

          <button id="tile-travel" className="stat-tile" onClick={() => onNavigate('travel')}>
            <span className="stat-label"><Compass size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Days Outside the UK</span>
            <div className="stat-value-row">
              <span className="stat-value">{data.travel.daysOutOfUk}</span>
              <span className={`delta-pill ${daysOutDelta >= 0 ? 'delta-up' : 'delta-neutral'}`}>
                {daysOutDelta >= 0 ? `+${daysOutDelta}` : daysOutDelta} vs 2025
              </span>
            </div>
            <p className="stat-sub">
              {data.travel.trips.length} trips · {data.travel.countriesCount} countries{data.museums ? ` · ${data.museums.total} museums` : ` · ${data.travel.weddingsAttended} weddings`}
            </p>
          </button>

          <button id="tile-projects" className="stat-tile" onClick={() => onNavigate('projects')}>
            <span className="stat-label"><Hammer size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Projects &amp; Crafts</span>
            <div className="stat-value-row">
              <span className="stat-value">{data.projects.length}</span>
              <span className="delta-pill delta-up">New for 2026</span>
            </div>
            <p className="stat-sub">
              Digital builds, 7 GitHub repos &amp; 3 Hand &amp; Lock classes
            </p>
          </button>

          <button id="tile-books" className="stat-tile" onClick={() => onNavigate('books')}>
            <span className="stat-label"><BookOpen size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Books Read</span>
            <div className="stat-value-row">
              <span className="stat-value">{data.books.ytdCount} / {data.books.goal}</span>
              <span className="delta-pill delta-up">{data.books.totalPages.toLocaleString()}p</span>
            </div>
            <p className="stat-sub">
              3-year page record · 51 (2024) → 49 (2025) → {data.books.ytdCount}+ (2026)
            </p>
          </button>

          <button id="tile-health" className="stat-tile" onClick={() => onNavigate('health')}>
            <span className="stat-label"><Footprints size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Movement &amp; Sleep</span>
            <div className="stat-value-row">
              <span className="stat-value">
                {healthSummary ? `${(healthSummary.totalSteps / 1_000_000).toFixed(2)}M` : 'Ready'}
              </span>
              <span className="delta-pill delta-up">
                {stepsDeltaVs2025 != null
                  ? `${stepsDeltaVs2025 >= 0 ? `+${stepsDeltaVs2025}` : stepsDeltaVs2025}/d vs 2025`
                  : 'Fitbit Takeout'}
              </span>
            </div>
            <p className="stat-sub">
              {healthSummary
                ? `${healthSummary.totalDistanceKm.toLocaleString()} km walked · ${healthSummary.avgSleepHrs}h sleep`
                : 'Daily steps, sleep & workouts'}
            </p>
          </button>

          <button id="tile-photos" className="stat-tile" onClick={() => onNavigate('photos')}>
            <span className="stat-label"><Camera size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />2007 Digicam Roll</span>
            <div className="stat-value-row">
              <span className="stat-value">
                {data.photos.ready ? data.photos.summary.totalMedia.toLocaleString() : 'Scanning'}
              </span>
              <span className={`delta-pill ${data.photos.ready ? 'delta-up' : 'delta-pending'}`}>
                {data.photos.ready ? `${data.photos.summary.digicamSharePct ?? 0}% digicam` : 'Takeout ZIPs'}
              </span>
            </div>
            <p className="stat-sub">
              Phone vs. 2007 Orange Point &amp; Shoot + Odin camera roll
            </p>
          </button>
        </div>
      </section>

      <YearPulseChart data={data} />

      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: '0.2rem' }}>Live Data Pipeline</p>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', margin: 0 }}>Year-End Readiness Tracker</h2>
          </div>
          <a
            href={data.meta.sheetUrl}
            target="_blank"
            rel="noreferrer"
            className="mono"
            style={{ fontSize: '0.78rem', color: 'var(--accent-cobalt)', textDecoration: 'underline' }}
          >
            Open "2026 in numbers" Sheet ↗
          </a>
        </div>

        <div className="two-col" style={{ gap: '0.75rem' }}>
          {readiness.map((item) => (
            <div
              key={item.label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 0.9rem',
                background: 'var(--bg-paper)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.label}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{item.detail}</div>
              </div>
              <span className={`status-tag ${item.tone}`}>{item.state}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
