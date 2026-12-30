import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function money(val: number): string {
  if (!Number.isFinite(val)) return '$0.00';
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

export default function TipCalculatorPage() {
  const [bill, setBill] = useState('84.50');
  const [tipPct, setTipPct] = useState(18);
  const [people, setPeople] = useState(2);

  const billAmount = Math.max(0, parseFloat(bill) || 0);
  const safeTip = Math.max(0, tipPct || 0);
  const safePeople = Math.max(1, Math.floor(people) || 1);

  const tipAmount = billAmount * (safeTip / 100);
  const total = billAmount + tipAmount;
  const perPerson = total / safePeople;
  const tipPerPerson = tipAmount / safePeople;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Tip Calculator"
      description="Calculate gratuity, final total, and equal per-person shares."
      categoryId="work-and-payroll"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-6 md:col-span-6">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Bill amount ($)
            </span>
            <input
              type="number"
              min={0}
              step="0.01"
              value={bill}
              onChange={(e) => setBill(e.target.value)}
              className={inputClass}
            />
          </label>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Tip percentage ({safeTip}%)
            </span>
            <div className="mb-3 grid grid-cols-5 gap-1.5">
              {[10, 15, 18, 20, 25].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setTipPct(pct)}
                  className={`cursor-pointer border py-2 font-mono text-xs font-medium transition-colors ${
                    tipPct === pct
                      ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                      : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
            <input
              type="number"
              min={0}
              max={200}
              step="0.5"
              value={tipPct}
              onChange={(e) => setTipPct(parseFloat(e.target.value) || 0)}
              className={inputClass}
            />
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Split between (people)
            </span>
            <input
              type="number"
              min={1}
              max={100}
              value={people}
              onChange={(e) => setPeople(parseInt(e.target.value, 10) || 1)}
              className={inputClass}
            />
          </label>
        </div>

        <div className="border border-black bg-neutral-50 p-6 md:col-span-6 dark:border-white dark:bg-neutral-950">
          <div className="border-b border-neutral-200 pb-5 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Total per person</p>
            <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
              {money(perPerson)}
            </p>
          </div>
          <dl className="divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Tip amount</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(tipAmount)}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Tip per person</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(tipPerPerson)}</dd>
            </div>
            <div className="flex justify-between py-3 font-semibold">
              <dt className="text-black dark:text-white">Grand total</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(total)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </ToolShell>
  );
}
