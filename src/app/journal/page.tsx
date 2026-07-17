import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { EngineError } from '@/components/EngineError';
import { AddJournalForm } from '@/components/AddJournalForm';
import { engine, type Journal, type JournalEntryType } from '@/lib/engine';

const TYPE_COLOR: Record<JournalEntryType, string> = {
  auto: 'var(--cyan)',
  manual: 'var(--orange)',
};

function fmtTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

type SearchParams = Promise<{ entry_type?: 'auto' | 'manual' }>;

export default async function JournalPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const filter: JournalEntryType | undefined =
    sp.entry_type === 'auto' || sp.entry_type === 'manual' ? sp.entry_type : undefined;

  let journals: Journal[];
  try {
    journals = await engine.listJournals({ limit: 200, entryType: filter });
  } catch (e) {
    return (
      <div className="flex flex-col">
        <PageHeader
          eyebrow="AUDIT"
          title="Journal"
          description="Auto-journal dari setiap trade + catatan manual untuk review keputusan."
          accent="var(--orange)"
        />
        <EngineError message={(e as Error).message} />
      </div>
    );
  }

  const auto = journals.filter((j) => j.entry_type === 'auto').length;
  const manual = journals.filter((j) => j.entry_type === 'manual').length;

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="AUDIT"
        title="Journal"
        description={`${journals.length} entries · ${auto} auto · ${manual} manual`}
        accent="var(--orange)"
      />

      <section className="p-6 grid gap-4 max-w-4xl">
        <div className="flex items-center gap-2 flex-wrap">
          <FilterChip current={filter} value={undefined} label="ALL" count={journals.length} />
          <FilterChip current={filter} value="auto" label="AUTO" count={auto} />
          <FilterChip current={filter} value="manual" label="MANUAL" count={manual} />
          <div className="ml-auto">
            <AddJournalForm />
          </div>
        </div>

        {journals.length === 0 ? (
          <div
            className="rounded-xl border border-dashed p-10 text-center text-sm"
            style={{ borderColor: 'var(--border)', color: 'var(--muted-2)' }}
          >
            Belum ada entry. Auto-journal akan muncul saat trade open/close. Atau klik
            <span style={{ color: 'var(--orange)' }}> + ADD NOTE</span> untuk catatan manual.
          </div>
        ) : (
          <ol className="grid gap-2">
            {journals.map((j) => {
              const color = TYPE_COLOR[j.entry_type];
              return (
                <li
                  key={j.id}
                  className="rounded-lg border p-4 grid gap-2"
                  style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-3 flex-wrap">
                    <span
                      className="text-[9px] tracking-[2px] px-2 py-0.5 rounded font-bold"
                      style={{
                        color,
                        background: `color-mix(in oklab, ${color} 12%, transparent)`,
                        border: `1px solid color-mix(in oklab, ${color} 35%, transparent)`,
                      }}
                    >
                      {j.entry_type.toUpperCase()}
                    </span>
                    {j.title && (
                      <span className="text-sm font-medium">{j.title}</span>
                    )}
                    <span
                      className="ml-auto text-[11px] tabular-nums"
                      style={{ color: 'var(--muted)' }}
                    >
                      {fmtTime(j.created_at)}
                    </span>
                  </div>
                  {j.note && (
                    <div
                      className="text-xs leading-relaxed whitespace-pre-wrap"
                      style={{ color: 'var(--muted-2)' }}
                    >
                      {j.note}
                    </div>
                  )}
                  {(j.market_regime || j.emotion_tag || (j.tags && j.tags.length > 0)) && (
                    <div className="flex gap-1.5 flex-wrap">
                      {j.market_regime && <Tag color="var(--blue)">{j.market_regime}</Tag>}
                      {j.emotion_tag && <Tag color="var(--violet)">{j.emotion_tag}</Tag>}
                      {j.tags?.map((t) => <Tag key={t} color="var(--muted-2)">{t}</Tag>)}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}

function FilterChip({
  current,
  value,
  label,
  count,
}: {
  current: JournalEntryType | undefined;
  value: JournalEntryType | undefined;
  label: string;
  count: number;
}) {
  const active = current === value;
  const color = active ? 'var(--orange)' : 'var(--muted-2)';
  const params = value ? `?entry_type=${value}` : '';
  return (
    <Link
      href={`/journal${params}`}
      className="px-3 py-1.5 rounded-md text-[10px] tracking-[2px] font-bold"
      style={{
        color,
        background: active
          ? 'color-mix(in oklab, var(--orange) 12%, transparent)'
          : 'transparent',
        border: `1px solid ${
          active
            ? 'color-mix(in oklab, var(--orange) 35%, transparent)'
            : 'var(--border)'
        }`,
      }}
    >
      {label} ({count})
    </Link>
  );
}

function Tag({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span
      className="text-[10px] px-2 py-0.5 rounded"
      style={{
        color,
        background: `color-mix(in oklab, ${color} 10%, transparent)`,
        border: `1px solid color-mix(in oklab, ${color} 30%, transparent)`,
      }}
    >
      {children}
    </span>
  );
}
