import { Rajdhani } from 'next/font/google';
import { LoginForm } from '@/components/LoginForm';

const display = Rajdhani({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
});

// Decorative-only market data for the brand stage.
const TICKER = [
  { sym: 'BTC', px: '67,412', d: '+2.31%', up: true },
  { sym: 'ETH', px: '3,548', d: '+1.07%', up: true },
  { sym: 'SOL', px: '184.2', d: '-0.84%', up: false },
  { sym: 'BNB', px: '602.9', d: '+0.42%', up: true },
  { sym: 'XRP', px: '0.6231', d: '-1.95%', up: false },
  { sym: 'ADA', px: '0.4518', d: '+3.12%', up: true },
  { sym: 'AVAX', px: '38.74', d: '+0.91%', up: true },
  { sym: 'LINK', px: '17.05', d: '-0.33%', up: false },
];

// Heights (0..1) for the candle row on the stage.
const CANDLES = [
  { h: 0.42, up: true }, { h: 0.55, up: true }, { h: 0.38, up: false },
  { h: 0.61, up: true }, { h: 0.7, up: true }, { h: 0.52, up: false },
  { h: 0.66, up: true }, { h: 0.81, up: true }, { h: 0.58, up: false },
  { h: 0.74, up: true }, { h: 0.9, up: true }, { h: 0.78, up: false },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div
      className={`${display.variable} min-h-screen w-full grid lg:grid-cols-[1.05fr_0.95fr]`}
      style={{ background: 'var(--background)', color: 'var(--foreground)' }}
    >
      {/* ============================== STAGE (brand / market) ============================== */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 xl:p-16">
        {/* background layers */}
        <div className="absolute inset-0 login-grid opacity-70" aria-hidden />
        <div
          className="absolute inset-0"
          aria-hidden
          style={{
            background:
              'radial-gradient(120% 90% at 15% 0%, color-mix(in oklab, var(--cyan) 16%, transparent), transparent 55%),' +
              'radial-gradient(120% 90% at 100% 100%, color-mix(in oklab, var(--violet) 18%, transparent), transparent 55%)',
          }}
        />
        <div
          className="absolute left-0 right-0 h-24 login-scanline pointer-events-none"
          aria-hidden
          style={{
            background:
              'linear-gradient(180deg, transparent, color-mix(in oklab, var(--cyan) 14%, transparent), transparent)',
          }}
        />

        {/* top — wordmark + status */}
        <div className="relative">
          <div
            className="text-[11px] tracking-[5px] mb-2"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-display)' }}
          >
            ULTIMATE
          </div>
          <h1
            className="login-wordmark text-5xl xl:text-6xl font-bold leading-[0.95] tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            TRADING<br />BOT
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <StatusPill color="var(--green)" dot label="ENGINE ONLINE" />
            <StatusPill color="var(--violet)" label="AI · OLLAMA" />
            <StatusPill color="var(--cyan)" label="NEON POSTGRES" />
          </div>
        </div>

        {/* middle — market visualization */}
        <div className="relative login-float my-8">
          <div
            className="text-[10px] tracking-[3px] mb-3 flex items-center justify-between"
            style={{ color: 'var(--muted-2)', fontFamily: 'var(--font-mono)' }}
          >
            <span>BTC/USDT · 1H</span>
            <span style={{ color: 'var(--green)' }}>▲ +2.31%</span>
          </div>

          <div className="relative h-44 xl:h-52">
            <svg viewBox="0 0 600 200" className="w-full h-full" preserveAspectRatio="none" aria-hidden>
              <defs>
                <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="var(--cyan)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,160 L60,150 L120,168 L180,120 L240,138 L300,92 L360,108 L420,64 L480,82 L540,44 L600,30 L600,200 L0,200 Z"
                fill="url(#area)"
              />
              <path
                className="login-chart"
                d="M0,160 L60,150 L120,168 L180,120 L240,138 L300,92 L360,108 L420,64 L480,82 L540,44 L600,30"
                fill="none"
                stroke="var(--cyan)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{ filter: 'drop-shadow(0 0 6px color-mix(in oklab, var(--cyan) 70%, transparent))' }}
              />
            </svg>
          </div>

          {/* candlestick row */}
          <div className="mt-3 flex items-end gap-2 h-16">
            {CANDLES.map((c, i) => (
              <div
                key={i}
                className="login-candle flex-1 rounded-[2px]"
                style={{
                  height: `${c.h * 100}%`,
                  animationDelay: `${0.4 + i * 0.06}s`,
                  background: c.up
                    ? 'linear-gradient(180deg, var(--green), color-mix(in oklab, var(--green) 35%, transparent))'
                    : 'linear-gradient(180deg, var(--red), color-mix(in oklab, var(--red) 35%, transparent))',
                  boxShadow: `0 0 12px -4px ${c.up ? 'var(--green)' : 'var(--red)'}`,
                }}
              />
            ))}
          </div>
        </div>

        {/* bottom — ticker tape */}
        <div className="relative">
          <div
            className="relative overflow-hidden rounded-lg border py-2.5"
            style={{
              background: 'color-mix(in oklab, var(--card) 70%, transparent)',
              borderColor: 'var(--border)',
            }}
          >
            <div
              className="absolute inset-y-0 left-0 w-16 z-10 pointer-events-none"
              style={{ background: 'linear-gradient(90deg, var(--background), transparent)' }}
            />
            <div
              className="absolute inset-y-0 right-0 w-16 z-10 pointer-events-none"
              style={{ background: 'linear-gradient(270deg, var(--background), transparent)' }}
            />
            <div className="login-ticker-track flex w-max gap-8 px-4" style={{ fontFamily: 'var(--font-mono)' }}>
              {[...TICKER, ...TICKER].map((t, i) => (
                <span key={i} className="flex items-center gap-2 text-xs whitespace-nowrap">
                  <span style={{ color: 'var(--foreground)' }}>{t.sym}</span>
                  <span style={{ color: 'var(--muted-2)' }}>{t.px}</span>
                  <span style={{ color: t.up ? 'var(--green)' : 'var(--red)' }}>{t.d}</span>
                </span>
              ))}
            </div>
          </div>
          <p className="mt-4 text-[11px] tracking-[1px]" style={{ color: 'var(--muted)' }}>
            Fibonacci · EMA·RSI · Ollama AI · Neon Postgres
          </p>
        </div>
      </aside>

      {/* ============================== AUTH PANEL ============================== */}
      <section className="relative flex items-center justify-center p-6 sm:p-10">
        <div
          className="absolute inset-0 lg:hidden"
          aria-hidden
          style={{
            background:
              'radial-gradient(100% 70% at 50% 0%, color-mix(in oklab, var(--cyan) 12%, transparent), transparent 60%)',
          }}
        />

        <div className="relative w-full max-w-sm">
          {/* mobile wordmark */}
          <div className="lg:hidden text-center mb-8">
            <div className="text-[10px] tracking-[4px] mb-1" style={{ color: 'var(--muted)' }}>
              ULTIMATE
            </div>
            <div
              className="login-wordmark text-3xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              TRADING BOT
            </div>
          </div>

          <div
            className="auth-card rounded-2xl border p-7 sm:p-8"
            style={{
              background:
                'linear-gradient(180deg, color-mix(in oklab, var(--card-2) 90%, transparent), var(--card))',
              borderColor: 'var(--border)',
              backdropFilter: 'blur(6px)',
            }}
          >
            <header className="mb-6">
              <h2
                className="text-2xl font-bold tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Welcome back
              </h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--muted-2)' }}>
                Masuk untuk mengakses desk & sinyal live.
              </p>
            </header>

            <LoginForm next={sp.next} initialError={sp.error} />

            <div
              className="mt-6 pt-5 text-[11px] leading-relaxed"
              style={{ color: 'var(--muted)', borderTop: '1px solid var(--border)' }}
            >
              Belum punya akun? Bikin via CLI:
              <code
                className="block mt-2 px-3 py-2 rounded-md text-[11px] overflow-x-auto"
                style={{
                  color: 'var(--cyan)',
                  background: 'var(--card-2)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                python -m engine.set_password &lt;email&gt; &lt;password&gt;
              </code>
            </div>
          </div>

          <p
            className="mt-6 text-center text-[10px] tracking-[1px] flex items-center justify-center gap-1.5"
            style={{ color: 'var(--muted)' }}
          >
            <span className="login-blink" style={{ color: 'var(--green)' }}>●</span>
            SECURE SESSION · ENCRYPTED CREDENTIALS
          </p>
        </div>
      </section>
    </div>
  );
}

function StatusPill({ color, label, dot }: { color: string; label: string; dot?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] tracking-[1.5px] font-semibold"
      style={{
        color,
        background: `color-mix(in oklab, ${color} 10%, transparent)`,
        border: `1px solid color-mix(in oklab, ${color} 30%, transparent)`,
        fontFamily: 'var(--font-mono)',
      }}
    >
      {dot && <span className="login-blink" style={{ fontSize: 8 }}>●</span>}
      {label}
    </span>
  );
}
