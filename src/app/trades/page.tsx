import { PageHeader } from '@/components/PageHeader';
import { EngineError } from '@/components/EngineError';
import { CloseTradeButton } from '@/components/CloseTradeButton';
import { engine, type Trade, type TradeStatus } from '@/lib/engine';

const STATUS_COLOR: Record<TradeStatus, string> = {
  open: 'var(--cyan)',
  closed: 'var(--muted-2)',
  cancelled: 'var(--muted)',
};

const SIDE_COLOR = { BUY: 'var(--green)', SELL: 'var(--red)' } as const;

function fmtNum(v: string | number | null) {
  if (v == null) return '—';
  const n = typeof v === 'string' ? Number.parseFloat(v) : v;
  return n.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

function fmtPct(v: string | number | null) {
  if (v == null) return '—';
  const n = typeof v === 'string' ? Number.parseFloat(v) : v;
  return `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`;
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default async function TradesPage() {
  let trades: Trade[];
  try {
    trades = await engine.listTrades({ limit: 100 });
  } catch (e) {
    return (
      <div className="flex flex-col">
        <PageHeader
          eyebrow="EKSEKUSI"
          title="Trades"
          description="Open positions, histori, dan equity curve."
          accent="var(--green)"
        />
        <EngineError message={(e as Error).message} />
      </div>
    );
  }

  const open = trades.filter((t) => t.status === 'open');
  const closed = trades.filter((t) => t.status === 'closed');
  const totalPnl = closed.reduce(
    (sum, t) => sum + (t.pnl ? Number.parseFloat(t.pnl) : 0),
    0,
  );

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="EKSEKUSI"
        title="Trades"
        description={`${open.length} open · ${closed.length} closed · realized PnL $${totalPnl.toFixed(2)}`}
        accent="var(--green)"
      />

      <section className="p-6">
        {trades.length === 0 ? (
          <div
            className="rounded-xl border border-dashed p-10 text-center text-sm"
            style={{ borderColor: 'var(--border)', color: 'var(--muted-2)' }}
          >
            Belum ada trade. Trigger via{' '}
            <code style={{ color: 'var(--cyan)' }}>POST /signals/&lt;id&gt;/execute</code> setelah
            ada sinyal BUY/SELL (bukan HOLD) dengan confidence ≥ threshold.
          </div>
        ) : (
          <div
            className="rounded-xl border overflow-hidden"
            style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
          >
            <table className="w-full text-xs">
              <thead>
                <tr
                  className="text-left"
                  style={{ background: 'var(--card-2)', color: 'var(--muted)' }}
                >
                  <th className="px-4 py-3 tracking-[2px]">OPENED</th>
                  <th className="px-4 py-3 tracking-[2px]">SIDE</th>
                  <th className="px-4 py-3 tracking-[2px]">STATUS</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">QTY</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">ENTRY</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">EXIT</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">SL</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">TP</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">PNL</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">PNL %</th>
                  <th className="px-4 py-3 tracking-[2px]"></th>
                </tr>
              </thead>
              <tbody>
                {trades.map((t) => {
                  const sideColor = SIDE_COLOR[t.side];
                  const statusColor = STATUS_COLOR[t.status];
                  const pnlNum = t.pnl ? Number.parseFloat(t.pnl) : null;
                  const pnlColor =
                    pnlNum == null
                      ? 'var(--muted-2)'
                      : pnlNum >= 0
                        ? 'var(--green)'
                        : 'var(--red)';
                  return (
                    <tr key={t.id} className="border-t" style={{ borderColor: 'var(--border)' }}>
                      <td className="px-4 py-3" style={{ color: 'var(--muted-2)' }}>
                        {fmtTime(t.opened_at)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="rounded px-2 py-0.5 text-[10px] font-bold tracking-[1px]"
                          style={{
                            color: sideColor,
                            background: `color-mix(in oklab, ${sideColor} 12%, transparent)`,
                            border: `1px solid color-mix(in oklab, ${sideColor} 35%, transparent)`,
                          }}
                        >
                          {t.side}
                        </span>
                      </td>
                      <td className="px-4 py-3" style={{ color: statusColor }}>
                        {t.status}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {fmtNum(t.quantity)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {fmtNum(t.entry_price)}
                      </td>
                      <td
                        className="px-4 py-3 text-right tabular-nums"
                        style={{ color: 'var(--muted-2)' }}
                      >
                        {fmtNum(t.exit_price)}
                      </td>
                      <td
                        className="px-4 py-3 text-right tabular-nums"
                        style={{ color: 'var(--muted-2)' }}
                      >
                        {fmtNum(t.stop_loss)}
                      </td>
                      <td
                        className="px-4 py-3 text-right tabular-nums"
                        style={{ color: 'var(--muted-2)' }}
                      >
                        {fmtNum(t.take_profit)}
                      </td>
                      <td
                        className="px-4 py-3 text-right tabular-nums font-medium"
                        style={{ color: pnlColor }}
                      >
                        {pnlNum == null ? '—' : `$${pnlNum.toFixed(2)}`}
                      </td>
                      <td
                        className="px-4 py-3 text-right tabular-nums"
                        style={{ color: pnlColor }}
                      >
                        {fmtPct(t.pnl_percent)}
                      </td>
                      <td className="px-4 py-3">
                        {t.status === 'open' && <CloseTradeButton tradeId={t.id} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
