import { useCallback, useState, type MouseEvent } from 'react';

export interface TooltipLine {
  label: string;
  value: string;
  color?: string;
}

export interface TooltipPayload {
  kicker?: string;
  title: string;
  subtitle?: string;
  color?: string;
  lines?: TooltipLine[];
  footer?: string;
}

export interface TooltipState {
  x: number;
  y: number;
  payload: TooltipPayload;
}

export function useChartTooltip() {
  const [tip, setTip] = useState<TooltipState | null>(null);

  const showTip = useCallback((e: MouseEvent, payload: TooltipPayload) => {
    setTip({ x: e.clientX, y: e.clientY, payload });
  }, []);

  const moveTip = useCallback((e: MouseEvent, payload?: TooltipPayload) => {
    setTip((prev) => {
      if (!prev && !payload) return null;
      return {
        x: e.clientX,
        y: e.clientY,
        payload: payload ?? prev!.payload,
      };
    });
  }, []);

  const hideTip = useCallback(() => {
    setTip(null);
  }, []);

  return { tip, showTip, moveTip, hideTip };
}
