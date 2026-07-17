type Props = { message: string };

export function EngineError({ message }: Props) {
  return (
    <div className="p-6">
      <div
        className="rounded-xl border p-5"
        style={{ background: 'var(--card)', borderColor: 'color-mix(in oklab, var(--red) 40%, transparent)' }}
      >
        <div
          className="text-[10px] tracking-[3px] mb-2"
          style={{ color: 'var(--red)' }}
        >
          ENGINE OFFLINE
        </div>
        <pre
          className="text-xs whitespace-pre-wrap"
          style={{ color: 'var(--muted-2)' }}
        >
          {message}
        </pre>
      </div>
    </div>
  );
}