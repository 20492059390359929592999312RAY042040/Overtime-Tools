import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function money(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

export default function CommissionCalculatorPage() {
  const [sales, setSales] = useState('45000');
  const [rate, setRate] = useState('8');
  const [baseSalary, setBaseSalary] = useState('3500');

  const s = Math.max(0, parseFloat(sales) || 0);
  const r = Math.max(0, parseFloat(rate) || 0);
  const base = Math.max(0, parseFloat(baseSalary) || 0);
  const commission = s * (r / 100);
  const total = base + commission;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Commission Calculator"
      description="Calculate sales commission payouts combined with optional base pay."
      categoryId="work-and-payroll"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-5 md:col-span-6">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Total sales ($)</span>
            <input type="number" min={0} step="100" value={sales} onChange={(e) => setSales(e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Commission rate (%)</span>
            <input type="number" min={0} step="0.25" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Base pay ($) — optional</span>
            <input type="number" min={0} step="100" value={baseSalary} onChange={(e) => setBaseSalary(e.target.value)} className={inputClass} />
          </label>
        </div>

        <div className="border border-black bg-neutral-50 p-6 md:col-span-6 dark:border-white dark:bg-neutral-950">
          <div className="border-b border-neutral-200 pb-5 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Total earnings</p>
            <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
              {money(total)}
            </p>
          </div>
          <dl className="divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Commission earned</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(commission)}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Base pay</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(base)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </ToolShell>
  );
}
