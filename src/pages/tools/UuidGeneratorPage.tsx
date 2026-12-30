import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function generateBatch(count: number, upper: boolean, hyphens: boolean): string[] {
  const safe = Math.max(1, Math.min(100, count));
  return Array.from({ length: safe }, () => {
    let id = makeUuid();
    if (!hyphens) id = id.replace(/-/g, '');
    if (upper) id = id.toUpperCase();
    return id;
  });
}

export default function UuidGeneratorPage() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [list, setList] = useState<string[]>(() => generateBatch(5, false, true));

  function handleGenerate(nextCount = count, nextUpper = uppercase, nextHyphens = hyphens) {
    setList(generateBatch(nextCount, nextUpper, nextHyphens));
  }

  return (
    <ToolShell
      title="UUID Generator"
      description="Generate cryptographically random version 4 UUIDs individually or in batches."
      categoryId="developer-tools"
      maxWidthClass="max-w-4xl"
    >
      <div className="flex flex-wrap items-end gap-4 border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <label className="w-28">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Quantity</span>
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(100, parseInt(e.target.value, 10) || 1)))}
            className="h-10 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black dark:border-neutral-700 dark:bg-black dark:text-white"
          />
        </label>

        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
          <input
            type="checkbox"
            checked={uppercase}
            onChange={(e) => {
              setUppercase(e.target.checked);
              handleGenerate(count, e.target.checked, hyphens);
            }}
            className="h-4 w-4 accent-black dark:accent-white"
          />
          <span>Uppercase</span>
        </label>

        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
          <input
            type="checkbox"
            checked={hyphens}
            onChange={(e) => {
              setHyphens(e.target.checked);
              handleGenerate(count, uppercase, e.target.checked);
            }}
            className="h-4 w-4 accent-black dark:accent-white"
          />
          <span>Hyphens</span>
        </label>

        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={() => handleGenerate()}
            className="h-10 cursor-pointer border border-black bg-black px-5 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            Generate
          </button>
          <CopyButton text={list.join('\n')} label="Copy all" className="h-10" />
        </div>
      </div>

      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {list.map((id, i) => (
          <li key={`${id}-${i}`} className="flex items-center justify-between gap-4 py-3">
            <span className="overflow-x-auto font-mono text-sm text-black dark:text-white">{id}</span>
            <CopyButton text={id} />
          </li>
        ))}
      </ul>
    </ToolShell>
  );
}
