import { useMemo, useState } from 'react';
import {
  BlackworkDiamond,
  EmbroideredBaseline,
  FlorilegiumFloret,
} from '../components/BlackworkChartPrimitives';
import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
import type { BookItem, Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getSeriesEra(b: BookItem) {
  if (b.author === 'Robin Hobb') return { id: 'hobb', label: 'Robin Hobb', color: 'var(--chart-orange)' };
  if (b.author === 'Raven Kennedy') return { id: 'plated', label: 'Plated Prisoner', color: 'var(--chart-rose)' };
  if (b.author === 'S.A. Chakraborty') return { id: 'daevabad', label: 'Daevabad', color: 'var(--chart-amber)' };
  if (b.series) return { id: 'other-series', label: 'Other Series', color: 'var(--chart-blue)' };
  return { id: 'standalone', label: 'Standalone', color: 'var(--chart-green)' };
}

function getGenreColor(g: string) {
  if (g === 'Fantasy') return 'var(--chart-orange)';
  if (g === 'History' || g === 'Historical Fiction') return 'var(--chart-amber)';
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
    const MW = 520;
    const MH = 246;
    const MPL = 54;
    const MPR = 20;
    const MPT = 24;
    const MPB = 34;
    const mcw = MW - MPL - MPR;
    const mch = MH - MPT - MPB;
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

  const sunburst = useMemo(() => {
    const CX = 115;
    const CY = 115;
    const total = Math.max(1, books.items.length);
    const groups = [
      { type: 'Fiction', list: books.items.filter((b) => b.type === 'Fiction'), color: 'var(--chart-orange)' },
      { type: 'Non-fiction', list: books.items.filter((b) => b.type !== 'Fiction'), color: 'var(--chart-blue)' },
    ];
    let start = 0;
    const inner: { type: string; count: number; color: string; d: string }[] = [];
    const outer: { genre: string; type: string; count: number; color: string; d: string }[] = [];
    for (const grp of groups) {
      const span = (grp.list.length / total) * 360;
      inner.push({
        type: grp.type,
        count: grp.list.length,
        color: grp.color,
        d: arcPath(CX, CY, 44, 72, start + 0.8, start + span - 0.8),
      });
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

  return (
    <div>
      <BlackworkPageHeader
        title="Books"
        meta={`${books.ytdCount}/${books.goal} · ${books.totalPages.toLocaleString()} pages · ${avgPages} avg/book`}
      />

      {books.csvLoaded && selectedBook && (
        <section className="bare-section bare-section-first">
          <div className="section-bar">
            <div>
              <h2 className="block-title">
                <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                2026 Bookshelf
              </h2>
              <p className="block-sub">Width = pages · Height = rating · Click spine to inspect</p>
            </div>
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
          </div>

          <div style={{ overflowX: 'auto' }}>
            <svg viewBox={`0 0 ${shelf.BSW} 248`} style={{ width: '100%', minWidth: 680, height: 'auto', display: 'block' }}>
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
                    opacity={!inFilter ? 0.14 : isSel ? 1 : 0.9}
                    onClick={() => setSelectedTitle(book.title)}
                  >
                    {book.myRating === 5 && inFilter && (
                      <BlackworkDiamond
                        cx={x + w / 2}
                        cy={y - 7}
                        color="var(--chart-gold)"
                        size={3.8}
                        filled
                      />
                    )}
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx={1}
                      fill={fill}
                      stroke={isSel ? 'var(--ink-primary)' : 'var(--chart-halo)'}
                      strokeWidth={isSel ? 2 : 0.8}
                    />
                    {book.myRating === 5 && (
                      <>
                        <line x1={x + 1} y1={y + 10} x2={x + w - 1} y2={y + 10} stroke="var(--chart-gold)" strokeWidth={1.1} opacity={0.85} />
                        <line x1={x + 1} y1={y + h - 10} x2={x + w - 1} y2={y + h - 10} stroke="var(--chart-gold)" strokeWidth={1.1} opacity={0.85} />
                      </>
                    )}
                  </g>
                );
              })}
              <EmbroideredBaseline x1={shelf.BSPL - 4} x2={shelf.BSPL + shelf.usableW + 4} y={shelf.SHELF_Y} />
              {Object.entries(shelf.monthRanges).map(([mi, rng]) => (
                <g key={mi}>
                  <line x1={rng.start} y1={shelf.SHELF_Y} x2={rng.start} y2={shelf.SHELF_Y + 8} stroke="var(--embroidery-muted)" />
                  <text x={(rng.start + rng.end) / 2} y={shelf.SHELF_Y + 24} textAnchor="middle" fill="var(--ink-muted)" fontSize={12.5} fontWeight={600}>
                    {MONTHS[Number(mi)]}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div
            style={{
              marginTop: '0.85rem',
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
            <div className="two-col">
              <div>
                <div className="section-bar">
                  <div>
                    <h2 className="block-title">
                      <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                      Cumulative Pages
                    </h2>
                    <p className="block-sub">2024: 19,406p · 2025: 21,227p</p>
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
                    {mountain.pts.map(([x, y], i) =>
                      i === mountain.pts.length - 1 ? (
                        <FlorilegiumFloret key={i} cx={x} cy={y} color="var(--chart-gold)" size={6.2} gilded />
                      ) : (
                        <BlackworkDiamond key={i} cx={x} cy={y} color="var(--chart-gold)" size={3.6} />
                      ),
                    )}
                  </svg>
                </div>
              </div>

              <div>
                <div className="section-bar">
                  <div>
                    <h2 className="block-title">
                      <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                      Genre Breakdown
                    </h2>
                    <p className="block-sub">Click arc to filter shelf &amp; table</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <svg viewBox="0 0 230 230" style={{ width: 200, height: 200, flexShrink: 0 }}>
                    {sunburst.inner.map((arc) => {
                      const active = !sbFilter || (sbFilter.kind === 'type' && sbFilter.value === arc.type);
                      return (
                        <path
                          key={arc.type}
                          d={arc.d}
                          fill={arc.color}
                          opacity={active ? 0.9 : 0.18}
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
                          opacity={active ? 0.88 : 0.15}
                          style={{ cursor: 'pointer' }}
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
            <div className="section-bar">
              <h2 className="block-title">
                <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                Rating Divergence vs. Goodreads
              </h2>
              <div className="control-group">
                <button className={`toggle-btn ${divScope === 'top' ? 'active' : ''}`} onClick={() => setDivScope('top')}>
                  Top 14
                </button>
                <button className={`toggle-btn ${divScope === 'all' ? 'active' : ''}`} onClick={() => setDivScope('all')}>
                  All {books.items.length}
                </button>
              </div>
            </div>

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
                        return (
                          <g key={`${b.title}-${idx}`} style={{ cursor: 'pointer' }} onClick={() => setSelectedTitle(b.title)}>
                            {isSel && <rect x={4} y={y - 12} width={832} height={24} fill="var(--bg-subtle)" />}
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
    </div>
  );
}
