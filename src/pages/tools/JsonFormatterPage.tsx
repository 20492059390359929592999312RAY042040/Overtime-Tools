import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortObjectKeys);
  if (value !== null && typeof value === 'object') {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return value;
}

export default function JsonFormatterPage() {
  const [input, setInput] = useState('{"name":"Overtime Tools","free":true,"categories":["Calculators","Time & Date"],"version":1}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function format(indent: number | 'minify' | 'sort') {
    setError('');
    try {
      const parsed = JSON.parse(input);
      if (indent === 'minify') setOutput(JSON.stringify(parsed));
      else if (indent === 'sort') setOutput(JSON.stringify(sortObjectKeys(parsed), null, 2));
      else setOutput(JSON.stringify(parsed, null, indent));
    } catch (e) {
      setOutput('');
      setError(e instanceof Error ? e.message : 'Invalid JSON');
    }
  }

  return (
    <ToolShell
      title="JSON Formatter"
      description="Pretty-print, indent, sort keys, or minify JSON payloads in the browser."
      categoryId="developer-tools"
      maxWidthClass="max-w-6xl"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => format(2)}
          className="cursor-pointer border border-black bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          Format (2 spaces)
        </button>
        <button
          type="button"
          onClick={() => format(4)}
          className="cursor-pointer border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
        >
          Format (4 spaces)
        </button>
        <button
          type="button"
          onClick={() => format('sort')}
          className="cursor-pointer border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
        >
          Sort keys
        </button>
        <button
          type="button"
          onClick={() => format('minify')}
          className="cursor-pointer border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
        >
          Minify
        </button>
        <button
          type="button"
          onClick={() => {
            setInput('');
            setOutput('');
            setError('');
          }}
          className="cursor-pointer border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
        >
          Clear
        </button>
      </div>

      {error && (
        <div className="mb-4 border border-black bg-neutral-100 px-4 py-3 font-mono text-xs text-black dark:border-white dark:bg-neutral-900 dark:text-white">
          Error: {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Input JSON</span>
          <textarea
            rows={16}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="w-full border border-neutral-300 bg-white p-4 font-mono text-xs leading-relaxed text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Output</span>
            <CopyButton text={output} label="Copy output" />
          </div>
          <textarea
            rows={16}
            value={output}
            readOnly
            placeholder="Formatted JSON appears here..."
            className="w-full border border-neutral-300 bg-neutral-50 p-4 font-mono text-xs leading-relaxed text-black focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
          />
        </div>
      </div>
    </ToolShell>
  );
}
