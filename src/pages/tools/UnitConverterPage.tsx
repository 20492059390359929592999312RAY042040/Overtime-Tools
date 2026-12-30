import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

const groups: Record<string, { label: string; units: { id: string; name: string; factor: number }[] }> = {
  length: {
    label: 'Length',
    units: [
      { id: 'mm', name: 'Millimeters', factor: 0.001 },
      { id: 'cm', name: 'Centimeters', factor: 0.01 },
      { id: 'm', name: 'Meters', factor: 1 },
      { id: 'km', name: 'Kilometers', factor: 1000 },
      { id: 'in', name: 'Inches', factor: 0.0254 },
      { id: 'ft', name: 'Feet', factor: 0.3048 },
      { id: 'yd', name: 'Yards', factor: 0.9144 },
      { id: 'mi', name: 'Miles', factor: 1609.344 },
    ],
  },
  mass: {
    label: 'Mass',
    units: [
      { id: 'mg', name: 'Milligrams', factor: 1e-6 },
      { id: 'g', name: 'Grams', factor: 0.001 },
      { id: 'kg', name: 'Kilograms', factor: 1 },
      { id: 'oz', name: 'Ounces', factor: 0.028349523 },
      { id: 'lb', name: 'Pounds', factor: 0.45359237 },
    ],
  },
  volume: {
    label: 'Volume',
    units: [
      { id: 'ml', name: 'Milliliters', factor: 0.001 },
      { id: 'l', name: 'Liters', factor: 1 },
      { id: 'tsp', name: 'Teaspoons', factor: 0.00492892 },
      { id: 'tbsp', name: 'Tablespoons', factor: 0.0147868 },
      { id: 'cup', name: 'US Cups', factor: 0.236588 },
      { id: 'gal', name: 'US Gallons', factor: 3.78541 },
    ],
  },
  area: {
    label: 'Area',
    units: [
      { id: 'sqm', name: 'Square meters', factor: 1 },
      { id: 'sqkm', name: 'Square km', factor: 1e6 },
      { id: 'sqft', name: 'Square feet', factor: 0.092903 },
      { id: 'acre', name: 'Acres', factor: 4046.86 },
      { id: 'ha', name: 'Hectares', factor: 10000 },
    ],
  },
  data: {
    label: 'Data',
    units: [
      { id: 'b', name: 'Bytes', factor: 1 },
      { id: 'kb', name: 'Kilobytes', factor: 1024 },
      { id: 'mb', name: 'Megabytes', factor: 1024 ** 2 },
      { id: 'gb', name: 'Gigabytes', factor: 1024 ** 3 },
      { id: 'tb', name: 'Terabytes', factor: 1024 ** 4 },
    ],
  },
};

export default function UnitConverterPage() {
  const [groupKey, setGroupKey] = useState<string>('length');
  const currentGroup = groups[groupKey];
  const [fromId, setFromId] = useState('m');
  const [toId, setToId] = useState('ft');
  const [val, setVal] = useState('10');

  const fromUnit = currentGroup.units.find((u) => u.id === fromId) ?? currentGroup.units[0];
  const toUnit = currentGroup.units.find((u) => u.id === toId) ?? currentGroup.units[1] ?? currentGroup.units[0];
  const num = parseFloat(val);
  const converted = Number.isNaN(num) ? NaN : (num * fromUnit.factor) / toUnit.factor;

  function switchGroup(key: string) {
    setGroupKey(key);
    setFromId(groups[key].units[0].id);
    setToId((groups[key].units[1] ?? groups[key].units[0]).id);
  }

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Unit Converter"
      description="All-in-one converter for length, mass, volume, area, and digital storage."
      categoryId="math-and-science"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {Object.entries(groups).map(([key, g]) => (
          <button
            key={key}
            type="button"
            onClick={() => switchGroup(key)}
            className={`cursor-pointer border px-4 py-2 text-xs font-medium ${
              groupKey === key
                ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
        <label className="sm:col-span-4">
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Value</span>
          <input type="number" step="any" value={val} onChange={(e) => setVal(e.target.value)} className={inputClass} />
        </label>
        <label className="sm:col-span-3">
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">From</span>
          <select value={fromUnit.id} onChange={(e) => setFromId(e.target.value)} className={inputClass}>
            {currentGroup.units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={() => {
              setFromId(toUnit.id);
              setToId(fromUnit.id);
            }}
            aria-label="Swap units"
            className="flex h-12 w-full cursor-pointer items-center justify-center border border-neutral-300 hover:border-black hover:bg-black hover:text-white dark:border-neutral-700 dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
          >
            <ArrowLeftRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <label className="sm:col-span-3">
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">To</span>
          <select value={toUnit.id} onChange={(e) => setToId(e.target.value)} className={inputClass}>
            {currentGroup.units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-8 border-t border-black pt-6 dark:border-white">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{toUnit.name}</p>
        <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
          {Number.isFinite(converted) ? (Math.round(converted * 1e6) / 1e6).toLocaleString(undefined, { maximumFractionDigits: 6 }) : '—'}
        </p>
      </div>
    </ToolShell>
  );
}
