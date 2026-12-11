import { useMemo, useState } from 'react';
import { BookOpen, Search, Star } from 'lucide-react';
import type { BookItem, Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getSeriesEra(b: BookItem) {
  if (b.author === 'Robin Hobb') return { id: 'hobb', label: 'Robin Hobb Era', color: '#f47238' };
  if (b.author === 'Raven Kennedy') return { id: 'plated', label: 'Plated Prisoner', color: '#fb7185' };
  if (b.author === 'S.A. Chakraborty') return { id: 'daevabad', label: 'Daevabad Trilogy', color: '#f5b82e' };
  if (b.series) return { id: 'other-series', label: 'Other Series', color: '#60a5fa' };
  return { id: 'standalone', label: 'Standalones', color: '#34d399' };
}

function getGenreColor(g: string) {
  if (g === 'Fantasy') return '#f47238';
  if (g === 'History' || g === 'Historical Fiction') return '#f5b82e';
  if (g === 'Thriller' || g === 'Mystery' || g === 'Horror' || g === 'True Crime') return '#60a5fa';
  if (g === 'Contemporary' || g === 'Literary Fiction' || g === 'Romance') return '#fb7185';
  if (g === 'Science' || g === 'Science Fiction') return '#34d399';
  return '#c084fc';
}

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx: number, cy: number, rIn: number, rOut: number, startDeg: number, endDeg: number): string {
  const span = Math.max(0.5, endDeg - startDeg);
  const large = span > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, rOut, startDeg);
  const [x2, y2] = polar(cx, cy, rOut, startDeg + span);
  const [x3, y3] = polar(cx, cy, rIn, startDeg + span);
  const [x4, y4] = polar(cx, cy, rIn, startDeg);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOut} ${rOut} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rIn} ${rIn} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

