import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

const units = [
  { id: 'mm', label: 'Millimeters (mm)', toMeters: 0.001 },
  { id: 'cm', label: 'Centimeters (cm)', toMeters: 0.01 },
  { id: 'm', label: 'Meters (m)', toMeters: 1 },
  { id: 'km', label: 'Kilometers (km)', toMeters: 1000 },
  { id: 'in', label: 'Inches (in)', toMeters: 0.0254 },
  { id: 'ft', label: 'Feet (ft)', toMeters: 0.3048 },
  { id: 'yd', label: 'Yards (yd)', toMeters: 0.9144 },
  { id: 'mi', label: 'Miles (mi)', toMeters: 1609.344 },
  { id: 'nmi', label: 'Nautical miles (nmi)', toMeters: 1852 },
];

function fmt(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) >= 1e9 || (n !== 0 && Math.abs(n) < 1e-5)) return n.toExponential(4);
  return (Math.round(n * 1e6) / 1e6).toLocaleString(undefined, { maximumFractionDigits: 6 });
}

export default function DistanceConverterPage() {
  const [value, setValue] = useState('5');
  const [fromId, setFromId] = useState('mi');
  const [toId, setToId] = useState('km');

  const fromUnit = units.find((u) => u.id === fromId) ?? units[2];
  const toUnit = units.find((u) => u.id === toId) ?? units[3];
  const num = parseFloat(value);
  const meters = Number.isNaN(num) ? NaN : num * fromUnit.toMeters;
  const converted = Number.isNaN(meters) ? NaN : meters / toUnit.toMeters;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Distance Converter"
      description="Convert lengths across metric, imperial, and nautical units."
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

      <div className="mt-8 grid grid-cols-2 border-l border-t border-neutral-200 sm:grid-cols-3 dark:border-neutral-800">
        {units.map((u) => (
          <div key={u.id} className="border-b border-r border-neutral-200 p-4 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{u.label}</p>
            <p className="mt-1 font-mono text-base font-medium tabular-nums text-black dark:text-white">
              {Number.isNaN(meters) ? '—' : fmt(meters / u.toMeters)}
            </p>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
