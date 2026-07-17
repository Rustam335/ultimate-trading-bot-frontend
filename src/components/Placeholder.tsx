import { PageHeader } from './PageHeader';

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  accent: string;
  items: string[];
};

export function Placeholder({ eyebrow, title, description, accent, items }: Props) {
  return (
    <div className="flex flex-col">
      <PageHeader eyebrow={eyebrow} title={title} description={description} accent={accent} />
      <div className="p-6">
        <div
          className="rounded-xl border p-5"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div
            className="text-[10px] tracking-[3px] mb-3"
            style={{ color: 'var(--muted)' }}
          >
            KOMPONEN YANG AKAN DIBANGUN
          </div>
          <ul className="grid gap-2">
            {items.map((it, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span
                  className="mt-2 inline-block h-1.5 w-1.5 rounded-full"
                  style={{ background: accent }}
                />
                <span style={{ color: 'var(--foreground)' }}>{it}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
