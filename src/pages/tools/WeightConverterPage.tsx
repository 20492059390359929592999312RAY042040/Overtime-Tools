import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

const units = [
  { id: 'mg', label: 'Milligrams (mg)', toKg: 1e-6 },
  { id: 'g', label: 'Grams (g)', toKg: 0.001 },
  { id: 'kg', label: 'Kilograms (kg)', toKg: 1 },
  { id: 't', label: 'Metric tons (t)', toKg: 1000 },
  { id: 'oz', label: 'Ounces (oz)', toKg: 0.028349523125 },
  { id: 'lb', label: 'Pounds (lb)', toKg: 0.45359237 },
  { id: 'st', label: 'Stones (st)', toKg: 6.35029318 },
];

function fmt(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) >= 1e9 || (n !== 0 && Math.abs(n) < 1e-5)) return n.toExponential(4);
  return (Math.round(n * 1e6) / 1e6).toLocaleString(undefined, { maximumFractionDigits: 6 });
}

export default function WeightConverterPage() {
  const [value, setValue] = useState('10');
  const [fromId, setFromId] = useState('lb');
  const [toId, setToId] = useState('kg');

  const fromUnit = units.find((u) => u.id === fromId) ?? units[5];
  const toUnit = units.find((u) => u.id === toId) ?? units[2];
  const num = parseFloat(value);
  const kg = Number.isNaN(num) ? NaN : num * fromUnit.toKg;
  const converted = Number.isNaN(kg) ? NaN : kg / toUnit.toKg;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Weight Converter"
      description="Convert mass between grams, kilograms, pounds, ounces, stones, and metric tons."
      categoryId="math-and-science"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
        <label className="sm:col-span-4">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Value</span>
          <input type="number" step="any" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
        </label>
        <label className="sm:col-span-3">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">From</span>
          <select value={fromId} onChange={(e) => setFromId(e.target.value)} className={inputClass}>
            {units.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </select>
        </label>
        <div className="flex justify-center sm:col-span-2">
          <button
            type="button"
            onClick={() => {
              setFromId(toId);
              setToId(fromId);
            }}
            aria-label="Swap units"
            className="flex h-12 w-full cursor-pointer items-center justify-center border border-neutral-300 bg-white text-black transition-colors hover:border-black hover:bg-black hover:text-white dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
          >
            <ArrowLeftRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <label className="sm:col-span-3">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">To</span>
          <select value={toId} onChange={(e) => setToId(e.target.value)} className={inputClass}>
            {units.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-8 border-t border-black pt-6 dark:border-white">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{toUnit.label}</p>
        <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
          {fmt(converted)}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 border-l border-t border-neutral-200 sm:grid-cols-4 dark:border-neutral-800">
        {units.map((u) => (
          <div key={u.id} className="border-b border-r border-neutral-200 p-4 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{u.label}</p>
            <p className="mt-1 font-mono text-base font-medium tabular-nums text-black dark:text-white">
              {Number.isNaN(kg) ? '—' : fmt(kg / u.toKg)}
            </p>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
