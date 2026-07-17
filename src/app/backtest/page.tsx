import { PageHeader } from '@/components/PageHeader';
import { EngineError } from '@/components/EngineError';
import { BacktestRunner } from '@/components/BacktestRunner';
import { engine, type Strategy } from '@/lib/engine';

export default async function BacktestPage() {
  let strategies: Strategy[];
  try {
    strategies = await engine.listStrategies();
  } catch (e) {
    return (
      <div className="flex flex-col">
        <PageHeader
          eyebrow="VALIDASI"
          title="Backtest"
          description="Uji strategi pada data historis sebelum live."
          accent="var(--pink)"
        />
        <EngineError message={(e as Error).message} />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="VALIDASI"
        title="Backtest"
        description="Replay historical OHLCV via Gate. Skip Ollama (deterministik) — entry pure score-based, exit di SL/TP atau end-of-data."
        accent="var(--pink)"
      />
      <section className="p-6">
        <BacktestRunner strategies={strategies} />
      </section>
    </div>
  );
}
