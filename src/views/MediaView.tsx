import { Clock, Gamepad2, Music, Tv } from 'lucide-react';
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
      <div className="section-header">
        <div>
          <p className="eyebrow">Spotify · YouTube (Takeout Preview) · Xbox &amp; Nintendo Switch</p>
          <h1 className="section-title">Media Log</h1>
          <p className="lead-copy" style={{ marginTop: '0.3rem' }}>
            YouTube watch rhythm from Takeout is live below; Spotify Wrapped, official YouTube Recap, and Xbox/Switch Year in Review will drop straight into <code>2026 in numbers</code> in December.
          </p>
        </div>
        <span className="status-tag status-wip">
          {ytTakeout ? 'YouTube Takeout Live · Recaps in Dec' : 'Waiting on Mid-Dec Recaps'}
        </span>
      </div>

      <div className="three-col" style={{ marginBottom: '1.75rem' }}>
        {/* Spotify */}
        <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <span className="stat-label"><Music size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Spotify Wrapped</span>
              <span className={`status-tag ${spotify.ready ? 'status-yes' : 'status-wait'}`}>
                {spotify.ready ? '2026 Live' : 'Drops Early Dec'}
              </span>
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', margin: '0 0 0.25rem' }}>
              {spotify.ready
                ? spotify.rows.find((r) => r.category.includes('minutes'))?.value2026 || 'Synced'
                : `${spotify.baseline2025.minutes.toLocaleString()} min`}
            </h2>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              {spotify.ready ? '2026 minutes listened' : '2025 baseline · Listening Age 72'}
            </p>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            <div><strong>2025 Top Artist:</strong> {spotify.baseline2025.topArtist}</div>
            <div style={{ marginTop: '0.3rem' }}><strong>2025 Genres:</strong> {spotify.baseline2025.topGenres.join(', ')}</div>
          </div>
        </article>

        {/* YouTube */}
        <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <span className="stat-label"><Tv size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />YouTube</span>
              <span className={`status-tag ${youtube.ready ? 'status-yes' : ytTakeout ? 'status-wip' : 'status-wait'}`}>
                {youtube.ready ? '2026 Recap Live' : ytTakeout ? 'Takeout YTD' : 'Drops Early Dec'}
              </span>
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', margin: '0 0 0.25rem' }}>
              {youtube.ready
                ? youtube.rows.find((r) => r.category.includes('Unique'))?.value2026 || 'Synced'
                : ytTakeout
                  ? `${ytTakeout.summary.totalVideosWatched.toLocaleString()} plays`
                  : `${youtube.baseline2025.uniqueChannels.toLocaleString()} channels`}
            </h2>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              {ytTakeout
                ? `${ytTakeout.summary.uniqueChannels.toLocaleString()} channels incl. Shorts · 2025 Recap: ${youtube.baseline2025.uniqueChannels.toLocaleString()}`
                : '2025 baseline (7x average viewer!)'}
            </p>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            <div><strong>Peak Watch Window:</strong> 7–9 AM ({morningPct}% of all plays)</div>
            <div style={{ marginTop: '0.3rem' }}><strong>2025 #1 Channel:</strong> {youtube.baseline2025.topChannels[0]}</div>
          </div>
        </article>

        {/* Video Games */}
        <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <span className="stat-label"><Gamepad2 size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Xbox &amp; Switch</span>
              <span className={`status-tag ${games.totalHours > 0 ? 'status-yes' : 'status-wait'}`}>
                {games.totalHours > 0 ? '2026 Live' : 'Drops Mid-Dec'}
              </span>
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', margin: '0 0 0.25rem' }}>
              {games.totalHours > 0 ? `${games.totalHours} hrs` : `${games.baseline2025.totalHours} hrs`}
            </h2>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              {games.totalHours > 0
                ? `${games.gamesCount} games logged in 2026`
                : `2025 baseline (${games.baseline2025.xboxHours}h Xbox + ${games.baseline2025.switchHours}h Switch)`}
            </p>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            <div><strong>2026 Question:</strong> Did hours go UP or DOWN without social media?</div>
            <div style={{ marginTop: '0.3rem' }}><strong>Clue:</strong> Built <em>GenshinGuru</em> in Nov 2026!</div>
          </div>
        </article>
      </div>

      {ytTakeout && (
        <div className="two-col" style={{ marginBottom: '1.5rem' }}>
          <section className="card">
            <p className="eyebrow"><Clock size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />24-Hour Watch Rhythm (Takeout)</p>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.35rem' }}>A Morning Coffee YouTube Habit</h2>
            <p style={{ margin: '0 0 1rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              <strong>{morningPct}%</strong> of all 2026 YouTube plays happened between <strong>7–9 AM</strong>, with a secondary 6–7 PM evening wind-down.
            </p>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: 130, paddingTop: '0.5rem' }}>
              {ytHourly.map((h) => {
                const pct = Math.max(3, (h.count / maxYtHour) * 100);
                const isMorning = h.hour >= 7 && h.hour <= 9;
                const isEvening = h.hour >= 18 && h.hour <= 19;
                return (
                  <div key={h.hour} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }} title={`${fmtHour(h.hour)}: ${h.count.toLocaleString()} plays`}>
                    <div
                      style={{
                        width: '100%',
                        height: `${pct}%`,
                        borderRadius: '3px 3px 0 0',
                        background: isMorning ? 'var(--accent-orange)' : isEvening ? 'var(--accent-plum)' : 'var(--border-subtle)',
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
              <span>12a</span>
              <span>6a</span>
              <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>7–9a peak</span>
              <span>12p</span>
              <span style={{ color: 'var(--accent-plum)', fontWeight: 700 }}>6–7p</span>
              <span>11p</span>
            </div>
          </section>

          <section className="card">
            <p className="eyebrow">Monthly Cadence · Includes YouTube Shorts</p>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.35rem' }}>2026 Watch History by Month</h2>
            <p style={{ margin: '0 0 0.85rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              Note: Raw Takeout <code>watch-history.html</code> counts every auto-swiped Short alongside long-form videos — December&apos;s official YouTube Recap will cleanly isolate long-form top channels.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.42rem' }}>
              {ytMonthly.map((m) => (
                <div key={m.month} className="bar-row">
                  <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{m.month.slice(0, 3)}</span>
                  <div className="bar-track">
                    <div
                      style={{
                        width: `${(m.count / maxYtMonth) * 100}%`,
                        height: '100%',
                        background: m.monthIndex === 8 || m.monthIndex === 9 ? 'var(--accent-plum)' : 'var(--accent-cobalt)',
                        borderRadius: 'inherit',
                      }}
                    />
                  </div>
                  <span style={{ textAlign: 'right', fontSize: '0.78rem', fontWeight: 600, minWidth: 52 }}>
                    {m.count.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      <section className="card-tinted">
        <p className="eyebrow">Zero-Effort December Update</p>
        <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
          As soon as Spotify Wrapped, YouTube Recap, Xbox Year in Review, and Nintendo Switch Year in Review arrive in December, paste the numbers into the <code>Spotify</code>, <code>Youtube</code>, and <code>Video Games</code> tabs of <strong>2026 in numbers</strong> and run <code>npm run sync</code>. Every card above flips from baseline to live 2026 YoY deltas automatically.
        </p>
      </section>
    </div>
  );
}
