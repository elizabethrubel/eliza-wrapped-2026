import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { TooltipState } from './useChartTooltip';

export function ChartTooltip({ tip }: { tip: TooltipState | null }) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = elRef.current;
    if (!el || !tip) return;
    const rect = el.getBoundingClientRect();
    setSize((prev) =>
      prev && Math.abs(prev.w - rect.width) < 1 && Math.abs(prev.h - rect.height) < 1
        ? prev
        : { w: rect.width, h: rect.height },
    );
  }, [tip]);

  if (!tip) return null;

  const { x, y, payload } = tip;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;

  const maxW = 290;
  const estH =
    66 +
    (payload.kicker ? 18 : 0) +
    (payload.subtitle ? 22 : 0) +
    (payload.lines ? payload.lines.length * 24 + 12 : 0) +
    (payload.footer ? 28 : 0);

  const boxW = size ? size.w : maxW;
  const boxH = size ? size.h : estH;
  const offset = 16;
  const pad = 12;

  const rawLeft = x + offset + boxW > vw - pad ? x - boxW - offset : x + offset;
  const left = Math.max(pad, Math.min(vw - boxW - pad, rawLeft));

  const rawTop = y + offset + boxH > vh - pad ? y - boxH - offset : y + offset;
  const top = Math.max(pad, Math.min(vh - boxH - pad, rawTop));

  return (
    <div
      ref={elRef}
      className="bw-tooltip"
      role="status"
      aria-live="polite"
      style={{ left, top, maxWidth: maxW }}
    >
      {payload.kicker && (
        <div className="bw-tooltip-kicker">
          {payload.color && (
            <span className="bw-tooltip-diamond" style={{ background: payload.color }} />
          )}
          <span>{payload.kicker}</span>
        </div>
      )}
      <div className="bw-tooltip-title">
        {!payload.kicker && payload.color && (
          <span className="bw-tooltip-diamond" style={{ background: payload.color }} />
        )}
        <span>{payload.title}</span>
      </div>
      {payload.subtitle && <div className="bw-tooltip-sub">{payload.subtitle}</div>}
      {payload.lines && payload.lines.length > 0 && (
        <div className="bw-tooltip-lines">
          {payload.lines.map((line) => (
            <div key={line.label} className="bw-tooltip-row">
              <span className="bw-tooltip-label">
                {line.color && (
                  <span className="bw-tooltip-diamond-sm" style={{ background: line.color }} />
                )}
                {line.label}
              </span>
              <strong className="bw-tooltip-val">{line.value}</strong>
            </div>
          ))}
        </div>
      )}
      {payload.footer && <div className="bw-tooltip-footer">{payload.footer}</div>}
    </div>
  );
}

/**
 * Editorial Insight Header: large serif claim + supporting narrative context
 * directly above each data visualization (evidence).
 */
export function InsightHeader({
  kicker,
  headline,
  summary,
  accentColor = 'var(--chart-gold)',
  controls,
}: {
  kicker: string;
  headline: ReactNode;
  summary?: ReactNode;
  accentColor?: string;
  controls?: ReactNode;
}) {
  return (
    <div className="insight-header">
      <div className="insight-header-top">
        <div className="insight-kicker">
          <span className="insight-kicker-diamond" style={{ background: accentColor }} />
          <span>{kicker}</span>
        </div>
        {controls && <div className="insight-controls">{controls}</div>}
      </div>
      <h2 className="insight-headline">{headline}</h2>
      {summary && <p className="insight-summary">{summary}</p>}
    </div>
  );
}
