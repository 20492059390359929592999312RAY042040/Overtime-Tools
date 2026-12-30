import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

export default function RandomNumberGeneratorPage() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(5);
  const [unique, setUnique] = useState(false);
  const [numbers, setNumbers] = useState<number[]>([17, 42, 68, 5, 91]);
  const [error, setError] = useState('');

  function generate() {
    setError('');
    const lo = Math.min(min, max);
    const hi = Math.max(min, max);
    const rangeSize = hi - lo + 1;
    const qty = Math.max(1, Math.min(100, count));

    if (unique && qty > rangeSize) {
      setError(`Cannot pick ${qty} unique numbers from a range of ${rangeSize}.`);
      return;
    }

    if (unique) {
      const pool: number[] = [];
      for (let i = lo; i <= hi; i += 1) pool.push(i);
      for (let i = pool.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      setNumbers(pool.slice(0, qty));
    } else {
      setNumbers(Array.from({ length: qty }, () => Math.floor(Math.random() * rangeSize) + lo));
    }
  }

  const inputClass =
    'h-11 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black dark:border-neutral-700 dark:bg-black dark:text-white';

  return (
    <ToolShell
      title="Random Number Generator"
      description="Generate single or bulk random integers inside any custom minimum and maximum."
      categoryId="text-and-productivity"
      maxWidthClass="max-w-3xl"
    >
      <div className="grid grid-cols-3 gap-4">
        <label>
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Minimum</span>
          <input type="number" value={min} onChange={(e) => setMin(parseInt(e.target.value, 10) || 0)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Maximum</span>
          <input type="number" value={max} onChange={(e) => setMax(parseInt(e.target.value, 10) || 0)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Count</span>
          <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(parseInt(e.target.value, 10) || 1)} className={inputClass} />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
          <input
            type="checkbox"
            checked={unique}
            onChange={(e) => setUnique(e.target.checked)}
            className="h-4 w-4 accent-black dark:accent-white"
          />
          <span>No duplicates (unique)</span>
        </label>
        <div className="flex gap-2">
          <CopyButton text={numbers.join(', ')} />
          <button
            type="button"
            onClick={generate}
            className="cursor-pointer border border-black bg-black px-6 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            Generate
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-4 border border-black bg-neutral-100 px-4 py-2.5 text-xs text-black dark:border-white dark:bg-neutral-900 dark:text-white">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap gap-2 border-t border-black pt-6 dark:border-white">
        {numbers.map((n, i) => (
          <span
            key={`${n}-${i}`}
            className="inline-flex min-w-[3.5rem] items-center justify-center border border-neutral-300 bg-neutral-50 px-3 py-2 font-mono text-xl font-medium tabular-nums text-black dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
          >
            {n}
          </span>
        ))}
      </div>
    </ToolShell>
  );
}
