import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function money(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

export default function PaycheckCalculatorPage() {
  const [gross, setGross] = useState('2400');
  const [cycle, setCycle] = useState<'weekly' | 'biweekly' | 'semimonthly' | 'monthly'>('biweekly');
  const [fedTax, setFedTax] = useState('12');
  const [stateTax, setStateTax] = useState('5');
  const [fica, setFica] = useState('7.65');
  const [deductions, setDeductions] = useState('120');

  const g = Math.max(0, parseFloat(gross) || 0);
  const fAmt = g * ((Math.max(0, parseFloat(fedTax) || 0)) / 100);
  const sAmt = g * ((Math.max(0, parseFloat(stateTax) || 0)) / 100);
  const ficaAmt = g * ((Math.max(0, parseFloat(fica) || 0)) / 100);
  const dedAmt = Math.max(0, parseFloat(deductions) || 0);
  const net = Math.max(0, g - fAmt - sAmt - ficaAmt - dedAmt);

  const periodsPerYear = cycle === 'weekly' ? 52 : cycle === 'biweekly' ? 26 : cycle === 'semimonthly' ? 24 : 12;

  const inputClass =
    'h-11 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Paycheck Calculator"
      description="Estimate net take-home pay per paycheck after tax rates and fixed deductions."
      categoryId="work-and-payroll"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-4 md:col-span-6">
          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Gross pay ($)</span>
              <input type="number" min={0} step="10" value={gross} onChange={(e) => setGross(e.target.value)} className={inputClass} />
            </label>
            <label>
              <span className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Pay frequency</span>
              <select value={cycle} onChange={(e) => setCycle(e.target.value as typeof cycle)} className={inputClass}>
                <option value="weekly">Weekly (52/yr)</option>
                <option value="biweekly">Biweekly (26/yr)</option>
                <option value="semimonthly">Semi-monthly (24/yr)</option>
                <option value="monthly">Monthly (12/yr)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label>
              <span className="mb-1 block text-xs text-neutral-600 dark:text-neutral-400">Federal (%)</span>
              <input type="number" min={0} step="0.5" value={fedTax} onChange={(e) => setFedTax(e.target.value)} className={inputClass} />
            </label>
            <label>
              <span className="mb-1 block text-xs text-neutral-600 dark:text-neutral-400">State (%)</span>
              <input type="number" min={0} step="0.5" value={stateTax} onChange={(e) => setStateTax(e.target.value)} className={inputClass} />
            </label>
            <label>
              <span className="mb-1 block text-xs text-neutral-600 dark:text-neutral-400">FICA (%)</span>
              <input type="number" min={0} step="0.05" value={fica} onChange={(e) => setFica(e.target.value)} className={inputClass} />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Other deductions per check ($)
            </span>
            <input type="number" min={0} step="5" value={deductions} onChange={(e) => setDeductions(e.target.value)} className={inputClass} />
          </label>
        </div>

        <div className="border border-black bg-neutral-50 p-6 md:col-span-6 dark:border-white dark:bg-neutral-950">
          <div className="border-b border-neutral-200 pb-5 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Estimated take-home pay</p>
            <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
              {money(net)}
            </p>
            <p className="mt-1 font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
              Annual net estimate: {money(net * periodsPerYear)}
            </p>
          </div>

          <dl className="divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
            <div className="flex justify-between py-2.5">
              <dt className="text-neutral-600 dark:text-neutral-400">Federal tax</dt>
              <dd className="font-mono tabular-nums">−{money(fAmt)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-neutral-600 dark:text-neutral-400">State tax</dt>
              <dd className="font-mono tabular-nums">−{money(sAmt)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-neutral-600 dark:text-neutral-400">FICA (SS + Medicare)</dt>
              <dd className="font-mono tabular-nums">−{money(ficaAmt)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-neutral-600 dark:text-neutral-400">Other deductions</dt>
              <dd className="font-mono tabular-nums">−{money(dedAmt)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </ToolShell>
  );
}
