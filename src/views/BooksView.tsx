import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  BlackworkDiamond,
  BlackworkStitchPatternDefs,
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
const MONTH_START_DOY = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];
const YEAR_START_UTC = Date.UTC(2026, 0, 1);
const MS_PER_DAY = 86_400_000;

function parseIsoUtc(s?: string): number | null {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function toDoy2026(utcMs: number): number {
  return Math.round((utcMs - YEAR_START_UTC) / MS_PER_DAY) + 1;
}

function fmtShortDate(s?: string): string {
  if (!s) return '—';
  const ms = parseIsoUtc(s);
  if (ms === null) return s;
  const dt = new Date(ms);
  const mon = MONTHS[dt.getUTCMonth()];
  const day = dt.getUTCDate();
  const yr = dt.getUTCFullYear();
  return yr !== 2026 ? `${mon} ${day}, ${yr}` : `${mon} ${day}`;
}

interface EnrichedBook {
  book: BookItem;
  startMs: number | null;
  endMs: number | null;
  days: number | null;
  ppd: number | null;
  isJan5SameDay: boolean;
  isApproxStart: boolean;
  clippedStart: boolean;
  startDoy: number | null;
  endDoy: number | null;
  overlaps: string[];
}

function getSeriesEra(b: BookItem) {
  if (b.author === 'Robin Hobb') return { id: 'hobb', label: 'Robin Hobb', color: 'var(--chart-orange)' };
  if (b.author === 'Raven Kennedy') return { id: 'plated', label: 'Plated Prisoner', color: 'var(--chart-rose)' };
  if (b.author === 'S.A. Chakraborty') return { id: 'daevabad', label: 'Daevabad', color: 'var(--chart-gold)' };
  if (b.author === 'Brandon Sanderson') return { id: 'sanderson', label: 'Sanderson', color: 'var(--chart-blue)' };
  if (b.series) return { id: 'other-series', label: 'Other Series', color: 'var(--chart-violet)' };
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

function getSpeedColor(ppd: number | null) {
  if (ppd === null) return 'var(--chart-neutral)';
  if (ppd >= 65) return 'var(--chart-gold)';
  if (ppd >= 35) return 'var(--chart-green)';
  if (ppd >= 20) return 'var(--chart-blue)';
  return 'var(--chart-rose)';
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

interface GanttLaneItem {
  info: EnrichedBook;
  lane: number;
  startDoy: number;
  endDoy: number;
}

function packLanes(items: EnrichedBook[]): GanttLaneItem[] {
  const spans = items
    .filter((i) => i.startDoy !== null && i.endDoy !== null)
    .map((info) => ({ info, startDoy: info.startDoy!, endDoy: info.endDoy! }))
    .sort((a, b) => a.startDoy - b.startDoy || (b.endDoy - b.startDoy) - (a.endDoy - a.startDoy));

  const laneEnds: number[] = [];
  const placed: GanttLaneItem[] = [];
  for (const sp of spans) {
    let laneIdx = laneEnds.findIndex((end) => sp.startDoy > end);
    if (laneIdx === -1) {
      laneIdx = laneEnds.length;
      laneEnds.push(sp.endDoy);
    } else {
      laneEnds[laneIdx] = sp.endDoy;
    }
    placed.push({ info: sp.info, lane: laneIdx, startDoy: sp.startDoy, endDoy: sp.endDoy });
  }
  return placed;
}

export function BooksView({ data }: Props) {
  const [colorBy, setColorBy] = useState<'series' | 'genre' | 'speed' | 'goodreads'>('series');
  const [arcMode, setArcMode] = useState<'sixYear' | 'cumulative'>('sixYear');
  const [sbFilter, setSbFilter] = useState<{ kind: 'type' | 'genre'; value: string } | null>(null);
  const [divScope, setDivScope] = useState<'top' | 'all'>('top');
  const [query, setQuery] = useState('');
  const [showBooksTable, setShowBooksTable] = useState(false);
  const [hoveredBookTitle, setHoveredBookTitle] = useState<string | null>(null);
  const [hoveredGanttTitle, setHoveredGanttTitle] = useState<string | null>(null);
  const { tip, showTip, moveTip, hideTip } = useChartTooltip();

  const books = data.books;
  const chrono = useMemo(() => [...books.items].reverse(), [books.items]);
  const [selectedTitle, setSelectedTitle] = useState<string>(books.items[5]?.title ?? books.items[0]?.title ?? '');
  const selectedBook = useMemo(
    () => books.items.find((b) => b.title === selectedTitle) ?? books.items[0] ?? null,
    [books.items, selectedTitle],
  );

  // Enrich every book with start/finish dates, duration, pace (pages/day), and tandem overlaps
  const readingAnalytics = useMemo(() => {
    const raw: EnrichedBook[] = chrono.map((book) => {
      const startMs = parseIsoUtc(book.dateStarted);
      const endMs = parseIsoUtc(book.dateRead);
      const isJan5SameDay = book.dateStarted === '2026-01-05' && book.dateRead === '2026-01-05';
      const isApproxStart = startMs === null && endMs !== null;
      const clippedStart = startMs !== null && startMs < YEAR_START_UTC;

      let days: number | null = null;
      let ppd: number | null = null;
      if (startMs !== null && endMs !== null && endMs >= startMs && !isJan5SameDay) {
        days = Math.max(1, Math.round((endMs - startMs) / MS_PER_DAY) + 1);
        ppd = book.pages / days;
      }

      const endDoy = endMs !== null ? Math.min(365, Math.max(1, toDoy2026(endMs))) : null;
      const startDoy =
        startMs !== null
          ? Math.max(1, Math.min(365, toDoy2026(startMs)))
          : endDoy !== null
            ? Math.max(1, endDoy - 5)
            : null;

      return {
        book,
        startMs,
        endMs,
        days,
        ppd,
        isJan5SameDay,
        isApproxStart,
        clippedStart,
        startDoy,
        endDoy,
        overlaps: [],
      };
    });

    // Compute true multi-day overlaps (excluding exact boundary handoff days)
    const dated = raw.filter((r) => r.days !== null && r.startMs !== null && r.endMs !== null);
    let totalOverlaps = 0;
    let ficNonFicOverlaps = 0;
    for (let i = 0; i < dated.length; i++) {
      for (let j = i + 1; j < dated.length; j++) {
        const a = dated[i];
        const b = dated[j];
        const ovStart = Math.max(a.startMs!, b.startMs!);
        const ovEnd = Math.min(a.endMs!, b.endMs!);
        if (ovEnd > ovStart) {
          totalOverlaps += 1;
          if (a.book.type !== b.book.type) ficNonFicOverlaps += 1;
          a.overlaps.push(b.book.title);
          b.overlaps.push(a.book.title);
        }
      }
    }

    // Day-by-day concurrency & distributed pages/day across 2026
    const dayCounts = new Array<number>(365).fill(0);
    const dayPages = new Array<number>(365).fill(0);
    for (const item of dated) {
      const s = Math.max(1, toDoy2026(item.startMs!));
      const e = Math.min(365, toDoy2026(item.endMs!));
      for (let d = s; d <= e; d++) {
        dayCounts[d - 1] += 1;
        dayPages[d - 1] += item.ppd!;
      }
    }
    const activeDays = dayCounts.filter((c) => c >= 1).length;
    const tandemDays = dayCounts.filter((c) => c >= 2).length;
    const gapDoy = dayCounts.findIndex((c) => c === 0) + 1; // 1-indexed (89 = Mar 30)

    // Peak distributed pages/day month
    const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const monthlyPace = monthDays.map((len, mi) => {
      const start = MONTH_START_DOY[mi] - 1;
      let sum = 0;
      for (let k = start; k < start + len; k++) sum += dayPages[k] ?? 0;
      return sum / len;
    });
    const peakPaceMonthIdx = monthlyPace.reduce((best, v, idx) => (v > monthlyPace[best] ? idx : best), 0);

    // Group pace stats
    const summarize = (list: EnrichedBook[]) => {
      if (!list.length) return { count: 0, avgDays: 0, medDays: 0, avgPages: 0, weightedPpd: 0 };
      const sortedD = [...list].map((x) => x.days!).sort((a, b) => a - b);
      const totalP = list.reduce((a, b) => a + b.book.pages, 0);
      const totalD = list.reduce((a, b) => a + b.days!, 0);
      return {
        count: list.length,
        avgDays: totalD / list.length,
        medDays: sortedD[Math.floor(sortedD.length / 2)],
        avgPages: totalP / list.length,
        weightedPpd: totalP / Math.max(1, totalD),
      };
    };

    const fictionPace = summarize(dated.filter((d) => d.book.type === 'Fiction'));
    const nonFictionPace = summarize(dated.filter((d) => d.book.type !== 'Fiction'));
    const seriesPace = summarize(dated.filter((d) => d.book.series));
    const standalonePace = summarize(dated.filter((d) => !d.book.series));
    const byRating = [5, 4, 3, 2].map((r) => ({
      rating: r,
      ...summarize(dated.filter((d) => d.book.myRating === r)),
    }));

    const longestLinger = [...dated].sort((a, b) => b.days! - a.days!)[0] ?? null;
    const fastestMultiDay = [...dated].filter((d) => d.days! >= 2).sort((a, b) => b.ppd! - a.ppd!)[0] ?? null;

    const byTitle = new Map(raw.map((r) => [r.book.title, r]));

    // Split Gantt lanes: Non-fiction on top, Fiction underneath
    const nfLanes = packLanes(raw.filter((r) => r.book.type !== 'Fiction'));
    const ficLanes = packLanes(raw.filter((r) => r.book.type === 'Fiction'));
    const nfLaneCount = Math.max(1, ...nfLanes.map((l) => l.lane + 1));
    const ficLaneCount = Math.max(1, ...ficLanes.map((l) => l.lane + 1));

    return {
      raw,
      dated,
      byTitle,
      activeDays,
      tandemDays,
      tandemPct: Math.round((tandemDays / 365) * 100),
      totalOverlaps,
      ficNonFicOverlaps,
      ficNonFicOverlapPct: totalOverlaps ? Math.round((ficNonFicOverlaps / totalOverlaps) * 100) : 0,
      gapDoy,
      monthlyPace,
      peakPaceMonthIdx,
      peakPaceVal: Math.round(monthlyPace[peakPaceMonthIdx] ?? 0),
      fictionPace,
      nonFictionPace,
      seriesPace,
      standalonePace,
      byRating,
      longestLinger,
      fastestMultiDay,
      nfLanes,
      ficLanes,
      nfLaneCount,
      ficLaneCount,
    };
  }, [chrono]);

  const getSpineColor = (b: BookItem) => {
    if (colorBy === 'series') return getSeriesEra(b).color;
    if (colorBy === 'genre') return getGenreColor(b.genre);
    if (colorBy === 'speed') return getSpeedColor(readingAnalytics.byTitle.get(b.title)?.ppd ?? null);
    const delta = (b.myRating ?? 0) - b.avgRating;
    if (delta >= 0.35) return 'var(--chart-green)';
    if (delta <= -0.35) return 'var(--chart-red)';
    return 'var(--chart-neutral)';
  };

  const matchesFilter = (b: BookItem) => {
    if (!sbFilter) return true;
    return sbFilter.kind === 'type' ? b.type === sbFilter.value : b.genre === sbFilter.value;
  };

  // Split into two realistic library shelves (~26-27 books each) so every spine has room for its title
  const shelves = useMemo(() => {
    const BSW = 940;
    const BSPL = 16;
    const BSPR = 16;
    const SHELF_Y = 212;
    const usableW = BSW - BSPL - BSPR;
    const gap = 3.2;

    const mid = Math.ceil(chrono.length / 2);
    const chunks = [
      { id: 'shelf-1', label: 'Shelf I · Jan – Jun 2026', items: chrono.slice(0, mid) },
      { id: 'shelf-2', label: 'Shelf II · Jun – Dec 2026', items: chrono.slice(mid) },
    ];

    const rows: ShelfRow[] = chunks.map((chunk) => {
      const weights = chunk.items.map((b) => Math.max(240, Math.min(920, b.pages)));
      const totalW = Math.max(1, weights.reduce((a, b) => a + b, 0));
      const pxPerUnit = (usableW - gap * Math.max(0, chunk.items.length - 1)) / totalW;

      let x = BSPL;
      const monthRanges: Record<number, { start: number; end: number }> = {};
      const spines: ShelfBook[] = [];

      chunk.items.forEach((b, idx) => {
        const w = Math.max(20, weights[idx] * pxPerUnit);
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
    const lastActiveMonth = Math.max(11, mPages.reduce((acc, v, idx) => (v > 0 ? idx : acc), 11));
    for (let i = 0; i <= lastActiveMonth; i++) {
      run += mPages[i];
      cum.push(run);
    }
    const MW = 520;
    const MH = 248;
    const MPL = 54;
    const MPR = 20;
    const MPT = 24;
    const MPB = 34;
    const mcw = MW - MPL - MPR;
    const mch = MH - MPT - MPB;
    const maxP = Math.max(26000, run + 1500);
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

  const yearlyArc = books.yearlyComparison;
  const firstYear = yearlyArc[0];
  const latestYear = yearlyArc[yearlyArc.length - 1];
  const lengthGrowthPct =
    firstYear?.avgPages && latestYear?.avgPages
      ? Math.round(((latestYear.avgPages - firstYear.avgPages) / firstYear.avgPages) * 100)
      : 73;

  const selectedInfo = selectedBook ? readingAnalytics.byTitle.get(selectedBook.title) : null;
  const hoveredGanttInfo = hoveredGanttTitle ? readingAnalytics.byTitle.get(hoveredGanttTitle) : null;

  // Gantt chart geometry
  const GW = 940;
  const GPL = 84;
  const GPR = 16;
  const gcw = GW - GPL - GPR;
  const gx = (doy: number) => GPL + ((doy - 1) / 364) * gcw;
  const LANE_H = 22;
  const NF_TOP = 28;
  const DIV_Y = NF_TOP + readingAnalytics.nfLaneCount * LANE_H + 14;
  const FIC_TOP = DIV_Y + 18;
  const GANTT_BASE_Y = FIC_TOP + readingAnalytics.ficLaneCount * LANE_H + 12;
  const GH = GANTT_BASE_Y + 34;

  // Scatter plot geometry (0..42d main axis + broken-axis Concorde column at 90d)
  const SW = 520;
  const SH = 290;
  const SPL = 46;
  const SPR = 58;
  const SPT = 22;
  const SPB = 38;
  const MAIN_RIGHT = SW - SPR - 46;
  const scw = MAIN_RIGHT - SPL;
  const sch = SH - SPT - SPB;
  const MAX_MAIN_DAYS = 42;
  const MAX_PAGES = 1080;
  const sx = (days: number) => (days > MAX_MAIN_DAYS ? SW - SPR + 10 : SPL + (days / MAX_MAIN_DAYS) * scw);
  const sy = (pages: number) => SPT + sch - (pages / MAX_PAGES) * sch;

  const scatterLabels: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' | 'middle'; text: string }> = {
    'Words of Radiance (The Stormlight Archive, #2)': { dx: -10, dy: -4, anchor: 'end', text: 'Words of Radiance' },
    'The Way of Kings (The Stormlight Archive, #1)': { dx: -9, dy: -5, anchor: 'end', text: 'Way of Kings' },
    "Fool's Quest (The Fitz and the Fool, #2)": { dx: 0, dy: -12, anchor: 'middle', text: "Fool's Quest" },
    'Gild (Plated Prisoner, #1)': { dx: 8, dy: 4, anchor: 'start', text: 'Gild (3d)' },
    'Castles: A Fortified History of the World': { dx: -8, dy: -6, anchor: 'end', text: 'Castles (34d)' },
    "Concorde: The Thrilling Account of History's Most Extraordinary Airliner": { dx: 0, dy: -12, anchor: 'middle', text: 'Concorde (90d)' },
  };

  const paceRatio =
    readingAnalytics.nonFictionPace.weightedPpd > 0
      ? (readingAnalytics.fictionPace.weightedPpd / readingAnalytics.nonFictionPace.weightedPpd).toFixed(1)
      : '2.9';

  return (
    <div>
      <BlackworkPageHeader
        title="Books"
        meta={`${books.ytdCount}/${books.goal} · ${books.totalPages.toLocaleString()} pages · ${avgPages} avg/book`}
      />

      {books.csvLoaded && selectedBook && (
        <section className="bare-section bare-section-first">
          <InsightHeader
            kicker="Insight 1 of 5 · 2026 Library"
            headline={`${books.ytdCount} books and ${books.totalPages.toLocaleString()} pages—beating my 50-book goal and setting a 6-year page record.`}
            summary={
              <>
                With an average of <strong>{avgPages} pages per book</strong> (+{lengthGrowthPct}% since 2021) and <strong>{fiveStarCount} five-star reads</strong> (marked with gilt spine bands), 2026 became my biggest reading year yet. Width scales with length, height with rating—switch to <em>Speed</em> to spot quick binges vs. slow companions.
              </>
            }
            accentColor="var(--chart-gold)"
            controls={
              <div className="control-group">
                {([
                  ['series', 'Series'],
                  ['genre', 'Genre'],
                  ['speed', 'Speed'],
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

          {colorBy === 'speed' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.1rem', marginBottom: '0.7rem', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              {[
                { label: 'Binge (65+ p/d)', color: 'var(--chart-gold)' },
                { label: 'Brisk (35–64 p/d)', color: 'var(--chart-green)' },
                { label: 'Steady (20–34 p/d)', color: 'var(--chart-blue)' },
                { label: 'Slow sip (<20 p/d)', color: 'var(--chart-rose)' },
              ].map((item) => (
                <span key={item.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 6.5, height: 6.5, transform: 'rotate(45deg)', background: item.color, display: 'inline-block' }} />
                  {item.label}
                </span>
              ))}
            </div>
          )}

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
                    const info = readingAnalytics.byTitle.get(book.title);
                    const showTitle = w >= 18;
                    const fontSize = w >= 34 ? 11.2 : w >= 25 ? 10 : 9;
                    const maxChars = Math.floor((h - 38) / (fontSize * 0.56));
                    const spineText = shortSpineTitle(book.title, Math.max(8, maxChars));

                    const windowStr = book.dateStarted
                      ? `${fmtShortDate(book.dateStarted)} → ${fmtShortDate(book.dateRead)}`
                      : fmtShortDate(book.dateRead);

                    const payload = {
                      kicker: `${windowStr} · ${book.genre}`,
                      title: book.title,
                      subtitle: book.author,
                      color: fill,
                      lines: [
                        { label: 'Length', value: `${book.pages.toLocaleString()} pages` },
                        ...(info && info.days !== null && info.ppd !== null
                          ? [
                              {
                                label: 'Pace',
                                value: `${info.days}d · ${Math.round(info.ppd)} pages/day`,
                              },
                            ]
                          : []),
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
                        {(isSel || isHov) && (
                          <path
                            d={`M ${x + 1} ${y} L ${x + 4} ${y - 4} L ${x + w - 1} ${y - 4} L ${x + w - 1} ${y} Z`}
                            fill="var(--bg-paper)"
                            stroke="var(--border-subtle)"
                            strokeWidth={0.7}
                          />
                        )}

                        {book.myRating === 5 && inFilter && (
                          <BlackworkDiamond
                            cx={x + w / 2}
                            cy={y - (isSel || isHov ? 11 : 7)}
                            color="var(--chart-gold)"
                            size={3.5}
                            filled
                          />
                        )}

                        <rect x={x} y={y} width={w} height={h} rx={1.5} fill={fill} />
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
                {' '}— {selectedBook.dateStarted ? `${fmtShortDate(selectedBook.dateStarted)} → ${fmtShortDate(selectedBook.dateRead)}` : selectedBook.dateRead} · {selectedBook.genre}
              </span>
            </div>
            <div style={{ color: 'var(--ink-secondary)' }}>
              <strong>{selectedBook.pages.toLocaleString()}p</strong>
              {selectedInfo && selectedInfo.days !== null && selectedInfo.ppd !== null && (
                <span> · {selectedInfo.days}d ({Math.round(selectedInfo.ppd)} p/d)</span>
              )}
              {' '}· {selectedBook.myRating ?? '—'}★ / {selectedBook.avgRating.toFixed(2)} GR
            </div>
          </div>
        </section>
      )}

      {/* INSIGHT 2 OF 5: TANDEM READING & YEAR-LONG READING GANTT */}
      {books.csvLoaded && (
        <>
          <BlackworkDivider variant="floret" />
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 2 of 5 · Reading Rhythm & Overlap"
              headline={`A book open on ${readingAnalytics.activeDays} of 365 days—juggling 2+ books for ${readingAnalytics.tandemPct}% of the year.`}
              summary={
                <>
                  <strong>{readingAnalytics.ficNonFicOverlaps} of {readingAnalytics.totalOverlaps} multi-day overlaps ({readingAnalytics.ficNonFicOverlapPct}%)</strong> paired a slow-burn non-fiction companion along the top tracks with faster fiction cycling underneath. The <em>only</em> bookless day all year was <strong>March 30</strong>—one quiet breather right after finishing Robin Hobb’s <em>Assassin’s Fate</em>. Hover any ribbon to spotlight its tandem companions.
                </>
              }
              accentColor="var(--chart-blue)"
            />

            <div style={{ overflowX: 'auto' }}>
              <svg
                viewBox={`0 0 ${GW} ${GH}`}
                style={{ width: '100%', minWidth: 720, height: 'auto', display: 'block' }}
                role="img"
                aria-label="Year-long reading timeline showing non-fiction and fiction books from date started to date finished"
              >
                {/* Monthly vertical guides */}
                {MONTH_START_DOY.map((doy, mi) => {
                  const x = gx(doy);
                  return (
                    <g key={MONTHS[mi]}>
                      <line x1={x} y1={14} x2={x} y2={GANTT_BASE_Y} stroke="var(--grid-line)" strokeDasharray="2 4" />
                      <text x={x + 4} y={GANTT_BASE_Y + 20} fill="var(--ink-muted)" fontSize={12} fontWeight={600}>
                        {MONTHS[mi]}
                      </text>
                    </g>
                  );
                })}

                {/* March 30 single bookless day marker */}
                {readingAnalytics.gapDoy > 0 && (
                  <g>
                    <line
                      x1={gx(readingAnalytics.gapDoy)}
                      y1={14}
                      x2={gx(readingAnalytics.gapDoy)}
                      y2={GANTT_BASE_Y}
                      stroke="var(--chart-rose)"
                      strokeWidth={1.1}
                      strokeDasharray="3 3"
                      opacity={0.75}
                    />
                    <text
                      x={gx(readingAnalytics.gapDoy)}
                      y={11}
                      textAnchor="middle"
                      fill="var(--chart-rose)"
                      fontSize={10.5}
                      fontStyle="italic"
                      fontWeight={600}
                    >
                      Mar 30 · only breather
                    </text>
                  </g>
                )}

                {/* Track labels */}
                <text x={GPL - 12} y={NF_TOP + (readingAnalytics.nfLaneCount * LANE_H) / 2 + 2} textAnchor="end" fill="var(--chart-blue)" fontSize={12} fontWeight={700}>
                  Non-fiction
                </text>
                <text x={GPL - 12} y={NF_TOP + (readingAnalytics.nfLaneCount * LANE_H) / 2 + 15} textAnchor="end" fill="var(--ink-muted)" fontSize={10.5} fontStyle="italic">
                  12 books
                </text>

                <text x={GPL - 12} y={FIC_TOP + (readingAnalytics.ficLaneCount * LANE_H) / 2 + 2} textAnchor="end" fill="var(--chart-orange)" fontSize={12} fontWeight={700}>
                  Fiction
                </text>
                <text x={GPL - 12} y={FIC_TOP + (readingAnalytics.ficLaneCount * LANE_H) / 2 + 15} textAnchor="end" fill="var(--ink-muted)" fontSize={10.5} fontStyle="italic">
                  41 books
                </text>

                {/* Center divider between Non-fiction and Fiction tracks */}
                <line x1={GPL} y1={DIV_Y} x2={GW - GPR} y2={DIV_Y} stroke="var(--border-subtle)" strokeWidth={1} strokeDasharray="4 4" />

                {/* Render Non-fiction and Fiction ribbons */}
                {[
                  { items: readingAnalytics.nfLanes, baseY: NF_TOP, col: 'var(--chart-blue)' },
                  { items: readingAnalytics.ficLanes, baseY: FIC_TOP, col: 'var(--chart-orange)' },
                ].map((group) =>
                  group.items.map((item) => {
                    const { info, lane, startDoy, endDoy } = item;
                    const b = info.book;
                    const x1 = gx(startDoy);
                    const x2 = gx(endDoy);
                    const w = Math.max(6, x2 - x1);
                    const y = group.baseY + lane * LANE_H + 3;
                    const barH = 14;
                    const isHov = hoveredGanttTitle === b.title;
                    const isCompanion = hoveredGanttInfo ? hoveredGanttInfo.overlaps.includes(b.title) : false;
                    const isSel = selectedBook?.title === b.title;
                    const dimmed = hoveredGanttTitle !== null && !isHov && !isCompanion;
                    const isFive = b.myRating === 5;
                    const labelFits = w >= 66;
                    const maxCh = Math.floor((w - 12) / 6.1);

                    const payload = {
                      kicker: `${b.type} · ${b.genre}`,
                      title: b.title,
                      subtitle: b.author,
                      color: isFive ? 'var(--chart-gold)' : group.col,
                      lines: [
                        {
                          label: 'Window',
                          value: `${fmtShortDate(b.dateStarted)} → ${fmtShortDate(b.dateRead)}`,
                        },
                        {
                          label: 'Duration & pace',
                          value:
                            info.days !== null && info.ppd !== null
                              ? `${info.days} days · ${Math.round(info.ppd)} pages/day`
                              : info.isJan5SameDay
                                ? 'Logged same day (Jan 5)'
                                : 'Start month only',
                        },
                        { label: 'Length & rating', value: `${b.pages.toLocaleString()}p · ${b.myRating ?? '—'}★` },
                        ...(info.overlaps.length > 0
                          ? [{ label: 'Read alongside', value: `${info.overlaps.length} ${info.overlaps.length === 1 ? 'book' : 'books'}` }]
                          : []),
                      ],
                      footer: 'Click ribbon to select on shelf',
                    };

                    return (
                      <g
                        key={`${b.title}-${b.dateRead}`}
                        style={{ cursor: 'pointer', transition: 'opacity 0.14s ease' }}
                        opacity={dimmed ? 0.18 : 1}
                        onClick={() => setSelectedTitle(b.title)}
                        onMouseEnter={(e) => {
                          setHoveredGanttTitle(b.title);
                          showTip(e, payload);
                        }}
                        onMouseMove={(e) => moveTip(e, payload)}
                        onMouseLeave={() => {
                          setHoveredGanttTitle(null);
                          hideTip();
                        }}
                      >
                        <rect
                          x={x1}
                          y={y}
                          width={w}
                          height={barH}
                          rx={2}
                          fill={isFive ? 'var(--chart-gold)' : group.col}
                          fillOpacity={info.isApproxStart ? 0.45 : isHov || isCompanion ? 0.96 : 0.82}
                          stroke={isSel || isHov ? 'var(--ink-primary)' : isFive ? 'var(--chart-gold)' : 'none'}
                          strokeWidth={isSel || isHov ? 1.4 : 0.8}
                          strokeDasharray={info.isApproxStart ? '3 2' : undefined}
                        />
                        {info.clippedStart && (
                          <text x={x1 + 3} y={y + 10.5} fill="#faf5eb" fontSize={9.5} fontWeight={700}>
                            ← Dec 14
                          </text>
                        )}
                        {labelFits && !info.clippedStart && (
                          <text
                            x={x1 + 6}
                            y={y + 10.5}
                            fill="#faf5eb"
                            fontSize={9.6}
                            fontWeight={600}
                            style={{ pointerEvents: 'none', textShadow: '0 1px 1.5px rgba(18,14,10,0.4)' }}
                          >
                            {shortSpineTitle(b.title, Math.max(6, maxCh))}
                          </text>
                        )}
                        {info.clippedStart && w >= 120 && (
                          <text
                            x={x1 + 48}
                            y={y + 10.5}
                            fill="#faf5eb"
                            fontSize={9.6}
                            fontWeight={600}
                            style={{ pointerEvents: 'none', textShadow: '0 1px 1.5px rgba(18,14,10,0.4)' }}
                          >
                            Concorde (90d)
                          </text>
                        )}
                      </g>
                    );
                  }),
                )}

                <EmbroideredBaseline x1={GPL} x2={GW - GPR} y={GANTT_BASE_Y} />
              </svg>
            </div>

            <div className="kpi-strip" style={{ marginTop: '1.1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', marginBottom: 0 }}>
              <div className="kpi-cell">
                <span className="kpi-label">Active Reading Days</span>
                <span className="kpi-value">{readingAnalytics.activeDays}/365</span>
                <span className="kpi-note">Only Mar 30 was bookless</span>
              </div>
              <div className="kpi-cell">
                <span className="kpi-label">Tandem Reading</span>
                <span className="kpi-value">{readingAnalytics.tandemDays}d</span>
                <span className="kpi-note">{readingAnalytics.tandemPct}% of 2026 with 2+ books</span>
              </div>
              <div className="kpi-cell">
                <span className="kpi-label">Cross-Format Pairs</span>
                <span className="kpi-value">{readingAnalytics.ficNonFicOverlaps}/{readingAnalytics.totalOverlaps}</span>
                <span className="kpi-note">{readingAnalytics.ficNonFicOverlapPct}% paired Fiction + Non-fiction</span>
              </div>
              <div className="kpi-cell">
                <span className="kpi-label">Longest Companion</span>
                <span className="kpi-value">{readingAnalytics.longestLinger?.days ?? 90}d</span>
                <span className="kpi-note">Concorde (Dec 14 → Mar 13)</span>
              </div>
            </div>
          </section>
        </>
      )}

      {/* INSIGHT 3 OF 5: READING SPEED & DURATION (SCATTER + PACE BREAKDOWN) */}
      {books.csvLoaded && (
        <>
          <BlackworkDivider variant="band" />
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 3 of 5 · Reading Speed & Duration"
              headline={`Fiction moved nearly ${paceRatio}× faster than non-fiction—${Math.round(readingAnalytics.fictionPace.weightedPpd)} vs. ${Math.round(readingAnalytics.nonFictionPace.weightedPpd)} pages a day.`}
              summary={
                <>
                  <strong>Series books averaged {Math.round(readingAnalytics.seriesPace.avgPages)} pages yet flew by at {Math.round(readingAnalytics.seriesPace.weightedPpd)} pages/day</strong> (twice standalone pace), while 5★ favorites were both the thickest (avg {Math.round(readingAnalytics.byRating[0]?.avgPages ?? 573)}p) and fastest-moving rating tier. Meanwhile, <strong>{MONTHS[readingAnalytics.peakPaceMonthIdx]}</strong> peaked at <strong>~{readingAnalytics.peakPaceVal} pages/day</strong> during the <em>Plated Prisoner</em> binge.
                </>
              }
              accentColor="var(--chart-orange)"
            />

            <div className="two-col">
              {/* Left: Pages vs Days Scatter Plot with diagonal iso-pace lines */}
              <div>
                <div className="section-bar" style={{ marginBottom: '0.6rem' }}>
                  <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                    <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                    Book Length vs. Days to Finish
                  </h3>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <svg viewBox={`0 0 ${SW} ${SH}`} style={{ width: '100%', minWidth: 380, height: 'auto', display: 'block' }}>
                    {/* Diagonal iso-pace reference lines */}
                    {[
                      { rate: 100, label: '100 p/d' },
                      { rate: 40, label: '40 p/d' },
                      { rate: 15, label: '15 p/d' },
                    ].map(({ rate, label }) => {
                      const dEnd = Math.min(MAX_MAIN_DAYS, MAX_PAGES / rate);
                      const pEnd = dEnd * rate;
                      const x2 = sx(dEnd);
                      const y2 = sy(pEnd);
                      return (
                        <g key={rate}>
                          <line
                            x1={sx(0)}
                            y1={sy(0)}
                            x2={x2}
                            y2={y2}
                            stroke="var(--grid-line)"
                            strokeWidth={1}
                            strokeDasharray="3 4"
                          />
                          <text
                            x={x2 - 2}
                            y={Math.max(SPT + 10, y2 - 5)}
                            textAnchor="end"
                            fill="var(--ink-muted)"
                            fontSize={10}
                            fontStyle="italic"
                            fontWeight={600}
                          >
                            {label}
                          </text>
                        </g>
                      );
                    })}

                    {/* Y gridlines (pages) */}
                    {[250, 500, 750, 1000].map((p) => (
                      <g key={p}>
                        <line x1={SPL} y1={sy(p)} x2={MAIN_RIGHT} y2={sy(p)} stroke="var(--grid-line)" strokeDasharray="2 4" opacity={0.6} />
                        <text x={SPL - 8} y={sy(p) + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={11} fontWeight={600}>
                          {p === 1000 ? '1k' : p}
                        </text>
                      </g>
                    ))}
                    <text x={SPL - 8} y={sy(0) + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={11} fontWeight={600}>0</text>

                    {/* X axis ticks (days) */}
                    {[0, 10, 20, 30, 40].map((d) => (
                      <g key={d}>
                        <line x1={sx(d)} y1={sy(0)} x2={sx(d)} y2={sy(0) + 5} stroke="var(--axis-line)" />
                        <text x={sx(d)} y={SH - 16} textAnchor="middle" fill="var(--ink-muted)" fontSize={11} fontWeight={600}>
                          {d}d
                        </text>
                      </g>
                    ))}

                    {/* Broken axis gap for Concorde (90d) */}
                    <line x1={MAIN_RIGHT + 14} y1={SPT} x2={MAIN_RIGHT + 14} y2={sy(0)} stroke="var(--border-subtle)" strokeDasharray="2 4" />
                    <text x={MAIN_RIGHT + 14} y={SH - 16} textAnchor="middle" fill="var(--ink-muted)" fontSize={11}>
                      //
                    </text>
                    <text x={sx(90)} y={SH - 16} textAnchor="middle" fill="var(--ink-muted)" fontSize={11} fontWeight={600}>
                      90d
                    </text>

                    <EmbroideredBaseline x1={SPL} x2={MAIN_RIGHT} y={sy(0)} />
                    <line x1={MAIN_RIGHT + 24} y1={sy(0)} x2={SW - 16} y2={sy(0)} stroke="var(--axis-line)" strokeWidth={1.1} />

                    {/* Scatter points */}
                    {readingAnalytics.dated.map((item) => {
                      const b = item.book;
                      const cx = sx(item.days!);
                      const cy = sy(b.pages);
                      const isFic = b.type === 'Fiction';
                      const isFive = b.myRating === 5;
                      const col = isFic ? 'var(--chart-orange)' : 'var(--chart-blue)';
                      const isSel = selectedBook?.title === b.title;
                      const lbl = scatterLabels[b.title];

                      const payload = {
                        kicker: `${b.type} · ${b.genre}`,
                        title: b.title,
                        subtitle: b.author,
                        color: isFive ? 'var(--chart-gold)' : col,
                        lines: [
                          { label: 'Window', value: `${fmtShortDate(b.dateStarted)} → ${fmtShortDate(b.dateRead)}` },
                          { label: 'Duration', value: `${item.days} ${item.days === 1 ? 'day' : 'days'}` },
                          { label: 'Length', value: `${b.pages.toLocaleString()} pages` },
                          { label: 'Pace', value: `${item.ppd!.toFixed(1)} pages/day` },
                          { label: 'My rating', value: b.myRating ? `${b.myRating}★` : '—' },
                        ],
                      };

                      return (
                        <g
                          key={`${b.title}-${b.dateRead}`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => setSelectedTitle(b.title)}
                          onMouseEnter={(e) => showTip(e, payload)}
                          onMouseMove={(e) => moveTip(e, payload)}
                          onMouseLeave={hideTip}
                        >
                          <circle cx={cx} cy={cy} r={10} fill="transparent" />
                          {isFive ? (
                            <FlorilegiumFloret cx={cx} cy={cy} color={col} size={isSel ? 6.2 : 5.2} gilded />
                          ) : (
                            <BlackworkDiamond cx={cx} cy={cy} color={col} size={isSel ? 5.6 : 4.2} filled={isFic || isSel} />
                          )}
                          {lbl && (
                            <text
                              x={cx + lbl.dx}
                              y={cy + lbl.dy}
                              textAnchor={lbl.anchor}
                              fill="var(--ink-secondary)"
                              fontSize={10.2}
                              fontStyle="italic"
                              fontWeight={600}
                              style={{ pointerEvents: 'none' }}
                            >
                              {lbl.text}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 6, height: 6, transform: 'rotate(45deg)', background: 'var(--chart-orange)', display: 'inline-block' }} />
                    Fiction (filled)
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 6, height: 6, transform: 'rotate(45deg)', border: '1.5px solid var(--chart-blue)', display: 'inline-block' }} />
                    Non-fiction (open)
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 6, height: 6, transform: 'rotate(45deg)', background: 'var(--chart-gold)', display: 'inline-block' }} />
                    Gilded = 5★ read
                  </span>
                </div>
              </div>

              {/* Right: Pace Stems by Format, Series & Rating */}
              <div>
                <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
                  <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                    <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                    Weighted Reading Speed (Pages / Day)
                  </h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                  {[
                    {
                      group: 'Format',
                      rows: [
                        {
                          label: 'Fiction',
                          ppd: readingAnalytics.fictionPace.weightedPpd,
                          meta: `${readingAnalytics.fictionPace.count} books · med ${readingAnalytics.fictionPace.medDays}d · ${Math.round(readingAnalytics.fictionPace.avgPages)}p avg`,
                          color: 'var(--chart-orange)',
                        },
                        {
                          label: 'Non-fiction',
                          ppd: readingAnalytics.nonFictionPace.weightedPpd,
                          meta: `${readingAnalytics.nonFictionPace.count} books · med ${readingAnalytics.nonFictionPace.medDays}d · ${Math.round(readingAnalytics.nonFictionPace.avgPages)}p avg`,
                          color: 'var(--chart-blue)',
                        },
                      ],
                    },
                    {
                      group: 'Structure',
                      rows: [
                        {
                          label: 'Series',
                          ppd: readingAnalytics.seriesPace.weightedPpd,
                          meta: `${readingAnalytics.seriesPace.count} books · ${Math.round(readingAnalytics.seriesPace.avgPages)}p avg`,
                          color: 'var(--chart-gold)',
                        },
                        {
                          label: 'Standalone',
                          ppd: readingAnalytics.standalonePace.weightedPpd,
                          meta: `${readingAnalytics.standalonePace.count} books · ${Math.round(readingAnalytics.standalonePace.avgPages)}p avg`,
                          color: 'var(--chart-green)',
                        },
                      ],
                    },
                    {
                      group: 'By My Rating',
                      rows: readingAnalytics.byRating
                        .filter((r) => r.count > 0)
                        .map((r) => ({
                          label: `${r.rating}★ Books`,
                          ppd: r.weightedPpd,
                          meta: `${r.count} books · ${Math.round(r.avgPages)}p avg · med ${r.medDays}d`,
                          color:
                            r.rating === 5
                              ? 'var(--chart-gold)'
                              : r.rating === 4
                                ? 'var(--chart-green)'
                                : r.rating === 3
                                  ? 'var(--chart-blue)'
                                  : 'var(--chart-red)',
                        })),
                    },
                  ].map((section) => (
                    <div key={section.group}>
                      <div style={{ fontSize: '0.73rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '0.35rem', fontWeight: 600 }}>
                        {section.group}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                        {section.rows.map((row) => {
                          const pct = Math.min(100, (row.ppd / 55) * 100);
                          const payload = {
                            kicker: section.group,
                            title: row.label,
                            color: row.color,
                            lines: [
                              { label: 'Weighted pace', value: `${row.ppd.toFixed(1)} pages/day` },
                              { label: 'Breakdown', value: row.meta },
                            ],
                          };
                          return (
                            <div
                              key={row.label}
                              style={{ cursor: 'pointer' }}
                              onMouseEnter={(e) => showTip(e, payload)}
                              onMouseMove={(e) => moveTip(e, payload)}
                              onMouseLeave={hideTip}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.88rem', marginBottom: 4 }}>
                                <span style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>{row.label}</span>
                                <span className="mono" style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                                  <strong>{row.ppd.toFixed(1)}</strong> p/d
                                  <span style={{ color: 'var(--ink-muted)', marginLeft: 8, fontFamily: 'inherit', fontStyle: 'italic' }}>
                                    {row.meta.split('·')[1]?.trim() ?? ''}
                                  </span>
                                </span>
                              </div>
                              <div style={{ position: 'relative', height: 8, display: 'flex', alignItems: 'center' }}>
                                <div style={{ position: 'absolute', left: 0, right: 0, height: 1, background: 'var(--border-subtle)' }} />
                                <div style={{ width: `${pct}%`, height: 2.2, background: row.color, position: 'relative' }}>
                                  <span
                                    style={{
                                      position: 'absolute',
                                      right: -3.5,
                                      top: -2.5,
                                      width: 7,
                                      height: 7,
                                      transform: 'rotate(45deg)',
                                      background: row.color,
                                      display: 'block',
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* INSIGHT 4 OF 5: 6-YEAR LENGTH EVOLUTION & GENRE BREAKDOWN */}
      {books.csvLoaded && (
        <>
          <BlackworkDivider variant="floret" />
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 4 of 5 · Six-Year Arc & Genres"
              headline={`Average book length climbed 6 straight years—up +${lengthGrowthPct}% from ${Math.round(firstYear?.avgPages ?? 269)} to ${avgPages} pages.`}
              summary={
                <>
                  Despite reading 8 fewer books than in 2021 (61 → 53), 2026 hit an all-time high of <strong>{books.totalPages.toLocaleString()} pages</strong>—driven by <strong>{fictionPct}% fiction</strong> and <strong>{fantasyCount} fantasy books</strong>. Toggle between the 6-year climb and 2026’s monthly cumulative curve, or click any genre arc to filter.
                </>
              }
              accentColor="var(--chart-gold)"
              controls={
                <div className="control-group">
                  <button className={`toggle-btn ${arcMode === 'sixYear' ? 'active' : ''}`} onClick={() => setArcMode('sixYear')}>
                    6-Year Arc
                  </button>
                  <button className={`toggle-btn ${arcMode === 'cumulative' ? 'active' : ''}`} onClick={() => setArcMode('cumulative')}>
                    2026 Cumulative
                  </button>
                </div>
              }
            />

            <div className="two-col">
              <div>
                <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
                  <div>
                    <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
                      <span className="bw-inline-mark"><BlackworkStar size={11} /></span>
                      {arcMode === 'sixYear' ? '6-Year Pages & Avg Book Length (2021–2026)' : '2026 Cumulative Pages vs. 2024–2025'}
                    </h3>
                  </div>
                </div>

                {arcMode === 'sixYear' ? (
                  <div style={{ overflowX: 'auto' }}>
                    <svg viewBox="0 0 520 248" style={{ width: '100%', minWidth: 380, height: 'auto', display: 'block' }}>
                      <BlackworkStitchPatternDefs prefix="books-arc" />
                      {(() => {
                        const PL = 48;
                        const PR = 44;
                        const PT = 28;
                        const PB = 42;
                        const cw = 520 - PL - PR;
                        const ch = 248 - PT - PB;
                        const maxPages = 27000;
                        const maxAvg = 620;
                        const step = cw / Math.max(1, yearlyArc.length);
                        const barW = Math.min(44, step * 0.56);
                        const bx = (i: number) => PL + step * i + step / 2;
                        const py = (p: number) => PT + ch - (p / maxPages) * ch;
                        const ay = (a: number) => PT + ch - (a / maxAvg) * ch;
                        const avgPts = yearlyArc.map((y, i) => [bx(i), ay(y.avgPages ?? y.pages / Math.max(1, y.books))] as [number, number]);
                        const avgPath = avgPts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

                        return (
                          <>
                            {[10000, 15000, 20000, 25000].map((p) => (
                              <g key={p}>
                                <line x1={PL} y1={py(p)} x2={520 - PR} y2={py(p)} stroke="var(--grid-line)" strokeDasharray="2 4" />
                                <text x={PL - 8} y={py(p) + 4} textAnchor="end" fill="var(--ink-muted)" fontSize={11} fontWeight={600}>
                                  {`${p / 1000}k`}
                                </text>
                              </g>
                            ))}
                            <text x={520 - PR + 6} y={ay(465) + 3} fill="var(--chart-gold)" fontSize={10.5} fontWeight={700}>
                              465p
                            </text>
                            <text x={520 - PR + 6} y={ay(465) + 15} fill="var(--ink-muted)" fontSize={9.5} fontStyle="italic">
                              avg/bk
                            </text>
                            <EmbroideredBaseline x1={PL} x2={520 - PR} y={py(0)} />

                            {yearlyArc.map((yr, i) => {
                              const cx = bx(i);
                              const topY = py(yr.pages);
                              const h = py(0) - topY;
                              const is2026 = yr.year === 2026;
                              const avgVal = yr.avgPages ?? Math.round(yr.pages / Math.max(1, yr.books));
                              const payload = {
                                kicker: 'Goodreads Archive',
                                title: `${yr.year}`,
                                color: is2026 ? 'var(--chart-gold)' : 'var(--chart-blue)',
                                lines: [
                                  { label: 'Total pages', value: yr.pages.toLocaleString() },
                                  { label: 'Books finished', value: `${yr.books}` },
                                  { label: 'Avg book length', value: `${avgVal} pages/book` },
                                ],
                              };
                              return (
                                <g
                                  key={yr.year}
                                  style={{ cursor: 'pointer' }}
                                  onMouseEnter={(e) => showTip(e, payload)}
                                  onMouseMove={(e) => moveTip(e, payload)}
                                  onMouseLeave={hideTip}
                                >
                                  <rect
                                    x={cx - barW / 2}
                                    y={topY}
                                    width={barW}
                                    height={h}
                                    fill={is2026 ? 'var(--chart-gold)' : 'var(--chart-blue)'}
                                    fillOpacity={is2026 ? 0.85 : 0.34}
                                  />
                                  <rect
                                    x={cx - barW / 2}
                                    y={topY}
                                    width={barW}
                                    height={h}
                                    fill="url(#books-arc-lattice)"
                                    opacity={is2026 ? 0.48 : 0.25}
                                  />
                                  <text x={cx} y={topY - 7} textAnchor="middle" fill={is2026 ? 'var(--ink-primary)' : 'var(--ink-muted)'} fontSize={10.5} fontWeight={is2026 ? 700 : 600}>
                                    {`${(yr.pages / 1000).toFixed(1)}k`}
                                  </text>
                                  <text x={cx} y={py(0) + 17} textAnchor="middle" fill={is2026 ? 'var(--ink-primary)' : 'var(--ink-secondary)'} fontSize={12} fontWeight={is2026 ? 700 : 600}>
                                    {yr.year}
                                  </text>
                                  <text x={cx} y={py(0) + 31} textAnchor="middle" fill="var(--ink-muted)" fontSize={10} fontStyle="italic">
                                    {yr.books} bks
                                  </text>
                                </g>
                              );
                            })}

                            {/* Overlaid gilt avg-pages-per-book line */}
                            <path d={avgPath} fill="none" stroke="var(--ink-primary)" strokeWidth={3.4} strokeOpacity={0.14} strokeLinecap="round" strokeLinejoin="round" />
                            <path d={avgPath} fill="none" stroke="var(--chart-gold)" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" />
                            {avgPts.map(([x, y], i) => {
                              const yr = yearlyArc[i];
                              const is2026 = yr.year === 2026;
                              return is2026 ? (
                                <FlorilegiumFloret key={yr.year} cx={x} cy={y} color="var(--chart-gold)" size={6} gilded />
                              ) : (
                                <BlackworkDiamond key={yr.year} cx={x} cy={y} color="var(--chart-gold)" size={3.8} filled />
                              );
                            })}
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <svg viewBox={`0 0 ${mountain.MW} ${mountain.MH}`} style={{ width: '100%', minWidth: 380, height: 'auto', display: 'block' }}>
                      <defs>
                        <linearGradient id="reactPageGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--chart-gold)" stopOpacity="0.2" />
                          <stop offset="100%" stopColor="var(--chart-gold)" stopOpacity="0.01" />
                        </linearGradient>
                      </defs>
                      {[5000, 10000, 15000, 20000, 25000].map((p) => {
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
                      <line x1={mountain.MPL} y1={mountain.my(19957)} x2={mountain.MW - mountain.MPR} y2={mountain.my(19957)} stroke="var(--ink-muted)" strokeDasharray="3 4" />
                      <text x={mountain.MPL + 6} y={mountain.my(19957) + 13} fill="var(--ink-muted)" fontSize={11} fontStyle="italic" fontWeight={600}>2024: 19,957p</text>
                      <line x1={mountain.MPL} y1={mountain.my(20826)} x2={mountain.MW - mountain.MPR} y2={mountain.my(20826)} stroke="var(--chart-green)" strokeWidth={1.3} strokeDasharray="4 3" />
                      <text x={mountain.MPL + 6} y={mountain.my(20826) - 5} fill="var(--ink-primary)" fontSize={11} fontStyle="italic" fontWeight={700}>2025: 20,826p</text>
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
                            { label: 'Avg daily pace', value: `~${Math.round(readingAnalytics.monthlyPace[i] ?? 0)} pages/day` },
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
                )}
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

      {/* INSIGHT 5 OF 5: GOODREADS DIVERGENCE */}
      {books.csvLoaded && (
        <>
          <BlackworkDivider variant="band" />
          <section className="bare-section">
            <InsightHeader
              kicker="Insight 5 of 5 · Taste vs. Crowd"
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
                  const dx = (v: number) => DPL + ((v + 2.35) / 3.95) * dcw;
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
                        const info = readingAnalytics.byTitle.get(b.title);
                        const payload = {
                          kicker: b.genre,
                          title: b.title,
                          subtitle: b.author,
                          color: col,
                          lines: [
                            { label: 'My rating', value: b.myRating ? `${b.myRating}★` : '—' },
                            { label: 'Goodreads avg', value: `${b.avgRating.toFixed(2)}★` },
                            { label: 'Difference', value: `${b.delta >= 0 ? '+' : ''}${b.delta.toFixed(2)}` },
                            ...(info && info.days !== null && info.ppd !== null
                              ? [{ label: 'Pace', value: `${info.days}d · ${Math.round(info.ppd)} p/d` }]
                              : []),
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
        {(() => {
          const tableOpen = showBooksTable || query.trim().length > 0 || sbFilter !== null;
          return (
            <>
              <div className="section-bar" style={{ marginBottom: tableOpen ? '0.85rem' : 0 }}>
                <h2 className="block-title">
                  <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
                  All Books ({filteredTable.length})
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', flexWrap: 'wrap' }}>
                  <input
                    type="search"
                    className="bare-input"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter title, author, genre"
                  />
                  <button
                    type="button"
                    className="disclosure-btn"
                    onClick={() => {
                      if (tableOpen) {
                        setShowBooksTable(false);
                        setQuery('');
                        setSbFilter(null);
                      } else {
                        setShowBooksTable(true);
                      }
                    }}
                  >
                    {tableOpen ? (
                      <>
                        Hide log <ChevronUp size={13} />
                      </>
                    ) : (
                      <>
                        Show full reading log <ChevronDown size={13} />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {tableOpen && (
                <div className="compact-scroll-table" style={{ maxHeight: 440 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Author</th>
                        <th>Window</th>
                        <th>Pace</th>
                        <th>Pages</th>
                        <th>Genre</th>
                        <th>Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTable.map((b, i) => {
                        const info = readingAnalytics.byTitle.get(b.title);
                        return (
                          <tr key={`${b.title}-${i}`} style={{ cursor: 'pointer' }} onClick={() => setSelectedTitle(b.title)}>
                            <td style={{ fontWeight: 600 }}>{b.title}</td>
                            <td style={{ color: 'var(--ink-secondary)' }}>{b.author}</td>
                            <td className="mono" style={{ whiteSpace: 'nowrap', color: 'var(--ink-muted)', fontSize: '0.82rem' }}>
                              {b.dateStarted ? `${fmtShortDate(b.dateStarted)} → ${fmtShortDate(b.dateRead)}` : fmtShortDate(b.dateRead)}
                            </td>
                            <td className="mono" style={{ whiteSpace: 'nowrap', color: 'var(--ink-secondary)', fontSize: '0.82rem' }}>
                              {info && info.days !== null && info.ppd !== null
                                ? `${info.days}d · ${Math.round(info.ppd)} p/d`
                                : '—'}
                            </td>
                            <td className="mono">{b.pages.toLocaleString()}</td>
                            <td style={{ color: 'var(--ink-secondary)' }}>{b.genre}</td>
                            <td className="mono">{b.myRating ? `${b.myRating}★` : '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          );
        })()}
      </section>

      <ChartTooltip tip={tip} />
    </div>
  );
}
