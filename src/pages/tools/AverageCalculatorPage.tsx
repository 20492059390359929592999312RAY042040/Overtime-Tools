import { useMemo, useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function AverageCalculatorPage() {
  const [input, setInput] = useState('12, 18, 24, 18, 30, 42');

  const stats = useMemo(() => {
    const nums = input
      .split(/[\s,;]+/)
      .map((token) => token.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n));

    if (nums.length === 0) return null;

    const sorted = [...nums].sort((a, b) => a - b);
    const sum = nums.reduce((acc, n) => acc + n, 0);
    const mean = sum / nums.length;
    const mid = Math.floor(sorted.length / 2);
    const median =
      sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

    const counts = new Map<number, number>();
    let maxFreq = 0;
    for (const n of nums) {
      const next = (counts.get(n) ?? 0) + 1;
      counts.set(n, next);
      if (next > maxFreq) maxFreq = next;
    }
    const modes =
      maxFreq > 1
        ? Array.from(counts.entries())
            .filter(([, count]) => count === maxFreq)
            .map(([n]) => n)
        : [];

    return {
      count: nums.length,
      sum,
      mean,
      median,
      modes,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      range: sorted[sorted.length - 1] - sorted[0],
    };
  }, [input]);

  const fmt = (n: number) =>
    (Math.round(n * 10000) / 10000).toLocaleString(undefined, { maximumFractionDigits: 4 });

  return (
    <ToolShell
      title="Average Calculator"
      description="Paste numbers separated by commas, spaces, or new lines to compute mean, median, mode, and range."
      categoryId="calculators"
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-8">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="avg-input" className="text-sm font-medium text-black dark:text-white">
              Numbers
            </label>
            <button
              type="button"
              onClick={() => setInput('')}
              className="cursor-pointer text-xs text-neutral-500 underline underline-offset-4 hover:text-black dark:text-neutral-400 dark:hover:text-white"
            >
              Clear
            </button>
          </div>
          <textarea
            id="avg-input"
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter numbers like 10, 20, 30..."
            className="w-full border border-neutral-300 bg-white p-4 font-mono text-sm tabular-nums text-black placeholder:text-neutral-400 focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
          />
        </div>

        {stats ? (
          <div className="grid grid-cols-2 border-l border-t border-neutral-200 sm:grid-cols-4 dark:border-neutral-800">
            {[
              { label: 'Mean (Average)', value: fmt(stats.mean) },
              { label: 'Median', value: fmt(stats.median) },
              {
                label: 'Mode',
                value: stats.modes.length > 0 ? stats.modes.map(fmt).join(', ') : 'None',
              },
              { label: 'Sum', value: fmt(stats.sum) },
              { label: 'Count', value: String(stats.count) },
              { label: 'Minimum', value: fmt(stats.min) },
              { label: 'Maximum', value: fmt(stats.max) },
              { label: 'Range', value: fmt(stats.range) },
            ].map((item) => (
              <div
                key={item.label}
                className="border-b border-r border-neutral-200 p-5 dark:border-neutral-800"
              >
                <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.label}</p>
                <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-black dark:text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-neutral-200 bg-neutral-50 p-8 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400">
            Enter at least one valid number to see statistics.
          </div>
        )}
      </div>
    </ToolShell>
  );
}
