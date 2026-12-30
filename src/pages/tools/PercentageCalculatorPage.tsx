import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function fmt(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return '—';
  return (Math.round(n * 10000) / 10000).toLocaleString(undefined, { maximumFractionDigits: 4 });
}

export default function PercentageCalculatorPage() {
  const [p1, setP1] = useState('15');
  const [v1, setV1] = useState('200');

  const [v2a, setV2a] = useState('45');
  const [v2b, setV2b] = useState('180');

  const [v3a, setV3a] = useState('120');
  const [v3b, setV3b] = useState('150');

  const res1 = (parseFloat(p1) / 100) * parseFloat(v1);
  const res2 = parseFloat(v2b) !== 0 ? (parseFloat(v2a) / parseFloat(v2b)) * 100 : null;
  const res3 = parseFloat(v3a) !== 0 ? ((parseFloat(v3b) - parseFloat(v3a)) / Math.abs(parseFloat(v3a))) * 100 : null;

  const inputClass =
    'h-11 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Percentage Calculator"
      description="Calculate a percentage of a value, percent ratios, and percentage change."
      categoryId="calculators"
      maxWidthClass="max-w-4xl"
    >
      <div className="divide-y divide-neutral-200 border-b border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
        {/* Mode 1 */}
        <div className="py-8 first:pt-2">
          <h2 className="mb-4 font-display text-lg font-bold text-black dark:text-white">
            What is X% of Y?
          </h2>
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
            <label className="sm:col-span-3">
              <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Percentage (%)</span>
              <input type="number" value={p1} onChange={(e) => setP1(e.target.value)} className={inputClass} />
            </label>
            <label className="sm:col-span-4">
              <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Of value</span>
              <input type="number" value={v1} onChange={(e) => setV1(e.target.value)} className={inputClass} />
            </label>
            <div className="sm:col-span-5 sm:text-right">
              <span className="block text-xs text-neutral-500 dark:text-neutral-400">Result</span>
              <span className="font-mono text-3xl font-medium tabular-nums text-black dark:text-white">
                {fmt(Number.isNaN(res1) ? null : res1)}
              </span>
            </div>
          </div>
        </div>

        {/* Mode 2 */}
        <div className="py-8">
          <h2 className="mb-4 font-display text-lg font-bold text-black dark:text-white">
            X is what percent of Y?
          </h2>
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
            <label className="sm:col-span-3">
              <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Part (X)</span>
              <input type="number" value={v2a} onChange={(e) => setV2a(e.target.value)} className={inputClass} />
            </label>
            <label className="sm:col-span-4">
              <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Total (Y)</span>
              <input type="number" value={v2b} onChange={(e) => setV2b(e.target.value)} className={inputClass} />
            </label>
            <div className="sm:col-span-5 sm:text-right">
              <span className="block text-xs text-neutral-500 dark:text-neutral-400">Result</span>
              <span className="font-mono text-3xl font-medium tabular-nums text-black dark:text-white">
                {res2 === null || Number.isNaN(res2) ? '—' : `${fmt(res2)}%`}
              </span>
            </div>
          </div>
        </div>

        {/* Mode 3 */}
        <div className="py-8">
          <h2 className="mb-4 font-display text-lg font-bold text-black dark:text-white">
            Percentage change (from X to Y)
          </h2>
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
            <label className="sm:col-span-3">
              <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">From (X)</span>
              <input type="number" value={v3a} onChange={(e) => setV3a(e.target.value)} className={inputClass} />
            </label>
            <label className="sm:col-span-4">
              <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">To (Y)</span>
              <input type="number" value={v3b} onChange={(e) => setV3b(e.target.value)} className={inputClass} />
            </label>
            <div className="sm:col-span-5 sm:text-right">
              <span className="block text-xs text-neutral-500 dark:text-neutral-400">
                {res3 !== null && !Number.isNaN(res3)
                  ? res3 > 0
                    ? 'Increase'
                    : res3 < 0
                    ? 'Decrease'
                    : 'No change'
                  : 'Result'}
              </span>
              <span className="font-mono text-3xl font-medium tabular-nums text-black dark:text-white">
                {res3 === null || Number.isNaN(res3) ? '—' : `${res3 > 0 ? '+' : ''}${fmt(res3)}%`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
