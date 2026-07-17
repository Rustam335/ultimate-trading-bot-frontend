import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { EngineError } from '@/components/EngineError';
import { engine, type Strategy } from '@/lib/engine';

function fmtPct(v: string | number) {
  const n = typeof v === 'string' ? Number.parseFloat(v) : v;
  return `${(n * 100).toFixed(0)}%`;
}

export default async function StrategyPage() {
  let strategies: Strategy[];
  try {
    strategies = await engine.listStrategies();
  } catch (e) {
    return (
      <div className="flex flex-col">
        <PageHeader
          eyebrow="WIZARD"
          title="Strategy Builder"
          description="Konfigurasi indikator, risk, dan AI per strategi."
          accent="var(--gold)"
        />
        <EngineError message={(e as Error).message} />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="WIZARD"
        title="Strategy Builder"
        description={`${strategies.length} strategi terdaftar.`}
        accent="var(--gold)"
      />

      <section className="p-6 grid gap-4">
        <div className="flex justify-end">
          <Link
            href="/strategy/new"
            className="px-4 py-2 rounded-md text-xs tracking-[2px] font-bold"
            style={{
              background: 'color-mix(in oklab, var(--gold) 18%, transparent)',
              color: 'var(--gold)',
              border: '1px solid color-mix(in oklab, var(--gold) 40%, transparent)',
            }}
          >
            + BUAT STRATEGI
          </Link>
        </div>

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
                <th className="px-4 py-3 tracking-[2px]">NAME</th>
                <th className="px-4 py-3 tracking-[2px]">MARKET</th>
                <th className="px-4 py-3 tracking-[2px]">SYMBOL</th>
                <th className="px-4 py-3 tracking-[2px]">TF</th>
                <th className="px-4 py-3 tracking-[2px]">MODE</th>
                <th className="px-4 py-3 tracking-[2px] text-right">EMA</th>
                <th className="px-4 py-3 tracking-[2px] text-right">RSI</th>
                <th className="px-4 py-3 tracking-[2px] text-right">RISK</th>
                <th className="px-4 py-3 tracking-[2px] text-right">CONF MIN</th>
                <th className="px-4 py-3 tracking-[2px]">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {strategies.map((s) => (
                <tr key={s.id} className="border-t" style={{ borderColor: 'var(--border)' }}>
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/strategy/${s.id}`} style={{ color: 'var(--gold)' }}>
                      {s.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="rounded px-2 py-0.5 text-[10px] tracking-[1px] font-bold"
                      style={{
                        color: s.market === 'forex' ? 'var(--violet)' : 'var(--cyan)',
                        background:
                          s.market === 'forex'
                            ? 'color-mix(in oklab, var(--violet) 12%, transparent)'
                            : 'color-mix(in oklab, var(--cyan) 12%, transparent)',
                        border: `1px solid color-mix(in oklab, ${s.market === 'forex' ? 'var(--violet)' : 'var(--cyan)'} 30%, transparent)`,
                      }}
                    >
                      {(s.market || 'spot').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--cyan)' }}>{s.symbol}</td>
                  <td className="px-4 py-3" style={{ color: 'var(--muted-2)' }}>{s.timeframe}</td>
                  <td className="px-4 py-3">
                    <span
                      className="rounded px-2 py-0.5 text-[10px] tracking-[1px] font-bold"
                      style={{
                        color: s.mode === 'live' ? 'var(--green)' : 'var(--muted-2)',
                        background:
                          s.mode === 'live'
                            ? 'color-mix(in oklab, var(--green) 12%, transparent)'
                            : 'transparent',
                        border:
                          s.mode === 'live'
                            ? '1px solid color-mix(in oklab, var(--green) 35%, transparent)'
                            : '1px solid var(--border)',
                      }}
                    >
                      {s.mode.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right" style={{ color: 'var(--muted-2)' }}>
                    {s.ema_fast}/{s.ema_slow}
                  </td>
                  <td className="px-4 py-3 text-right" style={{ color: 'var(--muted-2)' }}>
                    {s.rsi_length}
                  </td>
                  <td className="px-4 py-3 text-right" style={{ color: 'var(--muted-2)' }}>
                    {fmtPct(Number.parseFloat(s.risk_percent) / 100)}
                  </td>
                  <td className="px-4 py-3 text-right" style={{ color: 'var(--muted-2)' }}>
                    {fmtPct(s.confidence_threshold)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-block h-2 w-2 rounded-full mr-2"
                      style={{
                        background: s.is_active ? 'var(--green)' : 'var(--muted)',
                      }}
                    />
                    <span style={{ color: s.is_active ? 'var(--green)' : 'var(--muted-2)' }}>
                      {s.is_active ? 'active' : 'paused'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div
          className="rounded-xl border p-4 text-xs"
          style={{ background: 'var(--card)', borderColor: 'var(--border)', color: 'var(--muted-2)' }}
        >
          Trigger run via{' '}
          <code style={{ color: 'var(--cyan)' }}>
            POST {process.env.NEXT_PUBLIC_ENGINE_BASE_URL ?? 'http://localhost:8000'}/strategies/&lt;id&gt;/run
          </code>
          . Wizard 5-langkah akan mengisi tabel ini dari UI.
        </div>
      </section>
    </div>
  );
}