'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { engine, type StrategyCreate } from '@/lib/engine';

type Form = Required<Omit<StrategyCreate, 'is_active'>> & { is_active: boolean };

const DEFAULT_FORM: Form = {
  name: '',
  market: 'spot',
  symbol: '',
  timeframe: '1h',
  ema_fast: 20,
  ema_slow: 50,
  rsi_length: 14,
  fib_lookback: 100,
  risk_percent: 1,
  confidence_threshold: 0.75,
  mode: 'paper',
  is_active: true,
};

const TIMEFRAMES_BY_MARKET: Record<string, string[]> = {
  spot: ['5m', '15m', '30m', '1h', '4h', '1d'],
  forex: ['5m', '15m', '30m', '1h', '4h', '1d'], // TwelveData free tier supports intraday
};

const MARKETS = [
  { value: 'spot', label: 'Crypto / Gold (CCXT)' },
  { value: 'forex', label: 'Forex (Alpha Vantage daily)' },
];

const SYMBOL_HINT_BY_MARKET: Record<string, string> = {
  spot: 'Format: BASE/QUOTE — contoh BTC/USDT, PAXG/USDT (gold)',
  forex: 'Format: BASE/QUOTE pair forex — contoh EUR/USD, GBP/USD, USD/JPY',
};

const STEPS = [
  { n: 1, label: 'Market', color: 'var(--cyan)' },
  { n: 2, label: 'Indikator', color: 'var(--gold)' },
  { n: 3, label: 'Risk', color: 'var(--violet)' },
  { n: 4, label: 'AI', color: 'var(--orange)' },
  { n: 5, label: 'Review', color: 'var(--green)' },
];

function aiPreset(threshold: number): string {
  if (threshold >= 0.85) return 'Conservative — sinyal jarang, presisi tinggi';
  if (threshold >= 0.70) return 'Balanced — recommended';
  return 'Aggressive — sinyal banyak, lebih banyak noise';
}

function validateStep(step: number, f: Form): string | null {
  if (step === 1) {
    if (!f.name.trim()) return 'Nama strategi wajib diisi';
    if (!/^[A-Z0-9]+\/[A-Z0-9]+$/.test(f.symbol))
      return 'Format symbol salah — contoh: BTC/USDT (crypto) atau EUR/USD (forex)';
    const allowed = TIMEFRAMES_BY_MARKET[f.market] ?? TIMEFRAMES_BY_MARKET.spot;
    if (!allowed.includes(f.timeframe)) return `Timeframe tidak valid untuk market ${f.market}`;
  }
  if (step === 2) {
    if (f.ema_fast >= f.ema_slow) return 'EMA fast harus < EMA slow';
    if (f.ema_fast < 2 || f.ema_fast > 500) return 'EMA fast antara 2 dan 500';
    if (f.ema_slow < 2 || f.ema_slow > 500) return 'EMA slow antara 2 dan 500';
    if (f.rsi_length < 2 || f.rsi_length > 200) return 'RSI length antara 2 dan 200';
    if (f.fib_lookback < 20 || f.fib_lookback > 1000)
      return 'Fib lookback antara 20 dan 1000';
  }
  if (step === 3) {
    if (f.risk_percent < 0.1 || f.risk_percent > 10)
      return 'Risk % antara 0.1 dan 10';
    if (!['paper', 'live'].includes(f.mode)) return 'Mode tidak valid';
  }
  if (step === 4) {
    if (f.confidence_threshold < 0.5 || f.confidence_threshold > 0.99)
      return 'Confidence threshold antara 0.50 dan 0.99';
  }
  return null;
}

