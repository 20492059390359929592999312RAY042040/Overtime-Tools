import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function FuelCostCalculatorPage() {
  const [distance, setDistance] = useState('240');
  const [mpg, setMpg] = useState('30');
  const [price, setPrice] = useState('3.45');
  const [roundTrip, setRoundTrip] = useState(false);

  const dist = Math.max(0, parseFloat(distance) || 0) * (roundTrip ? 2 : 1);
  const eff = Math.max(0.1, parseFloat(mpg) || 1);
  const unitPrice = Math.max(0, parseFloat(price) || 0);
  const gallons = dist / eff;
  const cost = gallons * unitPrice;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Fuel Cost Calculator"
      description="Estimate gas needed and total fuel cost for any drive."
      categoryId="everyday-life"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Distance (miles)</span>
          <input type="number" min={0} step="1" value={distance} onChange={(e) => setDistance(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Fuel efficiency (MPG)</span>
          <input type="number" min={1} step="0.5" value={mpg} onChange={(e) => setMpg(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Gas price ($/gal)</span>
          <input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} />
        </label>
      </div>

      <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
        <input
          type="checkbox"
          checked={roundTrip}
          onChange={(e) => setRoundTrip(e.target.checked)}
          className="h-4 w-4 accent-black dark:accent-white"
        />
        <span>Round trip (×2 distance)</span>
      </label>

      <div className="mt-8 grid grid-cols-1 border border-black bg-neutral-50 sm:grid-cols-3 dark:border-white dark:bg-neutral-950">
        <div className="border-b border-black p-6 sm:border-b-0 sm:border-r dark:border-white">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Estimated fuel cost</p>
          <p className="mt-1 font-mono text-3xl font-medium tabular-nums text-black dark:text-white">
            ${cost.toFixed(2)}
          </p>
        </div>
        <div className="border-b border-neutral-200 p-6 sm:border-b-0 sm:border-r dark:border-neutral-800">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Fuel needed</p>
          <p className="mt-1 font-mono text-3xl font-medium tabular-nums text-black dark:text-white">
            {gallons.toFixed(2)} gal
          </p>
        </div>
        <div className="p-6">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Cost per mile</p>
          <p className="mt-1 font-mono text-3xl font-medium tabular-nums text-black dark:text-white">
            ${dist > 0 ? (cost / dist).toFixed(2) : '0.00'}
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
