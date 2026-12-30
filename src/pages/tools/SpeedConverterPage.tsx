import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

const units = [
  { id: 'mps', label: 'Meters / sec (m/s)', toMps: 1 },
  { id: 'kmh', label: 'Kilometers / hr (km/h)', toMps: 1 / 3.6 },
  { id: 'mph', label: 'Miles / hr (mph)', toMps: 0.44704 },
  { id: 'kn', label: 'Knots (kn)', toMps: 0.514444 },
  { id: 'fps', label: 'Feet / sec (ft/s)', toMps: 0.3048 },
];

export default function SpeedConverterPage() {
  const [val, setVal] = useState('60');
  const [fromId, setFromId] = useState('mph');
  const [toId, setToId] = useState('kmh');

  const fromU = units.find((u) => u.id === fromId) ?? units[2];
  const toU = units.find((u) => u.id === toId) ?? units[1];
  const num = parseFloat(val);
  const mps = Number.isNaN(num) ? NaN : num * fromU.toMps;
  const converted = Number.isNaN(mps) ? NaN : mps / toU.toMps;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Speed Converter"
      description="Convert velocity between mph, km/h, m/s, knots, and feet per second."
      categoryId="math-and-science"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
        <label className="sm:col-span-4">
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Speed</span>
          <input type="number" step="any" value={val} onChange={(e) => setVal(e.target.value)} className={inputClass} />
        </label>
        <label className="sm:col-span-3">
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">From</span>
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
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">To</span>
          <select value={toId} onChange={(e) => setToId(e.target.value)} className={inputClass}>
            {units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-8 border-t border-black pt-6 dark:border-white">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{toU.label}</p>
        <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
          {Number.isFinite(converted) ? (Math.round(converted * 1000) / 1000).toLocaleString() : '—'}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 border-l border-t border-neutral-200 sm:grid-cols-3 dark:border-neutral-800">
        {units.map((u) => (
          <div key={u.id} className="border-b border-r border-neutral-200 p-4 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{u.label}</p>
            <p className="mt-1 font-mono text-base font-medium tabular-nums text-black dark:text-white">
              {Number.isFinite(mps) ? (Math.round((mps / u.toMps) * 1000) / 1000).toLocaleString() : '—'}
            </p>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
