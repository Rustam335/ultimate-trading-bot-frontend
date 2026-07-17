'use client';

import { useEffect, useRef } from 'react';

type Props = {
  /** TradingView symbol — format `EXCHANGE:SYMBOL` (e.g. `GATEIO:BTCUSDT`, `IDX:BBCA`, `OANDA:EURUSD`) */
  tvSymbol: string;
  /** Default interval — 1, 5, 15, 30, 60, 240, D, W */
  interval?: '1' | '5' | '15' | '30' | '60' | '240' | 'D' | 'W';
  height?: number;
  theme?: 'light' | 'dark';
};

/**
 * TradingView Advanced Chart Widget — embedded via official iframe loader.
 * Free for personal/non-commercial use. Watermark "TradingView" wajib visible (sudah default).
 *
 * Docs: https://www.tradingview.com/widget/advanced-chart/
 */
export function TradingViewChart({
  tvSymbol,
  interval = '60',
  height = 480,
  theme = 'dark',
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    // Clear any previous embed
    node.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.async = true;
    script.type = 'text/javascript';
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: tvSymbol,
      interval,
      timezone: 'Asia/Jakarta',
      theme,
      style: '1',
      locale: 'id',
      toolbar_bg: '#0A1020',
      enable_publishing: false,
      allow_symbol_change: true,
      hide_side_toolbar: false,
      studies: ['MASimple@tv-basicstudies', 'RSI@tv-basicstudies'],
      support_host: 'https://www.tradingview.com',
    });
    node.appendChild(script);
  }, [tvSymbol, interval, theme]);

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container"
      style={{
        height,
        width: '100%',
        background: 'var(--card-2)',
        borderRadius: 8,
        overflow: 'hidden',
      }}
    />
  );
}
