import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function money(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
}

export default function OvertimeCalculatorPage() {
  const [rate, setRate] = useState('25');
  const [regularHours, setRegularHours] = useState('40');
  const [otHours, setOtHours] = useState('8');
  const [otMultiplier, setOtMultiplier] = useState('1.5');
  const [doubleHours, setDoubleHours] = useState('0');

  const r = Math.max(0, parseFloat(rate) || 0);
  const regH = Math.max(0, parseFloat(regularHours) || 0);
  const otH = Math.max(0, parseFloat(otHours) || 0);
  const mult = Math.max(1, parseFloat(otMultiplier) || 1.5);
  const dtH = Math.max(0, parseFloat(doubleHours) || 0);

  const regularPay = r * regH;
  const otRate = r * mult;
  const otPay = otRate * otH;
  const dtPay = r * 2 * dtH;
  const totalHours = regH + otH + dtH;
  const totalPay = regularPay + otPay + dtPay;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Overtime Calculator"
      description="Compute regular pay, overtime hours, optional double time, and gross period total."
      categoryId="work-and-payroll"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-5 md:col-span-6">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Regular hourly rate ($)
            </span>
            <input type="number" min={0} step="0.25" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label>
              <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Regular hours
              </span>
              <input type="number" min={0} step="0.25" value={regularHours} onChange={(e) => setRegularHours(e.target.value)} className={inputClass} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Overtime hours
              </span>
              <input type="number" min={0} step="0.25" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label>
              <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                OT multiplier
              </span>
              <select value={otMultiplier} onChange={(e) => setOtMultiplier(e.target.value)} className={inputClass}>
                <option value="1.5">1.5× (time and a half)</option>
                <option value="1.25">1.25×</option>
                <option value="1.75">1.75×</option>
                <option value="2">2× (double time)</option>
              </select>
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Double-time hours (2×)
              </span>
              <input type="number" min={0} step="0.25" value={doubleHours} onChange={(e) => setDoubleHours(e.target.value)} className={inputClass} />
            </label>
          </div>
        </div>

        <div className="border border-black bg-neutral-50 p-6 md:col-span-6 dark:border-white dark:bg-neutral-950">
          <div className="border-b border-neutral-200 pb-5 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Total gross pay</p>
            <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
              {money(totalPay)}
            </p>
          </div>
          <dl className="divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Regular ({regH} hrs)</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(regularPay)}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">
                Overtime ({otH} hrs @ {money(otRate)}/hr)
              </dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(otPay)}</dd>
            </div>
            {dtH > 0 && (
              <div className="flex justify-between py-3">
                <dt className="text-neutral-600 dark:text-neutral-400">
                  Double time ({dtH} hrs @ {money(r * 2)}/hr)
                </dt>
                <dd className="font-mono tabular-nums text-black dark:text-white">{money(dtPay)}</dd>
              </div>
            )}
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Total hours</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{totalHours}</dd>
            </div>
            <div className="flex justify-between py-3 font-semibold">
              <dt className="text-black dark:text-white">Blended hourly rate</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">
                {totalHours > 0 ? money(totalPay / totalHours) : '$0.00'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </ToolShell>
  );
}
