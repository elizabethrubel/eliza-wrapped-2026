import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Moon, Sun } from 'lucide-react';
import { BlackworkFloret, BlackworkSideMotifs } from './components/BlackworkOrnaments';
import rawData from './data/wrapped2026.json';
import type { ViewId, Wrapped2026Data } from './types';
import { BooksView } from './views/BooksView';
import { MediaView } from './views/MediaView';
import { MentorshipView } from './views/MentorshipView';
import { MomentsView } from './views/MomentsView';
import { OverviewView } from './views/OverviewView';
import { ProjectsView } from './views/ProjectsView';

const data = rawData as Wrapped2026Data;

interface TabItem {
  id: ViewId;
  label: string;
}

const TABS: TabItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'moments', label: 'Moments' },
  { id: 'projects', label: 'Projects' },
  { id: 'mentorship', label: 'Mentorship' },
  { id: 'books', label: 'Books' },
  { id: 'media', label: 'Media' },
];

type ThemeMode = 'light' | 'dark';

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('elizawrapped-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('overview');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('elizawrapped-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const currentIdx = TABS.findIndex((t) => t.id === activeView);
  const goTo = (view: ViewId, anchorId?: string) => {
    setActiveView(view);
    if (anchorId) {
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const target = document.getElementById(anchorId);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  const isOverview = activeView === 'overview';

  return (
    <div className="app-shell">
      <BlackworkSideMotifs />

      {!isOverview && (
        <header className="masthead">
          <div className="masthead-inner">
            <button id="brand-home" className="brand-btn" onClick={() => goTo('overview')}>
              <span className="bw-inline-mark">
                <BlackworkFloret size={17} />
              </span>
              <span className="brand-title">Elizawrapped</span>
              <span className="brand-year">2026</span>
            </button>

            <div className="masthead-right">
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

              <button
                id="theme-toggle"
                type="button"
                className="theme-toggle"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
                <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
              </button>
            </div>
          </div>
        </header>
      )}

      <main className="main-content" style={isOverview ? { paddingTop: '2.5rem' } : undefined}>
        {activeView === 'overview' && (
          <OverviewView
            data={data}
            onNavigate={goTo}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        )}
        {activeView === 'moments' && <MomentsView data={data} />}
        {activeView === 'projects' && <ProjectsView data={data} />}
        {activeView === 'mentorship' && <MentorshipView data={data} />}
        {activeView === 'books' && <BooksView data={data} />}
        {activeView === 'media' && <MediaView data={data} />}
      </main>

      {!isOverview && (
        <div className="mobile-bar" aria-label="Section navigation">
          <button
            className="toggle-btn"
            disabled={currentIdx === 0}
            onClick={() => currentIdx > 0 && goTo(TABS[currentIdx - 1].id)}
            aria-label="Previous section"
          >
            <ChevronLeft size={16} />
          </button>
          <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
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
      )}
    </div>
  );
}
