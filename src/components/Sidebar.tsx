'use client';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/', label: 'Dashboard', icon: '▣', color: 'var(--cyan)' },
  { href: '/strategy', label: 'Strategy Builder', icon: '⬡', color: 'var(--gold)' },
  { href: '/signals', label: 'Signals', icon: '◎', color: 'var(--violet)' },
  { href: '/trades', label: 'Trades', icon: '◈', color: 'var(--green)' },
  { href: '/journal', label: 'Journal', icon: '✎', color: 'var(--orange)' },
  { href: '/backtest', label: 'Backtest', icon: '↺', color: 'var(--pink)' },
  { href: '/settings', label: 'Settings', icon: '⚙', color: 'var(--blue)' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside
      className="w-60 shrink-0 border-r flex flex-col"
      style={{ borderColor: 'var(--border)', background: 'var(--card)' }}
    >
      <div className="px-5 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <div
          className="text-[10px] tracking-[3px] font-bold"
          style={{ color: 'var(--muted)' }}
        >
          ULTIMATE
        </div>
        <div
          className="text-base font-black tracking-tight"
          style={{
            background: 'linear-gradient(90deg, var(--cyan), var(--gold) 50%, var(--violet))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          TRADING BOT
        </div>
      </div>

      <nav className="flex-1 px-2 py-3 flex flex-col gap-0.5">
        {NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition"
              style={{
                background: active ? `${item.color}14` : 'transparent',
                color: active ? item.color : 'var(--muted-2)',
              }}
            >
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-sm"
                style={{
                  background: `${item.color}18`,
                  border: `1px solid ${active ? item.color + '50' : item.color + '25'}`,
                  color: item.color,
                }}
              >
                {item.icon}
              </span>
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div
        className="px-4 py-3 border-t grid gap-2"
        style={{ borderColor: 'var(--border)' }}
      >
        {session?.user?.email && (
          <div
            className="text-[10px] truncate"
            style={{ color: 'var(--muted-2)' }}
            title={session.user.email}
          >
            {session.user.email}
          </div>
        )}
        <div className="flex items-center justify-between">
          <span
            className="text-[10px] tracking-widest"
            style={{ color: 'var(--muted)' }}
          >
            FIBO · EMA · OLLAMA
          </span>
          {session && (
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-[10px] tracking-[2px] px-2 py-1 rounded"
              style={{
                color: 'var(--muted-2)',
                border: '1px solid var(--border)',
              }}
            >
              LOGOUT
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
