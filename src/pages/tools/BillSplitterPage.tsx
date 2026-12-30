import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function money(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

export default function BillSplitterPage() {
  const [subtotal, setSubtotal] = useState('142.80');
  const [taxPct, setTaxPct] = useState('8');
  const [tipPct, setTipPct] = useState('18');
  const [people, setPeople] = useState('4');

  const sub = Math.max(0, parseFloat(subtotal) || 0);
  const tax = sub * ((Math.max(0, parseFloat(taxPct) || 0)) / 100);
  const tip = sub * ((Math.max(0, parseFloat(tipPct) || 0)) / 100);
  const total = sub + tax + tip;
  const count = Math.max(1, Math.floor(parseInt(people, 10) || 1));
  const each = total / count;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Bill Splitter"
      description="Divide shared meals or group expenses evenly with tax and tip included."
      categoryId="everyday-life"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-5 md:col-span-6">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Subtotal ($)
            </span>
            <input type="number" min={0} step="0.01" value={subtotal} onChange={(e) => setSubtotal(e.target.value)} className={inputClass} />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label>
              <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Tax (%)</span>
              <input type="number" min={0} step="0.25" value={taxPct} onChange={(e) => setTaxPct(e.target.value)} className={inputClass} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Tip (%)</span>
              <input type="number" min={0} step="0.5" value={tipPct} onChange={(e) => setTipPct(e.target.value)} className={inputClass} />
            </label>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Number of people
            </span>
            <input type="number" min={1} max={100} value={people} onChange={(e) => setPeople(e.target.value)} className={inputClass} />
          </label>
        </div>

        <div className="border border-black bg-neutral-50 p-6 md:col-span-6 dark:border-white dark:bg-neutral-950">
          <div className="border-b border-neutral-200 pb-5 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Each person pays</p>
            <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
              {money(each)}
            </p>
          </div>
          <dl className="divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Subtotal</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(sub)}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Tax</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(tax)}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Tip</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(tip)}</dd>
            </div>
            <div className="flex justify-between py-3 font-semibold">
              <dt className="text-black dark:text-white">Total bill</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(total)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </ToolShell>
  );
}
