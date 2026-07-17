import { PageHeader } from '@/components/PageHeader';
import { EngineError } from '@/components/EngineError';
import { engine, type Signal, type SignalKind } from '@/lib/engine';

const SIGNAL_COLOR: Record<SignalKind, string> = {
  BUY: 'var(--green)',
  SELL: 'var(--red)',
  HOLD: 'var(--orange)',
};

function fmtPct(n: string | number | null) {
  if (n == null) return '—';
  const v = typeof n === 'string' ? Number.parseFloat(n) : n;
  return `${(v * 100).toFixed(0)}%`;
}

function fmtNum(n: string | number | null) {
  if (n == null) return '—';
  const v = typeof n === 'string' ? Number.parseFloat(n) : n;
  return v.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

function fmtTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('en-GB', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default async function SignalsPage() {
  let signals: Signal[];
  try {
    signals = await engine.listSignals({ limit: 100 });
  } catch (e) {
    return (
      <div className="flex flex-col">
        <PageHeader
          eyebrow="OUTPUT"
          title="Signals"
          description="Semua sinyal yang dihasilkan engine — termasuk yang ditolak guardrail."
          accent="var(--violet)"
        />
        <EngineError message={(e as Error).message} />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="OUTPUT"
        title="Signals"
        description={`${signals.length} sinyal terbaru dari engine.`}
        accent="var(--violet)"
      />

      <section className="p-6">
        {signals.length === 0 ? (
          <div
            className="rounded-xl border border-dashed p-10 text-center text-sm"
            style={{ borderColor: 'var(--border)', color: 'var(--muted-2)' }}
          >
            Belum ada sinyal. Trigger via{' '}
            <code style={{ color: 'var(--cyan)' }}>POST /strategies/&lt;id&gt;/run</code> atau
            tunggu Market Scanner di n8n.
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
                  style={{
                    background: 'var(--card-2)',
                    color: 'var(--muted)',
                  }}
                >
                  <th className="px-4 py-3 tracking-[2px]">TIME</th>
                  <th className="px-4 py-3 tracking-[2px]">SOURCE</th>
                  <th className="px-4 py-3 tracking-[2px]">PAIR</th>
                  <th className="px-4 py-3 tracking-[2px]">TF</th>
                  <th className="px-4 py-3 tracking-[2px]">SIGNAL</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">CONFIDENCE</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">PRICE</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">SL</th>
                  <th className="px-4 py-3 tracking-[2px] text-right">TP1</th>
                  <th className="px-4 py-3 tracking-[2px]">REASON</th>
                </tr>
              </thead>
              <tbody>
                {signals.map((s) => {
                  const color = SIGNAL_COLOR[s.signal];
                  return (
                    <tr
                      key={s.id}
                      className="border-t"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <td className="px-4 py-3" style={{ color: 'var(--muted-2)' }}>
                        {fmtTime(s.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="rounded px-1.5 py-0.5 text-[9px] font-bold tracking-[1px]"
                          style={{
                            color: s.source === 'tradingview' ? 'var(--violet)' : 'var(--cyan)',
                            background: `color-mix(in oklab, ${s.source === 'tradingview' ? 'var(--violet)' : 'var(--cyan)'} 12%, transparent)`,
                            border: `1px solid color-mix(in oklab, ${s.source === 'tradingview' ? 'var(--violet)' : 'var(--cyan)'} 30%, transparent)`,
                          }}
                        >
                          {(s.source ?? 'engine').toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium">{s.symbol}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--muted-2)' }}>
                        {s.timeframe}
                      </td>
                      <td className="px-4 py-3">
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
                      </td>
                      <td
                        className="px-4 py-3 text-right font-medium"
                        style={{ color }}
                      >
                        {fmtPct(s.confidence)}
                      </td>
                      <td className="px-4 py-3 text-right">{fmtNum(s.market_price)}</td>
                      <td
                        className="px-4 py-3 text-right"
                        style={{ color: 'var(--muted-2)' }}
                      >
                        {fmtNum(s.stop_loss)}
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        style={{ color: 'var(--muted-2)' }}
                      >
                        {fmtNum(s.take_profit_1)}
                      </td>
                      <td
                        className="px-4 py-3 max-w-md truncate"
                        style={{ color: 'var(--muted-2)' }}
                        title={s.reason ?? ''}
                      >
                        {s.reason ?? '—'}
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