export default function NewStrategyPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<Form>(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stepError = useMemo(() => validateStep(step, form), [step, form]);

  function set<K extends keyof Form>(k: K, v: Form[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      await engine.createStrategy(form);
      router.push('/strategy');
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setSubmitting(false);
    }
  }

  function next() {
    if (stepError) return;
    if (step < 5) setStep(step + 1);
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="WIZARD"
        title="Strategi Baru"
        description="5 langkah konfigurasi — semua nilai bisa diubah lagi nanti."
        accent="var(--gold)"
      />

      <section className="p-6 max-w-2xl">
        {/* Stepper */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => {
            const active = step === s.n;
            const done = step > s.n;
            const color = active || done ? s.color : 'var(--muted)';
            return (
              <div key={s.n} className="flex items-center gap-2 flex-1">
                <div
                  className="flex items-center gap-2 flex-1"
                  style={{ opacity: active || done ? 1 : 0.6 }}
                >
                  <div
                    className="h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-bold"
                    style={{
                      color,
                      background: `color-mix(in oklab, ${color} 15%, transparent)`,
                      border: `1px solid color-mix(in oklab, ${color} 40%, transparent)`,
                    }}
                  >
                    {done ? '✓' : s.n}
                  </div>
                  <span
                    className="text-[10px] tracking-[2px] hidden sm:inline"
                    style={{ color }}
                  >
                    {s.label.toUpperCase()}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className="h-px flex-1"
                    style={{ background: done ? s.color : 'var(--border)' }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Step body */}
        <div
          className="rounded-xl border p-5 grid gap-4"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          {step === 1 && (
            <>
              <Field label="NAMA STRATEGI">
                <Input
                  value={form.name}
                  onChange={(v) => set('name', v)}
                  placeholder="contoh: BTC swing 1h"
                />
              </Field>
              <Field label="MARKET">
                <Select
                  value={form.market}
                  onChange={(v) => {
                    set('market', v);
                    // Auto-pick TF default per market
                    const tfs = TIMEFRAMES_BY_MARKET[v] ?? TIMEFRAMES_BY_MARKET.spot;
                    if (!tfs.includes(form.timeframe)) set('timeframe', tfs[0]);
                  }}
                  options={MARKETS}
                />
              </Field>
              <Field label="SYMBOL" hint={SYMBOL_HINT_BY_MARKET[form.market]}>
                <Input
                  value={form.symbol}
                  onChange={(v) => set('symbol', v.toUpperCase())}
                  placeholder={form.market === 'forex' ? 'EUR/USD' : 'BTC/USDT'}
                />
              </Field>
              <Field
                label="TIMEFRAME"
                hint={
                  form.market === 'forex'
                    ? 'Forex via TwelveData free tier (800 req/day, semua TF intraday)'
                    : undefined
                }
              >
                <Select
                  value={form.timeframe}
                  onChange={(v) => set('timeframe', v)}
                  options={(TIMEFRAMES_BY_MARKET[form.market] ?? TIMEFRAMES_BY_MARKET.spot).map(
                    (t) => ({ value: t, label: t }),
                  )}
                />
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <Field label="EMA FAST" hint="Default 20 — periode untuk EMA cepat">
                <Input
                  type="number"
                  value={form.ema_fast}
                  onChange={(v) => set('ema_fast', Number.parseInt(v) || 0)}
                />
              </Field>
              <Field label="EMA SLOW" hint="Default 50 — wajib > EMA fast">
                <Input
                  type="number"
                  value={form.ema_slow}
                  onChange={(v) => set('ema_slow', Number.parseInt(v) || 0)}
                />
              </Field>
              <Field label="RSI LENGTH" hint="Default 14 — periode RSI">
                <Input
                  type="number"
                  value={form.rsi_length}
                  onChange={(v) => set('rsi_length', Number.parseInt(v) || 0)}
                />
              </Field>
              <Field
                label="FIBONACCI LOOKBACK"
                hint="Default 100 candle — jumlah candle untuk deteksi swing high/low"
              >
                <Input
                  type="number"
                  value={form.fib_lookback}
                  onChange={(v) => set('fib_lookback', Number.parseInt(v) || 0)}
                />
              </Field>
            </>
          )}

          {step === 3 && (
            <>
              <Field
                label={`RISK PER TRADE (%) — ${form.risk_percent.toFixed(2)}%`}
                hint="Maksimum modal yang dipertaruhkan per trade. Blueprint rekomendasi 1%."
              >
                <input
                  type="range"
                  min={0.1}
                  max={5}
                  step={0.1}
                  value={form.risk_percent}
                  onChange={(e) =>
                    set('risk_percent', Number.parseFloat(e.target.value))
                  }
                  className="w-full"
                  style={{ accentColor: 'var(--violet)' }}
                />
              </Field>
              <Field
                label="MODE"
                hint="Paper: simulasi, tidak ada order real. Live: butuh API key exchange."
              >
                <Select
                  value={form.mode}
                  onChange={(v) => set('mode', v as 'paper' | 'live')}
                  options={[
                    { value: 'paper', label: 'Paper trading' },
                    { value: 'live', label: 'Live trading' },
                  ]}
                />
              </Field>
            </>
          )}

          {step === 4 && (
            <>
              <Field
                label={`CONFIDENCE THRESHOLD — ${(form.confidence_threshold * 100).toFixed(0)}%`}
                hint="Sinyal Ollama di bawah ambang ini di-downgrade ke HOLD."
              >
                <input
                  type="range"
                  min={0.5}
                  max={0.95}
                  step={0.05}
                  value={form.confidence_threshold}
                  onChange={(e) =>
                    set('confidence_threshold', Number.parseFloat(e.target.value))
                  }
                  className="w-full"
                  style={{ accentColor: 'var(--orange)' }}
                />
                <div
                  className="text-[11px] mt-1"
                  style={{ color: 'var(--orange)' }}
                >
                  {aiPreset(form.confidence_threshold)}
                </div>
              </Field>
            </>
          )}

          {step === 5 && (
            <>
              <div
                className="text-[10px] tracking-[2px]"
                style={{ color: 'var(--muted)' }}
              >
                REVIEW — payload yang dikirim ke engine
              </div>
              <pre
                className="text-[11px] p-3 rounded-md overflow-x-auto"
                style={{
                  background: 'var(--card-2)',
                  color: 'var(--green)',
                  fontFamily: 'var(--font-mono), monospace',
                }}
              >
{JSON.stringify(form, null, 2)}
              </pre>
              <div
                className="text-[11px] grid gap-1.5"
                style={{ color: 'var(--muted-2)' }}
              >
                <div>
                  <span style={{ color: 'var(--muted)' }}>Setelah dibuat:</span>{' '}
                  strategi muncul di list. Trigger run via{' '}
                  <code style={{ color: 'var(--cyan)' }}>POST /strategies/&lt;id&gt;/run</code>.
                </div>
                <div>
                  <span style={{ color: 'var(--muted)' }}>Auth:</span>{' '}
                  <code>user_id</code> = null sampai auth provider dipasang.
                </div>
              </div>
              {error && (
                <div
                  className="text-xs p-3 rounded-md"
                  style={{
                    background: 'color-mix(in oklab, var(--red) 10%, transparent)',
                    border: '1px solid color-mix(in oklab, var(--red) 35%, transparent)',
                    color: 'var(--red)',
                  }}
                >
                  {error}
                </div>
              )}
            </>
          )}

          {stepError && step !== 5 && (
            <div
              className="text-xs"
              style={{ color: 'var(--red)' }}
            >
              {stepError}
            </div>
          )}
        </div>

        {/* Bottom bar */}
        <div className="flex justify-between mt-4">
          <button
            onClick={() => (step > 1 ? setStep(step - 1) : router.push('/strategy'))}
            className="px-4 py-2 rounded-md text-xs tracking-[2px]"
            style={{
              background: 'transparent',
              color: 'var(--muted-2)',
              border: '1px solid var(--border)',
            }}
          >
            {step === 1 ? '← BATAL' : '← KEMBALI'}
          </button>
          {step < 5 ? (
            <button
              onClick={next}
              disabled={!!stepError}
              className="px-4 py-2 rounded-md text-xs tracking-[2px] font-bold disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: 'color-mix(in oklab, var(--cyan) 18%, transparent)',
                color: 'var(--cyan)',
                border: '1px solid color-mix(in oklab, var(--cyan) 40%, transparent)',
              }}
            >
              LANJUT →
            </button>
          ) : (
            <button
              onClick={submit}
              disabled={submitting}
              className="px-4 py-2 rounded-md text-xs tracking-[2px] font-bold disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: 'color-mix(in oklab, var(--green) 18%, transparent)',
                color: 'var(--green)',
                border: '1px solid color-mix(in oklab, var(--green) 40%, transparent)',
              }}
            >
              {submitting ? 'MENYIMPAN...' : 'BUAT STRATEGI ✓'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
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

function Input({
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  value: string | number;
  onChange: (v: string) => void;
  type?: 'text' | 'number';
  placeholder?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="px-3 py-2 rounded-md text-sm outline-none"
      style={{
        background: 'var(--card-2)',
        color: 'var(--foreground)',
        border: '1px solid var(--border)',
      }}
    />
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 rounded-md text-sm outline-none"
      style={{
        background: 'var(--card-2)',
        color: 'var(--foreground)',
        border: '1px solid var(--border)',
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
