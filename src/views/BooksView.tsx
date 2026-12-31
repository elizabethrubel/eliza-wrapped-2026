import { useMemo, useState } from 'react';
import {
  BlackworkDiamond,
  EmbroideredBaseline,
  FlorilegiumFloret,
} from '../components/BlackworkChartPrimitives';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import { ChartTooltip, InsightHeader } from '../components/ChartTooltip';
import { useChartTooltip } from '../components/useChartTooltip';
import type { BookItem, Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getSeriesEra(b: BookItem) {
  if (b.author === 'Robin Hobb') return { id: 'hobb', label: 'Robin Hobb', color: 'var(--chart-orange)' };
  if (b.author === 'Raven Kennedy') return { id: 'plated', label: 'Plated Prisoner', color: 'var(--chart-rose)' };
  if (b.author === 'S.A. Chakraborty') return { id: 'daevabad', label: 'Daevabad', color: 'var(--chart-gold)' };
  if (b.series) return { id: 'other-series', label: 'Other Series', color: 'var(--chart-blue)' };
  return { id: 'standalone', label: 'Standalone', color: 'var(--chart-green)' };
}

function getGenreColor(g: string) {
  if (g === 'Fantasy') return 'var(--chart-orange)';
  if (g === 'History' || g === 'Historical Fiction') return 'var(--chart-gold)';
  if (g === 'Thriller' || g === 'Mystery' || g === 'Horror' || g === 'True Crime') return 'var(--chart-blue)';
  if (g === 'Contemporary' || g === 'Literary Fiction' || g === 'Romance') return 'var(--chart-rose)';
  if (g === 'Science' || g === 'Science Fiction') return 'var(--chart-green)';
  return 'var(--chart-violet)';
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

function shortSpineTitle(title: string, maxChars: number): string {
  // Strip verbose subtitle after colon or parentheses for clean spine typography
  const clean = title.replace(/\s*\([^)]*\)\s*/g, '').split(':')[0].trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(4, maxChars - 1)).trimEnd()}…`;
}

interface ShelfBook {
  book: BookItem;
  x: number;
  w: number;
  h: number;
}

interface ShelfRow {
  id: string;
  label: string;
  spines: ShelfBook[];
  monthRanges: Record<number, { start: number; end: number }>;
}

export function BooksView({ data }: Props) {
  const [colorBy, setColorBy] = useState<'series' | 'genre' | 'goodreads'>('series');
  const [sbFilter, setSbFilter] = useState<{ kind: 'type' | 'genre'; value: string } | null>(null);
  const [divScope, setDivScope] = useState<'top' | 'all'>('top');
  const [query, setQuery] = useState('');
  const [hoveredBookTitle, setHoveredBookTitle] = useState<string | null>(null);
  const { tip, showTip, moveTip, hideTip } = useChartTooltip();

  const books = data.books;
  const chrono = useMemo(() => [...books.items].reverse(), [books.items]);
  const [selectedTitle, setSelectedTitle] = useState<string>(books.items[2]?.title ?? books.items[0]?.title ?? '');
  const selectedBook = useMemo(
    () => books.items.find((b) => b.title === selectedTitle) ?? books.items[0] ?? null,
    [books.items, selectedTitle],
  );

  const getSpineColor = (b: BookItem) => {
    if (colorBy === 'series') return getSeriesEra(b).color;
    if (colorBy === 'genre') return getGenreColor(b.genre);
    const delta = (b.myRating ?? 0) - b.avgRating;
    if (delta >= 0.35) return 'var(--chart-green)';
    if (delta <= -0.35) return 'var(--chart-red)';
    return 'var(--chart-neutral)';
  };

  const matchesFilter = (b: BookItem) => {
    if (!sbFilter) return true;
    return sbFilter.kind === 'type' ? b.type === sbFilter.value : b.genre === sbFilter.value;
  };

  // Split into two realistic library shelves (~25 books each) so every book spine has room for its title
  const shelves = useMemo(() => {
    const BSW = 940;
    const BSPL = 16;
    const BSPR = 16;
    const SHELF_Y = 212;
    const usableW = BSW - BSPL - BSPR;
    const gap = 3.5;

    const mid = Math.ceil(chrono.length / 2);
    const chunks = [
      { id: 'shelf-1', label: 'Shelf I · First Half of 2026', items: chrono.slice(0, mid) },
      { id: 'shelf-2', label: 'Shelf II · Second Half of 2026', items: chrono.slice(mid) },
    ];

    const rows: ShelfRow[] = chunks.map((chunk) => {
      const weights = chunk.items.map((b) => Math.max(240, Math.min(920, b.pages)));
      const totalW = Math.max(1, weights.reduce((a, b) => a + b, 0));
      const pxPerUnit = (usableW - gap * Math.max(0, chunk.items.length - 1)) / totalW;

      let x = BSPL;
      const monthRanges: Record<number, { start: number; end: number }> = {};
      const spines: ShelfBook[] = [];

      chunk.items.forEach((b, idx) => {
        const w = Math.max(21, weights[idx] * pxPerUnit);
        // Subtle natural clothbound height variation keyed to rating + page length
        const pageLift = Math.min(18, Math.round((b.pages - 250) / 40));
        const baseH = b.myRating === 5 ? 168 : b.myRating === 4 ? 150 : b.myRating === 3 ? 134 : 118;
        const h = Math.max(114, Math.min(186, baseH + Math.max(-6, pageLift)));
        const m = Number(b.dateRead.slice(5, 7)) - 1;
        if (m >= 0 && m <= 11) {
          if (!monthRanges[m]) monthRanges[m] = { start: x, end: x + w };
          else monthRanges[m].end = x + w;
        }
        spines.push({ book: b, x, w, h });
        x += w + gap;
      });

      return { id: chunk.id, label: chunk.label, spines, monthRanges };
    });

    return { BSW, BSPL, SHELF_Y, usableW, rows };
  }, [chrono]);

  const mountain = useMemo(() => {
    const mPages = Array(12).fill(0) as number[];
    const mBooks = Array(12).fill(0) as number[];
    for (const b of chrono) {
      const m = Number(b.dateRead.slice(5, 7)) - 1;
      if (m >= 0 && m <= 11) {
        mPages[m] += b.pages;
        mBooks[m] += 1;
      }
    }
    const cum: number[] = [];
    let run = 0;
    const lastActiveMonth = Math.max(10, mPages.reduce((acc, v, idx) => (v > 0 ? idx : acc), 10));
    for (let i = 0; i <= lastActiveMonth; i++) {
      run += mPages[i];
      cum.push(run);
    }
    const MW = 520;
    const MH = 246;
    const MPL = 54;
    const MPR = 20;
    const MPT = 24;
    const MPB = 34;
    const mcw = MW - MPL - MPR;
    const mch = MH - MPT - MPB;
    const maxP = Math.max(24500, run + 1000);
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
    return { MW, MH, MPL, MPR, pts, cum, mPages, mBooks, area, line, mx, my };
  }, [chrono]);

  const sunburst = useMemo(() => {
    const CX = 115;
    const CY = 115;
    const total = Math.max(1, books.items.length);
    const groups = [
      { type: 'Fiction', list: books.items.filter((b) => b.type === 'Fiction'), color: 'var(--chart-orange)' },
      { type: 'Non-fiction', list: books.items.filter((b) => b.type !== 'Fiction'), color: 'var(--chart-blue)' },
    ];
    let start = 0;
    const inner: { type: string; count: number; pages: number; color: string; d: string }[] = [];
    const outer: { genre: string; type: string; count: number; pages: number; color: string; d: string }[] = [];
    for (const grp of groups) {
      const span = (grp.list.length / total) * 360;
      inner.push({
        type: grp.type,
        count: grp.list.length,
        pages: grp.list.reduce((a, b) => a + b.pages, 0),
        color: grp.color,
        d: arcPath(CX, CY, 44, 72, start + 0.8, start + span - 0.8),
      });
      const subMap: Record<string, { count: number; pages: number }> = {};
      for (const b of grp.list) {
        if (!subMap[b.genre]) subMap[b.genre] = { count: 0, pages: 0 };
        subMap[b.genre].count += 1;
        subMap[b.genre].pages += b.pages;
      }
      let subStart = start;
      for (const [genre, info] of Object.entries(subMap).sort((a, b) => b[1].count - a[1].count)) {
        const gSpan = (info.count / total) * 360;
        outer.push({
          genre,
          type: grp.type,
          count: info.count,
          pages: info.pages,
          color: getGenreColor(genre),
          d: arcPath(CX, CY, 76, 106, subStart + 0.8, subStart + gSpan - 0.8),
        });
        subStart += gSpan;
      }
      start += span;
    }
    return { CX, CY, inner, outer };
  }, [books.items]);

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

  const avgPages = books.items.length ? Math.round(books.totalPages / books.items.length) : 0;
  const fiveStarCount = useMemo(() => books.items.filter((b) => b.myRating === 5).length, [books.items]);
  const fantasyCount = useMemo(() => books.items.filter((b) => b.genre === 'Fantasy').length, [books.items]);
  const fictionPct = books.items.length
    ? Math.round((books.items.filter((b) => b.type === 'Fiction').length / books.items.length) * 100)
    : 0;

  return (
    <div>
      <BlackworkPageHeader
        title="Books"
        meta={`${books.ytdCount}/${books.goal} · ${books.totalPages.toLocaleString()} pages · ${avgPages} avg/book`}
      />

      {books.csvLoaded && selectedBook && (
        <section className="bare-section bare-section-first">
          <InsightHeader
            kicker="Insight 1 of 3 · 2026 Library"
            headline={`${books.ytdCount} books and ${books.totalPages.toLocaleString()} pages—beating both 2024 and 2025.`}
            summary={
              <>
                With an average of <strong>{avgPages} pages per book</strong> and <strong>{fiveStarCount} five-star reads</strong> (marked with gilt spine bands), 2026 became my biggest reading year yet. Width scales with page count and height with rating—hover any spine to inspect.
              </>
            }
            accentColor="var(--chart-gold)"
            controls={
              <div className="control-group">
                {([
                  ['series', 'Series'],
                  ['genre', 'Genre'],
                  ['goodreads', 'vs. Goodreads'],
                ] as const).map(([id, lbl]) => (
                  <button
                    key={id}
                    className={`toggle-btn ${colorBy === id ? 'active' : ''}`}
                    onClick={() => setColorBy(id)}
                  >
                    {lbl}
                  </button>
                ))}
                {sbFilter && (
                  <button className="toggle-btn active" onClick={() => setSbFilter(null)}>
                    {sbFilter.value} ×
                  </button>
                )}
              </div>
            }
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {shelves.rows.map((row) => (
              <div key={row.id} style={{ overflowX: 'auto' }}>
                <div style={{ fontSize: '0.78rem', fontStyle: 'italic', color: 'var(--ink-muted)', marginBottom: '0.2rem' }}>
                  {row.label}
                </div>
                <svg
                  viewBox={`0 0 ${shelves.BSW} 248`}
                  style={{ width: '100%', minWidth: 700, height: 'auto', display: 'block' }}
                  role="img"
                  aria-label={row.label}
                >
                  <defs>
                    {/* Subtle cylindrical clothbound spine shading */}
                    <linearGradient id={`spine-sheen-${row.id}`} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#000000" stopOpacity="0.24" />
                      <stop offset="22%" stopColor="#ffffff" stopOpacity="0.16" />
                      <stop offset="55%" stopColor="#ffffff" stopOpacity="0.02" />
                      <stop offset="86%" stopColor="#000000" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
                    </linearGradient>
                  </defs>

                  {row.spines.map(({ book, x, w, h }) => {
                    const isSel = book.title === selectedBook.title;
                    const isHov = hoveredBookTitle === book.title;
                    const inFilter = matchesFilter(book);
                    const lift = isSel ? 13 : isHov ? 8 : 0;
                    const y = shelves.SHELF_Y - h - lift;
                    const fill = getSpineColor(book);
                    const delta = Number(((book.myRating ?? 0) - book.avgRating).toFixed(2));
                    const showTitle = w >= 18;
                    const fontSize = w >= 34 ? 11.2 : w >= 26 ? 10.2 : 9.2;
                    const maxChars = Math.floor((h - 38) / (fontSize * 0.56));
                    const spineText = shortSpineTitle(book.title, Math.max(8, maxChars));

                    const payload = {
                      kicker: `${book.dateRead} · ${book.genre}`,
                      title: book.title,
                      subtitle: book.author,
                      color: fill,
                      lines: [
                        { label: 'Length', value: `${book.pages.toLocaleString()} pages` },
                        { label: 'My rating', value: book.myRating ? `${book.myRating}★` : '—' },
                        {
                          label: 'vs. Goodreads',
                          value: `${book.avgRating.toFixed(2)} (${delta >= 0 ? '+' : ''}${delta.toFixed(2)})`,
                        },
                      ],
                      footer: 'Click spine to pin below',
                    };

                    return (
                      <g
                        key={`${book.title}-${book.dateRead}`}
                        style={{ cursor: 'pointer', transition: 'opacity 0.16s ease' }}
                        opacity={!inFilter ? 0.14 : isSel || isHov ? 1 : 0.94}
                        onClick={() => setSelectedTitle(book.title)}
                        onMouseEnter={(e) => {
                          setHoveredBookTitle(book.title);
                          showTip(e, payload);
                        }}
                        onMouseMove={(e) => moveTip(e, payload)}
                        onMouseLeave={() => {
                          setHoveredBookTitle(null);
                          hideTip();
                        }}
                      >
                        {/* Subtle cream page-block top sliver on lifted/selected book */}
                        {(isSel || isHov) && (
                          <path
                            d={`M ${x + 1} ${y} L ${x + 4} ${y - 4} L ${x + w - 1} ${y - 4} L ${x + w - 1} ${y} Z`}
                            fill="var(--bg-paper)"
                            stroke="var(--border-subtle)"
                            strokeWidth={0.7}
                          />
                        )}

                        {/* Five-star gilt diamond bookmark above spine */}
                        {book.myRating === 5 && inFilter && (
                          <BlackworkDiamond
                            cx={x + w / 2}
                            cy={y - (isSel || isHov ? 11 : 7)}
                            color="var(--chart-gold)"
                            size={3.5}
                            filled
                          />
                        )}

                        {/* Base dyed cloth/leather book spine */}
                        <rect
                          x={x}
                          y={y}
                          width={w}
                          height={h}
                          rx={1.5}
                          fill={fill}
                        />
                        {/* 3D cylindrical spine sheen & shadow */}
                        <rect
                          x={x}
                          y={y}
                          width={w}
                          height={h}
                          rx={1.5}
                          fill={`url(#spine-sheen-${row.id})`}
                          stroke={isSel ? 'var(--ink-primary)' : 'rgba(20, 17, 13, 0.25)'}
                          strokeWidth={isSel ? 1.7 : 0.65}
                        />

                        {/* Tooled horizontal head & tail spine bands */}
                        <line
                          x1={x + 1.5}
                          y1={y + 10}
                          x2={x + w - 1.5}
                          y2={y + 10}
                          stroke={book.myRating === 5 ? 'var(--chart-gold)' : 'rgba(250, 245, 235, 0.36)'}
                          strokeWidth={book.myRating === 5 ? 1.35 : 0.8}
                        />
                        {book.myRating === 5 && (
                          <line
                            x1={x + 1.5}
                            y1={y + 13.5}
                            x2={x + w - 1.5}
                            y2={y + 13.5}
                            stroke="var(--chart-gold)"
                            strokeWidth={0.85}
                            opacity={0.85}
                          />
                        )}
                        <line
                          x1={x + 1.5}
                          y1={y + h - 11}
                          x2={x + w - 1.5}
                          y2={y + h - 11}
                          stroke={book.myRating === 5 ? 'var(--chart-gold)' : 'rgba(250, 245, 235, 0.36)'}
                          strokeWidth={book.myRating === 5 ? 1.35 : 0.8}
                        />

                        {/* Vertical serif book title embossed along spine */}
                        {showTitle && (
                          <text
                            x={x + w / 2}
                            y={y + h / 2 + 1}
                            textAnchor="middle"
                            dominantBaseline="central"
                            transform={`rotate(-90 ${x + w / 2} ${y + h / 2 + 1})`}
                            fill="#faf5eb"
                            fillOpacity={0.96}
                            fontSize={fontSize}
                            fontWeight={600}
                            letterSpacing="0.02em"
                            style={{
                              pointerEvents: 'none',
                              userSelect: 'none',
                              textShadow: '0 1px 2px rgba(18, 14, 10, 0.45)',
                            }}
                          >
                            {spineText}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Embroidered shelf edge */}
                  <EmbroideredBaseline x1={shelves.BSPL - 4} x2={shelves.BSPL + shelves.usableW + 4} y={shelves.SHELF_Y} />

                  {Object.entries(row.monthRanges).map(([mi, rng]) => (
                    <g key={mi}>
                      <line x1={rng.start} y1={shelves.SHELF_Y} x2={rng.start} y2={shelves.SHELF_Y + 8} stroke="var(--embroidery-muted)" />
                      <text x={(rng.start + rng.end) / 2} y={shelves.SHELF_Y + 24} textAnchor="middle" fill="var(--ink-muted)" fontSize={12.5} fontWeight={600}>
                        {MONTHS[Number(mi)]}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: '0.75rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              flexWrap: 'wrap',
              gap: '0.75rem',
              fontSize: '0.94rem',
            }}
          >
            <div>
              <strong>{selectedBook.title}</strong> · {selectedBook.author}
              <span style={{ color: 'var(--ink-muted)', fontStyle: 'italic' }}>
                {' '}— {selectedBook.dateRead} · {selectedBook.genre}
              </span>
            </div>
            <div style={{ color: 'var(--ink-secondary)' }}>
              <strong>{selectedBook.pages.toLocaleString()}p</strong> · {selectedBook.myRating ?? '—'}★ / {selectedBook.avgRating.toFixed(2)} GR
            </div>
          </div>
        </section>
      )}

      {books.csvLoaded && (
        <>
          <BlackworkDivider variant="floret" />
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 2 of 3 · Pace & Genres"
              headline={`${fictionPct}% fiction—led by ${fantasyCount} fantasy reads that pushed pages past 23,300.`}
              summary={
                <>
                  Cumulative pages climbed steadily all year and surpassed <strong>2025’s 21,227-page record</strong> before December. Click any genre arc to cross-filter the shelves and full reading log.
                </>
              }
              accentColor="var(--chart-orange)"
            />

            <div className="two-col">
              <div>
                <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
                  <div>
                    <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                      <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                      Cumulative Pages (2026 vs. 2024–2025)
                    </h3>
                  </div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <svg viewBox={`0 0 ${mountain.MW} ${mountain.MH}`} style={{ width: '100%', minWidth: 380, height: 'auto', display: 'block' }}>
                    <defs>
                      <linearGradient id="reactPageGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-gold)" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="var(--chart-gold)" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    {[5000, 10000, 15000, 20000].map((p) => {
                      const y = mountain.my(p);
                      return (
                        <g key={p}>
                          <line x1={mountain.MPL} y1={y} x2={mountain.MW - mountain.MPR} y2={y} stroke="var(--grid-line)" strokeDasharray="2 4" />
                          <text x={mountain.MPL - 8} y={y + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={12} fontWeight={600}>
                            {`${p / 1000}k`}
                          </text>
                        </g>
                      );
                    })}
                    <text x={mountain.MPL - 8} y={mountain.my(0) + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={12} fontWeight={600}>0</text>
                    <EmbroideredBaseline x1={mountain.MPL} x2={mountain.MW - mountain.MPR} y={mountain.my(0)} />

                    {MONTHS.map((m, i) => (
                      <text key={m} x={mountain.mx(i)} y={mountain.MH - 10} textAnchor="middle" fill="var(--ink-muted)" fontSize={12} fontWeight={600}>
                        {m.slice(0, 1)}
                      </text>
                    ))}
                    <line x1={mountain.MPL} y1={mountain.my(19406)} x2={mountain.MW - mountain.MPR} y2={mountain.my(19406)} stroke="var(--ink-muted)" strokeDasharray="3 4" />
                    <text x={mountain.MPL + 6} y={mountain.my(19406) + 14} fill="var(--ink-muted)" fontSize={11.5} fontStyle="italic" fontWeight={600}>2024: 19,406p</text>
                    <line x1={mountain.MPL} y1={mountain.my(21227)} x2={mountain.MW - mountain.MPR} y2={mountain.my(21227)} stroke="var(--chart-green)" strokeWidth={1.3} strokeDasharray="4 3" />
                    <text x={mountain.MPL + 6} y={mountain.my(21227) - 5} fill="var(--ink-primary)" fontSize={11.5} fontStyle="italic" fontWeight={700}>2025: 21,227p</text>
                    <path d={mountain.area} fill="url(#reactPageGrad)" />
                    <path d={mountain.line} fill="none" stroke="var(--chart-gold)" strokeWidth={4.8} strokeOpacity={0.16} strokeLinecap="round" />
                    <path d={mountain.line} fill="none" stroke="var(--chart-gold)" strokeWidth={2.1} strokeLinecap="round" />
                    {mountain.pts.map(([x, y], i) => {
                      const payload = {
                        kicker: 'Reading Pace',
                        title: `${MONTHS[i]} 2026`,
                        color: 'var(--chart-gold)',
                        lines: [
                          { label: 'Books finished', value: `${mountain.mBooks[i]}` },
                          { label: 'Pages this month', value: mountain.mPages[i].toLocaleString() },
                          { label: 'Cumulative total', value: `${mountain.cum[i].toLocaleString()} pages` },
                        ],
                      };
                      return (
                        <g
                          key={i}
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={(e) => showTip(e, payload)}
                          onMouseMove={(e) => moveTip(e, payload)}
                          onMouseLeave={hideTip}
                        >
                          <circle cx={x} cy={y} r={12} fill="transparent" />
                          {i === mountain.pts.length - 1 ? (
                            <FlorilegiumFloret cx={x} cy={y} color="var(--chart-gold)" size={6.2} gilded />
                          ) : (
                            <BlackworkDiamond cx={x} cy={y} color="var(--chart-gold)" size={3.8} />
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div>
                <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
                  <div>
                    <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                      <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                      Genre Breakdown
                    </h3>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <svg viewBox="0 0 230 230" style={{ width: 200, height: 200, flexShrink: 0 }}>
                    {sunburst.inner.map((arc) => {
                      const active = !sbFilter || (sbFilter.kind === 'type' && sbFilter.value === arc.type);
                      const payload = {
                        kicker: 'Reading Category',
                        title: arc.type,
                        color: arc.color,
                        lines: [
                          { label: 'Books', value: `${arc.count} (${Math.round((arc.count / books.items.length) * 100)}%)` },
                          { label: 'Total pages', value: arc.pages.toLocaleString() },
                        ],
                        footer: 'Click arc to filter shelf & table',
                      };
                      return (
                        <path
                          key={arc.type}
                          d={arc.d}
                          fill={arc.color}
                          opacity={active ? 0.9 : 0.18}
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={(e) => showTip(e, payload)}
                          onMouseMove={(e) => moveTip(e, payload)}
                          onMouseLeave={hideTip}
                          onClick={() => setSbFilter(sbFilter?.kind === 'type' && sbFilter.value === arc.type ? null : { kind: 'type', value: arc.type })}
                        />
                      );
                    })}
                    {sunburst.outer.map((arc) => {
                      const active =
                        !sbFilter ||
                        (sbFilter.kind === 'type' && sbFilter.value === arc.type) ||
                        (sbFilter.kind === 'genre' && sbFilter.value === arc.genre);
                      const payload = {
                        kicker: arc.type,
                        title: arc.genre,
                        color: arc.color,
                        lines: [
                          { label: 'Books', value: `${arc.count} (${Math.round((arc.count / books.items.length) * 100)}%)` },
                          { label: 'Total pages', value: arc.pages.toLocaleString() },
                        ],
                        footer: 'Click arc to filter shelf & table',
                      };
                      return (
                        <path
                          key={`${arc.type}-${arc.genre}`}
                          d={arc.d}
                          fill={arc.color}
                          opacity={active ? 0.88 : 0.15}
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={(e) => showTip(e, payload)}
                          onMouseMove={(e) => moveTip(e, payload)}
                          onMouseLeave={hideTip}
                          onClick={() => setSbFilter(sbFilter?.kind === 'genre' && sbFilter.value === arc.genre ? null : { kind: 'genre', value: arc.genre })}
                        />
                      );
                    })}
                    <text x={sunburst.CX} y={sunburst.CY - 2} textAnchor="middle" fill="var(--ink-primary)" fontSize={24} fontWeight={700}>
                      {books.items.filter(matchesFilter).length}
                    </text>
                    <text x={sunburst.CX} y={sunburst.CY + 16} textAnchor="middle" fill="var(--ink-muted)" fontSize={12.5} fontStyle="italic" fontWeight={500}>
                      {sbFilter ? sbFilter.value : 'All Books'}
                    </text>
                  </svg>
                  <div style={{ flex: '1 1 160px', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    {sunburst.outer.slice(0, 8).map((o) => (
                      <button
                        key={`${o.type}-${o.genre}`}
                        onClick={() => setSbFilter(sbFilter?.kind === 'genre' && sbFilter.value === o.genre ? null : { kind: 'genre', value: o.genre })}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '0.28rem 0.4rem',
                          border: 'none',
                          borderBottom: '1px solid var(--border-subtle)',
                          background: sbFilter?.value === o.genre ? 'var(--bg-subtle)' : 'transparent',
                          fontSize: '0.9rem',
                          fontWeight: sbFilter?.value === o.genre ? 700 : 500,
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ width: 6.5, height: 6.5, transform: 'rotate(45deg)', background: o.color, display: 'inline-block' }} />
                          {o.genre}
                        </span>
                        <span style={{ color: 'var(--ink-muted)' }}>{o.count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {books.csvLoaded && (
        <>
          <BlackworkDivider variant="band" />
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 3 of 3 · Taste vs. Crowd"
              headline="Where my ratings broke sharpest from Goodreads."
              summary={
                <>
                  Green diamonds show books I loved noticeably more than the crowd average; Venetian red shows where I was toughest. Hover any stem for exact scores and click to highlight on the shelf.
                </>
              }
              accentColor="var(--chart-green)"
              controls={
                <div className="control-group">
                  <button className={`toggle-btn ${divScope === 'top' ? 'active' : ''}`} onClick={() => setDivScope('top')}>
                    Top 14
                  </button>
                  <button className={`toggle-btn ${divScope === 'all' ? 'active' : ''}`} onClick={() => setDivScope('all')}>
                    All {books.items.length}
                  </button>
                </div>
              }
            />

            <div style={{ overflowX: 'auto' }}>
              <svg viewBox={`0 0 840 ${26 + divBooks.length * 26 + 12}`} style={{ width: '100%', minWidth: 580, height: 'auto', display: 'block' }}>
                {(() => {
                  const DPL = 248;
                  const DPR = 64;
                  const dcw = 840 - DPL - DPR;
                  const dx = (v: number) => DPL + ((v + 2.0) / 3.6) * dcw;
                  const zeroX = dx(0);
                  return (
                    <>
                      <line x1={zeroX} y1={20} x2={zeroX} y2={26 + divBooks.length * 26} stroke="var(--axis-line)" strokeWidth={1.1} />
                      <text x={dx(-1.3)} y={14} textAnchor="middle" fill="var(--ink-muted)" fontSize={12} fontStyle="italic" fontWeight={600}>← Lower than GR</text>
                      <text x={zeroX} y={14} textAnchor="middle" fill="var(--ink-primary)" fontSize={12} fontWeight={700}>0</text>
                      <text x={dx(0.85)} y={14} textAnchor="middle" fill="var(--ink-muted)" fontSize={12} fontStyle="italic" fontWeight={600}>Higher than GR →</text>
                      {divBooks.map((b, idx) => {
                        const y = 26 + idx * 26 + 13;
                        const xEnd = dx(b.delta);
                        const col = b.delta >= 0 ? 'var(--chart-green)' : 'var(--chart-red)';
                        const isSel = selectedBook?.title === b.title;
                        const label = b.title.length > 31 ? `${b.title.slice(0, 30)}…` : b.title;
                        const payload = {
                          kicker: b.genre,
                          title: b.title,
                          subtitle: b.author,
                          color: col,
                          lines: [
                            { label: 'My rating', value: b.myRating ? `${b.myRating}★` : '—' },
                            { label: 'Goodreads avg', value: `${b.avgRating.toFixed(2)}★` },
                            { label: 'Difference', value: `${b.delta >= 0 ? '+' : ''}${b.delta.toFixed(2)}` },
                          ],
                        };
                        return (
                          <g
                            key={`${b.title}-${idx}`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => setSelectedTitle(b.title)}
                            onMouseEnter={(e) => showTip(e, payload)}
                            onMouseMove={(e) => moveTip(e, payload)}
                            onMouseLeave={hideTip}
                          >
                            <rect x={4} y={y - 12} width={832} height={24} fill={isSel ? 'var(--bg-subtle)' : 'transparent'} />
                            <text x={DPL - 12} y={y + 4} textAnchor="end" fill={isSel ? 'var(--ink-primary)' : 'var(--ink-secondary)'} fontSize={12.5} fontWeight={isSel ? 700 : 500}>
                              {label}
                            </text>
                            <line x1={zeroX} y1={y} x2={xEnd} y2={y} stroke={col} strokeWidth={isSel ? 2.4 : 1.7} strokeLinecap="round" />
                            <BlackworkDiamond cx={xEnd} cy={y} color={col} size={isSel ? 5.6 : 4.4} filled={isSel || b.delta >= 0} />
                            <text x={b.delta >= 0 ? xEnd + 10 : xEnd - 10} y={y + 4} textAnchor={b.delta >= 0 ? 'start' : 'end'} fill="var(--ink-primary)" fontSize={12.5} fontWeight={700}>
                              {b.delta >= 0 ? '+' : ''}{b.delta.toFixed(2)}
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
        </>
      )}

      <BlackworkDivider variant="lattice" />

      <section className="bare-section">
        <div className="section-bar">
          <h2 className="block-title">
            <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
            All Books ({filteredTable.length})
          </h2>
          <input
            type="search"
            className="bare-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter title, author, genre"
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Date</th>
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
                  <td className="mono" style={{ whiteSpace: 'nowrap', color: 'var(--ink-muted)' }}>{b.dateRead}</td>
                  <td className="mono">{b.pages.toLocaleString()}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{b.genre}</td>
                  <td className="mono">{b.myRating ? `${b.myRating}★` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ChartTooltip tip={tip} />
    </div>
  );
}
