import { useMemo, useState } from 'react';
import { Calendar, ExternalLink, Globe2, Landmark, Plane, Sparkles, Ticket } from 'lucide-react';
import type { MuseumVisit, Wrapped2026Data } from '../types';
import { resolveAssetUrl } from '../utils/assetUrl';

interface Props {
  data: Wrapped2026Data;
}

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const MONTH_FULL = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CATEGORY_COLORS = [
  '#f47238',
  '#34d399',
  '#60a5fa',
  '#f5b82e',
  '#fb7185',
  '#c084fc',
  '#4f6d7a',
];

const CITY_PALETTE: Record<string, { accent: string; soft: string; short: string }> = {
  London: { accent: '#f47238', soft: 'rgba(244, 114, 56, 0.18)', short: 'London, UK' },
  Prague: { accent: '#60a5fa', soft: 'rgba(96, 165, 250, 0.18)', short: 'Prague, CZ' },
  Ghent: { accent: '#34d399', soft: 'rgba(52, 211, 153, 0.16)', short: 'Ghent, BE' },
};

const MUSEUM_STORY_NOTES: Record<string, string> = {
  '2026-03-07|Antonin Dvorak Museum': '#2 walking day of 2026 · 22,953 steps',
  '2026-03-07|Museum of Communism': 'Part of 6-site Prague marathon',
  '2026-06-27|Gravensteen Castle': 'Ghent mystery trip weekend',
  '2026-11-03|Building Centre': 'Full circle · 3 Hand & Lock classes',
};

const CATEGORY_SUMMARIES: Record<string, string> = {
  'Friends & Hosting': 'Book club, board game nights, hosting & friends trips',
  'Friends & Family': 'Visits, afternoon teas & quality offline catch-ups',
  Celebration: '3 weddings & civil partnerships plus milestone celebrations',
  'Live Music': 'Concerts, outdoor summer gigs & all-day festivals',
  'Theatre & Art': 'West End & fringe plays plus London gallery visits',
  'Craft Workshop': '3 Hand & Lock embroidery workshops across the year',
  'Conference / Community': 'SXSW London, watch parties & year-end team gatherings',
  'Life Milestone': 'Moving into a new flat & UK citizenship application',
};

function normalizeCategory(raw: string): string {
  if (raw === 'Friends & Family' || raw === 'Friends & Hosting') return 'Friends & Hosting';
  if (raw === 'Theatre & Live Music') return 'Theatre & Art';
  return raw;
}

function formatMuseumDate(item: MuseumVisit): string {
  if (item.dateIso && /^\d{4}-\d{2}-\d{2}$/.test(item.dateIso)) {
    const m = Number(item.dateIso.slice(5, 7));
    const d = Number(item.dateIso.slice(8, 10));
    if (m >= 1 && m <= 12) return `${d} ${MONTH_FULL[m - 1]} ${item.dateIso.slice(0, 4)}`;
  }
  return item.dateRaw;
}

