import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function money(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
}

export default function SavingsCalculatorPage() {
  const [principal, setPrincipal] = useState('5000');
  const [monthly, setMonthly] = useState('300');
  const [rate, setRate] = useState('4.5');
  const [years, setYears] = useState('10');

  const p0 = Math.max(0, parseFloat(principal) || 0);
  const pmt = Math.max(0, parseFloat(monthly) || 0);
  const r = Math.max(0, parseFloat(rate) || 0) / 100 / 12;
  const n = Math.max(0, Math.round((parseFloat(years) || 0) * 12));

  let balance = p0;
  for (let i = 0; i < n; i += 1) {
    balance = balance * (1 + r) + pmt;
  }
  const totalContributed = p0 + pmt * n;
  const interestEarned = Math.max(0, balance - totalContributed);

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Savings Calculator"
      description="Project compound savings growth from a starting balance, monthly deposits, and APY."
      categoryId="everyday-life"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Initial deposit ($)</span>
          <input type="number" min={0} step="100" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Monthly deposit ($)</span>
          <input type="number" min={0} step="25" value={monthly} onChange={(e) => setMonthly(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Annual rate (%)</span>
          <input type="number" min={0} step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Years</span>
          <input type="number" min={1} max={60} value={years} onChange={(e) => setYears(e.target.value)} className={inputClass} />
        </label>
      </div>

      <div className="mt-8 border border-black bg-neutral-50 p-8 dark:border-white dark:bg-neutral-950">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">Projected balance after {years || 0} years</p>
        <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
          {money(balance)}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-neutral-200 pt-5 sm:grid-cols-2 dark:border-neutral-800">
          <div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Total contributed</p>
            <p className="font-mono text-xl tabular-nums text-black dark:text-white">{money(totalContributed)}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Interest earned</p>
            <p className="font-mono text-xl tabular-nums text-black dark:text-white">{money(interestEarned)}</p>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
