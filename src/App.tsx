import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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
}

const TABS: TabItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'goals', label: 'Goals' },
  { id: 'projects', label: 'Projects' },
  { id: 'travel', label: 'Travel' },
  { id: 'mentorship', label: 'Mentorship' },
  { id: 'books', label: 'Books' },
  { id: 'health', label: 'Health' },
  { id: 'photos', label: 'Photos' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'media', label: 'Media' },
];

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('overview');

  const currentIdx = TABS.findIndex((t) => t.id === activeView);
  const goTo = (view: ViewId) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <header className="masthead">
        <div className="masthead-inner">
          <button id="brand-home" className="brand-btn" onClick={() => goTo('overview')}>
            <span className="brand-title">Elizawrapped</span>
            <span className="brand-year">2026</span>
          </button>

          <nav className="nav-strip" aria-label="Sections">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                className={`nav-tab ${activeView === tab.id ? 'active' : ''}`}
                onClick={() => goTo(tab.id)}
              >
                {tab.label}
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

      <div className="mobile-bar" aria-label="Section navigation">
        <button
          className="toggle-btn"
          disabled={currentIdx === 0}
          onClick={() => currentIdx > 0 && goTo(TABS[currentIdx - 1].id)}
          aria-label="Previous section"
        >
          <ChevronLeft size={16} />
        </button>
        <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>
          {TABS[currentIdx]?.label}
        </span>
        <button
          className="toggle-btn"
          disabled={currentIdx === TABS.length - 1}
          onClick={() => currentIdx < TABS.length - 1 && goTo(TABS[currentIdx + 1].id)}
          aria-label="Next section"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
