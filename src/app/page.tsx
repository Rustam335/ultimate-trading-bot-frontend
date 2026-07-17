import { PageHeader } from '@/components/PageHeader';
import { KpiCard } from '@/components/KpiCard';
import { EngineError } from '@/components/EngineError';
import { LiveSignalStream } from '@/components/LiveSignalStream';
import { engine, type Signal, type Strategy } from '@/lib/engine';

function avg(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function fmtPct(v: number) {
  return `${(v * 100).toFixed(0)}%`;
}

export default async function DashboardPage() {
  let strategies: Strategy[];
  let signals: Signal[];
  try {
    [strategies, signals] = await Promise.all([
      engine.listStrategies(),
      engine.listSignals({ limit: 10 }),
    ]);
  } catch (e) {
    return (
      <div className="flex flex-col">
        <PageHeader
          eyebrow="OVERVIEW"
          title="Dashboard"
          description="Real-time signals, open positions, dan kesehatan strategi."
          accent="var(--cyan)"
        />
        <EngineError message={(e as Error).message} />
      </div>
    );
  }

  const buys = signals.filter((s) => s.signal === 'BUY').length;
  const sells = signals.filter((s) => s.signal === 'SELL').length;
  const holds = signals.filter((s) => s.signal === 'HOLD').length;
  const avgConfidence = avg(signals.map((s) => Number.parseFloat(s.confidence)));

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="OVERVIEW"
        title="Dashboard"
        description="Snapshot strategi & sinyal terbaru dari engine."
        accent="var(--cyan)"
      />

      <section className="p-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="STRATEGIES AKTIF"
          value={String(strategies.length)}
          hint={`${strategies.filter((s) => s.mode === 'live').length} live, sisanya paper`}
          color="var(--cyan)"
        />
        <KpiCard
          label="SINYAL TERBARU"
          value={String(signals.length)}
          hint={`${buys} BUY · ${sells} SELL · ${holds} HOLD`}
          color="var(--violet)"
        />
        <KpiCard
          label="OPEN POSITIONS"
          value="—"
          hint="Endpoint /trades belum ada"
          color="var(--gold)"
        />
        <KpiCard
          label="AI CONFIDENCE AVG"
          value={signals.length > 0 ? fmtPct(avgConfidence) : '—'}
          hint={signals.length > 0 ? `dari ${signals.length} sinyal terakhir` : 'Belum ada sinyal'}
          color="var(--orange)"
        />
        <KpiCard
          label="WIN RATE"
          value="—"
          hint="Minimal 30 trade closed"
          color="var(--green)"
        />
      </section>

      <section className="px-6 pb-6 grid gap-4 lg:grid-cols-3">
        <div
          className="rounded-xl border p-5 lg:col-span-2"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <LiveSignalStream initial={signals} max={10} />
        </div>

        <div
          className="rounded-xl border p-5"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div
            className="text-[10px] tracking-[3px] mb-3"
            style={{ color: 'var(--muted)' }}
          >
            STRATEGI TERDAFTAR
          </div>
          {strategies.length === 0 ? (
            <div
              className="rounded-lg border border-dashed p-6 text-center text-xs"
              style={{ borderColor: 'var(--border)', color: 'var(--muted-2)' }}
            >
              Belum ada strategi. Jalankan{' '}
              <code style={{ color: 'var(--cyan)' }}>python -m engine.seed</code>.
            </div>
          ) : (
            <ul className="grid gap-2">
              {strategies.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs"
                  style={{ background: 'var(--card-2)' }}
                >
                  <div className="min-w-0">
                    <div className="font-medium truncate">{s.name}</div>
                    <div style={{ color: 'var(--muted-2)' }}>
                      {s.symbol} · {s.timeframe}
                    </div>
                  </div>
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
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}