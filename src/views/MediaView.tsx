import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

function fmtHour(h: number) {
  if (h === 0) return '12a';
  if (h === 12) return '12p';
  return h < 12 ? `${h}a` : `${h - 12}p`;
}

export function MediaView({ data }: Props) {
  const { spotify, youtube, games } = data.media;
  const ytTakeout = youtube.takeout;
  const ytMonthly = (ytTakeout?.monthly ?? []).filter((m) => m.count > 0);
  const maxYtMonth = Math.max(...ytMonthly.map((m) => m.count), 1);
  const ytHourly = ytTakeout?.hourly ?? [];
  const maxYtHour = Math.max(...ytHourly.map((h) => h.count), 1);
  const morningCount = ytHourly
    .filter((h) => h.hour >= 7 && h.hour <= 9)
    .reduce((acc, h) => acc + h.count, 0);
  const morningPct =
    ytTakeout && ytTakeout.summary.totalVideosWatched > 0
      ? Math.round((morningCount / ytTakeout.summary.totalVideosWatched) * 100)
      : 0;

  return (
    <div>
      <BlackworkPageHeader title="Media" meta="Spotify · YouTube · Games" />

      <section className="kpi-strip">
        <div className="kpi-cell">
          <span className="kpi-label">Spotify</span>
          <span className="kpi-value">
            {spotify.ready
              ? spotify.rows.find((r) => r.category.includes('minutes'))?.value2026 || 'Synced'
              : `${spotify.baseline2025.minutes.toLocaleString()} min`}
          </span>
          <span className="kpi-note">
            {spotify.ready ? '2026 total' : `2025 baseline · ${spotify.baseline2025.topArtist}`}
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">YouTube</span>
          <span className="kpi-value">
            {ytTakeout
              ? ytTakeout.summary.totalVideosWatched.toLocaleString()
              : `${youtube.baseline2025.uniqueChannels.toLocaleString()} ch`}
          </span>
          <span className="kpi-note">
            {ytTakeout
              ? `${ytTakeout.summary.uniqueChannels.toLocaleString()} channels · ${morningPct}% 7–9 AM`
              : `2025 #1: ${youtube.baseline2025.topChannels[0]}`}
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Xbox &amp; Switch</span>
          <span className="kpi-value">
            {games.totalHours > 0 ? `${games.totalHours}h` : `${games.baseline2025.totalHours}h`}
          </span>
          <span className="kpi-note">
            {games.totalHours > 0
              ? `${games.gamesCount} games in 2026`
              : `2025 baseline (${games.baseline2025.xboxHours}h Xbox · ${games.baseline2025.switchHours}h Switch)`}
          </span>
        </div>
      </section>

      {ytTakeout && (
        <>
          <BlackworkDivider variant="lattice" />
          <div className="two-col">
            <section>
              <div className="section-bar">
                <div>
                  <h2 className="block-title">
                    <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                    24-Hour Watch Rhythm
                  </h2>
                  <p className="block-sub">{morningPct}% of plays between 7–9 AM</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: 150, paddingTop: '0.5rem', borderBottom: '1px solid var(--axis-line)', paddingBottom: '2px', boxShadow: '0 3px 0 -2px var(--border-subtle)' }}>
                {ytHourly.map((h) => {
                  const pct = Math.max(3, (h.count / maxYtHour) * 100);
                  const isMorning = h.hour >= 7 && h.hour <= 9;
                  const isEvening = h.hour >= 18 && h.hour <= 19;
                  return (
                    <div
                      key={h.hour}
                      style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}
                      title={`${fmtHour(h.hour)}: ${h.count.toLocaleString()} plays`}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: `${pct}%`,
                          background: isMorning ? 'var(--chart-gold)' : isEvening ? 'var(--chart-rose)' : 'var(--chart-neutral)',
                          opacity: isMorning ? 0.94 : isEvening ? 0.88 : 0.65,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.45rem', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                <span>12a</span>
                <span>6a</span>
                <span style={{ color: 'var(--ink-primary)', fontWeight: 700 }}>7–9a</span>
                <span>12p</span>
                <span style={{ color: 'var(--ink-primary)', fontWeight: 700 }}>6–7p</span>
                <span>11p</span>
              </div>
            </section>

            <section>
              <div className="section-bar">
                <div>
                  <h2 className="block-title">
                    <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                    Monthly Watch Volume
                  </h2>
                  <p className="block-sub">Includes Shorts</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {ytMonthly.map((m) => (
                  <div key={m.month} className="bar-row">
                    <span style={{ fontWeight: 600 }}>{m.month.slice(0, 3)}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${(m.count / maxYtMonth) * 100}%`,
                          background: m.monthIndex === 8 || m.monthIndex === 9 ? 'var(--chart-violet)' : 'var(--chart-blue)',
                        }}
                      />
                    </div>
                    <span className="mono" style={{ textAlign: 'right', color: 'var(--ink-secondary)' }}>
                      {m.count.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
