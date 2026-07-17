type Props = {
  label: string;
  value: string;
  hint?: string;
  color?: string;
};

export function KpiCard({ label, value, hint, color = 'var(--cyan)' }: Props) {
  return (
    <div
      className="rounded-xl p-4 border"
      style={{
        background: 'var(--card)',
        borderColor: 'var(--border)',
      }}
    >
      <div
        className="text-[10px] tracking-[2px]"
        style={{ color: 'var(--muted)' }}
      >
        {label}
      </div>
      <div className="mt-2 text-2xl font-black" style={{ color }}>
        {value}
      </div>
      {hint && (
        <div
          className="mt-1 text-[11px]"
          style={{ color: 'var(--muted-2)' }}
        >
          {hint}
        </div>
      )}
    </div>
  );
}
