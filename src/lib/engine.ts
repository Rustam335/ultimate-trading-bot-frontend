/**
 * Typed fetcher untuk engine FastAPI (lihat ultimate-trading-bot-engine/engine/api.py).
 *
 * Auth flow:
 *  - Client (browser): fetch ke `/api/engine/*` (Route Handler proxy
 *    di src/app/api/engine/[...path]/route.ts) yang inject X-User-Id
 *    dari NextAuth session cookie.
 *  - Server (RSC / Server Action): fetch direct ke engine + inject
 *    X-User-Id dari `auth()`.
 *
 * Default cache: 'no-store' — data trading harus fresh per request.
 */

const ENGINE_DIRECT =
  process.env.NEXT_PUBLIC_ENGINE_BASE_URL ?? 'http://localhost:8000';
const isServer = typeof window === 'undefined';

export type Strategy = {
  id: string;
  user_id: string | null;
  name: string;
  market: string;
  symbol: string;
  timeframe: string;
  ema_fast: number;
  ema_slow: number;
  rsi_length: number;
  fib_lookback: number;
  risk_percent: string;
  confidence_threshold: string;
  mode: 'paper' | 'live';
  is_active: boolean;
  webhook_token: string | null;
  created_at: string;
  updated_at: string;
  /** Hanya muncul di GET /strategies/{id}, bukan list */
  tv_symbol?: string;
};

export type SignalKind = 'BUY' | 'SELL' | 'HOLD';
export type GuardrailStatus = 'pending' | 'approved' | 'rejected';

export type SignalSource = 'engine' | 'tradingview' | string;

export type Signal = {
  id: string;
  strategy_id: string | null;
  symbol: string;
  timeframe: string;
  market_price: string;
  signal: SignalKind;
  confidence: string;
  entry_low: string | null;
  entry_high: string | null;
  stop_loss: string | null;
  take_profit_1: string | null;
  take_profit_2: string | null;
  indicators: Record<string, unknown> | null;
  model_payload: Record<string, unknown> | null;
  guardrail_status: GuardrailStatus;
  reason: string | null;
  source: SignalSource;
  created_at: string;
};

export type StrategyCreate = {
  name: string;
  market?: string;
  symbol: string;
  timeframe: string;
  ema_fast?: number;
  ema_slow?: number;
  rsi_length?: number;
  fib_lookback?: number;
  risk_percent?: number;
  confidence_threshold?: number;
  mode?: 'paper' | 'live';
  is_active?: boolean;
};

export type TradeSide = 'BUY' | 'SELL';
export type TradeStatus = 'open' | 'closed' | 'cancelled';

export type Trade = {
  id: string;
  strategy_id: string | null;
  signal_id: string | null;
  side: TradeSide;
  status: TradeStatus;
  entry_price: string;
  exit_price: string | null;
  quantity: string;
  stop_loss: string | null;
  take_profit: string | null;
  pnl: string | null;
  pnl_percent: string | null;
  opened_at: string;
  closed_at: string | null;
};

export type JournalEntryType = 'auto' | 'manual';

export type Journal = {
  id: string;
  strategy_id: string | null;
  trade_id: string | null;
  signal_id: string | null;
  entry_type: JournalEntryType;
  title: string | null;
  note: string | null;
  market_regime: string | null;
  emotion_tag: string | null;
  tags: string[] | null;
  created_at: string;
};

export type JournalCreate = {
  strategy_id?: string;
  trade_id?: string;
  signal_id?: string;
  title?: string;
  note: string;
  market_regime?: string;
  emotion_tag?: string;
  tags?: string[];
};

export type BacktestRequest = {
  strategy_id: string;
  start: string; // ISO datetime
  end: string;
  initial_capital?: number;
  fee_pct?: number;
  slippage_pct?: number;
};

export type BacktestTrade = {
  opened_at: string;
  closed_at: string;
  side: 'BUY';
  entry: number;
  exit: number;
  qty: number;
  pnl: number;
  pnl_pct: number;
  exit_reason: 'sl' | 'tp' | 'eod';
};

export type BacktestResult = {
  params: {
    symbol: string;
    timeframe: string;
    start: string;
    end: string;
    initial_capital: number;
    fee_pct: number;
    slippage_pct: number;
    candles_used: number;
  };
  metrics: {
    net_profit: number;
    net_profit_pct: number;
    max_drawdown_pct: number;
    num_trades: number;
    win_rate_pct: number;
    avg_win: number;
    avg_loss: number;
    expectancy: number;
    final_equity: number;
  };
  trades: BacktestTrade[];
  equity_curve: { timestamp: string; equity: number }[];
};

