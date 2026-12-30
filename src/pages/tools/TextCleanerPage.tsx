import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

export default function TextCleanerPage() {
  const [text, setText] = useState('  Hello   world!  \n\n\nApple\nBanana\nApple\nCherry   ');

  const actions = [
    {
      label: 'Trim & collapse spaces',
      fn: (t: string) =>
        t
          .split('\n')
          .map((line) => line.replace(/[ \t]+/g, ' ').trim())
          .join('\n'),
    },
    {
      label: 'Remove blank lines',
      fn: (t: string) => t.split('\n').filter((line) => line.trim().length > 0).join('\n'),
    },
    {
      label: 'Remove duplicate lines',
      fn: (t: string) => {
        const seen = new Set<string>();
        return t
          .split('\n')
          .filter((line) => {
            const key = line.trim();
            if (!key) return true;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .join('\n');
      },
    },
    {
      label: 'Sort lines A–Z',
      fn: (t: string) => t.split('\n').sort((a, b) => a.localeCompare(b)).join('\n'),
    },
    {
      label: 'Remove line breaks',
      fn: (t: string) => t.replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim(),
    },
    {
      label: 'Strip numbers',
      fn: (t: string) => t.replace(/[0-9]/g, ''),
    },
  ];

  return (
    <ToolShell
      title="Text Cleaner"
      description="Quickly tidy whitespace, remove blank or duplicate lines, sort entries, or flatten text."
      categoryId="text-and-productivity"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-3 flex flex-wrap gap-2">
        {actions.map((act) => (
          <button
            key={act.label}
            type="button"
            onClick={() => setText((prev) => act.fn(prev))}
            className="cursor-pointer border border-neutral-300 bg-white px-3 py-2 text-xs font-medium text-black hover:border-black hover:bg-black hover:text-white dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
          >
            {act.label}
          </button>
        ))}
      </div>

      <textarea
        rows={12}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste messy text here..."
        className="w-full border border-neutral-300 bg-white p-4 font-mono text-sm leading-relaxed text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
      />

      <div className="mt-3 flex justify-end gap-2">
        <CopyButton text={text} label="Copy clean text" />
        <button
          type="button"
          onClick={() => setText('')}
          disabled={!text}
          className="cursor-pointer border border-neutral-300 px-3 py-1.5 text-xs font-medium text-black hover:border-black disabled:opacity-40 dark:border-neutral-700 dark:text-white dark:hover:border-white"
        >
          Clear
        </button>
      </div>
    </ToolShell>
  );
}
