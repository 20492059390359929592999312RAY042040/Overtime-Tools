import { useMemo, useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

export default function WordCounterPage() {
  const [text, setText] = useState('');

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
    const readingMins = words > 0 ? Math.max(1, Math.ceil(words / 225)) : 0;
    const speakingMins = words > 0 ? Math.max(1, Math.ceil(words / 140)) : 0;

    return { words, chars, charsNoSpaces, sentences, paragraphs, readingMins, speakingMins };
  }, [text]);

  return (
    <ToolShell
      title="Word Counter"
      description="Live counts for words, characters, sentences, paragraphs, and reading time."
      categoryId="text-and-productivity"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-2 border-l border-t border-neutral-200 sm:grid-cols-4 dark:border-neutral-800">
        {[
          { label: 'Words', value: stats.words.toLocaleString() },
          { label: 'Characters', value: stats.chars.toLocaleString() },
          { label: 'No spaces', value: stats.charsNoSpaces.toLocaleString() },
          { label: 'Reading time', value: stats.readingMins > 0 ? `${stats.readingMins} min` : '0 min' },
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
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
            {stats.sentences} sentences · {stats.paragraphs} paragraphs · ~{stats.speakingMins} min speaking
          </span>
          <div className="flex items-center gap-2">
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
        </div>

        <textarea
          rows={12}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste your text here..."
          aria-label="Text input"
          className="w-full border border-neutral-300 bg-white p-4 text-base leading-relaxed text-black placeholder:text-neutral-400 focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
        />
      </div>
    </ToolShell>
  );
}