export type RunStrategyResult = {
  signal: SignalKind;
  confidence: number;
  reason: string | null;
  market_price: number;
  score: number;
  flags: Record<string, boolean>;
  fib: Record<string, number>;
  signal_id?: string;
};

export class EngineError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = 'EngineError';
  }
}

async function engineFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) ?? {}),
  };

  let url: string;
  if (isServer) {
    // RSC path: hit engine direct + inject X-User-Id manually dari NextAuth session.
    // Dynamic import supaya `@/auth` (server-only) tidak ter-bundle di client.
    const { auth } = await import('@/auth');
    const session = await auth();
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) {
      throw new EngineError('Tidak ada session — silakan login ulang.', 401);
    }
    headers['X-User-Id'] = userId;
    url = `${ENGINE_DIRECT}${path}`;
  } else {
    // Browser path: hit Route Handler proxy yang inject header dari cookie session.
    url = `/api/engine${path}`;
  }

  let res: Response;
  try {
    res = await fetch(url, { cache: 'no-store', ...init, headers });
  } catch {
    throw new EngineError(
      `Tidak bisa konek ke engine di ${
        isServer ? ENGINE_DIRECT : '/api/engine'
      }. Pastikan FastAPI nyala (uvicorn engine.api:app --port 8000).`,
    );
  }
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new EngineError(
      `Engine ${path} → ${res.status} ${res.statusText}${body ? `: ${body}` : ''}`,
      res.status,
    );
  }
  return (await res.json()) as T;
}

export const engine = {
  health: () => engineFetch<{ status: string; db_now: string }>('/health'),

  listStrategies: () => engineFetch<Strategy[]>('/strategies'),

  createStrategy: (payload: StrategyCreate) =>
    engineFetch<Strategy>('/strategies', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getStrategy: (id: string) => engineFetch<Strategy>(`/strategies/${id}`),

  runStrategy: (id: string) =>
    engineFetch<RunStrategyResult>(`/strategies/${id}/run`, { method: 'POST' }),

  getSignal: (id: string) => engineFetch<Signal>(`/signals/${id}`),

  listSignals: (opts?: { limit?: number; strategyId?: string }) => {
    const params = new URLSearchParams();
    if (opts?.limit) params.set('limit', String(opts.limit));
    if (opts?.strategyId) params.set('strategy_id', opts.strategyId);
    const q = params.toString();
    return engineFetch<Signal[]>(`/signals${q ? `?${q}` : ''}`);
  },

  executeSignal: (id: string) =>
    engineFetch<Trade>(`/signals/${id}/execute`, { method: 'POST' }),

  closeTrade: (id: string, exitPrice?: number) =>
    engineFetch<Trade>(`/trades/${id}/close`, {
      method: 'POST',
      body: JSON.stringify(exitPrice != null ? { exit_price: exitPrice } : {}),
    }),

  listTrades: (opts?: { limit?: number; strategyId?: string }) => {
    const params = new URLSearchParams();
    if (opts?.limit) params.set('limit', String(opts.limit));
    if (opts?.strategyId) params.set('strategy_id', opts.strategyId);
    const q = params.toString();
    return engineFetch<Trade[]>(`/trades${q ? `?${q}` : ''}`);
  },

  listJournals: (opts?: {
    limit?: number;
    strategyId?: string;
    entryType?: JournalEntryType;
  }) => {
    const params = new URLSearchParams();
    if (opts?.limit) params.set('limit', String(opts.limit));
    if (opts?.strategyId) params.set('strategy_id', opts.strategyId);
    if (opts?.entryType) params.set('entry_type', opts.entryType);
    const q = params.toString();
    return engineFetch<Journal[]>(`/journals${q ? `?${q}` : ''}`);
  },

  createJournal: (payload: JournalCreate) =>
    engineFetch<Journal>('/journals', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  runBacktest: (payload: BacktestRequest) =>
    engineFetch<BacktestResult>('/backtest', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const engineBaseUrl = () => ENGINE_DIRECT;
export const engineWsUrl = () =>
  process.env.NEXT_PUBLIC_ENGINE_WS_URL ?? 'ws://localhost:8000/ws';