export function TravelEventsView({ data }: Props) {
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [museumFilter, setMuseumFilter] = useState<string>('all');
  const [activeMuseumMonth, setActiveMuseumMonth] = useState<number | null>(null);

  const countryDays = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of data.travel.trips) {
      map[t.country] = (map[t.country] ?? 0) + t.daysOut;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [data.travel.trips]);

  const maxCountryDays = Math.max(...countryDays.map(([, d]) => d), 1);

  const museums = data.museums;
  const museumItems = useMemo(() => museums?.items ?? [], [museums]);

  const museumByMonth = useMemo(() => {
    const buckets: MuseumVisit[][] = Array.from({ length: 12 }, () => []);
    for (const m of museumItems) {
      if (m.monthIndex >= 1 && m.monthIndex <= 12) {
        buckets[m.monthIndex - 1].push(m);
      }
    }
    return buckets;
  }, [museumItems]);

  const peakMuseumMonth = useMemo(() => {
    let bestIdx = 0;
    let bestCount = 0;
    museumByMonth.forEach((arr, idx) => {
      if (arr.length > bestCount) {
        bestCount = arr.length;
        bestIdx = idx;
      }
    });
    return { month: MONTH_FULL[bestIdx], count: bestCount };
  }, [museumByMonth]);

  const filteredMuseums = useMemo(() => {
    return museumItems.filter((item) => {
      if (activeMuseumMonth !== null && item.monthIndex !== activeMuseumMonth) return false;
      if (museumFilter === 'all') return true;
      if (museumFilter === 'exhibits') return item.hasExhibit;
      return item.city === museumFilter;
    });
  }, [museumItems, museumFilter, activeMuseumMonth]);

  // Privacy-safe aggregation: only category counts & month buckets (no personal names/locations)
  const offlineCategories = useMemo(() => {
    const map: Record<string, number[]> = {};
    for (const ev of data.events) {
      const cat = normalizeCategory(ev.category);
      if (!map[cat]) map[cat] = Array(12).fill(0) as number[];
      const m = Number(ev.date.slice(5, 7));
      if (m >= 1 && m <= 12) map[cat][m - 1] += 1;
    }
    return Object.entries(map)
      .map(([label, monthly], idx) => ({
        label,
        monthly,
        total: monthly.reduce((a, b) => a + b, 0),
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
        summary: CATEGORY_SUMMARIES[label] ?? 'In-person offline moments across 2026',
      }))
      .sort((a, b) => b.total - a.total);
  }, [data.events]);

  const waffleTiles = useMemo(() => {
    const tiles: { label: string; color: string }[] = [];
    for (const c of offlineCategories) {
      for (let i = 0; i < c.total; i++) tiles.push({ label: c.label, color: c.color });
    }
    return tiles;
  }, [offlineCategories]);

  const totalOffline = data.events.length;
  const focused = offlineCategories.find((c) => c.label === activeCat) ?? null;

  return (
    <div>
      <div className="section-header">
        <div>
          <p className="eyebrow">Synced from Travel, Museum Visits &amp; Google Calendar</p>
          <h1 className="section-title">Travel, Museums &amp; Life Offline</h1>
          <p className="lead-copy" style={{ marginTop: '0.3rem' }}>
            Every flight tracked for the Dec 3 UK citizenship application, {museums?.total ?? 0} museum &amp; exhibition ticket stubs across {museums?.cities.length ?? 0} cities, and a privacy-safe view of {totalOffline} offline moments.
          </p>
        </div>
      </div>

      {/* Travel KPI Strip */}
      <div className="three-col" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="stat-label"><Plane size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Days Outside UK</div>
          <div className="stat-value-row" style={{ marginTop: '0.35rem' }}>
            <span className="stat-value">{data.travel.daysOutOfUk}</span>
            <span className="delta-pill delta-up">+{data.travel.daysOutOfUk - data.travel.baseline2025.daysOutOfUk} vs 2025</span>
          </div>
          <p className="stat-sub">2025 baseline: {data.travel.baseline2025.daysOutOfUk} days</p>
        </div>

        <div className="card">
          <div className="stat-label"><Globe2 size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Countries Visited</div>
          <div className="stat-value-row" style={{ marginTop: '0.35rem' }}>
            <span className="stat-value">{data.travel.countriesCount}</span>
            <span className="delta-pill delta-neutral">{data.travel.trips.length} trips total</span>
          </div>
          <p className="stat-sub">{data.travel.countries.join(' · ')}</p>
        </div>

        <div className="card">
          <div className="stat-label"><Landmark size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />Museums &amp; Exhibitions</div>
          <div className="stat-value-row" style={{ marginTop: '0.35rem' }}>
            <span className="stat-value">{museums?.total ?? 0}</span>
            <span className="delta-pill delta-up">{museums?.specialExhibitsCount ?? 0} special shows</span>
          </div>
          <p className="stat-sub">
            {museums?.cities.map((c) => `${c.city} ${c.count}`).join(' · ') || 'Synced from Museum Visits'}
          </p>
        </div>
      </div>

      {/* Country Breakdown + Trip Log */}
      <div className="two-col" style={{ marginBottom: '2.25rem', alignItems: 'start' }}>
        <section className="card">
          <p className="eyebrow">Days by Country</p>
          <h2 style={{ fontSize: '1.25rem', margin: '0 0 1rem' }}>Residency Absence Breakdown</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {countryDays.map(([country, days]) => (
              <div key={country} className="bar-row">
                <span style={{ fontWeight: 600 }}>{country}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${(days / maxCountryDays) * 100}%`, background: 'var(--accent-cobalt)' }}
                  />
                </div>
                <span className="mono" style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                  {days}d
                </span>
              </div>
            ))}
          </div>
          <p style={{ margin: '1rem 0 0', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            Also celebrated <strong>{data.travel.weddingsAttended} weddings &amp; civil partnerships</strong> across London &amp; the US (2025: {data.travel.baseline2025.weddingsAttended}).
          </p>
        </section>

        <section className="card" style={{ overflowX: 'auto' }}>
          <p className="eyebrow">2026 Passport Log</p>
          <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.85rem' }}>All {data.travel.trips.length} Trips</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Country</th>
                <th>Region / Type</th>
                <th>Dates</th>
                <th style={{ textAlign: 'right' }}>Days</th>
              </tr>
            </thead>
            <tbody>
              {data.travel.trips.map((t, i) => (
                <tr key={`${t.country}-${t.dateLeft}-${i}`}>
                  <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{t.country}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{t.cityOccasion}</td>
                  <td className="mono" style={{ fontSize: '0.76rem', whiteSpace: 'nowrap', color: 'var(--ink-muted)' }}>
                    {t.dateLeft} → {t.dateBack.slice(5)}
                  </td>
                  <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>{t.daysOut}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      {/* Museum & Exhibition Ticket Stub Passport */}
      {museums && museums.total > 0 && (
        <section className="card" style={{ marginBottom: '2.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div>
              <p className="eyebrow" style={{ marginBottom: '0.2rem' }}>
                <Ticket size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                Synced from Museum Visits · Public Culture Log
              </p>
              <h2 style={{ fontSize: '1.45rem', margin: 0 }}>
                Museum &amp; Exhibition Passport — {museums.total} Ticket Stubs
              </h2>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                {museums.cities.map((c) => `${c.count} in ${c.city}`).join(' · ')} — including {museums.specialExhibitsCount} ticketed special exhibitions and a {peakMuseumMonth.count}-visit surge in {peakMuseumMonth.month}.
              </p>
            </div>
            {(museumFilter !== 'all' || activeMuseumMonth !== null) && (
              <button
                className="btn-secondary"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                onClick={() => {
                  setMuseumFilter('all');
                  setActiveMuseumMonth(null);
                }}
              >
                Reset filters ({museums.total})
              </button>
            )}
          </div>

          {/* Monthly Culture Cadence + Cross-Data Story Callouts */}
          <div className="two-col" style={{ marginBottom: '1.35rem', alignItems: 'stretch' }}>
            <div className="card-tinted" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>2026 Culture Cadence (Click a month)</span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                  {museums.cities.map((c) => {
                    const pal = CITY_PALETTE[c.city] ?? { accent: '#c084fc', soft: 'rgba(192, 132, 252, 0.18)', short: c.city };
                    return (
                      <span key={c.city} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600 }}>
                        <span style={{ width: 9, height: 9, borderRadius: 2, background: pal.accent, display: 'inline-block' }} />
                        {c.city}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
                  gap: '0.3rem',
                  alignItems: 'end',
                  minHeight: 118,
                  paddingTop: '0.4rem',
                }}
              >
                {museumByMonth.map((visits, idx) => {
                  const monthNum = idx + 1;
                  const isSelected = activeMuseumMonth === monthNum;
                  const hasVisits = visits.length > 0;
                  return (
                    <button
                      key={MONTH_FULL[idx]}
                      type="button"
                      disabled={!hasVisits}
                      onClick={() => setActiveMuseumMonth(isSelected ? null : monthNum)}
                      title={hasVisits ? `${MONTH_FULL[idx]}: ${visits.length} visit${visits.length > 1 ? 's' : ''}` : `${MONTH_FULL[idx]}: 0 visits`}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '0.25rem',
                        padding: '0.3rem 0.15rem',
                        borderRadius: '8px',
                        border: isSelected ? '1.5px solid var(--ink-primary)' : '1px solid transparent',
                        background: isSelected ? 'var(--bg-card)' : 'transparent',
                        cursor: hasVisits ? 'pointer' : 'default',
                        opacity: activeMuseumMonth !== null && !isSelected ? 0.35 : 1,
                        transition: 'opacity 0.15s ease, background 0.15s ease',
                      }}
                    >
                      <span
                        className="mono"
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: hasVisits ? 'var(--ink-primary)' : 'transparent',
                          minHeight: '1em',
                        }}
                      >
                        {visits.length || '0'}
                      </span>
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column-reverse',
                          gap: 3,
                          minHeight: 64,
                          justifyContent: 'flex-start',
                          alignItems: 'center',
                          width: '100%',
                        }}
                      >
                        {visits.length === 0 ? (
                          <span style={{ width: '68%', height: 3, borderRadius: 99, background: 'rgba(245,240,230,0.14)' }} />
                        ) : (
                          visits.map((v, vi) => {
                            const pal = CITY_PALETTE[v.city] ?? { accent: '#c084fc', soft: 'rgba(192, 132, 252, 0.18)', short: v.city };
                            return (
                              <span
                                key={`${v.museum}-${vi}`}
                                style={{
                                  width: '78%',
                                  height: 7,
                                  borderRadius: 2.5,
                                  background: pal.accent,
                                  boxShadow: v.hasExhibit ? 'inset 0 0 0 1px rgba(255,255,255,0.65)' : 'none',
                                }}
                              />
                            );
                          })
                        )}
                      </div>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: isSelected ? 800 : 600,
                          color: hasVisits ? 'var(--ink-secondary)' : 'var(--ink-muted)',
                        }}
                      >
                        {MONTH_FULL[idx].slice(0, 3)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                Each stacked bar = 1 museum visit, colored by city. March alone accounts for <strong>53%</strong> of all 2026 visits.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', justifyContent: 'space-between' }}>
              {[
                {
                  eyebrow: 'March Culture Marathon · 8 Visits',
                  title: '6 Prague landmarks in 3 days + 2 London museums',
                  body: 'Mar 7 (Antonin Dvorak Museum & Museum of Communism) hit 22,953 Fitbit steps — the #2 highest walking day of the entire year.',
                  accent: '#60a5fa',
                },
                {
                  eyebrow: 'June Mystery Trip · Ghent',
                  title: 'Gravensteen Castle medieval weekend',
                  body: 'Visited Jun 27 on the mystery trip to Ghent, right before Jun 28 set the #1 walking day of 2026 (25,877 steps).',
                  accent: '#34d399',
                },
                {
                  eyebrow: 'Autumn Exhibition Season · Oct–Nov',
                  title: '4 back-to-back London special shows',
                  body: 'Salman Toor, Es Devlin, Winston Churchill — plus the Hand & Lock Prize Exhibition on Nov 3, tying straight back to 3 Hand & Lock classes.',
                  accent: '#f47238',
                },
              ].map((story) => (
                <div
                  key={story.title}
                  className="card-tinted"
                  style={{
                    padding: '0.85rem 1rem',
                    borderLeft: `4px solid ${story.accent}`,
                    flex: 1,
                  }}
                >
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: story.accent }}>
                    {story.eyebrow}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginTop: '0.15rem', color: 'var(--ink-primary)' }}>
                    {story.title}
                  </div>
                  <p style={{ margin: '0.22rem 0 0', fontSize: '0.8rem', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                    {story.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Filter Pills */}
          <div className="filter-bar" style={{ marginBottom: '1.1rem' }}>
            <button
              className={`filter-chip ${museumFilter === 'all' ? 'active' : ''}`}
              onClick={() => setMuseumFilter('all')}
            >
              All Visits ({museums.total})
            </button>
            {museums.cities.map((c) => (
              <button
                key={c.city}
                className={`filter-chip ${museumFilter === c.city ? 'active' : ''}`}
                onClick={() => setMuseumFilter(c.city)}
              >
                {c.city} ({c.count})
              </button>
            ))}
            <button
              className={`filter-chip ${museumFilter === 'exhibits' ? 'active' : ''}`}
              onClick={() => setMuseumFilter('exhibits')}
            >
              Special Exhibitions ({museums.specialExhibitsCount})
            </button>
          </div>

          {/* Collectible Ticket Stub Cards */}
          <div className="ticket-grid">
            {filteredMuseums.map((visit) => {
              const globalIdx = museumItems.indexOf(visit) + 1;
              const pal = CITY_PALETTE[visit.city] ?? { accent: '#c084fc', soft: 'rgba(192, 132, 252, 0.18)', short: visit.location };
              const storyNote = MUSEUM_STORY_NOTES[`${visit.dateIso}|${visit.museum}`];
              return (
                <article
                  key={`${visit.dateIso}-${visit.museum}`}
                  className="ticket-stub"
                  style={{ borderTop: `4px solid ${pal.accent}` }}
                >
                  <div className="ticket-stub-top">
                    <span className="mono" style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                      NO. {String(globalIdx).padStart(2, '0')} · {formatMuseumDate(visit)}
                    </span>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '0.14rem 0.5rem',
                        borderRadius: 999,
                        background: pal.soft,
                        color: pal.accent,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {pal.short}
                    </span>
                  </div>

                  {visit.image && (
                    <a
                      href={visit.link || undefined}
                      target={visit.link ? '_blank' : undefined}
                      rel={visit.link ? 'noreferrer' : undefined}
                      style={{
                        display: 'block',
                        position: 'relative',
                        aspectRatio: '16 / 10',
                        overflow: 'hidden',
                        background: 'var(--bg-muted)',
                      }}
                    >
                      <img
                        src={resolveAssetUrl(visit.image)}
                        alt={visit.hasExhibit ? `${visit.museum} — ${visit.exhibit}` : visit.museum}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    </a>
                  )}

                  <div className="ticket-perf" aria-hidden="true" />

                  <div className="ticket-stub-body">
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 800, lineHeight: 1.25, color: 'var(--ink-primary)' }}>
                        {visit.museum}
                      </h3>

                      {visit.hasExhibit ? (
                        <div
                          style={{
                            marginTop: '0.55rem',
                            padding: '0.45rem 0.6rem',
                            borderRadius: '8px',
                            background: 'var(--bg-card)',
                            border: `1px solid ${pal.accent}33`,
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '0.4rem',
                          }}
                        >
                          <Sparkles size={14} style={{ color: pal.accent, flexShrink: 0, marginTop: 2 }} />
                          <div style={{ fontSize: '0.82rem', lineHeight: 1.35 }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: pal.accent }}>
                              Special Exhibition
                            </div>
                            <div style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>{visit.exhibit}</div>
                          </div>
                        </div>
                      ) : (
                        <p style={{ margin: '0.35rem 0 0', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                          Permanent collection &amp; historic site
                        </p>
                      )}

                      {storyNote && (
                        <p
                          style={{
                            margin: '0.5rem 0 0',
                            fontSize: '0.76rem',
                            fontWeight: 600,
                            color: pal.accent,
                          }}
                        >
                          ★ {storyNote}
                        </p>
                      )}
                    </div>

                    {visit.link && (
                      <div style={{ marginTop: 'auto', paddingTop: '0.45rem' }}>
                        <a
                          href={visit.link}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.32rem',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: pal.accent,
                          }}
                        >
                          {visit.hasExhibit ? 'Exhibition Info' : 'Museum Site'}
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {filteredMuseums.length === 0 && (
            <div className="card-tinted" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--ink-muted)' }}>
              No museum visits match both filters. Try resetting the month or city filter.
            </div>
          )}
        </section>
      )}

      {/* Privacy-Safe Offline Moments Mix: Waffle Grid + Seasonal Cadence Matrix */}
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: '0.2rem' }}><Calendar size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />Privacy-Safe Offline Rhythm</p>
            <h2 style={{ fontSize: '1.45rem', margin: 0 }}>Life Offline — {totalOffline} In-Person Moments</h2>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
              Aggregated by category and month without exposing personal event details. Click any tile or category to spotlight it.
            </p>
          </div>
          {activeCat && (
            <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setActiveCat(null)}>
              Show all {totalOffline}
            </button>
          )}
        </div>

        <div className="two-col" style={{ alignItems: 'start' }}>
          {/* Waffle Matrix + Legend */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card-tinted">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.7rem', color: 'var(--ink-secondary)' }}>
                <span>1 TILE = 1 OFFLINE MOMENT</span>
                <span>
                  {focused
                    ? `${focused.total} of ${totalOffline} (${Math.round((focused.total / totalOffline) * 100)}%)`
                    : `${totalOffline} moments YTD`}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '0.45rem' }}>
                {waffleTiles.map((tile, i) => {
                  const dim = activeCat !== null && activeCat !== tile.label;
                  return (
                    <button
                      key={`${tile.label}-${i}`}
                      title={tile.label}
                      onClick={() => setActiveCat(activeCat === tile.label ? null : tile.label)}
                      style={{
                        aspectRatio: '1 / 1',
                        borderRadius: '6px',
                        border: 'none',
                        background: tile.color,
                        opacity: dim ? 0.16 : 0.92,
                        transition: 'opacity 0.15s ease, transform 0.15s ease',
                      }}
                    />
                  );
                })}
              </div>
              <p style={{ margin: '0.75rem 0 0', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                {focused ? (
                  <><strong>{focused.label}:</strong> {focused.summary}.</>
                ) : (
                  'Click any category below to inspect its share and seasonal rhythm.'
                )}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {offlineCategories.map((cat) => {
                const isSelected = activeCat === cat.label;
                return (
                  <button
                    key={cat.label}
                    onClick={() => setActiveCat(isSelected ? null : cat.label)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.48rem 0.7rem',
                      borderRadius: '8px',
                      border: 'none',
                      background: isSelected ? 'var(--bg-muted)' : 'transparent',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '0.85rem',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                      <span style={{ width: 11, height: 11, borderRadius: 3, background: cat.color, display: 'inline-block' }} />
                      {cat.label}
                    </span>
                    <span style={{ color: 'var(--ink-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                      {cat.total} · {Math.round((cat.total / totalOffline) * 100)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seasonal Cadence Matrix (Category x Month) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card-tinted" style={{ overflowX: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.6rem' }}>
                <span>Seasonal Cadence (Category × Month)</span>
                <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>Dot size = moments</span>
              </div>
              <svg viewBox="0 0 540 245" style={{ width: '100%', minWidth: 420, height: 'auto' }}>
                {MONTHS.map((m, mi) => (
                  <text key={`${m}-${mi}`} x={155 + (mi + 0.5) * 31} y={18} textAnchor="middle" fill="var(--ink-muted)" fontSize={12} fontWeight={600}>
                    {m}
                  </text>
                ))}
                {offlineCategories.map((cat, ri) => {
                  const cy = 36 + ri * 30;
                  const dimmed = activeCat !== null && activeCat !== cat.label;
                  return (
                    <g key={cat.label}>
                      <text
                        x={146}
                        y={cy + 4}
                        textAnchor="end"
                        fill={dimmed ? 'var(--ink-muted)' : 'var(--ink-primary)'}
                        fontSize={12}
                        fontWeight={600}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setActiveCat(activeCat === cat.label ? null : cat.label)}
                      >
                        {cat.label}
                      </text>
                      {cat.monthly.map((val, mi) => {
                        const cx = 155 + (mi + 0.5) * 31;
                        const r = val === 0 ? 3 : val === 1 ? 7 : 10;
                        return (
                          <g key={`${cat.label}-${mi}`}>
                            <circle
                              cx={cx}
                              cy={cy}
                              r={r}
                              fill={val === 0 ? 'rgba(245,240,230,0.12)' : cat.color}
                              opacity={dimmed ? 0.16 : val === 0 ? 0.45 : 0.92}
                            />
                            {val >= 2 && (
                              <text x={cx} y={cy + 4} textAnchor="middle" fill="#fff" fontSize={11} fontWeight={700}>
                                {val}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="two-col" style={{ gap: '0.65rem' }}>
              {[
                ['5 Live Gigs', 'Concerts & summer festivals'],
                ['3 Workshops', 'Hand & Lock embroidery'],
                ['3 Weddings', '& civil partnerships'],
                ['SXSW + Ghent', 'Conference & mystery trip'],
              ].map(([title, sub]) => (
                <div key={title} className="card-tinted" style={{ padding: '0.85rem 1rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: '0.15rem' }}>{sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
