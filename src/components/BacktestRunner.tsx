'use client';

import { useMemo, useState } from 'react';
import { engine, type BacktestResult, type Strategy } from '@/lib/engine';

type Props = { strategies: Strategy[] };

function isoLocal(d: Date) {
  // YYYY-MM-DDTHH:mm  format yang diterima <input type="datetime-local">
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

function fmt$(n: number) {
  return `${n >= 0 ? '+' : ''}$${n.toFixed(2)}`;
}

export function BacktestRunner({ strategies }: Props) {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [strategyId, setStrategyId] = useState(strategies[0]?.id ?? '');
  const [start, setStart] = useState(isoLocal(weekAgo));
  const [end, setEnd] = useState(isoLocal(now));
  const [capital, setCapital] = useState(10_000);
  const [feePct, setFeePct] = useState(0.1);
  const [slipPct, setSlipPct] = useState(0.05);

  const [result, setResult] = useState<BacktestResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    if (!strategyId) {
      setError('Pilih strategi dulu');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await engine.runBacktest({
        strategy_id: strategyId,
        start: new Date(start).toISOString(),
        end: new Date(end).toISOString(),
        initial_capital: capital,
        fee_pct: feePct / 100,
        slippage_pct: slipPct / 100,
      });
      setResult(res);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6">
      <FormCard
        strategies={strategies}
        strategyId={strategyId}
        setStrategyId={setStrategyId}
        start={start}
        setStart={setStart}
        end={end}
        setEnd={setEnd}
        capital={capital}
        setCapital={setCapital}
        feePct={feePct}
        setFeePct={setFeePct}
        slipPct={slipPct}
        setSlipPct={setSlipPct}
        onRun={run}
        loading={loading}
        error={error}
      />

      {result && <Results result={result} />}
    </div>
  );
}

function FormCard(props: {
  strategies: Strategy[];
  strategyId: string;
  setStrategyId: (v: string) => void;
  start: string;
  setStart: (v: string) => void;
  end: string;
  setEnd: (v: string) => void;
  capital: number;
  setCapital: (v: number) => void;
  feePct: number;
  setFeePct: (v: number) => void;
  slipPct: number;
  setSlipPct: (v: number) => void;
  onRun: () => void;
  loading: boolean;
  error: string | null;
}) {
  return (
    <div
      className="rounded-xl border p-5 grid gap-4 max-w-3xl"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <Field label="STRATEGI">
        <select
          value={props.strategyId}
          onChange={(e) => props.setStrategyId(e.target.value)}
          className="px-3 py-2 rounded-md text-sm outline-none"
          style={{
            background: 'var(--card-2)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
          }}
        >
          {props.strategies.length === 0 ? (
            <option value="">— belum ada strategi —</option>
          ) : (
            props.strategies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.symbol} {s.timeframe} — {s.name}
              </option>
            ))
          )}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="START">
          <DateInput value={props.start} onChange={props.setStart} />
        </Field>
        <Field label="END">
          <DateInput value={props.end} onChange={props.setEnd} />
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="CAPITAL ($)" hint="Modal awal">
          <NumberInput value={props.capital} onChange={props.setCapital} step={100} />
        </Field>
        <Field label="FEE (%)" hint="Per leg, default 0.1%">
          <NumberInput value={props.feePct} onChange={props.setFeePct} step={0.01} />
        </Field>
        <Field label="SLIPPAGE (%)" hint="Default 0.05%">
          <NumberInput value={props.slipPct} onChange={props.setSlipPct} step={0.01} />
        </Field>
      </div>
      {props.error && (
        <div className="text-xs" style={{ color: 'var(--red)' }}>
          {props.error}
        </div>
      )}
      <div className="flex justify-end">
        <button
          onClick={props.onRun}
          disabled={props.loading || !props.strategyId}
          className="px-5 py-2 rounded-md text-xs tracking-[2px] font-bold disabled:opacity-40"
          style={{
            background: 'color-mix(in oklab, var(--pink) 18%, transparent)',
            color: 'var(--pink)',
            border: '1px solid color-mix(in oklab, var(--pink) 40%, transparent)',
          }}
        >
          {props.loading ? 'RUNNING…' : 'RUN BACKTEST ▶'}
        </button>
      </div>
    </div>
  );
}

