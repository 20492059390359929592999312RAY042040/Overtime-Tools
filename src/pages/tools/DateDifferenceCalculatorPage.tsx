import { useMemo, useState } from 'react';
import ToolShell from '../../components/ToolShell';

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export default function DateDifferenceCalculatorPage() {
  const [startDate, setStartDate] = useState(todayIso);
  const [endDate, setEndDate] = useState(() => addDaysIso(todayIso(), 30));
  const [includeEnd, setIncludeEnd] = useState(false);

  const result = useMemo(() => {
    if (!startDate || !endDate) return null;
    const [sy, sm, sd] = startDate.split('-').map(Number);
    const [ey, em, ed] = endDate.split('-').map(Number);
    let a = new Date(Date.UTC(sy, sm - 1, sd));
    let b = new Date(Date.UTC(ey, em - 1, ed));
    const inverted = b.getTime() < a.getTime();
    if (inverted) [a, b] = [b, a];

    const msPerDay = 86400000;
    const rawDays = Math.round((b.getTime() - a.getTime()) / msPerDay);
    const totalDays = rawDays + (includeEnd ? 1 : 0);

    let weekdays = 0;
    const cursor = new Date(a);
    const limit = new Date(b);
    if (includeEnd) limit.setUTCDate(limit.getUTCDate() + 1);
    while (cursor < limit) {
      const day = cursor.getUTCDay();
      if (day !== 0 && day !== 6) weekdays += 1;
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    let years = b.getUTCFullYear() - a.getUTCFullYear();
    let months = b.getUTCMonth() - a.getUTCMonth();
    let days = b.getUTCDate() - a.getUTCDate() + (includeEnd ? 1 : 0);

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0));
      days += prevMonth.getUTCDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    return {
      totalDays,
      weeks: Math.floor(totalDays / 7),
      remDays: totalDays % 7,
      weekdays,
      hours: totalDays * 24,
      years,
      months,
      days,
      inverted,
    };
  }, [startDate, endDate, includeEnd]);

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Date Difference Calculator"
      description="Count exact days, weeks, weekdays, and calendar breakdowns between any two dates."
      categoryId="time-and-date"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Start date
          </span>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            End date
          </span>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} />
        </label>
      </div>

      <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
        <input
          type="checkbox"
          checked={includeEnd}
          onChange={(e) => setIncludeEnd(e.target.checked)}
          className="h-4 w-4 accent-black dark:accent-white"
        />
        <span>Include end date (+1 day)</span>
      </label>

      {result && (
        <div className="mt-8 border-t border-black pt-8 dark:border-white">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Total difference {result.inverted ? '(end precedes start)' : ''}
          </p>
          <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
            {result.totalDays.toLocaleString()} {result.totalDays === 1 ? 'day' : 'days'}
          </p>

          <div className="mt-8 grid grid-cols-2 border-l border-t border-neutral-200 sm:grid-cols-4 dark:border-neutral-800">
            {[
              {
                label: 'Calendar span',
                value: [
                  result.years > 0 ? `${result.years}y` : '',
                  result.months > 0 ? `${result.months}m` : '',
                  `${result.days}d`,
                ]
                  .filter(Boolean)
                  .join(' '),
              },
              { label: 'Weeks', value: `${result.weeks}w ${result.remDays}d` },
              { label: 'Weekdays', value: result.weekdays.toLocaleString() },
              { label: 'Total hours', value: result.hours.toLocaleString() },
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
      )}
    </ToolShell>
  );
}
