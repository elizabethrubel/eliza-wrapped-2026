import { useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, X } from 'lucide-react';
import rawData from './data/wrapped2026.json';
import type { ViewId, Wrapped2026Data } from './types';
import { BooksView } from './views/BooksView';
import { GoalsView } from './views/GoalsView';
import { HealthView } from './views/HealthView';
import { MediaView } from './views/MediaView';
import { MentorshipView } from './views/MentorshipView';
import { OverviewView } from './views/OverviewView';
import { PhotosView } from './views/PhotosView';
import { ProjectsView } from './views/ProjectsView';
import { TravelEventsView } from './views/TravelEventsView';
import { YouTubeView } from './views/YouTubeView';

const data = rawData as Wrapped2026Data;

interface TabItem {
  id: ViewId;
  label: string;
  badge?: string;
}

const TABS: TabItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'goals', label: 'Goals & Shifts', badge: String(data.goals.length) },
  { id: 'projects', label: 'Projects & Crafts', badge: String(data.projects.length) },
  {
    id: 'travel',
    label: 'Travel & Museums',
    badge: data.museums ? `${data.travel.daysOutOfUk}d · ${data.museums.total}` : `${data.travel.daysOutOfUk}d`,
  },
  { id: 'mentorship', label: 'Mentorship', badge: '82' },
  { id: 'books', label: 'Books', badge: `${data.books.ytdCount}/${data.books.goal}` },
  {
    id: 'health',
    label: 'Movement & Sleep',
    badge: data.health?.ready && data.health.summary ? `${(data.health.summary.totalSteps / 1_000_000).toFixed(2)}M` : undefined,
  },
  { id: 'photos', label: 'Camera Roll', badge: data.photos.ready ? data.photos.summary.totalMedia.toLocaleString() : undefined },
  {
    id: 'youtube',
    label: 'YouTube Lab',
    badge: data.media.youtube.takeout ? `+${data.media.youtube.takeout.summary.yoyTotalDeltaPct}%` : undefined,
  },
  { id: 'media', label: 'Dec Recaps' },
];

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('overview');
  const [showRefreshGuide, setShowRefreshGuide] = useState(false);

  const currentIdx = TABS.findIndex((t) => t.id === activeView);
  const goTo = (view: ViewId) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <header className="masthead">
        <div className="masthead-inner">
          <div className="masthead-top">
            <button id="brand-home" className="brand-btn" onClick={() => goTo('overview')}>
              <span className="brand-title">Elizawrapped</span>
              <span className="brand-year">2026</span>
            </button>

            <div className="masthead-meta">
              <span className="sync-stamp">
                {data.meta.isYearEndFinal ? 'Final Edition' : `YTD · Synced ${data.meta.lastSynced}`}
              </span>
              <button
                id="btn-refresh-guide"
                className="refresh-trigger"
                onClick={() => setShowRefreshGuide(true)}
              >
                <RefreshCw size={13} />
                Dec 31 Refresh
              </button>
            </div>
          </div>

          <nav className="nav-strip" aria-label="Chapters">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                className={`nav-tab ${activeView === tab.id ? 'active' : ''}`}
                onClick={() => goTo(tab.id)}
              >
                <span>{tab.label}</span>
                {tab.badge && <span className="nav-badge">{tab.badge}</span>}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeView === 'overview' && <OverviewView data={data} onNavigate={goTo} />}
        {activeView === 'goals' && <GoalsView data={data} />}
        {activeView === 'projects' && <ProjectsView data={data} />}
        {activeView === 'travel' && <TravelEventsView data={data} />}
        {activeView === 'mentorship' && <MentorshipView data={data} />}
        {activeView === 'books' && <BooksView data={data} />}
        {activeView === 'health' && <HealthView data={data} />}
        {activeView === 'photos' && <PhotosView data={data} />}
        {activeView === 'youtube' && <YouTubeView data={data} />}
        {activeView === 'media' && <MediaView data={data} />}
      </main>

      <div className="mobile-bar" aria-label="Chapter navigation">
        <button
          className="btn-secondary"
          style={{ padding: '0.45rem 0.65rem' }}
          disabled={currentIdx === 0}
          onClick={() => currentIdx > 0 && goTo(TABS[currentIdx - 1].id)}
          aria-label="Previous chapter"
        >
          <ChevronLeft size={18} />
        </button>
        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
          {TABS[currentIdx]?.label}
        </span>
        <button
          className="btn-secondary"
          style={{ padding: '0.45rem 0.65rem' }}
          disabled={currentIdx === TABS.length - 1}
          onClick={() => currentIdx < TABS.length - 1 && goTo(TABS[currentIdx + 1].id)}
          aria-label="Next chapter"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {showRefreshGuide && (
        <div className="modal-backdrop" onClick={() => setShowRefreshGuide(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <div>
                <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>5-Minute Year-End Workflow</p>
                <h2 style={{ fontSize: '1.45rem', margin: 0 }}>
                  How to Update on Dec 31
                </h2>
              </div>
              <button
                className="btn-secondary"
                style={{ padding: '0.4rem' }}
                onClick={() => setShowRefreshGuide(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <ol style={{ paddingLeft: '1.2rem', color: 'var(--ink-secondary)', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li>
                Drop December numbers into{' '}
                <a href={data.meta.sheetUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-cobalt)', textDecoration: 'underline' }}>
                  2026 in numbers
                </a>{' '}
                (Spotify Wrapped, YouTube Recap, Xbox/Switch hours, final ADPList totals &amp; countries, and any December trips/events).
              </li>
              <li>
                Run the Google Photos Takeout analyzer:
                <pre className="code-block" style={{ marginTop: '0.4rem' }}>
{`python3 scripts/analyze_google_photos.py ~/Downloads/Takeout/"Google Photos" --dog-count 450`}
                </pre>
              </li>
              <li>
                Sync everything into <code>src/data/wrapped2026.json</code> and rebuild:
                <pre className="code-block" style={{ marginTop: '0.4rem' }}>
{`npm run sync
npm run build`}
                </pre>
              </li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
