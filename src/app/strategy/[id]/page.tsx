import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { EngineError } from '@/components/EngineError';
import { TradingViewChart } from '@/components/TradingViewChart';
import { engine, type Signal, type SignalKind, type Strategy } from '@/lib/engine';

const SIGNAL_COLOR: Record<SignalKind, string> = {
  BUY: 'var(--green)',
  SELL: 'var(--red)',
  HOLD: 'var(--orange)',
};

const SOURCE_COLOR: Record<string, string> = {
  engine: 'var(--cyan)',
  tradingview: 'var(--violet)',
};

function tfToTV(tf: string): '1' | '5' | '15' | '30' | '60' | '240' | 'D' | 'W' {
  const m: Record<string, '1' | '5' | '15' | '30' | '60' | '240' | 'D' | 'W'> = {
    '1m': '1', '5m': '5', '15m': '15', '30m': '30',
    '1h': '60', '60m': '60',
    '4h': '240',
    '1d': 'D', '1w': 'W',
  };
  return m[tf] ?? '60';
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit',
  });
}

export default async function StrategyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let strategy: Strategy;
  let signals: Signal[];
  try {
    [strategy, signals] = await Promise.all([
      engine.getStrategy(id),
      engine.listSignals({ strategyId: id, limit: 30 }),
    ]);
  } catch (e) {
    return (
      <div className="flex flex-col">
        <PageHeader eyebrow="STRATEGY" title="Detail" accent="var(--gold)" />
        <EngineError message={(e as Error).message} />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow={`${(strategy.market ?? 'spot').toUpperCase()} · ${strategy.timeframe}`}
        title={strategy.name}
        description={`${strategy.symbol} · mode ${strategy.mode} · EMA ${strategy.ema_fast}/${strategy.ema_slow} · conf min ${(Number(strategy.confidence_threshold) * 100).toFixed(0)}%`}
        accent="var(--gold)"
      />

      <section className="p-6 grid gap-6 max-w-6xl">
        {/* TradingView Chart */}
        <div
          className="rounded-xl border p-4"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="flex justify-between items-baseline mb-3">
            <div className="text-[10px] tracking-[3px]" style={{ color: 'var(--muted)' }}>
              CHART · {strategy.tv_symbol ?? strategy.symbol}
            </div>
            <Link
              href="/strategy"
              className="text-[10px] tracking-[2px]"
              style={{ color: 'var(--muted-2)' }}
            >
              ← BACK TO LIST
            </Link>
          </div>
          {strategy.tv_symbol && (
            <TradingViewChart
              tvSymbol={strategy.tv_symbol}
              interval={tfToTV(strategy.timeframe)}
              height={500}
            />
          )}
        </div>

        {/* Webhook setup info */}
        <div
          className="rounded-xl border p-5"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="text-[10px] tracking-[3px] mb-3" style={{ color: 'var(--violet)' }}>
            TRADINGVIEW WEBHOOK SETUP
          </div>
          <div className="text-xs space-y-2" style={{ color: 'var(--muted-2)' }}>
            <p>
              Hubungkan TradingView alert ke strategi ini via webhook. Signal yang masuk akan
              tercatat sebagai{' '}
              <code style={{ color: 'var(--violet)' }}>source=tradingview</code>.
            </p>
            <div>
              <span style={{ color: 'var(--muted)' }}>Webhook URL:</span>
              <code
                className="block mt-1 p-2 rounded text-[11px] break-all"
                style={{ background: 'var(--card-2)', color: 'var(--cyan)' }}
              >
                {`{ENGINE_BASE_URL}/webhooks/tradingview/${strategy.id}?token=${strategy.webhook_token ?? '<TOKEN>'}`}
              </code>
            </div>
            {!strategy.webhook_token && (
              <p style={{ color: 'var(--orange)' }}>
                ⚠️ Belum ada token. POST{' '}
                <code>/strategies/{strategy.id}/rotate_webhook_token</code> untuk generate.
              </p>
            )}
            <div>
              <span style={{ color: 'var(--muted)' }}>Message body (JSON):</span>
              <pre
                className="block mt-1 p-2 rounded text-[11px]"
                style={{ background: 'var(--card-2)', color: 'var(--green)', fontFamily: 'var(--font-mono)' }}
              >
{`{
  "signal": "BUY",
  "price": {{close}},
  "stop_loss": {{plot("SL")}},
  "take_profit": {{plot("TP")}},
  "confidence": 0.8,
  "reason": "Pine script alert"
}`}
              </pre>
            </div>
          </div>
        </div>

        {/* Recent signals */}
        <div
          className="rounded-xl border overflow-hidden"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div
            className="px-4 py-3 text-[10px] tracking-[3px]"
            style={{ color: 'var(--muted)', background: 'var(--card-2)' }}
          >
            RECENT SIGNALS — {signals.length}
          </div>
          {signals.length === 0 ? (
            <div className="p-8 text-center text-xs" style={{ color: 'var(--muted-2)' }}>
              Belum ada signal untuk strategi ini.
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left" style={{ color: 'var(--muted)' }}>
                  <th className="px-4 py-2 tracking-[2px]">TIME</th>
                  <th className="px-4 py-2 tracking-[2px]">SOURCE</th>
                  <th className="px-4 py-2 tracking-[2px]">SIGNAL</th>
                  <th className="px-4 py-2 tracking-[2px] text-right">PRICE</th>
                  <th className="px-4 py-2 tracking-[2px] text-right">CONF</th>
                  <th className="px-4 py-2 tracking-[2px]">REASON</th>
                </tr>
              </thead>
              <tbody>
                {signals.map((s) => {
                  const sigColor = SIGNAL_COLOR[s.signal];
                  const srcColor = SOURCE_COLOR[(s as Signal & { source?: string }).source ?? 'engine'] ?? 'var(--muted-2)';
                  return (
                    <tr key={s.id} className="border-t" style={{ borderColor: 'var(--border)' }}>
                      <td className="px-4 py-2" style={{ color: 'var(--muted-2)' }}>{fmtTime(s.created_at)}</td>
                      <td className="px-4 py-2">
                        <span
                          className="text-[10px] tracking-[1px] font-bold px-1.5 py-0.5 rounded"
                          style={{ color: srcColor, background: `color-mix(in oklab, ${srcColor} 12%, transparent)`, border: `1px solid color-mix(in oklab, ${srcColor} 30%, transparent)` }}
                        >
                          {((s as Signal & { source?: string }).source ?? 'engine').toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className="text-[10px] tracking-[1px] font-bold px-2 py-0.5 rounded"
                          style={{ color: sigColor, background: `color-mix(in oklab, ${sigColor} 12%, transparent)`, border: `1px solid color-mix(in oklab, ${sigColor} 35%, transparent)` }}
                        >
                          {s.signal}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums">{Number(s.market_price).toLocaleString(undefined, { maximumFractionDigits: 4 })}</td>
                      <td className="px-4 py-2 text-right" style={{ color: sigColor }}>
                        {(Number(s.confidence) * 100).toFixed(0)}%
                      </td>
                      <td className="px-4 py-2 max-w-md truncate" style={{ color: 'var(--muted-2)' }} title={s.reason ?? ''}>
                        {s.reason ?? '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
