import { useMemo, useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

const limits = [
  { label: 'SMS segment', max: 160 },
  { label: 'SEO meta description', max: 155 },
  { label: 'Post (X / short note)', max: 280 },
  { label: 'SEO title tag', max: 60 },
];

export default function CharacterCounterPage() {
  const [text, setText] = useState('');

  const stats = useMemo(() => {
    const chars = text.length;
    const noSpaces = text.replace(/\s/g, '').length;
    const lines = text.length === 0 ? 0 : text.split('\n').length;
    const bytes = new TextEncoder().encode(text).length;
    return { chars, noSpaces, lines, bytes };
  }, [text]);

  return (
    <ToolShell
      title="Character Counter"
      description="Count characters, non-space characters, lines, and UTF-8 bytes with common length limits."
      categoryId="text-and-productivity"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-2 border-l border-t border-neutral-200 sm:grid-cols-4 dark:border-neutral-800">
        {[
          { label: 'Characters', value: stats.chars.toLocaleString() },
          { label: 'Without spaces', value: stats.noSpaces.toLocaleString() },
          { label: 'Lines', value: stats.lines.toLocaleString() },
          { label: 'Bytes (UTF-8)', value: stats.bytes.toLocaleString() },
        ].map((item) => (
          <div key={item.label} className="border-b border-r border-neutral-200 p-4 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.label}</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-black dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <div className="mb-2 flex justify-end gap-2">
          <CopyButton text={text} />
          <button
            type="button"
            onClick={() => setText('')}
            disabled={!text}
            className="cursor-pointer border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            Clear
          </button>
        </div>
        <textarea
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste text to measure..."
          aria-label="Character counter input"
          className="w-full border border-neutral-300 bg-white p-4 text-base leading-relaxed text-black placeholder:text-neutral-400 focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {limits.map((lim) => {
          const pct = Math.min(100, (stats.chars / lim.max) * 100);
          const over = stats.chars > lim.max;
          return (
            <div key={lim.label} className="border border-neutral-200 p-4 dark:border-neutral-800">
              <div className="mb-2 flex items-baseline justify-between text-xs">
                <span className="font-medium text-black dark:text-white">{lim.label}</span>
                <span className="font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
                  {stats.chars} / {lim.max} {over ? '(over)' : ''}
                </span>
              </div>
              <div className="h-1.5 w-full bg-neutral-200 dark:bg-neutral-800">
                <div
                  className={`h-full transition-all duration-150 ${
                    over ? 'bg-black dark:bg-white' : 'bg-neutral-700 dark:bg-neutral-300'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ToolShell>
  );
}