function Results({ result }: { result: BacktestResult }) {
  const m = result.metrics;
  const profitColor =
    m.net_profit > 0 ? 'var(--green)' : m.net_profit < 0 ? 'var(--red)' : 'var(--muted-2)';

  return (
    <div className="grid gap-4 max-w-5xl">
      {/* Metrics row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Metric label="NET PROFIT" value={fmt$(m.net_profit)} sub={`${m.net_profit_pct >= 0 ? '+' : ''}${m.net_profit_pct}%`} color={profitColor} />
        <Metric label="MAX DRAWDOWN" value={`-${m.max_drawdown_pct}%`} sub="dari peak equity" color="var(--orange)" />
        <Metric label="WIN RATE" value={`${m.win_rate_pct}%`} sub={`${m.num_trades} trade total`} color="var(--cyan)" />
        <Metric label="EXPECTANCY" value={fmt$(m.expectancy)} sub="per trade" color="var(--violet)" />
      </div>

      {/* Equity curve */}
      <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="text-[10px] tracking-[3px] mb-3" style={{ color: 'var(--muted)' }}>
          EQUITY CURVE — {result.params.symbol} {result.params.timeframe} · {result.params.candles_used} candles
        </div>
        <EquityChart points={result.equity_curve} />
      </div>

      {/* Trades table */}
      {result.trades.length > 0 && (
        <div
          className="rounded-xl border overflow-hidden"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left" style={{ background: 'var(--card-2)', color: 'var(--muted)' }}>
                <th className="px-4 py-3 tracking-[2px]">OPENED</th>
                <th className="px-4 py-3 tracking-[2px]">CLOSED</th>
                <th className="px-4 py-3 tracking-[2px] text-right">ENTRY</th>
                <th className="px-4 py-3 tracking-[2px] text-right">EXIT</th>
                <th className="px-4 py-3 tracking-[2px]">REASON</th>
                <th className="px-4 py-3 tracking-[2px] text-right">PNL</th>
                <th className="px-4 py-3 tracking-[2px] text-right">PNL %</th>
              </tr>
            </thead>
            <tbody>
              {result.trades.map((t, i) => {
                const c = t.pnl >= 0 ? 'var(--green)' : 'var(--red)';
                return (
                  <tr key={i} className="border-t" style={{ borderColor: 'var(--border)' }}>
                    <td className="px-4 py-3" style={{ color: 'var(--muted-2)' }}>
                      {new Date(t.opened_at).toLocaleString('en-GB', {
                        month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--muted-2)' }}>
                      {new Date(t.closed_at).toLocaleString('en-GB', {
                        month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{t.entry.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{t.exit.toFixed(2)}</td>
                    <td className="px-4 py-3 uppercase" style={{ color: 'var(--muted)' }}>
                      {t.exit_reason}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium" style={{ color: c }}>
                      {fmt$(t.pnl)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums" style={{ color: c }}>
                      {t.pnl_pct >= 0 ? '+' : ''}{t.pnl_pct.toFixed(2)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function EquityChart({ points }: { points: { timestamp: string; equity: number }[] }) {
  const path = useMemo(() => {
    if (points.length < 2) return '';
    const W = 800, H = 200;
    const min = Math.min(...points.map((p) => p.equity));
    const max = Math.max(...points.map((p) => p.equity));
    const range = max - min || 1;
    return points
      .map((p, i) => {
        const x = (i / (points.length - 1)) * W;
        const y = H - ((p.equity - min) / range) * H;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points]);

  if (!path) {
    return (
      <div className="text-xs text-center py-8" style={{ color: 'var(--muted-2)' }}>
        Tidak cukup data untuk chart
      </div>
    );
  }

  const initial = points[0]?.equity ?? 0;
  const final = points[points.length - 1]?.equity ?? 0;
  const profitable = final >= initial;

  return (
    <svg viewBox="0 0 800 200" className="w-full h-48">
      <line x1="0" y1="100" x2="800" y2="100" stroke="var(--border)" strokeDasharray="2 4" />
      <path
        d={path}
        fill="none"
        stroke={profitable ? 'var(--green)' : 'var(--red)'}
        strokeWidth="1.5"
      />
    </svg>
  );
}

function Metric({
  label, value, sub, color,
}: { label: string; value: string; sub?: string; color: string }) {
  return (
    <div
      className="rounded-xl p-4 border"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="text-[10px] tracking-[2px]" style={{ color: 'var(--muted)' }}>
        {label}
      </div>
      <div className="mt-2 text-xl font-black tabular-nums" style={{ color }}>
        {value}
      </div>
      {sub && (
        <div className="mt-1 text-[11px]" style={{ color: 'var(--muted-2)' }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function Field({
  label, hint, children,
}: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-[10px] tracking-[2px]" style={{ color: 'var(--muted)' }}>
        {label}
      </span>
      {children}
      {hint && (
        <span className="text-[11px]" style={{ color: 'var(--muted-2)' }}>
          {hint}
        </span>
      )}
    </label>
  );
}

function NumberInput({
  value, onChange, step,
}: { value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <input
      type="number"
      step={step}
      value={value}
      onChange={(e) => onChange(Number.parseFloat(e.target.value) || 0)}
      className="px-3 py-2 rounded-md text-sm outline-none"
      style={{
        background: 'var(--card-2)',
        color: 'var(--foreground)',
        border: '1px solid var(--border)',
      }}
    />
  );
}

function DateInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="datetime-local"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 rounded-md text-sm outline-none"
      style={{
        background: 'var(--card-2)',
        color: 'var(--foreground)',
        border: '1px solid var(--border)',
      }}
    />
  );
}
