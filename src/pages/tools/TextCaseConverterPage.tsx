import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

function splitWords(text: string): string[] {
  return text
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const transforms: { label: string; fn: (t: string) => string }[] = [
  { label: 'UPPERCASE', fn: (t) => t.toUpperCase() },
  { label: 'lowercase', fn: (t) => t.toLowerCase() },
  {
    label: 'Title Case',
    fn: (t) =>
      t
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase()),
  },
  {
    label: 'Sentence case',
    fn: (t) =>
      t
        .toLowerCase()
        .replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase()),
  },
  {
    label: 'camelCase',
    fn: (t) => {
      const words = splitWords(t.toLowerCase());
      return words.map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1))).join('');
    },
  },
  {
    label: 'PascalCase',
    fn: (t) =>
      splitWords(t.toLowerCase())
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(''),
  },
  {
    label: 'snake_case',
    fn: (t) => splitWords(t.toLowerCase()).join('_'),
  },
  {
    label: 'kebab-case',
    fn: (t) => splitWords(t.toLowerCase()).join('-'),
  },
];

export default function TextCaseConverterPage() {
  const [text, setText] = useState('Overtime Tools makes everyday math simple.');

  return (
    <ToolShell
      title="Text Case Converter"
      description="Convert text instantaneously between uppercase, lowercase, title case, and common code casings."
      categoryId="text-and-productivity"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-3 flex flex-wrap gap-2">
        {transforms.map((tr) => (
          <button
            key={tr.label}
            type="button"
            onClick={() => setText((prev) => tr.fn(prev))}
            className="cursor-pointer border border-neutral-300 bg-white px-3 py-2 text-xs font-medium text-black transition-colors hover:border-black hover:bg-black hover:text-white dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
          >
            {tr.label}
          </button>
        ))}
      </div>

      <textarea
        rows={10}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type text to convert..."
        aria-label="Text to convert"
        className="w-full border border-neutral-300 bg-white p-4 text-base leading-relaxed text-black placeholder:text-neutral-400 focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
      />

      <div className="mt-3 flex items-center justify-end gap-2">
        <CopyButton text={text} label="Copy result" />
        <button
          type="button"
          onClick={() => setText('')}
          disabled={!text}
          className="cursor-pointer border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
        >
          Clear
        </button>
      </div>
    </ToolShell>
  );
}
