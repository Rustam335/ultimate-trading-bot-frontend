'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { engine } from '@/lib/engine';

const REGIMES = ['', 'trending-up', 'trending-down', 'ranging', 'volatile'];
const EMOTIONS = ['', 'confident', 'anxious', 'fomo', 'greedy', 'fearful', 'neutral'];

export function AddJournalForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [title, setTitle] = useState('');
  const [regime, setRegime] = useState('');
  const [emotion, setEmotion] = useState('');
  const [tags, setTags] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!note.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await engine.createJournal({
        title: title.trim() || undefined,
        note: note.trim(),
        market_regime: regime || undefined,
        emotion_tag: emotion || undefined,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setNote('');
      setTitle('');
      setRegime('');
      setEmotion('');
      setTags('');
      setOpen(false);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="px-4 py-2 rounded-md text-xs tracking-[2px] font-bold"
        style={{
          background: 'color-mix(in oklab, var(--orange) 18%, transparent)',
          color: 'var(--orange)',
          border: '1px solid color-mix(in oklab, var(--orange) 40%, transparent)',
        }}
      >
        + ADD NOTE
      </button>
    );
  }

  return (
    <div
      className="rounded-xl border p-4 grid gap-3"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title (opsional)"
        className="px-3 py-2 rounded-md text-sm outline-none"
        style={{
          background: 'var(--card-2)',
          color: 'var(--foreground)',
          border: '1px solid var(--border)',
        }}
      />
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Catatan, alasan trade, refleksi..."
        rows={3}
        className="px-3 py-2 rounded-md text-sm outline-none resize-y"
        style={{
          background: 'var(--card-2)',
          color: 'var(--foreground)',
          border: '1px solid var(--border)',
        }}
      />
      <div className="grid grid-cols-3 gap-2">
        <select
          value={regime}
          onChange={(e) => setRegime(e.target.value)}
          className="px-3 py-2 rounded-md text-xs outline-none"
          style={{
            background: 'var(--card-2)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
          }}
        >
          {REGIMES.map((r) => (
            <option key={r} value={r}>
              {r || 'market regime'}
            </option>
          ))}
        </select>
        <select
          value={emotion}
          onChange={(e) => setEmotion(e.target.value)}
          className="px-3 py-2 rounded-md text-xs outline-none"
          style={{
            background: 'var(--card-2)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
          }}
        >
          {EMOTIONS.map((e_) => (
            <option key={e_} value={e_}>
              {e_ || 'emotion'}
            </option>
          ))}
        </select>
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="tags (koma)"
          className="px-3 py-2 rounded-md text-xs outline-none"
          style={{
            background: 'var(--card-2)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
          }}
        />
      </div>
      {error && (
        <div className="text-xs" style={{ color: 'var(--red)' }}>
          {error}
        </div>
      )}
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setOpen(false)}
          disabled={submitting}
          className="px-4 py-2 rounded-md text-xs tracking-[2px]"
          style={{ color: 'var(--muted-2)', border: '1px solid var(--border)' }}
        >
          BATAL
        </button>
        <button
          onClick={submit}
          disabled={submitting || !note.trim()}
          className="px-4 py-2 rounded-md text-xs tracking-[2px] font-bold disabled:opacity-40"
          style={{
            background: 'color-mix(in oklab, var(--orange) 18%, transparent)',
            color: 'var(--orange)',
            border: '1px solid color-mix(in oklab, var(--orange) 40%, transparent)',
          }}
        >
          {submitting ? 'SAVING...' : 'SAVE'}
        </button>
      </div>
    </div>
  );
}
