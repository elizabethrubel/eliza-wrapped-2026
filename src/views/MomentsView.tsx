import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  BlackworkDiamond,
  BlackworkStitchPatternDefs,
  EmbroideredBaseline,
} from '../components/BlackworkChartPrimitives';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import { ChartTooltip, InsightHeader } from '../components/ChartTooltip';
import { useChartTooltip } from '../components/useChartTooltip';
import type { EventItem, MuseumVisit, Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const MONTH_FULL = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CATEGORY_COLORS = [
  'var(--chart-gold)',
  'var(--chart-green)',
  'var(--chart-blue)',
  'var(--chart-rose)',
  'var(--chart-orange)',
  'var(--chart-violet)',
  'var(--chart-teal)',
];

const CITY_COLORS: Record<string, string> = {
  London: 'var(--chart-gold)',
  Prague: 'var(--chart-blue)',
  Ghent: 'var(--chart-green)',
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
    if (m >= 1 && m <= 12) return `${d} ${MONTH_FULL[m - 1]}`;
  }
  return item.dateRaw;
}

export function MomentsView({ data }: Props) {
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [museumFilter, setMuseumFilter] = useState<string>('all');
  const [activeMuseumMonth, setActiveMuseumMonth] = useState<number | null>(null);
  const [hoveredPhotoMonth, setHoveredPhotoMonth] = useState<number | null>(null);
  const [cameraFilter, setCameraFilter] = useState<'all' | 'phone' | 'sony' | 'digicam'>('all');
  const { tip, showTip, moveTip, hideTip } = useChartTooltip();

  // Offline moments data with event names per category/month for rich tooltips
  const offlineCategories = useMemo(() => {
    const map: Record<string, { monthly: number[]; byMonth: EventItem[][] }> = {};
    for (const ev of data.events) {
      const cat = normalizeCategory(ev.category);
      if (!map[cat]) {
        map[cat] = {
          monthly: Array(12).fill(0) as number[],
          byMonth: Array.from({ length: 12 }, () => []),
        };
      }
      const m = Number(ev.date.slice(5, 7));
      if (m >= 1 && m <= 12) {
        map[cat].monthly[m - 1] += 1;
        map[cat].byMonth[m - 1].push(ev);
      }
    }
    return Object.entries(map)
      .map(([label, info], idx) => ({
        label,
        monthly: info.monthly,
        byMonth: info.byMonth,
        total: info.monthly.reduce((a, b) => a + b, 0),
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      }))
      .sort((a, b) => b.total - a.total);
  }, [data.events]);

  const waffleTiles = useMemo(() => {
    const tiles: { label: string; color: string; total: number }[] = [];
    for (const c of offlineCategories) {
      for (let i = 0; i < c.total; i++) tiles.push({ label: c.label, color: c.color, total: c.total });
    }
    return tiles;
  }, [offlineCategories]);

  const totalOffline = data.events.length;
  const topOfflineCat = offlineCategories[0];

  // Museums data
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

  const filteredMuseums = useMemo(() => {
    return museumItems.filter((item) => {
      if (activeMuseumMonth !== null && item.monthIndex !== activeMuseumMonth) return false;
      if (museumFilter === 'all') return true;
      if (museumFilter === 'exhibits') return item.hasExhibit;
      return item.city === museumFilter;
    });
  }, [museumItems, museumFilter, activeMuseumMonth]);

  // Travel data with trips per country for tooltips
  const countryDays = useMemo(() => {
    const map: Record<string, { days: number; trips: typeof data.travel.trips }> = {};
    for (const t of data.travel.trips) {
      if (!map[t.country]) map[t.country] = { days: 0, trips: [] };
      map[t.country].days += t.daysOut;
      map[t.country].trips.push(t);
    }
    return Object.entries(map).sort((a, b) => b[1].days - a[1].days);
  }, [data.travel.trips]);

  const maxCountryDays = Math.max(...countryDays.map(([, info]) => info.days), 1);

  // Camera roll / off-phone photography data
  const p = data.photos;
  const photoMonthly = p.monthly ?? [];
  const hasSony = (p.summary.sonyPhotos ?? 0) > 0;
  const valOfPhoto = (m: (typeof photoMonthly)[number]) => {
    if (cameraFilter === 'phone') return m.phone;
    if (cameraFilter === 'sony') return m.sony ?? 0;
    if (cameraFilter === 'digicam') return m.digicam;
    return m.total;
  };
  const maxPhotoMonth = Math.max(...photoMonthly.map(valOfPhoto), 1);
  const maxCamCount = Math.max(...(p.topCameras ?? []).map((c) => c.count), 1);
  const dedicatedPct = p.summary.dedicatedSharePct ?? p.summary.digicamSharePct ?? 0;

  return (
    <div>
      <BlackworkPageHeader
        title="Moments"
        meta={`Life off screens · ${totalOffline} offline moments · ${museums?.total ?? 0} museums · ${data.travel.daysOutOfUk} days abroad`}
      />

      <section className="kpi-strip" aria-label="2026 Offline Moments Summary">
        <div className="kpi-cell">
          <span className="kpi-label">Offline Moments</span>
          <span className="kpi-value">{totalOffline}</span>
          <span className="kpi-note">Hosting, live arts &amp; in-person days</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Museums</span>
          <span className="kpi-value">{museums?.total ?? 0}</span>
          <span className="kpi-note">{museums?.specialExhibitsCount ?? 0} special exhibitions</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Days Abroad</span>
          <span className="kpi-value">{data.travel.daysOutOfUk}</span>
          <span className="kpi-note">
            +{data.travel.daysOutOfUk - data.travel.baseline2025.daysOutOfUk} vs 2025 · {data.travel.countriesCount} countries
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Off-Phone Camera</span>
          <span className="kpi-value">{p.ready ? `${dedicatedPct}%` : '—'}</span>
          <span className="kpi-note">
            {p.ready ? `${p.summary.totalMedia.toLocaleString()} total captures` : '—'}
          </span>
        </div>
      </section>

      <BlackworkDivider variant="floret" />

      {/* INSIGHT 1: OFFLINE MOMENTS */}
      <section id="moments-offline" className="bare-section section-anchor">
        <InsightHeader
          kicker="Insight 1 of 4 · Time Off Screens"
          headline={`${totalOffline} logged offline moments—led by ${topOfflineCat?.label.toLowerCase() ?? 'in-person time'} and live arts.`}
          summary={
            <>
              After disabling social media in January, weekends shifted toward hosting friends, theatre, concerts, and workshops. Hover any diamond in the matrix to see what happened that month, or click a category to spotlight it.
            </>
          }
          accentColor="var(--chart-gold)"
          controls={
            activeCat ? (
              <button className="toggle-btn" onClick={() => setActiveCat(null)}>
                Show all
              </button>
            ) : undefined
          }
        />

        <div className="two-col" style={{ alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '0.35rem' }}>
              {waffleTiles.map((tile, i) => {
                const dim = activeCat !== null && activeCat !== tile.label;
                const payload = {
                  kicker: 'Offline Moments',
                  title: tile.label,
                  color: tile.color,
                  lines: [
                    { label: 'Moments logged', value: `${tile.total} of ${totalOffline}` },
                    { label: 'Share', value: `${Math.round((tile.total / totalOffline) * 100)}%` },
                  ],
                  footer: 'Click to spotlight category',
                };
                return (
                  <button
                    key={`${tile.label}-${i}`}
                    onClick={() => setActiveCat(activeCat === tile.label ? null : tile.label)}
                    onMouseEnter={(e) => showTip(e, payload)}
                    onMouseMove={(e) => moveTip(e, payload)}
                    onMouseLeave={hideTip}
                    style={{
                      aspectRatio: '1 / 1',
                      border: 'none',
                      background: tile.color,
                      opacity: dim ? 0.14 : 0.92,
                      transition: 'opacity 0.14s ease',
                    }}
                  />
                );
              })}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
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
                      padding: '0.35rem 0.4rem',
                      border: 'none',
                      borderBottom: '1px solid var(--border-subtle)',
                      background: isSelected ? 'var(--bg-subtle)' : 'transparent',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '0.92rem',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                      <span style={{ width: 7, height: 7, transform: 'rotate(45deg)', background: cat.color, display: 'inline-block' }} />
                      {cat.label}
                    </span>
                    <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                      {cat.total} ({Math.round((cat.total / totalOffline) * 100)}%)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <svg viewBox="0 0 540 245" style={{ width: '100%', minWidth: 420, height: 'auto', display: 'block' }}>
              {MONTHS.map((m, mi) => (
                <text key={`${m}-${mi}`} x={155 + (mi + 0.5) * 31} y={18} textAnchor="middle" fill="var(--ink-muted)" fontSize={12.5} fontWeight={600}>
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
                      fontSize={12.5}
                      fontWeight={600}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveCat(activeCat === cat.label ? null : cat.label)}
                    >
                      {cat.label}
                    </text>
                    {cat.monthly.map((val, mi) => {
                      const cx = 155 + (mi + 0.5) * 31;
                      const r = val === 0 ? 2.2 : val === 1 ? 6 : 9.2;
                      const evs = cat.byMonth[mi];
                      const payload = {
                        kicker: `${MONTH_FULL[mi]} 2026`,
                        title: cat.label,
                        subtitle: evs.length > 0 ? evs.map((ev) => ev.name).join(' · ') : 'No logged moments',
                        color: cat.color,
                        lines: [{ label: 'Count', value: `${val}` }],
                      };
                      return (
                        <g
                          key={`${cat.label}-${mi}`}
                          opacity={dimmed ? 0.14 : 0.94}
                          style={{ cursor: val > 0 ? 'pointer' : 'default' }}
                          onMouseEnter={(e) => val > 0 && showTip(e, payload)}
                          onMouseMove={(e) => val > 0 && moveTip(e, payload)}
                          onMouseLeave={hideTip}
                        >
                          <circle cx={cx} cy={cy} r={12} fill="transparent" />
                          {val === 0 ? (
                            <BlackworkDiamond cx={cx} cy={cy} color="var(--border-subtle)" size={r} />
                          ) : (
                            <BlackworkDiamond cx={cx} cy={cy} color={cat.color} size={r} filled />
                          )}
                          {val >= 2 && (
                            <text x={cx} y={cy + 3.5} textAnchor="middle" fill="var(--bg-paper)" fontSize={10.5} fontWeight={700}>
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
        </div>
      </section>

      {/* INSIGHT 2: MUSEUMS & EXHIBITIONS */}
      {museums && museums.total > 0 && (
        <>
          <BlackworkDivider variant="band" />
          <section id="moments-museums" className="bare-section section-anchor">
            <InsightHeader
              kicker="Insight 2 of 4 · Museums & Exhibitions"
              headline={`${museums.total} museum visits across ${museums.cities.length} cities—including ${museums.specialExhibitsCount} special exhibitions.`}
              summary={
                <>
                  From London galleries to Prague castles and Ghent’s Gravensteen. Hover any month bar to preview the museums visited, or click to filter the table below.
                </>
              }
              accentColor="var(--chart-blue)"
              controls={
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.95rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  {museums.cities.map((c) => (
                    <span key={c.city} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ width: 7, height: 7, transform: 'rotate(45deg)', background: CITY_COLORS[c.city] ?? 'var(--chart-violet)', display: 'inline-block' }} />
                      {c.city} ({c.count})
                    </span>
                  ))}
                </div>
              }
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
                gap: '0.3rem',
                alignItems: 'end',
                minHeight: 112,
                paddingBottom: '0.75rem',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '1.25rem',
              }}
            >
              {museumByMonth.map((visits, idx) => {
                const monthNum = idx + 1;
                const isSelected = activeMuseumMonth === monthNum;
                const hasVisits = visits.length > 0;
                const payload = {
                  kicker: `${MONTH_FULL[idx]} 2026`,
                  title: `${visits.length} museum visit${visits.length === 1 ? '' : 's'}`,
                  subtitle: visits.map((v) => v.museum).join(' · '),
                  color: CITY_COLORS[visits[0]?.city] ?? 'var(--chart-gold)',
                  footer: 'Click month to filter table',
                };
                return (
                  <button
                    key={MONTH_FULL[idx]}
                    type="button"
                    disabled={!hasVisits}
                    onClick={() => setActiveMuseumMonth(isSelected ? null : monthNum)}
                    onMouseEnter={(e) => hasVisits && showTip(e, payload)}
                    onMouseMove={(e) => hasVisits && moveTip(e, payload)}
                    onMouseLeave={hideTip}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '0.25rem',
                      padding: '0.25rem 0.1rem 0.3rem',
                      border: 'none',
                      borderBottom: isSelected ? '2px solid var(--embroidery)' : '2px solid transparent',
                      background: 'transparent',
                      cursor: hasVisits ? 'pointer' : 'default',
                      opacity: activeMuseumMonth !== null && !isSelected ? 0.3 : 1,
                    }}
                  >
                    <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 700, color: hasVisits ? 'var(--ink-primary)' : 'transparent' }}>
                      {visits.length || '0'}
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 3, minHeight: 62, justifyContent: 'flex-start', alignItems: 'center', width: '100%' }}>
                      {visits.length === 0 ? (
                        <span style={{ width: '64%', height: 2, background: 'var(--border-subtle)' }} />
                      ) : (
                        visits.map((v, vi) => (
                          <span
                            key={`${v.museum}-${vi}`}
                            style={{
                              width: '72%',
                              height: 7,
                              background: CITY_COLORS[v.city] ?? 'var(--chart-violet)',
                            }}
                          />
                        ))
                      )}
                    </div>
                    <span style={{ fontSize: '0.82rem', fontWeight: isSelected ? 700 : 500, color: hasVisits ? 'var(--ink-primary)' : 'var(--ink-muted)' }}>
                      {MONTH_FULL[idx].slice(0, 3)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="section-bar">
              <div className="control-group">
                <button className={`toggle-btn ${museumFilter === 'all' ? 'active' : ''}`} onClick={() => setMuseumFilter('all')}>
                  All ({museums.total})
                </button>
                {museums.cities.map((c) => (
                  <button key={c.city} className={`toggle-btn ${museumFilter === c.city ? 'active' : ''}`} onClick={() => setMuseumFilter(c.city)}>
                    {c.city} ({c.count})
                  </button>
                ))}
                <button className={`toggle-btn ${museumFilter === 'exhibits' ? 'active' : ''}`} onClick={() => setMuseumFilter('exhibits')}>
                  Exhibitions ({museums.specialExhibitsCount})
                </button>
                {(museumFilter !== 'all' || activeMuseumMonth !== null) && (
                  <button
                    className="toggle-btn"
                    onClick={() => {
                      setMuseumFilter('all');
                      setActiveMuseumMonth(null);
                    }}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Museum</th>
                    <th>Exhibition</th>
                    <th>City</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMuseums.map((visit) => (
                    <tr key={`${visit.dateIso}-${visit.museum}`}>
                      <td className="mono" style={{ whiteSpace: 'nowrap', color: 'var(--ink-muted)' }}>{formatMuseumDate(visit)}</td>
                      <td style={{ fontWeight: 600 }}>{visit.museum}</td>
                      <td style={{ color: 'var(--ink-secondary)' }}>{visit.hasExhibit ? visit.exhibit : 'Permanent collection'}</td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--ink-secondary)' }}>{visit.city}</td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {visit.link && (
                          <a href={visit.link} target="_blank" rel="noreferrer" className="bare-link">
                            Link <ExternalLink size={11} />
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <BlackworkDivider variant="lattice" />

      {/* INSIGHT 3: TRAVEL & DAYS ABROAD */}
      <section id="moments-travel" className="bare-section section-anchor">
        <InsightHeader
          kicker="Insight 3 of 4 · Travel & Days Abroad"
          headline={`${data.travel.daysOutOfUk} days abroad across ${data.travel.countriesCount} countries—8 more days than 2025.`}
          summary={
            <>
              Logged carefully ahead of my UK citizenship application: <strong>{data.travel.trips.length} trips</strong> and <strong>{data.travel.weddingsAttended} weddings</strong> spanning the US, Ireland, Czech Republic, Spain, and Belgium. Hover any country stem for trip details.
            </>
          }
          accentColor="var(--chart-green)"
        />

        <div className="two-col" style={{ alignItems: 'start' }}>
          <div>
            <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
              <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                Days by Country
              </h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {countryDays.map(([country, info]) => {
                const payload = {
                  kicker: '2026 Travel',
                  title: country,
                  subtitle: info.trips.map((t) => t.cityOccasion).join(' · '),
                  color: 'var(--chart-blue)',
                  lines: [
                    { label: 'Total days', value: `${info.days}d (${Math.round((info.days / data.travel.daysOutOfUk) * 100)}%)` },
                    { label: 'Trips', value: `${info.trips.length}` },
                  ],
                };
                return (
                  <div
                    key={country}
                    className="bar-row"
                    style={{ gridTemplateColumns: '125px 1fr 42px', cursor: 'pointer' }}
                    onMouseEnter={(e) => showTip(e, payload)}
                    onMouseMove={(e) => moveTip(e, payload)}
                    onMouseLeave={hideTip}
                  >
                    <span style={{ fontWeight: 600 }}>{country}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${(info.days / maxCountryDays) * 100}%`, background: 'var(--chart-blue)' }}
                      />
                    </div>
                    <span className="mono" style={{ textAlign: 'right', color: 'var(--ink-secondary)' }}>
                      {info.days}d
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
              <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                Trips ({data.travel.trips.length})
              </h3>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Country</th>
                  <th>Trip</th>
                  <th>Dates</th>
                  <th style={{ textAlign: 'right' }}>Days</th>
                </tr>
              </thead>
              <tbody>
                {data.travel.trips.map((t, i) => (
                  <tr key={`${t.country}-${t.dateLeft}-${i}`}>
                    <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{t.country}</td>
                    <td style={{ color: 'var(--ink-secondary)' }}>{t.cityOccasion}</td>
                    <td className="mono" style={{ whiteSpace: 'nowrap', color: 'var(--ink-muted)' }}>
                      {t.dateLeft} → {t.dateBack.slice(5)}
                    </td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>{t.daysOut}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* INSIGHT 4: CAMERA ROLL (CAPTURING LIFE OFF-PHONE) */}
      {p.ready && (
        <>
          <BlackworkDivider variant="floret" />

          <section id="moments-photos" className="bare-section section-anchor">
            <InsightHeader
              kicker="Insight 4 of 4 · Camera Roll"
              headline={`${dedicatedPct}% of my ${p.summary.totalMedia.toLocaleString()} photos came off dedicated cameras instead of a phone.`}
              summary={
                <>
                  Carrying my Sony RX100 VII and a thrifted <strong>2007 FinePix Z10fd</strong> changed how I captured memories—peaking at <strong>{p.summary.busiestMonthCount?.toLocaleString() ?? 949} captures in {p.summary.busiestMonth}</strong>. Hover any month bar or camera stem to inspect the split.
                </>
              }
              accentColor="var(--chart-gold)"
              controls={
                <div className="control-group">
                  {(['all', 'phone', ...(hasSony ? (['sony'] as const) : []), 'digicam'] as const).map((mode) => (
                    <button
                      key={mode}
                      className={`toggle-btn ${cameraFilter === mode ? 'active' : ''}`}
                      onClick={() => setCameraFilter(mode)}
                    >
                      {mode === 'all' ? 'All' : mode === 'phone' ? 'Pixel' : mode === 'sony' ? 'Sony' : 'FinePix'}
                    </button>
                  ))}
                </div>
              }
            />

            <div style={{ width: '100%', overflowX: 'auto' }}>
              <svg viewBox="0 0 760 248" style={{ width: '100%', height: 'auto', minWidth: 540, display: 'block' }} role="img" aria-label="Monthly photos split by camera">
                <BlackworkStitchPatternDefs prefix="moments-photos-bar" />
                {[0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = 205 - frac * 170;
                  const val = Math.round(maxPhotoMonth * frac);
                  return (
                    <g key={frac}>
                      <line x1={48} x2={740} y1={y} y2={y} stroke="var(--grid-line)" strokeDasharray="2 4" />
                      <text x={40} y={y + 4} textAnchor="end" fontSize="12" fill="var(--ink-muted)">
                        {val}
                      </text>
                    </g>
                  );
                })}
                <text x={40} y={209} textAnchor="end" fontSize="12" fill="var(--ink-muted)">0</text>
                <EmbroideredBaseline x1={48} x2={740} y={205} />

                {photoMonthly.map((m, i) => {
                  const colW = 34;
                  const gap = (740 - 48) / 12;
                  const x = 48 + i * gap + (gap - colW) / 2;
                  const sonyVal = m.sony ?? 0;
                  const other = Math.max(0, m.total - m.phone - sonyVal - m.digicam);

                  const phoneH = cameraFilter === 'all' || cameraFilter === 'phone' ? (m.phone / maxPhotoMonth) * 170 : 0;
                  const sonyH = cameraFilter === 'all' || cameraFilter === 'sony' ? (sonyVal / maxPhotoMonth) * 170 : 0;
                  const otherH = cameraFilter === 'all' ? (other / maxPhotoMonth) * 170 : 0;
                  const digiH = cameraFilter === 'all' || cameraFilter === 'digicam' ? (m.digicam / maxPhotoMonth) * 170 : 0;

                  const totalBarH = phoneH + sonyH + otherH + digiH;
                  const yBase = 205;
                  const isHov = hoveredPhotoMonth === i;
                  const v = valOfPhoto(m);
                  const payload = {
                    kicker: 'Camera Roll EXIF',
                    title: `${m.month} 2026`,
                    subtitle: m.monthIndex === 9 ? 'Welcomed Odin in September' : undefined,
                    color: 'var(--chart-gold)',
                    lines: [
                      { label: 'Total captures', value: m.total.toLocaleString() },
                      { label: 'Pixel Phone', value: m.phone.toLocaleString(), color: 'var(--chart-blue)' },
                      ...(hasSony ? [{ label: 'Sony RX100 / a6700', value: sonyVal.toLocaleString(), color: 'var(--chart-green)' }] : []),
                      { label: '2007 FinePix', value: m.digicam.toLocaleString(), color: 'var(--chart-gold)' },
                    ],
                  };

                  return (
                    <g
                      key={m.month}
                      onMouseEnter={(e) => {
                        setHoveredPhotoMonth(i);
                        showTip(e, payload);
                      }}
                      onMouseMove={(e) => moveTip(e, payload)}
                      onMouseLeave={() => {
                        setHoveredPhotoMonth(null);
                        hideTip();
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect x={x - 5} y={24} width={colW + 10} height={181} fill={isHov ? 'var(--bg-subtle)' : 'transparent'} />
                      {phoneH > 0 && <rect x={x} y={yBase - phoneH} width={colW} height={phoneH} fill="var(--chart-blue)" fillOpacity={0.86} />}
                      {sonyH > 0 && <rect x={x} y={yBase - phoneH - sonyH} width={colW} height={sonyH} fill="var(--chart-green)" fillOpacity={0.88} />}
                      {otherH > 0 && <rect x={x} y={yBase - phoneH - sonyH - otherH} width={colW} height={otherH} fill="var(--chart-neutral)" fillOpacity={0.75} />}
                      {digiH > 0 && (
                        <rect
                          x={x}
                          y={yBase - phoneH - sonyH - otherH - digiH}
                          width={colW}
                          height={Math.max(3, digiH)}
                          fill="var(--chart-gold)"
                          fillOpacity={0.92}
                        />
                      )}
                      {totalBarH > 0 && (
                        <rect
                          x={x}
                          y={yBase - totalBarH}
                          width={colW}
                          height={totalBarH}
                          fill="url(#moments-photos-bar-lattice)"
                        />
                      )}

                      {v > 0 && (
                        <text
                          x={x + colW / 2}
                          y={yBase - totalBarH - 6}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="700"
                          fill="var(--ink-primary)"
                        >
                          {v}
                        </text>
                      )}

                      <text x={x + colW / 2} y={225} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--ink-secondary)">
                        {m.month.slice(0, 3)}
                      </text>
                      {m.monthIndex === 9 && (
                        <text x={x + colW / 2} y={242} textAnchor="middle" fontSize="11.5" fontStyle="italic" fontWeight="600" fill="var(--ink-primary)">
                          Odin
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.75rem', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              <div style={{ display: 'flex', gap: '1.1rem', flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-blue)' }} />
                  Pixel Phone
                </span>
                {hasSony && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-green)' }} />
                    Sony RX100 VII / a6700
                  </span>
                )}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-gold)' }} />
                  2007 FinePix Z10fd
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 7, height: 7, transform: 'rotate(45deg)', background: 'var(--chart-neutral)' }} />
                  Other
                </span>
              </div>
              <span style={{ color: 'var(--ink-muted)', fontStyle: 'italic' }}>
                Note: 2007 FinePix clock resets to Jan 1 on battery removal.
              </span>
            </div>

            <div style={{ marginTop: '2rem', maxWidth: 680 }}>
              <div className="section-bar" style={{ marginBottom: '0.85rem' }}>
                <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                  <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                  EXIF Camera Models
                </h3>
                <span className="page-meta">{p.summary.uniqueGpsClusters} GPS clusters</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {p.topCameras.slice(0, 8).map((c) => {
                  const isFinePix = /finepix|z10fd/i.test(c.camera);
                  const isSony = /sony|rx100|ilce/i.test(c.camera);
                  const col = isFinePix
                    ? 'var(--chart-gold)'
                    : isSony
                      ? 'var(--chart-green)'
                      : c.camera.includes('Unknown') || c.camera.includes('Web')
                        ? 'var(--chart-neutral)'
                        : 'var(--chart-blue)';
                  const share = ((c.count / Math.max(1, p.summary.totalMedia)) * 100).toFixed(1);
                  const payload = {
                    kicker: 'EXIF Camera',
                    title: c.camera,
                    color: col,
                    lines: [
                      { label: 'Captures', value: c.count.toLocaleString() },
                      { label: 'Share of roll', value: `${share}%` },
                    ],
                  };
                  return (
                    <div
                      key={c.camera}
                      className="bar-row"
                      style={{ gridTemplateColumns: '190px 1fr 64px', cursor: 'pointer' }}
                      onMouseEnter={(e) => showTip(e, payload)}
                      onMouseMove={(e) => moveTip(e, payload)}
                      onMouseLeave={hideTip}
                    >
                      <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.camera}>
                        {c.camera}
                      </span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${Math.max(3, (c.count / maxCamCount) * 100)}%`,
                            background: col,
                          }}
                        />
                      </div>
                      <span className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                        {c.count.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      )}

      <ChartTooltip tip={tip} />
    </div>
  );
}
