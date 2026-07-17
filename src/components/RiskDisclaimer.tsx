'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'utbe_risk_acknowledged_v1';

export function RiskDisclaimer() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ack = window.localStorage.getItem(STORAGE_KEY);
    if (!ack) setOpen(true);
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(5, 9, 17, 0.85)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="max-w-lg w-full rounded-xl border p-6 grid gap-4"
        style={{ background: 'var(--card)', borderColor: 'var(--red)' }}
      >
        <div className="text-[10px] tracking-[3px]" style={{ color: 'var(--red)' }}>
          ⚠ RISK DISCLAIMER — WAJIB DIBACA
        </div>
        <div className="text-sm space-y-3" style={{ color: 'var(--foreground)' }}>
          <p>
            Aplikasi ini adalah <b>decision support tool</b>, <b>BUKAN investment advice</b>.
            Signal dan rekomendasi dihasilkan oleh algoritma berdasar data historis +
            indikator teknikal + AI validation.
          </p>
          <p style={{ color: 'var(--orange)' }}>
            Backtest historical menunjukkan strategi <b>tidak menjamin profitability</b>.
            Trading aktif berisiko kerugian finansial — termasuk kehilangan seluruh modal.
          </p>
          <ul className="text-xs space-y-1.5 pl-4 list-disc" style={{ color: 'var(--muted-2)' }}>
            <li>Past performance does NOT guarantee future results.</li>
            <li>Anda bertanggung jawab penuh atas keputusan trading Anda sendiri.</li>
            <li>Trade dengan modal yang siap rugi total.</li>
            <li>Konsultasikan ke financial advisor licensed sebelum trading real.</li>
            <li>Aplikasi ini bukan produk berlisensi BAPPEBTI/OJK.</li>
          </ul>
        </div>
        <button
          onClick={() => {
            window.localStorage.setItem(STORAGE_KEY, new Date().toISOString());
            setOpen(false);
          }}
          className="px-4 py-2 rounded-md text-xs tracking-[2px] font-bold"
          style={{
            background: 'color-mix(in oklab, var(--red) 18%, transparent)',
            color: 'var(--red)',
            border: '1px solid color-mix(in oklab, var(--red) 40%, transparent)',
          }}
        >
          SAYA MEMBACA & MENERIMA RISIKO
        </button>
      </div>
    </div>
  );
}
