type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  accent?: string;
};

export function PageHeader({ eyebrow, title, description, accent = 'var(--cyan)' }: Props) {
  return (
    <header
      className="px-6 py-5 border-b"
      style={{ borderColor: 'var(--border)', background: 'var(--card)' }}
    >
      {eyebrow && (
        <div
          className="text-[10px] tracking-[3px] mb-1"
          style={{ color: 'var(--muted)' }}
        >
          {eyebrow}
        </div>
      )}
      <h1 className="text-xl font-bold" style={{ color: accent }}>
        {title}
      </h1>
      {description && (
        <p className="mt-1 text-xs" style={{ color: 'var(--muted-2)' }}>
          {description}
        </p>
      )}
    </header>
  );
}
