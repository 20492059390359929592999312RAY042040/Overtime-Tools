import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function money(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
}

export default function HourlyToSalaryCalculatorPage() {
  const [hourly, setHourly] = useState('28.50');
  const [hoursPerWeek, setHoursPerWeek] = useState('40');
  const [weeksPerYear, setWeeksPerYear] = useState('52');

  const rate = Math.max(0, parseFloat(hourly) || 0);
  const hpw = Math.max(0, parseFloat(hoursPerWeek) || 0);
  const wpy = Math.max(0, parseFloat(weeksPerYear) || 0);

  const weekly = rate * hpw;
  const biweekly = weekly * 2;
  const annual = weekly * wpy;
  const monthly = annual / 12;
  const semiMonthly = annual / 24;
  const daily = hpw > 0 ? weekly / 5 : 0;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Hourly to Salary Calculator"
      description="Convert an hourly wage into annual, monthly, biweekly, weekly, and daily gross pay."
      categoryId="work-and-payroll"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Hourly rate ($)
          </span>
          <input type="number" min={0} step="0.25" value={hourly} onChange={(e) => setHourly(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Hours per week
          </span>
          <input type="number" min={0} max={168} step="0.5" value={hoursPerWeek} onChange={(e) => setHoursPerWeek(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Weeks per year
          </span>
          <input type="number" min={0} max={52} step="1" value={weeksPerYear} onChange={(e) => setWeeksPerYear(e.target.value)} className={inputClass} />
        </label>
      </div>

      <div className="mt-8 border-t border-black pt-8 dark:border-white">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">Estimated annual gross salary</p>
        <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
          {money(annual)}
        </p>

        <div className="mt-8 grid grid-cols-2 border-l border-t border-neutral-200 sm:grid-cols-3 dark:border-neutral-800">
          {[
            { label: 'Monthly (÷12)', value: money(monthly) },
            { label: 'Semi-monthly (÷24)', value: money(semiMonthly) },
            { label: 'Biweekly', value: money(biweekly) },
            { label: 'Weekly', value: money(weekly) },
            { label: 'Daily (5-day week)', value: money(daily) },
            { label: 'Total hours / year', value: (hpw * wpy).toLocaleString() },
          ].map((item) => (
            <div key={item.label} className="border-b border-r border-neutral-200 p-5 dark:border-neutral-800">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.label}</p>
              <p className="mt-1.5 font-mono text-xl font-medium tabular-nums text-black dark:text-white">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
