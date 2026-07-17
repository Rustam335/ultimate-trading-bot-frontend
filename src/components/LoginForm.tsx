'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';

type Props = { next?: string; initialError?: string };

export function LoginForm({ next, initialError }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });
    if (res?.error) {
      setError('Email atau password salah');
      setLoading(false);
      return;
    }
    window.location.href = next || '/';
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <Field label="EMAIL">
        <div className="relative">
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2" color="var(--muted-2)">
            <path d="M2 4h16v12H2z" fill="none" />
            <path d="M2 5l8 6 8-6" fill="none" />
          </Icon>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
            placeholder="you@desk.io"
            className="login-input pl-9 pr-3 py-2.5 rounded-lg text-sm outline-none w-full"
            style={{
              background: 'var(--card-2)',
              color: 'var(--foreground)',
              border: '1px solid var(--border)',
            }}
          />
        </div>
      </Field>

      <Field label="PASSWORD">
        <div className="relative">
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2" color="var(--muted-2)">
            <rect x="3.5" y="8.5" width="13" height="9" rx="1.5" fill="none" />
            <path d="M6.5 8.5V6a3.5 3.5 0 017 0v2.5" fill="none" />
          </Icon>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="login-input pl-9 pr-3 py-2.5 rounded-lg text-sm outline-none w-full"
            style={{
              background: 'var(--card-2)',
              color: 'var(--foreground)',
              border: '1px solid var(--border)',
            }}
          />
        </div>
      </Field>

      {error && (
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs"
          style={{
            color: 'var(--red)',
            background: 'color-mix(in oklab, var(--red) 10%, transparent)',
            border: '1px solid color-mix(in oklab, var(--red) 30%, transparent)',
          }}
        >
          <Icon color="var(--red)">
            <circle cx="10" cy="10" r="7.5" fill="none" />
            <path d="M10 6v5M10 13.5v.5" fill="none" />
          </Icon>
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="login-btn mt-1 px-4 py-2.5 rounded-lg text-xs tracking-[2px] font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        style={{
          color: '#03121a',
          background: 'linear-gradient(100deg, var(--cyan), var(--teal))',
          boxShadow: '0 8px 30px -12px color-mix(in oklab, var(--cyan) 80%, transparent)',
        }}
      >
        {loading ? (
          <>
            <Spinner />
            <span>SIGNING IN…</span>
          </>
        ) : (
          <>
            <span>SIGN IN</span>
            <Icon color="#03121a">
              <path d="M3 10h13M11 5l5 5-5 5" fill="none" />
            </Icon>
          </>
        )}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span
        className="text-[10px] tracking-[2.5px] font-semibold"
        style={{ color: 'var(--muted-2)' }}
      >
        {label}
      </span>
      {children}
    </label>
  );
}

function Icon({
  children,
  className,
  color,
}: {
  children: React.ReactNode;
  className?: string;
  color: string;
}) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 20 20"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="login-spin" width="15" height="15" viewBox="0 0 20 20" aria-hidden>
      <circle cx="10" cy="10" r="7.5" fill="none" stroke="#03121a" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M10 2.5a7.5 7.5 0 017.5 7.5" fill="none" stroke="#03121a" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
