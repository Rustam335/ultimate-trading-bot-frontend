'use client';

import { useEffect, useRef, useState } from 'react';
import { engine, engineWsUrl, type Signal, type SignalKind } from '@/lib/engine';

const SIGNAL_COLOR: Record<SignalKind, string> = {
  BUY: 'var(--green)',
  SELL: 'var(--red)',
  HOLD: 'var(--orange)',
};

function fmtPct(v: string | number) {
  const n = typeof v === 'string' ? Number.parseFloat(v) : v;
  return `${(n * 100).toFixed(0)}%`;
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

type Props = {
  initial: Signal[];
  max?: number;
};

type NotifyPayload = { op: 'INSERT' | 'UPDATE' | 'DELETE'; id: string };

export function LiveSignalStream({ initial, max = 10 }: Props) {
  const [signals, setSignals] = useState<Signal[]>(initial);
  const [status, setStatus] = useState<'connecting' | 'live' | 'offline'>('connecting');
  const flashIdRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let ws: WebSocket | null = null;
    let retry = 1000;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    function connect() {
      if (cancelled) return;
      setStatus('connecting');
      ws = new WebSocket(`${engineWsUrl()}/signals`);

      ws.onopen = () => {
        if (cancelled) return;
        setStatus('live');
        retry = 1000;
      };

      ws.onclose = () => {
        if (cancelled) return;
        setStatus('offline');
        ws = null;
        retryTimer = setTimeout(connect, retry);
        retry = Math.min(retry * 2, 30000);
      };

      ws.onerror = () => ws?.close();

      ws.onmessage = async (ev) => {
        let payload: NotifyPayload;
        try {
          payload = JSON.parse(ev.data);
        } catch {
          return;
        }

        if (payload.op === 'DELETE') {
          setSignals((prev) => prev.filter((s) => s.id !== payload.id));
          return;
        }

        try {
          const fresh = await engine.getSignal(payload.id);
          flashIdRef.current = fresh.id;
          setSignals((prev) => {
            const without = prev.filter((s) => s.id !== fresh.id);
            return [fresh, ...without].slice(0, max);
          });
          // clear flash marker after animation
          setTimeout(() => {
            if (flashIdRef.current === fresh.id) flashIdRef.current = null;
          }, 1500);
        } catch {
          // engine reachable to send WS but /signals/{id} returned error — ignore
        }
      };
    }

    connect();

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      ws?.close();
    };
  }, [max]);

  const dot = {
    connecting: { color: 'var(--muted-2)', label: 'CONNECTING' },
    live: { color: 'var(--green)', label: 'LIVE' },
    offline: { color: 'var(--red)', label: 'OFFLINE' },
  }[status];

  return (
    <>
      <div className="flex items-center mb-3">
        <div className="text-[10px] tracking-[3px]" style={{ color: 'var(--muted)' }}>
          SIGNAL STREAM
        </div>
        <span
          className="ml-auto inline-flex items-center gap-1.5 text-[10px] tracking-[2px]"
          style={{ color: dot.color }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background: dot.color,
              animation: status === 'live' ? 'pulse 1.6s ease-in-out infinite' : 'none',
            }}
          />
          {dot.label}
        </span>
      </div>

      {signals.length === 0 ? (
        <div
          className="rounded-lg border border-dashed p-8 text-center text-xs"
          style={{ borderColor: 'var(--border)', color: 'var(--muted-2)' }}
        >
          Belum ada sinyal. Trigger via Strategy page atau tunggu Market Scanner n8n.
        </div>
      ) : (
        <ul className="grid gap-1.5">
          {signals.map((s) => {
            const color = SIGNAL_COLOR[s.signal];
            const isFlash = flashIdRef.current === s.id;
            return (
              <li
                key={s.id}
                className="flex items-center gap-3 text-xs px-3 py-2 rounded-md transition-colors"
                style={{
                  background: isFlash
                    ? `color-mix(in oklab, ${color} 18%, var(--card-2))`
                    : 'var(--card-2)',
                }}
              >
                <span style={{ color: 'var(--muted)' }} className="tabular-nums">
                  {fmtTime(s.created_at)}
                </span>
                <span className="font-medium min-w-[90px]">{s.symbol}</span>
                <span style={{ color: 'var(--muted-2)' }} className="min-w-[24px]">
                  {s.timeframe}
                </span>
                <span
                  className="rounded px-2 py-0.5 text-[10px] font-bold tracking-[1px]"
                  style={{
                    color,
                    background: `color-mix(in oklab, ${color} 12%, transparent)`,
                    border: `1px solid color-mix(in oklab, ${color} 35%, transparent)`,
                  }}
                >
                  {s.signal}
                </span>
                <span style={{ color }} className="font-medium tabular-nums">
                  {fmtPct(s.confidence)}
                </span>
                <span
                  className="ml-auto truncate"
                  style={{ color: 'var(--muted-2)' }}
                  title={s.reason ?? ''}
                >
                  {s.reason ?? '—'}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
