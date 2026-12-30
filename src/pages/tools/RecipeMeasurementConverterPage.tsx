import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

const units = [
  { id: 'tsp', label: 'Teaspoons (tsp)', toMl: 4.92892 },
  { id: 'tbsp', label: 'Tablespoons (tbsp)', toMl: 14.7868 },
  { id: 'floz', label: 'Fluid ounces (fl oz)', toMl: 29.5735 },
  { id: 'cup', label: 'US Cups', toMl: 236.588 },
  { id: 'pt', label: 'Pints (pt)', toMl: 473.176 },
  { id: 'qt', label: 'Quarts (qt)', toMl: 946.353 },
  { id: 'ml', label: 'Milliliters (mL)', toMl: 1 },
  { id: 'l', label: 'Liters (L)', toMl: 1000 },
];

export default function RecipeMeasurementConverterPage() {
  const [val, setVal] = useState('2');
  const [fromId, setFromId] = useState('cup');
  const [toId, setToId] = useState('ml');

  const fromU = units.find((u) => u.id === fromId) ?? units[3];
  const toU = units.find((u) => u.id === toId) ?? units[6];
  const num = parseFloat(val);
  const ml = Number.isNaN(num) ? NaN : num * fromU.toMl;
  const converted = Number.isNaN(ml) ? NaN : ml / toU.toMl;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Recipe Measurement Converter"
      description="Convert cooking and baking volumes between cups, spoons, ounces, milliliters, and liters."
      categoryId="everyday-life"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
        <label className="sm:col-span-4">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Amount</span>
          <input type="number" step="any" value={val} onChange={(e) => setVal(e.target.value)} className={inputClass} />
        </label>
        <label className="sm:col-span-3">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">From</span>
          <select value={fromId} onChange={(e) => setFromId(e.target.value)} className={inputClass}>
            {units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
          </select>
        </label>
        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={() => {
              setFromId(toId);
              setToId(fromId);
            }}
            aria-label="Swap units"
            className="flex h-12 w-full cursor-pointer items-center justify-center border border-neutral-300 hover:border-black hover:bg-black hover:text-white dark:border-neutral-700 dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
          >
            <ArrowLeftRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <label className="sm:col-span-3">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">To</span>
          <select value={toId} onChange={(e) => setToId(e.target.value)} className={inputClass}>
            {units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-8 border-t border-black pt-6 dark:border-white">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{toU.label}</p>
        <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
          {Number.isFinite(converted) ? (Math.round(converted * 100) / 100).toLocaleString() : '—'}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 border-l border-t border-neutral-200 sm:grid-cols-4 dark:border-neutral-800">
        {units.map((u) => (
          <div key={u.id} className="border-b border-r border-neutral-200 p-4 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{u.label}</p>
            <p className="mt-1 font-mono text-base font-medium tabular-nums text-black dark:text-white">
              {Number.isFinite(ml) ? (Math.round((ml / u.toMl) * 100) / 100).toLocaleString() : '—'}
            </p>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
