import { BlackworkDivider, BlackworkPageHeader } from '../components/BlackworkOrnaments';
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

  return (
    <div>
      <BlackworkPageHeader title={data.meta.theme} meta="2026" />

      <section className="kpi-strip" aria-label="2026 Key Numbers">
        <button id="tile-mentorship" className="kpi-cell" onClick={() => onNavigate('mentorship')}>
          <span className="kpi-label">Mentorship</span>
          <span className="kpi-value">{mentorshipSessions}</span>
          <span className="kpi-note">
            {mentorshipDelta >= 0 ? `+${mentorshipDelta}` : mentorshipDelta} vs 2025 · 39 mentees
          </span>
        </button>

        <button id="tile-travel" className="kpi-cell" onClick={() => onNavigate('travel')}>
          <span className="kpi-label">Days Abroad</span>
          <span className="kpi-value">{data.travel.daysOutOfUk}</span>
          <span className="kpi-note">
            {daysOutDelta >= 0 ? `+${daysOutDelta}` : daysOutDelta} vs 2025 · {data.travel.countriesCount} countries
          </span>
        </button>

        <button id="tile-projects" className="kpi-cell" onClick={() => onNavigate('projects')}>
          <span className="kpi-label">Projects</span>
          <span className="kpi-value">{data.projects.length}</span>
          <span className="kpi-note">Digital &amp; analog builds</span>
        </button>

        <button id="tile-books" className="kpi-cell" onClick={() => onNavigate('books')}>
          <span className="kpi-label">Books</span>
          <span className="kpi-value">
            {data.books.ytdCount}/{data.books.goal}
          </span>
          <span className="kpi-note">{data.books.totalPages.toLocaleString()} pages</span>
        </button>

        <button id="tile-health" className="kpi-cell" onClick={() => onNavigate('health')}>
          <span className="kpi-label">Steps</span>
          <span className="kpi-value">
            {healthSummary ? `${(healthSummary.totalSteps / 1_000_000).toFixed(2)}M` : '—'}
          </span>
          <span className="kpi-note">
            {healthSummary
              ? `${healthSummary.avgDailySteps.toLocaleString()}/d${stepsDeltaVs2025 != null ? ` (${stepsDeltaVs2025 >= 0 ? `+${stepsDeltaVs2025}` : stepsDeltaVs2025})` : ''}`
              : '—'}
          </span>
        </button>

        <button id="tile-photos" className="kpi-cell" onClick={() => onNavigate('photos')}>
          <span className="kpi-label">Photos</span>
          <span className="kpi-value">
            {data.photos.ready ? data.photos.summary.totalMedia.toLocaleString() : '—'}
          </span>
          <span className="kpi-note">
            {data.photos.ready ? `${data.photos.summary.dedicatedSharePct ?? data.photos.summary.digicamSharePct ?? 0}% dedicated cam` : '—'}
          </span>
        </button>
      </section>

      <BlackworkDivider variant="floret" />

      <YearPulseChart data={data} />
    </div>
  );
}