export function BooksView({ data }: Props) {
  const [colorBy, setColorBy] = useState<'series' | 'genre' | 'goodreads'>('series');
  const [sbFilter, setSbFilter] = useState<{ kind: 'type' | 'genre'; value: string } | null>(null);
  const [divScope, setDivScope] = useState<'top' | 'all'>('top');
  const [query, setQuery] = useState('');

  const books = data.books;
  const chrono = useMemo(() => [...books.items].reverse(), [books.items]);
  const [selectedTitle, setSelectedTitle] = useState<string>(books.items[2]?.title ?? books.items[0]?.title ?? '');
  const selectedBook = useMemo(
    () => books.items.find((b) => b.title === selectedTitle) ?? books.items[0] ?? null,
    [books.items, selectedTitle]
  );

  const getSpineColor = (b: BookItem) => {
    if (colorBy === 'series') return getSeriesEra(b).color;
    if (colorBy === 'genre') return getGenreColor(b.genre);
    const delta = (b.myRating ?? 0) - b.avgRating;
    if (delta >= 0.35) return '#34d399';
    if (delta <= -0.35) return '#f87171';
    return '#7c746b';
  };

  const matchesFilter = (b: BookItem) => {
    if (!sbFilter) return true;
    return sbFilter.kind === 'type' ? b.type === sbFilter.value : b.genre === sbFilter.value;
  };

  // Shelf layout geometry
  const shelf = useMemo(() => {
    const BSW = 920;
    const BSPL = 16;
    const BSPR = 16;
    const SHELF_Y = 204;
    const usableW = BSW - BSPL - BSPR;
    const gap = 2.6;
    const totalP = Math.max(1, books.totalPages);
    const pxPerPage = (usableW - gap * Math.max(0, chrono.length - 1)) / totalP;

    let x = BSPL;
    const monthRanges: Record<number, { start: number; end: number }> = {};
    const spines: { book: BookItem; x: number; w: number; h: number }[] = [];
    for (const b of chrono) {
      const w = Math.max(7.5, b.pages * pxPerPage);
      const h = b.myRating === 5 ? 148 : b.myRating === 4 ? 122 : b.myRating === 3 ? 98 : 76;
      const m = Number(b.dateRead.slice(5, 7)) - 1;
      if (m >= 0 && m <= 11) {
        if (!monthRanges[m]) monthRanges[m] = { start: x, end: x + w };
        else monthRanges[m].end = x + w;
      }
      spines.push({ book: b, x, w, h });
      x += w + gap;
    }
    return { BSW, BSPL, SHELF_Y, usableW, spines, monthRanges };
  }, [chrono, books.totalPages]);

  // Cumulative Page Mountain geometry
  const mountain = useMemo(() => {
    const mPages = Array(12).fill(0) as number[];
    for (const b of chrono) {
      const m = Number(b.dateRead.slice(5, 7)) - 1;
      if (m >= 0 && m <= 11) mPages[m] += b.pages;
    }
    const cum: number[] = [];
    let run = 0;
    for (let i = 0; i < 11; i++) {
      run += mPages[i];
      cum.push(run);
    }
    const MW = 520, MH = 246, MPL = 54, MPR = 20, MPT = 24, MPB = 34;
    const mcw = MW - MPL - MPR, mch = MH - MPT - MPB;
    const maxP = 23500;
    const mx = (i: number) => MPL + (i / 11) * mcw;
    const my = (p: number) => MPT + mch - (p / maxP) * mch;
    const pts = cum.map((p, i) => [mx(i), my(p)] as [number, number]);

    let area = `M ${mx(0)} ${my(0)} L ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    let line = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const midX = (x0 + x1) / 2;
      const seg = ` C ${midX.toFixed(1)} ${y0.toFixed(1)}, ${midX.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      area += seg;
      line += seg;
    }
    area += ` L ${pts[pts.length - 1][0].toFixed(1)} ${my(0)} Z`;
    return { MW, MH, MPL, MPR, pts, cum, area, line, mx, my };
  }, [chrono]);

  // Sunburst geometry
  const sunburst = useMemo(() => {
    const CX = 115, CY = 115;
    const total = Math.max(1, books.items.length);
    const groups = [
      { type: 'Fiction', list: books.items.filter((b) => b.type === 'Fiction'), color: '#f47238' },
      { type: 'Non-fiction', list: books.items.filter((b) => b.type !== 'Fiction'), color: '#60a5fa' },
    ];
    let start = 0;
    const inner: { type: string; count: number; color: string; d: string }[] = [];
    const outer: { genre: string; type: string; count: number; color: string; d: string }[] = [];
    for (const grp of groups) {
      const span = (grp.list.length / total) * 360;
      inner.push({ type: grp.type, count: grp.list.length, color: grp.color, d: arcPath(CX, CY, 44, 72, start + 0.8, start + span - 0.8) });
      const subMap: Record<string, number> = {};
      for (const b of grp.list) subMap[b.genre] = (subMap[b.genre] ?? 0) + 1;
      let subStart = start;
      for (const [genre, count] of Object.entries(subMap).sort((a, b) => b[1] - a[1])) {
        const gSpan = (count / total) * 360;
        outer.push({
          genre,
          type: grp.type,
          count,
          color: getGenreColor(genre),
          d: arcPath(CX, CY, 76, 106, subStart + 0.8, subStart + gSpan - 0.8),
        });
        subStart += gSpan;
      }
      start += span;
    }
    return { CX, CY, inner, outer };
  }, [books.items]);

  // Divergence Lollipop items
  const divBooks = useMemo(() => {
    const enriched = books.items.map((b) => ({
      ...b,
      delta: Number(((b.myRating ?? 0) - b.avgRating).toFixed(2)),
    }));
    const subset =
      divScope === 'top'
        ? [...enriched].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 14)
        : enriched;
    return subset.sort((a, b) => b.delta - a.delta);
  }, [books.items, divScope]);

  const filteredTable = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.items.filter((b) => {
      if (sbFilter) {
        const ok = sbFilter.kind === 'type' ? b.type === sbFilter.value : b.genre === sbFilter.value;
        if (!ok) return false;
      }
      if (!q) return true;
      return b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.genre.toLowerCase().includes(q);
    });
  }, [books.items, query, sbFilter]);

  const pct = Math.min(100, Math.round((books.ytdCount / books.goal) * 100));

  return (
    <div>
      <div className="section-header">
        <div>
          <p className="eyebrow">Goodreads · {books.ytdCount} of {books.goal} Books · {books.totalPages.toLocaleString()} Pages</p>
          <h1 className="section-title">Books Lab</h1>
          <p className="lead-copy" style={{ marginTop: '0.3rem' }}>
            Already passed 2024 (19,406p) and 2025's record (21,227p) — averaging {books.items.length ? Math.round(books.totalPages / books.items.length) : 0} pages per book ({pct}% toward 50).
          </p>
        </div>
      </div>

      {/* VIZ 1: Proportional Bookshelf Spine Timeline */}
      {books.csvLoaded && selectedBook && (
        <section className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>The 2026 Bookshelf — {books.items.length} Spines, {books.totalPages.toLocaleString()} Pages</h2>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                Width = page count · Height = your rating · Gold bookmarks = 5★ favorites. Click any spine to pull it off the shelf.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {([
                ['series', 'Series Eras'],
                ['genre', 'Genre'],
                ['goodreads', 'vs. Goodreads'],
              ] as const).map(([id, lbl]) => (
                <button
                  key={id}
                  className={`filter-chip ${colorBy === id ? 'active' : ''}`}
                  style={{ padding: '0.32rem 0.72rem', fontSize: '0.78rem' }}
                  onClick={() => setColorBy(id)}
                >
                  {lbl}
                </button>
              ))}
              {sbFilter && (
                <button
                  className="filter-chip"
                  style={{ padding: '0.32rem 0.72rem', fontSize: '0.78rem', background: 'var(--accent-ochre-soft)', color: 'var(--accent-ochre)' }}
                  onClick={() => setSbFilter(null)}
                >
                  Filter: {sbFilter.value} ✕
                </button>
              )}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <svg viewBox={`0 0 ${shelf.BSW} 250`} style={{ width: '100%', minWidth: 680, height: 'auto' }}>
              {shelf.spines.map(({ book, x, w, h }) => {
                const isSel = book.title === selectedBook.title;
                const inFilter = matchesFilter(book);
                const lift = isSel ? 16 : 0;
                const y = shelf.SHELF_Y - h - lift;
                const fill = getSpineColor(book);
                return (
                  <g
                    key={`${book.title}-${book.dateRead}`}
                    style={{ cursor: 'pointer' }}
                    opacity={!inFilter ? 0.16 : isSel ? 1 : 0.88}
                    onClick={() => setSelectedTitle(book.title)}
                  >
                    {book.myRating === 5 && inFilter && (
                      <path
                        d={`M ${x + w / 2 - 4} ${y - 11} L ${x + w / 2 + 4} ${y - 11} L ${x + w / 2 + 4} ${y + 2} L ${x + w / 2} ${y - 3} L ${x + w / 2 - 4} ${y + 2} Z`}
                        fill="#f5b82e"
                      />
                    )}
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx={2.5}
                      fill={fill}
                      stroke={isSel ? 'var(--ink-primary)' : 'var(--bg-card)'}
                      strokeWidth={isSel ? 2.4 : 0.9}
                    />
                    <line x1={x + 2} y1={y + 12} x2={x + w - 2} y2={y + 12} stroke="var(--bg-card)" strokeOpacity={0.35} strokeWidth={1.2} />
                    <line x1={x + 2} y1={y + h - 12} x2={x + w - 2} y2={y + h - 12} stroke="var(--bg-card)" strokeOpacity={0.35} strokeWidth={1.2} />
                  </g>
                );
              })}
              <rect x={shelf.BSPL - 4} y={shelf.SHELF_Y} width={shelf.usableW + 8} height={8} rx={3} fill="rgba(245,240,230,0.18)" />
              {Object.entries(shelf.monthRanges).map(([mi, rng]) => (
                <g key={mi}>
                  <line x1={rng.start} y1={shelf.SHELF_Y + 8} x2={rng.start} y2={shelf.SHELF_Y + 15} stroke="var(--ink-muted)" strokeOpacity={0.5} />
                  <text x={(rng.start + rng.end) / 2} y={shelf.SHELF_Y + 28} textAnchor="middle" fill="var(--ink-muted)" fontSize={12} fontWeight={700}>
                    {MONTHS[Number(mi)]}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* Pulled-from-shelf Inspector */}
          <div className="card-tinted" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                PULLED FROM SHELF · {selectedBook.dateRead} · {selectedBook.genre} ({selectedBook.type})
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: '0.15rem' }}>{selectedBook.title}</div>
              <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                {selectedBook.author} · {selectedBook.series ? 'Series' : 'Standalone'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'baseline' }}>
              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>Length</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{selectedBook.pages.toLocaleString()}p</div>
              </div>
              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>You vs. Goodreads</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {selectedBook.myRating ?? '—'}★ <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', fontWeight: 600 }}>/ {selectedBook.avgRating.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* VIZ 2: Cumulative Page Mountain + Linked Two-Ring Genre Sunburst */}
      {books.csvLoaded && (
        <div className="two-col" style={{ marginBottom: '1.5rem' }}>
          <section className="card">
            <p className="eyebrow">3-Year Page Record</p>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.35rem' }}>Cumulative Page Mountain</h2>
            <p style={{ margin: '0 0 0.9rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              Passed 2024 (19,406p) in Oct and broke 2025's record (21,227p) in Nov.
            </p>
            <div style={{ overflowX: 'auto' }}>
              <svg viewBox={`0 0 ${mountain.MW} ${mountain.MH}`} style={{ width: '100%', minWidth: 400, height: 'auto' }}>
                <defs>
                  <linearGradient id="reactPageGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f47238" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#f47238" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {[0, 5000, 10000, 15000, 20000].map((p) => {
                  const y = mountain.my(p);
                  return (
                    <g key={p}>
                      <line x1={mountain.MPL} y1={y} x2={mountain.MW - mountain.MPR} y2={y} stroke="rgba(245,240,230,0.12)" strokeDasharray="3 4" />
                      <text x={mountain.MPL - 8} y={y + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={12} fontWeight={600}>
                        {p === 0 ? '0' : `${p / 1000}k`}
                      </text>
                    </g>
                  );
                })}
                {MONTHS.map((m, i) => (
                  <text key={m} x={mountain.mx(i)} y={mountain.MH - 10} textAnchor="middle" fill="var(--ink-muted)" fontSize={12} fontWeight={600}>
                    {m.slice(0, 1)}
                  </text>
                ))}
                <line x1={mountain.MPL} y1={mountain.my(19406)} x2={mountain.MW - mountain.MPR} y2={mountain.my(19406)} stroke="var(--ink-muted)" strokeDasharray="5 4" />
                <text x={mountain.MPL + 6} y={mountain.my(19406) + 14} fill="var(--ink-muted)" fontSize={11} fontWeight={600}>2024: 19,406p</text>
                <line x1={mountain.MPL} y1={mountain.my(21227)} x2={mountain.MW - mountain.MPR} y2={mountain.my(21227)} stroke="#34d399" strokeWidth={1.5} strokeDasharray="5 4" />
                <text x={mountain.MPL + 6} y={mountain.my(21227) - 6} fill="#34d399" fontSize={11} fontWeight={700}>2025 record: 21,227p (beaten!)</text>
                <path d={mountain.area} fill="url(#reactPageGrad)" />
                <path d={mountain.line} fill="none" stroke="#f47238" strokeWidth={3} strokeLinecap="round" />
                {mountain.pts.map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r={i === 10 ? 5.5 : 4} fill={i === 10 ? '#34d399' : '#f47238'} stroke="var(--bg-card)" strokeWidth={2} />
                ))}
              </svg>
            </div>
          </section>

          <section className="card">
            <p className="eyebrow">Linked Filter</p>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.35rem' }}>Nested Genre Sunburst</h2>
            <p style={{ margin: '0 0 0.9rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              Click any inner (Fiction / Non-fiction) or outer genre arc to filter the bookshelf above.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
              <svg viewBox="0 0 230 230" style={{ width: 200, height: 200, flexShrink: 0 }}>
                {sunburst.inner.map((arc) => {
                  const active = !sbFilter || (sbFilter.kind === 'type' && sbFilter.value === arc.type);
                  return (
                    <path
                      key={arc.type}
                      d={arc.d}
                      fill={arc.color}
                      opacity={active ? 0.9 : 0.22}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSbFilter(sbFilter?.kind === 'type' && sbFilter.value === arc.type ? null : { kind: 'type', value: arc.type })}
                    />
                  );
                })}
                {sunburst.outer.map((arc) => {
                  const active =
                    !sbFilter ||
                    (sbFilter.kind === 'type' && sbFilter.value === arc.type) ||
                    (sbFilter.kind === 'genre' && sbFilter.value === arc.genre);
                  return (
                    <path
                      key={`${arc.type}-${arc.genre}`}
                      d={arc.d}
                      fill={arc.color}
                      opacity={active ? 0.88 : 0.18}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSbFilter(sbFilter?.kind === 'genre' && sbFilter.value === arc.genre ? null : { kind: 'genre', value: arc.genre })}
                    />
                  );
                })}
                <text x={sunburst.CX} y={sunburst.CY - 2} textAnchor="middle" fill="var(--ink-primary)" fontSize={22} fontWeight={800}>
                  {books.items.filter(matchesFilter).length}
                </text>
                <text x={sunburst.CX} y={sunburst.CY + 16} textAnchor="middle" fill="var(--ink-muted)" fontSize={12} fontWeight={600}>
                  {sbFilter ? sbFilter.value : 'All Books'}
                </text>
              </svg>
              <div style={{ flex: '1 1 160px', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                {sunburst.outer.slice(0, 7).map((o) => (
                  <button
                    key={`${o.type}-${o.genre}`}
                    onClick={() => setSbFilter(sbFilter?.kind === 'genre' && sbFilter.value === o.genre ? null : { kind: 'genre', value: o.genre })}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '0.3rem 0.5rem',
                      borderRadius: 6,
                      border: 'none',
                      background: sbFilter?.value === o.genre ? 'var(--bg-muted)' : 'transparent',
                      fontSize: '0.82rem',
                      fontWeight: sbFilter?.value === o.genre ? 700 : 500,
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: o.color, display: 'inline-block' }} />
                      {o.genre}
                    </span>
                    <span style={{ color: 'var(--ink-secondary)' }}>{o.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* VIZ 3: Me vs. Goodreads Crowd Divergence Lollipop */}
      {books.csvLoaded && (
        <section className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
            <div>
              <p className="eyebrow" style={{ marginBottom: '0.15rem' }}>Hot Takes</p>
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Me vs. The Goodreads Crowd — Rating Divergence</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button className={`filter-chip ${divScope === 'top' ? 'active' : ''}`} style={{ padding: '0.32rem 0.72rem', fontSize: '0.78rem' }} onClick={() => setDivScope('top')}>
                Top 14 Takes
              </button>
              <button className={`filter-chip ${divScope === 'all' ? 'active' : ''}`} style={{ padding: '0.32rem 0.72rem', fontSize: '0.78rem' }} onClick={() => setDivScope('all')}>
                All {books.items.length} Books
              </button>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <svg viewBox={`0 0 840 ${26 + divBooks.length * 26 + 16}`} style={{ width: '100%', minWidth: 580, height: 'auto' }}>
              {(() => {
                const DPL = 248, DPR = 64, dcw = 840 - DPL - DPR;
                const dx = (v: number) => DPL + ((v + 2.0) / 3.6) * dcw;
                const zeroX = dx(0);
                return (
                  <>
                    <line x1={zeroX} y1={20} x2={zeroX} y2={26 + divBooks.length * 26} stroke="rgba(245,240,230,0.30)" strokeWidth={1.4} />
                    <text x={dx(-1.4)} y={15} textAnchor="middle" fill="#f87171" fontSize={12} fontWeight={700}>← Tougher than Goodreads</text>
                    <text x={zeroX} y={15} textAnchor="middle" fill="var(--ink-muted)" fontSize={12} fontWeight={600}>0</text>
                    <text x={dx(0.9)} y={15} textAnchor="middle" fill="#34d399" fontSize={12} fontWeight={700}>Loved more →</text>
                    {divBooks.map((b, idx) => {
                      const y = 26 + idx * 26 + 13;
                      const xEnd = dx(b.delta);
                      const col = b.delta >= 0 ? '#34d399' : '#f87171';
                      const isSel = selectedBook?.title === b.title;
                      const label = b.title.length > 31 ? `${b.title.slice(0, 30)}…` : b.title;
                      return (
                        <g key={`${b.title}-${idx}`} style={{ cursor: 'pointer' }} onClick={() => setSelectedTitle(b.title)}>
                          {isSel && <rect x={4} y={y - 12} width={832} height={24} rx={5} fill="var(--bg-muted)" />}
                          <text x={DPL - 12} y={y + 4} textAnchor="end" fill={isSel ? 'var(--ink-primary)' : 'var(--ink-secondary)'} fontSize={12} fontWeight={isSel ? 700 : 500}>
                            {label}
                          </text>
                          <line x1={zeroX} y1={y} x2={xEnd} y2={y} stroke={col} strokeWidth={isSel ? 3.5 : 2.3} strokeLinecap="round" />
                          <circle cx={xEnd} cy={y} r={isSel ? 6 : 4.8} fill={col} stroke="var(--bg-card)" strokeWidth={1.5} />
                          <text x={b.delta >= 0 ? xEnd + 9 : xEnd - 9} y={y + 4} textAnchor={b.delta >= 0 ? 'start' : 'end'} fill={col} fontSize={12} fontWeight={700}>
                            {b.delta >= 0 ? '+' : ''}{b.delta.toFixed(2)}★
                          </text>
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>
          </div>
        </section>
      )}

      {/* Searchable Shelf Table */}
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: '0.15rem' }}><BookOpen size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />Full Catalog</p>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{filteredTable.length} of {books.items.length} Books</h2>
          </div>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, author, genre..."
              style={{
                padding: '0.42rem 0.75rem 0.42rem 1.9rem',
                border: '1px solid var(--border-subtle)',
                borderRadius: '999px',
                background: 'var(--bg-paper)',
                fontSize: '0.82rem',
              }}
            />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Date Read</th>
                <th>Pages</th>
                <th>Genre</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {filteredTable.map((b, i) => (
                <tr key={`${b.title}-${i}`} style={{ cursor: 'pointer' }} onClick={() => setSelectedTitle(b.title)}>
                  <td style={{ fontWeight: 600 }}>{b.title}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{b.author}</td>
                  <td className="mono" style={{ fontSize: '0.78rem', whiteSpace: 'nowrap', color: 'var(--ink-muted)' }}>{b.dateRead}</td>
                  <td className="mono">{b.pages.toLocaleString()}</td>
                  <td style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>{b.genre}</td>
                  <td className="mono">
                    {b.myRating ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Star size={12} fill="var(--accent-ochre)" color="var(--accent-ochre)" /> {b.myRating}
                      </span>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
