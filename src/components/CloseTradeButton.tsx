'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { engine } from '@/lib/engine';

type Props = { tradeId: string };

export function CloseTradeButton({ tradeId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function close() {
    setLoading(true);
    setErr(null);
    try {
      await engine.closeTrade(tradeId);
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={close}
        disabled={loading}
        title={err ?? 'Close at current market price'}
        className="px-2 py-1 rounded text-[10px] font-bold tracking-[1px] disabled:opacity-40"
        style={{
          background: 'color-mix(in oklab, var(--orange) 12%, transparent)',
          color: 'var(--orange)',
          border: '1px solid color-mix(in oklab, var(--orange) 35%, transparent)',
        }}
      >
        {loading ? 'CLOSING…' : err ? 'RETRY' : 'CLOSE'}
      </button>
      {err && (
        <span className="text-[10px] ml-2" style={{ color: 'var(--red)' }} title={err}>
          {err.length > 30 ? err.slice(0, 30) + '…' : err}
        </span>
      )}
    </>
  );
}
