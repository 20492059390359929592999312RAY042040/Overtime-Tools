import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function money(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

export default function SalesTaxCalculatorPage() {
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const [amount, setAmount] = useState('100');
  const [rate, setRate] = useState('8.25');

  const amt = Math.max(0, parseFloat(amount) || 0);
  const r = Math.max(0, parseFloat(rate) || 0);

  const preTax = mode === 'add' ? amt : amt / (1 + r / 100);
  const taxAmount = mode === 'add' ? amt * (r / 100) : amt - preTax;
  const total = mode === 'add' ? amt + taxAmount : amt;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Sales Tax Calculator"
      description="Add sales tax to a subtotal or reverse-calculate the pre-tax price from a total."
      categoryId="everyday-life"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-6 inline-flex border border-neutral-300 dark:border-neutral-700">
        <button
          type="button"
          onClick={() => setMode('add')}
          className={`cursor-pointer px-4 py-2 text-xs font-medium ${
            mode === 'add'
              ? 'bg-black text-white dark:bg-white dark:text-black'
              : 'bg-white text-black dark:bg-black dark:text-white'
          }`}
        >
          Add tax
        </button>
        <button
          type="button"
          onClick={() => setMode('remove')}
          className={`cursor-pointer border-l border-neutral-300 px-4 py-2 text-xs font-medium dark:border-neutral-700 ${
            mode === 'remove'
              ? 'bg-black text-white dark:bg-white dark:text-black'
              : 'bg-white text-black dark:bg-black dark:text-white'
          }`}
        >
          Reverse (pre-tax)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-5 md:col-span-6">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              {mode === 'add' ? 'Pre-tax amount ($)' : 'Total including tax ($)'}
            </span>
            <input type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Tax rate (%)
            </span>
            <input type="number" min={0} max={50} step="0.05" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
          </label>
        </div>

        <div className="border border-black bg-neutral-50 p-6 md:col-span-6 dark:border-white dark:bg-neutral-950">
          <dl className="divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Pre-tax subtotal</dt>
              <dd className="font-mono text-base tabular-nums text-black dark:text-white">{money(preTax)}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Sales tax ({r}%)</dt>
              <dd className="font-mono text-base tabular-nums text-black dark:text-white">{money(taxAmount)}</dd>
            </div>
            <div className="flex justify-between pt-4">
              <dt className="font-semibold text-black dark:text-white">Total with tax</dt>
              <dd className="font-mono text-2xl font-medium tabular-nums text-black dark:text-white">{money(total)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </ToolShell>
  );
}
